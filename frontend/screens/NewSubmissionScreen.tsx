/**
 * New submission — start a Forge draft.
 *
 * One form, not a four-step wizard: the stepped flow (Basics →
 * Identity → Permissions → Review) was view-local step state, which
 * the bounded language has no hook for. The same fields are declared
 * here as one `useForm` draft, grouped in sections, and submitted by
 * a declared `record.create` action with the form draft as its input.
 * The host owns the editing state; the product never sees keystrokes.
 *
 * The validation rules the wizard enforced inline (reverse-domain
 * identifier, semver version, https source repository, every
 * permission needs a reason) live on as field validation
 * (`FieldDefinition.validation`) and as pure functions in
 * `frontend/lib/new-submission.ts`, where the tests still exercise
 * them — the screen itself cannot run them.
 *
 * The type is sent to the server only once Forge accepts
 * `contributionType` (server follow-up). Today the client maps the
 * type-specific identifier onto the server's `moduleId` field and
 * records the type locally in the DraftStore, so the queue and
 * submissions can filter by type immediately.
 */
import {Button, Field, Form, Section, Stack, Text, useForm} from '@modula/product-ui'
import {createDraft} from '../app/compiled-actions'

const CONTRIBUTION_TYPE_OPTIONS = [
  {value: 'module', label: 'Module'},
  {value: 'game', label: 'Game'},
  {value: 'plugin', label: 'Plugin'},
  {value: 'extension', label: 'Extension'},
  {value: 'panel', label: 'Panel'},
  {value: 'other', label: 'Other'},
]

export function NewSubmissionScreen() {
  const form = useForm({id: 'newSubmission'})
  return (
    <Stack>
      <Form>
        <Section title="Basics">
          <Text>Pick the type first — it decides the identifier and the packaging template.</Text>
          <Field
            binding={form}
            field={{id: 'contributionType', type: 'singleSelect', label: 'Contribution type', options: CONTRIBUTION_TYPE_OPTIONS, required: true}}
          />
          <Field
            binding={form}
            field={{id: 'name', type: 'text', label: 'Name', placeholder: 'My contribution', required: true}}
          />
          <Field
            binding={form}
            field={{id: 'description', type: 'multilineText', label: 'Description', placeholder: 'What it is, in one or two sentences.', required: true}}
          />
        </Section>
        <Section title="Identity">
          <Field
            binding={form}
            field={{id: 'contributionId', type: 'text', label: 'Contribution ID', placeholder: 'digital.modula.example', required: true, validation: {pattern: '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*)+$'}}}
          />
          <Field
            binding={form}
            field={{id: 'version', type: 'text', label: 'Version', placeholder: '1.0.0', required: true, validation: {pattern: '^\\d+\\.\\d+\\.\\d+$'}}}
          />
          <Field
            binding={form}
            field={{id: 'sourceRepository', type: 'url', label: 'Source repository', placeholder: 'https://github.com/modula-mod/modula-example'}}
          />
          <Field
            binding={form}
            field={{id: 'collections', type: 'multilineText', label: 'Collections (one per line)', placeholder: 'notes\nsettings', helpText: 'One collection id per line.'}}
          />
          <Field
            binding={form}
            field={{id: 'functions', type: 'multilineText', label: 'Functions (one per line)', placeholder: 'note.create\nnote.list', helpText: 'One function id per line. Functions default to host execution and non-mutating; the full function declaration is a server follow-up.'}}
          />
        </Section>
        <Section title="Permissions">
          <Text>
            One permission per line, each with a reason — what it does and why the contribution cannot work without
            it. A permission without a reason is not accepted.
          </Text>
          <Field
            binding={form}
            field={{id: 'permissions', type: 'multilineText', label: 'Permissions', placeholder: 'routes:register: Register the module host routes.', helpText: 'One per line: “permission: reason”.'}}
          />
        </Section>
        <Section title="Create">
          <Text variant="subtitle">Everything checks out — create the draft.</Text>
          <Button label="Create draft" action={createDraft} />
        </Section>
      </Form>
    </Stack>
  )
}
