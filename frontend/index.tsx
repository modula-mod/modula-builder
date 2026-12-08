/**
 * Builder module frontend — the compiled MPS frontend definition.
 *
 * This file is compiler input, not runtime code: the real
 * `@modula/product-ui` is compiler-only and every symbol imported
 * here (`defineFrontend`, `screen`, `route`, `action`, the components,
 * the hooks) throws if executed. The host never imports this file at
 * runtime — it loads the compiled artifact
 * (`frontend/frontend.manifest.json`, the MPS default artifact path,
 * emitted by `scripts/compile-frontend.mjs` during `npm run build`), and the
 * host-side session (API origin + bearer token provider) is built by
 * `createAppContext` in `frontend/app/context.ts`.
 *
 * Twelve of the fourteen registry screens are compiled here. The
 * visual builder canvas (`builder`) and the AI chat (`builder-chat`)
 * are NOT — the bounded language cannot express them (design doc
 * sections 4.1/4.2: they need the `ui.canvas@1` / `ai.generate@1`
 * host capabilities, a separate decision). Their routes and screens
 * stay declared in the registry (`frontend/app/routes.ts`,
 * `frontend/app/screens.ts`) and the manifest, and their screens are
 * static capability-pending notices in `frontend/screens/`; the
 * compiled artifact simply has no view for them, and no compiled
 * screen links to them.
 *
 * Route paths are literal strings: the compiler evaluates only static
 * values, and the path helpers in `frontend/lib/routes.ts` build
 * paths with template substitution, which the compiler cannot
 * evaluate.
 *
 * MPS artifact routes are product-local: the host mounts the module at
 * `/module/digital.modula.builder` and passes the remaining path to
 * the module, so the compiled routes are the registry paths with the
 * mount prefix removed (the home route is `/`). The registry in
 * `frontend/app/routes.ts` keeps the full host paths for runtime use;
 * `tests/compiled-frontend.test.ts` asserts the compiled routes are
 * exactly the registry paths with the prefix stripped, one for one.
 */
import {defineFrontend, EmptyState, ErrorState, LoadingState, route, screen} from '@modula/product-ui'
import {
  codeRevoke,
  createDraft,
  draftGenerate,
  draftSubmit,
  draftValidate,
  enrolmentApprove,
  enrolmentSuspend,
  namespaceVerify,
  openEnrolment,
  openNewSubmission,
  openPackages,
  openPublishers,
  openReleases,
  openResources,
  openReview,
  openReviews,
  openSettings,
  openSubmission,
  openSubmissions,
  reviewApprove,
  reviewReject,
  saveSettings,
} from './app/compiled-actions'
import {HomeScreen} from './screens/HomeScreen'
import {PackagesScreen} from './screens/PackagesScreen'
import {ReviewsScreen} from './screens/ReviewsScreen'
import {ReviewDetailScreen} from './screens/ReviewDetailScreen'
import {SubmissionsScreen} from './screens/SubmissionsScreen'
import {SubmissionDetailScreen} from './screens/SubmissionDetailScreen'
import {NewSubmissionScreen} from './screens/NewSubmissionScreen'
import {EnrolmentScreen} from './screens/EnrolmentScreen'
import {PublishersScreen} from './screens/PublishersScreen'
import {ReleasesScreen} from './screens/ReleasesScreen'
import {ResourcesScreen} from './screens/ResourcesScreen'
import {SettingsScreen} from './screens/SettingsScreen'

export default defineFrontend({
  mode: 'declarative',
  entry: 'home',
  hostRuntime: {versionRange: '>=1.0.0 <2.0.0'},
  routes: [
    route('/', 'home'),
    route('/packages', 'packages'),
    route('/reviews', 'reviews'),
    route('/reviews/:draftId', 'review-detail', {presentation: 'sheet'}),
    route('/submissions', 'submissions'),
    route('/submissions/new', 'new-submission', {presentation: 'sheet'}),
    route('/submissions/:draftId', 'submission-detail', {presentation: 'sheet'}),
    route('/enrolment', 'enrolment'),
    route('/publishers', 'publishers'),
    route('/releases', 'releases'),
    route('/resources', 'resources'),
    route('/settings', 'settings'),
  ],
  screens: [
    screen('home', 'dashboard', 'Builder', HomeScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="Nothing here yet" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('packages', 'collection', 'Packages', PackagesScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No packages match" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('reviews', 'collection', 'Review queue', ReviewsScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="Review queue is clear" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('review-detail', 'detail', 'Review', ReviewDetailScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="Draft not found" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('submissions', 'collection', 'Submissions', SubmissionsScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No submissions yet" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('new-submission', 'form', 'New submission', NewSubmissionScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('submission-detail', 'detail', 'Submission', SubmissionDetailScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="Draft not found" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('enrolment', 'collection', 'Enrolment', EnrolmentScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No enrolments to review" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('publishers', 'collection', 'Publishers', PublishersScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No publishers" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('releases', 'collection', 'Releases', ReleasesScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No release jobs" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('resources', 'collection', 'Resources', ResourcesScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No resources match" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('settings', 'settings', 'Builder settings', SettingsScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
  ],
  actions: [
    openPackages,
    openReviews,
    openSubmissions,
    openNewSubmission,
    openEnrolment,
    openPublishers,
    openReleases,
    openResources,
    openSettings,
    openReview,
    openSubmission,
    reviewApprove,
    reviewReject,
    enrolmentApprove,
    enrolmentSuspend,
    draftGenerate,
    draftValidate,
    draftSubmit,
    codeRevoke,
    namespaceVerify,
    createDraft,
    saveSettings,
  ],
  navigation: {
    rootView: 'home',
    tabs: [
      {id: 'home', viewId: 'home', label: 'Builder'},
      {id: 'packages', viewId: 'packages', label: 'Packages'},
      {id: 'reviews', viewId: 'reviews', label: 'Review queue'},
      {id: 'submissions', viewId: 'submissions', label: 'Submissions'},
      {id: 'enrolment', viewId: 'enrolment', label: 'Enrolment'},
      {id: 'publishers', viewId: 'publishers', label: 'Publishers'},
      {id: 'releases', viewId: 'releases', label: 'Releases'},
      {id: 'resources', viewId: 'resources', label: 'Resources'},
      {id: 'settings', viewId: 'settings', label: 'Settings'},
    ],
    backBehavior: 'host',
  },
  settings: {viewId: 'settings'},
  capabilities: {required: [], optional: []},
  platformRequirements: {platforms: ['ios', 'android', 'web']},
  accessibility: {declaration: 'host-baseline-with-product-semantics', screenReader: true, scalableText: true, keyboardNavigation: true, reduceMotion: true},
})
