/**
 * Frontend route declarations (data).
 *
 * Plain `RouteDeclaration` values from the real `@modula/product-ui`
 * (path + viewId + presentation) — no `route()` calls here: `route()` is
 * a compiler-only helper and throws at runtime, so the registry stays
 * plain data for the tests and the manifest builder. The compiled
 * frontend (`frontend/index.tsx`) declares the same routes with
 * `route(...)` with product-local paths (the MPS artifact form: the
 * registry paths with the `/module/digital.modula.builder` mount
 * prefix stripped, home is `/`); `tests/compiled-frontend.test.ts`
 * asserts the two agree (same local paths, same viewIds, same
 * presentations) for the 12 compiled screens. The builder and builder-chat routes are declared here but
 * have no compiled screen yet — their screens are pending the
 * `ui.canvas@1` / `ai.generate@1` host-capability decisions (see
 * `frontend/screens/BuilderScreen.tsx` and
 * `frontend/screens/BuilderChatScreen.tsx`).
 *
 * Mirrors the manifest's contributions.routes. The host validates the
 * global module route and passes the relative path to the module; the
 * detail routes (`:draftId`) are frontend-internal and resolve against
 * the same base. The review and submission detail screens are presented
 * as sheets; everything else is a page (the default).
 */
import type {RouteDeclaration} from '@modula/product-ui'
import {BUILDER_PATHS} from '../lib/routes.js'

export const BUILDER_ROUTES: RouteDeclaration[] = [
  {path: BUILDER_PATHS.home, viewId: 'home'},
  {path: BUILDER_PATHS.builder, viewId: 'builder'},
  {path: BUILDER_PATHS.builderChat, viewId: 'builder-chat'},
  {path: BUILDER_PATHS.packages, viewId: 'packages'},
  {path: BUILDER_PATHS.reviews, viewId: 'reviews'},
  {path: BUILDER_PATHS.reviewDetail(':draftId'), viewId: 'review-detail', presentation: 'sheet'},
  {path: BUILDER_PATHS.submissions, viewId: 'submissions'},
  {path: BUILDER_PATHS.newSubmission, viewId: 'new-submission', presentation: 'sheet'},
  {path: BUILDER_PATHS.submissionDetail(':draftId'), viewId: 'submission-detail', presentation: 'sheet'},
  {path: BUILDER_PATHS.enrolment, viewId: 'enrolment'},
  {path: BUILDER_PATHS.publishers, viewId: 'publishers'},
  {path: BUILDER_PATHS.releases, viewId: 'releases'},
  {path: BUILDER_PATHS.resources, viewId: 'resources'},
  {path: BUILDER_PATHS.settings, viewId: 'settings'},
]

export const BUILDER_ENTRY_SCREEN = 'home'
