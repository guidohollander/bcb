# Loading UX Standard

A comprehensive loading design system for the Coagulation Buddy application.

## Overview

This document defines the standard for loading states across the application. The goal is to provide consistent, polished, and accessible loading experiences that reduce perceived wait time and prevent layout shift.

## Core Principles

1. **Skeleton First**: Use skeleton loaders for structured content
2. **Respect Motion**: Support `prefers-reduced-motion` for accessibility
3. **Prevent CLS**: Always preserve dimensions during loading
4. **Visual Polish**: Use shimmer animations and consistent styling
5. **Context Match**: Loading states should resemble final content layout

## Components

### 1. Base Skeleton

The `Skeleton` component is the foundation for all loading states.

```tsx
import { Skeleton } from '@/components/design-system/skeleton';

// Basic usage
<Skeleton className="h-4 w-32" />

// With variants
<Skeleton variant="circle" className="h-10 w-10" />
<Skeleton variant="card" className="h-40" />
<Skeleton variant="text" lines={3} />

// With shimmer (default)
<Skeleton shimmer={true} className="h-4 w-full" />

// Without shimmer
<Skeleton shimmer={false} className="h-4 w-full" />
```

**Variants:**
- `default` - Basic rectangle
- `card` - Rounded corners, card appearance
- `text` - Multiple lines support
- `circle` - Circular/avatar shape
- `button` - Button-shaped

### 2. Card Skeleton

For card-like content with header, rows, and optional footer.

```tsx
import { CardSkeleton } from '@/components/design-system/skeleton';

<CardSkeleton rows={4} header footer />
```

### 3. Table Skeleton

For tabular data with configurable columns and rows.

```tsx
import { TableSkeleton } from '@/components/design-system/skeleton';

<TableSkeleton rows={8} columns={4} showHeader />
```

### 4. Form Skeleton

For form layouts with fields and buttons.

```tsx
import { FormSkeleton } from '@/components/design-system/skeleton';

<FormSkeleton fields={6} columns={2} showButtons />
```

### 5. Chart Skeleton

For chart visualizations with bars and optional legend.

```tsx
import { ChartSkeleton } from '@/components/design-system/skeleton';

<ChartSkeleton showLegend showAxis />
```

### 6. List Skeleton

For item lists with optional avatars and metadata.

```tsx
import { ListSkeleton } from '@/components/design-system/skeleton';

<ListSkeleton items={8} showAvatar showMeta />
```

### 7. Page Skeleton

For full-page loading states.

```tsx
import { PageSkeleton } from '@/components/design-system/skeleton';

<PageSkeleton showHeader showSidebar />
```

### 8. Image Skeleton

For images with blur placeholder effect.

```tsx
import { ImageSkeleton } from '@/components/design-system/skeleton';

<ImageSkeleton aspectRatio="16/9" rounded />
```

### 9. Avatar Skeleton

For user avatars in various sizes.

```tsx
import { AvatarSkeleton } from '@/components/design-system/skeleton';

<AvatarSkeleton size="md" />
```

**Sizes:** `xs` | `sm` | `md` | `lg` | `xl`

### 10. Stats Skeleton

For dashboard stat cards.

```tsx
import { StatsSkeleton } from '@/components/design-system/skeleton';

<StatsSkeleton cards={4} />
```

### 11. Detail Pane Skeleton

For detail views and side panels.

```tsx
import { DetailPaneSkeleton } from '@/components/design-system/skeleton';

<DetailPaneSkeleton sections={3} showHeader />
```

## Loading Fallbacks (Suspense)

Pre-built loading states for Suspense boundaries:

```tsx
import {
  DashboardFallback,
  CasesListFallback,
  CaseDetailFallback,
  WorkflowFallback,
  ReportsFallback,
  FormFallback,
  TableFallback,
  ChartFallback,
  PageFallback,
  DialogFallback,
} from '@/components/design-system/loading-fallbacks';

// Usage with Suspense
<Suspense fallback={<DashboardFallback />}>
  <Dashboard />
</Suspense>
```

## Usage Patterns

### Pattern 1: Page Loading (Next.js)

Create `loading.tsx` in your route folder:

