# Contribution types and security review

Design record for two decisions by Andrei (2026-12-04 12:13–12:14) and what
they change in the Builder Module. This is the module's design answer; the
server-side changes it names are follow-ups for the Forge work, not things
this module implements.

## 1. Forge is the universal pipeline — all contribution types

**Decision (Andrei, 2026-12-04 12:13:36, "up to you"):** Forge should
handle MORE — games, plugins, extensions, panels, modules, and more. Forge
is the universal submission/review pipeline for ALL contribution types, not
just modules.

**What it resolves:** the linkage audit (2026-12-04 12:10) found the
Forge↔Gubic gap MISSING — Forge was module-only and games used a separate
unlinked flow. That gap is closed by this decision: **games go through
Forge**, on the same submission → review → approve → publish path as
modules.

### The taxonomy

| Type | Identifier | What it is | Pipeline difference |
|------|-----------|------------|---------------------|
| `module` | moduleId (reverse-domain) | A managed package in the Product Hub | The pipeline as it exists today |
| `game` | game id (reverse-domain, e.g. `digital.modula.games.moliboo-hop`) | A Gubic game package | Game packaging template + runtime adapter check instead of the module template |
| `plugin` | plugin id | A record-hook plugin (see the plugin system) | Plugin host registration + hook target check |
| `extension` | extension id | A browser extension / panel extension | Extension manifest + host capability check |
| `panel` | panel id | A Product Hub panel | Panel surface + placement check |
| `other` | contribution id | Whatever comes next | The generic path; the type exists so the pipeline never has to be re-cut for a new kind |

The review flow is the SAME for every type (submit → security review →
content review → decision → publish). What differs per type is the
packaging template and the type-specific checks in the content review —
not the pipeline itself.

### What the module does today

- Every draft carries a `contributionType` and a type-specific
  `contributionId` (`src/types.ts`). For modules the contributionId is the
  moduleId.
- The review queue filters by type, and the programme home shows one card
  per type with its counts. A reviewer can work one type at a time.
- The NewSubmission form starts with the type picker: the type decides
  the identifier label (Module ID / Game ID / Plugin ID / …) and the
  packaging template the draft will use.
- Third-party submissions (when they exist) are badged by submitter kind
  in the queue, so a reviewer sees at a glance which drafts need the
  fullest scrutiny.

### What the server must add (follow-ups, not this module)

1. **Forge drafts accept `contributionType`.** Today the create body is
   module-shaped (`moduleId` …). The module maps `contributionId` onto
   `moduleId` and records the type locally in the DraftStore until the
   server accepts the field. Once the server accepts it, the client sends
   it and the local record becomes a cache.
2. **Per-type packaging templates.** Forge codegen emits the module
   template today. Games need the game packaging template (the Gubic
   `game.tgz` shape, runtime adapter, `moliboo.avatar` contract where it
   applies); plugins need the plugin template; extensions and panels need
   theirs. The template pin (`templatePin`) already exists on drafts —
   it should carry the per-type template.
3. **Review-queue filter server-side.** The module filters client-side
   today; the server endpoint should accept a `type` (and `submitterKind`)
   query so the queue scales.
4. **A `GET /v1/forge/drafts` list endpoint.** The module still resolves
   its own drafts one by one (no list endpoint exists). A list endpoint
   that returns `contributionType` per draft would let the Submissions
   screen show every type without the local record.

## 2. Security / malicious-code review is a first-class step

**Decision (Andrei, 2026-12-04 12:14:33):** later, third-party users must
be able to create their own modules, games, plugins, etc. through this.
Every third-party submission MUST be reviewed — for malicious code,
dangerous things, security. The security / malicious-code review is a
first-class step in the review flow, not an afterthought.

### The review flow (three stages, in order)

1. **Security review (first, mandatory).** The reviewer works through
   the standard checklist (`SECURITY_CHECKLIST` in `src/types.ts`) and
   records an attestation (`SecurityReview`: status, per-check results,
   notes, reviewer, time). A draft cannot be approved until this exists
   with status `passed`. There is no way to skip it in the UI: the
   ReviewDetail screen shows the Security Review section first, and the
   Approve button is disabled until the attestation is complete.
2. **Content / quality review.** The type-specific checks: does the
   package do what it claims, is the manifest honest, is the content
   appropriate for its age rating, does it meet the type's bar (for a
   game: does it play; for a plugin: does the hook target exist).
3. **Decision.** Approve or reject, with a reason. Rejecting always
   requires a reason. Approving requires the security attestation from
   stage 1; the attestation is carried in the reason sent to the server
   until the server stores it properly (see follow-up 5 below).

### The standard checklist

| Check | What the reviewer verifies |
|-------|------------------------------|
| Static scan clean | No `eval` / `new Function` / dynamic code execution, no obfuscated payloads, no hidden network calls |
| Permissions match what the code does | Every declared permission is actually needed; the code asks for nothing it did not declare |
| No remote executable code | No code fetched and executed at runtime; all executable code is inside the signed package |
| Source provenance verified | The package hash matches the source repository commit, from the claimed publisher |
| No data exfiltration | No user data sent anywhere the manifest does not declare — no credentials, tokens, contacts or content leaving the device undeclared |
| Signing identity correct | The package is signed by the publisher it claims, with an active signing identity |

