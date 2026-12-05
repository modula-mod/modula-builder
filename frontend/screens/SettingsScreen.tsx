/**
 * Builder settings.
 *
 * Installation scope, validated against
 * `schemas/builder-settings.v1.schema.json`: the review queue page size
 * and defaults (type, status and submitter filters, sort), the
 * submissions page size and sort, the display density, and whether all
 * enrolment states are shown. The draft record (`myDraftIds` /
 * `myDraftMeta`) is managed by the DraftStore, not edited here — it is
 * shown read-only so an installation can see what it has recorded.
 * Reset-to-defaults restores `DEFAULT_BUILDER_SETTINGS` (the draft
 * record is kept — reset never forgets a draft).
 */
import {Field, Form, Section, Stack, Tabs, Button, Text, Row} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {
  CONTRIBUTION_TYPES,
  DEFAULT_BUILDER_SETTINGS,
  type BuilderSettings,
  type ContributionType,
  type ForgeDraftStatus,
  type SubmitterKind,
} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type SettingsScreenProps = {
  context: AppContext
  settings?: BuilderSettings
  onChange?: (settings: BuilderSettings) => void
  state?: ScreenState | 'ready'
  error?: string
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

export function SettingsScreen(props: SettingsScreenProps) {
  const settings = props.settings ?? props.context.settings

  function set(patch: Partial<BuilderSettings>): void {
    props.onChange?.({...settings, ...patch})
  }

  function resetDefaults(): void {
    props.onChange?.({
      ...DEFAULT_BUILDER_SETTINGS,
      myDraftIds: settings.myDraftIds,
      myDraftMeta: settings.myDraftMeta,
    })
  }

  return (
    <ScreenShell state={props.state} error={props.error}>
      <Stack>
        <Form>
          <Section title="Review queue">
            <Field
              label="Review queue page size (5–100)"
              value={String(settings.reviewQueuePageSize)}
              onChange={(value) => {
                const parsed = Number.parseInt(value, 10)
                if (Number.isFinite(parsed)) set({reviewQueuePageSize: Math.min(100, Math.max(5, parsed))})
              }}
            />
            <Text>Default filter — contribution type.</Text>
            <Tabs>
              <Button title="All types" onPress={() => set({reviewQueueTypeFilter: 'all'})} />
              {CONTRIBUTION_TYPES.map((entry) => (
                <Button
                  key={entry.type}
                  title={entry.label}
                  onPress={() => set({reviewQueueTypeFilter: entry.type as ContributionType})}
                />
              ))}
            </Tabs>
            <Text>Default filter — draft status.</Text>
            <Tabs>
              <Button title="All statuses" onPress={() => set({reviewQueueStatusFilter: 'all'})} />
              {STATUSES.map((entry) => (
                <Button
                  key={entry.status}
                  title={entry.label}
                  onPress={() => set({reviewQueueStatusFilter: entry.status as ForgeDraftStatus})}
                />
              ))}
            </Tabs>
            <Text>Default filter — submitter.</Text>
            <Row>
              <Button title="All submitters" onPress={() => set({reviewQueueSubmitterKindFilter: 'all'})} />
              <Button title="First-party" onPress={() => set({reviewQueueSubmitterKindFilter: 'firstParty' as SubmitterKind})} />
              <Button title="Third-party" onPress={() => set({reviewQueueSubmitterKindFilter: 'thirdParty' as SubmitterKind})} />
            </Row>
            <Text>Default sort.</Text>
            <Row>
              <Button title="Oldest first" onPress={() => set({reviewQueueSort: 'oldest'})} />
              <Button title="Newest first" onPress={() => set({reviewQueueSort: 'newest'})} />
            </Row>
          </Section>
          <Section title="Submissions">
            <Field
              label="Submissions page size (5–100)"
              value={String(settings.submissionsPageSize)}
              onChange={(value) => {
                const parsed = Number.parseInt(value, 10)
                if (Number.isFinite(parsed)) set({submissionsPageSize: Math.min(100, Math.max(5, parsed))})
              }}
            />
            <Text>Default sort.</Text>
            <Row>
              <Button title="Oldest first" onPress={() => set({submissionsSort: 'oldest'})} />
              <Button title="Newest first" onPress={() => set({submissionsSort: 'newest'})} />
            </Row>
          </Section>
          <Section title="Display">
            <Text>How dense the lists render.</Text>
            <Row>
              <Button title="Comfortable" onPress={() => set({displayDensity: 'comfortable'})} />
              <Button title="Compact" onPress={() => set({displayDensity: 'compact'})} />
            </Row>
          </Section>
          <Section title="Enrolment">
            <Button
              title={settings.showAllEnrolmentStates ? 'Showing all enrolment states' : 'Showing active enrolments only'}
              onPress={() => set({showAllEnrolmentStates: !settings.showAllEnrolmentStates})}
            />
          </Section>
          <Section title="My drafts (recorded locally)">
            <Text variant="subtitle">
              {settings.myDraftIds.length} draft{settings.myDraftIds.length === 1 ? '' : 's'} recorded. Resolved one
              by one — there is no list endpoint yet.
            </Text>
          </Section>
          <Section title="Reset">
            <Text>Restore the defaults. The recorded drafts are kept — reset never forgets a draft.</Text>
            <Button title="Reset settings to defaults" onPress={() => resetDefaults()} />
          </Section>
        </Form>
      </Stack>
    </ScreenShell>
  )
}
