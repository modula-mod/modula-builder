# Builder Module — Report

**Module:** `digital.modula.builder` 1.0.0 — the Builder Programme as a
first-party module, openable from the Product Hub.
**Location:** `~/workspace/builder-module/`
**Status:** built and verified locally. Not pushed, not published, not
merged, not deployed. No GitHub repo exists yet.
**Survey base:** server main `c9873127` (Forge, developers, publisher
routes; the Builder page; Vault Notes as the reference module). Server
main has since moved to `4cf287e6` (PR #346, Dockerfile) — an infra change
that does not touch the Forge/developer routes this module depends on.

## Design

### What it is

The Builder Programme's own UI, as a module instead of only the Builder
page (`notifications-web/builder.html`). Programme home, the Forge review
queue, submissions, enrolment status, publishers, releases and builder
resources — eleven screens, nine declarative functions, one widget.

### The two decisions that changed the scope (Andrei, 2026-12-04 12:13–12:14)

**1. Forge is the universal pipeline — all contribution types.**
Andrei decided Forge should handle MORE: games, plugins, extensions,
panels, modules, and more. Forge is the universal submission/review
pipeline for ALL contribution types, not just modules. This resolves the
linkage audit's Forge↔Gubic gap (games used a separate unlinked flow):
**games go through Forge**, on the same submission → review → approve →
publish path as modules.

What changed in the module:

- Every draft carries a `contributionType` (`module` | `game` | `plugin` |
  `extension` | `panel` | `other`) and a type-specific `contributionId`
  (`src/types.ts`). For modules the contributionId is the moduleId.
- The review queue filters by type; the programme home shows one card per
  type with its counts; the NewSubmission form starts with the type picker
  (the type decides the identifier label and the packaging template).
- The review flow is the SAME for every type. What differs per type is
  the packaging template and the type-specific content checks — never the
  pipeline.
- The server's Forge is still module-shaped today: the client maps
  `contributionId` onto the server's `moduleId` field and records the type
  locally in the DraftStore (`settings.myDraftMeta`) until the server
  accepts `contributionType`. That is server follow-up 1 (below).

**2. Security / malicious-code review is a first-class step.**
Later, third-party users must be able to create their own modules, games,
plugins, etc. through this. Every third-party submission MUST be reviewed
— for malicious code, dangerous things, security. The security review is
a first-class step, not an afterthought.

What changed in the module:

- The review flow is three stages, in order: **security review →
  content review → decision**. The ReviewDetail screen renders the
  Security Review section FIRST.
- The standard checklist (`SECURITY_CHECKLIST`, six checks: static scan
  clean, permissions match what the code does, no remote executable code,
  source provenance verified, no data exfiltration, signing identity
  correct) is answered on the detail screen and recorded as an attestation
  (`schemas/security-review.schema.json`).
- Approving REQUIRES a passed security attestation, enforced in three
  places: the review-decision JSON Schema (`if`/`then` — `securityReviewed`
  must be `true` to approve), the API client (`decideReview` refuses to
  approve without `securityReview.status === 'passed'`), and the UI (the
  Approve button is disabled until the security review reads "passed").
  There is no way around it in the client.
- The attestation is carried in the approve reason sent to the server
  until the server has a dedicated security-review endpoint (follow-up 5).
- Third-party drafts are badged in the queue and filterable by submitter
  kind, so a reviewer sees at a glance which drafts need the fullest
  scrutiny. There is no first-party shortcut in the client.

The full design — taxonomy, per-type pipeline differences, the checklist,
the attestation, the future third-party path, and the server follow-ups —
is in `docs/contribution-types-and-security-review.md`.

### Hard boundaries (unchanged, and still in force)

- **Enrolment stays CLOSED to third parties.** The module shows enrolment
  status and never enrols anyone. No enrol button, no enrol screen, no
  code path calling `POST /v1/developer/programme/enrol`. Enforced
  mechanically: `tests/boundary.test.ts` fails the build if the string
  `programme/enrol` appears anywhere in `src/` or `frontend/` outside
  `src/boundary.ts` (the one file that names the forbidden path), and if
  an enrol-creating method is ever added to the API client.
- **Signing stays external.** The module never holds a signing key and
  never submits a publish on its own. Publish stays out of v1: the
  Submission detail shows status and a deep link to the signing ceremony.
- **No credentials.** Auth comes from the host (API origin + bearer
  token provider); the module never stores a token.
- **No record collections in v1.** The module declares no `records:`
  permissions — it does not read or write user content, only the
  programme's own admin and Forge rows through the API.
- **No opening fields yet.** The opening experience (splash / intro /
  tutorial) was designed separately and its schema patch has not landed
  in the server repo; the current manifest validator rejects unknown root
  keys. The hook points are recorded in
  `docs/contribution-types-and-security-review.md` §4 (splash on open,
  1.2 s, tap-to-skip; intro on first open; tutorial from Resources;
  feedback prompt default OFF; media through the Forge assets endpoint
  once it exists).

### Screens (11) and functions (9)

| Screen | Purpose |
|--------|---------|
| Home | Membership, review queue at a glance (counts by type), my submissions by type |
| Review queue | Drafts awaiting review, all types; filter by type and by submitter kind |
| Review (detail, sheet) | Security review first, then content, then the decision (approve gated) |
| Submissions | My drafts, by type; resolved one by one (no list endpoint yet) |
| New submission (sheet) | Type picker first, then identifier, version, name, permissions |
| Submission (detail, sheet) | Generate, validate, submit for review; publish note |
| Enrolment | Membership, read-only; admin list with approve/suspend |
| Publishers | Publishers, namespaces (verify), organisations, products, install codes (revoke) |
| Releases | Release jobs, read-only |
| Resources | The programme handbook, bundled (6 entries, incl. the security checklist) |
| Settings | Page sizes, review-queue type filter, enrolment display |

Functions: review approve (security attestation required) / reject,
enrolment approve / suspend, draft submit / generate / validate, code
revoke, namespace verify. Widget: the review queue.

### No native change needed (code)

The native runtime already renders modules (ModuleRegistry + Product UI
renderer; the host validates the module route and passes the relative
path). The Builder Module needs **no Swift change**. The follow-up is
packaging, not code: the compiled frontend artifact
(`frontend/frontend.manifest.json`, 11,633 bytes) must be bundled into
the iOS (and Android) app binaries at build time, and the Product Hub
lists the module from the registry (data-driven, no Product Hub code
change). The Mac is offline, so no native work was attempted.

## What is built

```
module.manifest.json        Canonical manifest (v2, Standard 2.1.0)
modula.module.json          Authoring manifest (Standard 2.1 shape)
modula.product.json         Product contract (MPS 1.0)
assets/icon.svg             The Builder mark (three stacked blocks, a B, on a dark tile)
schemas/                    11 JSON Schemas (settings, draft, review-decision,
                            security-review, enrolment, enrolment-decision,
                            code-id, install-code, namespace, publisher,
                            draft-id)
src/                        types.ts (domain + contribution types + security
                            checklist), boundary.ts (the enrolment boundary
                            as code), index.ts (module entry)
frontend/
  index.tsx                 Compiled MPS frontend definition (defineFrontend)
  app/                      routes.ts, screens.ts, actions.ts, navigation.ts,
                            context.ts, compiled-actions.ts (declared actions)
  lib/                      api.ts (typed client, security gate, type mapping),
                            drafts.ts (DraftStore), routes.ts, resources.ts,
                            new-submission.ts (form rules)
  screens/                  The 14 screens, all compiled to IR — builder +
                            builder-chat compile through the ui.canvas@1 /
                            ai.generate@1 host capabilities
  components/               StatusPill, ContributionTypePill,
                            SubmitterBadge, DraftRow, SecurityReviewSection
  frontend.manifest.json    The emitted declarative artifact (deterministic)
  compiled-frontend.json    The compiled MPS frontend IR (deterministic)
scripts/                    validate-manifest.mjs (ported registry validator),
                            stamp-manifest-checksum.mjs, build-frontend-manifest.mjs,
                            verify-frontend-architecture.mjs, verify-release.mjs
tests/                      98 vitest tests (manifest, boundary, API client,
                            frontend registries, compiled frontend IR, DraftStore,
                            fork, builder)
docs/                       contribution-types-and-security-review.md
README.md, LICENSE, SECURITY.md, PRIVACY.md
```

## What is verified

All run locally 2026-12-04 ~12:27, after the two scope decisions were
applied:

| Check | Result |
|-------|--------|
| `npm run typecheck` (`tsc --noEmit`, strict) | **Clean, 0 errors** |
| `npm test` (vitest) | **41/41 passed** (5 files) — incl. the security-gate tests (approve refused without a passed review; attestation carried in the reason), the boundary tests, the DraftStore tests, the registry-consistency tests |
| `npm run manifest:validate` (ported registry validator + ajv schema compile, formats enforced) | **59/59 checks passed** |
| `npm run build` (tsc emit + frontend manifest + architecture guard + checksum stamp) | **85/85 architecture checks passed**; frontend artifact 11,633 bytes |
| Checksums (stable JSON, sha256, integrity blanked) | Canonical manifest `17c6d625…a808`; authoring manifest `7a0e6b1b…9d71`; icon `ac0f0618…fc90f`; frontend artifact `3d16e751…7afe` — all stamped into the manifests and `modula.product.json` provenance |
| `node scripts/verify-release.mjs` | **7/10 — the 3 failures are exactly the expected packaging items** (unbound source commit ×2, product-ui still the stand-in). See below. |

No repo was created, nothing was pushed, published, merged or deployed.
No runtime execution-risk notice fired during this build.

## Phase B — real product-ui migration (2026-12-06)

The frontend is migrated from the local stand-in vocabulary to the real
`@modula/product-ui` 1.0.0 (compiler-only, bounded language) with the
Phase A interactive vocabulary from `modula-product-standard` PR #12
(`List` / `ListRow`, `Detail` → `section`, `Text variant`,
`RouteDeclaration` / `RedirectDeclaration`). This migration depends on
that PR being merged first — the extension vocabulary is not in
`modula-product-standard` main yet.

**What changed:**

- `package.json` points at the real package,
  `file:../modula-product-standard/packages/product-ui` (same as Vault
  Notes); `vendor/product-ui` is deleted. The sibling is expected at
  `../modula-product-standard` next to this repo.
- `frontend/index.tsx` is now the compiled `defineFrontend` definition
  (default export), in the real shape: `screens: ProductScreen[]` from
  `screen()`, `settings: {viewId}`, `capabilities: {required[],
  optional[]}`, `platformRequirements` only `ios | android | web`,
  the accessibility declaration object. The old runtime entry
  (`createBuilderFrontend` + `BuilderApp.tsx`) is gone; the host loads
  `frontend/compiled-frontend.json` and builds its session with
  `createAppContext` (`frontend/app/context.ts`).
- All 14 screens compile to IR (14 routes, 14 views, 37 actions —
  13 `route.open`, 9 `function.invoke` matching the manifest functions
  one for one, 13 `capability.invoke`, 1 `record.create`, 1
  `settings.update`). Callbacks are
  gone: navigation is `route.open`, mutations are `function.invoke`,
  lists are `useRecords` / `useRecord` bindings with `RecordList` /
  `RecordRow`, filters are `Filter` + `filterParam`, search is `Search`,
  forms are `useForm` + `Field`. The stepped new-submission wizard is
  one form; the security review is a form draft sent with the decision
  (the approve gate stays in the host function). Record types the host
  must serve: `forge-draft`, `enrolment`, `publisher`, `organisation`,
  `developer-product`, `install-code`, `release-job`.
- The builder canvas and the AI chat compile through the versioned host
  capabilities (`ui.canvas@1` / `ai.generate@1`, admitted in
  modula-product-standard with a neutral fixture): the canvas is a
  `Canvas` node over a `useCapability` project binding with the
  `BLOCK_KINDS` palette as `ListRow` rows (`addBlock` actions) and a
  `submitDraft` action; the chat is a `useCapability` conversation
  binding plus a `useForm` prompt and a `capability.invoke` `generate`
  action that applies the plan to the canvas project. Both capabilities
  are declared optional, so the module loads on hosts without them. The
  previous runtime implementation is preserved in git history at
  `e67a063`; its pure logic (`frontend/lib/builder.ts`,
  `frontend/lib/ai-provider.ts`) stays tested.
- `tsconfig.json` is `module: ESNext` + `moduleResolution: Bundler`:
  the compiler only resolves extensionless relative imports, which
  NodeNext resolution forbids; the compiled files use extensionless
  imports, everything else keeps `.js` imports.
- Tests: 98/98 (was 74). `tests/compiled-frontend.test.ts` (24 tests)
  compiles the TSX fresh with the real compiler and asserts the IR
  against the registries; the validation helpers moved to
  `frontend/lib/new-submission.ts` (the compiled screen cannot run
  them). The boundary test (enrolment closed, 5/5) still passes.

**Verified 2026-12-06 ~01:40:**

| Check | Result |
|-------|--------|
| `npm run typecheck` (`tsc --noEmit`, strict) | **Clean, 0 errors** |
| `npm test` (vitest) | **96/96 passed** (8 files) |
| `npm run build` (tsc + compile frontend + manifest + architecture guard + stamp) | **141/141 architecture checks passed**; compiled artifact 108,245 bytes (14 routes, 14 views, 37 actions); frontend artifact 12,986 bytes |
| `node scripts/verify-release.mjs` | **8/10 — the 2 failures are the expected packaging items** (unbound source commit ×2). The stand-in check passes. |

**Verified 2026-12-06 ~02:10 (host capabilities wiring):**

| Check | Result |
|-------|--------|
| `npm run typecheck` (`tsc --noEmit`, strict) | **Clean, 0 errors** |
| `npm test` (vitest) | **98/98 passed** (8 files) |
| `npm run build` (tsc + compile frontend + manifest + architecture guard + stamp) | **141/141 architecture checks passed**; compiled artifact 108,245 bytes (14 routes, 14 views, 37 actions) |
| `node scripts/verify-release.mjs` | **8/10 — the 2 failures are the expected packaging items** (unbound source commit ×2) |
| MPS validation of the compiled IR (new rules MPS-FRONTEND-158–166) | **No new diagnostics** — the re-scoped artifact produces exactly the same 30 pre-existing MPS-FRONTEND-100 diagnostics (resources-view long texts) as the dbfbac0 artifact |

**Known limitations of the migration** (all documented in the screen
headers and the PR body): per-permission flagging, review history,
forking, the canvas project state, the chat message list, the home
counts, and the settings reset/draft-record display have no expression
in the bounded language and are out of the compiled screens until a
local-draft-state or fork capability exists. The screens render what
the language can express and say so where they cannot.

## What it needs to publish

1. **A repo.** Proposed: `modula-mod/modula-builder` (already named in
   the manifests' `source.repository`; the repo does not exist yet). Create
   it, push this package, and re-cut the manifests with the real commit:
   the `source.commit` (40 zeros today) and `modula.product.json`
   `source.commit` / `release.provenance.sourceCommit` /
   `frontendCommit` must be filled, then re-stamp the checksums and
   re-verify. The release tag is `digital.modula.builder-v1.0.0`, the asset
   `digital.modula.builder-1.0.0.tgz`.
2. **The real `@modula/product-ui` — DONE in Phase B (2026-12-06, below).**
   The local stand-in (`file:./vendor/product-ui`) is replaced by the real
   compiler package (`file:../modula-product-standard/packages/product-ui`,
   as Vault Notes does) and the build compiles the frontend to MPS IR.
   `verify-release` is 8/10 now; only the unbound source commits remain.
3. **Forge review.** Submit the module through Forge itself (draft →
   generate → validate → submit → security review → approve), like any
   other contribution. The module's own release is reviewed through the
   normal Forge gate, not by itself.
4. **Signing ceremony.** The module is first-party; its release is signed
   through the online signing ceremony (the module never holds a key).
   The signing identity and the release version (1.0.0) are the open
   packaging decisions; the release channel is `founder-alpha`.
5. **The deploy chain.** The module's registry entry only matters once it
   is published; publishing goes through the normal Forge publish path
   after approval + signing. No deploy is part of this task.

## Server follow-ups (for the Forge work, not this module)

Named in `docs/contribution-types-and-security-review.md`; each is a
separate piece of server work:

1. Forge drafts accept `contributionType` (and the per-type packaging
   templates: game `game.tgz`, plugin, extension, panel).
2. Review-queue filter server-side (`type`, `submitterKind`).
3. `GET /v1/forge/drafts` list endpoint (the module resolves its own
   drafts one by one until then).
4. Forge "Opening experience" section + `POST /v1/forge/drafts/:id/assets`
   (from the opening-experience design) — the module adds its opening
   block once the schema lands.
5. A dedicated security-review step (`POST
   /v1/admin/forge/reviews/:id/security-review`) storing the attestation
   in the insert-only review audit row, instead of carrying it in the
   approve reason.
6. An automated static scan on every Forge submission at ingest (the
   `eval` / `new Function` scan the server already runs on game packages),
   returned with the draft so the reviewer sees a result instead of
   `unavailable`.
7. The third-party bar: a third-party draft cannot be approved without a
   security attestation from a different reviewer than the submitter
   (no self-review).
8. The decisions still owed before third-party enrolment opens: who may
   enrol and how (self-service / invitation codes / admin-approved),
   publisher verification for third parties, and the third-party review
   bar beyond security (probationary period, first-submission manual
   review, permission limits).

## Open questions for Andrei

- The repo name `modula-mod/modula-builder` (proposed, not created) and
  the release version 1.0.0.
- Server follow-ups 1–8 above — which to build first (the
  `contributionType` field and the per-type templates unblock games
  through Forge; the security-review endpoint and the automated scan
  unblock the third-party path).
- The Forge↔Gubic decision is settled (games go through Forge); the
  remaining Gubic question is the per-type game template, not the pipeline.
