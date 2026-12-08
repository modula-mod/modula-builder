/**
 * Build — the visual builder canvas.
 *
 * NOT part of the compiled MPS frontend artifact. The canvas is a
 * drag-and-drop editor — pick a contribution type, add blocks from a
 * palette, arrange them, edit the selected block's properties, live
 * preview, submit as a Forge draft — which is local mutable state over
 * a structured project plus pointer interaction plus preview rendering.
 * No MPS 1.0 primitive covers it (see the product-ui extension design
 * doc, section 4.1): it is not a `Form`, not `useSettings`, and not a
 * `host-contribution`. It needs a versioned host capability (for
 * example `ui.canvas@1`, admitted through the generic capability
 * admission process) or a bounded local-draft-state model for the
 * language — a separate decision, not a vocabulary addition.
 *
 * Until that decision lands, this screen is a static notice in the
 * real vocabulary (it typechecks and compiles on its own) that is
 * deliberately NOT registered in the compiled `defineFrontend` in
 * `frontend/index.tsx`: the registry still declares the `builder`
 * route and screen, but the compiled artifact has no `builder` view.
 * The previous runtime implementation (visual canvas + AI chat wiring
 * against the stand-in vocabulary) is preserved in git history at
 * e67a063; the pure project logic it used lives on in
 * `frontend/lib/builder.ts` and stays tested.
 */
import {Section, Stack, Text} from '@modula/product-ui'

export function BuilderScreen() {
  return (
    <Stack>
      <Section title="Build">
        <Text>
          The visual builder canvas is not available in this build. It needs the ui.canvas@1 host capability, which
          is a separate decision from the product-ui vocabulary — the canvas is local mutable state over a structured
          project, and no MPS 1.0 primitive covers it.
        </Text>
        <Text variant="subtitle">
          Until the capability lands, start a draft from the Submissions screen instead — pick the contribution type,
          then the identifier, version, name and permissions.
        </Text>
      </Section>
    </Stack>
  )
}
