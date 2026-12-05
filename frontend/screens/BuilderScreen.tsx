/**
 * Build — the visual builder canvas.
 *
 * Compose a contribution from blocks: pick the contribution type first
 * (it drives the palette and the packaging template), then add blocks
 * from the palette, arrange them on the canvas, and edit the selected
 * block's properties. The live preview shows what the blocks will look
 * like. The AI chat (next screen) generates blocks from a description;
 * this canvas is where they land and where they are refined.
 *
 * All UI stays inside the product-ui declarative vocabulary (React
 * Native / react-native-web), so the same builder works on web,
 * Android and iOS and feels native on each. The project is local until
 * it is submitted as a Forge draft — "Submit as draft" creates the
 * draft and hands it to the normal review flow.
 */
import {Button, Field, Form, List, Row, Section, Stack, Tabs, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {
  addBlock,
  moveBlock,
  packagingTemplateForType,
  paletteForType,
  projectToDraftBody,
  removeBlock,
  setProjectType,
  TYPE_REQUIREMENTS,
  updateBlock,
  validateBuilderProject,
} from '../lib/builder.js'
import {CONTRIBUTION_TYPES, type BuilderProject, type ForgeDraft} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type BuilderScreenProps = {
  context: AppContext
  project?: BuilderProject
  onProjectChange?: (project: BuilderProject) => void
  selectedBlockId?: string
  onSelectedBlockChange?: (id: string | undefined) => void
  state?: ScreenState | 'ready'
  error?: string
  navigate?: (path: string) => void
  onSubmitted?: (draft: ForgeDraft) => void
}

export function BuilderScreen(props: BuilderScreenProps) {
  const project = props.project
  const selected = project?.blocks.find((block) => block.id === props.selectedBlockId)
  const errors = project ? validateBuilderProject(project) : []
  const palette = project ? paletteForType(project.contributionType) : []
  const template = project ? packagingTemplateForType(project.contributionType) : undefined
  const requirement = project ? TYPE_REQUIREMENTS.find((entry) => entry.type === project.contributionType) : undefined

  function set(patch: Partial<BuilderProject>): void {
    if (project) props.onProjectChange?.({...project, ...patch, updatedAt: new Date().toISOString()})
  }

  async function submitAsDraft(): Promise<void> {
    if (!project || errors.length > 0) return
    const body = projectToDraftBody(project)
    const draft = await props.context.api.createDraft(body)
    props.context.drafts.add({
      draftId: draft.draftId,
      contributionType: body.contributionType,
      contributionId: body.contributionId,
      submitterKind: 'firstParty',
      ...(project.forkedFrom ? {forkedFrom: project.forkedFrom} : {}),
    })
    props.onSubmitted?.(draft)
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="No project yet" emptyBody="Start a project to open the builder.">
      <Stack>
        {project && (
          <>
            <Form>
              <Section title="What are you building?">
                <Text>Pick the type first — it drives the palette and the packaging template.</Text>
                <Tabs>
                  {CONTRIBUTION_TYPES.map((entry) => (
                    <Button
                      key={entry.type}
                      title={entry.label}
                      onPress={() => props.onProjectChange?.(setProjectType(project, entry.type))}
                    />
                  ))}
                </Tabs>
                {template && (
                  <Text variant="subtitle">
                    Packaging template: {template.label} ({template.templateId}) — {template.description}
                  </Text>
                )}
                {requirement?.message && <Text variant="subtitle">This type needs: {requirement.message}</Text>}
                <Field label="Name" value={project.name} onChange={(value) => set({name: value})} placeholder="My contribution" />
                <Field label="Identifier" value={project.contributionId} onChange={(value) => set({contributionId: value})} placeholder="digital.modula.example" />
                <Field label="Version" value={project.version} onChange={(value) => set({version: value})} placeholder="1.0.0" />
                <Field label="Description" value={project.description} onChange={(value) => set({description: value})} placeholder="What it is, in one or two sentences." />
              </Section>
            </Form>
            <Section title="Palette">
              <Text>{palette.length} block kinds for a {project.contributionType}.</Text>
              <Button title="Browse packages" onPress={() => props.navigate?.(BUILDER_PATHS.packages)} />
              <List>
                {palette.map((entry) => (
                  <Row key={entry.kind}>
                    <Text variant="title">{entry.label}</Text>
                    <Text variant="subtitle">{entry.description}</Text>
                    <Button title="Add" onPress={() => props.onProjectChange?.(addBlock(project, entry.kind))} />
                  </Row>
                ))}
              </List>
            </Section>
            <Section title={`Canvas — ${project.blocks.length} block${project.blocks.length === 1 ? '' : 's'}`}>
              {project.blocks.length === 0 ? (
                <Text variant="subtitle">
                  The canvas is empty. Add a block from the palette, or ask the AI chat to build one.
                </Text>
              ) : (
                <List>
                  {project.blocks.map((block, index) => (
                    <Row key={block.id}>
                      <Text variant="title">
                        {index + 1}. {block.label}
                      </Text>
                      <Text variant="subtitle">{Object.values(block.props).join(' · ')}</Text>
                      <Button title="Select" onPress={() => props.onSelectedBlockChange?.(block.id)} />
                      <Button
                        title="Up"
                        onPress={() => props.onProjectChange?.(moveBlock(project, block.id, 'up'))}
                      />
                      <Button
                        title="Down"
                        onPress={() => props.onProjectChange?.(moveBlock(project, block.id, 'down'))}
                      />
                      <Button
                        title="Remove"
                        onPress={() => props.onProjectChange?.(removeBlock(project, block.id))}
                      />
                    </Row>
                  ))}
                </List>
              )}
            </Section>
            {selected && (
              <Section title={`Properties — ${selected.label}`}>
                <Field
                  label="Label"
                  value={selected.label}
                  onChange={(value) => props.onProjectChange?.(updateBlock(project, selected.id, {label: value}))}
                />
                {Object.entries(selected.props).map(([key, value]) => (
                  <Field
                    key={key}
                    label={key}
                    value={value}
                    onChange={(next) => props.onProjectChange?.(updateBlock(project, selected.id, {props: {[key]: next}}))}
                  />
                ))}
              </Section>
            )}
            <Section title="Live preview">
              {project.blocks.length === 0 ? (
                <Text variant="subtitle">Nothing to preview yet.</Text>
              ) : (
                project.blocks.map((block) => (
                  <Row key={block.id}>
                    <Text variant="title">{block.label}</Text>
                    <Text>{Object.values(block.props).join(' — ')}</Text>
                  </Row>
                ))
              )}
            </Section>
            <Section title="AI chat">
              <Text>
                Describe what you want in natural language and the AI generates the structure — it appears on the
                canvas for refinement by chat or visually.
              </Text>
              <Button title="Open AI chat" onPress={() => props.navigate?.(BUILDER_PATHS.builderChat)} />
            </Section>
            <Section title="Submit">
              {errors.length > 0 ? (
                errors.map((error) => <Text key={error}>{error}</Text>)
              ) : (
                <Text variant="subtitle">
                  Ready — submitting creates a Forge draft and hands it to the normal review flow.
                </Text>
              )}
              <Button
                title={errors.length > 0 ? 'Submit as draft (fix the errors first)' : 'Submit as draft'}
                onPress={() => void submitAsDraft()}
              />
            </Section>
          </>
        )}
      </Stack>
    </ScreenShell>
  )
}
