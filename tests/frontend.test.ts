/**
 * Frontend registry tests — the routes, screens, actions and navigation
 * agree with each other and with the manifest, and the bundled resources
 * and the security checklist are well-formed.
 *
 * The registry is plain data (the real `@modula/product-ui` is
 * compiler-only: `route()` throws at runtime, so the routes are
 * `RouteDeclaration` values, not `route()` calls). The compiled
 * frontend is tested separately in `tests/compiled-frontend.test.ts`,
 * which compiles `frontend/index.tsx` with the real compiler and
 * asserts the IR agrees with this registry.
 */
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'
import {BUILDER_ROUTES} from '../frontend/app/routes.js'
import {BUILDER_SCREENS} from '../frontend/app/screens.js'
import {BUILDER_ACTIONS} from '../frontend/app/actions.js'
import {BUILDER_NAVIGATION} from '../frontend/app/navigation.js'
import {BUILDER_RESOURCES} from '../frontend/lib/resources.js'
import {
  EMPTY_FORM,
  isValidReverseDomainId,
  isValidSemver,
  isValidSourceRepository,
  parseLines,
  validateNewSubmissionForm,
} from '../frontend/lib/new-submission.js'
import {SECURITY_CHECKLIST, CONTRIBUTION_TYPES, DEFAULT_BUILDER_SETTINGS} from '../src/types.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))

describe('frontend registries', () => {
  it('has 14 routes, 14 screens and 9 actions', () => {
    // 14 routes: the 10 top-level routes in the manifest plus the 4
    // frontend-internal routes (review, submission, new submission,
    // builder chat).
    expect(BUILDER_ROUTES).toHaveLength(14)
    expect(BUILDER_SCREENS).toHaveLength(14)
    expect(BUILDER_ACTIONS).toHaveLength(9)
  })

  it('has every route screen in the registry and every screen reachable', () => {
    const screenIds = new Set(BUILDER_SCREENS.map((screen) => screen.id))
    for (const route of BUILDER_ROUTES) expect(screenIds.has(route.viewId)).toBe(true)
    for (const screen of BUILDER_SCREENS) {
      expect(BUILDER_ROUTES.some((route) => route.viewId === screen.id)).toBe(true)
    }
  })

  it('has 12 compiled screens and 2 pending-capability screens', () => {
    // The visual builder canvas (builder) and the AI chat
    // (builder-chat) are outside the compiled MPS frontend artifact:
    // the bounded language cannot express them (design doc 4.1/4.2).
    const compiled = BUILDER_SCREENS.filter((screen) => screen.compiled)
    const pending = BUILDER_SCREENS.filter((screen) => !screen.compiled)
    expect(compiled).toHaveLength(12)
    expect(pending.map((screen) => screen.id)).toEqual(['builder', 'builder-chat'])
    for (const screen of pending) {
      expect(BUILDER_ROUTES.some((route) => route.viewId === screen.id)).toBe(true)
    }
  })

  it('has the detail routes as sheets and the rest as pages (the default)', () => {
    const sheets = new Set(['review-detail', 'submission-detail', 'new-submission'])
    for (const route of BUILDER_ROUTES) {
      expect(route.presentation).toBe(sheets.has(route.viewId) ? 'sheet' : undefined)
    }
  })

  it('has the actions matching the manifest functions one for one', () => {
    const manifestIds = new Set(manifest.contributions.functions.map((fn: {id: string}) => fn.id))
    const actionIds = new Set(BUILDER_ACTIONS.map((action) => action.id))
    expect([...actionIds].sort()).toEqual([...manifestIds].sort())
    for (const action of BUILDER_ACTIONS) {
      const fn = manifest.contributions.functions.find((entry: {id: string; inputSchemaRef: string; outputSchemaRef: string}) => entry.id === action.id)
      expect(fn).toBeDefined()
      expect(action.inputSchemaRef).toBe(fn!.inputSchemaRef)
      expect(action.outputSchemaRef).toBe(fn!.outputSchemaRef)
    }
  })

  it('has the navigation covering the 10 top-level sections', () => {
    expect(BUILDER_NAVIGATION.kind).toBe('tabs')
    expect(BUILDER_NAVIGATION.items).toHaveLength(10)
    expect(BUILDER_NAVIGATION.items[1]!.id).toBe('builder')
    expect(BUILDER_NAVIGATION.items[2]!.id).toBe('packages')
    expect(BUILDER_NAVIGATION.items[3]!.id).toBe('reviews')
  })

  it('has the screen routes matching the manifest routes', () => {
    const manifestPaths = new Set(manifest.contributions.routes.map((route: {path: string}) => route.path))
    for (const screen of BUILDER_SCREENS) {
      if (screen.id === 'review-detail' || screen.id === 'submission-detail' || screen.id === 'new-submission' || screen.id === 'builder-chat') continue
      expect(manifestPaths.has(screen.path)).toBe(true)
    }
  })
})

