/**
 * AI chat to build — describe what you want, the AI builds it.
 *
 * NOT part of the compiled MPS frontend artifact. The chat keeps a
 * message list plus a prompt in local state and calls an async
 * provider that returns a plan applied to the project. The language
 * has no async calls, no message-list state, and no model invocation
 * (see the product-ui extension design doc, section 4.2). A chat would
 * need a versioned host capability (for example `ai.generate@1`) plus
 * a job binding for the async plan — and the provider wiring itself
 * (Nodus / Moliboo / external model, no model key in the module) is a
 * separate decision.
 *
 * Until those decisions land, this screen is a static notice in the
 * real vocabulary (it typechecks and compiles on its own) that is
 * deliberately NOT registered in the compiled `defineFrontend` in
 * `frontend/index.tsx`: the registry still declares the `builder-chat`
 * route and screen, but the compiled artifact has no `builder-chat`
 * view. The previous runtime implementation is preserved in git
 * history at e67a063; the provider interface it used lives on in
 * `frontend/lib/ai-provider.ts` and the plan logic in
 * `frontend/lib/builder.ts`, both still tested.
 */
import {Section, Stack, Text} from '@modula/product-ui'

export function BuilderChatScreen() {
  return (
    <Stack>
      <Section title="AI chat to build">
        <Text>
          The AI chat is not available in this build. It needs the ai.generate@1 host capability plus a provider
          decision (Nodus, a Moliboo, or an external model) — the language has no async calls, no message-list state,
          and no model invocation.
        </Text>
        <Text variant="subtitle">
          Until the capability lands, build visually from the Packages screen, or start a draft from Submissions.
        </Text>
      </Section>
    </Stack>
  )
}
