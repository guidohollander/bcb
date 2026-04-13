'use client';

import { usePageGuide } from '@/components/providers/guide-provider';

export function PageGuide() {
  usePageGuide('dashboard');
  return null;
}
