/**
 * The app context every screen receives.
 *
 * The host injects the API origin and a bearer-token provider; the module
 * builds its typed client and its draft store from them. The context is
 * created once (in `frontend/index.tsx`) and passed down — screens never
 * construct their own client and never touch credentials.
 */
import {BuilderApi, type Host} from '../lib/api.js'
import {DraftStore} from '../lib/drafts.js'
import type {BuilderSettings} from '../../src/types.js'

export type AppContext = {
  api: BuilderApi
  settings: BuilderSettings
  drafts: DraftStore
  host: Host
}

export function createAppContext(host: Host, settings: BuilderSettings): AppContext {
  const api = new BuilderApi(host)
  const drafts = new DraftStore(api, settings)
  return {api, settings, drafts, host}
}
