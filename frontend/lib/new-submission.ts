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
import {forgeTemplateError, forgeUngeneratableError, SOURCE_REPOSITORY_PATTERN} from './forge-contract.js'

export type NewSubmissionForm = {
  step: number
  contributionType: ContributionType
  template: string
  contributionId: string
  version: string
  name: string
  description: string
  sourceRepository: string
  collectionsText: string
  functionsText: string
  permissions: DraftPermission[]
  permissionsText: string
  /** Panel host surface; Forge confirms only composer.media-panel. */
  surface: string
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

/** The source repository is optional; when given it is a modula-mod
 *  slug, never a URL — that is the Forge route pattern, so an https
 *  address this form used to demand was refused by the server every
 *  time. */
export function isValidSourceRepository(value: string): boolean {
  const trimmed = value.trim()
  return !trimmed || SOURCE_REPOSITORY_PATTERN.test(trimmed)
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
    errors.push('Source repository must be a modula-mod slug such as modula-mod/modula-example, not a URL, or left blank.')
  }
  const templateError = forgeTemplateError(form.contributionType, form.template)
  if (templateError) errors.push(templateError)
  if (form.name.trim().length > 120) errors.push('The name is longer than 120 characters — Forge will refuse it.')
  if (form.description.trim().length > 1000) errors.push('The description is longer than 1,000 characters — Forge will refuse it.')
  if (form.contributionType !== 'module' && (form.collectionsText.trim() || form.functionsText.trim())) {
    errors.push(`Collections and functions belong to a module draft; Forge refuses them on a ${form.contributionType}. Clear those fields.`)
  }
  const template = form.template.trim()
  if (!templateError) {
    if (form.contributionType === 'module' && template === 'basic' && form.collectionsText.trim()) {
      errors.push('The basic template has no collections; use records, or clear the collections.')
    }
    if (form.contributionType === 'module' && template === 'intelligence') {
      // The form collects function ids only, never an execution mode, so
      // it cannot prove the server function intelligence requires.
      errors.push('The intelligence template requires at least one server function, and this form does not collect a function execution mode yet. Nothing is sent.')
    } else {
      const ungeneratable = forgeUngeneratableError(form.contributionType, template, {surface: form.surface})
      if (ungeneratable) errors.push(ungeneratable)
    }
  }
  if (form.surface.trim() && form.contributionType !== 'panel') {
    errors.push(`A host surface belongs to a panel draft; Forge refuses it on a ${form.contributionType}. Clear the surface.`)
  }
  if ((form.contributionType === 'panel' || form.contributionType === 'game') && form.permissions.length > 0) {
    errors.push(`A ${form.contributionType} declares no permissions in v1; remove them.`)
  }
  if (form.contributionType === 'extension' && form.permissions.length > 0) {
    errors.push('Extension permissions are MV3 strings (activeTab, storage, scripting, contextMenus), not permission-and-reason objects; Builder does not collect them yet.')
  }
  for (const entry of form.permissions) {
    if (!entry.permission.trim()) errors.push('A permission row has no permission.')
    else if (!entry.reason.trim()) errors.push(`Permission “${entry.permission}” needs a reason.`)
    else if (entry.reason.trim().length < 4) errors.push(`Permission “${entry.permission}” needs a real reason, not a word or two.`)
  }
  return errors
}

export const EMPTY_FORM: NewSubmissionForm = {
  step: 1,
  contributionType: 'module',
  template: 'basic',
  contributionId: '',
  version: '1.0.0',
  name: '',
  description: '',
  sourceRepository: '',
  collectionsText: '',
  functionsText: '',
  permissions: [],
  permissionsText: '',
  surface: '',
}
