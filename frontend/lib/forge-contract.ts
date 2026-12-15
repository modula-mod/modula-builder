/**
 * The Forge generator contract Builder builds against.
 *
 * Copied from the live server, not invented here: modula-latest main
 * 5dcd38f1a32ac4a33a7b67784916e409d787b349,
 * services/greenfield-api/src/forge/routes.ts (the draft body schema),
 * codegen-shared.ts (FORGE_TEMPLATES_BY_TYPE) and codegen.ts (the strict
 * per-type field allowlists and block palettes). Forge PR #497 (generator
 * v8, f0a46bf7 at the time of writing) adds module surfaces — identity
 * tabs, widgets, board surfaces and composer panels a module can declare
 * — and does not change these type or template names; Builder does not
 * send those surface fields yet, because the canvas cannot express them.
 *
 * The standards behind it, also not amended here: MPS 1.0 keeps the
 * released frontend declarative, and a panel or tab is a contribution
 * surface shipped by a product, not a bare installable kind (MPS PR #17,
 * Module Standard PR #6, Templates PR #10, module generator PR #7). The
 * canvas in this module is a preview. No host executes React Native
 * contribution source today, so nothing here presents a preview as the
 * shipped runtime.
 */
import type {ContributionType} from '../../src/types.js'

/** Every type the Forge draft route accepts. There is no "other": a draft
 *  that names one is refused by the server schema. */
export const FORGE_CONTRIBUTION_TYPES: ContributionType[] = ['module', 'panel', 'game', 'plugin', 'extension', 'tool']

/** The real generator templates, per type. The previous Builder ids
 *  ("forge-module-1.0" and friends) existed nowhere on the server. */
export const FORGE_TEMPLATES_BY_TYPE: Record<ContributionType, readonly string[]> = {
  module: ['basic', 'records', 'dashboard', 'document', 'intelligence'],
  panel: ['scratchpad', 'glance', 'composer', 'utility'],
  game: ['arcade', 'puzzle', 'board', 'runner', 'voxel'],
  plugin: ['auto-tag', 'audit-trail', 'duplicate-guard', 'digest', 'archive'],
  extension: ['notes', 'reader', 'cleaner', 'password', 'dark-mode'],
  tool: ['ai-assistant', 'formatter', 'automation'],
}

/** Block kinds the module "basic" template accepts, at most 24 blocks.
 *  Blocks are refused on every other module template. */
export const FORGE_MODULE_BLOCK_KINDS = ['heading', 'text', 'button', 'image', 'list', 'card'] as const
export const FORGE_MODULE_BLOCK_LIMIT = 24

/** A source repository is a modula-mod slug, never a URL: the route
 *  pattern is ^modula-mod/[a-z0-9][a-z0-9-]*$. */
export const SOURCE_REPOSITORY_PATTERN = /^modula-mod\/[a-z0-9][a-z0-9-]*$/

export function forgeTemplatesForType(type: ContributionType): readonly string[] {
  return FORGE_TEMPLATES_BY_TYPE[type]
}

export function isForgeTemplate(type: ContributionType, template: string): boolean {
  return FORGE_TEMPLATES_BY_TYPE[type].includes(template)
}

/** A human refusal for a missing or wrong template, naming the fix.
 *  Forge defaults an untyped old draft to a module, but a draft that
 *  names its type must name a template for that type. */
export function forgeTemplateError(type: ContributionType, template: string | undefined): string | undefined {
  const allowed = FORGE_TEMPLATES_BY_TYPE[type].join(', ')
  if (!template?.trim()) return `Choose a ${type} template — Forge will not guess one. The ${type} templates are: ${allowed}.`
  if (!isForgeTemplate(type, template.trim())) {
    return `“${template.trim()}” is not a ${type} template. Choose one of: ${allowed}.`
  }
  return undefined
}

/** What a typed draft still needs beyond a canvas, in words. The canvas
 *  blocks only carry into a module on the basic template; every other
 *  type is generated from a typed specification Builder does not collect
 *  yet, so sending the canvas anyway would silently throw the work away. */
export const FORGE_TYPED_SPEC_NEEDED: Record<ContributionType, string> = {
  module: 'collections, functions, dashboard cards or scoring rules for the chosen template',
  panel: 'a host surface and the template specification (items, glance, composer or utility)',
  game: 'the game specification for the chosen template (grid, board, speed, scoring and the rest)',
  plugin: 'the target module and collection, with its rules or hooks',
  extension: 'the site match patterns and the template specification',
  tool: 'the single host module, its version range, contributions and operations',
}
