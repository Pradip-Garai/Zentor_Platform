// Performance optimization utilities
import { memo, useMemo, useCallback } from 'react';

// Cache for API responses
const apiCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const cacheManager = {
  set: (key, data) => {
    apiCache.set(key, {
      data,
      timestamp: Date.now()
    });
  },
  
  get: (key) => {
    const cached = apiCache.get(key);
    if (!cached) return null;
    
    const isExpired = Date.now() - cached.timestamp > CACHE_DURATION;
    if (isExpired) {
      apiCache.delete(key);
      return null;
    }
    
    return cached.data;
  },
  
  clear: () => apiCache.clear()
};

// Optimized Firebase query hook
export const useOptimizedQuery = (queryFn, dependencies = []) => {
  return useMemo(() => {
    const cacheKey = JSON.stringify(dependencies);
    const cached = cacheManager.get(cacheKey);
    
    if (cached) {
      return cached;
    }
    
    return queryFn().then(result => {
      cacheManager.set(cacheKey, result);
      return result;
    });
  }, dependencies);
};

// Debounced search
export const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Component memoization wrapper
export const optimizeComponent = (Component) => {
  return memo(Component, (prevProps, nextProps) => {
    // Custom comparison logic
    return JSON.stringify(prevProps) === JSON.stringify(nextProps);
  });
};
