/**
 * DraftRow — one draft in a list (review queue, submissions).
 *
 * Title, contribution type, status, submitter badge, version. Tapping
 * the row opens the draft's detail screen. The row never shows a field
 * the server did not return; a missing type renders as "Type not
 * recorded" (see ContributionTypePill).
 */
import {Row, Text} from '@modula/product-ui'
import type {ForgeDraft} from '../../src/types.js'
import {ContributionTypePill} from './ContributionTypePill.js'
import {StatusPill} from './StatusPill.js'
import {SubmitterBadge} from './SubmitterBadge.js'

export function DraftRow(props: {draft: ForgeDraft; onPress?: () => void}) {
  const draft = props.draft
  return (
    <Row onPress={props.onPress}>
      <Text variant="title">{draft.name ?? draft.title ?? draft.contributionId ?? draft.moduleId}</Text>
      <Text variant="subtitle">
        {draft.contributionId ?? draft.moduleId} · v{draft.version}
      </Text>
      <ContributionTypePill type={draft.contributionType} />
      <StatusPill status={draft.status} />
      <SubmitterBadge kind={draft.submitterKind} />
    </Row>
  )
}
