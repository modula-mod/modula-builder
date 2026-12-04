/**
 * SubmitterBadge — who submitted a draft.
 *
 * Third-party drafts are badged prominently: they are the ones the
 * security review exists for, and a reviewer should see at a glance which
 * drafts in the queue are third-party. First-party drafts are badged
 * quietly. Unknown (older server drafts) shows nothing rather than
 * guessing.
 */
import {Text} from '@modula/product-ui'
import type {SubmitterKind} from '../../src/types.js'

export function SubmitterBadge(props: {kind: SubmitterKind | undefined}) {
  if (props.kind === 'thirdParty') return <Text variant="badge-warning">Third-party</Text>
  if (props.kind === 'firstParty') return <Text variant="badge">First-party</Text>
  return null
}
