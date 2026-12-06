/**
 * Screen registry (data).
 *
 * One entry per screen: its id, title, description, route, the
 * `screen()` kind the compiled frontend declares it as, the state
 * screens it declares, and whether it is compiled into the MPS
 * frontend artifact. The components live in `frontend/screens/` and
 * are wired to these ids in the compiled frontend
 * (`frontend/index.tsx`); the build script imports this module (data
 * only) to emit `frontend/frontend.manifest.json`; it never imports
 * the .tsx components.
 *
 * State screens (loading / empty / error / permissionDenied / offline /
 * unavailable) are declared per screen so the host can render them
 * without the module running any code for them. The compiled
 * `screen()` declarations carry the subset the IR expresses (loading /
 * empty / error); `permissionDenied`, `offline` and `unavailable`
 * stay registry-only — the host renders those from the registry.
 *
 * `compiled: false` marks screens the bounded language cannot express
 * yet. There are none at the moment: the visual builder canvas
 * (`builder`, the host's `ui.canvas@1` surface) and the AI chat
 * (`builder-chat`, `ai.generate@1` plus the host's model provider) are
 * compiled — they are host capabilities, not vocabulary, declared
 * optional in the compiled frontend so the module loads on hosts
 * without them.
 */
import {BUILDER_PATHS} from '../lib/routes.js'

export type ScreenState = 'loading' | 'empty' | 'error' | 'permissionDenied' | 'offline' | 'unavailable'

export type ScreenKind = 'collection' | 'detail' | 'form' | 'dashboard' | 'settings' | 'emptyState'

export type ScreenEntry = {
  id: string
  title: string
  description: string
  path: string
  kind: ScreenKind
  states: ScreenState[]
  compiled: boolean
}

const ALL_STATES: ScreenState[] = ['loading', 'empty', 'error', 'permissionDenied', 'offline', 'unavailable']

export const BUILDER_SCREENS: ScreenEntry[] = [
  {
    id: 'home',
    title: 'Builder',
    description: 'Programme home: my membership, the review queue at a glance, my submissions by contribution type, and the programme sections.',
    path: BUILDER_PATHS.home,
    kind: 'dashboard',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'builder',
    title: 'Build',
    description: 'The visual builder: pick the contribution type, add blocks from the palette, arrange them on the canvas, edit properties, preview live, and submit as a Forge draft.',
    path: BUILDER_PATHS.builder,
    kind: 'dashboard',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'builder-chat',
    title: 'AI chat to build',
    description: 'Describe what you want in natural language and the AI generates the structure — it appears on the canvas for refinement by chat or visually. The host routes the prompt to a model provider; with no provider the chat is unavailable.',
    path: BUILDER_PATHS.builderChat,
    kind: 'dashboard',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'packages',
    title: 'Packages',
    description: 'The builder library: curated packages of ready-made components and blocks. Browse by type, search, open a package, and drop a component into the current project.',
    path: BUILDER_PATHS.packages,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'reviews',
    title: 'Review queue',
    description: 'Forge drafts awaiting review, across all contribution types. Filter by type and by submitter kind; third-party drafts are badged.',
    path: BUILDER_PATHS.reviews,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'review-detail',
    title: 'Review',
    description: 'One draft under review: security review first (checklist + attestation), then content, then the decision. Approve is gated on the security review.',
    path: BUILDER_PATHS.reviewDetail(':draftId'),
    kind: 'detail',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'submissions',
    title: 'Submissions',
    description: 'My Forge drafts, by contribution type. Drafts this module created, resolved one by one (there is no list endpoint yet).',
    path: BUILDER_PATHS.submissions,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'new-submission',
    title: 'New submission',
    description: 'Start a Forge draft: pick the contribution type first (module, game, plugin, extension, panel), then the identifier, version, name and permissions.',
    path: BUILDER_PATHS.newSubmission,
    kind: 'form',
    states: ['loading', 'error', 'permissionDenied', 'offline', 'unavailable'],
    compiled: true,
  },
  {
    id: 'submission-detail',
    title: 'Submission',
    description: 'One of my drafts: status, generate, validate, submit for review. Publish stays out of v1 — status and a deep link to the signing ceremony.',
    path: BUILDER_PATHS.submissionDetail(':draftId'),
    kind: 'detail',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'enrolment',
    title: 'Enrolment',
    description: 'My programme membership, read-only. Enrolment is closed to third parties; the module shows status and never enrols anyone.',
    path: BUILDER_PATHS.enrolment,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'publishers',
    title: 'Publishers',
    description: 'Publishers, namespaces and organisations (admin). Verify a namespace from here.',
    path: BUILDER_PATHS.publishers,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'releases',
    title: 'Releases',
    description: 'Release jobs, read-only. Sign, publish, cancel and resume stay in the publisher console — the module never holds a signing key.',
    path: BUILDER_PATHS.releases,
    kind: 'collection',
    states: ALL_STATES,
    compiled: true,
  },
  {
    id: 'resources',
    title: 'Resources',
    description: 'The programme handbook: the programme guide, contribution types, the security review checklist, the submission checklist, publishing and signing.',
    path: BUILDER_PATHS.resources,
    kind: 'collection',
    states: ['loading', 'empty', 'error', 'offline', 'unavailable'],
    compiled: true,
  },
  {
    id: 'settings',
    title: 'Builder settings',
    description: 'Review queue page size, submissions page size, the review-queue type filter, and the enrolment-states display.',
    path: BUILDER_PATHS.settings,
    kind: 'settings',
    states: ['loading', 'error', 'permissionDenied', 'offline', 'unavailable'],
    compiled: true,
  },
]
