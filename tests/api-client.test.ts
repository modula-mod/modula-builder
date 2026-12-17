/**
 * API client tests — envelope handling, error mapping, the contribution
 * type mapping, the review-queue filter, and the security gate on approve.
 * The fetch implementation is stubbed; no network is touched.
 */
import {describe, expect, it} from 'vitest'
import {ApiError, BuilderApi, type Host} from '../frontend/lib/api.js'
import type {ForgeDraft, SecurityReview} from '../src/types.js'

type StubCall = {url: string; method: string; body: Record<string, unknown>; headers: Record<string, string>}

function stubHost(handler: (call: StubCall) => {status: number; body: unknown}): {host: Host; calls: StubCall[]} {
  const calls: StubCall[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const call: StubCall = {
      url,
      method: init.method ?? 'GET',
      body: init.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {},
      headers: (init.headers ?? {}) as Record<string, string>,
    }
    calls.push(call)
    const {status, body} = handler(call)
    return {status, json: async () => body} as Response
  }) as typeof fetch
  return {
    host: {apiOrigin: 'https://api.example.test', getAccessToken: async () => 'test-token', fetchImpl},
    calls,
  }
}

function ok<T>(data: T) {
  return {status: 200, body: {ok: true, data, meta: {requestId: 'req-test'}}}
}

function fail(code: string, message: string, status = 400, details?: Record<string, unknown>) {
  return {status, body: {ok: false, error: {code, message}, details}}
}

const DRAFT: ForgeDraft = {
  draftId: '11111111-1111-4111-8111-111111111111',
  moduleId: 'digital.modula.games.moliboo-hop',
  version: '1.0.0',
  name: 'Moliboo Hop',
  status: 'in_review',
  contributionType: 'game',
  contributionId: 'digital.modula.games.moliboo-hop',
  submitterKind: 'firstParty',
}

const PASSED_SECURITY: SecurityReview = {
  status: 'passed',
  checks: [{id: 'static-scan', label: 'Static scan clean', result: 'pass'}],
  notes: 'Read the diff; no remote code.',
}

