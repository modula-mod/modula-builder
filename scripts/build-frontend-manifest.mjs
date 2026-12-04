/**
 * Build the declarative frontend artifact (`frontend/frontend.manifest.json`).
 *
 * Imports the compiled data registries (`dist/frontend/app/*` — built by
 * `tsc` first) and the canonical manifest, and emits one deterministic
 * declarative artifact: the entry screen, the routes, the screens, the
 * actions, the navigation, the settings, the capabilities, the platform
 * requirements and the accessibility declaration. No timestamp — the same
 * registries always produce the same bytes, so the artifact is
 * reproducible and its sha256 (stamped into `modula.product.json`) is
 * stable across builds.
 *
 * The build script never imports the .tsx screen components (node type
 * stripping cannot import TSX); it imports the data registries only. The
 * screen components are wired to the screen ids in `BuilderApp.tsx`, and
 * `verify-frontend-architecture.mjs` checks that wiring.
 *
 * Usage: `node scripts/build-frontend-manifest.mjs` (after `tsc -p tsconfig.json`)
 */
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const {BUILDER_ROUTES, BUILDER_ENTRY_SCREEN} = await import('../dist/frontend/app/routes.js')
const {BUILDER_SCREENS} = await import('../dist/frontend/app/screens.js')
const {BUILDER_ACTIONS} = await import('../dist/frontend/app/actions.js')
const {BUILDER_NAVIGATION} = await import('../dist/frontend/app/navigation.js')
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))

const frontendManifest = {
  moduleId: manifest.moduleId,
  version: manifest.version,
  entry: BUILDER_ENTRY_SCREEN,
  generator: '@modula/builder build-frontend-manifest',
  routes: BUILDER_ROUTES.map((route) => ({
    path: route.path,
    screenId: route.screenId,
    presentation: route.presentation,
  })),
  screens: BUILDER_SCREENS.map((screen) => ({
    id: screen.id,
    title: screen.title,
    description: screen.description,
    path: screen.path,
    states: screen.states,
  })),
  actions: BUILDER_ACTIONS.map((action) => ({
    id: action.id,
    functionId: action.functionId,
    title: action.title,
    description: action.description,
    inputSchemaRef: action.inputSchemaRef,
    outputSchemaRef: action.outputSchemaRef,
    mutating: action.mutating,
  })),
  navigation: BUILDER_NAVIGATION,
  settings: {
    id: 'digital.modula.builder.settings.main',
    schemaRef: 'schemas/builder-settings.v1.schema.json',
    scope: 'installation',
    title: 'Builder settings',
  },
  capabilities: {
    supportsAi: false,
    supportsApis: false,
    supportsHooks: false,
    supportsJobs: false,
    supportsSearch: false,
    supportsServices: false,
    supportsStorage: true,
    supportsWidgets: true,
    version: '2.0.0',
  },
  platformRequirements: {
    platforms: ['server', 'web', 'ios', 'android'],
    minimumGreenfieldVersion: '0.1.0',
    minimumModulaHostVersion: '1.1.0',
    protocolVersions: ['greenfield.v1', 'modula-module-standard.v1'],
  },
  accessibility: {
    language: 'en-GB',
    textDirection: 'ltr',
    supportsVoiceOver: true,
    supportsDynamicType: true,
  },
}

const text = `${JSON.stringify(frontendManifest, null, 2)}\n`
writeFileSync(join(ROOT, 'frontend/frontend.manifest.json'), text, 'utf8')
const sha = createHash('sha256').update(text, 'utf8').digest('hex')
console.log(`frontend/frontend.manifest.json: ${text.length} bytes, sha256 ${sha}`)
console.log(`  ${frontendManifest.routes.length} routes, ${frontendManifest.screens.length} screens, ${frontendManifest.actions.length} actions`)
