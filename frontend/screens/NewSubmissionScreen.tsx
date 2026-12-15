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
 * identifier, semver version, modula-mod source slug, every
 * permission needs a reason) live on as field validation
 * (`FieldDefinition.validation`) and as pure functions in
 * `frontend/lib/new-submission.ts`, where the tests still exercise
 * them — the screen itself cannot run them.
 *
 * Forge accepts `contributionType` and a real generator template, so
 * the form asks for both. The compiled create action is still a declared
 * record binding with no host behind it — Builder is not downloadable
 * or hosted yet, and the screen says so instead of promising a draft.
 */
import {Button, Field, Form, Section, Stack, Text, useForm} from '@modula/product-ui'
import {createDraft} from '../app/compiled-actions'

const CONTRIBUTION_TYPE_OPTIONS = [
  {value: 'module', label: 'Module'},
  {value: 'game', label: 'Game'},
  {value: 'plugin', label: 'Plugin'},
  {value: 'extension', label: 'Extension'},
  {value: 'panel', label: 'Panel'},
  {value: 'tool', label: 'Tool'},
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
            field={{id: 'template', type: 'text', label: 'Forge template', placeholder: 'basic', required: true, helpText: 'A real Forge template for the type, for example basic for a module.'}}
          />
          <Field
            binding={form}
            field={{id: 'surface', type: 'text', label: 'Panel surface', placeholder: 'composer.media-panel', helpText: 'Scratchpad panels only: the one surface Forge confirms in v1 is composer.media-panel. Game, plugin, extension, tool, document and dashboard drafts need typed specifications Builder does not collect yet and are refused in words.'}}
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
            field={{id: 'sourceRepository', type: 'text', label: 'Source repository', placeholder: 'modula-mod/modula-example', helpText: 'A modula-mod slug, not a URL.'}}
          />
          <Field
            binding={form}
            field={{id: 'collections', type: 'multilineText', label: 'Collections (one per line)', placeholder: 'notes\nsettings', helpText: 'Module drafts only. One collection id per line.'}}
          />
          <Field
            binding={form}
            field={{id: 'functions', type: 'multilineText', label: 'Functions (one per line)', placeholder: 'note.create\nnote.list', helpText: 'Module drafts only. One function id per line.'}}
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
          <Text variant="subtitle">Preview: Builder is not hosted or downloadable yet, so this declared action has no host behind it and creates nothing today.</Text>
          <Button label="Create draft" action={createDraft} />
        </Section>
      </Form>
    </Stack>
  )
}
