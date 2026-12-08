/**
 * The AI provider interface — the pluggable model behind the AI chat.
 *
 * The chat UI and the generation flow call `generate` with the prompt,
 * the contribution type and the blocks already on the canvas, and get
 * back a plan (a summary and the blocks to add). The interface is the
 * contract; the model wiring is a separate decision. A provider can be
 * Nodus (on-device), a Moliboo, or an external model — none of them is
 * hard-coded here, and this module never holds a model key.
 *
 * `StubAiProvider` is the first implementation: a deterministic,
 * keyword-based generator that turns a description into blocks (a
 * "list" in the prompt becomes a list block, a "game" becomes a game
 * canvas, and so on). It is a placeholder that lets the flow work
 * end-to-end without a model — it is not a model, it does not call a
 * network, and it must be replaced by a real provider before the AI
 * chat is presented as intelligent. The chat screen says so.
 */
import type {AiBuildPlan, BuilderBlock, BuilderBlockKind, ContributionType} from '../../src/types.js'
import {BLOCK_KINDS, defaultBlockProps, newBlockId} from './builder.js'

export type AiGenerateRequest = {
  prompt: string
  contributionType: ContributionType
  existingBlocks: BuilderBlock[]
}

export type AiProvider = {
  /** A stable id for the provider (for example "stub", "nodus", "moliboo"). */
  readonly id: string
  /** The label shown in the chat ("Stub (placeholder)", "Nodus", …). */
  readonly label: string
  generate(request: AiGenerateRequest): Promise<AiBuildPlan>
}

const KEYWORDS: {words: string[]; kind: BuilderBlockKind}[] = [
  {words: ['heading', 'title', 'header'], kind: 'heading'},
  {words: ['text', 'paragraph', 'description', 'about'], kind: 'text'},
  {words: ['button', 'tap', 'action', 'cta'], kind: 'button'},
  {words: ['image', 'photo', 'picture', 'gallery'], kind: 'image'},
  {words: ['list', 'items', 'catalogue', 'catalog'], kind: 'list'},
  {words: ['card', 'tile'], kind: 'card'},
  {words: ['form', 'sign up', 'signup', 'contact', 'fields'], kind: 'form'},
  {words: ['stats', 'numbers', 'count', 'total'], kind: 'stats'},
  {words: ['chat', 'conversation', 'message'], kind: 'chat'},
  {words: ['game', 'play', 'playable', 'canvas'], kind: 'game-canvas'},
  {words: ['leaderboard', 'ranking', 'scores', 'high score'], kind: 'leaderboard'},
]

export class StubAiProvider implements AiProvider {
  readonly id = 'stub'
  readonly label = 'Stub (placeholder — not a model)'

  async generate(request: AiGenerateRequest): Promise<AiBuildPlan> {
    const prompt = request.prompt.toLowerCase()
    const allowed = new Set(BLOCK_KINDS.filter((entry) => entry.types.includes(request.contributionType)).map((entry) => entry.kind))
    const kinds: BuilderBlockKind[] = []
    for (const entry of KEYWORDS) {
      if (entry.words.some((word) => prompt.includes(word)) && allowed.has(entry.kind) && !kinds.includes(entry.kind)) {
        kinds.push(entry.kind)
      }
    }
    if (kinds.length === 0) {
      // A generic prompt gets a heading, a text block and a button.
      for (const kind of ['heading', 'text', 'button'] as BuilderBlockKind[]) {
        if (allowed.has(kind)) kinds.push(kind)
      }
    }
    const blocks: BuilderBlock[] = kinds.map((kind) => {
      const entry = BLOCK_KINDS.find((item) => item.kind === kind)
      return {id: newBlockId(), kind, label: entry?.label ?? kind, props: defaultBlockProps(kind)}
    })
    const summary = `Built ${blocks.length} block${blocks.length === 1 ? '' : 's'} from your description: ${blocks.map((block) => block.label).join(', ')}. Refine them on the canvas or ask for more.`
    return {summary, blocks}
  }
}

/** The provider the chat uses today. Replace this with the real
 *  provider (Nodus, a Moliboo, or an external model) when the model
 *  wiring is decided — the chat UI and the generation flow do not
 *  change. */
export const DEFAULT_AI_PROVIDER: AiProvider = new StubAiProvider()
