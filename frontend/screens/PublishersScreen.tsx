/**
 * Publishers — publishers, namespaces, organisations and install codes (admin).
 *
 * Four record lists: publishers, organisations, products and install
 * codes. Verify a namespace and revoke an install code are declared
 * `function.invoke` actions on their lists. Revoking a code stops new
 * redemptions; existing grants keep working. Issuing codes stays in
 * the Builder page / admin flow — this screen lists and revokes, it
 * does not issue.
 *
 * The namespaces are nested inside each publisher record; the bounded
 * language has no nested-list expression, so the verify action applies
 * to the publisher row and the host function resolves the unverified
 * namespace on it.
 */
import {RecordList, RecordRow, Section, Stack, Text, useRecords} from '@modula/product-ui'
import {codeRevoke, namespaceVerify} from '../app/compiled-actions'

export function PublishersScreen() {
  const publishers = useRecords({id: 'publishers', type: 'publisher', limit: 50})
  const organisations = useRecords({id: 'organisations', type: 'organisation', limit: 50})
  const products = useRecords({id: 'products', type: 'developer-product', limit: 50})
  const installCodes = useRecords({id: 'installCodes', type: 'install-code', limit: 50})
  return (
    <Stack>
      <Section title="Publishers">
        <RecordList records={publishers} actions={[namespaceVerify]}>
          <RecordRow binding={publishers}>
            <Text variant="title" binding={publishers} valuePath="displayName" />
            <Text variant="subtitle" binding={publishers} valuePath="publisherId" />
            <Text variant="subtitle" binding={publishers} valuePath="trustLevel" />
            <Text variant="subtitle" binding={publishers} valuePath="status" />
          </RecordRow>
        </RecordList>
      </Section>
      <Section title="Organisations">
        <RecordList records={organisations}>
          <RecordRow binding={organisations}>
            <Text variant="title" binding={organisations} valuePath="displayName" />
            <Text variant="subtitle" binding={organisations} valuePath="slug" />
            <Text variant="subtitle" binding={organisations} valuePath="memberCount" />
            <Text variant="subtitle" binding={organisations} valuePath="status" />
          </RecordRow>
        </RecordList>
      </Section>
      <Section title="Products">
        <RecordList records={products}>
          <RecordRow binding={products}>
            <Text variant="title" binding={products} valuePath="displayName" />
            <Text variant="subtitle" binding={products} valuePath="productId" />
            <Text variant="subtitle" binding={products} valuePath="kind" />
            <Text variant="subtitle" binding={products} valuePath="state" />
          </RecordRow>
        </RecordList>
      </Section>
      <Section title="Install codes">
        <RecordList records={installCodes} actions={[codeRevoke]}>
          <RecordRow binding={installCodes}>
            <Text variant="title" binding={installCodes} valuePath="codeId" />
            <Text variant="subtitle" binding={installCodes} valuePath="status" />
            <Text variant="subtitle" binding={installCodes} valuePath="uses" />
          </RecordRow>
        </RecordList>
      </Section>
    </Stack>
  )
}
