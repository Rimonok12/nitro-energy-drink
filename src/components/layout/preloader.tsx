"use client";

import { useLenis } from "lenis/react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControlsWithThen,
  type MotionValue,
  type Variants,
} from "motion/react";
import { useEffect } from "react";

import { useIntro } from "@/components/providers/intro-provider";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";

// Both limits count from navigation start, since the server-rendered overlay is
// on screen from the first paint. The closing count-up adds another 0.4s.
const MIN_VISIBLE_MS = 1100;
const MAX_WAIT_MS = 3100;

const WORDMARK = "type-display block px-[0.08em] text-[clamp(4rem,14vw,12rem)] normal-case";

const overlayVariants: Variants = {
  // pointerEvents can't be tweened, so it switches off at once and the page
  // takes clicks while the overlay is still lifting.
  exit: { y: "-100%", pointerEvents: "none", transition: { duration: 0.9, ease: EASE_IN_OUT } },
};

// Drifts down while the overlay lifts, so the content trails behind the edge.
const contentVariants: Variants = {
  exit: { y: "30%", opacity: 0, transition: { duration: 0.9, ease: EASE_IN_OUT } },
};

/**
 * Waits for the hero can the page already renders. It goes through next/image,
 * so fetching the raw file here would only download it a second time.
 */
async function heroCanLoaded() {
  const image = document.querySelector<HTMLImageElement>("img[data-hero-can]");
  if (!image) return;

  if (!image.complete) {
    await new Promise((resolve) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    });
  }
  await image.decode();
}

function untilElapsed(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, Math.max(0, ms - performance.now()));
  });
}

/**
 * Counts from 0 to 100 as the fonts and hero can finish loading, then calls
 * `onComplete` once the number lands on 100.
 */
function useLoadProgress(enabled: boolean, onComplete: () => void): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let target = 0;
    let counter: AnimationPlaybackControlsWithThen | undefined;

    // Only ever counts up, so an asset that settles late can't pull it back.
    const countTo = (value: number, duration: number) => {
      if (value <= target) return;
      target = value;
      counter?.stop();
      counter = animate(progress, value, { duration, ease: EASE_OUT });
    };

    const assets = [document.fonts.ready, heroCanLoaded()];
    let settled = 0;
    const assetsSettled = Promise.allSettled(
      assets.map((asset) =>
        asset.finally(() => {
          settled += 1;
          if (!cancelled) countTo((settled / assets.length) * 100, 1);
        }),
      ),
    );

    async function finish() {
      await Promise.all([
        Promise.race([assetsSettled, untilElapsed(MAX_WAIT_MS)]),
        untilElapsed(MIN_VISIBLE_MS),
      ]);
      if (cancelled) return;

      countTo(100, 0.4);
      await counter;
      if (!cancelled) onComplete();
    }

    void finish();

    return () => {
      cancelled = true;
      counter?.stop();
    };
  }, [enabled, onComplete, progress]);

  return progress;
}

function usePageScrollLock(locked: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      root.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [lenis, locked]);
}

export function Preloader() {
  const { ready, markReady } = useIntro();
  const reduceMotion = useReducedMotion();
  const loading = !ready && !reduceMotion;
  const progress = useLoadProgress(loading, markReady);

  const percent = useTransform(progress, (value) => Math.round(value));
  const completion = useTransform(progress, [0, 100], [0, 1]);
  const fillClip = useTransform(progress, (value) => `inset(0 ${100 - value}% 0 0)`);

  usePageScrollLock(loading);

  // No intro with reduced motion: the overlay is hidden by CSS from the first
  // paint, so hand over to the page straight away.
  useEffect(() => {
    if (reduceMotion) markReady();
  }, [reduceMotion, markReady]);

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          key="preloader"
          aria-hidden="true"
          variants={overlayVariants}
          exit="exit"
          className="fixed inset-0 z-100 touch-none overflow-hidden bg-black select-none motion-reduce:hidden"
        >
          <motion.div
            style={{ opacity: completion }}
            className="absolute inset-0 bg-[radial-gradient(45%_35%_at_50%_45%,rgb(224_230_0/0.16),transparent)]"
          />

          <motion.div variants={contentVariants} className="relative flex h-full flex-col">
            <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5">
              <div className="relative animate-in duration-1000 ease-out-expo fill-mode-both blur-in-sm fade-in slide-in-from-bottom-8">
                <span className={`${WORDMARK} text-white/15 type-outline`}>NiTRO</span>
                <motion.span
                  style={{ clipPath: fillClip }}
                  className={`${WORDMARK} absolute inset-0 text-brand`}
                >
                  NiTRO
                </motion.span>
              </div>
              <p className="animate-in text-center text-xs tracking-[0.2em] text-white/50 uppercase delay-300 duration-1000 fill-mode-both fade-in sm:text-sm sm:tracking-[0.3em]">
                Zero sugar · High intensity
              </p>
            </div>

            <div className="page-container flex animate-in items-end justify-between pb-6 delay-200 duration-1000 fill-mode-both fade-in sm:pb-8">
              <p className="flex items-center gap-2.5 pb-2 text-xs tracking-[0.2em] text-white/50 uppercase sm:text-sm sm:tracking-[0.3em]">
                <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                Charging up
              </p>
              <p className="flex items-start text-6xl leading-none font-light tabular-nums sm:text-8xl">
                <motion.span>{percent}</motion.span>
                <span className="mt-1 text-base text-brand sm:mt-2 sm:text-2xl">%</span>
              </p>
            </div>
          </motion.div>

          <motion.div
            style={{ scaleX: completion }}
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
