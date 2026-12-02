"use client";

import { useLenis } from "lenis/react";
import { useEffect, type RefObject } from "react";

import { ease, SNAP_POINTS } from "./stage";

const IDLE_DELAY = 150;
const SNAP_DURATION = 1.15;
/** Only the user's own wheel or touch input snaps, so anchor jumps land exactly where they aim. */
const INPUT_WINDOW = 2500;
/** How far into a transition the user has to scroll before the snap commits to the next frame. */
const COMMIT = 0.1;

/**
 * Settles the pinned hero on a designed frame once the user stops scrolling,
 * leaning towards the direction they were heading.
 */
export function useFrameSnap(sectionRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis || !enabled) return;
    const instance = lenis;
    let idle: number | undefined;
    let fallback: number | undefined;
    let snapping = false;
    let direction = 1;
    let lastInput = 0;

    const finish = () => {
      snapping = false;
      window.clearTimeout(fallback);
    };

    const schedule = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, IDLE_DELAY);
    };

    const settle = () => {
      const section = sectionRef.current;
      if (!section) return;
      // Still moving, so this was a stalled frame rather than an idle page.
      if (instance.isScrolling) return schedule();
      if (performance.now() - lastInput > INPUT_WINDOW) return;

      const start = section.getBoundingClientRect().top + window.scrollY;
      const distance = section.offsetHeight - window.innerHeight;
      const progress = (instance.scroll - start) / distance;
      if (progress <= 0.002 || progress >= 0.998) return;

      const segment = Math.min(1, Math.floor(progress / SNAP_POINTS[1]));
      const within = (progress - segment * SNAP_POINTS[1]) / SNAP_POINTS[1];
      const forward = direction > 0 ? within > COMMIT : within > 1 - COMMIT;
      const target = start + SNAP_POINTS[segment + (forward ? 1 : 0)] * distance;
      if (Math.abs(target - instance.scroll) < 2) return;

      snapping = true;
      window.clearTimeout(fallback);
      // An interrupted snap never completes, so release it and look again.
      fallback = window.setTimeout(
        () => {
          snapping = false;
          schedule();
        },
        SNAP_DURATION * 1000 + 300,
      );
      instance.scrollTo(target, { duration: SNAP_DURATION, easing: (t) => ease(t), onComplete: finish });
    };

    const stopInput = instance.on("virtual-scroll", ({ deltaX, deltaY }) => {
      lastInput = performance.now();
      // A new gesture takes over from a running snap.
      if (snapping && (deltaX || deltaY)) finish();
    });
    const stopScroll = instance.on("scroll", ({ velocity }) => {
      if (velocity !== 0) direction = Math.sign(velocity);
      if (!snapping) schedule();
    });

    return () => {
      stopInput();
      stopScroll();
      window.clearTimeout(idle);
      window.clearTimeout(fallback);
    };
  }, [lenis, enabled, sectionRef]);
}
