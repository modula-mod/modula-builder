/**
 * Enrolment — my programme membership, read-only.
 *
 * The hard boundary, rendered: this screen shows enrolment status and
 * never enrols anyone. A non-enrolled account sees "Enrolment is closed —
 * contact Modula", never a sign-up action. The enrol endpoint exists on
 * the server for Andrei's own session; the module deliberately does not
 * call it (see `src/boundary.ts`).
 *
 * Admins also see the enrolment list here, as a record list over
 * `enrolment`, with approve / suspend as declared `function.invoke`
 * actions on the list. Approving or suspending an existing enrolment
 * is an admin action on a membership — it is not enrolment.
 *
 * The membership line was read from the host-injected developer board;
 * there is no board binding in the language, so the screen states the
 * boundary in plain text and the list carries the per-account state.
 */
import {RecordList, RecordRow, Section, Stack, Text, useRecords} from '@modula/product-ui'
import {enrolmentApprove, enrolmentSuspend} from '../app/compiled-actions'

export function EnrolmentScreen() {
  const enrolments = useRecords({id: 'enrolments', type: 'enrolment', limit: 50})
  return (
    <Stack>
      <Section title="My enrolment">
        <Text>Not enrolled in the Builder Programme. Enrolment is closed to third parties — contact Modula.</Text>
        <Text variant="subtitle">
          Enrolment stays closed. This screen shows status only; there is no sign-up action here.
        </Text>
      </Section>
      <Section title="Enrolments (admin)">
        <RecordList records={enrolments} actions={[enrolmentApprove, enrolmentSuspend]}>
          <RecordRow binding={enrolments}>
            <Text variant="title" binding={enrolments} valuePath="accountId" />
            <Text variant="subtitle" binding={enrolments} valuePath="state" />
          </RecordRow>
        </RecordList>
      </Section>
    </Stack>
  )
}
