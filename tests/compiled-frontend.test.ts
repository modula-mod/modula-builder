/**
 * Compiled frontend tests — the real product-ui vocabulary, compiled.
 *
 * The old frontend tests rendered JSX at runtime against the stand-in.
 * The real `@modula/product-ui` is compiler-only and throws at runtime,
 * so these tests compile `frontend/index.tsx` with the real
 * `@modula/product-ui-compiler` (via `scripts/compile-frontend.mjs`,
 * run fresh here so the assertions never read a stale artifact) and
 * assert on the emitted IR: the routes, views, actions, bindings,
 * navigation, settings, capabilities, platforms and accessibility —
 * and that the IR agrees with the registries in `frontend/app/`.
 *
 * The canvas (`builder`) and the AI chat (`builder-chat`) compile
 * through the `ui.canvas@1` / `ai.generate@1` host capabilities: the
 * canvas is a `Canvas` node over a `useCapability` project binding with
 * the palette as `ListRow` children, the chat is a `useCapability`
 * conversation binding with a `capability.invoke` `generate` action.
 */
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'
import {BUILDER_ROUTES} from '../frontend/app/routes.js'
import {BUILDER_SCREENS} from '../frontend/app/screens.js'
import {BUILDER_ACTIONS} from '../frontend/app/actions.js'
import {BUILDER_NAVIGATION} from '../frontend/app/navigation.js'
import {BUILDER_RESOURCES} from '../frontend/lib/resources.js'
import {BUILTIN_PACKAGES} from '../frontend/lib/packages.js'
import {BLOCK_KINDS, defaultBlockProps} from '../frontend/lib/builder.js'
import {SECURITY_CHECKLIST} from '../src/types.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// Compile fresh: the assertions below read the artifact this run emits.
execFileSync(process.execPath, ['scripts/compile-frontend.mjs'], {cwd: ROOT, stdio: 'pipe'})
const compiled = JSON.parse(readFileSync(join(ROOT, 'frontend/compiled-frontend.json'), 'utf8'))

type IrNode = {
  type?: string
  text?: string
  variant?: string
  children?: IrNode[]
  binding?: string
  valuePath?: string
  action?: string
  actions?: string[]
  capability?: string
  records?: string
  field?: {id: string; type: string}
  [key: string]: unknown
}
type IrView = {
  id: string
  kind: string
  title: string
  root: IrNode
  bindings?: {id: string; source: string; recordType?: string; recordIdParam?: string; capability?: string; query?: Record<string, unknown>}[]
  states?: Record<string, IrNode>
}
type IrAction = {id: string; family: string; functionId?: string; route?: string; recordParam?: string; recordIdBinding?: string; inputBinding?: string; recordType?: string; confirm?: boolean; capability?: string; input?: {defaults?: Record<string, unknown>}}
type IrRoute = {path: string; viewId: string; presentation?: string}

const views: IrView[] = compiled.views
const routes: IrRoute[] = compiled.routes
const actions: IrAction[] = compiled.actions

function view(id: string): IrView {
  const found = views.find((entry) => entry.id === id)
  expect(found, `compiled view ${id}`).toBeDefined()
  return found!
}

function walk(node: IrNode, visit: (node: IrNode) => void): void {
  visit(node)
  for (const child of node.children ?? []) walk(child, visit)
}

function types(id: string): Set<string> {
  const found = new Set<string>()
  walk(view(id).root, (node) => {
    if (node.type) found.add(node.type)
  })
  return found
}

function texts(id: string): string[] {
  const found: string[] = []
  walk(view(id).root, (node) => {
    if (typeof node.text === 'string') found.push(node.text)
  })
  return found
}

function fields(id: string): {id: string; type: string}[] {
  const found: {id: string; type: string}[] = []
  walk(view(id).root, (node) => {
    if (node.field) found.push(node.field)
  })
  return found
}

function referencedActions(id: string): string[] {
  const found: string[] = []
  walk(view(id).root, (node) => {
    if (node.action) found.push(node.action)
    for (const entry of node.actions ?? []) found.push(entry)
  })
  return found
}

