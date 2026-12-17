/**
 * Builder tests — the visual builder: palette, canvas, properties,
 * validation, the draft handoff, and the AI provider interface.
 */
import {describe, expect, it} from 'vitest'
import {
  addBlock,
  applyAiPlan,
  createProject,
  forgeDraftReadiness,
  moveBlock,
  packagingTemplateForType,
  paletteForType,
  projectToDraftBody,
  removeBlock,
  setProjectType,
  updateBlock,
  validateBuilderProject,
} from '../frontend/lib/builder.js'
import {addTemplateToProject, BUILTIN_PACKAGES, packagesForType, searchPackages} from '../frontend/lib/packages.js'
import {StubAiProvider} from '../frontend/lib/ai-provider.js'
import type {BuilderProject} from '../src/types.js'

function project(): BuilderProject {
  return createProject('module', 'Notes', 'digital.modula.example', '1.0.0')
}

describe('the builder palette', () => {
  it('gives every type heading, text, button, image, list and card', () => {
    for (const type of ['module', 'game', 'plugin', 'extension', 'panel', 'tool'] as const) {
      const kinds = paletteForType(type).map((entry) => entry.kind)
      for (const kind of ['heading', 'text', 'button', 'image', 'list', 'card'] as const) {
        expect(kinds).toContain(kind)
      }
    }
  })

  it('gives the game canvas and the leaderboard only to games', () => {
    expect(paletteForType('game').map((entry) => entry.kind)).toContain('game-canvas')
    expect(paletteForType('game').map((entry) => entry.kind)).toContain('leaderboard')
    expect(paletteForType('module').map((entry) => entry.kind)).not.toContain('game-canvas')
    expect(paletteForType('module').map((entry) => entry.kind)).not.toContain('leaderboard')
    expect(paletteForType('panel').map((entry) => entry.kind)).toContain('form')
    expect(paletteForType('game').map((entry) => entry.kind)).not.toContain('form')
  })
})

describe('the canvas', () => {
  it('adds, moves, updates and removes blocks', () => {
    let p = project()
    p = addBlock(p, 'heading')
    p = addBlock(p, 'list')
    expect(p.blocks).toHaveLength(2)
    const first = p.blocks[0]!
    const second = p.blocks[1]!
    p = moveBlock(p, second.id, 'up')
    expect(p.blocks[0]!.id).toBe(second.id)
    p = updateBlock(p, first.id, {props: {text: 'New heading'}})
    expect(p.blocks.find((block) => block.id === first.id)?.props.text).toBe('New heading')
    p = removeBlock(p, first.id)
    expect(p.blocks).toHaveLength(1)
  })

  it('refuses a block the type cannot use', () => {
    expect(() => addBlock(project(), 'game-canvas')).toThrow(/not available for a module/)
  })

  it('drops incompatible blocks when the type changes', () => {
    let p = createProject('game', 'Arena', 'digital.modula.games.arena', '1.0.0')
    p = addBlock(p, 'game-canvas')
    p = addBlock(p, 'heading')
    expect(p.blocks).toHaveLength(2)
    p = setProjectType(p, 'module')
    expect(p.blocks).toHaveLength(1)
    expect(p.blocks[0]!.kind).toBe('heading')
  })

  it('validates the project (name, id, version, empty canvas)', () => {
    const empty = createProject('module')
    expect(validateBuilderProject(empty)).toContain('The project needs a name.')
    expect(validateBuilderProject(empty)).toContain('The project needs an identifier.')
    expect(validateBuilderProject(empty)).toContain('The canvas is empty — add a block from the palette, or ask the AI chat to build one.')
    const badVersion = {...project(), version: '1.0'}
    expect(validateBuilderProject(badVersion)).toContain('Version is not a valid semver (three numbers, for example 1.0.0).')
    const good = addBlock(project(), 'heading')
    expect(validateBuilderProject(good)).toEqual([])
  })

  it('turns a project into a draft body', () => {
    const p = addBlock(addBlock(project(), 'heading'), 'list')
    const body = projectToDraftBody(p)
    expect(body.contributionType).toBe('module')
    expect(body.contributionId).toBe('digital.modula.example')
    expect(body.version).toBe('1.0.0')
    expect(body.name).toBe('Notes')
    expect(body.description).toContain('2 blocks')
    expect(body.description).toContain('Heading')
    expect(body.description).toContain('List')
  })
})

