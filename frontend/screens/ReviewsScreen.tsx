/**
 * Review queue.
 *
 * Forge drafts awaiting review, across all contribution types. Filter by
 * type and by submitter kind; third-party drafts are badged so a reviewer
 * sees at a glance which drafts need the fullest scrutiny. The filter is
 * applied by the client (`BuilderApi.listReviewQueue`); the host passes
 * the filtered drafts and the current filter, and this screen renders
 * them. Tapping a draft opens its detail (a sheet), where the security
 * review comes first.
 */
import {Button, List, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {CONTRIBUTION_TYPES, type ContributionType, type ForgeDraft, type SubmitterKind} from '../../src/types.js'
import {DraftRow} from '../components/DraftRow.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type ReviewQueueFilter = {
  contributionType: ContributionType | 'all'
  submitterKind: SubmitterKind | 'all'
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

export function ReviewsScreen(props: ReviewsScreenProps) {
  const filter: ReviewQueueFilter = props.filter ?? {contributionType: 'all', submitterKind: 'all'}
  const drafts = props.drafts ?? []
  const emptyBody =
    filter.contributionType === 'all' && filter.submitterKind === 'all'
      ? 'No drafts are awaiting review.'
      : 'No drafts match this filter.'

  function setType(type: ContributionType | 'all'): void {
    props.onFilterChange?.({...filter, contributionType: type})
  }

  function setKind(kind: SubmitterKind | 'all'): void {
    props.onFilterChange?.({...filter, submitterKind: kind})
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="Review queue is clear" emptyBody={emptyBody}>
      <Stack>
        <Section title="Review queue">
          <Text>
            {drafts.length} draft{drafts.length === 1 ? '' : 's'} awaiting review. Security review first — a draft
            cannot be approved until its security review is passed.
          </Text>
        </Section>
        <Tabs>
          <Button title="All types" onPress={() => setType('all')} />
          {CONTRIBUTION_TYPES.map((entry) => (
            <Button key={entry.type} title={entry.label} onPress={() => setType(entry.type)} />
          ))}
        </Tabs>
        <Row>
          <Button title="All submitters" onPress={() => setKind('all')} />
          <Button title="First-party" onPress={() => setKind('firstParty')} />
          <Button title="Third-party" onPress={() => setKind('thirdParty')} />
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
