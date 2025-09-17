/**
 * Performance monitoring and optimization utilities
 */

// Performance metrics interface
export interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  firstInputDelay?: number;
  cumulativeLayoutShift?: number;
  memoryUsage?: {
    used: number;
    total: number;
    limit: number;
  };
}

// Performance observer for Web Vitals
class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {};
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
    this.measureLoadTimes();
  }

  private initializeObservers() {
    // Observe paint metrics
    if ('PerformanceObserver' in window) {
      try {
        const paintObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              this.metrics.firstContentfulPaint = entry.startTime;
            }
          }
        });
        paintObserver.observe({ entryTypes: ['paint'] });
        this.observers.push(paintObserver);
      } catch (e) {
        console.warn('Paint observer not supported');
      }

      // Observe LCP
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          this.metrics.largestContentfulPaint = lastEntry.startTime;
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (e) {
        console.warn('LCP observer not supported');
      }

      // Observe FID
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.metrics.firstInputDelay = (entry as any).processingStart - entry.startTime;
          }
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);
      } catch (e) {
        console.warn('FID observer not supported');
      }

      // Observe CLS
      try {
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0;
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          this.metrics.cumulativeLayoutShift = clsValue;
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);
      } catch (e) {
        console.warn('CLS observer not supported');
      }
    }
  }

  private measureLoadTimes() {
    // Measure basic load times
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      this.metrics.loadTime = navigation.loadEventEnd - navigation.fetchStart;
      this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.fetchStart;
    });
  }

  public getMetrics(): PerformanceMetrics {
    // Add memory usage if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit,
      };
    }

    return this.metrics as PerformanceMetrics;
  }

  public logMetrics() {
    const metrics = this.getMetrics();
    console.group('Performance Metrics');
    console.log('Load Time:', metrics.loadTime?.toFixed(2), 'ms');
    console.log('DOM Content Loaded:', metrics.domContentLoaded?.toFixed(2), 'ms');
    
    if (metrics.firstContentfulPaint) {
      console.log('First Contentful Paint:', metrics.firstContentfulPaint.toFixed(2), 'ms');
    }
    
    if (metrics.largestContentfulPaint) {
      console.log('Largest Contentful Paint:', metrics.largestContentfulPaint.toFixed(2), 'ms');
    }
    
    if (metrics.firstInputDelay) {
      console.log('First Input Delay:', metrics.firstInputDelay.toFixed(2), 'ms');
    }
    
    if (metrics.cumulativeLayoutShift) {
      console.log('Cumulative Layout Shift:', metrics.cumulativeLayoutShift.toFixed(4));
    }
    
    if (metrics.memoryUsage) {
      console.log('Memory Usage:', {
        used: `${(metrics.memoryUsage.used / 1024 / 1024).toFixed(2)} MB`,
        total: `${(metrics.memoryUsage.total / 1024 / 1024).toFixed(2)} MB`,
        limit: `${(metrics.memoryUsage.limit / 1024 / 1024).toFixed(2)} MB`,
      });
    }
    
    console.groupEnd();
  }

  public disconnect() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Singleton instance
let performanceMonitor: PerformanceMonitor | null = null;

export function initializePerformanceMonitoring() {
  if (!performanceMonitor && typeof window !== 'undefined') {
    performanceMonitor = new PerformanceMonitor();
    
    // Log metrics after page load
    window.addEventListener('load', () => {
      setTimeout(() => {
        performanceMonitor?.logMetrics();
      }, 1000);
    });
  }
  
  return performanceMonitor;
}

export function getPerformanceMetrics(): PerformanceMetrics | null {
  return performanceMonitor?.getMetrics() || null;
}

// Bundle analyzer helper
export function analyzeBundleSize() {
  if (import.meta.env.DEV) {
    console.group('Bundle Analysis');
    
    // Analyze loaded scripts
    const scripts = Array.from(document.querySelectorAll('script[src]'));
    scripts.forEach((script) => {
      const scriptElement = script as HTMLScriptElement;
      if (scriptElement.src.includes('node_modules') || scriptElement.src.includes('chunk')) {
        console.log('Script:', scriptElement.src.split('/').pop());
      }
    });
    
    // Analyze loaded stylesheets
    const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
    stylesheets.forEach((link) => {
      const linkElement = link as HTMLLinkElement;
      console.log('Stylesheet:', linkElement.href.split('/').pop());
    });
    
    console.groupEnd();
  }
}

// Memory usage monitoring
export function monitorMemoryUsage() {
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    const used = memory.usedJSHeapSize / 1024 / 1024;
    const total = memory.totalJSHeapSize / 1024 / 1024;
    const limit = memory.jsHeapSizeLimit / 1024 / 1024;
    
    console.log(`Memory: ${used.toFixed(2)}MB / ${total.toFixed(2)}MB (limit: ${limit.toFixed(2)}MB)`);
    
    // Warn if memory usage is high
    if (used / limit > 0.8) {
      console.warn('High memory usage detected!');
    }
    
    return { used, total, limit };
  }
  
  return null;
}

// Resource timing analysis
export function analyzeResourceTiming() {
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  
  const analysis = {
    totalResources: resources.length,
    slowResources: resources.filter(r => r.duration > 1000),
    largeResources: resources.filter(r => r.transferSize > 100000),
    cachedResources: resources.filter(r => r.transferSize === 0),
  };
  
  console.group('Resource Analysis');
  console.log('Total Resources:', analysis.totalResources);
  console.log('Slow Resources (>1s):', analysis.slowResources.length);
  console.log('Large Resources (>100KB):', analysis.largeResources.length);
  console.log('Cached Resources:', analysis.cachedResources.length);
  
  if (analysis.slowResources.length > 0) {
    console.log('Slow Resources:', analysis.slowResources.map(r => ({
      name: r.name.split('/').pop(),
      duration: r.duration.toFixed(2) + 'ms'
    })));
  }
  
  console.groupEnd();
  
  return analysis;
}