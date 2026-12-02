"use client";

import { animate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect } from "react";

const POINTER_SPRING = { stiffness: 55, damping: 18 };

/**
 * A slow idle float plus a pointer position in -1..1 for parallax. Both stay at rest for
 * reduced motion and touch screens, and the float only runs while the hero is on screen.
 */
export function useAmbientMotion(active: boolean) {
  const reduceMotion = useReducedMotion();
  const float = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, POINTER_SPRING);
  const smoothY = useSpring(pointerY, POINTER_SPRING);

  useEffect(() => {
    if (reduceMotion || !active) return;
    const loop = animate(float, [-1, 1], {
      duration: 3.4,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
    return () => loop.stop();
  }, [float, active, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX, pointerY, reduceMotion]);

  return { float, pointerX: smoothX, pointerY: smoothY };
}
