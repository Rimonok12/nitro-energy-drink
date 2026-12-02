"use client";

import { useEffect, type RefObject } from "react";

import { SNAP_POINTS } from "./stage";

/** Keeps the #about and #shop anchors exactly where frames two and three are reached. */
export function useFrameAnchors(
  sectionRef: RefObject<HTMLElement | null>,
  aboutRef: RefObject<HTMLElement | null>,
  shopRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const place = () => {
      const distance = section.offsetHeight - window.innerHeight;
      if (aboutRef.current) aboutRef.current.style.top = `${distance * SNAP_POINTS[1]}px`;
      if (shopRef.current) shopRef.current.style.top = `${distance * SNAP_POINTS[2]}px`;
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(section);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [sectionRef, aboutRef, shopRef]);
}
