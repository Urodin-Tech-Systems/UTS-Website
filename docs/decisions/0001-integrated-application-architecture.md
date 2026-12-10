# ADR-0001: Integrated Next.js and Payload Application

- **Status:** Accepted
- **Date:** 2026-12-10
- **Decision owner:** Founder / Project Owner
- **Related requirements:** Corporate Website Project Plan v1.1; SRS & Technical Architecture v1.0

## Context

The initial UTS corporate website requires public rendering, an advanced CMS, administrator authentication, role-based access, controlled publishing and server-side enquiry processing. Maintaining separate frontend and backend applications would add operational complexity during the initial delivery stage.

## Decision

Use one integrated Next.js App Router and Payload CMS TypeScript application with PostgreSQL. Preserve logical boundaries between public presentation, CMS configuration, access control, application services, validation, persistence and external integrations.

## Options Considered

- **Integrated Next.js + Payload:** Approved. One application boundary and shared TypeScript ecosystem, with Payload providing CMS and admin capabilities.
- **Separate frontend and backend services:** Not selected for the initial release because the additional operational complexity is not currently justified.

## Consequences

- Payload and Next.js are the initial application and CMS foundation.
- PostgreSQL is the persistent database through Payload's supported adapter / Drizzle.
- Access policies must be enforced server-side.
- Additional services and frameworks require a documented architectural reason.
- The application remains containerised and should avoid unnecessary provider-specific dependencies.

## Review Triggers

Revisit only when measurable requirements, security constraints, operational evidence or a material business change demonstrate that the approved architecture is insufficient. Obtain project-owner approval before a material change.
