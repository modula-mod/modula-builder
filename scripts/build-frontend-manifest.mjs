/**
 * Build the Builder-specific registry summary
 * (`frontend/builder-frontend.summary.json`).
 *
 * Imports the compiled data registries (`.build/frontend/app/*` — built by
 * `tsc` first) and the canonical manifest, and emits one deterministic
 * declarative artifact: the entry screen, the routes, the screens, the
 * actions, the navigation, the settings, the capabilities, the platform
 * requirements and the accessibility declaration. No timestamp — the same
 * registries always produce the same bytes, so the artifact is
 * reproducible and its sha256 (stamped into `modula.product.json`) is
 * stable across builds.
 *
 * This summary is NOT the MPS frontend artifact: the MPS artifact
 * (the full MPS shape, bound in `modula.product.json`) lives at the
 * MPS default path `frontend/frontend.manifest.json` and is emitted
 * by `scripts/compile-frontend.mjs` through the shared MPS compiler.
 * This file is a Builder-specific registry summary (moduleId, routes
 * with screenId/presentation, screens, generator) kept for the
 * module's own registry checks.
 *
 * The build script never imports the .tsx screen components (node type
 * stripping cannot import TSX, and the real `@modula/product-ui` is
 * compiler-only — `defineFrontend` throws at runtime); it imports the
 * data registries only. The screens are declared in the compiled
 * frontend (`frontend/index.tsx`, artifact
 * `frontend/frontend.manifest.json`), and
 * `verify-frontend-architecture.mjs` checks that wiring.
 *
 * The artifact mirrors the real `FrontendDefinition` shape: settings is
 * `{viewId}`, capabilities is `{required[], optional[]}`, platform
 * requirements list only `ios | android | web`, and accessibility is
 * the declaration object. Routes and screens keep the artifact's
 * established field names (`screenId`, `presentation: 'push'` as the
 * default) so the artifact format is stable across the migration.
 *
 * Usage: `node scripts/build-frontend-manifest.mjs` (after `tsc -p tsconfig.frontend-build.json`)
 */
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const {BUILDER_ROUTES, BUILDER_ENTRY_SCREEN} = await import('../.build/frontend/app/routes.js')
const {BUILDER_SCREENS} = await import('../.build/frontend/app/screens.js')
const {BUILDER_ACTIONS} = await import('../.build/frontend/app/actions.js')
const {BUILDER_NAVIGATION} = await import('../.build/frontend/app/navigation.js')
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))

const frontendManifest = {
  moduleId: manifest.moduleId,
  version: manifest.version,
  entry: BUILDER_ENTRY_SCREEN,
  generator: '@modula/builder build-frontend-manifest',
  routes: BUILDER_ROUTES.map((route) => ({
    path: route.path,
    screenId: route.viewId,
    presentation: route.presentation ?? 'push',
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
  navigation: {
    rootView: BUILDER_ENTRY_SCREEN,
    tabs: BUILDER_NAVIGATION.items.map((item) => ({id: item.id, viewId: item.id, label: item.title})),
    backBehavior: 'host',
  },
  settings: {
    viewId: 'settings',
  },
  capabilities: {
    required: [],
    optional: [],
  },
  platformRequirements: {
    platforms: ['ios', 'android', 'web'],
  },
  accessibility: {
    declaration: 'host-baseline-with-product-semantics',
    screenReader: true,
    scalableText: true,
    keyboardNavigation: true,
    reduceMotion: true,
  },
}

const text = `${JSON.stringify(frontendManifest, null, 2)}\n`
writeFileSync(join(ROOT, 'frontend/builder-frontend.summary.json'), text, 'utf8')
const sha = createHash('sha256').update(text, 'utf8').digest('hex')
console.log(`frontend/builder-frontend.summary.json: ${text.length} bytes, sha256 ${sha}`)
console.log(`  ${frontendManifest.routes.length} routes, ${frontendManifest.screens.length} screens, ${frontendManifest.actions.length} actions`)