describe('BuilderApi', () => {
  it('unwraps the success envelope and sends the bearer token', async () => {
    const {host, calls} = stubHost(() => ok({programme: {state: 'ACTIVE'}}))
    const api = new BuilderApi(host)
    const board = await api.getBoard()
    expect(board.programme?.state).toBe('ACTIVE')
    expect(calls).toHaveLength(1)
    expect(calls[0]!.url).toBe('https://api.example.test/v1/developer/board')
    expect(calls[0]!.headers.Authorization).toBe('Bearer test-token')
  })

  it('maps envelope errors to ApiError with the Forge code', async () => {
    const {host} = stubHost(() =>
      fail('VALIDATION_FAILED', 'The draft is not approved.', 409, {forgeCode: 'FORGE_NOT_APPROVED'}),
    )
    const api = new BuilderApi(host)
    await expect(api.submitDraft(DRAFT.draftId)).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
      forgeCode: 'FORGE_NOT_APPROVED',
    })
  })

  it('maps 403 to FORBIDDEN with adminOnly true, and 404 to NOT_FOUND with notDeployed true', async () => {
    const forbidden = stubHost(() => fail('FORBIDDEN', 'Admin only.', 403))
    await expect(new BuilderApi(forbidden.host).listEnrolments()).rejects.toMatchObject({code: 'FORBIDDEN'})
    try {
      await new BuilderApi(forbidden.host).listEnrolments()
    } catch (error) {
      expect((error as ApiError).adminOnly).toBe(true)
    }
    const missing = stubHost(() => fail('NOT_FOUND', 'No such route.', 404))
    await expect(new BuilderApi(missing.host).listCodes()).rejects.toMatchObject({code: 'NOT_FOUND'})
    try {
      await new BuilderApi(missing.host).listCodes()
    } catch (error) {
      expect((error as ApiError).notDeployed).toBe(true)
    }
  })

  it('sends a provably generatable basic module, trimmed, with no empty forbidden keys', async () => {
    const {host, calls} = stubHost(() => ok(DRAFT))
    const api = new BuilderApi(host)
    await api.createDraft({
      contributionType: 'module',
      contributionId: 'digital.modula.example',
      version: '1.0.0',
      name: 'Example',
      description: 'An example.',
      permissions: [],
      template: '  basic  ',
      blocks: [{kind: 'heading', label: 'Heading', props: {text: 'Hello'}}],
      functions: [],
    })
    expect(calls).toHaveLength(1)
    expect(calls[0]!.body).toMatchObject({moduleId: 'digital.modula.example', contributionType: 'module', template: 'basic'})
    expect(calls[0]!.body).not.toHaveProperty('contributionId')
    expect(calls[0]!.body).not.toHaveProperty('collections')
    expect(calls[0]!.body).not.toHaveProperty('functions')
    expect(calls[0]!.body).not.toHaveProperty('surface')
    expect(calls[0]!.headers['Idempotency-Key']).toBeTruthy()
  })

  it('sends a scratchpad panel with the one confirmed surface', async () => {
    const {host, calls} = stubHost(() => ok(DRAFT))
    const api = new BuilderApi(host)
    await api.createDraft({
      contributionType: 'panel', contributionId: 'digital.modula.panel', version: '1.0.0',
      name: 'Panel', description: 'A panel.', permissions: [], template: 'scratchpad', surface: 'composer.media-panel',
    })
    expect(calls[0]!.body).toMatchObject({contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel'})
    expect(calls[0]!.body).not.toHaveProperty('blocks')
  })

  it('refuses every draft Forge would refuse or Builder cannot express, before any request', () => {
    const {host, calls} = stubHost(() => ok(DRAFT))
    const api = new BuilderApi(host)
    const base = {contributionId: 'digital.modula.example', version: '1.0.0', name: 'X', description: 'X.', permissions: [] as {permission: string; reason: string}[]}
    const perm = [{permission: 'records.read', reason: 'Read the records.'}]
    expect(() => api.createDraft({...base, contributionType: 'game'})).toThrow(/arcade, puzzle/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'forge-module-1.0'})).toThrow(/is not a module template/)
    // Ungeneratable: no typed specification is collected for these.
    expect(() => api.createDraft({...base, contributionType: 'game', template: 'arcade'})).toThrow(/game specification/)
    expect(() => api.createDraft({...base, contributionType: 'plugin', template: 'auto-tag'})).toThrow(/target module/)
    expect(() => api.createDraft({...base, contributionType: 'extension', template: 'notes'})).toThrow(/match patterns/)
    expect(() => api.createDraft({...base, contributionType: 'tool', template: 'formatter'})).toThrow(/host module/)
    expect(() => api.createDraft({...base, contributionType: 'panel', template: 'utility', surface: 'composer.media-panel'})).toThrow(/does not collect/)
    expect(() => api.createDraft({...base, contributionType: 'panel', template: 'scratchpad'})).toThrow(/composer\.media-panel/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'document', collections: [{id: 'notes', title: 'Notes'}]})).toThrow(/body field/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'dashboard', collections: [{id: 'notes', title: 'Notes'}]})).toThrow(/dashboard cards/)
    // Allowlist by key presence, not length.
    expect(() => api.createDraft({...base, contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel', collections: []})).toThrow(/belong to a module/)
    expect(() => api.createDraft({...base, contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel', functions: []})).toThrow(/belong to a module/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'records', blocks: []})).toThrow(/basic template/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', collections: []})).toThrow(/no collections/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', collections: [{id: 'a', title: 'A'}]})).toThrow(/no collections/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'intelligence'})).toThrow(/server function/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'intelligence', functions: [{id: 'score', title: 'Score', executionMode: 'host', mutating: false}]})).toThrow(/server function/)
    expect(() => api.createDraft({...base, contributionType: 'panel', template: 'scratchpad', surface: 'composer.media-panel', permissions: perm})).toThrow(/no permissions/)
    expect(() => api.createDraft({...base, contributionType: 'game', template: 'arcade', permissions: perm})).toThrow(/no permissions/)
    expect(() => api.createDraft({...base, contributionType: 'extension', template: 'notes', permissions: perm})).toThrow(/MV3 strings/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', surface: 'composer.media-panel'})).toThrow(/belongs to a panel/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', blocks: [{kind: 'form', label: 'Form', props: {}}]})).toThrow(/cannot generate form/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', blocks: [{kind: 'heading', label: 'x'.repeat(121), props: {}}]})).toThrow(/1 to 120/)
    expect(() => api.createDraft({...base, contributionType: 'module', template: 'basic', sourceRepository: 'https://github.com/modula-mod/x'})).toThrow(/not a URL/)
    expect(calls).toHaveLength(0)
  })

  it('filters the review queue by contribution type and submitter kind, client-side', async () => {
    const queue: ForgeDraft[] = [
      DRAFT,
      {...DRAFT, draftId: '22222222-2222-4222-8222-222222222222', moduleId: 'digital.modula.vault-notes', contributionType: 'module', contributionId: 'digital.modula.vault-notes'},
      {...DRAFT, draftId: '33333333-3333-4333-8333-333333333333', moduleId: 'digital.modula.games.orbit-arena', contributionType: 'game', contributionId: 'digital.modula.games.orbit-arena', submitterKind: 'thirdParty'},
    ]
    const {host} = stubHost(() => ok({items: queue}))
    const api = new BuilderApi(host)
    expect((await api.listReviewQueue()).length).toBe(3)
    expect((await api.listReviewQueue({contributionType: 'game'})).length).toBe(2)
    expect((await api.listReviewQueue({contributionType: 'module'})).length).toBe(1)
    expect((await api.listReviewQueue({submitterKind: 'thirdParty'})).length).toBe(1)
    expect((await api.listReviewQueue({contributionType: 'game', submitterKind: 'thirdParty'})).length).toBe(1)
  })

  it('refuses to approve without a passed security review', async () => {
    const {host, calls} = stubHost(() => ok(DRAFT))
    const api = new BuilderApi(host)
    await expect(api.decideReview(DRAFT.draftId, 'approve', 'Looks good.')).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
    })
    await expect(
      api.decideReview(DRAFT.draftId, 'approve', 'Looks good.', {status: 'pending', checks: []}),
    ).rejects.toMatchObject({code: 'VALIDATION_FAILED'})
    await expect(
      api.decideReview(DRAFT.draftId, 'approve', 'Looks good.', {status: 'failed', checks: []}),
    ).rejects.toMatchObject({code: 'VALIDATION_FAILED'})
    expect(calls).toHaveLength(0)
  })

  it('approves with a passed security review and carries the attestation in the reason', async () => {
    const {host, calls} = stubHost(() => ok({...DRAFT, status: 'approved'}))
    const api = new BuilderApi(host)
    const decided = await api.decideReview(DRAFT.draftId, 'approve', 'Ship it.', PASSED_SECURITY)
    expect(decided.status).toBe('approved')
    expect(calls).toHaveLength(1)
    expect(calls[0]!.url).toContain(`/v1/admin/forge/reviews/${DRAFT.draftId}/approve`)
    expect(String(calls[0]!.body.reason ?? '')).toContain('Security review: passed')
    expect(String(calls[0]!.body.reason ?? '')).toContain('Read the diff; no remote code.')
    expect(String(calls[0]!.body.reason ?? '')).toContain('Ship it.')
  })

  it('refuses to reject without a reason', async () => {
    const {host, calls} = stubHost(() => ok(DRAFT))
    const api = new BuilderApi(host)
    await expect(api.decideReview(DRAFT.draftId, 'reject')).rejects.toMatchObject({code: 'VALIDATION_FAILED'})
    await expect(api.decideReview(DRAFT.draftId, 'reject', '  ')).rejects.toMatchObject({code: 'VALIDATION_FAILED'})
    expect(calls).toHaveLength(0)
    const decided = await api.decideReview(DRAFT.draftId, 'reject', 'Malicious code: eval in the bundle.')
    expect(decided.status).toBe('in_review')
    expect(calls).toHaveLength(1)
  })

  it('filters the review queue by status, search query and sort, client-side', async () => {
    const queue: ForgeDraft[] = [
      {...DRAFT, createdAt: '2026-12-01T10:00:00Z'},
      {...DRAFT, draftId: '22222222-2222-4222-8222-222222222222', moduleId: 'digital.modula.vault-notes', name: 'Vault Notes', contributionType: 'module', contributionId: 'digital.modula.vault-notes', status: 'draft', createdAt: '2026-12-02T10:00:00Z'},
      {...DRAFT, draftId: '33333333-3333-4333-8333-333333333333', moduleId: 'digital.modula.games.orbit-arena', name: 'Orbit Arena', contributionType: 'game', contributionId: 'digital.modula.games.orbit-arena', submitterKind: 'thirdParty', status: 'approved', createdAt: '2026-12-03T10:00:00Z'},
    ]
    const {host} = stubHost(() => ok({items: queue}))
    const api = new BuilderApi(host)
    expect((await api.listReviewQueue({status: 'draft'})).length).toBe(1)
    expect((await api.listReviewQueue({status: 'approved'})).length).toBe(1)
    expect((await api.listReviewQueue({query: 'orbit'})).length).toBe(1)
    expect((await api.listReviewQueue({query: 'VAULT'})).length).toBe(1)
    expect((await api.listReviewQueue({query: 'no-such-draft'})).length).toBe(0)
    const newest = await api.listReviewQueue({sort: 'newest'})
    expect(newest.map((draft) => draft.draftId)).toEqual([
      '33333333-3333-4333-8333-333333333333',
      '22222222-2222-4222-8222-222222222222',
      '11111111-1111-4111-8111-111111111111',
    ])
    const oldest = await api.listReviewQueue({sort: 'oldest'})
    expect(oldest[0]!.draftId).toBe('11111111-1111-4111-8111-111111111111')
  })

  it('carries the permissions summary in the approve attestation', async () => {
    const {host, calls} = stubHost(() => ok({...DRAFT, status: 'approved'}))
    const api = new BuilderApi(host)
    await api.decideReview(DRAFT.draftId, 'approve', 'Ship it.', PASSED_SECURITY, {
      declared: 3,
      reviewed: 3,
      flagged: 0,
    })
    expect(String(calls[0]!.body.reason ?? '')).toContain('Permissions: 3 declared, 3 reviewed, 0 flagged.')
    const flagged = stubHost(() => ok({...DRAFT, status: 'approved'}))
    const flaggedApi = new BuilderApi(flagged.host)
    await flaggedApi.decideReview(DRAFT.draftId, 'approve', 'Ship it.', PASSED_SECURITY, {
      declared: 2,
      reviewed: 2,
      flagged: 1,
    })
    expect(String(flagged.calls[0]!.body.reason ?? '')).toContain('Permissions: 2 declared, 2 reviewed, 1 flagged.')
  })

  it('follows cursor pagination in listAll', async () => {
    const {host} = stubHost((call) => {
      if (call.url.includes('cursor=page-2')) return ok({items: [{codeId: 'c2'}], nextCursor: null, hasMore: false})
      return ok({items: [{codeId: 'c1'}], nextCursor: 'page-2', hasMore: true})
    })
    const api = new BuilderApi(host)
    const codes = await api.listAll<{codeId: string}>('/v1/admin/developer/codes', {})
    expect(codes.map((code) => code.codeId)).toEqual(['c1', 'c2'])
  })
})
