# Project workflow

This repository uses canonical-specification-driven development.

## Source of truth

Repository artifacts are the operational source of truth.
Chat history is not.

## Canonical artifact family

- `docs/canon/` for project and domain specs
- `docs/tickets/` for incoming work
- `docs/changes/` for approved deltas
- `docs/decisions/` for architectural decisions
- `docs/trace/` for cross-links and drift audits
- `docs/phases/` for lifecycle guidance

## Lifecycle phases

- `mvp`
- `greenfield-build`
- `active-maintenance`
- `slow-maintenance`

The active phase is stored in the canonical project artifact.

## Code quality standards

### File size and complexity

- Keep files small and focused: target <300 LOC per file
- Prefer multiple simple files over large complex files
- Single responsibility principle applies to files and modules

### Code quality tooling

- ESLint with enterprise-grade configuration (Airbnb or similar)
- Prettier for consistent code formatting
- All code must pass linting and formatting checks

### Enterprise-grade technology choices

- Next.js LTS for production stability
- Tailwind CSS for maintainable styling
- Playwright for headed E2E testing
- TypeScript strict mode for type safety
- Docker-ready architecture (deployment, not development)

### Testing requirements

- All features require tests before merge
- Playwright tests run in headed mode for visibility
- Tests must be runnable in CI/CD pipelines

## Code traceability

Use IDs in:

- branch names
- commit messages
- PR titles and descriptions
- test names or nearby comments
- docs and change notes

Do not pollute normal symbol names with ticket numbers.

## Working rules

1. Normalize requests, design docs, or codebases into canonical artifacts first.
2. Implement only from canonical artifacts or approved change artifacts.
3. Keep IDs stable and visible across docs, tests, commits, and selective code comments.
4. Update docs when behavior, interfaces, data, or operations change.
5. Prefer the smallest safe delta.

## ID conventions

- `REQ-####` requirement
- `TKT-####` ticket
- `CHG-####` approved change
- `ADR-####` decision
- `TEST-####` verification case
- `CAP-####` capability or module node
