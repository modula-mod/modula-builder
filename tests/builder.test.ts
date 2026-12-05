/**
 * Builder tests — the visual builder: palette, canvas, properties,
 * validation, the draft handoff, and the AI provider interface.
 */
import {describe, expect, it} from 'vitest'
import {
  addBlock,
  applyAiPlan,
  createProject,
  moveBlock,
  paletteForType,
  projectToDraftBody,
  removeBlock,
  setProjectType,
  updateBlock,
  validateBuilderProject,
} from '../frontend/lib/builder.js'
import {StubAiProvider} from '../frontend/lib/ai-provider.js'
import type {BuilderProject} from '../src/types.js'

function project(): BuilderProject {
  return createProject('module', 'Notes', 'digital.modula.example', '1.0.0')
}

describe('the builder palette', () => {
  it('gives every type heading, text, button, image, list and card', () => {
    for (const type of ['module', 'game', 'plugin', 'extension', 'panel', 'other'] as const) {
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
    const p = addBlock(project(), 'game-canvas')
    expect(p.blocks).toHaveLength(0)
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
