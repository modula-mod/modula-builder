/**
 * Builder module frontend entrypoint.
 *
 * The host loads this module, calls `createBuilderFrontend` with the
 * host-injected session (API origin + bearer token provider) and the
 * installation settings, and renders the returned declarative frontend.
 * The module never constructs its own session and never holds credentials.
 *
 * Registration-only entrypoint: this file only wires the app together.
 * All screens live in `frontend/screens/`, all behaviour in
 * `frontend/lib/`, all data registries in `frontend/app/`.
 */
import {builderFrontend, type FrontendDefinition} from './app/BuilderApp.js'
import {createAppContext, type AppContext} from './app/context.js'
import type {Host} from './lib/api.js'
import type {BuilderSettings} from '../src/types.js'

export type BuilderFrontendOptions = {
  host: Host
  settings: BuilderSettings
}

export type BuilderFrontend = {
  frontend: FrontendDefinition
  context: AppContext
}

export function createBuilderFrontend(options: BuilderFrontendOptions): BuilderFrontend {
  const context = createAppContext(options.host, options.settings)
  return {frontend: builderFrontend, context}
}

export {builderFrontend}
