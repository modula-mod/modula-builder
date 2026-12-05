/**
 * Review queue.
 *
 * Forge drafts awaiting review, across all contribution types. Filter by
 * type, submitter kind and status; search by name or identifier; sort
 * oldest or newest. Third-party drafts are badged so a reviewer sees at
 * a glance which drafts need the fullest scrutiny. The filter is applied
 * by the client (`BuilderApi.listReviewQueue`); the host passes the
 * filtered drafts and the current filter, and this screen renders them.
 * Tapping a draft opens its detail (a sheet), where the security review
 * comes first.
 */
import {Button, Field, List, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {
  CONTRIBUTION_TYPES,
  type ContributionType,
  type ForgeDraft,
  type ForgeDraftStatus,
  type SubmitterKind,
} from '../../src/types.js'
import {DraftRow} from '../components/DraftRow.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type ReviewQueueFilter = {
  contributionType: ContributionType | 'all'
  submitterKind: SubmitterKind | 'all'
  status: ForgeDraftStatus | 'all'
  query: string
  sort: 'oldest' | 'newest'
}

export type ReviewsScreenProps = {
  context: AppContext
  drafts?: ForgeDraft[]
  filter?: ReviewQueueFilter
  onFilterChange?: (filter: ReviewQueueFilter) => void
  state?: ScreenState | 'ready'
  error?: string
  navigate?: (path: string) => void
}

const STATUSES: {status: ForgeDraftStatus; label: string}[] = [
  {status: 'draft', label: 'Draft'},
  {status: 'generated', label: 'Generated'},
  {status: 'validated', label: 'Validated'},
  {status: 'in_review', label: 'In review'},
  {status: 'approved', label: 'Approved'},
  {status: 'published', label: 'Published'},
  {status: 'rejected', label: 'Rejected'},
]

export function ReviewsScreen(props: ReviewsScreenProps) {
  const filter: ReviewQueueFilter = props.filter ?? {
    contributionType: 'all',
    submitterKind: 'all',
    status: 'all',
    query: '',
    sort: 'oldest',
  }
  const drafts = props.drafts ?? []
  const filtered =
    filter.contributionType === 'all' &&
    filter.submitterKind === 'all' &&
    filter.status === 'all' &&
    !filter.query.trim()
  const emptyBody = filtered ? 'No drafts are awaiting review.' : 'No drafts match this filter.'

  function set(patch: Partial<ReviewQueueFilter>): void {
    props.onFilterChange?.({...filter, ...patch})
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="Review queue is clear" emptyBody={emptyBody}>
      <Stack>
        <Section title="Review queue">
          <Text>
            {drafts.length} draft{drafts.length === 1 ? '' : 's'} awaiting review
            {filter.sort === 'newest' ? ', newest first' : ', oldest first'}. Security review first — a draft cannot
            be approved until its security review is passed.
          </Text>
        </Section>
        <Field
          label="Search the queue"
          value={filter.query}
          onChange={(value) => set({query: value})}
          placeholder="Search by name, identifier or draft id."
        />
        <Tabs>
          <Button title="All types" onPress={() => set({contributionType: 'all'})} />
          {CONTRIBUTION_TYPES.map((entry) => (
            <Button key={entry.type} title={entry.label} onPress={() => set({contributionType: entry.type})} />
          ))}
        </Tabs>
        <Row>
          <Button title="All submitters" onPress={() => set({submitterKind: 'all'})} />
          <Button title="First-party" onPress={() => set({submitterKind: 'firstParty'})} />
          <Button title="Third-party" onPress={() => set({submitterKind: 'thirdParty'})} />
        </Row>
        <Tabs>
          <Button title="All statuses" onPress={() => set({status: 'all'})} />
          {STATUSES.map((entry) => (
            <Button key={entry.status} title={entry.label} onPress={() => set({status: entry.status})} />
          ))}
        </Tabs>
        <Row>
          <Button title="Oldest first" onPress={() => set({sort: 'oldest'})} />
          <Button title="Newest first" onPress={() => set({sort: 'newest'})} />
        </Row>
        <List>
          {drafts.map((draft) => (
            <DraftRow
              key={draft.draftId}
              draft={draft}
              onPress={() => props.navigate?.(BUILDER_PATHS.reviewDetail(draft.draftId))}
            />
          ))}
        </List>
      </Stack>
    </ScreenShell>
  )
}
