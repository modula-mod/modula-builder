/**
 * Compile the MPS frontend artifact (`frontend/compiled-frontend.json`).
 *
 * Runs the real `@modula/product-ui-compiler` over `frontend/index.tsx`
 * (the compiled `defineFrontend` definition) and writes the resulting
 * frontend IR — routes, views, actions, bindings, navigation, settings,
 * capabilities, platform requirements, accessibility — as one
 * deterministic JSON artifact. No timestamp, so the same sources always
 * produce the same bytes.
 *
 * The compiler is resolved through the `../modula-product-standard`
 * sibling (see `package.json`: the real `@modula/product-ui` is a
 * `file:../modula-product-standard/packages/product-ui` dependency, and
 * the compiler lives next to it in the same repo). The compiler is NOT
 * a package dependency — its own dependency is a pnpm `workspace:*`
 * reference npm cannot install — so this script imports its built
 * `dist` directly. That is the same route the tests use
 * (`tests/compiled-frontend.test.ts` runs this script and asserts on
 * the fresh artifact).
 *
 * Usage: `node scripts/compile-frontend.mjs` (after `tsc -p tsconfig.json`,
 * so the `.tsx` sources are known to typecheck first)
 */
import {writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const {compileProductUiTsx} = await import(
  '../../modula-product-standard/packages/product-ui-compiler/dist/index.js'
)

const compiled = compileProductUiTsx(ROOT, 'frontend/index.tsx')
const text = `${JSON.stringify(compiled, null, 2)}\n`
writeFileSync(join(ROOT, 'frontend/compiled-frontend.json'), text, 'utf8')
console.log(`frontend/compiled-frontend.json: ${text.length} bytes`)
console.log(`  ${compiled.routes?.length ?? 0} routes, ${compiled.views?.length ?? 0} views, ${compiled.actions?.length ?? 0} actions`)
