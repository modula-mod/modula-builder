/**
 * Frontend registry tests — the routes, screens, actions and navigation
 * agree with each other and with the manifest, and the bundled resources
 * and the security checklist are well-formed.
 */
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'
import {BUILDER_ROUTES} from '../frontend/app/routes.js'
import {BUILDER_SCREENS} from '../frontend/app/screens.js'
import {BUILDER_ACTIONS} from '../frontend/app/actions.js'
import {BUILDER_NAVIGATION} from '../frontend/app/navigation.js'
import {BUILDER_SCREEN_COMPONENTS} from '../frontend/app/BuilderApp.js'
import {BUILDER_RESOURCES} from '../frontend/lib/resources.js'
import {SECURITY_CHECKLIST, CONTRIBUTION_TYPES, DEFAULT_BUILDER_SETTINGS} from '../src/types.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))

describe('frontend registries', () => {
  it('has 11 routes, 11 screens and 9 actions', () => {
    // 11 routes: the 8 top-level routes in the manifest plus the 3
    // frontend-internal detail routes (review, submission, new submission).
    expect(BUILDER_ROUTES).toHaveLength(11)
    expect(BUILDER_SCREENS).toHaveLength(11)
    expect(BUILDER_ACTIONS).toHaveLength(9)
  })

  it('has every route screen in the registry and every screen reachable', () => {
    const screenIds = new Set(BUILDER_SCREENS.map((screen) => screen.id))
    for (const route of BUILDER_ROUTES) expect(screenIds.has(route.screenId)).toBe(true)
    for (const screen of BUILDER_SCREENS) {
      expect(BUILDER_ROUTES.some((route) => route.screenId === screen.id)).toBe(true)
    }
  })

  it('has a component for every screen', () => {
    for (const screen of BUILDER_SCREENS) {
      expect(typeof BUILDER_SCREEN_COMPONENTS[screen.id as keyof typeof BUILDER_SCREEN_COMPONENTS]).toBe('function')
    }
  })

  it('has the detail routes as sheets and the rest as pushes', () => {
    const sheets = new Set(['review-detail', 'submission-detail', 'new-submission'])
    for (const route of BUILDER_ROUTES) {
      expect(route.presentation).toBe(sheets.has(route.screenId) ? 'sheet' : 'push')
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

  it('has the navigation covering the 8 top-level sections', () => {
    expect(BUILDER_NAVIGATION.kind).toBe('tabs')
    expect(BUILDER_NAVIGATION.items).toHaveLength(8)
    expect(BUILDER_NAVIGATION.items[1]!.id).toBe('reviews')
  })

  it('has the screen routes matching the manifest routes', () => {
    const manifestPaths = new Set(manifest.contributions.routes.map((route: {path: string}) => route.path))
    for (const screen of BUILDER_SCREENS) {
      if (screen.id === 'review-detail' || screen.id === 'submission-detail' || screen.id === 'new-submission') continue
      expect(manifestPaths.has(screen.path)).toBe(true)
    }
  })
})

describe('contribution types and the security checklist', () => {
  it('has six contribution types, module first', () => {
    expect(CONTRIBUTION_TYPES.map((entry) => entry.type)).toEqual([
      'module', 'game', 'plugin', 'extension', 'panel', 'other',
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
