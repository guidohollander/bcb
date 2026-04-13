# Cache and accessibility baseline

## CHG-0029 query caching policy

### Query defaults
- stale time: 30 seconds
- garbage collection time: 5 minutes
- refetch on window focus: disabled
- query retry count: 1
- mutation retry count: 0

### Invalidation guidance
- create case → invalidate `cases`, `reports`
- update case → invalidate `cases`, `reports`
- run workflow → invalidate `cases`, `reports`
- append audit → invalidate `cases`, `reports`

### Freshness guidance
- dashboard/report widgets should refresh on short intervals only when they become client-query driven
- recommended dashboard refetch window: 60 seconds
- recommended reports refetch window: 120 seconds

## CHG-0030 accessibility manual matrix

### Critical screens
- Dashboard
- New Case Intake
- Cases list
- Case detail
- Workflow forms: triage, screening, anticoagulant, DIC, major hemorrhage
- Docs

### Manual checks per screen
- landmarks present and unique
- heading hierarchy is logical
- keyboard-only navigation works
- visible focus state appears on interactive controls
- form labels are explicitly associated
- error messaging is announced and visually clear
- color is not the only meaning carrier
- tables/lists remain understandable by screen readers

### Automated baseline
- Playwright axe scan on dashboard
- Playwright axe scan on new case intake
- Playwright axe scan on docs page

## CHG-0031 security notes

### Headers baseline
- x-content-type-options: nosniff
- x-frame-options: DENY
- referrer-policy: strict-origin-when-cross-origin
- cross-origin-opener-policy: same-origin
- cross-origin-resource-policy: same-origin
- content-security-policy with self-first defaults

### HTTPS and CORS guidance
- production deployments should redirect http to https
- external API targets must use https-only URLs
- CORS should be restricted to known production domains only; this MVP does not expose public cross-origin APIs

## CHG-0032 logging baseline

### Request correlation
- assign `x-request-id` when missing
- propagate request ID in API responses when using route-handler helper

### Redaction targets
- authorization headers
- password fields
- token-like fields
- direct patient identifiers and MRN fields
- stored template text when logged
