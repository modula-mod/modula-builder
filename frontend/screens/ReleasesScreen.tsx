/**
 * Releases — release jobs, read-only.
 *
 * The publisher console owns release jobs; this screen shows their
 * status and nothing else. Sign, publish, cancel and resume stay in the
 * publisher console — the module never holds a signing key and never
 * submits a publish on its own.
 */
import {List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import type {ReleaseJob} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type ReleasesScreenProps = {
  context: AppContext
  moduleId: string
  jobs?: ReleaseJob[]
  state?: ScreenState | 'ready'
  error?: string
}

export function ReleasesScreen(props: ReleasesScreenProps) {
  const jobs = props.jobs ?? []

  return (
    <ScreenShell
      state={props.state}
      error={props.error}
      emptyTitle="No release jobs"
      emptyBody={`No release jobs for ${props.moduleId} yet.`}
    >
      <Stack>
        <Section title="Releases">
          <Text>Release jobs for {props.moduleId}, read-only. Sign, publish, cancel and resume stay in the publisher console.</Text>
          <List>
            {jobs.map((job) => (
              <Row key={job.jobId}>
                <Text variant="title">{job.jobId}</Text>
                <Text variant="subtitle">
                  {job.status ?? 'Unknown status'}
                  {job.createdAt ? ` · ${job.createdAt}` : ''}
                </Text>
              </Row>
            ))}
          </List>
        </Section>
      </Stack>
    </ScreenShell>
  )
}
