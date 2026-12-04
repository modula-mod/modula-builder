/**
 * HARD BOUNDARY — Builder Programme enrolment stays closed.
 *
 * The Builder Module is the programme's own UI for Andrei and first-party
 * builders. It shows enrolment status (read-only) and lets an admin
 * approve or suspend an enrolment that already exists. It NEVER enrols
 * anyone: there is no enrol button, no enrol screen, and no code path in
 * this module that calls the enrol endpoint.
 *
 * The enrol endpoint exists on the server as a self-service call
 * (POST /v1/developer/programme/enrol) for Andrei's own session. The
 * module deliberately does not call it — opening enrolment to third
 * parties is out of scope and forbidden by Andrei's standing rule.
 *
 * Enforcement is mechanical, not just a comment:
 * - `frontend/lib/api.ts` has no enrol method (there is nothing to call).
 * - `tests/boundary.test.ts` fails the build if the string
 *   `programme/enrol` appears anywhere in `src/` or `frontend/` outside
 *   this file (the one place that names the forbidden path, so the rule
 *   itself is greppable).
 * - The enrolment screen renders status only; a non-enrolled account sees
 *   "Enrolment is closed — contact Modula", never a sign-up action.
 */

/** Enrolment is closed. The module shows status; it never enrols. */
export const ENROLMENT_CLOSED = true as const

/** Server paths this module must never call. */
export const FORBIDDEN_MODULE_ENDPOINTS = [
  'POST /v1/developer/programme/enrol',
] as const

/** The one place the forbidden path string may appear in module source. */
export const FORBIDDEN_PATH_NEEDLE = 'programme/enrol'
