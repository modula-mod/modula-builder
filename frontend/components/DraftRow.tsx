/**
 * DraftRow — one draft in a record list (review queue, submissions).
 *
 * A local compiled component: it receives the records binding (not a
 * draft object — compiled screens have no props and no data of their
 * own) and renders one `RecordRow` whose fields the host resolves from
 * the row's record through `valuePath`. The row shows the raw record
 * fields; the bounded language has no computed text (no `??`, no
 * template interpolation), so the title fallback chain the runtime
 * screen had (name ?? title ?? contributionId) is gone — the host
 * renders the `name` field.
 */
import {Badge, RecordRow, Text, type BindingRef} from '@modula/product-ui'
import {ContributionTypePill} from './ContributionTypePill'
import {StatusPill} from './StatusPill'
import {SubmitterBadge} from './SubmitterBadge'

export function DraftRow({binding}: {binding: BindingRef}) {
  return (
    <RecordRow binding={binding}>
      <Text variant="title" binding={binding} valuePath="name" />
      <Text variant="subtitle" binding={binding} valuePath="contributionId" />
      <Text variant="subtitle" binding={binding} valuePath="version" />
      <ContributionTypePill binding={binding} />
      <StatusPill binding={binding} />
      <SubmitterBadge binding={binding} />
    </RecordRow>
  )
}
