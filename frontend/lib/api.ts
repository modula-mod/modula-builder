/**
 * Typed Greenfield API client for the Builder module.
 *
 * Mirrors the Builder page (`notifications-web/builder.js`) call for call:
 * the same endpoints, the same envelope handling, the same honest 404
 * ("this list is not deployed yet") and 403 ("admin only") behaviour.
 *
 * Auth comes from the host: the host injects the API origin and a bearer
 * token provider. The module never stores credentials, never builds its
 * own session, and never forwards a raw bearer anywhere except as the
 * Authorization header of its own API calls (the host owns the token).
 *
 * There is deliberately NO enrol method here. Enrolment is closed
 * (see `src/boundary.ts`); the module shows enrolment status only.
 * `tests/boundary.test.ts` fails the build if an enrol call is ever added.
 */
import type {
  ContributionType,
  CursorPage,
  DeveloperBoard,
  DeveloperProduct,
  Enrolment,
  ForgeDraft,
  ForgeDraftCreateBody,
  ForgeDraftStatus,
  InstallCode,
  Organisation,
  Publisher,
  ReleaseJob,
  SecurityReview,
  SubmitterKind,
} from '../../src/types.js'
import {FORGE_MODULE_BLOCK_KINDS, FORGE_MODULE_BLOCK_LIMIT, forgeTemplateError, forgeUngeneratableError, SOURCE_REPOSITORY_PATTERN} from './forge-contract.js'

export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'VALIDATION_FAILED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'CAPABILITY_UNAVAILABLE'
  | 'CAPABILITY_DISABLED'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status: number
  readonly forgeCode?: string | undefined

  constructor(code: ApiErrorCode, message: string, status: number, forgeCode?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.forgeCode = forgeCode
  }

  /** True when the endpoint does not exist yet on this deployment (the
   *  Builder page renders "not deployed yet" for these instead of an error). */
  get notDeployed(): boolean {
    return this.code === 'NOT_FOUND'
  }

  /** True when the signed-in account is not an admin. */
  get adminOnly(): boolean {
    return this.code === 'FORBIDDEN'
  }
}

type SuccessEnvelope<T> = {
  ok: true
  data: T
  meta?: {requestId?: string; serverTime?: string}
}

type FailureEnvelope = {
  ok: false
  error: {code: string; message: string}
  details?: {forgeCode?: string; [key: string]: unknown}
}

type Envelope<T> = SuccessEnvelope<T> | FailureEnvelope

export type Host = {
  /** API origin, e.g. https://api.modula.digital. Supplied by the host. */
  apiOrigin: string
  /** Bearer token for the signed-in account, or null when signed out. */
  getAccessToken: () => Promise<string | null>
  /** Injectable fetch (tests stub it; the host supplies the real one). */
  fetchImpl?: typeof fetch
}

export type ListQuery = {
  state?: string
  visibility?: string
  limit?: number
  cursor?: string | null
}

function toQuery(query: ListQuery): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === '') continue
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }
  return parts.length ? `?${parts.join('&')}` : ''
}

const KNOWN_CODES = new Set<string>([
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'VALIDATION_FAILED',
  'NOT_FOUND',
  'CONFLICT',
  'CAPABILITY_UNAVAILABLE',
  'CAPABILITY_DISABLED',
  'RATE_LIMITED',
  'SERVER_ERROR',
])

function asErrorCode(code: string): ApiErrorCode {
  return (KNOWN_CODES.has(code) ? code : 'SERVER_ERROR') as ApiErrorCode
}

export class BuilderApi {
  private readonly host: Host
  private readonly fetchImpl: typeof fetch

  constructor(host: Host) {
    this.host = host
    this.fetchImpl = host.fetchImpl ?? fetch
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    path: string,
    options: {body?: unknown; idempotencyKey?: string} = {},
  ): Promise<T> {
    const token = await this.host.getAccessToken()
    const headers: Record<string, string> = {'Content-Type': 'application/json'}
    if (token) headers['Authorization'] = `Bearer ${token}`
    if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey
    const init: RequestInit = {method, headers}
    if (options.body !== undefined) init.body = JSON.stringify(options.body)
    const response = await this.fetchImpl(`${this.host.apiOrigin}${path}`, init)
    let envelope: Envelope<T>
    try {
      envelope = (await response.json()) as Envelope<T>
    } catch {
      throw new ApiError('SERVER_ERROR', `Unreadable response from ${path}`, response.status)
    }
    if (envelope.ok) return envelope.data
    const code = asErrorCode(envelope.error.code)
    const forgeCode =
      envelope.details && typeof envelope.details.forgeCode === 'string'
        ? envelope.details.forgeCode
        : undefined
    throw new ApiError(code, envelope.error.message, response.status, forgeCode)
  }

