/**
 * StatusPill — a draft's Forge status as a labelled pill.
 */
import {Text} from '@modula/product-ui'
import type {ForgeDraftStatus} from '../../src/types.js'

const LABELS: Record<ForgeDraftStatus, string> = {
  draft: 'Draft',
  generated: 'Generated',
  validated: 'Validated',
  in_review: 'In review',
  approved: 'Approved',
  published: 'Published',
  rejected: 'Rejected',
}

export function StatusPill(props: {status: ForgeDraftStatus}) {
  return <Text variant="pill">{LABELS[props.status]}</Text>
}
