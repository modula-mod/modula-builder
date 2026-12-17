/**
 * Generate `frontend/screens/ResourcesScreen.tsx` from the bundled
 * handbook data (`frontend/lib/resources.ts`, BUILDER_RESOURCES).
 *
 * The screen is static JSX — the bounded product-ui language has no
 * iteration over a data array — so the sections are generated, not
 * hand-written: do not edit the generated screen by hand; edit
 * `frontend/lib/resources.ts` and re-run this script (it runs as part
 * of `npm run build`, after `tsc`, before the frontend compile).
 *
 * Each handbook paragraph (and each checklist line) becomes its own
 * `Text` node: the MPS frontend schema bounds a single text node to
 * 500 characters, and whole handbook bodies exceed that. The script
 * fails if any single paragraph still exceeds the bound, so an
 * over-long paragraph is caught here rather than at the MPS gate.
 *
 * Usage: `node scripts/generate-resources-screen.mjs` (after `tsc -p
 * tsconfig.frontend-build.json`, so `.build/frontend/lib/resources.js` exists)
 */
import {writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const {BUILDER_RESOURCES} = await import('../.build/frontend/lib/resources.js')

const MAX_TEXT = 500
const header = `/**
 * Resources — the programme handbook, bundled with the module.
 *
 * Static, first-party guidance: the programme guide, the contribution
 * types, the security review checklist, the submission checklist,
 * publishing and signing, the permissions guide, the review workflow,
 * the publishing checklist, troubleshooting, the glossary, and the
 * manifest reference. Nothing here is fetched from the server and
 * nothing here is user data.
 *
 * The resources are static bundled data, not server records, so the
 * screen renders them as literal sections — the bounded language has
 * no iteration over a data array. The kind filter and the search box
 * were view-local state and are gone with them; the whole handbook is
 * shown, grouped by resource. Opening one resource (the old
 * selected-detail view) was view-local selection state and is gone
 * too — the body is shown inline under its title instead.
 *
 * Each handbook paragraph is its own Text node: the MPS frontend
 * schema bounds one text node to ${MAX_TEXT} characters, and whole
 * handbook bodies exceed that.
 *
 * GENERATED from frontend/lib/resources.ts (BUILDER_RESOURCES) by
 * scripts/generate-resources-screen.mjs — do not edit the sections
 * by hand; regenerate them when the handbook changes. The compile
 * test asserts the compiled Resources view contains every resource
 * title, so a stale screen fails the build.
 */
import {Section, Stack, Text} from '@modula/product-ui'

export function ResourcesScreen() {
  return (
    <Stack>
`

const sections = BUILDER_RESOURCES.map((resource) => {
  const paragraphs = resource.body.split(/\n+/).filter((paragraph) => paragraph.length > 0)
  for (const paragraph of paragraphs) {
    if (paragraph.length > MAX_TEXT) {
      throw new Error(
        `Resource ${resource.id} has a paragraph of ${paragraph.length} characters (MPS text bound is ${MAX_TEXT}): split it in frontend/lib/resources.ts`,
      )
    }
  }
  const lines = [
    `      <Section title=${JSON.stringify(resource.title)}>`,
    `        <Text variant="subtitle">{${JSON.stringify(resource.summary)}}</Text>`,
    ...paragraphs.map((paragraph) => `        <Text>{${JSON.stringify(paragraph)}}</Text>`),
    `      </Section>`,
  ]
  return lines.join('\n')
}).join('\n')

const text = `${header}${sections}
    </Stack>
  )
}
`
writeFileSync(join(ROOT, 'frontend/screens/ResourcesScreen.tsx'), text, 'utf8')
console.log(`frontend/screens/ResourcesScreen.tsx: ${BUILDER_RESOURCES.length} resources, ${text.length} bytes`)
