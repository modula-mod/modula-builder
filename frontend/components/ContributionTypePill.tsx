/**
 * ContributionTypePill — a draft's contribution type as a badge.
 *
 * A `Badge` whose text the host resolves from the row record's
 * `contributionType` field. Older server drafts carry no type; the
 * runtime screen rendered those as "Type not recorded" — the bounded
 * language cannot branch on a missing field, so an untyped draft
 * renders an empty badge and the host decides what to show.
 */
import {Badge, type BindingRef} from '@modula/product-ui'

export function ContributionTypePill({binding}: {binding: BindingRef}) {
  return <Badge binding={binding} valuePath="contributionType" />
}
