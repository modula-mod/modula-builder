/**
 * Review queue.
 *
 * Forge drafts awaiting review, across all contribution types, as a
 * record list: `useRecords` over `forge-draft` with the host-owned
 * search, filter and sort parameters, a `Search` and a `Filter` bound
 * to the records, and a `RecordList` whose rows open the draft's
 * detail sheet. Third-party drafts are badged in the row so a reviewer
 * sees at a glance which drafts need the fullest scrutiny.
 *
 * The old filter tabs (All types / Module / Game / …, All submitters,
 * All statuses, Oldest / Newest) called `set({…Filter: …})` on
 * view-local state. That state does not exist in the bounded language:
 * the filter value is a route/query parameter owned by the host, and
 * the `Filter` component bound to the records expresses it. The
 * per-type, per-submitter and per-status tabs are therefore one
 * `Filter` each in the host's filter UI, not buttons in this screen.
 */
import {Filter, RecordList, Search, Section, Sort, Stack, Text, useRecords} from '@modula/product-ui'
import {openReview} from '../app/compiled-actions'
import {DraftRow} from '../components/DraftRow'

export function ReviewsScreen() {
  const reviewQueue = useRecords({id: 'reviewQueue', type: 'forge-draft', searchParam: 'q', filterParam: 'filter', sortParam: 'sort', limit: 50})
  return (
    <Stack>
      <Section title="Review queue">
        <Text>
          Drafts awaiting review, across all contribution types. Security review first — a draft cannot be approved
          until its security review is passed.
        </Text>
        <Search label="Search the queue" records={reviewQueue} />
        <Filter label="Contribution type" records={reviewQueue} />
        <Filter label="Submitter kind" records={reviewQueue} />
        <Filter label="Status" records={reviewQueue} />
        <Sort label="Sort" records={reviewQueue} />
        <RecordList records={reviewQueue} action={openReview}>
          <DraftRow binding={reviewQueue} />
        </RecordList>
      </Section>
    </Stack>
  )
}
