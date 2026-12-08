/**
 * Forking tests — a fork is a new contribution derived from a source,
 * clearly attributed to the original, and the original is untouched.
 */
import {describe, expect, it} from 'vitest'
import {deriveForkId, forkAttribution, forkDraftBody, forkProject} from '../frontend/lib/fork.js'
import type {ForgeDraft} from '../src/types.js'

const SOURCE: ForgeDraft = {
  draftId: '11111111-1111-4111-8111-111111111111',
  moduleId: 'digital.modula.games.orbit-arena',
  name: 'Orbit Arena',
  title: 'Orbit Arena',
  contributionType: 'game',
  contributionId: 'digital.modula.games.orbit-arena',
  version: '1.0.0',
  description: 'A space arena game.',
  status: 'published',
  permissions: [{permission: 'routes:register', reason: 'Register the game routes.'}],
}

describe('forking', () => {
  it('derives a fork id, and increments it when forking a fork', () => {
    expect(deriveForkId('digital.modula.games.orbit-arena')).toBe('digital.modula.games.orbit-arena-fork')
    expect(deriveForkId('digital.modula.games.orbit-arena-fork')).toBe('digital.modula.games.orbit-arena-fork-2')
    expect(deriveForkId('digital.modula.games.orbit-arena-fork-2')).toBe('digital.modula.games.orbit-arena-fork-3')
  })

  it('builds a fork draft body from the source', () => {
    const body = forkDraftBody(SOURCE)
    expect(body.contributionType).toBe('game')
    expect(body.contributionId).toBe('digital.modula.games.orbit-arena-fork')
    expect(body.version).toBe('0.1.0')
    expect(body.name).toBe('Orbit Arena (fork)')
    expect(body.description).toBe('A space arena game.')
    expect(body.permissions).toEqual([{permission: 'routes:register', reason: 'Register the game routes.'}])
    // The fork never inherits the source's status or approval.
    expect((body as {status?: string}).status).toBeUndefined()
  })

  it('attributes the fork to the original', () => {
    expect(forkAttribution(SOURCE)).toEqual({
      contributionType: 'game',
      contributionId: 'digital.modula.games.orbit-arena',
      name: 'Orbit Arena',
    })
  })

  it('builds a builder project from the source, with starter blocks', () => {
    const project = forkProject(SOURCE)
    expect(project.contributionType).toBe('game')
    expect(project.contributionId).toBe('digital.modula.games.orbit-arena-fork')
    expect(project.version).toBe('0.1.0')
    expect(project.name).toBe('Orbit Arena (fork)')
    expect(project.forkedFrom).toEqual({
      contributionType: 'game',
      contributionId: 'digital.modula.games.orbit-arena',
      name: 'Orbit Arena',
    })
    expect(project.blocks).toHaveLength(2)
    expect(project.blocks[0]!.kind).toBe('heading')
    expect(project.blocks[1]!.kind).toBe('text')
    // The project is a valid game build: it has a game canvas to add.
    expect(project.blocks.map((block) => block.kind)).not.toContain('game-canvas')
  })

  it('does not mutate the source', () => {
    const before = JSON.stringify(SOURCE)
    forkDraftBody(SOURCE)
    forkProject(SOURCE)
    expect(JSON.stringify(SOURCE)).toBe(before)
  })
})
