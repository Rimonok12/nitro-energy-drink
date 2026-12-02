"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { lineReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** A heading line that slides up from behind a mask. Use inside a parent with `stagger()` variants. */
export function RevealLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className="block overflow-hidden">
      {/* Right padding keeps the italic overhang inside the mask, so gradient text isn't clipped. */}
      <motion.span variants={lineReveal} className={cn("inline-block pr-[0.12em]", className)}>
        {children}
      </motion.span>
    </span>
  );
}
