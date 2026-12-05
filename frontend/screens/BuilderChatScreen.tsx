/**
 * AI chat to build — describe what you want, the AI builds it.
 *
 * A chat interface: describe the contribution in natural language and
 * the AI generates the structure (a plan — a summary and the blocks it
 * proposes), which appears on the canvas for refinement by chat or
 * visually. Ask for more, change what is there, or go back to the
 * canvas and move, edit or remove blocks by hand.
 *
 * The provider behind the chat is pluggable (see
 * `frontend/lib/ai-provider.ts`): the interface is `AiProvider`, so
 * Nodus, a Moliboo or an external model can plug in later. The model
 * wiring is a separate decision — no provider is hard-coded here, and
 * this module never holds a model key. The provider in use today is
 * named on this screen; the stub is a deterministic placeholder, not a
 * model, and it says so.
 */
import {Button, Field, List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import {BUILDER_PATHS} from '../lib/routes.js'
import {DEFAULT_AI_PROVIDER, type AiProvider} from '../lib/ai-provider.js'
import {applyAiPlan} from '../lib/builder.js'
import type {AiChatMessage, BuilderProject} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type BuilderChatScreenProps = {
  context: AppContext
  project?: BuilderProject
  onProjectChange?: (project: BuilderProject) => void
  messages?: AiChatMessage[]
  onMessagesChange?: (messages: AiChatMessage[]) => void
  prompt?: string
  onPromptChange?: (prompt: string) => void
  provider?: AiProvider
  state?: ScreenState | 'ready'
  error?: string
  navigate?: (path: string) => void
}

export function BuilderChatScreen(props: BuilderChatScreenProps) {
  const project = props.project
  const messages = props.messages ?? []
  const prompt = props.prompt ?? ''
  const provider = props.provider ?? DEFAULT_AI_PROVIDER

  async function send(): Promise<void> {
    if (!project || !prompt.trim()) return
    const now = new Date().toISOString()
    const userMessage: AiChatMessage = {
      id: `msg-${Date.now().toString(36)}-user`,
      role: 'user',
      text: prompt.trim(),
      createdAt: now,
    }
    const withUser = [...messages, userMessage]
    props.onMessagesChange?.(withUser)
    props.onPromptChange?.('')
    const plan = await provider.generate({
      prompt: prompt.trim(),
      contributionType: project.contributionType,
      existingBlocks: project.blocks,
    })
    const assistantMessage: AiChatMessage = {
      id: `msg-${Date.now().toString(36)}-assistant`,
      role: 'assistant',
      text: plan.summary,
      createdAt: new Date().toISOString(),
    }
    props.onMessagesChange?.([...withUser, assistantMessage])
    props.onProjectChange?.(applyAiPlan(project, plan))
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="No project yet" emptyBody="Start a project to open the AI chat.">
      <Stack>
        {project && (
          <>
            <Section title="AI chat to build">
              <Text>
                Describe what you want and the AI generates the structure — it appears on the canvas for refinement
                by chat or visually.
              </Text>
              <Text variant="subtitle">Provider: {provider.label}.</Text>
              {provider.id === 'stub' && (
                <Text variant="subtitle">
                  The stub is a deterministic placeholder, not a model — it turns keywords in your description into
                  blocks. The real model wiring (Nodus, a Moliboo, or an external model) is a separate decision.
                </Text>
              )}
              <Button title="Back to the canvas" onPress={() => props.navigate?.(BUILDER_PATHS.builder)} />
            </Section>
            <Section title={`Conversation — ${messages.length} message${messages.length === 1 ? '' : 's'}`}>
              {messages.length === 0 ? (
                <Text variant="subtitle">
                  No messages yet. Try “a notes module with a list and a form”, or “a game with a leaderboard”.
                </Text>
              ) : (
                <List>
                  {messages.map((message) => (
                    <Row key={message.id}>
                      <Text variant="title">{message.role === 'user' ? 'You' : 'AI'}</Text>
                      <Text>{message.text}</Text>
                      <Text variant="subtitle">{message.createdAt}</Text>
                    </Row>
                  ))}
                </List>
              )}
            </Section>
            <Section title="Ask">
              <Field
                label="Describe what you want to build"
                value={prompt}
                onChange={(value) => props.onPromptChange?.(value)}
                placeholder="A notes module with a list, a form and a button."
              />
              <Button title="Send" onPress={() => void send()} />
            </Section>
          </>
        )}
      </Stack>
    </ScreenShell>
  )
}
