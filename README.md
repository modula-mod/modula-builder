# Builder

The Builder Programme as a first-party Modula module — the programme's own
home in the Product Hub. Programme home, the Forge review queue, submissions,
enrolment status, publishers, releases and builder resources.

## What it is

Forge is the submission/review pipeline for the types its route accepts —
module, panel, game, plugin, extension and tool. There is no "other", and
a tab or widget is a surface a module declares, not a bare product. The
real generator templates, block palette and refusals live in
`frontend/lib/forge-contract.ts`, copied from the server. The canvas is a
preview: its blocks really generate only a module on the basic template.
The API client and form can also express a records module, an intelligence
module with a server function (API client only; the form collects no
execution mode) and a scratchpad panel on composer.media-panel. Every
other type or template — game, plugin, extension, tool, the other panels,
document and dashboard — is refused in words before any request until
Builder collects its typed specification. The released frontend stays declarative MPS; no host
executes React Native contribution source today.

**Builder is not working, hosted or downloadable.** The compiled screens
bind to record types nothing writes and functions no host executes, the
canvas and chat need host capabilities, and the source commit is unbound.
The screens now say that where a person would otherwise believe a list or
a create button.

The review flow has three stages, in order:

1. **Security review (first, mandatory).** Every submission is reviewed
   for malicious code, dangerous things and security, against the standard
   checklist (`SECURITY_CHECKLIST` in `src/types.ts`). A draft cannot be
   approved until the security review is passed — the Approve button is
   disabled until then, and the API client refuses to approve without a
   passed attestation.
2. **Content review.** Type-specific checks: does the package do what it
   claims, is the manifest honest, is the content appropriate.
3. **Decision.** Approve or reject, with a reason. Rejecting always
   requires a reason.

## Screens

| Screen | What it is |
|--------|-----------|
| Home | Membership, the review queue at a glance (counts by type), my submissions by type |
| Review queue | Drafts awaiting review, across all types; filter by type and by submitter kind; third-party drafts are badged |
| Review (detail) | One draft: security review first, then content, then the decision |
| Submissions | My Forge drafts, by contribution type |
| New submission | Start a draft — the contribution type comes first |
| Submission (detail) | One draft: generate, validate, submit for review; publish stays out of v1 |
| Enrolment | My membership, read-only |
| Publishers | Publishers, namespaces, organisations, install codes (admin) |
| Releases | Release jobs, read-only |
| Resources | The programme handbook, bundled with the module |
| Settings | Page sizes, the review-queue type filter, enrolment display |

## Hard boundaries

- **Enrolment stays closed.** The module shows enrolment status and never
  enrols anyone. There is no enrol button, no enrol screen and no code path
  that calls `POST /v1/developer/programme/enrol` — `tests/boundary.test.ts`
  fails the build if one is ever added. The future third-party submission
  path is designed in `docs/contribution-types-and-security-review.md`; it
  does not open enrolment today.
- **Signing stays external.** The module never holds a signing key and
  never submits a publish on its own. Publish stays out of v1: the
  Submission detail shows status and a deep link to the signing ceremony.
- **The module never holds credentials.** Auth comes from the host (API
  origin + bearer token provider); the module never stores a token and
  never forwards one except as its own API calls' Authorization header.

## Layout

```
module.manifest.json        Canonical manifest (v2, Standard 2.1.0)
modula.module.json          Authoring manifest (Standard 2.1 shape)
modula.product.json         Product contract (MPS 1.0)
assets/icon.svg             The Builder mark
schemas/                    JSON Schemas (settings, drafts, decisions, security review, …)
src/                        Domain types, the enrolment boundary, the module entry
frontend/
  index.tsx                 Compiled MPS frontend definition (defineFrontend — compiler input, not runtime code)
  app/                      Data registries: routes, screens, actions, navigation; compiled-actions (declared actions)
  lib/                      Typed API client, DraftStore, routes, bundled resources, new-submission rules
  screens/                  The 14 screens (12 compiled to IR + builder/chat pending a host capability)
  components/               DraftRow, pills, the security review form
  frontend.manifest.json    The compiled MPS frontend artifact at the MPS default
                            path (full MPS identity, bound in modula.product.json)
  builder-frontend.summary.json  The Builder-specific registry summary (built, deterministic)
scripts/                    Manifest validator, checksum stamper, frontend manifest
                            builder, architecture guard, release verifier
tests/                      vitest: manifest, boundary, API client, frontend, drafts
docs/                       Design: contribution types + security review
```

## Build, test, verify

```sh
npm install
npm run typecheck   # tsc --noEmit
npm test            # vitest
npm run build       # tsc + compile frontend + manifest + architecture guard + checksum stamp
npm run verify      # build + test + release verification
npm run manifest:validate   # the ported registry validator, standalone
```

`npm run verify` fails before packaging, on purpose: the source commit is
still the unbound placeholder. That is filled at packaging — see `REPORT.md`
§ "What it needs to publish". `@modula/product-ui` is the real package now
(`file:../modula-product-standard/packages/product-ui`); the frontend is
compiled to MPS IR by `scripts/compile-frontend.mjs` during the build.

## Design notes

- `docs/contribution-types-and-security-review.md` — the two decisions
  (Forge for all contribution types; security review as a first-class
  step), the future third-party path, and the opening-experience hook
  points (splash / intro / tutorial — designed separately, fields not
  added until the schema lands in the server repo).
- `REPORT.md` — design, what is built, what is verified, what it needs
  to publish, and the native follow-up (packaging, not code: the compiled
  frontend artifact must be bundled into the iOS/Android app binaries).
