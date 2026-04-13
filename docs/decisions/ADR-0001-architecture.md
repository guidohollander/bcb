# ADR-0001: Core architecture for Coagulation Buddy

Date: 2026-04-10
Status: Accepted

## Context

The product is a portal/dashboard-first decision-support tool for coagulation practice. It must standardize high-frequency triage and interpretation workflows, enforce anticoagulant safeguards, support DIC scoring and major hemorrhage lab coordination, and provide auditable outputs. No external LIS/EHR integrations in MVP. Strong governance (ISO 15189 indicators) and accessibility are required.

## Decision

- Frontend: Next.js 15 (App Router), React 18, TypeScript (strict), Tailwind CSS, Radix UI, TanStack Query, Zustand (local UI state), Zod (validation), MDX via Contentlayer for in-app documentation, Visx for charts.
- Backend (within Next): Route Handlers (app/api/\*) implementing services: rules-service, scoring-service, config-service, audit-service, alerting-service. MongoDB for persistence (via Prisma MongoDB provider). Redis for ephemeral caching/locks.
- Data model split: External data vs Internal computed fields. All rule evaluations server-side; UI is thin, validating via Zod.
- Configuration: Site-specific ranges/thresholds, assay/platform notes, protocol versions stored in Mongo; cached in Redis with versioning and cache-bust.
- Observability & logging: Pino structured logs; append-only audit trail per case and per override. No console.log in production.
- Security: Role-gated access (lab chemist, technologist, admin), HTTPS-only, input validation and output sanitization.
- Accessibility: Radix primitives + testing plan; keyboard-first navigation; content structure for screen readers.

## Alternatives considered

- Pure client-side rules (rejected: safety/governance).
- SQL database (postponed; Mongo pairs well with flexible case documents in MVP).
- Dedicated rules engine library (postponed; start with pure TS services, evaluate later).

## Consequences

- Clear separation enables auditability and medical governance reasoning.
- Rule/server-centric design reduces risk of client tampering and ensures single-source-of-truth logic.
- In-app docs (MDX) support “elaborate documentation” requirement and link to workflows.

## Follow-ups

- Define initial data schemas and config versioning in canon.
- Establish accessibility test matrix and visual-regression plan.
