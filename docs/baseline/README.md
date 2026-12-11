# Baseline Documents

This directory holds the approved requirement baselines for the UTS Corporate Website.

| File | Version | Notes |
|---|---|---|
| `UTS-Website-Project-Plan-v1.1.md` | 1.1 | Approved project direction and planning baseline. |
| `UTS-Website-SRS-and-Technical-Architecture-v1.0.md` | 1.0 | Requirements, architecture, data model, security, deployment, testing and acceptance baseline. |

## Preservation rule

The two documents above preserve the original requirements and wording. They must not be edited in place to change requirements. A material change is recorded as an Architecture Decision Record in `../decisions/` and, where needed, issued as a new reviewed document version.

## Edits made when these documents were incorporated

Only presentation and confidentiality changes were made. No requirement, decision or acceptance criterion was altered. A line-by-line comparison against the source files, ignoring blank lines, showed exactly these differences:

1. The developer's local Windows directory path was replaced with `<local-project-directory>` (Project Plan, two places; SRS, one place). This avoids publishing a personal username in a public repository.
2. The two Mermaid diagram sources and the intended directory tree in the SRS were wrapped in code fences (` ```mermaid ` and ` ```text `) so that they render, and their stray blank lines were removed.

## Confidentiality review

Reviewed before publication in this public repository. Findings:

- No credentials, keys, tokens, passwords, personal contact details or customer data appear in either document. References to secrets are policy statements only.
- Both documents describe intended infrastructure (VPS, Coolify, Cloudflare, object storage). These are architectural intentions with no account identifiers, addresses or access details, and are acceptable to publish.
- The internal Corporate Business Plan and the internal project context reference are **not** part of this repository and must not be added to it.

## Signature blocks

The approval signature blocks in both documents are unsigned in the preserved text. Baseline acceptance by the project owner is recorded in `../decision-log.md` (entry DL-001). The owner may sign the originals separately; doing so does not require changing these files.
