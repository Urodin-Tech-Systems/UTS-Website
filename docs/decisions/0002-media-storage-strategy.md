# ADR-0002: Media Storage Strategy

- **Status:** Accepted
- **Date:** 2026-12-10
- **Decision owner:** Founder / Project Owner
- **Related requirements:** SRS MED-002, MED-003, MED-008, §11; Project Plan §11.6; Baseline review BR-01

## Context

The SRS requires S3-compatible object storage from the beginning of implementation, with Cloudflare R2 as the preferred candidate. The Project Plan also describes local development storage. No paid provider account is committed yet, and the project owner has asked that recurring provider commitments stay separate from local development.

## Decision

- All media goes through Payload's storage adapter layer. The application never assumes a provider or a permanent media URL.
- **Production** must use S3-compatible object storage outside the application container. Cloudflare R2 remains the preferred candidate and is provisioned only when a production deployment is approved.
- **Local development** must work with no paid or external account. In the CMS phase a local S3-compatible service runs in Docker Compose so that the production code path is exercised in development.
- Storage configuration is environment-driven. Development and production use separate buckets and credentials.

## Options Considered

1. **R2 for every environment:** closest to production, but needs an account and credentials before they are justified. Rejected for development.
2. **Local disk only:** simplest, but does not exercise the production code path and risks media loss on redeploy. Rejected as the production design; acceptable only as a fallback for early development before the CMS phase.
3. **Local S3-compatible service in development, S3-compatible service in production:** selected.

## Consequences

- No recurring cost during development.
- The storage adapter is configured once and swapped by environment variables.
- Production media persistence across redeployments must be demonstrated before launch (SRS §17.3).

## Review Triggers

A provider change, cost change or a requirement for private downloads that the chosen provider cannot meet.
