/**
 * Forking — take a published contribution and fork it into your own
 * draft, then remix and customize it in the builder.
 *
 * A fork is a NEW contribution derived from a source: the same type,
 * the source's description and permissions, a derived identifier (the
 * source id + "-fork", or "-fork-2", "-fork-3" when that is taken), the
 * name with " (fork)" appended, and version 0.1.0 — a fork starts
 * over. The fork is clearly attributed to the original (`forkedFrom`),
 * recorded in the DraftStore when the draft is created, and shown on
 * the draft's detail screen. The original is untouched: forking never
 * edits the source, and a fork never inherits the source's approval.
 *
 * Two ways to fork:
 * - **Fork** — create a new Forge draft from the source (via
 *   `forkDraftBody` + the API). The fork appears in My Submissions
 *   and goes through the normal generate / validate / submit flow.
 * - **Fork into builder** — make a builder project from the source
 *   (`forkProject`): the identity and the description, plus starter
 *   blocks (a heading with the name, a text block with the
 *   description) to remix on the canvas. The project is the working
 *   copy; submitting it creates the draft.
 */
import type {BuilderProject, ForgeDraft, ForgeDraftCreateBody} from '../../src/types.js'
import {createProject} from './builder.js'

/** The fork attribution recorded on a fork. A source without a
 *  recorded type forks as a module (the default type). */
export function forkAttribution(source: ForgeDraft): {
  contributionType: NonNullable<ForgeDraft['contributionType']>
  contributionId: string
  name?: string
} {
  return {
    contributionType: source.contributionType ?? 'module',
    contributionId: source.contributionId ?? source.moduleId,
    ...(source.name ?? source.title ? {name: source.name ?? source.title} : {}),
  }
}

/** Derive the fork's identifier from the source id. Appends "-fork",
 *  or increments the suffix when the id already ends in "-fork" (or
 *  "-fork-N"). */
export function deriveForkId(contributionId: string): string {
  const match = contributionId.match(/^(.*?)-fork(?:-(\d+))?$/)
  if (!match) return `${contributionId}-fork`
  const base = match[1]!
  const n = match[2] ? Number.parseInt(match[2], 10) + 1 : 2
  return `${base}-fork-${n}`
}

/** The create body for a forked draft. */
export function forkDraftBody(source: ForgeDraft): ForgeDraftCreateBody {
  const contributionId = deriveForkId(source.contributionId ?? source.moduleId)
  return {
    contributionType: source.contributionType ?? 'module',
    contributionId,
    version: '0.1.0',
    name: `${source.name ?? source.title ?? contributionId} (fork)`,
    description:
      source.description ??
      `Forked from ${source.contributionId ?? source.moduleId}. Remix and customize it in the builder.`,
    permissions: source.permissions ?? [],
  }
}

/** A builder project from a source draft — the working copy to remix
 *  on the canvas. The starter blocks carry the name and the
 *  description; the rest is built on the canvas or in the AI chat. */
export function forkProject(source: ForgeDraft): BuilderProject {
  const contributionId = deriveForkId(source.contributionId ?? source.moduleId)
  const name = `${source.name ?? source.title ?? contributionId} (fork)`
  const project = createProject(source.contributionType ?? 'module', name, contributionId, '0.1.0')
  const description =
    source.description ?? `Forked from ${source.contributionId ?? source.moduleId}.`
  return {
    ...project,
    description,
    forkedFrom: forkAttribution(source),
    blocks: [
      {id: `block-fork-heading`, kind: 'heading', label: 'Heading', props: {text: name}},
      {id: `block-fork-text`, kind: 'text', label: 'Text', props: {text: description}},
    ],
  }
}
