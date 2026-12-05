/**
 * Resources — the programme handbook, bundled with the module.
 *
 * Static, first-party guidance: the programme guide, the contribution
 * types, the security review checklist, the submission checklist,
 * publishing and signing, the permissions guide, the review workflow,
 * the publishing checklist, troubleshooting, the glossary, and the
 * manifest reference. Nothing here is fetched from the server and
 * nothing here is user data. Filter by kind and search by text.
 *
 * When the Forge "Opening experience" section lands, the intro/tutorial
 * entries here become the module's onboarding content (see
 * docs/contribution-types-and-security-review.md §4).
 */
import {Field, List, Row, Section, Stack, Tabs, Button, Detail, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import {BUILDER_RESOURCES, getResource, type ResourceKind} from '../lib/resources.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type ResourcesFilter = {
  kind: ResourceKind | 'all'
  query: string
}

export type ResourcesScreenProps = {
  context: AppContext
  selectedId?: string
  onSelect?: (id: string | undefined) => void
  filter?: ResourcesFilter
  onFilterChange?: (filter: ResourcesFilter) => void
}

const KINDS: {kind: ResourceKind; label: string}[] = [
  {kind: 'guide', label: 'Guides'},
  {kind: 'checklist', label: 'Checklists'},
  {kind: 'template', label: 'Templates'},
  {kind: 'reference', label: 'Reference'},
]

export function ResourcesScreen(props: ResourcesScreenProps) {
  const selected = props.selectedId ? getResource(props.selectedId) : undefined
  const filter: ResourcesFilter = props.filter ?? {kind: 'all', query: ''}
  const query = filter.query.trim().toLowerCase()
  const resources = BUILDER_RESOURCES.filter((resource) => {
    if (filter.kind !== 'all' && resource.kind !== filter.kind) return false
    if (query && !`${resource.title} ${resource.summary} ${resource.body}`.toLowerCase().includes(query)) return false
    return true
  })

  function set(patch: Partial<ResourcesFilter>): void {
    props.onFilterChange?.({...filter, ...patch})
  }

  return (
    <ScreenShell state="ready" emptyTitle="No resources match" emptyBody="Try a different kind or search.">
      <Stack>
        {selected ? (
          <Detail>
            <Text variant="title">{selected.title}</Text>
            <Text variant="subtitle">{selected.summary}</Text>
            <Text>{selected.body}</Text>
          </Detail>
        ) : (
          <Section title="Resources">
            <Text>
              The programme handbook — bundled with the module, not fetched from the server. {resources.length} of{' '}
              {BUILDER_RESOURCES.length} entries.
            </Text>
            <Field
              label="Search resources"
              value={filter.query}
              onChange={(value) => set({query: value})}
              placeholder="Search by title, summary or text."
            />
            <Tabs>
              <Button title="All kinds" onPress={() => set({kind: 'all'})} />
              {KINDS.map((entry) => (
                <Button key={entry.kind} title={entry.label} onPress={() => set({kind: entry.kind})} />
              ))}
            </Tabs>
            <List>
              {resources.map((resource) => (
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