describe('compiled frontend shape', () => {
  it('is a declarative frontend with home as its entry', () => {
    expect(compiled.mode).toBe('declarative')
    expect(compiled.entry).toBe('home')
    expect(compiled.hostRuntime).toEqual({versionRange: '>=1.0.0 <2.0.0'})
  })

  it('has the real defineFrontend shape: settings, capabilities, platforms, accessibility', () => {
    expect(compiled.settings).toEqual({viewId: 'settings'})
    expect(compiled.capabilities).toEqual({required: [], optional: ['ui.canvas@1', 'ai.generate@1']})
    expect(compiled.platformRequirements).toEqual({platforms: ['ios', 'android', 'web']})
    expect(compiled.accessibility).toEqual({
      declaration: 'host-baseline-with-product-semantics',
      screenReader: true,
      scalableText: true,
      keyboardNavigation: true,
      reduceMotion: true,
    })
  })

  it('has 14 routes and 14 views — the builder canvas and AI chat are compiled', () => {
    expect(routes).toHaveLength(14)
    expect(views).toHaveLength(14)
    expect(routes.map((route) => route.viewId)).toContain('builder')
    expect(routes.map((route) => route.viewId)).toContain('builder-chat')
    expect(views.map((entry) => entry.id)).toContain('builder')
    expect(views.map((entry) => entry.id)).toContain('builder-chat')
  })

  it('has compiled routes matching the registry for the compiled screens', () => {
    const compiledScreens = BUILDER_SCREENS.filter((screen) => screen.compiled)
    for (const screen of compiledScreens) {
      const route = routes.find((entry) => entry.viewId === screen.id)
      expect(route, `compiled route ${screen.id}`).toBeDefined()
      expect(route!.path).toBe(screen.path)
      expect(route!.presentation).toBe(
        BUILDER_ROUTES.find((entry) => entry.viewId === screen.id)!.presentation,
      )
    }
  })

  it('has compiled views matching the registry kinds and titles', () => {
    for (const screen of BUILDER_SCREENS.filter((entry) => entry.compiled)) {
      const found = view(screen.id)
      expect(found.kind).toBe(screen.kind)
      expect(found.title).toBe(screen.title)
    }
  })

  it('has the detail routes as sheets', () => {
    for (const route of routes) {
      expect(route.presentation).toBe(
        ['review-detail', 'submission-detail', 'new-submission'].includes(route.viewId) ? 'sheet' : undefined,
      )
    }
  })

  it('has navigation tabs for the 10 top-level sections, builder second', () => {
    expect(compiled.navigation.rootView).toBe('home')
    expect(compiled.navigation.backBehavior).toBe('host')
    const tabIds = compiled.navigation.tabs.map((tab: {viewId: string}) => tab.viewId)
    expect(tabIds).toEqual(BUILDER_NAVIGATION.items.map((item) => item.id))
  })
})

describe('compiled actions', () => {
  it('has 37 actions: 13 route.open, 9 function.invoke, 13 capability.invoke, 1 record.create, 1 settings.update', () => {
    expect(actions).toHaveLength(37)
    const byFamily = new Map<string, number>()
    for (const action of actions) byFamily.set(action.family, (byFamily.get(action.family) ?? 0) + 1)
    expect(byFamily.get('route.open')).toBe(13)
    expect(byFamily.get('function.invoke')).toBe(9)
    expect(byFamily.get('capability.invoke')).toBe(13)
    expect(byFamily.get('record.create')).toBe(1)
    expect(byFamily.get('settings.update')).toBe(1)
  })

  it('has the nine function.invoke actions matching the registry one for one', () => {
    const invoked = actions.filter((action) => action.family === 'function.invoke')
    expect(invoked.map((action) => action.id).sort()).toEqual(BUILDER_ACTIONS.map((action) => action.id).sort())
    for (const registry of BUILDER_ACTIONS) {
      const found = invoked.find((action) => action.id === registry.id)
      expect(found).toBeDefined()
      expect(found!.functionId).toBe(registry.functionId)
    }
    const approve = invoked.find((action) => action.functionId === 'review-approve')!
    expect(approve.confirm).toBe(true)
    expect(approve.inputBinding).toBe('securityReview')
    expect(approve.recordIdBinding).toBe('draft')
  })

  it('has every route.open action targeting a declared compiled route', () => {
    const paths = new Set(routes.map((route) => route.path))
    for (const action of actions.filter((entry) => entry.family === 'route.open')) {
      expect(paths.has(action.route!)).toBe(true)
    }
    const openReview = actions.find((action) => action.id === 'openReview')!
    expect(openReview.recordParam).toBe('draftId')
    const create = actions.find((action) => action.id === 'createDraft')!
    expect(create.recordType).toBe('forge-draft')
    expect(create.inputBinding).toBe('newSubmission')
  })
})

