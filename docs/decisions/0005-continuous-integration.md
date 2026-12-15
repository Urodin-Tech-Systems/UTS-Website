# ADR-0005: Continuous Integration and Image Registry

- **Status:** Accepted
- **Date:** 2026-12-10
- **Decision owner:** Founder / Project Owner
- **Related requirements:** SRS §17, §18.3; Project Plan §15

## Context

The SRS requires automated checks before merging and deployment, and later a CI-built container image. No hosting is committed yet, so an image has no consumer.

## Decision

- GitHub Actions runs on pushes and pull requests to `main`, with read-only repository permissions.
- Third-party actions are pinned to full commit SHAs with the release noted in a comment.
- Three jobs: **quality** (typecheck, lint, format check, unit tests); **integration-and-build** (PostgreSQL service, integration tests, production build with no runtime secrets); **e2e** (Playwright against a production build).
- CI uses an ephemeral database with throwaway credentials that are not secrets and are used nowhere else.
- GHCR is the intended registry. Image build and publication are **deferred** until a deployment target exists, so that the Dockerfile is designed and tested together with the deployment (see ADR-0003).
- No deployment workflow exists. Production release stays a manual, proprietor-approved step (SRS §22).

## Consequences

- Every pull request is checked identically to local verification.
- Adding the image job later does not require changing the checks.

## Review Triggers

Hosting decision, a need for scheduled dependency audits, or Actions pricing or policy changes.

## Addendum (2026-12-13 hardening, merged 2026-12-14)

The three-job structure is unchanged. The integration-and-build job additionally starts MinIO explicitly (`server /data --console-address ":9001"`, commit `67cd17e`), initialises the media bucket, builds the app, and runs the HTTP authorisation suite against a started production server on port 3001 so it cannot pass by skipping. The e2e job applies migrations (`NODE_ENV=production pnpm payload migrate`, commit `ff4e162`) and runs Playwright with `PORT`/`E2E_BASE_URL` aligned on 3001. No deployment job exists; ADR-0003 still governs hosting.
