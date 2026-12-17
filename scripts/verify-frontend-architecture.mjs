/**
 * Verify the frontend architecture (the bounded-language guard).
 *
 * Mirrors Vault Notes' `scripts/verify-frontend-architecture.mjs`:
 * - the entrypoint (`frontend/index.tsx`) is the compiled `defineFrontend`
 *   definition — it default-exports it, defines no screen inline, and
 *   carries no runtime host wiring (no session, no API client, no
 *   context import: the real `@modula/product-ui` is compiler-only and
 *   throws at runtime),
 * - every .tsx file is under 500 lines,
 * - no raw UI-framework or CSS imports (no `react`, `react-native`, or
 *   `*.css` — the module speaks the bounded `@modula/product-ui`
 *   language only),
 * - every route's screen exists in the screen registry, every compiled
 *   screen has a view in the compiled artifact
 *   (`frontend/frontend.manifest.json`, the MPS artifact at the MPS
 *   default path), the builder canvas and AI chat
 *   deliberately have NO view there, the entry screen exists, and every
 *   screen is reachable from a route,
 * - the emitted Builder registry summary
 *   (`frontend/builder-frontend.summary.json`) matches the registries
 *   (moduleId, version, routes, screens, actions), and the MPS artifact
 *   carries the full MPS identity (productId, releaseVersion, mode,
 *   schema versions) from `modula.product.json`.
 *
 * Usage: `node scripts/verify-frontend-architecture.mjs`
 * (after `tsc -p tsconfig.frontend-build.json`, `node scripts/compile-frontend.mjs` and
 * `node scripts/build-frontend-manifest.mjs`)
 * Exit 0 when every check passes; exit 1 otherwise.
 */
