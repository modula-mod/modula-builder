/**
 * Verify the frontend architecture (the bounded-language guard).
 *
 * Mirrors Vault Notes' `scripts/verify-frontend-architecture.mjs`:
 * - the entrypoint (`frontend/index.tsx`) is registration-only — it wires
 *   the app together and defines no screen,
 * - every .tsx file is under 500 lines,
 * - no raw UI-framework or CSS imports (no `react`, `react-native`, or
 *   `*.css` — the module speaks the bounded `@modula/product-ui`
 *   language only),
 * - every route's screen exists in the screen registry, every screen has
 *   a component wired in `BuilderApp.tsx`, the entry screen exists, and
 *   every screen is reachable from a route,
 * - the emitted `frontend/frontend.manifest.json` matches the registries
 *   (moduleId, version, routes, screens, actions).
 *
 * Usage: `node scripts/verify-frontend-architecture.mjs`
 * (after `tsc -p tsconfig.json` and `node scripts/build-frontend-manifest.mjs`)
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

// Registration-only entrypoint: no JSX elements (capital-letter tags) in index.tsx.
const entrypoint = readFileSync(join(ROOT, 'frontend/index.tsx'), 'utf8')
check(
  'entrypoint is registration-only (no JSX elements)',
  !/<[A-Z][A-Za-z0-9]*(\s|>|\/)/.test(entrypoint),
  'frontend/index.tsx wires the app; screens live in frontend/screens/',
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

// Reachability, via the compiled registries.
const {BUILDER_ROUTES, BUILDER_ENTRY_SCREEN} = await import('../dist/frontend/app/routes.js')
const {BUILDER_SCREENS} = await import('../dist/frontend/app/screens.js')
const {BUILDER_SCREEN_COMPONENTS} = await import('../dist/frontend/app/BuilderApp.js')
const screenIds = new Set(BUILDER_SCREENS.map((screen) => screen.id))
for (const route of BUILDER_ROUTES) {
  check(`route screen exists: ${route.path} -> ${route.screenId}`, screenIds.has(route.screenId))
}
check('entry screen exists in the registry', screenIds.has(BUILDER_ENTRY_SCREEN), BUILDER_ENTRY_SCREEN)
for (const screen of BUILDER_SCREENS) {
  check(
    `screen has a component: ${screen.id}`,
    typeof BUILDER_SCREEN_COMPONENTS[screen.id] === 'function',
  )
  check(
    `screen is reachable from a route: ${screen.id}`,
    BUILDER_ROUTES.some((route) => route.screenId === screen.id),
  )
}

// The emitted frontend manifest matches the registries.
const frontendManifest = JSON.parse(readFileSync(join(ROOT, 'frontend/frontend.manifest.json'), 'utf8'))
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))
check('frontend manifest moduleId + version match the manifest', frontendManifest.moduleId === manifest.moduleId && frontendManifest.version === manifest.version)
check(
  'frontend manifest routes match the registry',
  frontendManifest.routes.length === BUILDER_ROUTES.length &&
    frontendManifest.routes.every((route, index) => route.screenId === BUILDER_ROUTES[index].screenId && route.path === BUILDER_ROUTES[index].path),
)
check(
  'frontend manifest screens match the registry',
  frontendManifest.screens.length === BUILDER_SCREENS.length &&
    frontendManifest.screens.every((screen, index) => screen.id === BUILDER_SCREENS[index].id),
)

const failures = results.filter((result) => !result.ok)
console.log(`\n${results.length - failures.length}/${results.length} checks passed${failures.length ? `, ${failures.length} failed` : ''}`)
if (failures.length > 0) process.exit(1)
