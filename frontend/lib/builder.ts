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
 * A project becomes a Forge draft through `projectToDraftBody`: the
 * identity (type, id, version, name, description) plus a description
 * line summarising the blocks. The blocks themselves stay in the
 * project — the packaging of blocks into a real package is a server
 * follow-up (the Forge packaging template for builder projects does
 * not exist yet), so the draft is the submission and the project is
 * the working copy.
 */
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
  {kind: 'heading', label: 'Heading', description: 'A title for a section.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'text', label: 'Text', description: 'A paragraph of text.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'button', label: 'Button', description: 'An action the user taps.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'image', label: 'Image', description: 'An image with a caption.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'list', label: 'List', description: 'A list of items, one per line.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'card', label: 'Card', description: 'A card with a title and a body.', types: ['module', 'game', 'plugin', 'extension', 'panel', 'other']},
  {kind: 'form', label: 'Form', description: 'A form with fields the user fills in.', types: ['module', 'panel', 'extension', 'other']},
  {kind: 'stats', label: 'Stats', description: 'A row of numbers (counts, totals).', types: ['module', 'game', 'panel', 'other']},
  {kind: 'chat', label: 'Chat', description: 'A conversation panel.', types: ['module', 'panel', 'other']},
  {kind: 'game-canvas', label: 'Game canvas', description: 'The play area of a game.', types: ['game']},
  {kind: 'leaderboard', label: 'Leaderboard', description: 'A ranked list of players and scores.', types: ['game']},
]

/** The palette for a contribution type — the block kinds it can use. */
export function paletteForType(type: ContributionType): BlockKindEntry[] {
  return BLOCK_KINDS.filter((entry) => entry.types.includes(type))
}

/** The packaging template the type picker drives. The template is
 *  recorded on the project and shown on the builder; the server
 *  applies it when the draft is generated (the Forge packaging
 *  template for builder projects does not exist yet — until it does,
 *  the template is a declaration, not an applied build). */
export const PACKAGING_TEMPLATES: {type: ContributionType; templateId: string; label: string; description: string}[] = [
  {type: 'module', templateId: 'forge-module-1.0', label: 'Module template', description: 'A module package: manifest, frontend, functions, settings.'},
  {type: 'game', templateId: 'forge-game-1.0', label: 'Game template', description: 'A game package: manifest, game canvas, leaderboard, settings.'},
  {type: 'plugin', templateId: 'forge-plugin-1.0', label: 'Plugin template', description: 'A plugin package: manifest, hooks, functions.'},
  {type: 'extension', templateId: 'forge-extension-1.0', label: 'Extension template', description: 'An extension package: manifest, host surface, functions.'},
  {type: 'panel', templateId: 'forge-panel-1.0', label: 'Panel template', description: 'A panel package: manifest, panel surface, widgets.'},
  {type: 'other', templateId: 'forge-other-1.0', label: 'Other template', description: 'A generic package: manifest and frontend.'},
]

export function packagingTemplateForType(type: ContributionType): {templateId: string; label: string; description: string} {
  return PACKAGING_TEMPLATES.find((entry) => entry.type === type) ?? PACKAGING_TEMPLATES[PACKAGING_TEMPLATES.length - 1]!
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
    anyOfKinds: ['button', 'form', 'chat', 'list'],
    message: 'An extension needs something interactive — a button, a form, a chat or a list.',
  },
  {type: 'module', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'plugin', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'panel', requiredKinds: [], anyOfKinds: [], message: ''},
  {type: 'other', requiredKinds: [], anyOfKinds: [], message: ''},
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
      return {items: 'Users: 0\nGames: 0'}
    case 'chat':
      return {placeholder: 'Say something…'}
    case 'game-canvas':
      return {title: 'Play'}
    case 'leaderboard':
      return {items: 'Player one: 0'}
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
    blocks: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function addBlock(project: BuilderProject, kind: BuilderBlockKind): BuilderProject {
  const entry = BLOCK_KINDS.find((item) => item.kind === kind)
  if (!entry || !entry.types.includes(project.contributionType)) return project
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
    blocks: project.blocks.filter((block) => allowed.has(block.kind)),
    updatedAt: new Date().toISOString(),
  }
}

export function validateBuilderProject(project: BuilderProject): string[] {
  const errors: string[] = []
  if (!project.name.trim()) errors.push('The project needs a name.')
  if (!project.contributionId.trim()) errors.push('The project needs an identifier.')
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
  }
  return errors
}

/** A project becomes a Forge draft: the identity plus a description
 *  line summarising the blocks. The blocks stay in the project — the
 *  packaging of blocks into a real package is a server follow-up. */
export function projectToDraftBody(project: BuilderProject): ForgeDraftCreateBody {
  const blockSummary = project.blocks.map((block) => block.label).join(', ')
  return {
    contributionType: project.contributionType,
    contributionId: project.contributionId.trim(),
    version: project.version.trim(),
    name: project.name.trim(),
    description:
      project.description.trim() ||
      `Built with the visual builder: ${project.blocks.length} block${project.blocks.length === 1 ? '' : 's'} (${blockSummary}).`,
    permissions: [],
  }
}

/** Append an AI plan's blocks to the canvas. */
export function applyAiPlan(project: BuilderProject, plan: AiBuildPlan): BuilderProject {
  const blocks = plan.blocks.map((block) => ({...block, id: newBlockId()}))
  return {...project, blocks: [...project.blocks, ...blocks], updatedAt: new Date().toISOString()}
}
