# Contributing to UTS Corporate Website

Thank you for contributing to the Urodin Tech Systems corporate website.

## Project Baseline

Development must follow the approved:

- Project Plan v1.1
- Software Requirements Specification and Technical Architecture v1.0
- Architecture Decision Records in `docs/decisions/`

Do not independently change approved scope, architecture, security requirements or business rules. Propose material changes with their rationale and impact for project-owner review.

## Development Workflow

1. Confirm the relevant requirement and acceptance criteria.
2. Create a focused branch for the change.
3. Implement only the agreed scope.
4. Run the relevant formatting, linting, type-checking and tests.
5. Review the changes for security, accessibility and maintainability.
6. Document material architectural decisions.
7. Submit the changes for review before merging into `main`.

## Branch Naming

Use descriptive prefixes:

- `feature/` — new functionality
- `fix/` — defect corrections
- `docs/` — documentation changes
- `chore/` — maintenance and configuration
- `security/` — security-related changes

## Commit Messages

Use clear, conventional commit prefixes where practical:

- `feat:` new functionality
- `fix:` defect correction
- `docs:` documentation
- `chore:` maintenance
- `test:` tests
- `refactor:` code restructuring
- `security:` security improvements

## Security and Sensitive Information

- Never commit credentials, private keys, access tokens or production environment files.
- Use `.env.example` for variable names and non-secret examples only.
- Do not include confidential internal business documents in this public repository.
- Do not publish personal, customer or enquiry information.
- Do not make unsupported claims about UTS, its products, clients, projects or capabilities.

## Documentation

Update relevant documentation when an approved change affects requirements, architecture, configuration, deployment, security or operations.

Architecture changes must be recorded as Architecture Decision Records under `docs/decisions/`.

## Current Project Stage

The documentation baseline and application foundation are in place (Next.js, Payload CMS, PostgreSQL, Tailwind, tests and CI). The CMS content model and the public website are not built yet; see the Project Status section of `README.md`.
