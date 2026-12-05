/**
 * Programme home.
 *
 * My membership, the review queue at a glance (counts by contribution
 * type), my submissions by type, and the programme sections. The review
 * queue is the second section — it is where an admin spends most of their
 * time.
 *
 * Data loading is the host's job: the host fetches the board, the review
 * queue and my drafts, and passes them as props. This screen renders the
 * loaded state (or the matching state screen through ScreenShell).
 */
import {Button, List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {CONTRIBUTION_TYPES, type DeveloperBoard, type ForgeDraft} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type HomeScreenProps = {
  context: AppContext
  board?: DeveloperBoard
  reviewTotal?: number
  reviewCounts?: Partial<Record<string, number>>
  myDrafts?: ForgeDraft[]
  state?: ScreenState | 'ready'
  error?: string
  navigate?: (path: string) => void
}

export function HomeScreen(props: HomeScreenProps) {
  const programme = props.board?.programme
  const membership = programme
    ? `Programme membership: ${programme.state}${programme.stateReason ? ` — ${programme.stateReason}` : ''}`
    : 'Not enrolled in the Builder Programme.'
  const myDrafts = props.myDrafts ?? []
  const notSubmitted = myDrafts.filter((draft) => draft.status === 'draft')
  const awaitingSecurity = myDrafts.filter((draft) => draft.status === 'in_review')
  const counts = CONTRIBUTION_TYPES.map((entry) => ({
    type: entry.type,
    label: entry.label,
    count: myDrafts.filter((draft) => draft.contributionType === entry.type).length,
  }))

  return (
    <ScreenShell state={props.state} error={props.error}>
      <Stack>
        <Section title="Builder">
          <Text>Run the Builder Programme: Forge drafts for every contribution type, the review queue, enrolments, publishers, releases and builder resources.</Text>
          <Text variant="subtitle">{membership}</Text>
        </Section>
        {(notSubmitted.length > 0 || awaitingSecurity.length > 0 || (props.reviewTotal ?? 0) > 0) && (
          <Section title="Needs attention">
            <Text variant="subtitle">
              {props.reviewTotal ?? 0} draft{(props.reviewTotal ?? 0) === 1 ? '' : 's'} awaiting review in the queue.
            </Text>
            {notSubmitted.length > 0 && (
              <Text>
                {notSubmitted.length} of my draft{notSubmitted.length === 1 ? '' : 's'} not yet submitted — generate,
                validate, then submit for review.
              </Text>
            )}
            {awaitingSecurity.length > 0 && (
              <Text>
                {awaitingSecurity.length} of my draft{awaitingSecurity.length === 1 ? '' : 's'} in review — security
                review first, then the decision.
              </Text>
            )}
            <Button title="Open review queue" onPress={() => props.navigate?.(BUILDER_PATHS.reviews)} />
          </Section>
        )}
        <Section title="Review queue">
          <Text variant="subtitle">
            {props.reviewTotal ?? 0} draft{(props.reviewTotal ?? 0) === 1 ? '' : 's'} awaiting review, across all contribution types.
          </Text>
          {CONTRIBUTION_TYPES.map((entry) => (
            <Row key={entry.type}>
              <Text>{entry.label}</Text>
              <Text variant="subtitle">{String(props.reviewCounts?.[entry.type] ?? 0)}</Text>
            </Row>
          ))}
          <Button title="Open review queue" onPress={() => props.navigate?.(BUILDER_PATHS.reviews)} />
        </Section>
        <Section title="My submissions">
          <Text variant="subtitle">{myDrafts.length} draft{myDrafts.length === 1 ? '' : 's'} I created, by contribution type.</Text>
          {counts.map((entry) => (
            <Row key={entry.type}>
              <Text>{entry.label}</Text>
              <Text variant="subtitle">{String(entry.count)}</Text>
            </Row>
          ))}
          <Button title="Open submissions" onPress={() => props.navigate?.(BUILDER_PATHS.submissions)} />
        </Section>
        <Section title="Programme">
          <List>
            <Button title="Enrolment" onPress={() => props.navigate?.(BUILDER_PATHS.enrolment)} />
            <Button title="Publishers" onPress={() => props.navigate?.(BUILDER_PATHS.publishers)} />
            <Button title="Releases" onPress={() => props.navigate?.(BUILDER_PATHS.releases)} />
            <Button title="Resources" onPress={() => props.navigate?.(BUILDER_PATHS.resources)} />
            <Button title="Settings" onPress={() => props.navigate?.(BUILDER_PATHS.settings)} />
          </List>
        </Section>
      </Stack>
    </ScreenShell>
  )
}
