/**
 * SubmitterBadge — who submitted a draft.
 *
 * A `Badge` whose text the host resolves from the row record's
 * `submitterKind` field. Third-party drafts are the ones the security
 * review exists for; the host renders the badge from the raw value.
 * Unknown (older server drafts) renders an empty badge — the bounded
 * language cannot branch on a missing field.
 */
import {Badge, type BindingRef} from '@modula/product-ui'

export function SubmitterBadge({binding}: {binding: BindingRef}) {
  return <Badge binding={binding} valuePath="submitterKind" />
}
