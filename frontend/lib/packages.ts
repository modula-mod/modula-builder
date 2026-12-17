/**
 * The packages library — curated packages of ready-made components
 * and blocks for the builder.
 *
 * A package is a bundle of component templates (a template is a block
 * kind with the defaults it ships with). A builder browses the
 * packages, picks a component, and drops it into their build. The
 * packages are bundled with the module (first-party, curated) — there
 * is no third-party package submission in v1, and a package never
 * executes code: a template is data (a kind + defaults), and the
 * builder renders it through the product-ui vocabulary.
 *
 * The three starter packages: UI blocks (the everyday building
 * blocks), game components (the play area, the leaderboard, the
 * numbers), and forms & chat (input and conversation).
 */
import type {BuilderBlock, BuilderBlockTemplate, BuilderPackage, BuilderProject, ContributionType} from '../../src/types.js'
import {newBlockId, paletteForType} from './builder.js'

export const BUILTIN_PACKAGES: BuilderPackage[] = [
  {
    packageId: 'ui-blocks',
    name: 'UI blocks',
    description: 'The everyday building blocks: headings, text, buttons, images, lists and cards.',
    contributionTypes: ['module', 'game', 'plugin', 'extension', 'panel', 'tool'],
    templates: [
      {templateId: 'ui-blocks-heading', kind: 'heading', label: 'Section heading', description: 'A title for a section.', defaultProps: {text: 'Section heading'}},
      {templateId: 'ui-blocks-text', kind: 'text', label: 'Paragraph', description: 'A paragraph of text.', defaultProps: {text: 'Write something here.'}},
      {templateId: 'ui-blocks-button', kind: 'button', label: 'Action button', description: 'An action the user taps.', defaultProps: {label: 'Tap me', action: ''}},
      {templateId: 'ui-blocks-image', kind: 'image', label: 'Image with caption', description: 'An image with a caption.', defaultProps: {caption: 'An image.'}},
      {templateId: 'ui-blocks-list', kind: 'list', label: 'Item list', description: 'A list of items, one per line.', defaultProps: {items: 'First item\nSecond item'}},
      {templateId: 'ui-blocks-card', kind: 'card', label: 'Card', description: 'A card with a title and a body.', defaultProps: {title: 'Card title', body: 'Card body.'}},
    ],
  },
  {
    packageId: 'game-components',
    name: 'Game components',
    description: 'What a game needs: the play area, the leaderboard and the numbers.',
    contributionTypes: ['game'],
    templates: [
      {templateId: 'game-components-canvas', kind: 'game-canvas', label: 'Game canvas', description: 'The play area of a game.', defaultProps: {title: 'Play'}},
      {templateId: 'game-components-leaderboard', kind: 'leaderboard', label: 'Leaderboard', description: 'A ranked list of players and scores.', defaultProps: {items: ''}},
      {templateId: 'game-components-stats', kind: 'stats', label: 'Score stats', description: 'A row of numbers (counts, totals).', defaultProps: {items: ''}},
    ],
  },
  {
    packageId: 'forms-and-chat',
    name: 'Forms & chat',
    description: 'Input and conversation: forms to fill in and a chat panel.',
    contributionTypes: ['module', 'panel', 'extension'],
    templates: [
      {templateId: 'forms-and-chat-form', kind: 'form', label: 'Form', description: 'A form with fields the user fills in.', defaultProps: {fields: 'Name\nEmail'}},
      {templateId: 'forms-and-chat-chat', kind: 'chat', label: 'Chat panel', description: 'A conversation panel.', defaultProps: {placeholder: 'Say something…'}},
    ],
  },
  {
    packageId: 'panels',
    name: 'Panel kit',
    description: 'Panels and dashboards: stats, lists and cards for a panel surface.',
    contributionTypes: ['panel', 'module'],
    templates: [
      {templateId: 'panels-stats', kind: 'stats', label: 'Stats row', description: 'A row of numbers (counts, totals).', defaultProps: {items: ''}},
      {templateId: 'panels-list', kind: 'list', label: 'Panel list', description: 'A list of items, one per line.', defaultProps: {items: 'First item\nSecond item'}},
      {templateId: 'panels-card', kind: 'card', label: 'Panel card', description: 'A card with a title and a body.', defaultProps: {title: 'Card title', body: 'Card body.'}},
    ],
  },
]

/** The packages for a contribution type. */
export function packagesForType(type: ContributionType | 'all'): BuilderPackage[] {
  if (type === 'all') return BUILTIN_PACKAGES
  // A package may serve a type while one of its templates cannot:
  // forms-and-chat serves extension, but chat is module/panel only.
  // Offer only the templates the palette can actually take.
  const allowed = new Set(paletteForType(type).map((entry) => entry.kind))
  return BUILTIN_PACKAGES.filter((entry) => entry.contributionTypes.includes(type))
    .map((entry) => ({...entry, templates: entry.templates.filter((template) => allowed.has(template.kind))}))
    .filter((entry) => entry.templates.length > 0)
}

/** Search the packages by name, description or template label. */
export function searchPackages(packages: BuilderPackage[], query: string): BuilderPackage[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return packages
  return packages.filter((entry) => {
    const haystack = `${entry.name} ${entry.description} ${entry.templates.map((template) => `${template.label} ${template.description}`).join(' ')}`.toLowerCase()
    return haystack.includes(needle)
  })
}

/** Drop a template into a project — the template becomes a block on
 *  the canvas, with the template's defaults. */
export function addTemplateToProject(project: BuilderProject, template: BuilderBlockTemplate): BuilderProject {
  if (!paletteForType(project.contributionType).some((entry) => entry.kind === template.kind)) {
    throw new Error(`“${template.label}” is a ${template.kind} block, which a ${project.contributionType} cannot use; nothing was added.`)
  }
  const block: BuilderBlock = {id: newBlockId(), kind: template.kind, label: template.label, props: {...template.defaultProps}}
  return {...project, blocks: [...project.blocks, block], updatedAt: new Date().toISOString()}
}
