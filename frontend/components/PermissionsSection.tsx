/**
 * PermissionsSection — the permissions a draft declares, one row each.
 *
 * Lists every declared permission with its reason, so the reviewer can
 * read what the contribution asks for and why. Each row can be flagged
 * (the permission needs justification, or looks excessive) and unflagged.
 * Flagging is tied to the security checklist: the "permissions-match"
 * check cannot be passed while flags are open (see ReviewDetailScreen,
 * which passes `passDisabledFor` to SecurityReviewSection). The
 * attestation sent with approval carries the permissions summary
 * (declared / reviewed / flagged).
 *
 * A draft that declares no permissions says so honestly — it is not an
 * error, it is a claim the reviewer can check against the code.
 */
import {Button, Row, Section, Text} from '@modula/product-ui'
import type {DraftPermission} from '../../src/types.js'

export type PermissionsSectionProps = {
  permissions?: DraftPermission[] | undefined
  flags?: string[] | undefined
  onFlagsChange?: ((flags: string[]) => void) | undefined
  readonly?: boolean | undefined
}

export function PermissionsSection(props: PermissionsSectionProps) {
  const permissions = props.permissions ?? []
  const flags = props.flags ?? []
  const readonly = props.readonly ?? false

  function toggleFlag(permission: string): void {
    const next = flags.includes(permission) ? flags.filter((entry) => entry !== permission) : [...flags, permission]
    props.onFlagsChange?.(next)
  }

  return (
    <Section title="Permissions">
      <Text variant="subtitle">
        {permissions.length} declared, {permissions.length} reviewed, {flags.length} flagged.
      </Text>
      {permissions.length === 0 ? (
        <Text>
          No permissions declared. The reviewer checks this against the code — a contribution that asks the host for
          something it did not declare fails the permissions-match check.
        </Text>
      ) : (
        permissions.map((entry) => {
          const flagged = flags.includes(entry.permission)
          return (
            <Row key={entry.permission}>
              <Text variant="title">{entry.permission}</Text>
              <Text>{entry.reason || 'No reason given.'}</Text>
              <Text variant="subtitle">{flagged ? 'Flagged — needs justification.' : 'Reviewed.'}</Text>
              {!readonly && (
                <Button
                  title={flagged ? 'Unflag' : 'Flag'}
                  onPress={() => toggleFlag(entry.permission)}
                />
              )}
            </Row>
          )
        })
      )}
      {flags.length > 0 && (
        <Text variant="subtitle">
          The permissions-match check cannot pass while {flags.length} flag{flags.length === 1 ? '' : 's'}{' '}
          {flags.length === 1 ? 'is' : 'are'} open. Unflag a permission once its reason is accepted, or ask the
          submitter to justify it.
        </Text>
      )}
    </Section>
  )
}
