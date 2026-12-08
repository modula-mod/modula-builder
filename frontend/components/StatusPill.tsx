/**
 * StatusPill — a draft's Forge status as a badge.
 *
 * The bounded language has no `variant="pill"` on `Text` (only
 * title / subtitle / body / caption), so the pill is a `Badge` whose
 * text the host resolves from the row record's `status` field. The
 * label mapping the runtime screen had (in_review → "In review") is
 * gone with it — the host renders the raw status value.
 */
import {Badge, type BindingRef} from '@modula/product-ui'

export function StatusPill({binding}: {binding: BindingRef}) {
  return <Badge binding={binding} valuePath="status" />
}
