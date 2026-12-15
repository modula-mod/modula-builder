/**
 * Domain types for the Builder module.
 *
 * Every shape mirrors a live Greenfield API response (server main 4cf287e6):
 * - Forge drafts/reviews: services/greenfield-api/src/forge/routes.ts
 * - Developer board, enrolments, publishers, organisations, products, codes:
 *   services/greenfield-api/src/developers/routes.ts (and the Builder page,
 *   notifications-web/builder.html + builder.js, which renders the same rows)
 * - Release jobs: services/greenfield-api/src/publisher/routes.ts
 *
 * The module never invents a field the server does not return. Optional
 * fields are optional here because the server omits them when they do not
 * apply (for example `endedAt` on an active enrolment).
 *
 * Two decisions shape this file (Andrei, 2026-12-04 12:13-12:14):
 * - Forge is the universal submission/review pipeline for ALL contribution
 *   types (modules, games, plugins, extensions, panels, and more) — not
 *   module-only. A draft therefore carries a `contributionType` and a
 *   type-specific `contributionId`. The server accepts
 *   `contributionType` (module, panel, game, plugin, extension, tool —
 *   there is no "other") plus a real generator `template`; the API
 *   client maps `contributionId` onto the server's `moduleId` field and
 *   sends the type and template with it (see
 *   frontend/lib/forge-contract.ts).
 * - Every third-party submission MUST pass a security / malicious-code
 *   review, as a first-class step before any approval. A draft therefore
 *   carries a `securityReview` attestation, and approving a review
 *   requires it (see `SecurityReview` and `SECURITY_CHECKLIST`).
 */

export type ProgrammeState =
  | 'PENDING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'SUSPENDED'
  | 'TERMINATED'
  | 'NOT_ENROLLED'

export type Enrolment = {
  programmeMembershipId?: string
  accountId?: string
  organisationId?: string
  state: ProgrammeState
  stateReason?: string
  startedAt?: string
  endedAt?: string
  createdAt?: string
}

export type DeveloperBoard = {
  programme: {state: ProgrammeState; stateReason?: string} | null
}

/** Every contribution type Forge accepts. Andrei's decision 2026-12-04:
 *  Forge is the universal pipeline — modules, games, plugins, extensions,
 *  panels, and more. Games go through Forge (this resolves the
 *  Forge↔Gubic gap from the linkage audit). */
export type ContributionType =
  | 'module'
  | 'game'
  | 'plugin'
  | 'extension'
  | 'panel'
  | 'tool'

export const CONTRIBUTION_TYPES: {type: ContributionType; label: string; idLabel: string}[] = [
  {type: 'module', label: 'Module', idLabel: 'Module ID'},
  {type: 'game', label: 'Game', idLabel: 'Game ID'},
  {type: 'plugin', label: 'Plugin', idLabel: 'Plugin ID'},
  {type: 'extension', label: 'Extension', idLabel: 'Extension ID'},
  {type: 'panel', label: 'Panel', idLabel: 'Panel ID'},
  {type: 'tool', label: 'Tool', idLabel: 'Tool ID'},
]

export function contributionLabel(type: ContributionType): string {
  return CONTRIBUTION_TYPES.find((entry) => entry.type === type)?.label ?? type
}

/** Who submitted a draft. First-party is Andrei / Modula; third-party is
 *  a future external creator. Third-party submissions get the full
 *  security review with no exceptions (see `SecurityReview`). */
export type SubmitterKind = 'firstParty' | 'thirdParty'

export type SecurityCheckResult = 'pass' | 'fail' | 'not-applicable' | 'unavailable'

export type SecurityCheck = {
  id: string
  label: string
  result: SecurityCheckResult
  detail?: string
}

/** The security / malicious-code review attestation. First-class step:
 *  a draft cannot be approved until this exists with status `passed`.
 *  The module records it and sends it with the approve call (in the
 *  reason, until the server has a dedicated security-review endpoint —
 *  server follow-up, see docs/contribution-types-and-security-review.md). */
