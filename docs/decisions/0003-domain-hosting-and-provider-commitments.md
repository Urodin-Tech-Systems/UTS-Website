# ADR-0003: Domain, Hosting and Provider Commitments

- **Status:** Accepted
- **Date:** 2026-12-10
- **Decision owner:** Founder / Project Owner
- **Related requirements:** SRS §13; Project Plan §14; Baseline review BR-02

## Context

The SRS states the initial production direction (a rented VPS with Coolify, Cloudflare DNS/CDN, object storage) but treats provider choices as candidates. The corporate domain has not been secured, and no hosting or recurring provider is committed.

## Decision

- The application is **domain-agnostic**: the public URL comes from configuration (`NEXT_PUBLIC_SERVER_URL`), and nothing in the code or content hard-codes a production domain.
- No domain, VPS, object storage, registry beyond GHCR, or other recurring service is purchased as part of the foundation work.
- The SRS direction (container deployment on a rented VPS managed with Coolify) stays the intended route. Provider selection and spending are recommended only when a production deployment is imminent, with a short cost comparison recorded as a new ADR.
- The production site does not run on a personal workstation (SRS §13.1).
- Vercel Hobby remains unapproved for commercial use (SRS §13.2).

## Consequences

- Development and CI incur no recurring cost.
- Connecting a domain later is a configuration and DNS task, not a code change.
- Launch is gated on a verified domain, hosting, HTTPS and backup restoration (SRS §22).

## Review Triggers

Decision to deploy publicly, or a provider pricing or terms change.
