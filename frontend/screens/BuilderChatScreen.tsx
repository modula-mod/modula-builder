/**
 * AI chat to build — describe what you want, the AI builds it.
 *
 * The chat is the host's `ai.generate@1` capability: the conversation
 * lives in the host-owned `conversation` capability binding (messages as
 * rows, provider label and pending flag on the conversation itself), the
 * prompt is a `useForm` draft, and Send is a `capability.invoke`
 * `generate` action. The host routes the prompt, the canvas project's
 * contribution type, and its existing blocks to its model provider, and
 * applies the generated plan to the `project` canvas binding on this
 * view — the plan lands on the canvas for refinement by chat or visually.
 *
 * The module never names a provider and never holds a model key. With
 * no model provider the host reports the capability unavailable and the
 * view's `capabilityUnavailable` state renders — never a placeholder
 * presented as a model. The provider interface the previous runtime
 * implementation used (`frontend/lib/ai-provider.ts`, with the
 * deterministic keyword `StubAiProvider`) stays as tested library code
 * for the plan shape; it is not the chat's provider.
 */
import {Button, Field, Form, List, ListRow, Section, Stack, Text, useCapability, useForm} from '@modula/product-ui'
import {generateFromChat, openBuilder} from '../app/compiled-actions'

export function BuilderChatScreen() {
  const project = useCapability({id: 'project', capability: 'ui.canvas@1'})
  const conversation = useCapability({id: 'conversation', capability: 'ai.generate@1'})
  const prompt = useForm({id: 'prompt'})
  return (
    <Stack>
      <Section title="AI chat to build">
        <Text>
          Describe what you want and the AI generates the structure — it appears on the canvas for refinement
          by chat or visually.
        </Text>
        <Text binding={conversation} valuePath="providerLabel" variant="subtitle" />
      </Section>
      <Section title="Conversation">
        <List binding={conversation}>
          <ListRow>
            <Text binding={conversation} valuePath="role" variant="title" />
            <Text binding={conversation} valuePath="text" />
            <Text binding={conversation} valuePath="createdAt" variant="subtitle" />
          </ListRow>
        </List>
      </Section>
      <Form>
        <Section title="Ask">
          <Field
            binding={prompt}
            field={{id: 'prompt', type: 'multilineText', label: 'Describe what you want to build', placeholder: 'A notes module with a list, a form and a button.'}}
          />
          <Button label="Send" action={generateFromChat} />
        </Section>
      </Form>
      <Section title="Canvas">
        <Text>Refine the generated blocks on the canvas — move, edit or remove them by hand.</Text>
        <Button label="Back to the canvas" action={openBuilder} />
      </Section>
    </Stack>
  )
}