describe('contribution types and the security checklist', () => {
  it('has six contribution types, module first', () => {
    expect(CONTRIBUTION_TYPES.map((entry) => entry.type)).toEqual([
      'module', 'game', 'plugin', 'extension', 'panel', 'tool',
    ])
    expect(CONTRIBUTION_TYPES[1]!.idLabel).toBe('Game ID')
  })

  it('has a six-item security checklist with unique ids', () => {
    expect(SECURITY_CHECKLIST).toHaveLength(6)
    expect(new Set(SECURITY_CHECKLIST.map((item) => item.id)).size).toBe(6)
    expect(SECURITY_CHECKLIST.map((item) => item.id)).toContain('static-scan')
    expect(SECURITY_CHECKLIST.map((item) => item.id)).toContain('no-remote-code')
    expect(SECURITY_CHECKLIST.map((item) => item.id)).toContain('no-exfiltration')
  })

  it('has the bundled resources well-formed', () => {
    expect(BUILDER_RESOURCES.length).toBeGreaterThanOrEqual(10)
    const ids = new Set(BUILDER_RESOURCES.map((resource) => resource.id))
    expect(ids.size).toBe(BUILDER_RESOURCES.length)
    for (const resource of BUILDER_RESOURCES) {
      expect(resource.title.length).toBeGreaterThan(0)
      expect(resource.summary.length).toBeGreaterThan(0)
      expect(resource.body.length).toBeGreaterThan(0)
    }
    expect(ids.has('security-review-checklist')).toBe(true)
    expect(ids.has('contribution-types')).toBe(true)
    expect(ids.has('permissions-guide')).toBe(true)
    expect(ids.has('review-workflow')).toBe(true)
    expect(ids.has('publishing-checklist')).toBe(true)
    expect(ids.has('troubleshooting')).toBe(true)
    expect(ids.has('glossary')).toBe(true)
    expect(new Set(BUILDER_RESOURCES.map((resource) => resource.kind)).size).toBe(4)
  })
})

