/**
 * Submission detail — one of my drafts.
 *
 * Status, the Forge actions (generate, validate, submit for review), and
 * the publish note. Publish stays OUT of v1: this screen shows the
 * publish status and a deep link to the signing ceremony, but the module
 * never holds a signing key and never submits a publish on its own.
 */
import {Button, Detail, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import type {ForgeDraft} from '../../src/types.js'
import {ContributionTypePill} from '../components/ContributionTypePill.js'
import {ScreenShell} from '../components/ScreenShell.js'
import {StatusPill} from '../components/StatusPill.js'

export type SubmissionDetailScreenProps = {
  context: AppContext
  draft?: ForgeDraft
  state?: ScreenState | 'ready'
  error?: string
  onChanged?: (draft: ForgeDraft) => void
}

export function SubmissionDetailScreen(props: SubmissionDetailScreenProps) {
  const draft = props.draft

  async function run(action: 'generate' | 'validate' | 'submit'): Promise<void> {
    if (!draft) return
    const updated =
      action === 'generate'
        ? await props.context.api.generateDraft(draft.draftId)
        : action === 'validate'
          ? await props.context.api.validateDraft(draft.draftId)
          : await props.context.api.submitDraft(draft.draftId)
    props.onChanged?.(updated)
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="Draft not found" emptyBody="This draft may have been withdrawn.">
      <Stack>
        {draft && (
          <>
            <Detail>
              <Text variant="title">{draft.name ?? draft.title ?? draft.contributionId ?? draft.moduleId}</Text>
              <Text variant="subtitle">
                {draft.contributionId ?? draft.moduleId} · v{draft.version}
              </Text>
              <ContributionTypePill type={draft.contributionType} />
              <StatusPill status={draft.status} />
              {draft.description && <Text>{draft.description}</Text>}
            </Detail>
            <Section title="Forge">
              <Row>
                <Text>Package hash</Text>
                <Text variant="subtitle">{draft.packageSha256 ?? 'Not generated yet'}</Text>
              </Row>
              <Row>
                <Text>Template pin</Text>
                <Text variant="subtitle">{draft.templatePin ?? 'Not generated yet'}</Text>
              </Row>
              <Button title="Generate" onPress={() => void run('generate')} />
              <Button title="Validate" onPress={() => void run('validate')} />
              <Button title="Submit for review" onPress={() => void run('submit')} />
            </Section>
            <Section title="Publish">
              <Text>
                Publish stays out of this module in v1. After approval, the draft goes to the signing ceremony, then
                to publish in the publisher console. This module never holds a signing key.
              </Text>
              <Text variant="subtitle">
                {draft.status === 'approved'
                  ? 'Approved — ready for the signing ceremony.'
                  : `Status: ${draft.status}. Publish opens after approval.`}
              </Text>
            </Section>
          </>
        )}
      </Stack>
    </ScreenShell>
  )
}
