/**
 * Packages — the builder library.
 *
 * Curated packages of ready-made components and blocks. Browse by
 * contribution type, search by text, open a package to see its
 * components, and drop a component into the current project — it
 * becomes a block on the canvas, with the component's defaults, ready
 * to refine. A package never executes code: a component is data (a
 * block kind + defaults), rendered through the product-ui vocabulary.
 *
 * The packages are bundled with the module (first-party, curated).
 * There is no third-party package submission in v1.
 */
import {Button, Field, List, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {addTemplateToProject, packagesForType, searchPackages} from '../lib/packages.js'
import {CONTRIBUTION_TYPES, type BuilderProject, type ContributionType} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type PackagesScreenProps = {
  context: AppContext
  project?: BuilderProject
  onProjectChange?: (project: BuilderProject) => void
  typeFilter?: ContributionType | 'all'
  onTypeFilterChange?: (type: ContributionType | 'all') => void
  query?: string
  onQueryChange?: (query: string) => void
  selectedPackageId?: string
  onSelectedPackageChange?: (id: string | undefined) => void
  state?: ScreenState | 'ready'
  error?: string
}

export function PackagesScreen(props: PackagesScreenProps) {
  const typeFilter = props.typeFilter ?? 'all'
  const query = props.query ?? ''
  const packages = searchPackages(packagesForType(typeFilter), query)
  const selected = packages.find((entry) => entry.packageId === props.selectedPackageId)

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="No packages match" emptyBody="Try a different type or search.">
      <Stack>
        <Section title="Packages">
          <Text>
            Curated packages of ready-made components — browse, pick one, and drop it into your build. {packages.length}{' '}
            package{packages.length === 1 ? '' : 's'}.
          </Text>
          {!props.project && (
            <Text variant="subtitle">No project open — open the builder first, then drop components into it.</Text>
          )}
        </Section>
        <Field
          label="Search packages"
          value={query}
          onChange={(value) => props.onQueryChange?.(value)}
          placeholder="Search by package, component or description."
        />
        <Tabs>
          <Button title="All types" onPress={() => props.onTypeFilterChange?.('all')} />
          {CONTRIBUTION_TYPES.map((entry) => (
            <Button key={entry.type} title={entry.label} onPress={() => props.onTypeFilterChange?.(entry.type)} />
          ))}
        </Tabs>
        {selected ? (
          <Section title={selected.name}>
            <Text>{selected.description}</Text>
            <Text variant="subtitle">
              For: {selected.contributionTypes.join(', ')} · {selected.templates.length} component
              {selected.templates.length === 1 ? '' : 's'}.
            </Text>
            <List>
              {selected.templates.map((template) => (
                <Row key={template.templateId}>
                  <Text variant="title">{template.label}</Text>
                  <Text variant="subtitle">{template.description}</Text>
                  {props.project && (
                    <Button
                      title="Add to project"
                      onPress={() => props.onProjectChange?.(addTemplateToProject(props.project as BuilderProject, template))}
                    />
                  )}
                </Row>
              ))}
            </List>
            <Button title="Back to packages" onPress={() => props.onSelectedPackageChange?.(undefined)} />
          </Section>
        ) : (
          <List>
            {packages.map((entry) => (
              <Row key={entry.packageId} onPress={() => props.onSelectedPackageChange?.(entry.packageId)}>
                <Text variant="title">{entry.name}</Text>
                <Text variant="subtitle">{entry.description}</Text>
                <Text variant="subtitle">
                  {entry.templates.length} components · for {entry.contributionTypes.join(', ')}
                </Text>
              </Row>
            ))}
          </List>
        )}
      </Stack>
    </ScreenShell>
  )
}