  private async listPage<T>(path: string, query: ListQuery = {}): Promise<CursorPage<T>> {
    const page = await this.request<{items?: T[]; nextCursor?: string | null; hasMore?: boolean}>(
      'GET',
      `${path}${toQuery(query)}`,
    )
    return {
      items: page.items ?? [],
      nextCursor: page.nextCursor ?? null,
      hasMore: page.hasMore ?? Boolean(page.nextCursor),
    }
  }

  /** Follow `nextCursor` until the list is exhausted. Bounded by the
   *  server's page size; callers pass a small limit for the first page. */
  async listAll<T>(path: string, query: ListQuery = {}): Promise<T[]> {
    const all: T[] = []
    let cursor: string | null = query.cursor ?? null
    for (let pages = 0; pages < 50; pages += 1) {
      const page = await this.listPage<T>(path, {...query, cursor})
      all.push(...page.items)
      if (!page.nextCursor) break
      cursor = page.nextCursor
    }
    return all
  }

  // ---- programme (own board; read-only) ----

  /** My programme membership. Read-only — there is no enrol call. */
  getBoard(): Promise<DeveloperBoard> {
    return this.request<DeveloperBoard>('GET', '/v1/developer/board')
  }

  // ---- enrolments (admin) ----

  listEnrolments(query: ListQuery = {}): Promise<CursorPage<Enrolment>> {
    return this.listPage<Enrolment>('/v1/admin/developer/programme', query)
  }

  setEnrolmentState(
    accountId: string,
    state: 'ACTIVE' | 'SUSPENDED',
    reason?: string,
  ): Promise<Enrolment> {
    return this.request<Enrolment>('PATCH', `/v1/admin/developer/programme/${encodeURIComponent(accountId)}`, {
      body: {state, reason: reason || undefined},
    })
  }

  // ---- Forge drafts (owner) ----

  /** Create a Forge draft. The server accepts contributionType and a
   *  real template, so both are sent — the old client dropped the type,
   *  which made every game, panel, plugin, extension and tool an old
   *  module draft on the records template. Fields Forge refuses for the
   *  type are refused here first, in words, before a request is made. */
  createDraft(
    body: ForgeDraftCreateBody,
    idempotencyKey?: string,
  ): Promise<ForgeDraft> {
    const type = body.contributionType
    // Trim once: validating a trimmed template but sending the padded
    // one would pass here and fail on the server.
    const template = body.template?.trim()
    const templateError = forgeTemplateError(type, template)
    if (templateError || !template) throw new Error(templateError)
    // Key presence, not length: the server allowlists iterate object
    // keys, so collections: [] on a panel or blocks: [] off basic is
    // refused there exactly like a full array.
    if (type !== 'module' && (body.collections !== undefined || body.functions !== undefined)) {
      throw new Error(`Collections and functions belong to a module draft; Forge refuses them on a ${type}, empty or not.`)
    }
    if (body.blocks !== undefined && !(type === 'module' && template === 'basic')) {
      throw new Error('Canvas blocks are only accepted on a module on the basic template, empty or not; nothing is sent rather than discarding them.')
    }
    if (type === 'module' && template === 'basic' && body.collections !== undefined) {
      throw new Error('The basic template has no collections; use records, or remove the collections.')
    }
    if (type === 'module' && template === 'intelligence' && !body.functions?.some((fn) => fn.executionMode === 'server')) {
      throw new Error('The intelligence template requires at least one server function; add one, or choose another template.')
    }
    if (body.surface !== undefined && type !== 'panel') {
      throw new Error(`A host surface belongs to a panel draft; Forge refuses it on a ${type}.`)
    }
    if ((type === 'panel' || type === 'game') && body.permissions.length > 0) {
      throw new Error(`A ${type} declares no permissions in v1; remove them.`)
    }
    if (type === 'extension' && body.permissions.length > 0) {
      throw new Error('Extension permissions are MV3 strings (activeTab, storage, scripting, contextMenus), not permission-and-reason objects; Builder does not collect them yet.')
    }
    if (body.blocks !== undefined) {
      if (body.blocks.length > FORGE_MODULE_BLOCK_LIMIT) {
        throw new Error(`The basic module template accepts at most ${FORGE_MODULE_BLOCK_LIMIT} blocks; this draft has ${body.blocks.length}.`)
      }
      for (const block of body.blocks) {
        if (!(FORGE_MODULE_BLOCK_KINDS as readonly string[]).includes(block.kind)) {
          throw new Error(`The basic module template cannot generate ${block.kind} blocks. Its palette is ${FORGE_MODULE_BLOCK_KINDS.join(', ')}.`)
        }
        if (!block.label.trim() || block.label.length > 120) {
          throw new Error('Every block label must be 1 to 120 characters; fix the block label.')
        }
      }
    }
    const ungeneratable = forgeUngeneratableError(type, template, {surface: body.surface})
    if (ungeneratable) throw new Error(ungeneratable)
    if (body.sourceRepository?.trim() && !SOURCE_REPOSITORY_PATTERN.test(body.sourceRepository.trim())) {
      throw new Error('Source repository must be a modula-mod slug such as modula-mod/modula-example, not a URL.')
    }
    // Only allowed, non-empty fields are sent, so no empty array rides
    // along for the server allowlist to refuse.
    const serverBody = {
      moduleId: body.contributionId,
      version: body.version,
      name: body.name,
      description: body.description,
      contributionType: type,
      template,
      permissions: body.permissions,
      ...(body.blocks?.length ? {blocks: body.blocks} : {}),
      ...(body.collections?.length ? {collections: body.collections} : {}),
      ...(body.functions?.length ? {functions: body.functions} : {}),
      ...(type === 'panel' ? {surface: body.surface?.trim()} : {}),
      ...(body.sourceRepository?.trim() ? {sourceRepository: body.sourceRepository.trim()} : {}),
    }
    return this.request<ForgeDraft>('POST', '/v1/forge/drafts', {
      body: serverBody,
      idempotencyKey: idempotencyKey ?? crypto.randomUUID(),
    })
  }

