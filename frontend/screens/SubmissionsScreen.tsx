/**
 * Submissions — my Forge drafts, by contribution type.
 *
 * Drafts this module created, resolved one by one through
 * GET /v1/forge/drafts/:id (there is no list endpoint yet — the DraftStore
 * keeps the local record). A draft that fails to resolve is reported, not
 * fatal: one bad row never hides the rest. The type filter works on the
 * locally recorded type; drafts the server returns with a type use it.
 */
import {Button, List, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {CONTRIBUTION_TYPES, type ContributionType, type ForgeDraft} from '../../src/types.js'
import {DraftRow} from '../components/DraftRow.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type SubmissionsScreenProps = {
  context: AppContext
  drafts?: ForgeDraft[]
  failed?: string[]
  typeFilter?: ContributionType | 'all'
  onTypeFilterChange?: (type: ContributionType | 'all') => void
  sort?: 'oldest' | 'newest'
  onSortChange?: (sort: 'oldest' | 'newest') => void
  state?: ScreenState | 'ready'
  error?: string
  navigate?: (path: string) => void
}

export function SubmissionsScreen(props: SubmissionsScreenProps) {
  const typeFilter = props.typeFilter ?? 'all'
  const sort = props.sort ?? 'newest'
  const all = props.drafts ?? []
  const byType = typeFilter === 'all' ? all : all.filter((draft) => draft.contributionType === typeFilter)
  const byCreated = (draft: ForgeDraft): string => draft.createdAt ?? draft.draftId
  const drafts = [...byType].sort((a, b) =>
    sort === 'newest' ? byCreated(b).localeCompare(byCreated(a)) : byCreated(a).localeCompare(byCreated(b)),
  )
  const failed = props.failed ?? []

  return (
    <ScreenShell
      state={props.state}
      error={props.error}
      emptyTitle="No submissions yet"
      emptyBody="Start a Forge draft: pick the contribution type first, then the identifier, version, name and permissions."
    >
      <Stack>
        <Section title="Submissions">
          <Text>
            {all.length} draft{all.length === 1 ? '' : 's'} I created, across all contribution types.
          </Text>
          {failed.length > 0 && (
            <Text variant="subtitle">
              {failed.length} draft{failed.length === 1 ? '' : 's'} could not be resolved ({failed.join(', ')}). They
              stay on the server; the local record is kept.
            </Text>
          )}
          <Button title="New submission" onPress={() => props.navigate?.(BUILDER_PATHS.newSubmission)} />
        </Section>
        <Tabs>
          <Button title="All types" onPress={() => props.onTypeFilterChange?.('all')} />
          {CONTRIBUTION_TYPES.map((entry) => (
            <Button key={entry.type} title={entry.label} onPress={() => props.onTypeFilterChange?.(entry.type)} />
          ))}
        </Tabs>
        <Row>
          <Button title="Oldest first" onPress={() => props.onSortChange?.('oldest')} />
          <Button title="Newest first" onPress={() => props.onSortChange?.('newest')} />
        </Row>
        <List>
          {drafts.map((draft) => (
            <DraftRow
              key={draft.draftId}
              draft={draft}
              onPress={() => props.navigate?.(BUILDER_PATHS.submissionDetail(draft.draftId))}
            />
          ))}
        </List>
      </Stack>
    </ScreenShell>
  )
}
