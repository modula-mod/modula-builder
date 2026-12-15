/**
 * Fail the build if the package declares an entry point the build did
 * not produce. The old config compiled source and tests from the repo
 * root, so the output nested under `dist/src/` and `dist/tests/` while
 * `package.json` declared `dist/index.js` — a file no build ever made.
 *
 * Checks every declared `main`, `types` and `exports` file exists after
 * a real build, and that no test output is shipped in `dist/`.
 */
import {existsSync, readFileSync, statSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

const declared = []
if (typeof pkg.main === 'string') declared.push(['main', pkg.main])
const types = pkg.types ?? pkg.typings
if (typeof types === 'string') declared.push(['types', types])
function collectExports(label, value) {
  if (typeof value === 'string') {
    if (!value.includes('*')) declared.push([label, value])
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) collectExports(`${label}.${key}`, child)
  }
}
collectExports('exports', pkg.exports)

const failures = []
if (!declared.some(([label]) => label === 'main')) failures.push('package.json declares no main entry')
if (!declared.some(([label]) => label === 'types')) failures.push('package.json declares no types entry')
for (const [label, path] of declared) {
  const full = join(ROOT, path)
  if (!existsSync(full) || !statSync(full).isFile()) failures.push(`${label} declares ${path}, which the build did not produce`)
}
if (existsSync(join(ROOT, 'dist/tests'))) failures.push('dist/tests exists: test output must not ship in the package')

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL  ${failure}`)
  process.exit(1)
}
console.log(`PASS  package entry points exist: ${declared.map(([label, path]) => `${label}=${path}`).join(', ')}`)