  getDraft(draftId: string): Promise<ForgeDraft> {
    return this.request<ForgeDraft>('GET', `/v1/forge/drafts/${encodeURIComponent(draftId)}`)
  }

  generateDraft(draftId: string): Promise<ForgeDraft> {
    return this.request<ForgeDraft>('POST', `/v1/forge/drafts/${encodeURIComponent(draftId)}/generate`, {body: {}})
  }

  validateDraft(draftId: string): Promise<ForgeDraft> {
    return this.request<ForgeDraft>('POST', `/v1/forge/drafts/${encodeURIComponent(draftId)}/validate`, {body: {}})
  }

  submitDraft(draftId: string): Promise<ForgeDraft> {
    return this.request<ForgeDraft>('POST', `/v1/forge/drafts/${encodeURIComponent(draftId)}/submit-for-review`, {
      body: {},
    })
  }

  getDraftStatus(draftId: string): Promise<{status: ForgeDraftStatus; draftId: string}> {
    return this.request<{status: ForgeDraftStatus; draftId: string}>(
      'GET',
      `/v1/forge/drafts/${encodeURIComponent(draftId)}/status`,
    )
  }

  // ---- Forge review queue (admin) ----

  /** Drafts awaiting review, oldest first, optionally filtered by
   *  contribution type, submitter kind, status, and a name/id search
   *  query, and sorted oldest or newest. The filter is client-side: the
   *  server's review-queue endpoint has no filter yet (server follow-up).
   *  Drafts the module created carry their type locally; older server
   *  drafts without a type appear under 'all' only. */
  async listReviewQueue(filter: {
    contributionType?: ContributionType | 'all'
    submitterKind?: SubmitterKind | 'all'
    status?: ForgeDraftStatus | 'all'
    query?: string
    sort?: 'oldest' | 'newest'
  } = {}): Promise<ForgeDraft[]> {
    const data = await this.request<{items?: ForgeDraft[]} | ForgeDraft[]>('GET', '/v1/admin/forge/reviews')
    const items = Array.isArray(data) ? data : (data.items ?? [])
    const type = filter.contributionType ?? 'all'
    const kind = filter.submitterKind ?? 'all'
    const status = filter.status ?? 'all'
    const query = (filter.query ?? '').trim().toLowerCase()
    const sort = filter.sort ?? 'oldest'
    const filtered = items.filter((draft) => {
      if (type !== 'all' && draft.contributionType !== undefined && draft.contributionType !== type) return false
      if (kind !== 'all' && draft.submitterKind !== undefined && draft.submitterKind !== kind) return false
      if (status !== 'all' && draft.status !== status) return false
      if (query) {
        const haystack = `${draft.name ?? ''} ${draft.title ?? ''} ${draft.contributionId ?? ''} ${draft.moduleId} ${draft.draftId}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
    const byCreated = (draft: ForgeDraft): string => draft.createdAt ?? draft.draftId
    filtered.sort((a, b) =>
      sort === 'newest' ? byCreated(b).localeCompare(byCreated(a)) : byCreated(a).localeCompare(byCreated(b)),
    )
    return filtered
  }

  /** Decide a review. Approving REQUIRES a completed security /
   *  malicious-code review (`securityReview.status === 'passed'`): the
   *  security review is the first step of the review flow, and the module
   *  refuses to approve without it. The attestation is carried in the
   *  reason sent to the server until the server has a dedicated
   *  security-review endpoint (server follow-up). Rejecting requires a
   *  reason, as before. When the draft declares permissions, the
   *  attestation gains a permissions summary line so the decision
   *  records what was reviewed. */
  decideReview(
    draftId: string,
    decision: 'approve' | 'reject',
    reason?: string,
    securityReview?: SecurityReview,
    permissionsSummary?: {declared: number; reviewed: number; flagged: number} | undefined,
  ): Promise<ForgeDraft> {
    if (decision === 'reject' && !reason?.trim()) {
      return Promise.reject(
        new ApiError('VALIDATION_FAILED', 'A reason is required to reject a review.', 400),
      )
    }
    if (decision === 'approve' && securityReview?.status !== 'passed') {
      return Promise.reject(
        new ApiError(
          'VALIDATION_FAILED',
          'Approve requires a completed security / malicious-code review. Complete the security review first.',
          400,
        ),
      )
    }
    const attestation =
      decision === 'approve' && securityReview
        ? `Security review: passed${securityReview.notes ? ` — ${securityReview.notes}` : ''}.`
        : undefined
    const permissionsLine =
      decision === 'approve' && permissionsSummary
        ? `Permissions: ${permissionsSummary.declared} declared, ${permissionsSummary.reviewed} reviewed, ${permissionsSummary.flagged} flagged.`
        : undefined
    const composedReason = [attestation, permissionsLine, reason?.trim() || undefined]
      .filter(Boolean)
      .join(' ')
    return this.request<ForgeDraft>(
      'POST',
      `/v1/admin/forge/reviews/${encodeURIComponent(draftId)}/${decision}`,
      {body: {reason: composedReason || undefined}},
    )
  }

  // ---- publishers & namespaces (admin) ----

  listPublishers(query: ListQuery = {}): Promise<CursorPage<Publisher>> {
    return this.listPage<Publisher>('/v1/admin/developer/publishers', query)
  }

  verifyNamespace(namespace: string): Promise<Publisher> {
    return this.request<Publisher>(
      'POST',
      `/v1/admin/developer/namespaces/${encodeURIComponent(namespace)}/verify`,
      {body: {}},
    )
  }

  // ---- organisations, products, codes (admin; read + revoke) ----

  listOrganisations(query: ListQuery = {}): Promise<CursorPage<Organisation>> {
    return this.listPage<Organisation>('/v1/admin/developer/organisations', query)
  }

  listProducts(query: ListQuery = {}): Promise<CursorPage<DeveloperProduct>> {
    return this.listPage<DeveloperProduct>('/v1/admin/developer/products', query)
  }

  listCodes(query: ListQuery = {}): Promise<CursorPage<InstallCode>> {
    return this.listPage<InstallCode>('/v1/admin/developer/codes', query)
  }

  revokeCode(codeId: string): Promise<InstallCode> {
    return this.request<InstallCode>(
      'POST',
      `/v1/admin/developer/codes/${encodeURIComponent(codeId)}/revoke`,
      {body: {}},
    )
  }

  // ---- release jobs (publisher console; read-only) ----

  listReleaseJobs(moduleId: string): Promise<ReleaseJob[]> {
    return this.request<ReleaseJob[]>(
      'GET',
      `/v1/publisher/modules/${encodeURIComponent(moduleId)}/release-jobs`,
    )
  }

  getReleaseJob(jobId: string): Promise<ReleaseJob> {
    return this.request<ReleaseJob>('GET', `/v1/publisher/release-jobs/${encodeURIComponent(jobId)}`)
  }
}