export type SecurityReview = {
  status: 'pending' | 'passed' | 'failed' | 'not-applicable'
  checks: SecurityCheck[]
  notes?: string | undefined
  reviewedBy?: string | undefined
  reviewedAt?: string | undefined
}

/** The standard security checklist every submission is reviewed against.
 *  Each check is one question the reviewer answers on the ReviewDetail
 *  screen. `unavailable` means the server does not emit that signal yet
 *  (the reviewer then answers it by hand and says so in the notes). */
export const SECURITY_CHECKLIST: {id: string; label: string; what: string}[] = [
  {
    id: 'static-scan',
    label: 'Static scan clean',
    what: 'No eval / new Function / dynamic code execution, no obfuscated payloads, no hidden network calls. (Automated scan — server follow-up; until it exists the reviewer reads the diff.)',
  },
  {
    id: 'permissions-match',
    label: 'Permissions match what the code does',
    what: 'Every declared permission is actually needed, and the code asks for nothing it did not declare.',
  },
  {
    id: 'no-remote-code',
    label: 'No remote executable code',
    what: 'No code fetched and executed at runtime; all executable code is inside the signed package.',
  },
  {
    id: 'provenance',
    label: 'Source provenance verified',
    what: 'The package hash matches the source repository commit, and the commit is from the claimed publisher.',
  },
  {
    id: 'no-exfiltration',
    label: 'No data exfiltration',
    what: 'No user data sent anywhere the manifest does not declare — no credentials, tokens, contacts or content leaving the device undeclared.',
  },
  {
    id: 'signing-identity',
    label: 'Signing identity correct',
    what: 'The package is signed by the publisher it claims, with an active signing identity.',
  },
]

/** The review flow has three stages, in order. Security first — a draft
 *  never reaches a decision until the security review is done. */
export type ReviewStage = 'security' | 'content' | 'decision'

export type ForgeDraftStatus =
  | 'draft'
  | 'generated'
  | 'validated'
  | 'in_review'
  | 'approved'
  | 'published'
  | 'rejected'

export type ForgeReview = {
  decision: 'approved' | 'rejected'
  reviewerAccountId?: string
  reason?: string
  decidedAt?: string
}

/** One declared permission: what the package asks for, and why it needs
 *  it. Every permission a contribution declares must carry a reason —
 *  the security checklist item `permissions-match` is answered against
 *  this list (see `PermissionsSection`). */
export type DraftPermission = {
  permission: string
  reason: string
}

export type ForgeDraft = {
  draftId: string
  moduleId: string
  version: string
  name?: string
  title?: string
  description?: string
  status: ForgeDraftStatus
  packageSha256?: string
  templatePin?: string
  ownerAccountId?: string
  createdAt?: string
  updatedAt?: string
  reviews?: ForgeReview[]
  /** The contribution type. Present on drafts the module created (the
   *  module records it locally); absent on older server drafts. */
  contributionType?: ContributionType | undefined
  /** The type-specific identifier (game id, plugin id, …). For modules
   *  this is the moduleId. */
  contributionId?: string | undefined
  /** First-party (Andrei / Modula) or a future third-party creator. */
  submitterKind?: SubmitterKind | undefined
  /** The security / malicious-code review attestation, once done. */
  securityReview?: SecurityReview | undefined
  /** The permissions the draft declares, each with its reason. Present
   *  on drafts the module created (recorded locally and sent in the
   *  create body); absent on older server drafts, which the review UI
   *  reports as "not returned by the server". */
  permissions?: DraftPermission[] | undefined
  /** Fork attribution: this draft was forked from another contribution.
   *  Recorded locally; the fork is a new draft with its own id, clearly
   *  attributed to the original. */
  forkedFrom?: {contributionType: ContributionType; contributionId: string; name?: string} | undefined
}

/** What the NewSubmission form collects. The API client maps
 *  `contributionId` onto the server's `moduleId` field and sends
 *  `contributionType` and `template` as the Forge route accepts them. */
