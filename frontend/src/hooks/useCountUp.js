import { useEffect, useRef, useState } from "react";

/*
  useCountUp(target, duration)
  -----------------------------
  Animates a number from 0 up to `target` once the element attached via
  the returned `ref` scrolls into view — used by the Home page's
  animated stats. Only fires once (an IntersectionObserver that
  disconnects itself after the first intersection), so scrolling past
  the stats section repeatedly never re-triggers the count.

  Respects `prefers-reduced-motion`: jumps straight to the final value
  instead of animating, same policy as the rest of the app (see
  Hero.css's blob animation for the existing precedent).
*/
export function useCountUp(target, duration = 1800) {
  const [value, setValue] = useState(0);
  const elementRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const node = elementRef.current;
    if (!node) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        if (prefersReducedMotion) {
          setValue(target);
          return;
        }

        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
          setValue(Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target, duration]);

  return { value, ref: elementRef };
}
