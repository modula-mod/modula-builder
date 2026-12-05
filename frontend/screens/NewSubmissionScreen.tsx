/**
 * New submission — start a Forge draft.
 *
 * A stepped form, four steps:
 * 1. **Basics** — the contribution type comes first: it decides the
 *    identifier label (Module ID / Game ID / Plugin ID / …) and the
 *    packaging template the draft will use. Then the name and
 *    description.
 * 2. **Identity** — the identifier (reverse-domain), the version
 *    (semver), the source repository, and the collections and functions
 *    the contribution declares.
 * 3. **Permissions** — a structured editor: one row per permission, each
 *    with a reason (required). Paste/import keeps `parsePermissions` for
 *    bulk entry ("permission: reason", one per line).
 * 4. **Review** — everything on one screen, the validation errors inline,
 *    then Create draft.
 *
 * Validation is inline, not a surprise at submit: the identifier must be
 * a reverse-domain id, the version a semver, the source repository an
 * https URL when given, and every permission needs a reason.
 *
 * The type is sent to the server only once Forge accepts
 * `contributionType` (server follow-up). Today the client maps the
 * type-specific identifier onto the server's `moduleId` field and records
 * the type locally in the DraftStore, so the queue and submissions can
 * filter by type immediately.
 */
import {Button, Field, Form, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {
  CONTRIBUTION_TYPES,
  type ContributionType,
  type DraftPermission,
  type ForgeDraft,
  type ForgeDraftCreateBody,
} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type NewSubmissionForm = {
  step: number
  contributionType: ContributionType
  contributionId: string
  version: string
  name: string
  description: string
  sourceRepository: string
  collectionsText: string
  functionsText: string
  permissions: DraftPermission[]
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

export function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/** A version is a semver: three numbers, major.minor.patch. */
export function isValidSemver(version: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(version.trim())
}

/** An identifier is a reverse-domain id: lowercase, dot-separated, at
 *  least two segments, each starting with a letter. Hyphens are allowed
 *  between alphanumerics (for example digital.modula.games.orbit-arena). */
export function isValidReverseDomainId(id: string): boolean {
  const segment = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*'
  return new RegExp(`^${segment}(\\.${segment})+$`).test(id.trim())
}

/** The source repository is optional; when given it must be an https URL. */
export function isValidSourceRepository(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return true
  try {
    return new URL(trimmed).protocol === 'https:'
  } catch {
    return false
  }
}

export function validateNewSubmissionForm(form: NewSubmissionForm): string[] {
  const errors: string[] = []
  if (!form.name.trim()) errors.push('Name is required.')
  if (!form.description.trim()) errors.push('Description is required.')
  if (!form.contributionId.trim()) errors.push('Identifier is required.')
  else if (!isValidReverseDomainId(form.contributionId)) {
    errors.push('Identifier is not a reverse-domain id (lowercase, dot-separated, for example digital.modula.example).')
  }
  if (!isValidSemver(form.version)) errors.push('Version is not a valid semver (three numbers, for example 1.0.0).')
  if (!isValidSourceRepository(form.sourceRepository)) {
    errors.push('Source repository must be an https URL, or left blank.')
  }
  for (const entry of form.permissions) {
    if (!entry.permission.trim()) errors.push('A permission row has no permission.')
    else if (!entry.reason.trim()) errors.push(`Permission “${entry.permission}” needs a reason.`)
  }
  return errors
}

export type NewSubmissionScreenProps = {
  context: AppContext
  form?: NewSubmissionForm
  onFormChange?: (form: NewSubmissionForm) => void
  state?: ScreenState | 'ready'
  error?: string
  onCreated?: (draft: ForgeDraft) => void
}

export const EMPTY_FORM: NewSubmissionForm = {
  step: 1,
  contributionType: 'module',
  contributionId: '',
  version: '1.0.0',
  name: '',
  description: '',
  sourceRepository: '',
  collectionsText: '',
  functionsText: '',
  permissions: [],
  permissionsText: '',
}

const STEPS = [
  {step: 1, label: 'Basics'},
  {step: 2, label: 'Identity'},
  {step: 3, label: 'Permissions'},
  {step: 4, label: 'Review'},
]

export function NewSubmissionScreen(props: NewSubmissionScreenProps) {
  const form = props.form ?? EMPTY_FORM
  const idLabel = CONTRIBUTION_TYPES.find((entry) => entry.type === form.contributionType)?.idLabel ?? 'Contribution ID'
  const errors = validateNewSubmissionForm(form)
  const stepErrors = (step: number): string[] => {
    if (step === 1) return errors.filter((error) => error.startsWith('Name') || error.startsWith('Description'))
    if (step === 2) {
      return errors.filter(
        (error) => error.startsWith('Identifier') || error.startsWith('Version') || error.startsWith('Source repository'),
      )
    }
    if (step === 3) return errors.filter((error) => error.startsWith('Permission') || error.startsWith('A permission'))
    return errors
  }

  function set(patch: Partial<NewSubmissionForm>): void {
    props.onFormChange?.({...form, ...patch})
  }

  function setPermission(index: number, patch: Partial<DraftPermission>): void {
    const permissions = form.permissions.map((entry, i) => (i === index ? {...entry, ...patch} : entry))
    set({permissions})
  }

  function addPermission(): void {
    set({permissions: [...form.permissions, {permission: '', reason: ''}]})
  }

  function removePermission(index: number): void {
    set({permissions: form.permissions.filter((_, i) => i !== index)})
  }

  function importPastedPermissions(): void {
    const parsed = parsePermissions(form.permissionsText)
    if (parsed.length === 0) return
    set({permissions: [...form.permissions, ...parsed], permissionsText: ''})
  }

  async function create(): Promise<void> {
    if (errors.length > 0) return
    const sourceRepository = form.sourceRepository.trim()
    const collections = parseLines(form.collectionsText).map((id) => ({id, title: id}))
    const functions = parseLines(form.functionsText).map((id) => ({
      id,
      title: id,
      executionMode: 'host' as const,
      mutating: false,
    }))
    const body: ForgeDraftCreateBody = {
      contributionType: form.contributionType,
      contributionId: form.contributionId.trim(),
      version: form.version.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      // Collections and functions are declared by id here; the title
      // defaults to the id, and a function defaults to host execution
      // and non-mutating. The full function declaration (execution mode,
      // mutating, capabilities) is a server follow-up.
      ...(sourceRepository ? {sourceRepository} : {}),
      ...(collections.length > 0 ? {collections} : {}),
      ...(functions.length > 0 ? {functions} : {}),
      permissions: form.permissions,
    }
    const draft = await props.context.api.createDraft(body)
    props.context.drafts.add({
      draftId: draft.draftId,
      contributionType: body.contributionType,
      contributionId: body.contributionId,
      submitterKind: 'firstParty',
      permissions: body.permissions,
    })
    props.onCreated?.(draft)
  }

  return (
    <ScreenShell state={props.state} error={props.error}>
      <Stack>
        <Form>
          <Section title={`New submission — step ${form.step} of 4: ${STEPS[form.step - 1]?.label ?? ''}`}>
            <Text variant="subtitle">
              {STEPS.map((entry) => `${entry.step === form.step ? '→' : '·'} ${entry.label}`).join('  ')}
            </Text>
            <Row>
              {form.step > 1 && <Button title="Back" onPress={() => set({step: form.step - 1})} />}
              {form.step < 4 && <Button title="Next" onPress={() => set({step: form.step + 1})} />}
            </Row>
          </Section>

          {form.step === 1 && (
            <Section title="Basics">
              <Text>Pick the type first — it decides the identifier and the packaging template.</Text>
              <Tabs>
                {CONTRIBUTION_TYPES.map((entry) => (
                  <Button key={entry.type} title={entry.label} onPress={() => set({contributionType: entry.type})} />
                ))}
              </Tabs>
              <Field label="Name" value={form.name} onChange={(value) => set({name: value})} placeholder="My contribution" />
              <Field label="Description" value={form.description} onChange={(value) => set({description: value})} placeholder="What it is, in one or two sentences." />
              {stepErrors(1).map((error) => (
                <Text key={error}>{error}</Text>
              ))}
            </Section>
          )}

          {form.step === 2 && (
            <Section title="Identity">
              <Field label={idLabel} value={form.contributionId} onChange={(value) => set({contributionId: value})} placeholder="digital.modula.example" />
              <Field label="Version" value={form.version} onChange={(value) => set({version: value})} placeholder="1.0.0" />
              <Field label="Source repository" value={form.sourceRepository} onChange={(value) => set({sourceRepository: value})} placeholder="https://github.com/modula-mod/modula-example" />
              <Field label="Collections (one per line)" value={form.collectionsText} onChange={(value) => set({collectionsText: value})} placeholder={'notes\nsettings'} />
              <Field label="Functions (one per line)" value={form.functionsText} onChange={(value) => set({functionsText: value})} placeholder={'note.create\nnote.list'} />
              <Text variant="subtitle">
                Functions default to host execution and non-mutating; the full function declaration is a server
                follow-up.
              </Text>
              {stepErrors(2).map((error) => (
                <Text key={error}>{error}</Text>
              ))}
            </Section>
          )}

          {form.step === 3 && (
            <Section title="Permissions">
              <Text>
                One row per permission, each with a reason — what it does and why the contribution cannot work without
                it. A permission without a reason is not accepted.
              </Text>
              {form.permissions.map((entry, index) => (
                <Row key={index}>
                  <Field label="Permission" value={entry.permission} onChange={(value) => setPermission(index, {permission: value})} placeholder="routes:register" />
                  <Field label="Reason" value={entry.reason} onChange={(value) => setPermission(index, {reason: value})} placeholder="Register the module host routes." />
                  <Button title="Remove" onPress={() => removePermission(index)} />
                </Row>
              ))}
              <Button title="Add permission" onPress={() => addPermission()} />
              <Text>Paste / import — one per line, “permission: reason”.</Text>
              <Field
                label="Permissions to import"
                value={form.permissionsText}
                onChange={(value) => set({permissionsText: value})}
                placeholder={'routes:register: Register the module host routes.'}
              />
              <Button title="Import pasted permissions" onPress={() => importPastedPermissions()} />
              {stepErrors(3).map((error) => (
                <Text key={error}>{error}</Text>
              ))}
            </Section>
          )}

          {form.step === 4 && (
            <Section title="Review">
              <Text variant="title">
                {form.name || '(No name)'} · {form.contributionId || '(No identifier)'} · v{form.version}
              </Text>
              <Text variant="subtitle">
                {form.contributionType} — {form.description || '(No description)'}
              </Text>
              {form.sourceRepository && <Text>Source: {form.sourceRepository}</Text>}
              {parseLines(form.collectionsText).length > 0 && (
                <Text>Collections: {parseLines(form.collectionsText).join(', ')}</Text>
              )}
              {parseLines(form.functionsText).length > 0 && (
                <Text>Functions: {parseLines(form.functionsText).join(', ')}</Text>
              )}
              <Text>
                Permissions: {form.permissions.length === 0 ? 'none declared' : form.permissions.map((entry) => entry.permission).join(', ')}
              </Text>
              {errors.length > 0 ? (
                errors.map((error) => <Text key={error}>{error}</Text>)
              ) : (
                <Text variant="subtitle">Everything checks out — create the draft.</Text>
              )}
              <Button title={errors.length > 0 ? 'Create draft (fix the errors first)' : 'Create draft'} onPress={() => void create()} />
            </Section>
          )}
        </Form>
      </Stack>
    </ScreenShell>
  )
}
