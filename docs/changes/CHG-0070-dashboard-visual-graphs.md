# CHG-0070: Dashboard Visual Analytics

## Summary
Added a "Visual Analytics" section to the clinical dashboard with six fancy visual charts, all driven by real `CaseListItem[]` data. Preserves all existing dashboard panels.

## Files Created
- `src/components/dashboard/analytics/index.ts` — barrel exports
- `src/components/dashboard/analytics/case-volume-trend.tsx` — Gradient-filled area chart, 14-day case creation trend (all vs open cases)
- `src/components/dashboard/analytics/status-donut.tsx` — Donut chart with center metric overlay showing case status distribution with percentages
- `src/components/dashboard/analytics/scenario-bar.tsx` — Rounded bar chart showing case count per clinical scenario
- `src/components/dashboard/analytics/urgency-heatmap.tsx` — Grid heatmap showing scenario × urgency cross-tab with color intensity
- `src/components/dashboard/analytics/case-aging.tsx` — Bar chart bucketing open cases by age (<1h, 1-4h, 4-8h, 8-24h, 24h+)
- `src/components/dashboard/analytics/status-change-stream.tsx` — Stacked bar chart showing daily case lifecycle composition

## Files Modified
- `src/components/dashboard/clinical-dashboard.tsx` — Added AnalyticsCard wrapper and 3-row analytics section below existing panels

## Design Decisions
- All charts use `chart.js` + `react-chartjs-2` (already in deps, used by existing `dashboard-graphs.tsx` but not wired in)
- Only relies on `CaseListItem` fields: `status`, `urgency`, `scenario`, `createdAt`, `updatedAt`
- Charts are client components (`'use client'`) for interactivity (tooltips, hover)
- Gradient fills, rounded bars, center-metric donuts, and heatmap color scales for a polished look
- Each chart is `<300 LOC` following file size standards

## Revert Instructions
A full backup of the dashboard directory was saved to `.backup/dashboard-before-graphs/` before any changes.

To revert: `cp -r .backup/dashboard-before-graphs/* src/components/dashboard/`