export type ForgeDraftCreateBody = {
  contributionType: ContributionType
  contributionId: string
  version: string
  name: string
  description: string
  permissions: DraftPermission[]
  /** The real Forge generator template for the type (see
   *  frontend/lib/forge-contract.ts). The server defaults a module with
   *  no template to records and requires one for every other type;
   *  Builder always asks, so nothing is generated on a template nobody
   *  chose. */
  template?: string
  /** Panel host surface. Forge confirms only composer.media-panel in
   *  v1, and only a scratchpad panel is expressible here. */
  surface?: string
  /** Canvas blocks, preserved. Forge accepts them only on a module on
   *  the basic template, at most 24, in its six-kind palette. */
  blocks?: {kind: string; label: string; props: Record<string, string>}[]
  collections?: {id: string; title: string}[]
  functions?: {
    id: string
    title: string
    executionMode: 'host' | 'server'
    mutating: boolean
    capabilities?: string[]
  }[]
  sourceRepository?: string
}

export type PublisherNamespace = {
  namespace: string
  verified: boolean
}

export type PublisherOwner = {
  ownerType: 'ACCOUNT' | 'ORGANISATION'
  accountId?: string
  organisationId?: string
}

export type Publisher = {
  publisherId: string
  displayName?: string
  status?: string
  trustLevel?: string
  verifiedAt?: string
  suspendedAt?: string
  revokedAt?: string
  createdAt?: string
  namespaces?: PublisherNamespace[]
  owners?: PublisherOwner[]
}

export type Organisation = {
  organisationId: string
  slug?: string
  displayName?: string
  status?: string
  memberCount?: number
  invitedMemberCount?: number
  roles?: string[]
  createdByAccountId?: string
  createdAt?: string
}

export type DeveloperProduct = {
  productId: string
  displayName?: string
  kind?: string
  visibility?: string
  state?: string
  publisherId?: string
  ownerAccountId?: string
  ownerOrganisationId?: string
  createdAt?: string
}

export type InstallCodeStatus = 'Active' | 'Expired' | 'Revoked'

export type InstallCode = {
  codeId: string
  productId?: string
  releaseId?: string
  status?: InstallCodeStatus
  uses?: number
  maxUses?: number
  maxAccounts?: number
  expiresAt?: string
  createdAt?: string
  revokedAt?: string
}

/** Release-job shape, read-only. The publisher console owns the full job
 *  record; the module renders the fields it knows and passes the rest
 *  through untouched. Confirm the detail shape against the publisher
 *  console service when the module repo is created. */
