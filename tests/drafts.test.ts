/**
 * DraftStore tests — the local record of the drafts this module created.
 * The API is stubbed; the store is pure (settings in, settings out).
 */
import {describe, expect, it} from 'vitest'
import {BuilderApi, type Host} from '../frontend/lib/api.js'
import {DraftStore, emptySettings} from '../frontend/lib/drafts.js'
import type {ForgeDraft} from '../src/types.js'

function apiWithDrafts(drafts: Record<string, ForgeDraft>): BuilderApi {
  const fetchImpl = (async (url: string) => {
    const draftId = decodeURIComponent(url.split('/v1/forge/drafts/')[1] ?? '')
    const draft = drafts[draftId]
    if (!draft) return {status: 404, json: async () => ({ok: false, error: {code: 'NOT_FOUND', message: 'No such draft.'}})} as Response
    return {status: 200, json: async () => ({ok: true, data: draft})} as Response
  }) as typeof fetch
  const host: Host = {apiOrigin: 'https://api.example.test', getAccessToken: async () => 'test-token', fetchImpl}
  return new BuilderApi(host)
}

const GAME: ForgeDraft = {
  draftId: '11111111-1111-4111-8111-111111111111',
  moduleId: 'digital.modula.games.moliboo-hop',
  version: '1.0.0',
  name: 'Moliboo Hop',
  status: 'in_review',
}

const MODULE: ForgeDraft = {
  draftId: '22222222-2222-4222-8222-222222222222',
  moduleId: 'digital.modula.vault-notes',
  version: '2.1.0',
  name: 'Vault Notes',
  status: 'draft',
}

