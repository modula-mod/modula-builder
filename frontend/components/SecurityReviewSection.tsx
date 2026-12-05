/**
 * SecurityReviewSection — the security / malicious-code review, as a
 * first-class step in the review flow.
 *
 * Rendered FIRST on the ReviewDetail screen, before the content review
 * and before the decision. A draft cannot be approved until this section
 * records a passed attestation: the reviewer answers every check in the
 * standard checklist (`SECURITY_CHECKLIST`), writes notes, and the
 * section shows the attestation status. The Approve button on the detail
 * screen is disabled until `securityReview.status === 'passed'`.
 *
 * A check can be pass, fail, not-applicable, or unavailable. `unavailable`
 * means the server does not emit that signal yet (there is no automated
 * static scan today) — the reviewer answers it by hand from the diff and
 * says so in the notes. The section computes the attestation status from
 * the checks: passed only when every check that matters is answered pass
 * or not-applicable; any fail makes it failed; any unanswered check keeps
 * it pending.
 *
 * The section is a pure function of its props: the host owns the
 * security-review state and passes `onChange` to receive updates. The
 * attestation is sent with the approve call (in the reason, until the
 * server has a dedicated security-review endpoint).
 */
import {Button, Field, Row, Section, Text} from '@modula/product-ui'
import {
  SECURITY_CHECKLIST,
  type SecurityCheck,
  type SecurityCheckResult,
  type SecurityReview,
} from '../../src/types.js'

export type SecurityReviewSectionProps = {
  securityReview: SecurityReview | undefined
  onChange: (review: SecurityReview) => void
  readonly?: boolean
  /** Check ids whose Pass button is disabled — the permissions-match
   *  check is disabled while permission flags are open (see
   *  PermissionsSection). A disabled Pass cannot be worked around
   *  from this section; the flags must be resolved first. */
  passDisabledFor?: string[]
}

function checkResult(review: SecurityReview | undefined, id: string): SecurityCheckResult | 'unanswered' {
  const check = review?.checks.find((entry) => entry.id === id)
  return check?.result ?? 'unanswered'
}

function computeStatus(checks: SecurityCheck[]): SecurityReview['status'] {
  if (checks.some((check) => check.result === 'fail')) return 'failed'
  const answered = checks.filter((check) => check.result !== 'unavailable')
  const unanswered = SECURITY_CHECKLIST.filter(
    (item) => !checks.some((check) => check.id === item.id && check.result !== 'unavailable'),
  )
  if (unanswered.length > 0) return 'pending'
  if (answered.length === 0) return 'pending'
  return 'passed'
}

const RESULT_LABELS: Record<SecurityCheckResult | 'unanswered', string> = {
  pass: 'Pass',
  fail: 'Fail',
  'not-applicable': 'Not applicable',
  unavailable: 'Unavailable',
  unanswered: 'Not answered',
}

export function SecurityReviewSection(props: SecurityReviewSectionProps) {
  const review = props.securityReview
  const readonly = props.readonly ?? false
  const passDisabledFor = new Set(props.passDisabledFor ?? [])

  function setCheck(id: string, label: string, result: SecurityCheckResult): void {
    const checks = [...(review?.checks ?? [])]
    const index = checks.findIndex((check) => check.id === id)
    const entry: SecurityCheck = {id, label, result}
    if (index >= 0) checks[index] = entry
    else checks.push(entry)
    const status = computeStatus(checks)
    props.onChange({status, checks, notes: review?.notes})
  }

  function setNotes(notes: string): void {
    const checks = review?.checks ?? []
    props.onChange({status: review?.status ?? computeStatus(checks), checks, notes})
  }

  const status = review?.status ?? 'pending'
  const statusLabel =
    status === 'passed'
      ? 'Security review passed'
      : status === 'failed'
        ? 'Security review failed'
        : status === 'not-applicable'
          ? 'Security review not applicable'
          : 'Security review pending'

  return (
    <Section title="Security review">
      <Text>
        First step — a draft cannot be approved until this is passed. Work through every check; a check the server
        does not emit yet (no automated scan today) is answered by hand from the diff, and the notes say so.
      </Text>
      <Text variant="subtitle">{statusLabel}</Text>
      {SECURITY_CHECKLIST.map((item) => {
        const result = checkResult(review, item.id)
        const passDisabled = passDisabledFor.has(item.id)
        return (
          <Row key={item.id}>
            <Text variant="title">{item.label}</Text>
            <Text>{item.what}</Text>
            <Text variant="subtitle">Result: {RESULT_LABELS[result]}</Text>
            {!readonly && (
              <Row>
                <Button
                  title={passDisabled ? 'Pass (blocked — permission flags open)' : 'Pass'}
                  onPress={passDisabled ? undefined : () => setCheck(item.id, item.label, 'pass')}
                />
                <Button title="Fail" onPress={() => setCheck(item.id, item.label, 'fail')} />
                <Button title="Not applicable" onPress={() => setCheck(item.id, item.label, 'not-applicable')} />
                <Button title="Unavailable" onPress={() => setCheck(item.id, item.label, 'unavailable')} />
              </Row>
            )}
            {passDisabled && (
              <Text variant="subtitle">
                Pass is blocked until the open permission flags are resolved (see Permissions below).
              </Text>
            )}
          </Row>
        )
      })}
      <Field
        label="Security notes"
        value={review?.notes ?? ''}
        onChange={readonly ? undefined : setNotes}
        placeholder="What was checked, what was found, what is still unavailable."
      />
      <Text variant="subtitle">
        Approving requires this section to read “Security review passed”. Until then the Approve button stays disabled.
      </Text>
    </Section>
  )
}
