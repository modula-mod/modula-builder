/**
 * Boundary tests — the hard boundary, enforced mechanically.
 *
 * Builder Programme enrolment stays CLOSED to third parties. The module
 * shows enrolment status and never enrols anyone. These tests fail the
 * build if an enrol call is ever added to the module source: the string
 * `programme/enrol` may appear in exactly one place — `src/boundary.ts`,
 * the file that names the forbidden path so the rule itself is greppable.
 */
import {readdirSync, readFileSync, statSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'
import {ENROLMENT_CLOSED, FORBIDDEN_MODULE_ENDPOINTS, FORBIDDEN_PATH_NEEDLE} from '../src/boundary.js'
import {BuilderApi} from '../frontend/lib/api.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

describe('enrolment boundary', () => {
  it('enrolment is closed', () => {
    expect(ENROLMENT_CLOSED).toBe(true)
  })

  it('names the forbidden enrol endpoint', () => {
    expect(FORBIDDEN_MODULE_ENDPOINTS).toContain('POST /v1/developer/programme/enrol')
    expect(FORBIDDEN_PATH_NEEDLE).toBe('programme/enrol')
  })

  it('has no enrol call anywhere in src/ or frontend/ except boundary.ts', () => {
    const files = [
      ...walk(join(ROOT, 'src')),
      ...walk(join(ROOT, 'frontend')),
    ].filter((file) => (file.endsWith('.ts') || file.endsWith('.tsx')) && !file.endsWith('boundary.ts'))
    const offenders: string[] = []
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      if (text.includes(FORBIDDEN_PATH_NEEDLE)) offenders.push(file.slice(ROOT.length + 1))
    }
    expect(offenders).toEqual([])
  })

  it('has no enrol-creating method on the API client', () => {
    const methods = Object.getOwnPropertyNames(BuilderApi.prototype)
    // The only enrol-named methods are the admin ones that act on an
    // enrolment that already exists (list, approve/suspend). There is no
    // method that creates an enrolment — the enrol endpoint is never called.
    expect(methods).toContain('listEnrolments')
    expect(methods).toContain('setEnrolmentState')
    const creating = methods.filter((method) =>
      ['enrol', 'enroll', 'createEnrolment', 'enrolInProgramme'].includes(method),
    )
    expect(creating).toEqual([])
    expect('enrol' in BuilderApi.prototype).toBe(false)
  })

  it('has the Enrolment screen rendering status only (no enrol action in source)', () => {
    const screen = readFileSync(join(ROOT, 'frontend/screens/EnrolmentScreen.tsx'), 'utf8')
    expect(screen).toContain('Enrolment is closed')
    expect(screen).not.toContain(FORBIDDEN_PATH_NEEDLE)
  })
})
