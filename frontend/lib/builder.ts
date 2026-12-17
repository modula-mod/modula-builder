/**
 * The builder — pure functions over a BuilderProject.
 *
 * The canvas is an ordered list of blocks. The palette is the block
 * kinds available for the project's contribution type (a game gets the
 * game canvas and the leaderboard; a module gets the form and the stats;
 * every type gets heading, text, button, image, list and card). The
 * type picker drives the palette and the packaging template the draft
 * will use.
 *
 * A project becomes a Forge draft through `projectToDraftBody` only
 * where Forge can really generate the canvas: a module on the basic
 * template, blocks preserved. Every other type and template is a
 * preview until Builder collects its typed specification, and the
 * refusal says exactly what is missing.
 */
import {FORGE_MODULE_BLOCK_KINDS, FORGE_MODULE_BLOCK_LIMIT, FORGE_TEMPLATES_BY_TYPE, FORGE_TYPED_SPEC_NEEDED, forgeTemplateError} from './forge-contract.js'
import {isValidReverseDomainId} from './new-submission.js'
import type {
  AiBuildPlan,
  BuilderBlock,
  BuilderBlockKind,
  BuilderProject,
  ContributionType,
  ForgeDraftCreateBody,
} from '../../src/types.js'

export type BlockKindEntry = {
  kind: BuilderBlockKind
  label: string
  description: string
  /** The contribution types this kind is available for. */
  types: ContributionType[]
}

export const BLOCK_KINDS: BlockKindEntry[] = [
  {kind: 'heading', label: 'Heading', description: 'A title for a section.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'text', label: 'Text', description: 'A paragraph of text.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'button', label: 'Button', description: 'An action the user taps.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'image', label: 'Image', description: 'An image with a caption.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'list', label: 'List', description: 'A list of items, one per line.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'card', label: 'Card', description: 'A card with a title and a body.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'tool']},
  {kind: 'form', label: 'Form', description: 'A form with fields the user fills in.', types: ['module', 'panel', 'extension']},
  {kind: 'stats', label: 'Stats', description: 'A row of numbers (counts, totals).', types: ['module', 'game', 'panel']},
  {kind: 'chat', label: 'Chat', description: 'A conversation panel.', types: ['module', 'panel']},
  {kind: 'game-canvas', label: 'Game canvas', description: 'The play area of a game.', types: ['game']},
  {kind: 'leaderboard', label: 'Leaderboard', description: 'A ranked list of players and scores.', types: ['game']},
]

/** The palette for a contribution type — the block kinds it can use. */
export function paletteForType(type: ContributionType): BlockKindEntry[] {
  return BLOCK_KINDS.filter((entry) => entry.types.includes(type))
}

/** The real Forge generator templates for a type. There is no single
 *  packaging template per type and no invented "forge-module-1.0": a
 *  module alone has five, and the canvas can generate exactly one of
 *  them (basic). `canvasTemplate` says so plainly. */
export function packagingTemplateForType(type: ContributionType): {
  type: ContributionType
  templates: readonly string[]
  canvasTemplate: string | undefined
  label: string
  description: string
} {
  const templates = FORGE_TEMPLATES_BY_TYPE[type]
  return {
    type,
    templates,
    canvasTemplate: type === 'module' ? 'basic' : undefined,
    label: `${type} templates`,
    description:
      type === 'module'
        ? `Forge module templates: ${templates.join(', ')}. The canvas generates basic; the rest need ${FORGE_TYPED_SPEC_NEEDED.module}.`
        : `Forge ${type} templates: ${templates.join(', ')}. The canvas is a preview here — a draft needs ${FORGE_TYPED_SPEC_NEEDED[type]}.`,
  }
}

/** The type-specific checks: what a build of this type must contain
 *  beyond "not empty". A game is not a game without a play area; an
 *  extension is not an extension without something interactive. */
export const TYPE_REQUIREMENTS: {type: ContributionType; requiredKinds: BuilderBlockKind[]; anyOfKinds: BuilderBlockKind[]; message: string}[] = [
  {
    type: 'game',
    requiredKinds: ['game-canvas'],
    anyOfKinds: [],
    message: 'A game needs a game canvas — the play area.',
  },
  {
    type: 'extension',
    requiredKinds: [],
    anyOfKinds: ['button', 'form', 'list'],
    message: 'An extension needs something interactive — a button, a form or a list.',
  },
  {type: 'module', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'plugin', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'panel', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'tool', requiredKinds: [], anyOfKinds: [], message: ''},
]

/** The default properties for a new block of a kind. */
export function defaultBlockProps(kind: BuilderBlockKind): Record<string, string> {
  switch (kind) {
    case 'heading':
      return {text: 'Section heading'}
    case 'text':
      return {text: 'Write something here.'}
    case 'button':
      return {label: 'Tap me', action: ''}
    case 'image':
      return {caption: 'An image.'}
    case 'list':
      return {items: 'First item\nSecond item'}
    case 'card':
      return {title: 'Card title', body: 'Card body.'}
    case 'form':
      return {fields: 'Name\nEmail'}
    case 'stats':
      return {items: ''}
    case 'chat':
      return {placeholder: 'Say something…'}
    case 'game-canvas':
      return {title: 'Play'}
    case 'leaderboard':
      return {items: ''}
  }
}

