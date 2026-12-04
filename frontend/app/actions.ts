/**
 * The action registry (data).
 *
 * Mirrors the manifest's contributions.functions one for one: the same
 * nine declarative functions, the same input/output schema refs. The
 * screens call these through the API client; the registry is the
 * frontend's own record of what the module can do, used by the
 * frontend-manifest builder and by tests.
 *
 * The review-approve action requires the security attestation
 * (securityReviewed true) — the security review is the first step of the
 * review flow, and approving without it is refused both here and in the
 * client.
 */
export type BuilderAction = {
  id: string
  functionId: string
  title: string
  description: string
  inputSchemaRef: string
  outputSchemaRef: string
  mutating: boolean
}

export const BUILDER_ACTIONS: BuilderAction[] = [
  {
    id: 'digital.modula.builder.function.review.approve',
    functionId: 'review-approve',
    title: 'Approve review (security review required)',
    description:
      'Approve a Forge draft in the review queue. Requires a completed security / malicious-code review (securityReviewed true).',
    inputSchemaRef: 'schemas/review-decision.schema.json',
    outputSchemaRef: 'schemas/draft.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.review.reject',
    functionId: 'review-reject',
    title: 'Reject review',
    description: 'Reject a Forge draft in the review queue. A reason is required.',
    inputSchemaRef: 'schemas/review-decision.schema.json',
    outputSchemaRef: 'schemas/draft.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.enrolment.approve',
    functionId: 'enrolment-approve',
    title: 'Approve enrolment',
    description: 'Approve a pending programme enrolment.',
    inputSchemaRef: 'schemas/enrolment-decision.schema.json',
    outputSchemaRef: 'schemas/enrolment.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.enrolment.suspend',
    functionId: 'enrolment-suspend',
    title: 'Suspend enrolment',
    description: 'Suspend an active programme enrolment.',
    inputSchemaRef: 'schemas/enrolment-decision.schema.json',
    outputSchemaRef: 'schemas/enrolment.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.draft.submit',
    functionId: 'draft-submit',
    title: 'Submit draft for review',
    description: 'Submit an approved-ready Forge draft for review.',
    inputSchemaRef: 'schemas/draft-id.schema.json',
    outputSchemaRef: 'schemas/draft.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.draft.generate',
    functionId: 'draft-generate',
    title: 'Generate draft',
    description: 'Run Forge codegen for a draft.',
    inputSchemaRef: 'schemas/draft-id.schema.json',
    outputSchemaRef: 'schemas/draft.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.draft.validate',
    functionId: 'draft-validate',
    title: 'Validate draft',
    description: 'Run Forge validation for a draft.',
    inputSchemaRef: 'schemas/draft-id.schema.json',
    outputSchemaRef: 'schemas/draft.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.code.revoke',
    functionId: 'code-revoke',
    title: 'Revoke install code',
    description: 'Revoke an install code. Existing grants keep working; no new redemptions are possible.',
    inputSchemaRef: 'schemas/code-id.schema.json',
    outputSchemaRef: 'schemas/install-code.schema.json',
    mutating: true,
  },
  {
    id: 'digital.modula.builder.function.namespace.verify',
    functionId: 'namespace-verify',
    title: 'Verify namespace',
    description: 'Verify a publisher namespace.',
    inputSchemaRef: 'schemas/namespace.schema.json',
    outputSchemaRef: 'schemas/publisher.schema.json',
    mutating: true,
  },
]
