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
 * The canvas and the AI chat are `capability.invoke` actions against the
 * versioned host capabilities (`ui.canvas@1` for the palette and the
 * submit, `ai.generate@1` for chat-to-build): the host owns the canvas
 * project and the conversation, so the product declares the operations
 * (`addBlock` / `submitDraft` / `generate`) and the host executes them.
 * An `addBlock` action carries the new block's initial props in
 * `input.defaults.props` — the module's `defaultBlockProps` for the
 * kind, written literally because the bounded language cannot call
 * that function (its `switch` is outside what the compiler evaluates);
 * `tests/compiled-frontend.test.ts` asserts the literals match
 * `defaultBlockProps` one for one, so they cannot drift silently.
 * The host applies them verbatim and never invents props.
 * The module never names a model provider or holds a key.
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
export const openBuilder = action({id: 'openBuilder', family: 'route.open', label: 'Open builder', route: '/module/digital.modula.builder/builder'})
export const openBuilderChat = action({id: 'openBuilderChat', family: 'route.open', label: 'Open AI chat', route: '/module/digital.modula.builder/builder/chat'})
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

/**
 * Canvas palette — one `capability.invoke` `addBlock` per block kind.
 * The kinds and their per-type availability mirror `BLOCK_KINDS` in
 * `frontend/lib/builder.ts`; kinds available for every type omit
 * `types` (absent means all types). The host filters the palette rows
 * by the current project type and rejects an add the type cannot use.
 */
export const addHeading = action({id: 'addHeading', family: 'capability.invoke', label: 'Add heading', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'heading', props: {text: 'Section heading'}}}})
export const addText = action({id: 'addText', family: 'capability.invoke', label: 'Add text', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'text', props: {text: 'Write something here.'}}}})
export const addButton = action({id: 'addButton', family: 'capability.invoke', label: 'Add button', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'button', props: {label: 'Tap me', action: ''}}}})
export const addImage = action({id: 'addImage', family: 'capability.invoke', label: 'Add image', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'image', props: {caption: 'An image.'}}}})
export const addList = action({id: 'addList', family: 'capability.invoke', label: 'Add list', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'list', props: {items: 'First item\nSecond item'}}}})
export const addCard = action({id: 'addCard', family: 'capability.invoke', label: 'Add card', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'card', props: {title: 'Card title', body: 'Card body.'}}}})
export const addForm = action({id: 'addForm', family: 'capability.invoke', label: 'Add form', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'form', types: ['module', 'panel', 'extension', 'other'], props: {fields: 'Name\nEmail'}}}})
export const addStats = action({id: 'addStats', family: 'capability.invoke', label: 'Add stats', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'stats', types: ['module', 'game', 'panel', 'other'], props: {items: 'Users: 0\nGames: 0'}}}})
export const addChat = action({id: 'addChat', family: 'capability.invoke', label: 'Add chat', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'chat', types: ['module', 'panel', 'other'], props: {placeholder: 'Say something…'}}}})
export const addGameCanvas = action({id: 'addGameCanvas', family: 'capability.invoke', label: 'Add game canvas', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'game-canvas', types: ['game'], props: {title: 'Play'}}}})
export const addLeaderboard = action({id: 'addLeaderboard', family: 'capability.invoke', label: 'Add leaderboard', capability: 'ui.canvas@1', input: {defaults: {operation: 'addBlock', kind: 'leaderboard', types: ['game'], props: {items: 'Player one: 0'}}}})

/** Submit the canvas project as a Forge draft (host packages the project). */
export const submitCanvasDraft = action({id: 'submitCanvasDraft', family: 'capability.invoke', label: 'Submit as draft', capability: 'ui.canvas@1', input: {defaults: {operation: 'submitDraft'}}, confirm: true})

/**
 * Generate from the AI chat: the host routes the prompt form to its model
 * provider and applies the generated plan to the `project` canvas binding
 * on the same view. The module never names a provider or holds a key.
 */
export const generateFromChat = action({id: 'generateFromChat', family: 'capability.invoke', label: 'Send', capability: 'ai.generate@1', inputBinding: 'prompt', input: {defaults: {operation: 'generate', canvasBinding: 'project'}}})
