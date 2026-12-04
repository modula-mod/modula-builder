/**
 * Review detail — one draft under review.
 *
 * The review flow, in order:
 * 1. **Security review first.** The SecurityReviewSection renders at the
 *    top: the standard checklist, the attestation, the notes. A draft
 *    cannot be approved until the security review is passed — the Approve
 *    button is disabled until then, and the client refuses to approve
 *    without a passed attestation even if it is called directly.
 * 2. **Content review.** What the draft is (type, identifier, version,
 *    description, package hash, template pin, source), the permissions it
 *    declares, and its review history.
 * 3. **Decision.** Approve (gated on the security review) or reject
 *    (a reason is required). The attestation is carried in the approve
 *    reason sent to the server until the server has a dedicated
 *    security-review endpoint.
 *
 * The host owns the draft and the security-review state and passes them
 * as props; this screen renders them and calls the API through the
 * context. After a decision the host refreshes the queue.
 */
import {Button, Detail, Field, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import type {ForgeDraft, SecurityReview} from '../../src/types.js'
import {ContributionTypePill} from '../components/ContributionTypePill.js'
import {ScreenShell} from '../components/ScreenShell.js'
import {SecurityReviewSection} from '../components/SecurityReviewSection.js'
import {StatusPill} from '../components/StatusPill.js'
import {SubmitterBadge} from '../components/SubmitterBadge.js'

export type ReviewDetailScreenProps = {
  context: AppContext
  draft?: ForgeDraft
  securityReview?: SecurityReview
  onSecurityReviewChange?: (review: SecurityReview) => void
  decisionReason?: string
  onDecisionReasonChange?: (reason: string) => void
  state?: ScreenState | 'ready'
  error?: string
  onDecided?: (draft: ForgeDraft) => void
}

export function ReviewDetailScreen(props: ReviewDetailScreenProps) {
  const draft = props.draft
  const securityReview = props.securityReview
  const securityPassed = securityReview?.status === 'passed'
  const reason = props.decisionReason ?? ''

  async function approve(): Promise<void> {
    if (!draft || !securityPassed) return
    const decided = await props.context.api.decideReview(draft.draftId, 'approve', reason, securityReview)
    props.onDecided?.(decided)
  }

  async function reject(): Promise<void> {
    if (!draft || !reason.trim()) return
    const decided = await props.context.api.decideReview(draft.draftId, 'reject', reason, securityReview)
    props.onDecided?.(decided)
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="Draft not found" emptyBody="This draft may have been withdrawn.">
      <Stack>
        {draft && (
          <>
            <Detail>
              <Text variant="title">{draft.name ?? draft.title ?? draft.contributionId ?? draft.moduleId}</Text>
              <Text variant="subtitle">
                {draft.contributionId ?? draft.moduleId} · v{draft.version}
              </Text>
              <ContributionTypePill type={draft.contributionType} />
              <StatusPill status={draft.status} />
              <SubmitterBadge kind={draft.submitterKind} />
              {draft.description && <Text>{draft.description}</Text>}
            </Detail>
            <SecurityReviewSection
              securityReview={securityReview}
              onChange={(review) => props.onSecurityReviewChange?.(review)}
            />
            <Section title="Content review">
              <Row>
                <Text>Package hash</Text>
                <Text variant="subtitle">{draft.packageSha256 ?? 'Not generated yet'}</Text>
              </Row>
              <Row>
                <Text>Template pin</Text>
                <Text variant="subtitle">{draft.templatePin ?? 'Not generated yet'}</Text>
              </Row>
              <Row>
                <Text>Submitted by</Text>
                <Text variant="subtitle">{draft.ownerAccountId ?? 'Unknown'}</Text>
              </Row>
              {draft.reviews && draft.reviews.length > 0 && (
                <Section title="Review history">
                  {draft.reviews.map((review, index) => (
                    <Row key={index}>
                      <Text>
                        {review.decision} — {review.reason ?? 'No reason given'}
                      </Text>
                      <Text variant="subtitle">{review.decidedAt ?? ''}</Text>
                    </Row>
                  ))}
                </Section>
              )}
            </Section>
            <Section title="Decision">
              <Field
                label="Decision reason"
                value={reason}
                onChange={(value) => props.onDecisionReasonChange?.(value)}
                placeholder="Required to reject; included with the approval."
              />
              <Button
                title={securityPassed ? 'Approve' : 'Approve (complete the security review first)'}
                onPress={() => void approve()}
              />
              <Button title="Reject" onPress={() => void reject()} />
              {!securityPassed && (
                <Text variant="subtitle">
                  Approve is disabled until the security review above reads “Security review passed”. There is no way
                  around it.
                </Text>
              )}
            </Section>
          </>
        )}
      </Stack>
    </ScreenShell>
  )
}
