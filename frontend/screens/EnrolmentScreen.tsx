/**
 * Enrolment — my programme membership, read-only.
 *
 * The hard boundary, rendered: this screen shows enrolment status and
 * never enrols anyone. A non-enrolled account sees "Enrolment is closed —
 * contact Modula", never a sign-up action. The enrol endpoint exists on
 * the server for Andrei's own session; the module deliberately does not
 * call it (see `src/boundary.ts`).
 *
 * Admins also see the enrolment list here, with approve / suspend for
 * enrolments that already exist. Approving or suspending an existing
 * enrolment is an admin action on a membership — it is not enrolment.
 */
import {Button, List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import type {DeveloperBoard, Enrolment} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type EnrolmentScreenProps = {
  context: AppContext
  board?: DeveloperBoard
  enrolments?: Enrolment[]
  state?: ScreenState | 'ready'
  error?: string
  onEnrolmentChanged?: (enrolment: Enrolment) => void
}

export function EnrolmentScreen(props: EnrolmentScreenProps) {
  const programme = props.board?.programme
  const enrolments = props.enrolments ?? []

  async function setState(accountId: string, state: 'ACTIVE' | 'SUSPENDED'): Promise<void> {
    const updated = await props.context.api.setEnrolmentState(accountId, state)
    props.onEnrolmentChanged?.(updated)
  }

  return (
    <ScreenShell state={props.state} error={props.error}>
      <Stack>
        <Section title="My enrolment">
          {programme ? (
            <Text>
              Programme membership: {programme.state}
              {programme.stateReason ? ` — ${programme.stateReason}` : ''}
            </Text>
          ) : (
            <Text>Not enrolled in the Builder Programme. Enrolment is closed to third parties — contact Modula.</Text>
          )}
          <Text variant="subtitle">
            Enrolment stays closed. This screen shows status only; there is no sign-up action here.
          </Text>
        </Section>
        <Section title="Enrolments (admin)">
          {enrolments.length > 0 ? (
            <List>
              {enrolments.map((enrolment) => (
                <Row key={enrolment.accountId ?? enrolment.programmeMembershipId ?? enrolment.state}>
                  <Text>{enrolment.accountId ?? 'Unknown account'}</Text>
                  <Text variant="subtitle">{enrolment.state}</Text>
                  {enrolment.accountId && (
                    <Row>
                      <Button title="Approve" onPress={() => void setState(enrolment.accountId as string, 'ACTIVE')} />
                      <Button title="Suspend" onPress={() => void setState(enrolment.accountId as string, 'SUSPENDED')} />
                    </Row>
                  )}
                </Row>
              ))}
            </List>
          ) : (
            <Text variant="subtitle">No enrolments to review.</Text>
          )}
        </Section>
      </Stack>
    </ScreenShell>
  )
}
