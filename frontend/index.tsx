/**
 * Builder module frontend — the compiled MPS frontend definition.
 *
 * This file is compiler input, not runtime code: the real
 * `@modula/product-ui` is compiler-only and every symbol imported
 * here (`defineFrontend`, `screen`, `route`, `action`, the components,
 * the hooks) throws if executed. The host never imports this file at
 * runtime — it loads the compiled artifact
 * (`frontend/compiled-frontend.json`, emitted by
 * `scripts/compile-frontend.mjs` during `npm run build`), and the
 * host-side session (API origin + bearer token provider) is built by
 * `createAppContext` in `frontend/app/context.ts`.
 *
 * All fourteen registry screens are compiled here — including the
 * visual builder canvas (`builder`) and the AI chat (`builder-chat`).
 * Those two are host capabilities, not vocabulary: the canvas is the
 * host's `ui.canvas@1` surface (`Canvas` + palette rows over a
 * `useCapability` project binding) and the chat is `ai.generate@1`
 * (`useCapability` conversation binding + `capability.invoke`
 * `generate`). The host owns the canvas project, the conversation, and
 * the model provider; the product declares the surfaces and the
 * operations. Both capabilities are declared optional, so the module
 * loads on hosts without them and the two views render their
 * `capabilityUnavailable` states there.
 *
 * Route paths are literal strings: the compiler evaluates only static
 * values, and the path helpers in `frontend/lib/routes.ts` build
 * paths with template substitution, which the compiler cannot
 * evaluate. `tests/compiled-frontend.test.ts` asserts the compiled
 * routes match the registry paths one for one.
 */
import {defineFrontend, EmptyState, ErrorState, LoadingState, route, screen} from '@modula/product-ui'
import {
  addButton,
  addCard,
  addChat,
  addForm,
  addGameCanvas,
  addHeading,
  addImage,
  addLeaderboard,
  addList,
  addStats,
  addText,
  codeRevoke,
  createDraft,
  draftGenerate,
  draftSubmit,
  draftValidate,
  enrolmentApprove,
  enrolmentSuspend,
  generateFromChat,
  namespaceVerify,
  openBuilder,
  openBuilderChat,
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
  submitCanvasDraft,
} from './app/compiled-actions'
import {HomeScreen} from './screens/HomeScreen'
import {BuilderScreen} from './screens/BuilderScreen'
import {BuilderChatScreen} from './screens/BuilderChatScreen'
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
    route('/module/digital.modula.builder', 'home'),
    route('/module/digital.modula.builder/builder', 'builder'),
    route('/module/digital.modula.builder/builder/chat', 'builder-chat'),
    route('/module/digital.modula.builder/packages', 'packages'),
    route('/module/digital.modula.builder/reviews', 'reviews'),
    route('/module/digital.modula.builder/reviews/:draftId', 'review-detail', {presentation: 'sheet'}),
    route('/module/digital.modula.builder/submissions', 'submissions'),
    route('/module/digital.modula.builder/submissions/new', 'new-submission', {presentation: 'sheet'}),
    route('/module/digital.modula.builder/submissions/:draftId', 'submission-detail', {presentation: 'sheet'}),
    route('/module/digital.modula.builder/enrolment', 'enrolment'),
    route('/module/digital.modula.builder/publishers', 'publishers'),
    route('/module/digital.modula.builder/releases', 'releases'),
    route('/module/digital.modula.builder/resources', 'resources'),
    route('/module/digital.modula.builder/settings', 'settings'),
  ],
  screens: [
    screen('home', 'dashboard', 'Builder', HomeScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="Nothing here yet" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('builder', 'dashboard', 'Build', BuilderScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No project yet" />,
        error: <ErrorState label="Something went wrong" />,
      },
    }),
    screen('builder-chat', 'dashboard', 'AI chat to build', BuilderChatScreen, {
      states: {
        loading: <LoadingState label="Loading…" />,
        empty: <EmptyState label="No project yet" />,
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
    openBuilder,
    openBuilderChat,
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
    addHeading,
    addText,
    addButton,
    addImage,
    addList,
    addCard,
    addForm,
    addStats,
    addChat,
    addGameCanvas,
    addLeaderboard,
    submitCanvasDraft,
    generateFromChat,
  ],
  navigation: {
    rootView: 'home',
    tabs: [
      {id: 'home', viewId: 'home', label: 'Builder'},
      {id: 'builder', viewId: 'builder', label: 'Build'},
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
  capabilities: {required: [], optional: ['ui.canvas@1', 'ai.generate@1']},
  platformRequirements: {platforms: ['ios', 'android', 'web']},
  accessibility: {declaration: 'host-baseline-with-product-semantics', screenReader: true, scalableText: true, keyboardNavigation: true, reduceMotion: true},
})
