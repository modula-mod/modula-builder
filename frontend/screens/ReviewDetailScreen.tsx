/**
 * Review detail — one draft under review.
 *
 * The review flow, in order:
 * 1. **Security review first.** The SecurityReviewSection is a form
 *    draft: the reviewer answers every check and writes notes, and
 *    the decision sends that draft with it. A draft cannot be approved
 *    until the security review is passed — the gate lives in the host
 *    function, not in this screen.
 * 2. **Content review.** What the draft is (type, identifier, version,
 *    description, package hash, template pin, source), resolved from
 *    the draft record through `valuePath`.
 * 3. **Decision.** Approve (gated on the security review, in the host)
 *    or reject (a reason is required — the `decisionReason` field in
 *    the security-review form). Both are declared `function.invoke`
 *    actions with the draft record and the form draft as input.
 *
 * What the bounded language took away:
 * - per-permission flagging was transient view-local state; the
 *   permissions list itself is a nested array on the draft record with
 *   no record-list expression, so the per-permission rows are gone —
 *   the reviewer reads the declared permissions against the code and
 *   records concerns in the security notes;
 * - the review history is a nested array on the record and has no
 *   expression either;
 * - forking (Fork / Fork into builder) composed a new draft
 *   client-side from the draft plus the DraftStore; there is no fork
 *   function in the manifest, so forking is out of the compiled
 *   screen until a fork function exists.
 */
import {Badge, Button, Detail, Row, Section, Stack, Text, useRecord} from '@modula/product-ui'
import {reviewApprove, reviewReject} from '../app/compiled-actions'
import {ContributionTypePill} from '../components/ContributionTypePill'
import {SecurityReviewSection} from '../components/SecurityReviewSection'
import {StatusPill} from '../components/StatusPill'
import {SubmitterBadge} from '../components/SubmitterBadge'

export function ReviewDetailScreen() {
  const draft = useRecord({id: 'draft', type: 'forge-draft', idParam: 'draftId'})
  return (
    <Stack>
      <Detail>
        <Text variant="title" binding={draft} valuePath="name" />
        <Text variant="subtitle" binding={draft} valuePath="contributionId" />
        <Text variant="subtitle" binding={draft} valuePath="version" />
        <ContributionTypePill binding={draft} />
        <StatusPill binding={draft} />
        <SubmitterBadge binding={draft} />
        <Text binding={draft} valuePath="description" />
      </Detail>
      <SecurityReviewSection />
      <Section title="Content review">
        <Row>
          <Text>Package hash</Text>
          <Text variant="subtitle" binding={draft} valuePath="packageSha256" />
        </Row>
        <Row>
          <Text>Template pin</Text>
          <Text variant="subtitle" binding={draft} valuePath="templatePin" />
        </Row>
        <Row>
          <Text>Submitted by</Text>
          <Text variant="subtitle" binding={draft} valuePath="ownerAccountId" />
        </Row>
      </Section>
      <Section title="Decision">
        <Text variant="subtitle">
          Approving requires the security review above to read “Security review passed”. There is no way around it —
          the host function refuses to approve without a passed attestation.
        </Text>
        <Button label="Approve" action={reviewApprove} />
        <Button label="Reject" action={reviewReject} />
      </Section>
    </Stack>
  )
}