import {readdirSync, readFileSync, statSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const results = []
function check(name, ok, detail = '') {
  results.push({name, ok})
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

const frontendFiles = walk(join(ROOT, 'frontend')).filter(
  (file) => (file.endsWith('.tsx') || file.endsWith('.ts')) && !file.endsWith('frontend.manifest.json'),
)

// Compiled entrypoint: default-exports defineFrontend, no runtime host wiring.
const entrypoint = readFileSync(join(ROOT, 'frontend/index.tsx'), 'utf8')
check(
  'entrypoint default-exports defineFrontend',
  /export default defineFrontend\(/.test(entrypoint),
  'frontend/index.tsx is the compiled MPS frontend definition',
)
check(
  'entrypoint has no runtime host wiring',
  !/createBuilderFrontend/.test(entrypoint) && !/from\s+['"]\.\/app\/context['"]/.test(entrypoint) && !/from\s+['"]\.\/lib\/api['"]/.test(entrypoint),
  'the host loads frontend/frontend.manifest.json; the session lives in frontend/app/context.ts',
)

// File size guard.
for (const file of frontendFiles.filter((entry) => entry.endsWith('.tsx'))) {
  const lines = readFileSync(file, 'utf8').split('\n').length
  check(`<500 lines: ${file.slice(ROOT.length + 1)}`, lines < 500, `${lines} lines`)
}

// No raw UI-framework / CSS imports.
const BANNED = [/from\s+['"]react['"]/, /from\s+['"]react-dom['"]/, /from\s+['"]react-native['"]/, /\.css['"]/, /\.scss['"]/]
for (const file of frontendFiles) {
  const text = readFileSync(file, 'utf8')
  const hit = BANNED.find((pattern) => pattern.test(text))
  check(`no raw UI-framework/CSS imports: ${file.slice(ROOT.length + 1)}`, !hit, hit ? `matched ${hit}` : '')
}

// No callbacks in the compiled screens: the bounded language has no
// onPress / onChange / navigate() — behaviour is declared actions.
const CALLBACKS = [/onPress\s*=/, /onChange\s*=/, /navigate\?\.\(/, /on[A-Z][A-Za-z]*Change\s*=/]
for (const file of frontendFiles.filter((entry) => entry.endsWith('.tsx'))) {
  const text = readFileSync(file, 'utf8')
  const hit = CALLBACKS.find((pattern) => pattern.test(text))
  check(`no runtime callbacks: ${file.slice(ROOT.length + 1)}`, !hit, hit ? `matched ${hit}` : '')
}

// Reachability, via the compiled registries.
const {BUILDER_ROUTES, BUILDER_ENTRY_SCREEN} = await import('../.build/frontend/app/routes.js')
const {BUILDER_SCREENS} = await import('../.build/frontend/app/screens.js')
const screenIds = new Set(BUILDER_SCREENS.map((screen) => screen.id))
for (const route of BUILDER_ROUTES) {
  check(`route screen exists: ${route.path} -> ${route.viewId}`, screenIds.has(route.viewId))
}
check('entry screen exists in the registry', screenIds.has(BUILDER_ENTRY_SCREEN), BUILDER_ENTRY_SCREEN)
for (const screen of BUILDER_SCREENS) {
  check(
    `screen is reachable from a route: ${screen.id}`,
    BUILDER_ROUTES.some((route) => route.viewId === screen.id),
  )
}

// The compiled artifact: every compiled screen has a view, the two
// pending-capability screens deliberately have none.
const compiled = JSON.parse(readFileSync(join(ROOT, 'frontend/frontend.manifest.json'), 'utf8'))
const compiledViewIds = new Set(compiled.views.map((view) => view.id))
const compiledRouteIds = new Set(compiled.routes.map((route) => route.viewId))
for (const screen of BUILDER_SCREENS.filter((entry) => entry.compiled)) {
  check(`compiled view exists: ${screen.id}`, compiledViewIds.has(screen.id))
  check(`compiled route exists: ${screen.id}`, compiledRouteIds.has(screen.id))
}
for (const screen of BUILDER_SCREENS.filter((entry) => !entry.compiled)) {
  check(`pending-capability screen has NO compiled view: ${screen.id}`, !compiledViewIds.has(screen.id))
  check(`pending-capability screen has NO compiled route: ${screen.id}`, !compiledRouteIds.has(screen.id))
}
check('compiled artifact has 12 views', compiled.views.length === 12, `${compiled.views.length} views`)
check('compiled artifact has 12 routes', compiled.routes.length === 12, `${compiled.routes.length} routes`)

// The MPS artifact carries the full MPS identity from the product manifest.
const product = JSON.parse(readFileSync(join(ROOT, 'modula.product.json'), 'utf8'))
check(
  'MPS artifact identity matches the product manifest',
  compiled.productId === product.identity.id && compiled.releaseVersion === product.identity.version &&
    compiled.mode === product.frontend?.mode && compiled.schema === 'modula.frontend.1.0' &&
    compiled.frontendSchemaVersion === '1.0.0' && compiled.mpsVersion === product.productStandard &&
    typeof compiled.$schema === 'string',
)
check(
  'product manifest binds the MPS artifact (path, mediaType, sha256, entryView)',
  product.frontend?.artifact?.path === 'frontend/frontend.manifest.json' &&
    product.frontend?.artifact?.mediaType === 'application/vnd.modula.frontend+json' &&
    product.frontend?.artifact?.entryView === compiled.entry &&
    /^[a-f0-9]{64}$/.test(product.frontend?.artifact?.sha256 ?? ''),
)
check(
  'MPS artifact settings use the real shape ({viewId})',
  compiled.settings?.viewId === 'settings',
)
check(
  'MPS artifact platforms are ios | android | web only',
  JSON.stringify(compiled.platformRequirements?.platforms) === JSON.stringify(['ios', 'android', 'web']),
)

// The emitted Builder registry summary matches the registries.
const frontendManifest = JSON.parse(readFileSync(join(ROOT, 'frontend/builder-frontend.summary.json'), 'utf8'))
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))
check('frontend summary moduleId + version match the manifest', frontendManifest.moduleId === manifest.moduleId && frontendManifest.version === manifest.version)
check(
  'frontend summary routes match the registry',
  frontendManifest.routes.length === BUILDER_ROUTES.length &&
    frontendManifest.routes.every((route, index) => route.screenId === BUILDER_ROUTES[index].viewId && route.path === BUILDER_ROUTES[index].path),
)
check(
  'frontend summary screens match the registry',
  frontendManifest.screens.length === BUILDER_SCREENS.length &&
    frontendManifest.screens.every((screen, index) => screen.id === BUILDER_SCREENS[index].id),
)

const failures = results.filter((result) => !result.ok)
console.log(`\n${results.length - failures.length}/${results.length} checks passed${failures.length ? `, ${failures.length} failed` : ''}`)
if (failures.length > 0) process.exit(1)