```tsx
// app/dashboard/loading.tsx
import { DashboardFallback } from '@/components/design-system/loading-fallbacks';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <DashboardFallback />
    </div>
  );
}
```

### Pattern 2: Client Component Loading

For client-side data fetching:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { CardSkeleton, Skeleton } from '@/components/design-system/skeleton';

function MyComponent() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData().then((result) => {
      setData(result);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <CardSkeleton rows={4} />
      </div>
    );
  }

  return <div>{/* Actual content */}</div>;
}
```

### Pattern 3: AsyncContent Wrapper

For components with loading, error, and empty states:

```tsx
import { AsyncContent, EmptyState } from '@/components/design-system/loading-fallbacks';

<AsyncContent
  loading={isLoading}
  error={error}
  fallback={<CardSkeleton rows={4} />}
  errorFallback={<ErrorMessage error={error} />}
>
  {data && <DataView data={data} />}
</AsyncContent>

// Empty state
<EmptyState
  title="No cases found"
  description="Get started by creating a new case"
  action={{ label: 'New Case', onClick: () => router.push('/cases/new') }}
/>
```

### Pattern 4: Suspense with Error Boundary

```tsx
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { DashboardFallback } from '@/components/design-system/loading-fallbacks';

<ErrorBoundary fallback={<ErrorFallback />}>
  <Suspense fallback={<DashboardFallback />}>
    <DashboardData />
  </Suspense>
</ErrorBoundary>
```

## Styling Guidelines

### Colors
- Background: `bg-slate-200` (skeleton base)
- Card background: `bg-white`
- Border: `border-slate-200`
- Shimmer: `rgba(255,255,255,0.4)` overlay

### Animation
- Pulse animation: 2s duration
- Shimmer animation: 2s duration, infinite
- Reduced motion: Disable animations

### Spacing
- Card padding: `p-4`
- Row gap: `space-y-3`
- Element gap: `gap-3` or `gap-4`

### Border Radius
- Cards: `rounded-xl` or `rounded-lg`
- Buttons: `rounded-md`
- Avatars: `rounded-full`
- Skeleton lines: `rounded-md`

## Accessibility

### Reduced Motion Support

All skeletons respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  .animate-pulse {
    animation: none;
  }
}
```

Implemented via Tailwind:
```tsx
<Skeleton className="motion-reduce:animate-none" />
```

### ARIA Attributes

Screen readers should announce loading states:

```tsx
<div role="status" aria-live="polite" aria-label="Loading content">
  <Skeleton className="h-4 w-full" />
</div>
```

## When to Use Each Pattern

| Scenario | Recommended Pattern | Why |
|----------|---------------------|-----|
| Initial page load | `loading.tsx` + PageSkeleton | Shows immediately, matches layout |
| Route transition | `loading.tsx` with route-specific fallback | Context-appropriate |
| Card content loading | CardSkeleton | Resembles final card layout |
| Table data loading | TableSkeleton | Preserves column widths |
| Form initial render | FormSkeleton | Shows field structure |
| Chart data loading | ChartSkeleton | Mimics chart appearance |
| Avatar/profile loading | AvatarSkeleton | Proper aspect ratio |
| Image loading | ImageSkeleton | Blur placeholder effect |
| List items loading | ListSkeleton | Row structure preserved |
| Dialog content | DialogFallback | Modal-sized placeholder |
| Quick inline fetch | Small inline Skeleton | Minimal disruption |

## Anti-Patterns to Avoid

1. ❌ Don't use spinners for structured content
2. ❌ Don't change layout dimensions during loading
3. ❌ Don't show "Loading..." text without skeletons
4. ❌ Don't flash content (show/hide quickly)
5. ❌ Don't ignore reduced-motion preferences
6. ❌ Don't use different loading styles for similar content

## Migration Guide

### From Spinners to Skeletons

**Before:**
```tsx
{isLoading ? (
  <div className="flex justify-center py-8">
    <Spinner />
  </div>
) : (
  <Card>{/* content */}</Card>
)}
```

**After:**
```tsx
{isLoading ? (
  <CardSkeleton rows={4} />
) : (
  <Card>{/* content */}</Card>
)}
```

### From Loading Text to Skeletons