let blockCounter = 0

export function newBlockId(): string {
  blockCounter += 1
  return `block-${Date.now().toString(36)}-${blockCounter}`
}

export function createProject(
  contributionType: ContributionType,
  name = '',
  contributionId = '',
  version = '1.0.0',
): BuilderProject {
  const now = new Date().toISOString()
  return {
    projectId: `project-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`,
    contributionType,
    name,
    contributionId,
    version,
    description: '',
    template: contributionType === 'module' ? 'basic' : undefined,
    blocks: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function addBlock(project: BuilderProject, kind: BuilderBlockKind): BuilderProject {
  const entry = BLOCK_KINDS.find((item) => item.kind === kind)
  if (!entry || !entry.types.includes(project.contributionType)) {
    throw new Error(`A ${kind} block is not available for a ${project.contributionType}; nothing was added.`)
  }
  const block: BuilderBlock = {id: newBlockId(), kind, label: entry.label, props: defaultBlockProps(kind)}
  return {...project, blocks: [...project.blocks, block], updatedAt: new Date().toISOString()}
}

export function removeBlock(project: BuilderProject, blockId: string): BuilderProject {
  return {...project, blocks: project.blocks.filter((block) => block.id !== blockId), updatedAt: new Date().toISOString()}
}

export function moveBlock(project: BuilderProject, blockId: string, direction: 'up' | 'down'): BuilderProject {
  const index = project.blocks.findIndex((block) => block.id === blockId)
  if (index < 0) return project
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= project.blocks.length) return project
  const blocks = [...project.blocks]
  const [moved] = blocks.splice(index, 1)
  if (!moved) return project
  blocks.splice(target, 0, moved)
  return {...project, blocks, updatedAt: new Date().toISOString()}
}

export function updateBlock(
  project: BuilderProject,
  blockId: string,
  patch: Partial<Omit<BuilderBlock, 'id' | 'kind'>> & {props?: Record<string, string>},
): BuilderProject {
  return {
    ...project,
    blocks: project.blocks.map((block) =>
      block.id === blockId
        ? {...block, ...patch, props: patch.props ? {...block.props, ...patch.props} : block.props}
        : block,
    ),
    updatedAt: new Date().toISOString(),
  }
}

export function setProjectType(project: BuilderProject, contributionType: ContributionType): BuilderProject {
  // Changing the type drops the blocks the new type cannot use.
  const allowed = new Set(paletteForType(contributionType).map((entry) => entry.kind))
  return {
    ...project,
    contributionType,
    template: contributionType === 'module' ? 'basic' : undefined,
    blocks: project.blocks.filter((block) => allowed.has(block.kind)),
    updatedAt: new Date().toISOString(),
  }
}

export function validateBuilderProject(project: BuilderProject): string[] {
  const errors: string[] = []
  if (!project.name.trim()) errors.push('The project needs a name.')
  else if (project.name.trim().length > 120) errors.push('The name is longer than 120 characters — Forge will refuse it. Shorten the name.')
  if (project.description.trim().length > 1000) errors.push('The description is longer than 1,000 characters — Forge will refuse it. Shorten the description.')
  if (!project.contributionId.trim()) errors.push('The project needs an identifier.')
  else if (!isValidReverseDomainId(project.contributionId)) {
    errors.push('The identifier is not a reverse-domain id (lowercase, dot-separated, for example digital.modula.example).')
  }
  if (project.template !== undefined) {
    const templateError = forgeTemplateError(project.contributionType, project.template)
    if (templateError) errors.push(templateError)
  }
  if (!/^\d+\.\d+\.\d+$/.test(project.version.trim())) errors.push('Version is not a valid semver (three numbers, for example 1.0.0).')
  if (project.blocks.length === 0) errors.push('The canvas is empty — add a block from the palette, or ask the AI chat to build one.')
  const requirement = TYPE_REQUIREMENTS.find((entry) => entry.type === project.contributionType)
  if (requirement) {
    for (const kind of requirement.requiredKinds) {
      if (!project.blocks.some((block) => block.kind === kind)) errors.push(requirement.message)
    }
    if (requirement.anyOfKinds.length > 0 && !project.blocks.some((block) => requirement.anyOfKinds.includes(block.kind))) {
      errors.push(requirement.message)
    }
  }
  for (const block of project.blocks) {
    if (!paletteForType(project.contributionType).some((entry) => entry.kind === block.kind)) {
      errors.push(`Block “${block.label}” is not available for a ${project.contributionType}.`)
    }
    if (!block.label.trim() || block.label.length > 120) {
      errors.push('Every block label must be 1 to 120 characters; fix the block label.')
    }
    // Accessibility is part of the block, not a polish step: a screen
    // reader needs the words every sighted person gets from the layout.
    const prop = (key: string) => (block.props[key] ?? '').trim()
    if ((block.kind === 'heading' || block.kind === 'text') && !prop('text')) {
      errors.push(`Block “${block.label}” has no text. Write the words, or remove the block.`)
    }
    if (block.kind === 'button' && !prop('label')) {
      errors.push(`Block “${block.label}” is a button with no label. Name what tapping it does.`)
    }
    if (block.kind === 'image' && !prop('caption')) {
      errors.push(`Block “${block.label}” is an image with no caption. Describe the image for people who cannot see it.`)
    }
    if (block.kind === 'list' && !prop('items')) {
      errors.push(`Block “${block.label}” is an empty list. Add an item, or remove the block.`)
    }
    if (block.kind === 'card' && (!prop('title') || !prop('body'))) {
      errors.push(`Block “${block.label}” is a card with no ${!prop('title') ? 'title' : 'body'}. Write the words a screen reader will read, or remove the block.`)
    }
    if (block.kind === 'form') {
      const fields = prop('fields').split('\n').map((field) => field.trim()).filter(Boolean)
      if (fields.length === 0) errors.push(`Block “${block.label}” is a form with no fields. Name a field, or remove the block.`)
      else if (new Set(fields.map((field) => field.toLowerCase())).size !== fields.length) {
        errors.push(`Block “${block.label}” repeats a field name. Every field needs its own label.`)
      }
    }
  }
  return errors
}

/** Whether this canvas can really become a Forge draft, and if not, why
 *  in words a person can act on. Only a module on the basic template
 *  carries blocks (six kinds, at most 24). Everything else is generated
 *  from a typed specification Builder does not collect yet — the old
 *  code sent a description line and threw the blocks away, for every
 *  type, and called that a submission. */
export function forgeDraftReadiness(project: BuilderProject): string[] {
  const errors = validateBuilderProject(project)
  const templateError = forgeTemplateError(project.contributionType, project.template)
  if (templateError && !errors.includes(templateError)) errors.push(templateError)
  if (project.contributionType !== 'module' || project.template !== 'basic') {
    errors.push(
      `The canvas is a preview for a ${project.contributionType}${project.template ? ` on the ${project.template} template` : ''}: ` +
        `Forge generates it from ${FORGE_TYPED_SPEC_NEEDED[project.contributionType]}, which Builder does not collect yet. ` +
        'Nothing is sent, so no work is silently discarded.',
    )
    return errors
  }
  const outside = [...new Set(project.blocks.map((block) => block.kind).filter((kind) => !(FORGE_MODULE_BLOCK_KINDS as readonly string[]).includes(kind)))]
  if (outside.length > 0) {
    errors.push(
      `The basic module template cannot generate ${outside.join(', ')} blocks. ` +
        `Its palette is ${FORGE_MODULE_BLOCK_KINDS.join(', ')} — remove those blocks, or keep the canvas as a preview.`,
    )
  }
  if (project.blocks.length > FORGE_MODULE_BLOCK_LIMIT) {
    errors.push(`The basic module template accepts at most ${FORGE_MODULE_BLOCK_LIMIT} blocks; this canvas has ${project.blocks.length}. Remove ${project.blocks.length - FORGE_MODULE_BLOCK_LIMIT}.`)
  }
  return errors
}

/** A project becomes a Forge draft, blocks and all — or it refuses in
 *  words. See forgeDraftReadiness: a module on basic is the one canvas
 *  Forge can generate today. */
export function projectToDraftBody(project: BuilderProject): ForgeDraftCreateBody {
  const errors = forgeDraftReadiness(project)
  if (errors.length > 0) throw new Error(errors.join(' '))
  const blockSummary = project.blocks.map((block) => block.label).join(', ')
  const withSummary = `Built with the visual builder: ${project.blocks.length} block${project.blocks.length === 1 ? '' : 's'} (${blockSummary}).`
  // Long labels must not push the generated description past the
  // server 1,000 character bound; drop the summary, keep the truth.
  const fallback = withSummary.length <= 1000 ? withSummary : `Built with the visual builder: ${project.blocks.length} blocks.`
  return {
    contributionType: project.contributionType,
    contributionId: project.contributionId.trim(),
    version: project.version.trim(),
    name: project.name.trim(),
    description:
      project.description.trim() || fallback,
    permissions: [],
    template: 'basic',
    blocks: project.blocks.map((block) => ({kind: block.kind, label: block.label, props: {...block.props}})),
  }
}

/** Append an AI plan's blocks to the canvas. */
export function applyAiPlan(project: BuilderProject, plan: AiBuildPlan): BuilderProject {
  const blocks = plan.blocks.map((block) => ({...block, id: newBlockId()}))
  return {...project, blocks: [...project.blocks, ...blocks], updatedAt: new Date().toISOString()}
}