describe('the universal builder — type-specific checks and templates', () => {
  it('requires a game canvas for a game, and something interactive for an extension', () => {
    const game = addBlock(createProject('game', 'Arena', 'digital.modula.games.arena', '1.0.0'), 'heading')
    expect(validateBuilderProject(game)).toContain('A game needs a game canvas — the play area.')
    const gameWithCanvas = addBlock(game, 'game-canvas')
    expect(validateBuilderProject(gameWithCanvas)).toEqual([])
    const extension = addBlock(createProject('extension', 'Ext', 'digital.modula.ext', '1.0.0'), 'text')
    expect(validateBuilderProject(extension)).toContain(
      'An extension needs something interactive — a button, a form or a list.',
    )
    const extensionWithButton = addBlock(extension, 'button')
    expect(validateBuilderProject(extensionWithButton)).toEqual([])
  })

  it('names the real Forge templates, and the one canvas template', () => {
    expect(packagingTemplateForType('module').templates).toEqual(['basic', 'records', 'dashboard', 'document', 'intelligence'])
    expect(packagingTemplateForType('panel').templates).toEqual(['scratchpad', 'glance', 'composer', 'utility'])
    expect(packagingTemplateForType('game').templates).toEqual(['arcade', 'puzzle', 'board', 'runner', 'voxel'])
    expect(packagingTemplateForType('plugin').templates).toContain('auto-tag')
    expect(packagingTemplateForType('extension').templates).toContain('dark-mode')
    expect(packagingTemplateForType('tool').templates).toEqual(['ai-assistant', 'formatter', 'automation'])
    expect(packagingTemplateForType('module').canvasTemplate).toBe('basic')
    expect(packagingTemplateForType('game').canvasTemplate).toBeUndefined()
  })

  it('preserves canvas blocks in a basic module draft', () => {
    const p = addBlock(addBlock(project(), 'heading'), 'list')
    const body = projectToDraftBody(p)
    expect(body.template).toBe('basic')
    expect(body.blocks?.map((block) => block.kind)).toEqual(['heading', 'list'])
    expect(body.blocks?.[0]?.props.text).toBe('Section heading')
  })

  it('refuses a canvas Forge cannot generate, in words, discarding nothing', () => {
    const game = {...addBlock(createProject('game', 'Arena', 'digital.modula.games.arena', '1.0.0'), 'game-canvas'), template: 'arcade'}
    expect(forgeDraftReadiness(game).join(' ')).toContain('game specification')
    expect(() => projectToDraftBody(game)).toThrow(/Nothing is sent/)
    const form = addBlock(project(), 'form')
    expect(forgeDraftReadiness(form).join(' ')).toContain('cannot generate form blocks')
    const noTemplate = createProject('panel', 'P', 'digital.modula.panel', '1.0.0')
    expect(forgeDraftReadiness(noTemplate).join(' ')).toContain('scratchpad, glance, composer, utility')
    const wrong = {...project(), template: 'arcade'}
    expect(forgeDraftReadiness(wrong).join(' ')).toContain('is not a module template')
  })

  it('holds accessibility words and the identifier to the server rules', () => {
    const badId = addBlock(createProject('module', 'X', 'Not An Id', '1.0.0'), 'heading')
    expect(validateBuilderProject(badId).join(' ')).toContain('reverse-domain')
    let p = addBlock(project(), 'image')
    p = updateBlock(p, p.blocks[0]!.id, {props: {caption: ''}})
    expect(validateBuilderProject(p).join(' ')).toContain('cannot see it')
    let b = addBlock(project(), 'button')
    b = updateBlock(b, b.blocks[0]!.id, {props: {label: ''}})
    expect(validateBuilderProject(b).join(' ')).toContain('button with no label')
  })
})

