# Baseline Review: Inconsistencies and Resolutions

This register records every inconsistency found between the approved baselines and the project owner's later clarifications, and how each is handled. No approved requirement has been silently changed. Where a resolution needs an ADR it is listed and linked.

| ID | Finding | Resolution | Status |
|---|---|---|---|
| BR-01 | Project Plan §11.6 mentions local development media storage; SRS §11.1 requires S3-compatible object storage "from the beginning of implementation". | Both are honoured. Media goes through the Payload storage adapter from the start. Local development uses a free local S3-compatible service (introduced in the CMS phase); production uses managed S3-compatible storage. No paid storage is needed for development. See ADR-0002. | Resolved |
| BR-02 | SRS §13.7 expects the domain to be "verified" before activation; the domain has not been secured. | The application is domain-agnostic and reads its public URL from configuration. Domain, DNS and hosting are procured only when needed. See ADR-0003. | Resolved |
| BR-03 | SRS §9.1 lists a Navigation collection and §9.2 a "Main navigation" global. | Open for the CMS phase. Proposed: a self-referencing Navigation collection (supports SRS §9.6 parent, order, visibility) plus Header/Footer globals that choose which items to show. To be fixed in an ADR before building collections. | Open (Phase 2) |
| BR-04 | The project context mentions quotation requests; the SRS has no quote form and lists "Service request" as an enquiry category. | No separate quote form in the initial release. Quote requests use the "Service request" category with the standard enquiry fields. | Resolved |
| BR-05 | Project Plan stages are numbered 1 to 7; SRS stages are numbered 0 to 7. | The SRS numbering governs implementation. Project Plan stage 1 corresponds to SRS stages 0 to 1. | Resolved |
| BR-06 | The Project Plan period is 2026–2027; no launch date is committed anywhere. | The repository does not fix a launch date. Timing is a project-owner decision. | Noted |
| BR-07 | Project owner clarified that OpsPilot and MOVA are Products only, and Smart POS is a concept with no product page. | Applied to content rules. See `decision-log.md` DL-003 to DL-005. | Resolved |
| BR-08 | Approval signatures are blank in both documents. | Acceptance recorded in the decision log (DL-001). | Resolved |
| BR-09 | The CMS requires review and approval workflow and audit history (SRS CMS-004, CMS-013). Whether Payload provides these natively is not stated in the baselines. | To be verified against the installed Payload version in the CMS phase. Anything missing is built with fields, access control and hooks, and recorded in an ADR. | Open (Phase 2) |
| BR-10 | The SRS excludes Redis, yet requires rate limiting (SRS §15.1, ENQ-003). | Decided in the enquiry phase. Candidates are Cloudflare rules, Turnstile and a database-backed limiter. No new infrastructure service is added without a documented reason. | Open (Phase 5) |
