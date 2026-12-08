import { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether an element is intersecting the viewport so off-screen
 * CSS animations can be paused automatically.
 */
export function useInView(rootMargin = '100px') {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, isInView];
}
