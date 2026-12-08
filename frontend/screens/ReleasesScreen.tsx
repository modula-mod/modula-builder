/**
 * Releases — release jobs, read-only.
 *
 * The publisher console owns release jobs; this screen shows their
 * status and nothing else, as a record list over `release-job`. Sign,
 * publish, cancel and resume stay in the publisher console — the
 * module never holds a signing key and never submits a publish on its
 * own.
 */
import {RecordList, RecordRow, Section, Stack, Text, useRecords} from '@modula/product-ui'

export function ReleasesScreen() {
  const releaseJobs = useRecords({id: 'releaseJobs', type: 'release-job', limit: 50})
  return (
    <Stack>
      <Section title="Releases">
        <Text>Release jobs for digital.modula.builder, read-only. Sign, publish, cancel and resume stay in the publisher console.</Text>
        <RecordList records={releaseJobs}>
          <RecordRow binding={releaseJobs}>
            <Text variant="title" binding={releaseJobs} valuePath="jobId" />
            <Text variant="subtitle" binding={releaseJobs} valuePath="status" />
            <Text variant="subtitle" binding={releaseJobs} valuePath="createdAt" />
          </RecordRow>
        </RecordList>
      </Section>
    </Stack>
  )
}
