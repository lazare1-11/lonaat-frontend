"use client";

import { useEffect, useRef } from 'react';
import { PerformanceMonitor } from '@/lib/performance';

interface PerformanceMonitorProps {
  componentName: string;
  children: React.ReactNode;
}

export default function PerformanceMonitorComponent({ 
  componentName, 
  children 
}: PerformanceMonitorProps) {
  const renderCount = useRef(0);
  
  useEffect(() => {
    renderCount.current += 1;
    
    // Warn about excessive re-renders in development
    if (process.env.NODE_ENV === 'development' && renderCount.current > 10) {
      console.warn(
        `Component ${componentName} has re-rendered ${renderCount.current} times. Consider optimization.`
      );
    }
    
    PerformanceMonitor.start(`${componentName}-render`);
    
    return () => {
      PerformanceMonitor.end(`${componentName}-render`);
    };
  });

  return <>{children}</>;
}

// HOC for performance monitoring
export function withPerformanceMonitoring<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return function MonitoredComponent(props: P) {
    return (
      <PerformanceMonitorComponent componentName={componentName}>
        <Component {...props} />
      </PerformanceMonitorComponent>
    );
  };
}
