// src/components/layout/AppLayout.tsx
// Main app layout with navigation and content area

import { ReactNode } from 'react';
import { Navigation } from './Navigation';

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800">
      <Navigation />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};