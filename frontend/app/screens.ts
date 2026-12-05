/**
 * Screen registry (data).
 *
 * One entry per screen: its id, title, description and route. The
 * components live in `frontend/screens/` and are wired to these ids in
 * `BuilderApp.tsx`. The build script imports this module (data only) to
 * emit `frontend/frontend.manifest.json`; it never imports the .tsx
 * components.
 *
 * State screens (loading / empty / error / permissionDenied / offline /
 * unavailable) are declared per screen so the host can render them
 * without the module running any code for them.
 */
import {BUILDER_PATHS} from '../lib/routes.js'

export type ScreenState = 'loading' | 'empty' | 'error' | 'permissionDenied' | 'offline' | 'unavailable'

export type ScreenEntry = {
  id: string
  title: string
  description: string
  path: string
  states: ScreenState[]
}

const ALL_STATES: ScreenState[] = ['loading', 'empty', 'error', 'permissionDenied', 'offline', 'unavailable']

export const BUILDER_SCREENS: ScreenEntry[] = [
  {
    id: 'home',
    title: 'Builder',
    description: 'Programme home: my membership, the review queue at a glance, my submissions by contribution type, and the programme sections.',
    path: BUILDER_PATHS.home,
    states: ALL_STATES,
  },
  {
    id: 'builder',
    title: 'Build',
    description: 'The visual builder: pick the contribution type, add blocks from the palette, arrange them on the canvas, edit properties, preview live, and submit as a Forge draft.',
    path: BUILDER_PATHS.builder,
    states: ALL_STATES,
  },
  {
    id: 'builder-chat',
    title: 'AI chat to build',
    description: 'Describe what you want in natural language and the AI generates the structure — it appears on the canvas for refinement by chat or visually. The provider is pluggable (Nodus, a Moliboo, or an external model); the stub is a placeholder.',
    path: BUILDER_PATHS.builderChat,
    states: ALL_STATES,
  },
  {
    id: 'packages',
    title: 'Packages',
    description: 'The builder library: curated packages of ready-made components and blocks. Browse by type, search, open a package, and drop a component into the current project.',
    path: BUILDER_PATHS.packages,
    states: ALL_STATES,
  },
  {
    id: 'reviews',
    title: 'Review queue',
    description: 'Forge drafts awaiting review, across all contribution types. Filter by type and by submitter kind; third-party drafts are badged.',
    path: BUILDER_PATHS.reviews,
    states: ALL_STATES,
  },
  {
    id: 'review-detail',
    title: 'Review',
    description: 'One draft under review: security review first (checklist + attestation), then content, then the decision. Approve is gated on the security review.',
    path: BUILDER_PATHS.reviewDetail(':draftId'),
    states: ALL_STATES,
  },
  {
    id: 'submissions',
    title: 'Submissions',
    description: 'My Forge drafts, by contribution type. Drafts this module created, resolved one by one (there is no list endpoint yet).',
    path: BUILDER_PATHS.submissions,
    states: ALL_STATES,
  },
  {
    id: 'new-submission',
    title: 'New submission',
    description: 'Start a Forge draft: pick the contribution type first (module, game, plugin, extension, panel), then the identifier, version, name and permissions.',
    path: BUILDER_PATHS.newSubmission,
    states: ['loading', 'error', 'permissionDenied', 'offline', 'unavailable'],
  },
  {
    id: 'submission-detail',
    title: 'Submission',
    description: 'One of my drafts: status, generate, validate, submit for review. Publish stays out of v1 — status and a deep link to the signing ceremony.',
    path: BUILDER_PATHS.submissionDetail(':draftId'),
    states: ALL_STATES,
  },
  {
    id: 'enrolment',
    title: 'Enrolment',
    description: 'My programme membership, read-only. Enrolment is closed to third parties; the module shows status and never enrols anyone.',
    path: BUILDER_PATHS.enrolment,
    states: ALL_STATES,
  },
  {
    id: 'publishers',
    title: 'Publishers',
    description: 'Publishers, namespaces and organisations (admin). Verify a namespace from here.',
    path: BUILDER_PATHS.publishers,
    states: ALL_STATES,
  },
  {
    id: 'releases',
    title: 'Releases',
    description: 'Release jobs, read-only. Sign, publish, cancel and resume stay in the publisher console — the module never holds a signing key.',
    path: BUILDER_PATHS.releases,
    states: ALL_STATES,
  },
  {
    id: 'resources',
    title: 'Resources',
    description: 'The programme handbook: the programme guide, contribution types, the security review checklist, the submission checklist, publishing and signing.',
    path: BUILDER_PATHS.resources,
    states: ['loading', 'empty', 'error', 'offline', 'unavailable'],
  },
  {
    id: 'settings',
    title: 'Builder settings',
    description: 'Review queue page size, submissions page size, the review-queue type filter, and the enrolment-states display.',
    path: BUILDER_PATHS.settings,
    states: ['loading', 'error', 'permissionDenied', 'offline', 'unavailable'],
  },
]