**Before:**
```tsx
{isLoading && <p>Loading cases...</p>}
```

**After:**
```tsx
{isLoading ? (
  <>
    <Skeleton className="h-6 w-32 mb-4" />
    <ListSkeleton items={5} />
  </>
) : (
  <CaseList cases={cases} />
)}
```

## Testing

### Visual Regression

Test loading states in Storybook or similar:

```tsx
export const Loading = () => <DashboardFallback />;
export const LoadingDark = () => (
  <div className="dark">
    <DashboardFallback />
  </div>
);
```

### CLS Prevention

Use Lighthouse or Web Vitals to verify no layout shift during loading.

### Reduced Motion

Test with system preferences set to reduce motion:
- macOS: System Preferences > Accessibility > Display > Reduce motion
- Windows: Settings > Ease of Access > Display > Show animations

## Examples

### Dashboard with Multiple Sections

```tsx
<Suspense fallback={
  <div className="space-y-6">
    <StatsSkeleton cards={4} />
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <CardSkeleton rows={4} />
        <ChartSkeleton />
      </div>
      <div className="space-y-6">
        <CardSkeleton rows={3} />
        <CardSkeleton rows={5} />
      </div>
    </div>
  </div>
}>
  <Dashboard />
</Suspense>
```

### Case Detail View

```tsx
<Suspense fallback={
  <div className="grid gap-6 lg:grid-cols-3">
    <div className="lg:col-span-2 space-y-6">
      <CardSkeleton header rows={4} />
      <FormSkeleton fields={6} showButtons />
    </div>
    <DetailPaneSkeleton sections={3} />
  </div>
}>
  <CaseDetail id={caseId} />
</Suspense>
```

## Future Enhancements

- [ ] Add dark mode support for skeletons
- [ ] Implement content-aware skeletons (match actual content height)
- [ ] Add skeleton-to-content transition animation
- [ ] Create skeleton generator from component props
- [ ] Add skeleton testing utilities

## Component Inventory

### Skeleton Components
| Component | Location | Props |
|-----------|----------|-------|
| Skeleton | `design-system/skeleton.tsx` | className, variant, width, height, shimmer, lines |
| CardSkeleton | `design-system/skeleton.tsx` | className, header, rows, footer |
| TableSkeleton | `design-system/skeleton.tsx` | rows, columns, showHeader |
| FormSkeleton | `design-system/skeleton.tsx` | fields, columns, showButtons |
| ChartSkeleton | `design-system/skeleton.tsx` | showLegend, showAxis |
| DetailPaneSkeleton | `design-system/skeleton.tsx` | sections, showHeader |
| ImageSkeleton | `design-system/skeleton.tsx` | aspectRatio, rounded |
| AvatarSkeleton | `design-system/skeleton.tsx` | size |
| StatsSkeleton | `design-system/skeleton.tsx` | cards |
| ListSkeleton | `design-system/skeleton.tsx` | items, showAvatar, showMeta |
| PageSkeleton | `design-system/skeleton.tsx` | showHeader, showSidebar |

### Loading Fallbacks
| Component | Usage |
|-----------|-------|
| DashboardFallback | Home page, dashboard |
| CasesListFallback | Cases list page |
| CaseDetailFallback | Case detail page |
| WorkflowFallback | Workflow pages |
| ReportsFallback | Reports section |
| FormFallback | Form pages |
| TableFallback | Table views |
| ChartFallback | Chart sections |
| PageFallback | Generic pages |
| DialogFallback | Modal dialogs |

## Related Files

- `src/components/design-system/skeleton.tsx` - Skeleton components
- `src/components/design-system/loading-fallbacks.tsx` - Pre-built fallbacks
- `src/components/design-system/index.ts` - Re-exports
- `src/app/loading.tsx` - Root loading state
- `src/app/**/loading.tsx` - Route-specific loading states

## References

- [Google Material Design: Skeletons](https://material.io/design/communication/placeholder-usage.html)
- [Nielsen Norman Group: Progress Indicators](https://www.nngroup.com/articles/progress-indicators/)
- [Web.dev: CLS Optimization](https://web.dev/cls/)
- [WAI-ARIA: Live Regions](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships)
