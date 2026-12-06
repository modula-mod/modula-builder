/**
 * Build — the visual builder canvas, compiled.
 *
 * The canvas is the host's `ui.canvas@1` surface: pick a contribution
 * type, add blocks from the palette, arrange them, edit the selected
 * block's properties, preview live, and submit as a Forge draft. The
 * project lives in the host-owned `project` capability binding — the
 * product declares the surface and its palette, the host owns the
 * editing state and every interaction inside it.
 *
 * The palette rows are written out literally, one per block kind in
 * `frontend/lib/builder.ts` (`BLOCK_KINDS`): the bounded language has
 * no iteration over a data array. `tests/compiled-frontend.test.ts`
 * asserts the compiled palette matches `BLOCK_KINDS` one for one, so
 * the two cannot drift apart silently. Kinds available for every type
 * omit `types` (absent means all types); the host filters the rows by
 * the current project type.
 *
 * The pure project logic the previous runtime implementation used
 * (`addBlock`, `moveBlock`, `validateBuilderProject`,
 * `projectToDraftBody`) still lives in `frontend/lib/builder.ts` and
 * stays tested — the host mirrors its structural rules, and the
 * module's draft-creation function enforces the semantic ones when
 * the host submits.
 */
import {Button, Canvas, ListRow, Section, Stack, Text, useCapability} from '@modula/product-ui'
import {
  addButton,
  addCard,
  addChat,
  addForm,
  addGameCanvas,
  addHeading,
  addImage,
  addLeaderboard,
  addList,
  addStats,
  addText,
  openBuilderChat,
  submitCanvasDraft,
} from '../app/compiled-actions'

export function BuilderScreen() {
  const project = useCapability({id: 'project', capability: 'ui.canvas@1'})
  return (
    <Stack>
      <Section title="Build">
        <Text>
          Pick a contribution type on the canvas, add blocks from the palette, arrange them, edit the selected
          block properties, and preview live. The canvas is the host ui.canvas@1 surface — the project lives
          there until you submit it as a Forge draft.
        </Text>
      </Section>
      <Canvas binding={project} capability="ui.canvas@1">
        <ListRow action={addHeading}>
          <Text variant="title">Heading</Text>
          <Text variant="subtitle">A title for a section.</Text>
        </ListRow>
        <ListRow action={addText}>
          <Text variant="title">Text</Text>
          <Text variant="subtitle">A paragraph of text.</Text>
        </ListRow>
        <ListRow action={addButton}>
          <Text variant="title">Button</Text>
          <Text variant="subtitle">An action the user taps.</Text>
        </ListRow>
        <ListRow action={addImage}>
          <Text variant="title">Image</Text>
          <Text variant="subtitle">An image with a caption.</Text>
        </ListRow>
        <ListRow action={addList}>
          <Text variant="title">List</Text>
          <Text variant="subtitle">A list of items, one per line.</Text>
        </ListRow>
        <ListRow action={addCard}>
          <Text variant="title">Card</Text>
          <Text variant="subtitle">A card with a title and a body.</Text>
        </ListRow>
        <ListRow action={addForm}>
          <Text variant="title">Form</Text>
          <Text variant="subtitle">A form with fields the user fills in.</Text>
        </ListRow>
        <ListRow action={addStats}>
          <Text variant="title">Stats</Text>
          <Text variant="subtitle">A row of numbers (counts, totals).</Text>
        </ListRow>
        <ListRow action={addChat}>
          <Text variant="title">Chat</Text>
          <Text variant="subtitle">A conversation panel.</Text>
        </ListRow>
        <ListRow action={addGameCanvas}>
          <Text variant="title">Game canvas</Text>
          <Text variant="subtitle">The play area of a game.</Text>
        </ListRow>
        <ListRow action={addLeaderboard}>
          <Text variant="title">Leaderboard</Text>
          <Text variant="subtitle">A ranked list of players and scores.</Text>
        </ListRow>
      </Canvas>
      <Section title="Submit">
        <Text>Submitting creates a Forge draft and hands it to the normal review flow.</Text>
        <Button label="Submit as draft" action={submitCanvasDraft} />
      </Section>
      <Section title="AI chat">
        <Text>
          Describe what you want in natural language and the AI generates the structure — it appears on the
          canvas for refinement by chat or visually.
        </Text>
        <Button label="Open AI chat" action={openBuilderChat} />
      </Section>
    </Stack>
  )
}
