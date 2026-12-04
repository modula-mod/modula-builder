/**
 * New submission — start a Forge draft.
 *
 * The contribution type comes FIRST: it decides the identifier label
 * (Module ID / Game ID / Plugin ID / …) and the packaging template the
 * draft will use. Then the identifier, version, name, description and
 * permissions (one per line, "permission: reason").
 *
 * The type is sent to the server only once Forge accepts
 * `contributionType` (server follow-up). Today the client maps the
 * type-specific identifier onto the server's `moduleId` field and records
 * the type locally in the DraftStore, so the queue and submissions can
 * filter by type immediately.
 */
import {Button, Field, Form, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {
  CONTRIBUTION_TYPES,
  type ContributionType,
  type ForgeDraft,
  type ForgeDraftCreateBody,
} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type NewSubmissionForm = {
  contributionType: ContributionType
  contributionId: string
  version: string
  name: string
  description: string
  permissionsText: string
}

export function parsePermissions(text: string): {permission: string; reason: string}[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const separator = line.indexOf(':')
      if (separator < 0) return {permission: line, reason: ''}
      return {permission: line.slice(0, separator).trim(), reason: line.slice(separator + 1).trim()}
    })
    .filter((entry) => entry.permission.length > 0)
}

export type NewSubmissionScreenProps = {
  context: AppContext
  form?: NewSubmissionForm
  onFormChange?: (form: NewSubmissionForm) => void
  state?: ScreenState | 'ready'
  error?: string
  onCreated?: (draft: ForgeDraft) => void
}

const EMPTY_FORM: NewSubmissionForm = {
  contributionType: 'module',
  contributionId: '',
  version: '1.0.0',
  name: '',
  description: '',
  permissionsText: '',
}

export function NewSubmissionScreen(props: NewSubmissionScreenProps) {
  const form = props.form ?? EMPTY_FORM
  const idLabel = CONTRIBUTION_TYPES.find((entry) => entry.type === form.contributionType)?.idLabel ?? 'Contribution ID'

  function set(patch: Partial<NewSubmissionForm>): void {
    props.onFormChange?.({...form, ...patch})
  }

  async function create(): Promise<void> {
    if (!form.contributionId.trim() || !form.name.trim() || !form.description.trim()) return
    const body: ForgeDraftCreateBody = {
      contributionType: form.contributionType,
      contributionId: form.contributionId.trim(),
      version: form.version.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      permissions: parsePermissions(form.permissionsText),
    }
    const draft = await props.context.api.createDraft(body)
    props.context.drafts.add({
      draftId: draft.draftId,
      contributionType: body.contributionType,
      contributionId: body.contributionId,
      submitterKind: 'firstParty',
    })
    props.onCreated?.(draft)
  }

  return (
    <ScreenShell state={props.state} error={props.error}>
      <Stack>
        <Form>
          <Section title="Contribution type">
            <Text>Pick the type first — it decides the identifier and the packaging template.</Text>
            <Tabs>
              {CONTRIBUTION_TYPES.map((entry) => (
                <Button key={entry.type} title={entry.label} onPress={() => set({contributionType: entry.type})} />
              ))}
            </Tabs>
          </Section>
          <Section title="Identity">
            <Field label={idLabel} value={form.contributionId} onChange={(value) => set({contributionId: value})} placeholder="digital.modula.example" />
            <Field label="Version" value={form.version} onChange={(value) => set({version: value})} placeholder="1.0.0" />
            <Field label="Name" value={form.name} onChange={(value) => set({name: value})} placeholder="My contribution" />
            <Field label="Description" value={form.description} onChange={(value) => set({description: value})} placeholder="What it is, in one or two sentences." />
          </Section>
          <Section title="Permissions">
            <Text>One per line, “permission: reason”. Every permission the package needs, with why.</Text>
            <Field
              label="Permissions"
              value={form.permissionsText}
              onChange={(value) => set({permissionsText: value})}
              placeholder={'routes:register: Register the module host routes.'}
            />
          </Section>
          <Button title="Create draft" onPress={() => void create()} />
        </Form>
      </Stack>
    </ScreenShell>
  )
}
