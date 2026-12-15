/**
 * Builder resources bundled with the module.
 *
 * Static, first-party guidance — the programme's own handbook. Nothing
 * here is fetched from the server, nothing here is user data, and nothing
 * here changes without a module release. The Resources screen renders
 * these; the review flow links to the security checklist from the
 * ReviewDetail screen.
 *
 * When the Forge "Opening experience" section lands, the intro/tutorial
 * entries here become the module's onboarding content (see
 * docs/contribution-types-and-security-review.md §4).
 */
import {SECURITY_CHECKLIST} from '../../src/types.js'

export type ResourceKind = 'guide' | 'checklist' | 'template' | 'reference'

export type BuilderResource = {
  id: string
  kind: ResourceKind
  title: string
  summary: string
  body: string
}

export const BUILDER_RESOURCES: BuilderResource[] = [
  {
    id: 'programme-guide',
    kind: 'guide',
    title: 'The Builder Programme',
    summary: 'What the programme is, who it is for, and how a contribution goes from draft to published.',
    body: [
      'The Builder Programme is how contributions reach Modula: modules, games, plugins, extensions, panels and more.',
      'Every contribution goes through Forge — one submission and review pipeline for every type.',
      'The path is: draft → generate → validate → submit for review → security review → content review → approve → signing → publish.',
      'First-party contributions (Andrei / Modula) and third-party contributions (later, when enrolment opens) go through the same pipeline. There is no shortcut around the security review.',
      'Enrolment in the programme is currently closed to third parties. The module shows enrolment status; it never enrols anyone.',
    ].join('\n\n'),
  },
  {
    id: 'contribution-types',
    kind: 'guide',
    title: 'Contribution types',
    summary: 'Modules, games, plugins, extensions, panels — what each type is and how its pipeline differs.',
    body: [
      'Module — a managed package in the Product Hub (the pipeline as it exists today).',
      'Game — a Gubic game package. Games go through Forge on the same path as modules; the packaging template and the runtime-adapter check are game-specific.',
      'Plugin — a record-hook plugin. The review checks the hook target exists and the plugin only touches what it declares.',
      'Extension — a browser extension or panel extension. The review checks the extension manifest and host capabilities.',
      'Panel — a Product Hub panel. The review checks the surface and placement.',
      'The review flow is the same for every type. What differs is the packaging template and the type-specific checks — never the pipeline.',
    ].join('\n\n'),
  },
  {
    id: 'security-review-checklist',
    kind: 'checklist',
    title: 'Security review checklist',
    summary: 'The standard checklist every submission is reviewed against before it can be approved.',
    body: SECURITY_CHECKLIST.map(
      (check) => `- ${check.label}: ${check.what}`,
    ).join('\n'),
  },
  {
    id: 'submission-checklist',
    kind: 'checklist',
    title: 'Submission checklist',
    summary: 'Before submitting a draft for review: what must be true.',
    body: [
      '- The draft is generated (Forge codegen ran clean) and validated.',
      '- The version is a real semver and the identifier is a lowercase reverse-domain id.',
      '- The permissions list is complete and every permission has a reason.',
      '- The source repository is named and the commit exists.',
      '- The package hash matches the source commit.',
      '- You have read the security review checklist and know what the reviewer will check.',
    ].join('\n'),
  },
  {
    id: 'publishing-and-signing',
    kind: 'guide',
    title: 'Publishing and signing',
    summary: 'What happens after approval: the signing ceremony and the publish step — and what this module never does.',
    body: [
      'Approval is not publishing. After a draft is approved, it goes to the signing ceremony, then to publish.',
      'This module never holds a signing key and never submits a publish on its own. Publishing stays in the publisher console and the Forge flow, with the signing ceremony in between.',
      'A draft\'s approval is single-use and bound to the package hash. Change the package and the approval no longer applies — submit again.',
      'Release jobs are visible read-only in this module (Releases screen); sign, publish, cancel and resume stay in the publisher console.',
    ].join('\n'),
  },
  {
    id: 'permissions-guide',
    kind: 'guide',
    title: 'Permissions guide',
    summary: 'What permissions exist, how to declare them, and why every permission needs a reason.',
    body: [
      'A permission is something the contribution asks the host for — for example routes:register (register host routes), functions:register (register declarative actions), settings:read (read installation settings), or widgets:register (offer a home-screen widget).',
      'Declare every permission the package needs, and give each one a reason in plain words: what it does and why the contribution cannot work without it. A permission without a reason is not accepted.',
      'The reviewer checks the declared permissions against what the code actually does (security checklist: "Permissions match what the code does"). If the code asks for something it did not declare, or declares something it does not need, the review fails.',
      'Keep the list minimal. Ask for the least the contribution needs — a long list with vague reasons is a reason to reject.',
    ].join('\n\n'),
  },
  {
    id: 'review-workflow',
    kind: 'guide',
    title: 'Review workflow',
    summary: 'Security review first, then content review, then the decision — how a draft moves through review.',
    body: [
      '1. Security review — the reviewer works through the standard checklist (static scan, permissions match, no remote code, provenance, no exfiltration, signing identity). A check the server does not emit yet is answered by hand from the diff, and the notes say so.',
      '2. Permissions — the reviewer reads the declared permissions (each with its reason) and flags any that need justification or look excessive. The permissions-match check cannot pass while flags are open.',
      '3. Content review — what the draft is (type, identifier, version, description), the package hash and template pin, and its review history.',
      '4. Decision — approve (only when the security review reads "passed") or reject (a reason is required). The attestation is carried in the approve reason sent to the server.',
    ].join('\n\n'),
  },
  {
    id: 'publishing-checklist',
    kind: 'checklist',
    title: 'Publishing checklist',
    summary: 'From approval to published: what must happen, in order.',
    body: [
      '- The draft is approved (security review passed, decision recorded).',
      '- The release goes to the signing ceremony. This module never holds a signing key; signing is external.',
      '- The signed release is published in the publisher console.',
      '- The approval is single-use and bound to the package hash. Change the package and the approval no longer applies — submit again.',
      '- The release appears in the Product Hub once the registry syncs it. If it does not appear, check the release job (Releases screen) and the registry entry.',
    ].join('\n'),
  },
  {
    id: 'troubleshooting',
    kind: 'guide',
    title: 'Troubleshooting',
    summary: 'Common validation errors and what they mean.',
    body: [
      '“Version is not a valid semver” — the version must be three numbers (major.minor.patch), for example 1.0.0. Pre-release tags are not accepted in a draft version.',
      '“Identifier is not a reverse-domain id” — the identifier must be lowercase, dot-separated, and start with a domain you control, for example digital.modula.example. Uppercase letters, spaces and underscores are not allowed.',
      '“A permission is missing a reason” — every declared permission needs a reason. Add the reason in the permissions editor; a blank reason is not accepted.',
      '“Approve requires a completed security review” — the security review must read “passed” before approval. Answer every checklist item; a fail anywhere makes the review failed, and an unanswered item keeps it pending.',
      '“Draft not found” — the draft may have been withdrawn, or the local record points at a draft the server no longer has. The local record is kept; the server row is not deleted by this module.',
    ].join('\n\n'),
  },
  {
    id: 'draft-template',
    kind: 'template',
    title: 'Draft template',
    summary: 'A starter draft — copy the fields into New Submission and fill them in.',
    body: [
      'Identifier: digital.modula.example (reverse-domain, lowercase, dot-separated).',
      'Version: 1.0.0 (semver, three numbers).',
      'Type: module, panel, game, plugin, extension or tool. There is no other, and a tab or widget is a surface a module declares, not a bare product.',
      'Template: a real Forge template for the type — module basic, records, dashboard, document or intelligence; the canvas generates basic only.',
      'Description: one or two sentences — what it does and who it is for.',
      'Permissions: one row per permission, each with a reason. For example routes:register — "Register the module routes."',
      'Source repository: the repository the package is built from, as a slug, for example modula-mod/modula-example, never a URL.',
    ].join('\n'),
  },
  {
    id: 'glossary',
    kind: 'reference',
    title: 'Glossary',
    summary: 'Draft, attestation, template pin, namespace, install code — the words the programme uses.',
    body: [
      'Draft — a Forge submission before it is published: the identifier, version, description, permissions and package, under review.',
      'Attestation — the security review record: the checklist answers, the notes, and who reviewed it. Approving requires a passed attestation.',
      'Template pin — the exact Forge packaging template (and version) the draft was generated with. It pins the build so the same input always produces the same package.',
      'Namespace — a publisher-owned identifier prefix (for example digital.modula). A namespace must be verified before a publisher can publish under it.',
      'Install code — a code that grants an account access to install a product. Revoking a code stops new redemptions; existing grants keep working.',
      'Fork — a new draft made from an existing contribution, clearly attributed to the original. Forking copies the build into your own draft; the original is untouched.',
    ].join('\n\n'),
  },
  {
    id: 'manifest-reference',
    kind: 'reference',
    title: 'Module manifest reference',
    summary: 'The current manifest schema the Builder Module itself follows (v2, Standard 2.1.0).',
    body: [
      'The module manifest is version 2, Standard 2.1.0. It accepts manifestVersion 1 or 2; V2 requires standardVersion 2.0.0 or 2.1.0 and sectionVersions covering exactly the 45 Standard 2.0 section names.',
      'The checksum is sha256 over the stable JSON (keys sorted recursively) with integrity.manifestSha256 blanked.',
      'Opening experience (splash, intro, tutorial) is a separate, designed schema that has not landed in the server repo yet. This module does not add opening fields until it does — see docs/contribution-types-and-security-review.md.',
    ].join('\n\n'),
  },
]

export function getResource(id: string): BuilderResource | undefined {
  return BUILDER_RESOURCES.find((resource) => resource.id === id)
}
