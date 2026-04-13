// Loading Skeleton Design System
// Provides consistent, polished loading states across the application

'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'card' | 'text' | 'circle' | 'button' | 'image';
  width?: string | number;
  height?: string | number;
  shimmer?: boolean;
  lines?: number;
  style?: React.CSSProperties;
}

/**
 * Base Skeleton Component with Shimmer Animation
 * 
 * Usage:
 * <Skeleton className="h-4 w-32" /> - Single line
 * <Skeleton variant="card" className="h-40" /> - Card placeholder
 * <Skeleton variant="text" lines={3} /> - Multiple text lines
 * <Skeleton variant="circle" className="h-12 w-12" /> - Avatar/circle
 */
export function Skeleton({
  className,
  variant = 'default',
  width,
  height,
  shimmer = true,
  lines = 1,
}: SkeletonProps) {
  const baseClasses = cn(
    // Base skeleton styling
    'relative overflow-hidden rounded-md bg-slate-200',
    
    // Shimmer animation (respects reduced motion)
    shimmer && 'animate-pulse',
    shimmer && 'motion-reduce:animate-none',
    
    // Variant-specific styling
    variant === 'circle' && 'rounded-full',
    variant === 'card' && 'rounded-lg',
    variant === 'button' && 'rounded-md',
    
    className
  );

  const style = {
    width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  // Multiple lines for text variant
  if (variant === 'text' && lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              baseClasses,
              // Last line is shorter for natural text appearance
              i === lines - 1 && 'w-3/4'
            )}
            style={{
              ...style,
              width: i === lines - 1 && !width ? '75%' : style.width,
            }}
          />
        ))}
      </div>
    );
  }

  return <div className={baseClasses} style={style} />;
}

/**
 * Skeleton with Shimmer Gradient Overlay
 * Enhanced visual effect for premium loading states
 */
export function SkeletonShimmer({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-slate-200',
        className
      )}
    >
      {children}
      {/* Shimmer gradient overlay */}
      <div
        className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
        }}
      />
    </div>
  );
}

/**
 * Card Skeleton - Preserves card dimensions and layout
 */
export function CardSkeleton({
  className,
  header = true,
  rows = 3,
  footer = false,
}: {
  className?: string;
  header?: boolean;
  rows?: number;
  footer?: boolean;
}) {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white p-4 shadow-sm', className)}>
      {header && (
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
      )}
      
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
      
      {footer && (
        <div className="mt-4 flex justify-end gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      )}
    </div>
  );
}

/**
 * Table Skeleton - Mimics table structure
 */
export function TableSkeleton({
  rows = 5,
  columns = 4,
  showHeader = true,
}: {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {showHeader && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex gap-4">
            {Array.from({ length: columns }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-4 flex-1"
                width={i === columns - 1 ? '60%' : undefined}
              />
            ))}
          </div>
        </div>
      )}
      
      <div className="divide-y divide-slate-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-4 py-3">
            <div className="flex items-center gap-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  className="h-4 flex-1"
                  width={colIndex === 0 ? '80%' : colIndex === columns - 1 ? '40%' : undefined}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Form Skeleton - Preserves form layout
 */
export function FormSkeleton({
  fields = 4,
  columns = 2,
  showButtons = true,
}: {
  fields?: number;
  columns?: number;
  showButtons?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className={`grid gap-4 ${columns === 2 ? 'md:grid-cols-2' : ''}`}>
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      
      {showButtons && (
        <div className="flex justify-end gap-2 pt-4">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      )}
    </div>
  );
}

/**
 * Chart Skeleton - Mimics chart appearance
 */
export function ChartSkeleton({
  className,
  showLegend = true,
  showAxis = true,
}: {
  className?: string;
  showLegend?: boolean;
  showAxis?: boolean;
}) {
  return (
    <div className={cn('space-y-4', className)}>
      {showLegend && (
        <div className="flex gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>
      )}
      
      <div className="relative h-48 rounded-lg border border-slate-200 bg-slate-50 p-4">
        {/* Chart bars */}
        <div className="flex h-full items-end justify-around gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton
              key={i}
              className="w-8 rounded-t"
              style={{ height: `${20 + Math.random() * 60}%` }}
            />
          ))}
        </div>
        
        {showAxis && (
          <>
            <Skeleton className="absolute bottom-0 left-0 right-0 h-px" />
            <Skeleton className="absolute bottom-0 left-0 top-0 w-px" />
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Detail Pane Skeleton - For case details, side panels
 */
export function DetailPaneSkeleton({
  sections = 3,
  showHeader = true,
}: {
  sections?: number;
  showHeader?: boolean;
}) {
  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      )}
      
      {Array.from({ length: sections }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton variant="text" lines={2} />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Image Placeholder with Blur Effect
 */
export function ImageSkeleton({
  className,
  aspectRatio = '16/9',
  rounded = true,
}: {
  className?: string;
  aspectRatio?: string;
  rounded?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-slate-200',
        rounded && 'rounded-lg',
        className
      )}
      style={{ aspectRatio }}
    >
      {/* Blur placeholder pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-300" />
      
      {/* Shimmer overlay */}
      <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      
      {/* Icon placeholder */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          className="h-12 w-12 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Avatar Skeleton - For user/avatar placeholders
 */
export function AvatarSkeleton({
  size = 'md',
  className,
}: {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizeClasses = {
    xs: 'h-6 w-6',
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  return (
    <Skeleton
      variant="circle"
      className={cn(sizeClasses[size], className)}
    />
  );
}

/**
 * Dashboard Stats Skeleton
 */
export function StatsSkeleton({
  cards = 4,
}: {
  cards?: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-8 w-16" />
          <Skeleton className="mt-1 h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

/**
 * List Skeleton - For case lists, item lists
 */
export function ListSkeleton({
  items = 5,
  showAvatar = true,
  showMeta = true,
}: {
  items?: number;
  showAvatar?: boolean;
  showMeta?: boolean;
}) {
  return (
    <div className="divide-y divide-slate-200">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          {showAvatar && <Skeleton className="h-10 w-10 rounded-full" />}
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              {showMeta && <Skeleton className="h-3 w-20" />}
            </div>
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Page Skeleton - Full page layout skeleton
 */
export function PageSkeleton({
  showHeader = true,
  showSidebar = false,
}: {
  showHeader?: boolean;
  showSidebar?: boolean;
}) {
  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
      )}
      
      <div className={`grid gap-6 ${showSidebar ? 'lg:grid-cols-[1fr_300px]' : ''}`}>
        <div className="space-y-6">
          <CardSkeleton />
          <CardSkeleton rows={5} />
        </div>
        
        {showSidebar && (
          <div className="space-y-6">
            <CardSkeleton rows={3} />
            <CardSkeleton rows={4} />
          </div>
        )}
      </div>
    </div>
  );
}

// Export all skeleton components
export default {
  Skeleton,
  SkeletonShimmer,
  CardSkeleton,
  TableSkeleton,
  FormSkeleton,
  ChartSkeleton,
  DetailPaneSkeleton,
  ImageSkeleton,
  AvatarSkeleton,
  StatsSkeleton,
  ListSkeleton,
  PageSkeleton,
};
