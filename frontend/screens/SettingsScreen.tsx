/**
 * Builder settings.
 *
 * Installation scope, validated against
 * `schemas/builder-settings.v1.schema.json`: the review queue page size
 * and defaults (type, status and submitter filters, sort), the
 * submissions page size and sort, the display density, and whether all
 * enrolment states are shown. The settings are edited as one
 * installation-scoped form draft (`useForm`) and saved by a declared
 * `settings.update` action — the host owns the editing state and
 * applies the draft.
 *
 * What the bounded language took away:
 * - the per-field `set({…})` callbacks and the toggle buttons were
 *   view-local state; every setting is a `Field` in the form now;
 * - reset-to-defaults restored `DEFAULT_BUILDER_SETTINGS` in the
 *   screen — there is no reset action family, so reset stays a host
 *   operation until one exists;
 * - the draft record (`myDraftIds` / `myDraftMeta`) is managed by the
 *   DraftStore, not edited here, and DraftStore state has no binding
 *   — the read-only draft count is gone with it. Reset never forgets
 *   a draft; that guarantee lives in the host.
 */
import {Button, Field, Form, Section, Stack, Text, useForm} from '@modula/product-ui'
import {saveSettings} from '../app/compiled-actions'

const CONTRIBUTION_TYPE_OPTIONS = [
  {value: 'all', label: 'All types'},
  {value: 'module', label: 'Module'},
  {value: 'game', label: 'Game'},
  {value: 'plugin', label: 'Plugin'},
  {value: 'extension', label: 'Extension'},
  {value: 'panel', label: 'Panel'},
  {value: 'other', label: 'Other'},
]

const STATUS_OPTIONS = [
  {value: 'all', label: 'All statuses'},
  {value: 'draft', label: 'Draft'},
  {value: 'generated', label: 'Generated'},
  {value: 'validated', label: 'Validated'},
  {value: 'in_review', label: 'In review'},
  {value: 'approved', label: 'Approved'},
  {value: 'published', label: 'Published'},
  {value: 'rejected', label: 'Rejected'},
]

const SUBMITTER_OPTIONS = [
  {value: 'all', label: 'All submitters'},
  {value: 'firstParty', label: 'First-party'},
  {value: 'thirdParty', label: 'Third-party'},
]

const SORT_OPTIONS = [
  {value: 'oldest', label: 'Oldest first'},
  {value: 'newest', label: 'Newest first'},
]

const DENSITY_OPTIONS = [
  {value: 'comfortable', label: 'Comfortable'},
  {value: 'compact', label: 'Compact'},
]

export function SettingsScreen() {
  const settings = useForm({id: 'builderSettings'})
  return (
    <Stack>
      <Form>
        <Section title="Review queue">
          <Field
            binding={settings}
            field={{id: 'reviewQueuePageSize', type: 'text', label: 'Review queue page size (5–100)', validation: {pattern: '^[0-9]+$'}}}
          />
          <Field
            binding={settings}
            field={{id: 'reviewQueueTypeFilter', type: 'singleSelect', label: 'Default filter — contribution type', options: CONTRIBUTION_TYPE_OPTIONS}}
          />
          <Field
            binding={settings}
            field={{id: 'reviewQueueStatusFilter', type: 'singleSelect', label: 'Default filter — draft status', options: STATUS_OPTIONS}}
          />
          <Field
            binding={settings}
            field={{id: 'reviewQueueSubmitterKindFilter', type: 'singleSelect', label: 'Default filter — submitter', options: SUBMITTER_OPTIONS}}
          />
          <Field
            binding={settings}
            field={{id: 'reviewQueueSort', type: 'singleSelect', label: 'Default sort', options: SORT_OPTIONS}}
          />
        </Section>
        <Section title="Submissions">
          <Field
            binding={settings}
            field={{id: 'submissionsPageSize', type: 'text', label: 'Submissions page size (5–100)', validation: {pattern: '^[0-9]+$'}}}
          />
          <Field
            binding={settings}
            field={{id: 'submissionsSort', type: 'singleSelect', label: 'Default sort', options: SORT_OPTIONS}}
          />
        </Section>
        <Section title="Display">
          <Field
            binding={settings}
            field={{id: 'displayDensity', type: 'singleSelect', label: 'How dense the lists render', options: DENSITY_OPTIONS}}
          />
        </Section>
        <Section title="Enrolment">
          <Field
            binding={settings}
            field={{id: 'showAllEnrolmentStates', type: 'boolean', label: 'Show all enrolment states (off: active enrolments only)'}}
          />
        </Section>
        <Section title="Save">
          <Text>Save applies the settings above to this installation.</Text>
          <Button label="Save settings" action={saveSettings} />
        </Section>
      </Form>
    </Stack>
  )
}