describe('compiled screens', () => {
  it('renders the home queue preview and the programme list', () => {
    const home = view('home')
    expect(home.bindings).toHaveLength(1)
    expect(home.bindings![0]).toMatchObject({id: 'reviewQueue', source: 'record.query', recordType: 'forge-draft'})
    const found = types('home')
    expect(found.has('recordList')).toBe(true)
    expect(found.has('recordRow')).toBe(true)
    expect(found.has('list')).toBe(true)
    expect(found.has('listRow')).toBe(true)
    expect(found.has('badge')).toBe(true)
    // Title + subtitle Text variants (the real vocabulary's hierarchy).
    const variants = new Set<string>()
    walk(home.root, (node) => {
      if (node.variant) variants.add(node.variant)
    })
    expect(variants.has('title')).toBe(true)
    expect(variants.has('subtitle')).toBe(true)
    const used = referencedActions('home')
    for (const id of ['openPackages', 'openReviews', 'openSubmissions', 'openEnrolment', 'openPublishers', 'openReleases', 'openResources', 'openSettings', 'openReview']) {
      expect(used).toContain(id)
    }
    expect(used).not.toContain('openNewSubmission')
  })

  it('renders the review queue as a record list with search, filter and sort', () => {
    const queue = view('reviews')
    expect(queue.bindings).toHaveLength(1)
    expect(queue.bindings![0]).toMatchObject({
      id: 'reviewQueue',
      source: 'record.query',
      recordType: 'forge-draft',
      query: {searchParam: 'q', filterParam: 'filter', sortParam: 'sort'},
    })
    const found = types('reviews')
    expect(found.has('search')).toBe(true)
    expect(found.has('filter')).toBe(true)
    expect(found.has('sort')).toBe(true)
    expect(found.has('recordList')).toBe(true)
    expect(referencedActions('reviews')).toContain('openReview')
  })

  it('renders the review detail from the draft record with the security form', () => {
    const detail = view('review-detail')
    expect(detail.bindings!.map((binding) => binding.id).sort()).toEqual(['draft', 'securityReview'])
    const draft = detail.bindings!.find((binding) => binding.id === 'draft')!
    expect(draft).toMatchObject({source: 'record.detail', recordType: 'forge-draft', recordIdParam: 'draftId'})
    const form = detail.bindings!.find((binding) => binding.id === 'securityReview')!
    expect(form.source).toBe('installation')
    const fieldIds = fields('review-detail').map((field) => field.id)
    for (const check of SECURITY_CHECKLIST) expect(fieldIds).toContain(check.id)
    expect(fieldIds).toContain('notes')
    expect(fieldIds).toContain('decisionReason')
    expect(fields('review-detail').find((field) => field.id === 'static-scan')!.type).toBe('singleSelect')
    expect(referencedActions('review-detail')).toEqual(
      expect.arrayContaining(['digital.modula.builder.function.review.approve', 'digital.modula.builder.function.review.reject']),
    )
    // The detail screen is a Detail (IR section) with the draft fields.
    expect(types('review-detail').has('section')).toBe(true)
    expect(types('review-detail').has('field')).toBe(true)
  })

  it('renders submissions as a record list with a new-submission action', () => {
    const submissions = view('submissions')
    expect(submissions.bindings).toHaveLength(1)
    expect(submissions.bindings![0]).toMatchObject({id: 'myDrafts', source: 'record.query', recordType: 'forge-draft'})
    expect(referencedActions('submissions')).toContain('openSubmission')
    expect(referencedActions('submissions')).toContain('openNewSubmission')
  })

  it('renders the submission detail with the Forge actions on the draft record', () => {
    const detail = view('submission-detail')
    expect(detail.bindings).toHaveLength(1)
    expect(detail.bindings![0]).toMatchObject({id: 'draft', source: 'record.detail', recordType: 'forge-draft', recordIdParam: 'draftId'})
    const used = referencedActions('submission-detail')
    for (const id of ['digital.modula.builder.function.draft.generate', 'digital.modula.builder.function.draft.validate', 'digital.modula.builder.function.draft.submit']) {
      expect(used).toContain(id)
    }
  })

  it('renders the new submission as one form with every field and a create action', () => {
    const form = view('new-submission')
    expect(form.kind).toBe('form')
    expect(form.bindings).toHaveLength(1)
    expect(form.bindings![0]).toMatchObject({id: 'newSubmission', source: 'installation'})
    const fieldIds = fields('new-submission').map((field) => field.id)
    expect(fieldIds).toEqual([
      'contributionType', 'name', 'description', 'contributionId', 'version',
      'sourceRepository', 'collections', 'functions', 'permissions',
    ])
    const byId = new Map(fields('new-submission').map((field) => [field.id, field.type]))
    expect(byId.get('contributionType')).toBe('singleSelect')
    expect(byId.get('version')).toBe('text')
    expect(byId.get('sourceRepository')).toBe('url')
    expect(referencedActions('new-submission')).toContain('createDraft')
  })

  it('renders enrolments as a record list with approve and suspend actions', () => {
    const enrolment = view('enrolment')
    expect(enrolment.bindings).toHaveLength(1)
    expect(enrolment.bindings![0]).toMatchObject({id: 'enrolments', source: 'record.query', recordType: 'enrolment'})
    const used = referencedActions('enrolment')
    expect(used).toContain('digital.modula.builder.function.enrolment.approve')
    expect(used).toContain('digital.modula.builder.function.enrolment.suspend')
  })

  it('renders publishers, organisations, products and install codes as four record lists', () => {
    const publishers = view('publishers')
    expect(publishers.bindings!.map((binding) => binding.id)).toEqual(['publishers', 'organisations', 'products', 'installCodes'])
    expect(publishers.bindings!.map((binding) => binding.recordType)).toEqual(['publisher', 'organisation', 'developer-product', 'install-code'])
    const used = referencedActions('publishers')
    expect(used).toContain('digital.modula.builder.function.namespace.verify')
    expect(used).toContain('digital.modula.builder.function.code.revoke')
  })

  it('renders releases as a read-only record list', () => {
    const releases = view('releases')
    expect(releases.bindings).toHaveLength(1)
    expect(releases.bindings![0]).toMatchObject({id: 'releaseJobs', source: 'record.query', recordType: 'release-job'})
    expect(referencedActions('releases')).toHaveLength(0)
  })

  it('renders every bundled resource and every package in the static screens', () => {
    const resourceTitles = texts('resources')
    for (const resource of BUILDER_RESOURCES) expect(resourceTitles).toContain(resource.title)
    const packageTitles = texts('packages')
    for (const pkg of BUILTIN_PACKAGES) expect(packageTitles).toContain(pkg.name)
    const packageRows: IrNode[] = []
    const collect = (node: IrNode): void => {
      if (node.type === 'listRow') packageRows.push(node)
      for (const child of node.children ?? []) collect(child)
    }
    collect(view('packages').root)
    expect(packageRows).toHaveLength(14)
    expect(types('packages').has('list')).toBe(true)
    expect(types('resources').has('list')).toBe(false)
  })

  it('renders settings as one form with every setting field and a save action', () => {
    const settings = view('settings')
    expect(settings.kind).toBe('settings')
    expect(settings.bindings).toHaveLength(1)
    expect(settings.bindings![0]).toMatchObject({id: 'builderSettings', source: 'installation'})
    const fieldIds = fields('settings').map((field) => field.id)
    expect(fieldIds).toEqual([
      'reviewQueuePageSize', 'reviewQueueTypeFilter', 'reviewQueueStatusFilter',
      'reviewQueueSubmitterKindFilter', 'reviewQueueSort', 'submissionsPageSize',
      'submissionsSort', 'displayDensity', 'showAllEnrolmentStates',
    ])
    expect(fields('settings').find((field) => field.id === 'showAllEnrolmentStates')!.type).toBe('boolean')
    expect(referencedActions('settings')).toContain('saveSettings')
  })

  it('renders the builder canvas as a ui.canvas@1 surface with the BLOCK_KINDS palette', () => {
    const builder = view('builder')
    expect(builder.bindings).toHaveLength(1)
    expect(builder.bindings![0]).toMatchObject({id: 'project', source: 'capability', capability: 'ui.canvas@1'})
    const canvas = builder.root.children!.find((node) => node.type === 'canvas')!
    expect(canvas).toBeDefined()
    expect(canvas.capability).toBe('ui.canvas@1')
    expect(canvas.binding).toBe('project')
    // One palette row per block kind, in BLOCK_KINDS order, with the
    // row label and the addBlock action carrying the same kind.
    const rows = canvas.children!.filter((node) => node.type === 'listRow')
    expect(rows).toHaveLength(BLOCK_KINDS.length)
    const byActionId = new Map(actions.map((action) => [action.id, action]))
    for (const [index, entry] of BLOCK_KINDS.entries()) {
      const row = rows[index]!
      expect(row.children!.map((child) => child.text)).toContain(entry.label)
      const add = byActionId.get(row.action!)!
      expect(add.family).toBe('capability.invoke')
      expect(add.capability).toBe('ui.canvas@1')
      expect(add.input!.defaults!['operation']).toBe('addBlock')
      expect(add.input!.defaults!['kind']).toBe(entry.kind)
      if (entry.types.length === 6) expect(add.input!.defaults!['types']).toBeUndefined()
      else expect(add.input!.defaults!['types']).toEqual(entry.types)
      // The host applies the module's own default props verbatim.
      expect(add.input!.defaults!['props']).toEqual(defaultBlockProps(entry.kind))
    }
    const submit = byActionId.get('submitCanvasDraft')!
    expect(submit.family).toBe('capability.invoke')
    expect(submit.capability).toBe('ui.canvas@1')
    expect(submit.input!.defaults!['operation']).toBe('submitDraft')
    expect(submit.confirm).toBe(true)
    expect(referencedActions('builder')).toContain('submitCanvasDraft')
    expect(referencedActions('builder')).toContain('openBuilderChat')
  })

  it('renders the AI chat over the conversation binding with a generate action', () => {
    const chat = view('builder-chat')
    expect(chat.bindings!.map((binding) => binding.id).sort()).toEqual(['conversation', 'project', 'prompt'])
    expect(chat.bindings!.find((binding) => binding.id === 'project')).toMatchObject({source: 'capability', capability: 'ui.canvas@1'})
    expect(chat.bindings!.find((binding) => binding.id === 'conversation')).toMatchObject({source: 'capability', capability: 'ai.generate@1'})
    expect(chat.bindings!.find((binding) => binding.id === 'prompt')!.source).toBe('installation')
    expect(types('builder-chat').has('list')).toBe(true)
    expect(types('builder-chat').has('listRow')).toBe(true)
    const promptField = fields('builder-chat').find((field) => field.id === 'prompt')!
    expect(promptField.type).toBe('multilineText')
    const generate = actions.find((action) => action.id === 'generateFromChat')!
    expect(generate.family).toBe('capability.invoke')
    expect(generate.capability).toBe('ai.generate@1')
    expect(generate.inputBinding).toBe('prompt')
    expect(generate.input!.defaults!['operation']).toBe('generate')
    expect(generate.input!.defaults!['canvasBinding']).toBe('project')
    expect(referencedActions('builder-chat')).toContain('generateFromChat')
    expect(referencedActions('builder-chat')).toContain('openBuilder')
  })

  it('declares loading, empty and error states matching the registry (minus unavailable)', () => {
    for (const screen of BUILDER_SCREENS.filter((entry) => entry.compiled)) {
      const found = view(screen.id)
      expect(Object.keys(found.states ?? {}).sort()).toEqual(
        screen.states.filter((state) => state !== 'permissionDenied' && state !== 'offline' && state !== 'unavailable').sort(),
      )
    }
  })
})
