# Coagulation Buddy

A compact, daily decision-support and workflow tool for hemostasis/transfusion practice that standardizes specimen acceptance, screening test interpretation (PT/INR, aPTT, TT, fibrinogen, anti-Xa, D-dimer), anticoagulant interference handling (esp. DOACs), DIC scoring, and major hemorrhage lab support with clear escalation and documentation.

## Using Pi

This project uses Pi-Agent workflow for canonical specification-driven development.

### Quick Start

1. **Ingest design:** `/ingest-design` - Add design specifications
2. **Design architecture:** `/design-architecture` - Define technical architecture
3. **Plan implementation:** `/plan-implementation` - Break down into tickets
4. **Implement:** `/implement-all` or `/implement-change CHG-####`
5. **Verify:** `/verify-drift` - Audit code against specifications

See `docs/WORKFLOW.md` for complete workflow guide.

## Development

- Next.js 15 (App Router), TypeScript 5.x, Tailwind CSS
- Minimal app scaffold only. Features implemented via tickets/changes.

## Documentation

- `docs/canon/` - Canonical specifications
- `docs/tickets/` - Feature and bug tickets
- `docs/changes/` - Approved changes
- `docs/decisions/` - Architecture decisions
