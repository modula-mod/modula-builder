/**
 * New-submission form rules — pure functions, no UI.
 *
 * These lived in `frontend/screens/NewSubmissionScreen.tsx` when the
 * screen was a runtime component. The compiled screen cannot run them
 * (the bounded language has no function calls from TSX, and the field
 * validation lives on the `FieldDefinition`s instead), so they live
 * here: the tests exercise them, and the host can reuse them for
 * server-side validation of the submitted form draft.
 */
import type {ContributionType, DraftPermission} from '../../src/types.js'

export type NewSubmissionForm = {
  step: number
  contributionType: ContributionType
  contributionId: string
  version: string
  name: string
  description: string
  sourceRepository: string
  collectionsText: string
  functionsText: string
  permissions: DraftPermission[]
  permissionsText: string
}

export function parsePermissions(text: string): {permission: string; reason: string}[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const separator = line.indexOf(':')
      if (separator < 0) return {permission: line, reason: ''}
      return {permission: line.slice(0, separator).trim(), reason: line.slice(separator + 1).trim()}
    })
    .filter((entry) => entry.permission.length > 0)
}

export function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/** A version is a semver: three numbers, major.minor.patch. */
export function isValidSemver(version: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(version.trim())
}

/** An identifier is a reverse-domain id: lowercase, dot-separated, at
 *  least two segments, each starting with a letter. Hyphens are allowed
 *  between alphanumerics (for example digital.modula.games.orbit-arena). */
export function isValidReverseDomainId(id: string): boolean {
  const segment = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*'
  return new RegExp(`^${segment}(\\.${segment})+$`).test(id.trim())
}

/** The source repository is optional; when given it must be an https URL. */
export function isValidSourceRepository(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return true
  try {
    return new URL(trimmed).protocol === 'https:'
  } catch {
    return false
  }
}

export function validateNewSubmissionForm(form: NewSubmissionForm): string[] {
  const errors: string[] = []
  if (!form.name.trim()) errors.push('Name is required.')
  if (!form.description.trim()) errors.push('Description is required.')
  if (!form.contributionId.trim()) errors.push('Identifier is required.')
  else if (!isValidReverseDomainId(form.contributionId)) {
    errors.push('Identifier is not a reverse-domain id (lowercase, dot-separated, for example digital.modula.example).')
  }
  if (!isValidSemver(form.version)) errors.push('Version is not a valid semver (three numbers, for example 1.0.0).')
  if (!isValidSourceRepository(form.sourceRepository)) {
    errors.push('Source repository must be an https URL, or left blank.')
  }
  for (const entry of form.permissions) {
    if (!entry.permission.trim()) errors.push('A permission row has no permission.')
    else if (!entry.reason.trim()) errors.push(`Permission “${entry.permission}” needs a reason.`)
  }
  return errors
}

export const EMPTY_FORM: NewSubmissionForm = {
  step: 1,
  contributionType: 'module',
  contributionId: '',
  version: '1.0.0',
  name: '',
  description: '',
  sourceRepository: '',
  collectionsText: '',
  functionsText: '',
  permissions: [],
  permissionsText: '',
}
