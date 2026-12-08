/**
 * Submissions — my Forge drafts, by contribution type.
 *
 * A record list over `forge-draft` with the host-owned filter and sort
 * parameters. The old screen resolved drafts one by one through the
 * DraftStore (there is no list endpoint yet) and reported the ones
 * that failed to resolve — that resolution is host-side now: the
 * `myDrafts` binding is the host's list, and one bad row never hides
 * the rest because the host owns the list. The type filter and the
 * sort were view-local state; they are a `Filter` and a `Sort` bound
 * to the records now.
 */
import {Button, Filter, RecordList, Section, Sort, Stack, Text, useRecords} from '@modula/product-ui'
import {openNewSubmission, openSubmission} from '../app/compiled-actions'
import {DraftRow} from '../components/DraftRow'

export function SubmissionsScreen() {
  const myDrafts = useRecords({id: 'myDrafts', type: 'forge-draft', filterParam: 'filter', sortParam: 'sort', limit: 50})
  return (
    <Stack>
      <Section title="Submissions">
        <Text>Drafts I created, across all contribution types.</Text>
        <Button label="New submission" action={openNewSubmission} />
        <Filter label="Contribution type" records={myDrafts} />
        <Sort label="Sort" records={myDrafts} />
        <RecordList records={myDrafts} action={openSubmission}>
          <DraftRow binding={myDrafts} />
        </RecordList>
      </Section>
    </Stack>
  )
}
