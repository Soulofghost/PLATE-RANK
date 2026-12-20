import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly animates a numeric value using requestAnimationFrame with an ease-out cubic curve.
 * Immediately snaps when prefers-reduced-motion is active or when the target delta is zero.
 */
export function useCountUp(target: number, durationMs = 420): number {
  const safeTarget = Number.isFinite(target) ? target : 0;
  const [display, setDisplay] = useState<number>(safeTarget);
  const previousRef = useRef<number>(safeTarget);

  useEffect(() => {
    const startVal = previousRef.current;
    if (startVal === safeTarget || prefersReducedMotion() || durationMs <= 0) {
      previousRef.current = safeTarget;
      setDisplay(safeTarget);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const delta = safeTarget - startVal;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - t) ** 3;
      const current = startVal + delta * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = safeTarget;
        setDisplay(safeTarget);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      previousRef.current = safeTarget;
    };
  }, [safeTarget, durationMs]);

  return display;
}
