/**
 * Frontend route declarations (declarative, via @modula/product-ui).
 *
 * Mirrors the manifest's contributions.routes. The host validates the
 * global module route and passes the relative path to the module; the
 * detail routes (`:draftId`) are frontend-internal and resolve against
 * the same base. The review and submission detail screens are presented
 * as sheets; everything else pushes.
 */
import {route, type RouteDeclaration} from '@modula/product-ui'
import {BUILDER_PATHS} from '../lib/routes.js'

export const BUILDER_ROUTES: RouteDeclaration[] = [
  route(BUILDER_PATHS.home, 'home'),
  route(BUILDER_PATHS.builder, 'builder'),
  route(BUILDER_PATHS.builderChat, 'builder-chat'),
  route(BUILDER_PATHS.packages, 'packages'),
  route(BUILDER_PATHS.reviews, 'reviews'),
  route(BUILDER_PATHS.reviewDetail(':draftId'), 'review-detail', {presentation: 'sheet'}),
  route(BUILDER_PATHS.submissions, 'submissions'),
  route(BUILDER_PATHS.newSubmission, 'new-submission', {presentation: 'sheet'}),
  route(BUILDER_PATHS.submissionDetail(':draftId'), 'submission-detail', {presentation: 'sheet'}),
  route(BUILDER_PATHS.enrolment, 'enrolment'),
  route(BUILDER_PATHS.publishers, 'publishers'),
  route(BUILDER_PATHS.releases, 'releases'),
  route(BUILDER_PATHS.resources, 'resources'),
  route(BUILDER_PATHS.settings, 'settings'),
]

export const BUILDER_ENTRY_SCREEN = 'home'
