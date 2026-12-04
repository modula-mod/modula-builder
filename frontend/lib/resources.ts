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
