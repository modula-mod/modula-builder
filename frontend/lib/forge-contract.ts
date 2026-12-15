/**
 * The Forge generator contract Builder builds against.
 *
 * Copied from the live server, not invented here: modula-latest main
 * 5dcd38f1a32ac4a33a7b67784916e409d787b349,
 * services/greenfield-api/src/forge/routes.ts (the draft body schema),
 * codegen-shared.ts (FORGE_TEMPLATES_BY_TYPE) and codegen.ts (the strict
 * per-type field allowlists and block palettes); rechecked against main
 * f5f267f3c29a4c4d6ce3d98f0b56cfaa84fd4035 for the typed-specification
 * refusals below. Forge PR #497 (generator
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
 *  The server defaults a module with no template to records (and an
 *  untyped old draft to a module on records); every other type must
 *  name a template. Builder is deliberately stricter: it always asks,
 *  so no draft is silently generated on a template nobody chose. */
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

/** The one panel surface the server confirms in v1. */
export const FORGE_PANEL_SURFACE = 'composer.media-panel'

/**
 * Why Builder cannot express this type/template yet, or undefined when
 * it can. Checked against the server parsers (parseModuleFields,
 * parsePanelFields, parseGameFields, parsePluginFields,
 * parseExtensionFields, parseToolFields), not just the route schema:
 *
 * - module basic (blocks, no collections), records and intelligence
 *   (collections/functions; intelligence needs a server function) are
 *   expressible. Document needs one collection declaring a body string
 *   field and dashboard needs dashboard.cards — Builder collections
 *   carry only id and title, and no cards are collected.
 * - panel scratchpad needs only the confirmed surface, so Builder
 *   collects it. Glance and composer need bindings plus their typed
 *   specification, utility needs its kind and spec; none is collected.
 * - game, plugin, extension and tool each need a typed specification
 *   Builder does not collect at all.
 *
 * Refusing here, before any request, is the point: sending the envelope
 * anyway only earns FORGE_UNGENERATABLE from the server.
 */
export function forgeUngeneratableError(
  type: ContributionType,
  template: string,
  spec: {surface?: string | undefined} = {},
): string | undefined {
  const missing = (what: string) =>
    `Builder does not collect ${what} yet, so a ${type} on the ${template} template cannot be generated. Nothing is sent.`
  if (type === 'module') {
    if (template === 'document') return missing('collection fields (document requires exactly one collection declaring a body field of type string; Builder collections carry only an id and a title)')
    if (template === 'dashboard') return missing('dashboard cards (dashboard requires 1 to 8 cards over declared collections)')
    return undefined
  }
  if (type === 'panel') {
    if (template !== 'scratchpad') return missing(FORGE_TYPED_SPEC_NEEDED.panel)
    if (spec.surface?.trim() !== FORGE_PANEL_SURFACE) {
      return `A scratchpad panel needs its host surface, and the only surface Forge confirms in v1 is ${FORGE_PANEL_SURFACE}. Set the surface to that. Nothing is sent.`
    }
    return undefined
  }
  if (type === 'extension') return missing('the site match patterns, the template specification, and MV3 permission strings (activeTab, storage, scripting, contextMenus) — Builder permissions are permission-and-reason objects')
  return missing(FORGE_TYPED_SPEC_NEEDED[type])
}