export type ReleaseJob = {
  jobId: string
  moduleId?: string
  status?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

export type CursorPage<T> = {
  items: T[]
  nextCursor: string | null
  hasMore: boolean
}

export type BuilderSettings = {
  reviewQueuePageSize: number
  submissionsPageSize: number
  showAllEnrolmentStates: boolean
  /** Review queue filter: one contribution type, or 'all'. */
  reviewQueueTypeFilter: ContributionType | 'all'
  /** Review queue filter: one draft status, or 'all'. */
  reviewQueueStatusFilter: ForgeDraftStatus | 'all'
  /** Review queue filter: one submitter kind, or 'all'. */
  reviewQueueSubmitterKindFilter: SubmitterKind | 'all'
  /** Review queue sort order. */
  reviewQueueSort: 'oldest' | 'newest'
  /** Display density for lists. */
  displayDensity: 'comfortable' | 'compact'
  /** Submissions sort order. */
  submissionsSort: 'oldest' | 'newest'
  /** Forge draft IDs this module created, newest first. Resolved one by
   *  one through GET /v1/forge/drafts/:id — there is no list endpoint yet. */
  myDraftIds: string[]
  /** Per-draft record for the drafts this module created: contribution
   *  type and id, keyed by draftId. Recorded locally because the server
   *  does not accept contributionType yet; once it does, this becomes a
   *  cache of what the server returns. */
  myDraftMeta: Record<
    string,
    {
      contributionType: ContributionType
      contributionId: string
      submitterKind?: SubmitterKind | undefined
      /** The permissions the draft declares, as sent in the create body. */
      permissions?: DraftPermission[] | undefined
      /** Fork attribution, when this draft was forked from another contribution. */
      forkedFrom?: {contributionType: ContributionType; contributionId: string; name?: string} | undefined
    }
  >
}

/** The installation defaults for BuilderSettings. The settings schema
 *  and the manifest's settingsDefaults carry the same values. */
export const DEFAULT_BUILDER_SETTINGS: BuilderSettings = {
  reviewQueuePageSize: 20,
  submissionsPageSize: 20,
  showAllEnrolmentStates: false,
  reviewQueueTypeFilter: 'all',
  reviewQueueStatusFilter: 'all',
  reviewQueueSubmitterKindFilter: 'all',
  reviewQueueSort: 'oldest',
  displayDensity: 'comfortable',
  submissionsSort: 'newest',
  myDraftIds: [],
  myDraftMeta: {},
}

/* ------------------------------------------------------------------ *
 * The builder — the visual builder capability (Builder 1.1).
 *
 * A BuilderProject is the working copy of a contribution being composed
 * in the visual builder: a contribution type, an identity (id, version,
 * name), and an ordered list of blocks on the canvas. The canvas is a
 * preview: its blocks really carry into a Forge draft only for a module
 * on the basic template, and `projectToDraftBody` refuses the rest in
 * words instead of discarding the blocks.
 *
 * The AI chat generates a plan (AiBuildPlan) — a summary and the blocks
 * it proposes — which the builder appends to the canvas for refinement
 * by chat or visually. The provider behind the chat is pluggable (see
 * `frontend/lib/ai-provider.ts`); the model wiring is a separate
 * decision, so no provider is hard-coded here.
 * ------------------------------------------------------------------ */

/** The block kinds the canvas can hold. A kind is available for some
 *  contribution types and not others (see BLOCK_KINDS in
 *  `frontend/lib/builder.ts`). */
export type BuilderBlockKind =
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'list'
  | 'card'
  | 'form'
  | 'stats'
  | 'chat'
  | 'game-canvas'
  | 'leaderboard'

/** One block on the canvas. `props` are the block's editable properties
 *  (text, label, items) — plain strings, so the block renders the same
 *  on web, Android and iOS through the product-ui vocabulary. */
export type BuilderBlock = {
  id: string
  kind: BuilderBlockKind
  label: string
  props: Record<string, string>
}

/** A builder project — the working copy of a contribution. */
export type BuilderProject = {
  projectId: string
  contributionType: ContributionType
  name: string
  contributionId: string
  version: string
  description: string
  /** The chosen Forge template. A new module starts on basic, the one
   *  template the canvas can really generate; other types start
   *  unchosen, because Forge will not guess and neither will Builder. */
  template?: string | undefined
  blocks: BuilderBlock[]
  /** Fork attribution, when this project was forked from another contribution. */
  forkedFrom?: {contributionType: ContributionType; contributionId: string; name?: string} | undefined
  createdAt: string
  updatedAt: string
}

/** One message in the AI chat. */
export type AiChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  createdAt: string
}

/** What the AI generates: a summary in plain words and the blocks it
 *  proposes. The builder appends the blocks to the canvas; the user
 *  refines them by chat or visually. */
export type AiBuildPlan = {
  summary: string
  blocks: BuilderBlock[]
}

/** One ready-made component in a package — a template for a block,
 *  with the defaults it ships with. */
export type BuilderBlockTemplate = {
  templateId: string
  kind: BuilderBlockKind
  label: string
  description: string
  defaultProps: Record<string, string>
}

/** A curated package of ready-made components and blocks, for the
 *  builder library. A builder browses packages, picks a component,
 *  and drops it into their build. Packages are bundled with the
 *  module (first-party, curated) — there is no third-party package
 *  submission in v1. */
export type BuilderPackage = {
  packageId: string
  name: string
  description: string
  contributionTypes: ContributionType[]
  templates: BuilderBlockTemplate[]
}
