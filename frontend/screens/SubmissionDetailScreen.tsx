/**
 * Submission detail — one of my drafts.
 *
 * Status, the Forge actions (generate, validate, submit for review),
 * and the publish note. Publish stays OUT of v1: this screen shows
 * the publish status in plain text, but the module never holds a
 * signing key and never submits a publish on its own. The Forge
 * actions are declared `function.invoke` actions on the draft record.
 *
 * What the bounded language took away:
 * - the progress steps were derived from the draft's status (reached /
 *   current / not yet) — derivation is not expressible, so the steps
 *   are a static list and the current status comes from the record;
 * - forking (Fork / Fork into builder) composed a new draft
 *   client-side; there is no fork function in the manifest, so it is
 *   out of the compiled screen until a fork function exists.
 */
import {Button, Detail, Row, Section, Stack, Text, useRecord} from '@modula/product-ui'
import {draftGenerate, draftSubmit, draftValidate} from '../app/compiled-actions'
import {ContributionTypePill} from '../components/ContributionTypePill'
import {StatusPill} from '../components/StatusPill'

export function SubmissionDetailScreen() {
  const draft = useRecord({id: 'draft', type: 'forge-draft', idParam: 'draftId'})
  return (
    <Stack>
      <Detail>
        <Text variant="title" binding={draft} valuePath="name" />
        <Text variant="subtitle" binding={draft} valuePath="contributionId" />
        <Text variant="subtitle" binding={draft} valuePath="version" />
        <ContributionTypePill binding={draft} />
        <StatusPill binding={draft} />
        <Text binding={draft} valuePath="description" />
      </Detail>
      <Section title="Progress">
        <Text variant="subtitle" binding={draft} valuePath="status" />
        <Row>
          <Text>Generated</Text>
          <Text variant="subtitle">Step 1 of 5</Text>
        </Row>
        <Row>
          <Text>Validated</Text>
          <Text variant="subtitle">Step 2 of 5</Text>
        </Row>
        <Row>
          <Text>Submitted for review</Text>
          <Text variant="subtitle">Step 3 of 5</Text>
        </Row>
        <Row>
          <Text>Approved</Text>
          <Text variant="subtitle">Step 4 of 5</Text>
        </Row>
        <Row>
          <Text>Published</Text>
          <Text variant="subtitle">Step 5 of 5</Text>
        </Row>
      </Section>
      <Section title="Forge">
        <Row>
          <Text>Package hash</Text>
          <Text variant="subtitle" binding={draft} valuePath="packageSha256" />
        </Row>
        <Row>
          <Text>Template pin</Text>
          <Text variant="subtitle" binding={draft} valuePath="templatePin" />
        </Row>
        <Button label="Generate" action={draftGenerate} />
        <Button label="Validate" action={draftValidate} />
        <Button label="Submit for review" action={draftSubmit} />
      </Section>
      <Section title="Publish">
        <Text>
          Publish stays out of this module in v1. After approval, the draft goes to the signing ceremony, then
          to publish in the publisher console. This module never holds a signing key.
        </Text>
        <Text variant="subtitle">Publish opens after approval.</Text>
      </Section>
    </Stack>
  )
}
