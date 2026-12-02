"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

import { landscape, pickLayout, type StageLayout } from "./stage";

export type StageFit = {
  layout: StageLayout;
  /** Design pixel to screen pixel ratio. */
  s: number;
  ox: number;
  oy: number;
  width: number;
  height: number;
};

function measure(width: number, height: number): StageFit {
  const layout = pickLayout(width, height);
  const s = Math.min(width / layout.width, height / layout.height);
  return {
    layout,
    s,
    ox: (width - layout.width * s) / 2,
    oy: (height - layout.height * s) / 2,
    width,
    height,
  };
}

const SERVER_FIT = measure(landscape.width, landscape.height);

/** Fits the design canvas inside the stage (like object-fit: contain) and keeps it in sync on resize. */
export function useStageFit(ref: RefObject<HTMLElement | null>) {
  const [fit, setFit] = useState<StageFit>(SERVER_FIT);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      setFit((current) =>
        current.width === clientWidth && current.height === clientHeight
          ? current
          : measure(clientWidth, clientHeight),
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return fit;
}
