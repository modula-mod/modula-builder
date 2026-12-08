/**
 * SecurityReviewSection — the security / malicious-code review, as a
 * first-class step in the review flow.
 *
 * Rendered FIRST on the ReviewDetail screen, before the content review
 * and before the decision. A draft cannot be approved until this
 * section records a passed attestation — the Approve button sends this
 * form draft with the decision (`inputBinding: 'securityReview'`), and
 * the host function refuses to approve without a passed attestation.
 *
 * The section is a `useForm` draft, not local state: the reviewer
 * answers every check in the standard checklist (`SECURITY_CHECKLIST`)
 * as a single-select field (pass / fail / not-applicable / unavailable)
 * and writes notes. The host owns the attestation status — it is
 * computed from the submitted form, not in this screen.
 *
 * What the bounded language took away, deliberately:
 * - the computed attestation status line ("passed / failed / pending")
 *   was derived from the checks in the screen; derivation is host-side
 *   now, and the screen states the rule in plain text instead;
 * - per-permission flagging (and the rule that the permissions-match
 *   check cannot pass while flags are open) was transient view-local
 *   state with no hook in the language — flagging is out of scope
 *   until a local-draft-state capability exists, and the reviewer
 *   records permission concerns in the notes field.
 */
import {Field, Form, Section, Text, useForm} from '@modula/product-ui'

const RESULT_OPTIONS = [
  {value: 'pass', label: 'Pass'},
  {value: 'fail', label: 'Fail'},
  {value: 'not-applicable', label: 'Not applicable'},
  {value: 'unavailable', label: 'Unavailable'},
]

export function SecurityReviewSection() {
  const review = useForm({id: 'securityReview'})
  return (
    <Section title="Security review">
      <Text>
        First step — a draft cannot be approved until this is passed. Work through every check; a check the server
        does not emit yet (no automated scan today) is answered by hand from the diff, and the notes say so.
      </Text>
      <Text variant="subtitle">
        Approving requires every check that matters to read Pass or Not applicable. Any Fail fails the review.
      </Text>
      <Form>
        <Field
          binding={review}
          field={{id: 'static-scan', type: 'singleSelect', label: 'Static scan clean', options: RESULT_OPTIONS, helpText: 'No eval / new Function / dynamic code execution, no obfuscated payloads, no hidden network calls. (Automated scan — server follow-up; until it exists the reviewer reads the diff.)'}}
        />
        <Field
          binding={review}
          field={{id: 'permissions-match', type: 'singleSelect', label: 'Permissions match what the code does', options: RESULT_OPTIONS, helpText: 'Every declared permission is actually needed, and the code asks for nothing it did not declare.'}}
        />
        <Field
          binding={review}
          field={{id: 'no-remote-code', type: 'singleSelect', label: 'No remote executable code', options: RESULT_OPTIONS, helpText: 'No code fetched and executed at runtime; all executable code is inside the signed package.'}}
        />
        <Field
          binding={review}
          field={{id: 'provenance', type: 'singleSelect', label: 'Source provenance verified', options: RESULT_OPTIONS, helpText: 'The package hash matches the source repository commit, and the commit is from the claimed publisher.'}}
        />
        <Field
          binding={review}
          field={{id: 'no-exfiltration', type: 'singleSelect', label: 'No data exfiltration', options: RESULT_OPTIONS, helpText: 'No user data sent anywhere the manifest does not declare — no credentials, tokens, contacts or content leaving the device undeclared.'}}
        />
        <Field
          binding={review}
          field={{id: 'signing-identity', type: 'singleSelect', label: 'Signing identity correct', options: RESULT_OPTIONS, helpText: 'The package is signed by the publisher it claims, with an active signing identity.'}}
        />
        <Field
          binding={review}
          field={{id: 'notes', type: 'multilineText', label: 'Security notes', placeholder: 'What was checked, what was found, what is still unavailable.'}}
        />
        <Field
          binding={review}
          field={{id: 'decisionReason', type: 'multilineText', label: 'Decision reason', placeholder: 'Required to reject; included with the approval.'}}
        />
      </Form>
      <Text variant="subtitle">
        Approving requires this section to read “Security review passed”. Until then the Approve button stays disabled.
      </Text>
    </Section>
  )
}
