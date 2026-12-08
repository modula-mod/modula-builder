/**
 * Declared actions for the compiled frontend.
 *
 * Every behaviour a compiled screen offers is a declared `action()` —
 * the bounded language has no callbacks, so there is no `onPress` and
 * no `navigate()` anywhere in the compiled screens. Navigation is
 * `route.open` (only to declared product-local routes); mutations are
 * `function.invoke` against the manifest's nine functions (the same
 * ids as `frontend/app/actions.ts`); creating a draft is
 * `record.create` with the new-submission form draft as its input.
 *
 * The review-approve action keeps its security-review gate in the
 * host function, not in the UI: the screen sends the security-review
 * form draft (`inputBinding: 'securityReview'`) with the decision, and
 * the host refuses to approve without a passed attestation.
 *
 * This module is compiler input only: `action()` throws at runtime,
 * so no test or build script imports it. The compiled entry
 * (`frontend/index.tsx`) lists the actions in `defineFrontend`, and
 * `tests/compiled-frontend.test.ts` asserts the compiled actions match
 * the registry in `frontend/app/actions.ts` one for one.
 */
import {action} from '@modula/product-ui'

/** Navigation — one `route.open` per compiled top-level section. */
export const openPackages = action({id: 'openPackages', family: 'route.open', label: 'Open packages', route: '/module/digital.modula.builder/packages'})
export const openReviews = action({id: 'openReviews', family: 'route.open', label: 'Open review queue', route: '/module/digital.modula.builder/reviews'})
export const openSubmissions = action({id: 'openSubmissions', family: 'route.open', label: 'Open submissions', route: '/module/digital.modula.builder/submissions'})
export const openNewSubmission = action({id: 'openNewSubmission', family: 'route.open', label: 'New submission', route: '/module/digital.modula.builder/submissions/new'})
export const openEnrolment = action({id: 'openEnrolment', family: 'route.open', label: 'Open enrolment', route: '/module/digital.modula.builder/enrolment'})
export const openPublishers = action({id: 'openPublishers', family: 'route.open', label: 'Open publishers', route: '/module/digital.modula.builder/publishers'})
export const openReleases = action({id: 'openReleases', family: 'route.open', label: 'Open releases', route: '/module/digital.modula.builder/releases'})
export const openResources = action({id: 'openResources', family: 'route.open', label: 'Open resources', route: '/module/digital.modula.builder/resources'})
export const openSettings = action({id: 'openSettings', family: 'route.open', label: 'Open settings', route: '/module/digital.modula.builder/settings'})

/** Row tap — open the draft's detail sheet for the row's record. */
export const openReview = action({id: 'openReview', family: 'route.open', label: 'Open review', route: '/module/digital.modula.builder/reviews/:draftId', recordParam: 'draftId'})
export const openSubmission = action({id: 'openSubmission', family: 'route.open', label: 'Open submission', route: '/module/digital.modula.builder/submissions/:draftId', recordParam: 'draftId'})

/** The nine manifest functions, as `function.invoke` actions. */
export const reviewApprove = action({id: 'digital.modula.builder.function.review.approve', family: 'function.invoke', label: 'Approve review (security review required)', functionId: 'review-approve', inputBinding: 'securityReview', recordIdBinding: 'draft', confirm: true})
export const reviewReject = action({id: 'digital.modula.builder.function.review.reject', family: 'function.invoke', label: 'Reject review', functionId: 'review-reject', inputBinding: 'securityReview', recordIdBinding: 'draft', confirm: true})
export const enrolmentApprove = action({id: 'digital.modula.builder.function.enrolment.approve', family: 'function.invoke', label: 'Approve enrolment', functionId: 'enrolment-approve', recordIdBinding: 'enrolments', confirm: true})
export const enrolmentSuspend = action({id: 'digital.modula.builder.function.enrolment.suspend', family: 'function.invoke', label: 'Suspend enrolment', functionId: 'enrolment-suspend', recordIdBinding: 'enrolments', confirm: true})
export const draftGenerate = action({id: 'digital.modula.builder.function.draft.generate', family: 'function.invoke', label: 'Generate draft', functionId: 'draft-generate', recordIdBinding: 'draft'})
export const draftValidate = action({id: 'digital.modula.builder.function.draft.validate', family: 'function.invoke', label: 'Validate draft', functionId: 'draft-validate', recordIdBinding: 'draft'})
export const draftSubmit = action({id: 'digital.modula.builder.function.draft.submit', family: 'function.invoke', label: 'Submit draft for review', functionId: 'draft-submit', recordIdBinding: 'draft', confirm: true})
export const codeRevoke = action({id: 'digital.modula.builder.function.code.revoke', family: 'function.invoke', label: 'Revoke install code', functionId: 'code-revoke', recordIdBinding: 'installCodes', confirm: true})
export const namespaceVerify = action({id: 'digital.modula.builder.function.namespace.verify', family: 'function.invoke', label: 'Verify namespace', functionId: 'namespace-verify', recordIdBinding: 'publishers'})

/** Create a Forge draft from the new-submission form draft. */
export const createDraft = action({id: 'createDraft', family: 'record.create', label: 'Create draft', recordType: 'forge-draft', inputBinding: 'newSubmission'})

/** Save the settings form draft (installation scope). */
export const saveSettings = action({id: 'saveSettings', family: 'settings.update', label: 'Save settings', inputBinding: 'builderSettings'})
