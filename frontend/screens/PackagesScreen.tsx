/**
 * Packages — the builder library.
 *
 * Curated packages of ready-made components and blocks, bundled with
 * the module (first-party, curated). There is no third-party package
 * submission in v1. A package never executes code: a component is data
 * (a block kind + defaults), rendered through the product-ui
 * vocabulary.
 *
 * The packages are static bundled data, not server records, so the
 * screen renders them as literal `List` / `ListRow` rows — the
 * bounded language has no iteration over a data array. Search and the
 * type filter were view-local state and are gone with it; the whole
 * catalogue is shown, grouped by package.
 *
 * "Add to project" dropped a component into the canvas project — the
 * canvas is pending the `ui.canvas@1` host capability, so adding is
 * out of the compiled screen with it. The catalogue stays readable
 * here until the canvas lands.
 */
import {List, ListRow, Section, Stack, Text} from '@modula/product-ui'

export function PackagesScreen() {
  return (
    <Stack>
      <Section title="Packages">
        <Text>
          Curated packages of ready-made components — browse, pick one, and drop it into your build once the builder
          canvas lands.
        </Text>
      </Section>
      <Section title="UI blocks">
        <Text>The everyday building blocks: headings, text, buttons, images, lists and cards. For: module, game, plugin, extension, panel, other.</Text>
        <List>
          <ListRow>
            <Text variant="title">Section heading</Text>
            <Text variant="subtitle">A title for a section.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Paragraph</Text>
            <Text variant="subtitle">A paragraph of text.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Action button</Text>
            <Text variant="subtitle">An action the user taps.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Image with caption</Text>
            <Text variant="subtitle">An image with a caption.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Item list</Text>
            <Text variant="subtitle">A list of items, one per line.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Card</Text>
            <Text variant="subtitle">A card with a title and a body.</Text>
          </ListRow>
        </List>
      </Section>
      <Section title="Game components">
        <Text>What a game needs: the play area, the leaderboard and the numbers. For: game.</Text>
        <List>
          <ListRow>
            <Text variant="title">Game canvas</Text>
            <Text variant="subtitle">The play area of a game.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Leaderboard</Text>
            <Text variant="subtitle">A ranked list of players and scores.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Score stats</Text>
            <Text variant="subtitle">A row of numbers (counts, totals).</Text>
          </ListRow>
        </List>
      </Section>
      <Section title="Forms & chat">
        <Text>Input and conversation: forms to fill in and a chat panel. For: module, panel, extension, other.</Text>
        <List>
          <ListRow>
            <Text variant="title">Form</Text>
            <Text variant="subtitle">A form with fields the user fills in.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Chat panel</Text>
            <Text variant="subtitle">A conversation panel.</Text>
          </ListRow>
        </List>
      </Section>
      <Section title="Panel kit">
        <Text>Panels and dashboards: stats, lists and cards for a panel surface. For: panel, module, other.</Text>
        <List>
          <ListRow>
            <Text variant="title">Stats row</Text>
            <Text variant="subtitle">A row of numbers (counts, totals).</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Panel list</Text>
            <Text variant="subtitle">A list of items, one per line.</Text>
          </ListRow>
          <ListRow>
            <Text variant="title">Panel card</Text>
            <Text variant="subtitle">A card with a title and a body.</Text>
          </ListRow>
        </List>
      </Section>
    </Stack>
  )
}
