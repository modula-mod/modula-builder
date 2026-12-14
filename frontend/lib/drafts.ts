/**
 * The local record of the Forge drafts this module created.
 *
 * There is no GET /v1/forge/drafts list endpoint yet, so the module keeps
 * its own record: the draft IDs (settings.myDraftIds) plus, per draft, the
 * contribution type and id (settings.myDraftMeta). The type is recorded
 * locally because the server does not accept `contributionType` on draft
 * create yet — once it does, the local record becomes a cache of what the
 * server returns, and `resolveAll` prefers the server's value.
 *
 * The store is pure: it takes the current settings and returns new
 * settings. The host persists settings; the store never writes them
 * itself. That keeps it testable without a host.
 */
import type {BuilderApi} from './api.js'
import type {
  BuilderSettings,
  ContributionType,
  DraftPermission,
  ForgeDraft,
  SubmitterKind,
} from '../../src/types.js'
import {DEFAULT_BUILDER_SETTINGS} from '../../src/types.js'

export type DraftRecord = {
  draftId: string
  contributionType: ContributionType
  contributionId: string
  submitterKind?: SubmitterKind
  createdAt?: string
  /** The permissions the draft declares, as sent in the create body. */
  permissions?: DraftPermission[]
  /** Fork attribution, when this draft was forked from another contribution. */
  forkedFrom?: {contributionType: ContributionType; contributionId: string; name?: string}
}

function emptySettings(): BuilderSettings {
  return {
    ...DEFAULT_BUILDER_SETTINGS,
    myDraftIds: [],
    myDraftMeta: {},
  }
}

export class DraftStore {
  private readonly api: BuilderApi
  private settings: BuilderSettings

  constructor(api: BuilderApi, settings: BuilderSettings) {
    this.api = api
    this.settings = settings
  }

  get currentSettings(): BuilderSettings {
    return this.settings
  }

  /** Record a draft this module created. Newest first. */
  add(record: DraftRecord): BuilderSettings {
    const meta = {...this.settings.myDraftMeta}
    meta[record.draftId] = {
      contributionType: record.contributionType,
      contributionId: record.contributionId,
      submitterKind: record.submitterKind,
      permissions: record.permissions,
      forkedFrom: record.forkedFrom,
    }
    this.settings = {
      ...this.settings,
      myDraftIds: [record.draftId, ...this.settings.myDraftIds.filter((id) => id !== record.draftId)],
      myDraftMeta: meta,
    }
    return this.settings
  }

  /** Forget a draft (it stays on the server; only the local record goes). */
  remove(draftId: string): BuilderSettings {
    const meta = {...this.settings.myDraftMeta}
    delete meta[draftId]
    this.settings = {
      ...this.settings,
      myDraftIds: this.settings.myDraftIds.filter((id) => id !== draftId),
      myDraftMeta: meta,
    }
    return this.settings
  }

  /** Resolve one draft, merging the locally recorded type over the
   *  server's row (the server's value wins once it returns one). */
  async resolveOne(draftId: string): Promise<ForgeDraft> {
    const draft = await this.api.getDraft(draftId)
    return this.mergeLocal(draft)
  }

  /** Resolve every recorded draft. A draft that fails to resolve (deleted
   *  server-side, or a transient error) is skipped and reported in
   *  `failed`, never fatal — one bad row must not hide the rest. */
  async resolveAll(): Promise<{drafts: ForgeDraft[]; failed: string[]}> {
    // Bounded concurrency: resolving N drafts one request at a time made
    // the submissions screen wait N round trips. Order (newest first) and
    // the failed list are preserved exactly; at most 4 requests in flight
    // so a long draft list never hammers the API.
    const ids = this.settings.myDraftIds
    const results = new Array<ForgeDraft | undefined>(ids.length)
    const failedAt = new Array<boolean>(ids.length).fill(false)
    let next = 0
    const worker = async () => {
      while (next < ids.length) {
        const index = next++
        try { results[index] = await this.resolveOne(ids[index]!) } catch { failedAt[index] = true }
      }
    }
    await Promise.all(Array.from({length: Math.min(4, ids.length)}, worker))
    return {
      drafts: results.filter((draft): draft is ForgeDraft => draft !== undefined),
      failed: ids.filter((_, index) => failedAt[index]),
    }
  }

  filterByType(drafts: ForgeDraft[], type: ContributionType | 'all'): ForgeDraft[] {
    if (type === 'all') return drafts
    return drafts.filter((draft) => draft.contributionType === type)
  }

  private mergeLocal(draft: ForgeDraft): ForgeDraft {
    const local = this.settings.myDraftMeta[draft.draftId]
    return {
      ...draft,
      contributionType: draft.contributionType ?? local?.contributionType,
      contributionId: draft.contributionId ?? local?.contributionId ?? draft.moduleId,
      submitterKind: draft.submitterKind ?? local?.submitterKind,
      permissions: draft.permissions ?? local?.permissions,
      forkedFrom: draft.forkedFrom ?? local?.forkedFrom,
    }
  }
}

export {emptySettings}
