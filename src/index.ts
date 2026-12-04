/**
 * Builder — the Builder Programme as a first-party Modula module.
 *
 * Module entry. Mirrors the template (`templates/modula-module/src/index.ts`):
 * the module id, the title, and the host-facing facts. All behaviour lives
 * in `frontend/` (declarative UI) and `src/types.ts` (domain shapes); the
 * API client lives in `frontend/lib/api.ts` and talks to the Greenfield API
 * through the host-provided session — the module never holds credentials,
 * never holds a signing key, and never enrols anyone (see `boundary.ts`).
 */

export const MODULE_ID = 'digital.modula.builder'

export const MODULE_VERSION = '1.0.0'

export const MODULE_PUBLISHER_ID = 'modula'

export function getBuilderModuleTitle(): string {
  return 'Builder'
}

export type BuilderModuleProps = {
  /** Theme tokens provided by host — never hardcode brand colours. */
  colours: {
    accent: string
    text: string
    canvas: string
  }
  /** Namespaced storage key prefix from host. */
  storageNamespace: string
}
