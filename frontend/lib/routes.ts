/**
 * Builder module route paths.
 *
 * The host validates the global module route (`/module/digital.modula.builder`)
 * and passes the remaining relative path to the module. These are the
 * module-local paths (mirroring the manifest's contributions.routes; the
 * detail routes with `:draftId` are frontend-internal and resolve against
 * the same base).
 */
import {MODULE_ID} from '../../src/index.js'

export const BUILDER_BASE = `/module/${MODULE_ID}`

export const BUILDER_PATHS = {
  home: BUILDER_BASE,
  builder: `${BUILDER_BASE}/builder`,
  builderChat: `${BUILDER_BASE}/builder/chat`,
  packages: `${BUILDER_BASE}/packages`,
  reviews: `${BUILDER_BASE}/reviews`,
  reviewDetail: (draftId: string): string => `${BUILDER_BASE}/reviews/${draftId}`,
  submissions: `${BUILDER_BASE}/submissions`,
  newSubmission: `${BUILDER_BASE}/submissions/new`,
  submissionDetail: (draftId: string): string => `${BUILDER_BASE}/submissions/${draftId}`,
  enrolment: `${BUILDER_BASE}/enrolment`,
  publishers: `${BUILDER_BASE}/publishers`,
  releases: `${BUILDER_BASE}/releases`,
  resources: `${BUILDER_BASE}/resources`,
  settings: `${BUILDER_BASE}/settings`,
} as const
