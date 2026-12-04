# Privacy

Builder — the Builder Programme as a first-party Modula module.

## What data this module touches

- **Programme data, through the Greenfield API only:** Forge drafts and
  reviews, programme enrolments, publishers and namespaces, organisations,
  products, install codes, and release-job status. All of it is the
  programme's own admin data, fetched with the signed-in account's session
  and shown only to that account (admin sections additionally require an
  admin account — the server returns 403 otherwise, and the module renders
  an "Admin only" state).
- **Installation settings, on-device only:** the review queue page size,
  the submissions page size, the review-queue type filter, the enrolment
  display preference, and the local record of the Forge draft IDs this
  module created (`myDraftIds` / `myDraftMeta`). These live in the
  module's namespaced installation settings. They are never sent to the
  server except as the draft IDs the module resolves one by one (there is
  no list endpoint yet).
- **No user content.** The module declares no `records:` permissions and
  no record collections in v1. It does not read notes, messages, media or
  any other user content.

## What this module does not do

- It does not track, fingerprint or profile anyone.
- It does not send analytics or telemetry.
- It does not share data with any third party.
- It does not enrol anyone (enrolment is closed; the module shows status
  only).
- It does not hold a signing key or submit a publish.

## Retention

Installation settings are kept until the module is uninstalled (the
manifest's retention is `KEEP_DATA` with `supportsUserChoice: true`, so
an installation can choose to delete them on uninstall). Server-side
programme data follows the server's retention, not this module's.
