/**
 * Builder settings.
 *
 * Installation scope, validated against
 * `schemas/builder-settings.v1.schema.json`: the review queue page size,
 * the submissions page size, the review-queue type filter, and whether
 * all enrolment states are shown. The draft record (`myDraftIds` /
 * `myDraftMeta`) is managed by the DraftStore, not edited here — it is
 * shown read-only so an installation can see what it has recorded.
 */
import {Field, Form, Section, Stack, Tabs, Button, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {CONTRIBUTION_TYPES, type BuilderSettings, type ContributionType} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type SettingsScreenProps = {
  context: AppContext
  settings?: BuilderSettings
  onChange?: (settings: BuilderSettings) => void
  state?: ScreenState | 'ready'
  error?: string
}

export function SettingsScreen(props: SettingsScreenProps) {
  const settings = props.settings ?? props.context.settings

  function set(patch: Partial<BuilderSettings>): void {
    props.onChange?.({...settings, ...patch})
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
            <Text>Filter the queue by contribution type.</Text>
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
        </Form>
      </Stack>
    </ScreenShell>
  )
}
