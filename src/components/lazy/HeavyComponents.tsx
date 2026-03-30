"use client";

// Lazy load heavy components - template for future use
import dynamic from 'next/dynamic';

// Example of how to lazy load components when they exist:
// export const ChartComponent = dynamic(
//   () => import('../Chart').then(mod => ({ default: mod.default })),
//   {
//     loading: () => <div className="h-64 bg-surface rounded-2xl animate-shimmer" />,
//     ssr: false
//   }
// );

// Placeholder components that can be implemented later
export const createLazyComponent = (importPath: string, fallbackHeight: string = 'h-64') => {
  return dynamic(
    () => import(importPath).catch(() => {
      // Return a simple fallback component if import fails
      return { default: () => <div className={`${fallbackHeight} bg-surface rounded-2xl animate-shimmer`} /> };
    }),
    {
      loading: () => <div className={`${fallbackHeight} bg-surface rounded-2xl animate-shimmer`} />,
      ssr: false
    }
  );
};
