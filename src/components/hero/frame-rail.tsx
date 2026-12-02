"use client";

import { motion, type MotionValue } from "motion/react";

import type { SectionId } from "@/lib/sections";
import { cn } from "@/lib/utils";

const FRAMES: { id: SectionId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "shop", label: "Shop" },
];

type FrameRailProps = {
  frame: number;
  opacity: MotionValue<number>;
  /** True once the rail has faded out, so it stops catching clicks and focus. */
  hidden: boolean;
  onJump: (id: SectionId) => void;
};

/** Slider-style pagination for the three pinned frames. */
export function FrameRail({ frame, opacity, hidden, onJump }: FrameRailProps) {
  return (
    <motion.nav
      aria-label="Hero frames"
      inert={hidden}
      className={cn(
        "absolute top-1/2 right-3 z-50 hidden -translate-y-1/2 md:block xl:right-6",
        hidden && "pointer-events-none",
      )}
      style={{ opacity }}
    >
      <ol className="flex flex-col items-end gap-4">
        {FRAMES.map(({ id, label }, index) => {
          const current = index === frame;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onJump(id)}
                aria-current={current ? "step" : undefined}
                className="group flex items-center gap-3 rounded-sm py-1 pl-1 text-[11px] tracking-[0.2em] uppercase focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-hidden"
              >
                {/* Labels collapse when not shown, so the rail never covers the cans next to it. */}
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-[max-width,opacity,color] duration-500",
                    current
                      ? "max-w-32 text-brand opacity-100"
                      : "max-w-0 opacity-0 group-hover:max-w-32 group-hover:opacity-70 group-focus-visible:max-w-32 group-focus-visible:opacity-70",
                  )}
                >
                  0{index + 1} {label}
                </span>
                <span
                  className={cn(
                    "h-px transition-all duration-500 ease-out-expo group-focus-visible:bg-brand",
                    current ? "w-10 bg-brand" : "w-5 bg-white/35 group-hover:w-7 group-hover:bg-white/70",
                  )}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </motion.nav>
  );
}