describe('new submission validation', () => {
  it('accepts a semver and rejects anything else', () => {
    expect(isValidSemver('1.0.0')).toBe(true)
    expect(isValidSemver('0.3.12')).toBe(true)
    expect(isValidSemver('1.0')).toBe(false)
    expect(isValidSemver('v1.0.0')).toBe(false)
    expect(isValidSemver('1.0.0-beta')).toBe(false)
    expect(isValidSemver('')).toBe(false)
  })

  it('accepts a reverse-domain id and rejects anything else', () => {
    expect(isValidReverseDomainId('digital.modula.example')).toBe(true)
    expect(isValidReverseDomainId('digital.modula.games.orbit-arena')).toBe(true)
    expect(isValidReverseDomainId('digital')).toBe(false)
    expect(isValidReverseDomainId('Digital.Modula.Example')).toBe(false)
    expect(isValidReverseDomainId('digital_modula.example')).toBe(false)
    expect(isValidReverseDomainId('digital.modula example')).toBe(false)
    expect(isValidReverseDomainId('')).toBe(false)
  })

  it('accepts an empty source repository and a modula-mod slug, never a URL', () => {
    expect(isValidSourceRepository('')).toBe(true)
    expect(isValidSourceRepository('modula-mod/modula-example')).toBe(true)
    expect(isValidSourceRepository('https://github.com/modula-mod/modula-example')).toBe(false)
    expect(isValidSourceRepository('http://github.com/modula-mod/modula-example')).toBe(false)
    expect(isValidSourceRepository('not-a-url')).toBe(false)
  })

  it('validates the whole form, including a permission without a reason', () => {
    const valid = {
      ...EMPTY_FORM,
      contributionId: 'digital.modula.example',
      name: 'Example',
      description: 'An example contribution.',
      permissions: [{permission: 'routes:register', reason: 'Register the module host routes.'}],
    }
    expect(validateNewSubmissionForm(valid)).toEqual([])
    expect(validateNewSubmissionForm({...valid, version: '1.0'})).toContain(
      'Version is not a valid semver (three numbers, for example 1.0.0).',
    )
    expect(validateNewSubmissionForm({...valid, contributionId: 'Example'})).toContain(
      'Identifier is not a reverse-domain id (lowercase, dot-separated, for example digital.modula.example).',
    )
    expect(validateNewSubmissionForm({...valid, permissions: [{permission: 'routes:register', reason: ''}]})).toContain(
      'Permission “routes:register” needs a reason.',
    )
    expect(validateNewSubmissionForm({...valid, name: ''})).toContain('Name is required.')
    expect(validateNewSubmissionForm({...valid, template: 'arcade'}).join(' ')).toContain('is not a module template')
    expect(validateNewSubmissionForm({...valid, contributionType: 'game', template: 'arcade', collectionsText: 'notes'}).join(' ')).toContain('belong to a module')
    // Ungeneratable drafts are refused in words, not passed to Forge.
    const bare = {...valid, permissions: []}
    expect(validateNewSubmissionForm({...bare, contributionType: 'game', template: 'arcade'}).join(' ')).toContain('game specification')
    expect(validateNewSubmissionForm({...bare, contributionType: 'plugin', template: 'auto-tag'}).join(' ')).toContain('target module')
    expect(validateNewSubmissionForm({...bare, contributionType: 'extension', template: 'notes'}).join(' ')).toContain('match patterns')
    expect(validateNewSubmissionForm({...bare, contributionType: 'tool', template: 'formatter'}).join(' ')).toContain('host module')
    expect(validateNewSubmissionForm({...bare, template: 'document'}).join(' ')).toContain('body field')
    expect(validateNewSubmissionForm({...bare, template: 'dashboard'}).join(' ')).toContain('dashboard cards')
    expect(validateNewSubmissionForm({...bare, template: 'intelligence', functionsText: 'score'}).join(' ')).toContain('server function')
    expect(validateNewSubmissionForm({...bare, template: 'basic', collectionsText: 'notes'}).join(' ')).toContain('no collections')
    expect(validateNewSubmissionForm({...bare, contributionType: 'panel', template: 'scratchpad'}).join(' ')).toContain('composer.media-panel')
    expect(validateNewSubmissionForm({...bare, contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel'})).toEqual([])
    expect(validateNewSubmissionForm({...valid, contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel'}).join(' ')).toContain('no permissions')
    expect(validateNewSubmissionForm({...valid, contributionType: 'extension', template: 'notes'}).join(' ')).toContain('MV3 strings')
  })

  it('parses newline-separated collections and functions', () => {
    expect(parseLines('notes\nsettings\n')).toEqual(['notes', 'settings'])
    expect(parseLines('  \nnote.create\n\nnote.list  ')).toEqual(['note.create', 'note.list'])
  })
})

describe('settings defaults', () => {
  it('has DEFAULT_BUILDER_SETTINGS matching the manifest settingsDefaults', () => {
    expect(DEFAULT_BUILDER_SETTINGS).toEqual(manifest.extensions.settingsDefaults)
  })

  it('has a settings schema that accepts the defaults', () => {
    const schema = JSON.parse(readFileSync(join(ROOT, 'schemas/builder-settings.v1.schema.json'), 'utf8'))
    for (const key of Object.keys(manifest.extensions.settingsDefaults)) {
      expect(schema.properties[key]).toBeDefined()
    }
  })
})
