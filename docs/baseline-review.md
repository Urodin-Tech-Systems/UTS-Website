# Baseline Review: Inconsistencies and Resolutions

This register records every inconsistency found between the approved baselines and the project owner's later clarifications, and how each is handled. No approved requirement has been silently changed. Where a resolution needs an ADR it is listed and linked.

| ID    | Finding                                                                                                                                                         | Resolution                                                                                                                                                                                                                                                                         | Status                              |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| BR-01 | Project Plan §11.6 mentions local development media storage; SRS §11.1 requires S3-compatible object storage "from the beginning of implementation".            | Both are honoured. Media goes through the Payload storage adapter from the start. Local development uses a free local S3-compatible service (introduced in the CMS phase); production uses managed S3-compatible storage. No paid storage is needed for development. See ADR-0002. | Resolved                            |
| BR-02 | SRS §13.7 expects the domain to be "verified" before activation; the domain has not been secured.                                                               | The application is domain-agnostic and reads its public URL from configuration. Domain, DNS and hosting are procured only when needed. See ADR-0003.                                                                                                                               | Resolved                            |
| BR-03 | SRS §9.1 lists a Navigation collection and §9.2 a "Main navigation" global.                                                                                     | Open for the CMS phase. Proposed: a self-referencing Navigation collection (supports SRS §9.6 parent, order, visibility) plus Header/Footer globals that choose which items to show. To be fixed in an ADR before building collections.                                            | Resolved (see reconciliation below) |
| BR-04 | The project context mentions quotation requests; the SRS has no quote form and lists "Service request" as an enquiry category.                                  | No separate quote form in the initial release. Quote requests use the "Service request" category with the standard enquiry fields.                                                                                                                                                 | Resolved                            |
| BR-05 | Project Plan stages are numbered 1 to 7; SRS stages are numbered 0 to 7.                                                                                        | The SRS numbering governs implementation. Project Plan stage 1 corresponds to SRS stages 0 to 1.                                                                                                                                                                                   | Resolved                            |
| BR-06 | The Project Plan period is 2026–2027; no launch date is committed anywhere.                                                                                     | The repository does not fix a launch date. Timing is a project-owner decision.                                                                                                                                                                                                     | Noted                               |
| BR-07 | Project owner clarified that OpsPilot and MOVA are Products only, and Smart POS is a concept with no product page.                                              | Applied to content rules. See `decision-log.md` DL-003 to DL-005.                                                                                                                                                                                                                  | Resolved                            |
| BR-08 | Approval signatures are blank in both documents.                                                                                                                | Acceptance recorded in the decision log (DL-001).                                                                                                                                                                                                                                  | Resolved                            |
| BR-09 | The CMS requires review and approval workflow and audit history (SRS CMS-004, CMS-013). Whether Payload provides these natively is not stated in the baselines. | To be verified against the installed Payload version in the CMS phase. Anything missing is built with fields, access control and hooks, and recorded in an ADR.                                                                                                                    | Resolved (see reconciliation below) |
| BR-10 | The SRS excludes Redis, yet requires rate limiting (SRS §15.1, ENQ-003).                                                                                        | Decided in the enquiry phase. Candidates are Cloudflare rules, Turnstile and a database-backed limiter. No new infrastructure service is added without a documented reason.                                                                                                        | Resolved (see reconciliation below) |

## Post-push hardening reconciliation (2026-12-13)

The three rows formerly marked open above are now resolved by the approved
engineering hardening milestone (branch `engineering/hardening-milestone`, merged into `main` via PR #4, merge commit `0a95b27`, 2026-12-14):

- **BR-03 (navigation) - Implemented and automated-test verified.** The
  self-referencing Navigation collection is the source of truth for public
  navigation (seeded from the approved items, ordering/visibility, one level
  of nesting, destination validation, cycle/self-parent protection, graceful
  fallback to the static approved items when CMS data is unavailable).
  Evidence: `tests/unit/navigation.spec.ts`,
  `tests/int/content-access.int.spec.ts` (BR-03 block), production HTTP
  route checks. No header/footer redesign.
- **BR-09 (editorial workflow) - Implemented and automated-test verified.**
  Four-state lifecycle Draft -> In Review -> Published -> Archived with the
  role transition rules in `src/access/editorial.ts` (authors submit/
  withdraw only; editor publishes only from In Review; super-admin may
  fast-track; admin has no publication authority). Reviewer assignment,
  notifications and rejection reasons remain out of scope by owner decision.
  Evidence: `tests/unit/editorial.spec.ts`,
  `tests/int/content-access.int.spec.ts`, `tests/int/http-authz.int.spec.ts`.
- **BR-10 (rate limiting) - Implemented and automated-test verified.**
  Database-backed fixed-window limiter (`src/access/rate-limit.ts`,
  `rate_limits` collection; hashed keys only - no raw email/IP stored)
  protecting the contact server action, public Enquiries REST creation and
  CMS login, without Redis. Cloudflare Turnstile remains deferred pending
  owner-supplied Cloudflare credentials (DL-009).
  Evidence: `tests/unit/rate-limit.spec.ts`,
  `tests/int/rate-limit.int.spec.ts`, `tests/e2e/rate-limit.e2e.spec.ts`.
