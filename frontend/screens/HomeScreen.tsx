/**
 * Programme home.
 *
 * The review queue at a glance (the five most recent drafts awaiting
 * review, record-backed) and the programme sections. Data comes from
 * record bindings — the screen takes no props and the host owns
 * fetching: the queue preview is a `useRecords` binding over Forge
 * drafts, and every section is a `Row` with a declared
 * `route.open` action. (Static rows are `Stack` / `Row`, not
 * `List` / `ListRow`: the MPS frontend gate's component vocabulary
 * has no `list` / `listRow` artifact types.)
 *
 * What the bounded language took away: the membership line and the
 * per-type counts were computed from host-injected props (the
 * developer board, my drafts) — there is no binding for aggregates,
 * so the counts are gone and membership is stated on the Enrolment
 * screen instead. The "needs attention" section depended on those
 * counts and is gone with them.
 */
import {Button, RecordList, Row, Section, Stack, Text, useRecords} from '@modula/product-ui'
import {openEnrolment, openPackages, openPublishers, openReleases, openResources, openReview, openReviews, openSettings, openSubmissions} from '../app/compiled-actions'
import {DraftRow} from '../components/DraftRow'

export function HomeScreen() {
  const reviewQueue = useRecords({id: 'reviewQueue', type: 'forge-draft', filterParam: 'filter', sortParam: 'sort', limit: 5})
  return (
    <Stack>
      <Section title="Builder">
        <Text>Run the Builder Programme: Forge drafts for every contribution type, the review queue, enrolments, publishers, releases and builder resources.</Text>
        <Text variant="subtitle">Security review first — a draft cannot be approved until its security review is passed.</Text>
        <Text variant="subtitle">Preview: Builder is not hosted or downloadable yet. These lists are declared bindings with no host data behind them, so an empty list proves nothing about Forge.</Text>
      </Section>
      <Section title="Review queue">
        <Text variant="subtitle">Drafts awaiting review, across all contribution types. Open the queue to filter, search and sort.</Text>
        <RecordList records={reviewQueue} action={openReview}>
          <DraftRow binding={reviewQueue} />
        </RecordList>
        <Button label="Open review queue" action={openReviews} />
      </Section>
      <Section title="Programme">
        <Stack>
          <Row action={openPackages}>
            <Text variant="title">Packages</Text>
            <Text variant="subtitle">The builder library: curated packages of ready-made components and blocks.</Text>
          </Row>
          <Row action={openReviews}>
            <Text variant="title">Review queue</Text>
            <Text variant="subtitle">Forge drafts awaiting review.</Text>
          </Row>
          <Row action={openSubmissions}>
            <Text variant="title">Submissions</Text>
            <Text variant="subtitle">My Forge drafts, by contribution type.</Text>
          </Row>
          <Row action={openEnrolment}>
            <Text variant="title">Enrolment</Text>
            <Text variant="subtitle">Programme membership, read-only. Enrolment is closed to third parties.</Text>
          </Row>
          <Row action={openPublishers}>
            <Text variant="title">Publishers</Text>
            <Text variant="subtitle">Publishers, namespaces and organisations.</Text>
          </Row>
          <Row action={openReleases}>
            <Text variant="title">Releases</Text>
            <Text variant="subtitle">Release jobs, read-only.</Text>
          </Row>
          <Row action={openResources}>
            <Text variant="title">Resources</Text>
            <Text variant="subtitle">The programme handbook, bundled with the module.</Text>
          </Row>
          <Row action={openSettings}>
            <Text variant="title">Settings</Text>
            <Text variant="subtitle">Builder settings.</Text>
          </Row>
        </Stack>
      </Section>
    </Stack>
  )
}
