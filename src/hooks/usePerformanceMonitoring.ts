import { useEffect, useRef } from 'react';

interface PerformanceMetrics {
  componentLoadTime: number;
  renderTime: number;
  memoryUsage?: number;
}

export const usePerformanceMonitoring = (componentName: string) => {
  const startTimeRef = useRef<number>(performance.now());
  const metricsRef = useRef<PerformanceMetrics>({
    componentLoadTime: 0,
    renderTime: 0
  });

  useEffect(() => {
    const endTime = performance.now();
    metricsRef.current.componentLoadTime = endTime - startTimeRef.current;

    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName}:`, {
        loadTime: `${metricsRef.current.componentLoadTime.toFixed(2)}ms`,
        memoryUsage: (performance as any).memory ? 
          `${((performance as any).memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB` : 
          'N/A'
      });
    }

    // Report slow loading components
    if (metricsRef.current.componentLoadTime > 100) {
      console.warn(`[Performance Warning] ${componentName} took ${metricsRef.current.componentLoadTime.toFixed(2)}ms to load`);
    }

  }, [componentName]);

  return metricsRef.current;
};

// Hook for monitoring section visibility performance
export const useSectionVisibility = (sectionName: string, threshold = 0.1) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const startTime = performance.now();
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const visibilityTime = performance.now() - startTime;
          setIsVisible(true);
          
          if (process.env.NODE_ENV === 'development') {
            console.log(`[Section Visibility] ${sectionName} became visible in ${visibilityTime.toFixed(2)}ms`);
          }
        }
      },
      { 
        threshold,
        rootMargin: '50px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [sectionName, threshold]);

  return { sectionRef, isVisible };
};

export default usePerformanceMonitoring;