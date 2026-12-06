/**
 * Resources — the programme handbook, bundled with the module.
 *
 * Static, first-party guidance: the programme guide, the contribution
 * types, the security review checklist, the submission checklist,
 * publishing and signing, the permissions guide, the review workflow,
 * the publishing checklist, troubleshooting, the glossary, and the
 * manifest reference. Nothing here is fetched from the server and
 * nothing here is user data.
 *
 * The resources are static bundled data, not server records, so the
 * screen renders them as literal sections — the bounded language has
 * no iteration over a data array. The kind filter and the search box
 * were view-local state and are gone with them; the whole handbook is
 * shown, grouped by resource. Opening one resource (the old
 * selected-detail view) was view-local selection state and is gone
 * too — the body is shown inline under its title instead.
 *
 * GENERATED from frontend/lib/resources.ts (BUILDER_RESOURCES) — do not
 * edit the sections by hand; regenerate them when the handbook changes.
 * The compile test asserts the compiled Resources view contains every
 * resource title, so a stale screen fails the build.
 */
import {Section, Stack, Text} from '@modula/product-ui'

export function ResourcesScreen() {
  return (
    <Stack>
      <Section title="The Builder Programme">
        <Text variant="subtitle">{"What the programme is, who it is for, and how a contribution goes from draft to published."}</Text>
        <Text>{"The Builder Programme is how contributions reach Modula: modules, games, plugins, extensions, panels and more.\n\nEvery contribution goes through Forge — one submission and review pipeline for every type.\n\nThe path is: draft → generate → validate → submit for review → security review → content review → approve → signing → publish.\n\nFirst-party contributions (Andrei / Modula) and third-party contributions (later, when enrolment opens) go through the same pipeline. There is no shortcut around the security review.\n\nEnrolment in the programme is currently closed to third parties. The module shows enrolment status; it never enrols anyone."}</Text>
      </Section>
      <Section title="Contribution types">
        <Text variant="subtitle">{"Modules, games, plugins, extensions, panels — what each type is and how its pipeline differs."}</Text>
        <Text>{"Module — a managed package in the Product Hub (the pipeline as it exists today).\n\nGame — a Gubic game package. Games go through Forge on the same path as modules; the packaging template and the runtime-adapter check are game-specific.\n\nPlugin — a record-hook plugin. The review checks the hook target exists and the plugin only touches what it declares.\n\nExtension — a browser extension or panel extension. The review checks the extension manifest and host capabilities.\n\nPanel — a Product Hub panel. The review checks the surface and placement.\n\nThe review flow is the same for every type. What differs is the packaging template and the type-specific checks — never the pipeline."}</Text>
      </Section>
      <Section title="Security review checklist">
        <Text variant="subtitle">{"The standard checklist every submission is reviewed against before it can be approved."}</Text>
        <Text>{"- Static scan clean: No eval / new Function / dynamic code execution, no obfuscated payloads, no hidden network calls. (Automated scan — server follow-up; until it exists the reviewer reads the diff.)\n- Permissions match what the code does: Every declared permission is actually needed, and the code asks for nothing it did not declare.\n- No remote executable code: No code fetched and executed at runtime; all executable code is inside the signed package.\n- Source provenance verified: The package hash matches the source repository commit, and the commit is from the claimed publisher.\n- No data exfiltration: No user data sent anywhere the manifest does not declare — no credentials, tokens, contacts or content leaving the device undeclared.\n- Signing identity correct: The package is signed by the publisher it claims, with an active signing identity."}</Text>
      </Section>
      <Section title="Submission checklist">
        <Text variant="subtitle">{"Before submitting a draft for review: what must be true."}</Text>
        <Text>{"- The draft is generated (Forge codegen ran clean) and validated.\n- The version is a real semver and the identifier is a lowercase reverse-domain id.\n- The permissions list is complete and every permission has a reason.\n- The source repository is named and the commit exists.\n- The package hash matches the source commit.\n- You have read the security review checklist and know what the reviewer will check."}</Text>
      </Section>
      <Section title="Publishing and signing">
        <Text variant="subtitle">{"What happens after approval: the signing ceremony and the publish step — and what this module never does."}</Text>
        <Text>{"Approval is not publishing. After a draft is approved, it goes to the signing ceremony, then to publish.\nThis module never holds a signing key and never submits a publish on its own. Publishing stays in the publisher console and the Forge flow, with the signing ceremony in between.\nA draft's approval is single-use and bound to the package hash. Change the package and the approval no longer applies — submit again.\nRelease jobs are visible read-only in this module (Releases screen); sign, publish, cancel and resume stay in the publisher console."}</Text>
      </Section>
      <Section title="Permissions guide">
        <Text variant="subtitle">{"What permissions exist, how to declare them, and why every permission needs a reason."}</Text>
        <Text>{"A permission is something the contribution asks the host for — for example routes:register (register host routes), functions:register (register declarative actions), settings:read (read installation settings), or widgets:register (offer a home-screen widget).\n\nDeclare every permission the package needs, and give each one a reason in plain words: what it does and why the contribution cannot work without it. A permission without a reason is not accepted.\n\nThe reviewer checks the declared permissions against what the code actually does (security checklist: \"Permissions match what the code does\"). If the code asks for something it did not declare, or declares something it does not need, the review fails.\n\nKeep the list minimal. Ask for the least the contribution needs — a long list with vague reasons is a reason to reject."}</Text>
      </Section>
      <Section title="Review workflow">
        <Text variant="subtitle">{"Security review first, then content review, then the decision — how a draft moves through review."}</Text>
        <Text>{"1. Security review — the reviewer works through the standard checklist (static scan, permissions match, no remote code, provenance, no exfiltration, signing identity). A check the server does not emit yet is answered by hand from the diff, and the notes say so.\n\n2. Permissions — the reviewer reads the declared permissions (each with its reason) and flags any that need justification or look excessive. The permissions-match check cannot pass while flags are open.\n\n3. Content review — what the draft is (type, identifier, version, description), the package hash and template pin, and its review history.\n\n4. Decision — approve (only when the security review reads \"passed\") or reject (a reason is required). The attestation is carried in the approve reason sent to the server."}</Text>
      </Section>
      <Section title="Publishing checklist">
        <Text variant="subtitle">{"From approval to published: what must happen, in order."}</Text>
        <Text>{"- The draft is approved (security review passed, decision recorded).\n- The release goes to the signing ceremony. This module never holds a signing key; signing is external.\n- The signed release is published in the publisher console.\n- The approval is single-use and bound to the package hash. Change the package and the approval no longer applies — submit again.\n- The release appears in the Product Hub once the registry syncs it. If it does not appear, check the release job (Releases screen) and the registry entry."}</Text>
      </Section>
      <Section title="Troubleshooting">
        <Text variant="subtitle">{"Common validation errors and what they mean."}</Text>
        <Text>{"“Version is not a valid semver” — the version must be three numbers (major.minor.patch), for example 1.0.0. Pre-release tags are not accepted in a draft version.\n\n“Identifier is not a reverse-domain id” — the identifier must be lowercase, dot-separated, and start with a domain you control, for example digital.modula.example. Uppercase letters, spaces and underscores are not allowed.\n\n“A permission is missing a reason” — every declared permission needs a reason. Add the reason in the permissions editor; a blank reason is not accepted.\n\n“Approve requires a completed security review” — the security review must read “passed” before approval. Answer every checklist item; a fail anywhere makes the review failed, and an unanswered item keeps it pending.\n\n“Draft not found” — the draft may have been withdrawn, or the local record points at a draft the server no longer has. The local record is kept; the server row is not deleted by this module."}</Text>
      </Section>
      <Section title="Draft template">
        <Text variant="subtitle">{"A starter draft — copy the fields into New Submission and fill them in."}</Text>
        <Text>{"Identifier: digital.modula.example (reverse-domain, lowercase, dot-separated).\nVersion: 1.0.0 (semver, three numbers).\nType: module (or game, plugin, extension, panel, other).\nDescription: one or two sentences — what it does and who it is for.\nPermissions: one row per permission, each with a reason. For example routes:register — \"Register the module routes.\"\nSource repository: the repository the package is built from, for example https://github.com/modula-mod/modula-example."}</Text>
      </Section>
      <Section title="Glossary">
        <Text variant="subtitle">{"Draft, attestation, template pin, namespace, install code — the words the programme uses."}</Text>
        <Text>{"Draft — a Forge submission before it is published: the identifier, version, description, permissions and package, under review.\n\nAttestation — the security review record: the checklist answers, the notes, and who reviewed it. Approving requires a passed attestation.\n\nTemplate pin — the exact Forge packaging template (and version) the draft was generated with. It pins the build so the same input always produces the same package.\n\nNamespace — a publisher-owned identifier prefix (for example digital.modula). A namespace must be verified before a publisher can publish under it.\n\nInstall code — a code that grants an account access to install a product. Revoking a code stops new redemptions; existing grants keep working.\n\nFork — a new draft made from an existing contribution, clearly attributed to the original. Forking copies the build into your own draft; the original is untouched."}</Text>
      </Section>
      <Section title="Module manifest reference">
        <Text variant="subtitle">{"The current manifest schema the Builder Module itself follows (v2, Standard 2.1.0)."}</Text>
        <Text>{"The module manifest is version 2, Standard 2.1.0. It accepts manifestVersion 1 or 2; V2 requires standardVersion 2.0.0 or 2.1.0 and sectionVersions covering exactly the 45 Standard 2.0 section names.\n\nThe checksum is sha256 over the stable JSON (keys sorted recursively) with integrity.manifestSha256 blanked.\n\nOpening experience (splash, intro, tutorial) is a separate, designed schema that has not landed in the server repo yet. This module does not add opening fields until it does — see docs/contribution-types-and-security-review.md."}</Text>
      </Section>
    </Stack>
  )
}
