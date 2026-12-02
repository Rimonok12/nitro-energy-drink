"use client";

import { motion, type MotionValue, type Variants } from "motion/react";

import { socialLinks } from "@/components/icons/social-icons";
import { EASE_OUT, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};

type HeroBarProps = {
  portrait: boolean;
  /** Top offset for the landscape layout; the portrait bar is pinned to the stage bottom. */
  top?: number;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  hidden: boolean;
  animate: string;
  initial: string;
  onBuy: () => void;
  onMore: () => void;
};

const ctaBase =
  "group relative h-11 overflow-hidden px-8 text-sm font-medium transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-hidden sm:px-[45px] sm:text-base";

/** Copy, calls to action and socials along the bottom of the first frame. */
export function HeroBar({
  portrait,
  top,
  y,
  opacity,
  hidden,
  animate,
  initial,
  onBuy,
  onMore,
}: HeroBarProps) {
  return (
    <motion.div
      inert={hidden}
      className={cn(
        "absolute inset-x-0 z-50",
        portrait && "bottom-[max(1.25rem,env(safe-area-inset-bottom))]",
      )}
      style={{ top: portrait ? undefined : top, y, opacity }}
    >
      <motion.div
        initial={initial}
        animate={animate}
        variants={stagger(0.1, 0.55)}
        className={cn(
          "page-container",
          portrait
            ? "flex flex-col items-center gap-4 text-center"
            : "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6",
        )}
      >
        <motion.p
          variants={item}
          className={cn(
            "text-xs leading-[1.5] text-white/90 uppercase sm:text-sm xl:text-base",
            portrait
              ? "max-w-[22rem] [@media(max-height:640px)]:hidden"
              : "max-w-[29rem] max-[1100px]:text-[11px] max-lg:hidden [@media(max-height:560px)]:hidden",
          )}
        >
          Zero sugar, full throttle. A clean caffeine charge built for game day, deadlines and late nights.
        </motion.p>

        <motion.div
          variants={item}
          className={cn("flex items-center justify-center gap-3 sm:gap-[33px]", !portrait && "col-start-2")}
        >
          <button type="button" onClick={onBuy} className={cn(ctaBase, "bg-white text-black")}>
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-brand transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
            <span className="relative">Buy Now</span>
          </button>
          <button
            type="button"
            onClick={onMore}
            className={cn(ctaBase, "border border-white text-white hover:text-black")}
          >
            <span className="absolute inset-0 origin-top scale-y-0 bg-white transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
            <span className="relative">More info</span>
          </button>
        </motion.div>

        <motion.ul
          variants={item}
          className={cn(
            "flex items-center gap-3 lg:gap-8",
            !portrait && "col-start-3 justify-end max-[560px]:hidden",
          )}
        >
          {socialLinks.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`NITRO on ${label}`}
                className="grid size-9 place-items-center rounded-full border border-brand text-brand transition-[background-color,color,translate] duration-300 hover:-translate-y-1 hover:bg-brand hover:text-black focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-hidden lg:size-[42px]"
              >
                <Icon className="size-4 lg:size-[18px]" />
              </a>
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </motion.div>
  );
}