A check can be `pass`, `fail`, `not-applicable`, or `unavailable`.
`unavailable` means the server does not emit that signal yet (for example
there is no automated static scan today) — the reviewer then answers it
by hand from the diff and says so in the notes. An `unavailable` that the
reviewer cannot answer by hand blocks approval: the attestation cannot be
`passed` while a check that matters is unanswered.

### What the module does today

- `schemas/security-review.schema.json` — the attestation shape.
- `schemas/review-decision.schema.json` — approving requires
  `securityReviewed: true` (enforced in the schema with `if`/`then`, and
  in the client: `decideReview` refuses to approve without a passed
  security review).
- `module.manifest.json` / `modula.module.json` — the review-approve
  function takes the security attestation as a required input.
- The ReviewDetail screen renders the Security Review section first,
  with the checklist, the notes field, and the Approve button gated on it.

### What the server must add (follow-ups, not this module)

5. **A dedicated security-review step.** `POST
   /v1/admin/forge/reviews/:id/security-review` (or equivalent) that
   stores the attestation in the review audit row, so it is not only
   carried in the approve reason text. The review row is insert-only
   audit — the attestation belongs there.
6. **An automated static scan.** The `eval` / `new Function` text scan
   the server already runs on game packages (see the Gubic survey) should
   run on every Forge submission at ingest, and its result should be
   returned with the draft so the reviewer sees `static-scan: pass/fail`
   instead of `unavailable`. Until then the reviewer reads the diff.
7. **A third-party bar.** When third-party submissions exist, the server
   should enforce that a third-party draft cannot be approved without a
   security attestation from a *different* reviewer than the submitter
   (no self-review), and that the attestation is recorded against the
   reviewer's account. The module already distinguishes first-party from
   third-party (`submitterKind`); the server rule is the enforcement.

## 3. The future third-party path (designed, not opened)

**Boundary (still in force):** Builder Programme enrolment stays CLOSED
to third parties for now. This section designs the path that opens later;
nothing in it opens enrolment today. The module never calls the enrol
endpoint (`src/boundary.ts`).

When Andrei opens it, the path is:

```
enrol (opens later, separate decision)
  → publisher + namespace claim (verified)
  → draft (any contribution type, through this module)
  → security review (mandatory, first-class, no exceptions for third-party)
  → content review
  → approve / reject (admin; no self-review)
  → signing ceremony (the module never holds a key)
  → publish
```

What the module already supports for that day:

- The Submissions screen is type-aware and works for any contributor
  with a publisher and a namespace; the NewSubmission form does not
  assume first-party.
- The review queue badges `submitterKind` and filters by it, so a
  reviewer can work the third-party queue separately.
- The security review is mandatory for approval regardless of kind —
  there is no first-party shortcut in the client, and the server rule in
  follow-up 7 adds the enforcement.
- The Enrolment screen is read-only status today; the day enrolment
  opens, it gains the enrol action — that is a deliberate, single, named
  change, not something the module can drift into.

What still needs a decision before that day:

- **Who may enrol, and how.** Open self-service, invitation codes only,
  or admin-approved applications. (The install-code machinery already
  exists and could carry invitations.)
- **Publisher verification for third parties.** Which namespaces a
  third-party publisher may claim, and what verification means for them.
- **The third-party review bar.** Beyond the security review: is there a
  probationary period, a first-submission manual review, a limit on
  permissions a third-party package may declare? These are product
  decisions for Andrei, not things to guess here.

## 4. Opening-experience hook points (splash / intro / tutorial)

The module opening experience was designed separately (2026-12-04 12:13,
report `~/workspace/module-opening-experience/REPORT.md` + validated
schema patch): splash/intro/tutorial plus nine further options, one
canonical element model, two serialisations (v1 `opening`, Standard 2
typed `onboarding.items[]`), host renders, module never runs opening
code, media inside the signed package only, soft degrade, opt-in, en-GB.
Forge gains an "Opening experience" section and a new `POST
/v1/forge/drafts/:id/assets` endpoint for media.

The Builder Module does **not** add opening fields yet: the schema patch
has not landed in the server repo, and the current manifest validator
rejects unknown root keys. The hook points, for when it lands:

- **Splash on open** (default every-open, 1.2 s, tap-to-skip, per the
  opening-experience decisions): the Builder mark on the dark tile, then
  the programme home. The module's icon (`assets/icon.svg`) is the splash
  art; no video in v1.
- **Intro** (first open after install): one screen — what the Builder
  Programme is, where the review queue lives, that enrolment is closed.
- **Tutorial**: the review flow (security first → content → decision) as
  a short guided pass over the ReviewDetail screen, offered from
  Resources, not forced.
- **Feedback prompt**: default OFF (per the opening-experience
  decisions); the module does not prompt for feedback in v1.

When the schema lands, the module adds its `opening` (v1) /
`onboarding.items[]` (Standard 2) block and its splash media goes through
the Forge assets endpoint. Until then this section is the record, and the
manifest stays valid against the current schema.
