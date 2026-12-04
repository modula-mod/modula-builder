# Security

## Reporting a vulnerability

If you find a security issue in the Builder Module, do not open a public
issue. Contact Modula directly (https://modula.digital/support) with the
details. We will acknowledge it and fix it.

## What this module does — and does not do

- The module is the Builder Programme's UI. It calls the Greenfield API
  through the host-provided session (API origin + bearer token). It never
  stores credentials, never builds its own session, and never forwards a
  bearer token anywhere except as the Authorization header of its own API
  calls.
- **The module never holds a signing key.** Signing and publishing stay
  outside the module (publisher console + signing ceremony). The module
  surfaces release-job status read-only.
- **The module never enrols anyone.** Enrolment is closed to third
  parties; the module shows status only. There is no code path that calls
  the enrol endpoint — `tests/boundary.test.ts` enforces this.
- **The security review is a first-class step.** Every submission is
  reviewed for malicious code, dangerous things and security before it
  can be approved. Approving requires a passed security attestation
  (`securityReviewed: true`), enforced in the review-decision schema, in
  the API client, and in the ReviewDetail screen (the Approve button is
  disabled until the security review is passed). There is no way around it
  in the client — and the server is asked to enforce it too (a dedicated
  security-review audit step; see `docs/contribution-types-and-security-review.md`).
- The module declares exactly six permissions (`routes:register`,
  `functions:register`, `events:subscribe`, `settings:read`,
  `settings:write`, `widgets:register`). It declares no `records:`
  permissions and no record collections in v1 — it does not read or write
  user data beyond the programme's own admin and Forge rows, which it
  reaches through the API.
- All package content (including the icon and any future opening media)
  lives inside the signed package. The module fetches no remote
  executable code and no remote content at runtime.

## The standard security checklist

Every submission is reviewed against the checklist in
`src/types.ts` (`SECURITY_CHECKLIST`): static scan clean, permissions
match what the code does, no remote executable code, source provenance
verified, no data exfiltration, signing identity correct. A check the
server does not emit yet is answered by hand from the diff and recorded
as such in the attestation notes.