describe('DraftStore', () => {
  it('records a draft newest-first with its type', () => {
    const store = new DraftStore(apiWithDrafts({}), emptySettings())
    const settings = store.add({
      draftId: GAME.draftId,
      contributionType: 'game',
      contributionId: 'digital.modula.games.moliboo-hop',
      submitterKind: 'firstParty',
    })
    expect(settings.myDraftIds).toEqual([GAME.draftId])
    expect(settings.myDraftMeta[GAME.draftId]).toMatchObject({
      contributionType: 'game',
      contributionId: 'digital.modula.games.moliboo-hop',
    })
    const again = store.add({
      draftId: MODULE.draftId,
      contributionType: 'module',
      contributionId: 'digital.modula.vault-notes',
    })
    expect(again.myDraftIds).toEqual([MODULE.draftId, GAME.draftId])
  })

  it('forgets a draft (server row untouched)', () => {
    const store = new DraftStore(apiWithDrafts({}), emptySettings())
    store.add({draftId: GAME.draftId, contributionType: 'game', contributionId: 'digital.modula.games.moliboo-hop'})
    const settings = store.remove(GAME.draftId)
    expect(settings.myDraftIds).toEqual([])
    expect(settings.myDraftMeta[GAME.draftId]).toBeUndefined()
  })

  it('resolves drafts and merges the locally recorded type', async () => {
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: GAME, [MODULE.draftId]: MODULE}), emptySettings())
    store.add({draftId: GAME.draftId, contributionType: 'game', contributionId: 'digital.modula.games.moliboo-hop'})
    store.add({draftId: MODULE.draftId, contributionType: 'module', contributionId: 'digital.modula.vault-notes'})
    const {drafts, failed} = await store.resolveAll()
    expect(failed).toEqual([])
    expect(drafts).toHaveLength(2)
    const game = drafts.find((draft) => draft.draftId === GAME.draftId)
    expect(game?.contributionType).toBe('game')
    expect(game?.contributionId).toBe('digital.modula.games.moliboo-hop')
  })

  it('prefers the server type once the server returns one', async () => {
    const serverDraft: ForgeDraft = {...GAME, contributionType: 'game', contributionId: 'digital.modula.games.moliboo-hop'}
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: serverDraft}), emptySettings())
    store.add({draftId: GAME.draftId, contributionType: 'other', contributionId: 'digital.modula.games.moliboo-hop'})
    const resolved = await store.resolveOne(GAME.draftId)
    expect(resolved.contributionType).toBe('game')
  })

  it('reports unresolvable drafts instead of failing', async () => {
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: GAME}), emptySettings())
    store.add({draftId: GAME.draftId, contributionType: 'game', contributionId: 'digital.modula.games.moliboo-hop'})
    store.add({draftId: MODULE.draftId, contributionType: 'module', contributionId: 'digital.modula.vault-notes'})
    const {drafts, failed} = await store.resolveAll()
    expect(drafts).toHaveLength(1)
    expect(failed).toEqual([MODULE.draftId])
  })

  it('filters by contribution type', async () => {
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: GAME, [MODULE.draftId]: MODULE}), emptySettings())
    store.add({draftId: GAME.draftId, contributionType: 'game', contributionId: 'digital.modula.games.moliboo-hop'})
    store.add({draftId: MODULE.draftId, contributionType: 'module', contributionId: 'digital.modula.vault-notes'})
    const {drafts} = await store.resolveAll()
    expect(store.filterByType(drafts, 'game')).toHaveLength(1)
    expect(store.filterByType(drafts, 'all')).toHaveLength(2)
    expect(store.filterByType(drafts, 'plugin')).toHaveLength(0)
  })

  it('records declared permissions and fork attribution, and merges them on resolve', async () => {
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: GAME}), emptySettings())
    store.add({
      draftId: GAME.draftId,
      contributionType: 'game',
      contributionId: 'digital.modula.games.moliboo-hop',
      permissions: [{permission: 'routes:register', reason: 'Register the game routes.'}],
      forkedFrom: {contributionType: 'game', contributionId: 'digital.modula.games.orbit-arena', name: 'Orbit Arena'},
    })
    const meta = store.currentSettings.myDraftMeta[GAME.draftId]
    expect(meta?.permissions).toEqual([{permission: 'routes:register', reason: 'Register the game routes.'}])
    expect(meta?.forkedFrom).toEqual({
      contributionType: 'game',
      contributionId: 'digital.modula.games.orbit-arena',
      name: 'Orbit Arena',
    })
    const resolved = await store.resolveOne(GAME.draftId)
    expect(resolved.permissions).toEqual([{permission: 'routes:register', reason: 'Register the game routes.'}])
    expect(resolved.forkedFrom?.contributionId).toBe('digital.modula.games.orbit-arena')
  })

  it('prefers the server permissions once the server returns them', async () => {
    const serverDraft: ForgeDraft = {
      ...GAME,
      permissions: [{permission: 'storage:read', reason: 'Read saved games.'}],
    }
    const store = new DraftStore(apiWithDrafts({[GAME.draftId]: serverDraft}), emptySettings())
    store.add({
      draftId: GAME.draftId,
      contributionType: 'game',
      contributionId: 'digital.modula.games.moliboo-hop',
      permissions: [{permission: 'routes:register', reason: 'Register the game routes.'}],
    })
    const resolved = await store.resolveOne(GAME.draftId)
    expect(resolved.permissions).toEqual([{permission: 'storage:read', reason: 'Read saved games.'}])
  })
})

describe('DraftStore.resolveAll concurrency', () => {
  it('preserves order, reports failures in place, and bounds in-flight requests', async () => {
    let inFlight = 0, peak = 0
    const ids = Array.from({length: 10}, (_, i) => `draft-${i}`)
    const fetchImpl = (async (url: string) => {
      inFlight++; peak = Math.max(peak, inFlight)
      await new Promise(resolve => setTimeout(resolve, 5))
      inFlight--
      const id = decodeURIComponent(url.split('/v1/forge/drafts/')[1] ?? '')
      if (id === 'draft-3') return {status: 404, json: async () => ({ok: false, error: {code: 'NOT_FOUND', message: 'gone'}})} as Response
      return {status: 200, json: async () => ({ok: true, data: {draftId: id, moduleId: 'digital.modula.x', version: '1.0.0', name: id, status: 'draft'}})} as Response
    }) as typeof fetch
    const api = new BuilderApi({apiOrigin: 'https://api.example.test', getAccessToken: async () => 't', fetchImpl})
    const store = new DraftStore(api, {...emptySettings(), myDraftIds: ids})
    const {drafts, failed} = await store.resolveAll()
    expect(drafts.map(d => d.draftId)).toEqual(ids.filter(id => id !== 'draft-3'))
    expect(failed).toEqual(['draft-3'])
    expect(peak).toBeGreaterThan(1); expect(peak).toBeLessThanOrEqual(4)
  })
})
