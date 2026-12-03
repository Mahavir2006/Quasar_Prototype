'use client';

import { Toaster } from '@/components/ui/Toast';
import { Cursor } from '@/components/fx/Cursor';
import { Grain } from '@/components/fx/Grain';
import { ScrollProgress } from '@/components/fx/ScrollProgress';
import { ReactNode } from 'react';

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
      <Cursor />
      <Grain opacity={0.035} />
      <ScrollProgress />
    </>
  );
}