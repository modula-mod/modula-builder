/**
 * Publishers — publishers, namespaces, organisations and install codes (admin).
 *
 * Read the programme's publishers and their namespaces, verify a
 * namespace, see organisations and products, and revoke an install code.
 * Revoking a code stops new redemptions; existing grants keep working.
 * Issuing codes stays in the Builder page / admin flow — this screen
 * lists and revokes, it does not issue.
 */
import {Button, List, Row, Section, Stack, Text} from '@modula/product-ui'
import type {AppContext} from '../app/context.js'
import type {ScreenState} from '../app/screens.js'
import type {DeveloperProduct, InstallCode, Organisation, Publisher} from '../../src/types.js'
import {ScreenShell} from '../components/ScreenShell.js'

export type PublishersScreenProps = {
  context: AppContext
  publishers?: Publisher[]
  organisations?: Organisation[]
  products?: DeveloperProduct[]
  codes?: InstallCode[]
  state?: ScreenState | 'ready'
  error?: string
  onChanged?: () => void
}

export function PublishersScreen(props: PublishersScreenProps) {
  const publishers = props.publishers ?? []
  const organisations = props.organisations ?? []
  const products = props.products ?? []
  const codes = props.codes ?? []

  async function verify(namespace: string): Promise<void> {
    await props.context.api.verifyNamespace(namespace)
    props.onChanged?.()
  }

  async function revoke(codeId: string): Promise<void> {
    await props.context.api.revokeCode(codeId)
    props.onChanged?.()
  }

  return (
    <ScreenShell state={props.state} error={props.error} emptyTitle="No publishers" emptyBody="No publishers are registered yet.">
      <Stack>
        <Section title="Publishers">
          <List>
            {publishers.map((publisher) => (
              <Row key={publisher.publisherId}>
                <Text variant="title">{publisher.displayName ?? publisher.publisherId}</Text>
                <Text variant="subtitle">
                  {publisher.publisherId}
                  {publisher.trustLevel ? ` · ${publisher.trustLevel}` : ''}
                  {publisher.status ? ` · ${publisher.status}` : ''}
                </Text>
                {(publisher.namespaces ?? []).map((namespace) => (
                  <Row key={namespace.namespace}>
                    <Text>{namespace.namespace}</Text>
                    <Text variant="subtitle">{namespace.verified ? 'Verified' : 'Unverified'}</Text>
                    {!namespace.verified && (
                      <Button title="Verify" onPress={() => void verify(namespace.namespace)} />
                    )}
                  </Row>
                ))}
              </Row>
            ))}
          </List>
        </Section>
        {organisations.length > 0 && (
          <Section title="Organisations">
            <List>
              {organisations.map((organisation) => (
                <Row key={organisation.organisationId}>
                  <Text>{organisation.displayName ?? organisation.slug ?? organisation.organisationId}</Text>
                  <Text variant="subtitle">
                    {organisation.memberCount ?? 0} member{(organisation.memberCount ?? 0) === 1 ? '' : 's'}
                    {organisation.status ? ` · ${organisation.status}` : ''}
                  </Text>
                </Row>
              ))}
            </List>
          </Section>
        )}
        {products.length > 0 && (
          <Section title="Products">
            <List>
              {products.map((product) => (
                <Row key={product.productId}>
                  <Text>{product.displayName ?? product.productId}</Text>
                  <Text variant="subtitle">
                    {product.kind ?? ''}{product.state ? ` · ${product.state}` : ''}
                  </Text>
                </Row>
              ))}
            </List>
          </Section>
        )}
        {codes.length > 0 && (
          <Section title="Install codes">
            <List>
              {codes.map((code) => (
                <Row key={code.codeId}>
                  <Text>{code.codeId}</Text>
                  <Text variant="subtitle">
                    {code.status}
                    {code.uses !== undefined ? ` · ${code.uses} use${code.uses === 1 ? '' : 's'}` : ''}
                  </Text>
                  {code.status === 'Active' && (
                    <Button title="Revoke" onPress={() => void revoke(code.codeId)} />
                  )}
                </Row>
              ))}
            </List>
          </Section>
        )}
      </Stack>
    </ScreenShell>
  )
}