describe('refusals speak, and generated words stay in bounds', () => {
  it('checks card words and block label bounds', () => {
    let p = addBlock(project(), 'card')
    p = updateBlock(p, p.blocks[0]!.id, {props: {title: '', body: ''}})
    expect(validateBuilderProject(p).join(' ')).toContain('card with no title')
    let q = addBlock(project(), 'heading')
    q = updateBlock(q, q.blocks[0]!.id, {label: 'x'.repeat(121)})
    expect(validateBuilderProject(q).join(' ')).toContain('1 to 120')
  })

  it('keeps the fallback description within 1,000 characters', () => {
    let p = project()
    for (let i = 0; i < 24; i += 1) p = addBlock(p, 'heading')
    p = {...p, blocks: p.blocks.map((block) => ({...block, label: 'L'.repeat(120)}))}
    expect(projectToDraftBody(p).description.length).toBeLessThanOrEqual(1000)
  })

  it('never offers or silently drops a chat template for an extension', () => {
    const offered = packagesForType('extension').flatMap((entry) => entry.templates.map((t) => t.kind))
    expect(offered).not.toContain('chat')
    const chat = BUILTIN_PACKAGES.flatMap((entry) => entry.templates).find((t) => t.kind === 'chat')!
    const ext = createProject('extension', 'Ext', 'digital.modula.ext', '1.0.0')
    expect(() => addTemplateToProject(ext, chat)).toThrow(/cannot use; nothing was added/)
  })
})

describe('the packages library', () => {
  it('has four curated packages with unique templates', () => {
    expect(BUILTIN_PACKAGES).toHaveLength(4)
    const templateIds = BUILTIN_PACKAGES.flatMap((entry) => entry.templates.map((template) => template.templateId))
    expect(new Set(templateIds).size).toBe(templateIds.length)
    expect(BUILTIN_PACKAGES.map((entry) => entry.packageId)).toContain('ui-blocks')
    expect(BUILTIN_PACKAGES.map((entry) => entry.packageId)).toContain('game-components')
  })

  it('filters packages by contribution type', () => {
    expect(packagesForType('game').map((entry) => entry.packageId)).toContain('game-components')
    expect(packagesForType('game').map((entry) => entry.packageId)).not.toContain('forms-and-chat')
    expect(packagesForType('module').map((entry) => entry.packageId)).toContain('ui-blocks')
    expect(packagesForType('all')).toHaveLength(4)
  })

  it('searches packages by name, component or description', () => {
    expect(searchPackages(BUILTIN_PACKAGES, 'leaderboard')).toHaveLength(1)
    expect(searchPackages(BUILTIN_PACKAGES, 'leaderboard')[0]!.packageId).toBe('game-components')
    expect(searchPackages(BUILTIN_PACKAGES, 'no-such-package')).toHaveLength(0)
    expect(searchPackages(BUILTIN_PACKAGES, '')).toHaveLength(4)
  })

  it('drops a template into a project as a block', () => {
    const template = BUILTIN_PACKAGES[0]!.templates.find((entry) => entry.kind === 'button')!
    const p = addTemplateToProject(project(), template)
    expect(p.blocks).toHaveLength(1)
    expect(p.blocks[0]!.kind).toBe('button')
    expect(p.blocks[0]!.label).toBe(template.label)
    expect(p.blocks[0]!.props).toEqual(template.defaultProps)
  })
})

describe('the AI provider', () => {
  it('generates a plan from keywords, only for the type', async () => {
    const provider = new StubAiProvider()
    const plan = await provider.generate({
      prompt: 'a game with a leaderboard and a list',
      contributionType: 'game',
      existingBlocks: [],
    })
    expect(plan.blocks.map((block) => block.kind)).toContain('leaderboard')
    expect(plan.blocks.map((block) => block.kind)).toContain('list')
    expect(plan.summary.length).toBeGreaterThan(0)
  })

  it('does not offer a game block to a module', async () => {
    const provider = new StubAiProvider()
    const plan = await provider.generate({
      prompt: 'a game with a leaderboard',
      contributionType: 'module',
      existingBlocks: [],
    })
    expect(plan.blocks.map((block) => block.kind)).not.toContain('leaderboard')
    expect(plan.blocks.map((block) => block.kind)).not.toContain('game-canvas')
  })

  it('builds a generic plan for a prompt with no keywords', async () => {
    const provider = new StubAiProvider()
    const plan = await provider.generate({prompt: 'something nice', contributionType: 'module', existingBlocks: []})
    expect(plan.blocks.length).toBeGreaterThan(0)
  })

  it('appends a plan to the canvas', () => {
    const provider = new StubAiProvider()
    const p = project()
    return provider
      .generate({prompt: 'a list and a button', contributionType: 'module', existingBlocks: []})
      .then((plan) => {
        const next = applyAiPlan(p, plan)
        expect(next.blocks.map((block) => block.kind)).toContain('list')
        expect(next.blocks.map((block) => block.kind)).toContain('button')
      })
  })
})
