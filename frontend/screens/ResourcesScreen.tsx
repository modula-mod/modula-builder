/**
 * Resources — the programme handbook, bundled with the module.
 *
 * Static, first-party guidance: the programme guide, the contribution
 * types, the security review checklist, the submission checklist,
 * publishing and signing, and the manifest reference. Nothing here is
 * fetched from the server and nothing here is user data.
 *
 * When the Forge "Opening experience" section lands, the intro/tutorial
 * entries here become the module's onboarding content (see
 * docs/contribution-types-and-security-review.md §4).
 */
import {Detail, List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import {BUILDER_RESOURCES, getResource} from '../lib/resources.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type ResourcesScreenProps = {
  context: AppContext
  selectedId?: string
  onSelect?: (id: string | undefined) => void
}

export function ResourcesScreen(props: ResourcesScreenProps) {
  const selected = props.selectedId ? getResource(props.selectedId) : undefined

  return (
    <ScreenShell state="ready">
      <Stack>
        {selected ? (
          <Detail>
            <Text variant="title">{selected.title}</Text>
            <Text variant="subtitle">{selected.summary}</Text>
            <Text>{selected.body}</Text>
          </Detail>
        ) : (
          <Section title="Resources">
            <Text>The programme handbook — bundled with the module, not fetched from the server.</Text>
            <List>
              {BUILDER_RESOURCES.map((resource) => (
                <Row key={resource.id} onPress={() => props.onSelect?.(resource.id)}>
                  <Text variant="title">{resource.title}</Text>
                  <Text variant="subtitle">{resource.summary}</Text>
                </Row>
              ))}
            </List>
          </Section>
        )}
      </Stack>
    </ScreenShell>
  )
}
