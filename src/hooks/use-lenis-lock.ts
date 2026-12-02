"use client";

import { useLenis } from "lenis/react";
import { useEffect } from "react";

/** Pauses smooth scrolling while an overlay owns the page, so wheel input can't move the content behind it. */
export function useLenisLock(active: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!active || !lenis) return;
    lenis.lock();
    return () => lenis.unlock();
  }, [active, lenis]);
}
