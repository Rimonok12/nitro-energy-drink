"use client";

import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import { useEffect, useRef } from "react";

import { brandName, formatPrice, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";

import { across, CAN_RATIO, CENTER_SLOT, ease, HERO_CAN_SIZES, LINEUP_CAN_SIZES } from "./stage";
import type { StageFit } from "./use-stage-fit";

const SLOT_SPRING = { type: "spring", stiffness: 140, damping: 22, mass: 0.9 } as const;

type StageCanProps = {
  product: Product;
  fit: StageFit;
  slot: number;
  /** The hero can is the one that travels through all three frames. */
  hero?: boolean;
  a: MotionValue<number>;
  b: MotionValue<number>;
  float?: MotionValue<number>;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
  interactive: boolean;
  showInfo: boolean;
  intro?: { variants: Variants; animate: string; initial: string };
  onSelect: (product: Product, slot: number) => void;
};

export function StageCan({
  product,
  fit,
  slot,
  hero = false,
  a,
  b,
  float,
  pointerX,
  pointerY,
  interactive,
  showInfo,
  intro,
  onSelect,
}: StageCanProps) {
  const { layout, s, ox, oy } = fit;
  const reduceMotion = useReducedMotion();
  const target = layout.slots[slot];
  const slotX = useMotionValue(target.x);
  const slotY = useMotionValue(target.y);
  const slotH = useMotionValue(target.h);
  const wrapFade = useMotionValue(1);
  const previous = useRef({ slot, kind: layout.kind });

  // Glide between carousel slots; jump when the layout itself changes or motion is reduced.
  useEffect(() => {
    const last = previous.current;
    previous.current = { slot, kind: layout.kind };

    const jumpToTarget = () => {
      slotX.jump(target.x);
      slotY.jump(target.y);
      slotH.jump(target.h);
      wrapFade.jump(1);
    };

    if (last.kind !== layout.kind || (reduceMotion && last.slot !== slot)) {
      jumpToTarget();
      return;
    }
    if (last.slot === slot) return;

    // Wrapping from one end of the line-up to the other: fade across instead of flying over the others.
    if (Math.abs(last.slot - slot) > CENTER_SLOT) {
      let landed = false;
      const fadeOut = animate(wrapFade, 0, { duration: 0.18 });
      fadeOut.then(() => {
        if (landed) return;
        landed = true;
        slotX.jump(target.x);
        slotY.jump(target.y + 40);
        slotH.jump(target.h);
        animate(slotY, target.y, SLOT_SPRING);
        animate(wrapFade, 1, { duration: 0.35 });
      });
      return () => {
        fadeOut.stop();
        // Interrupted mid-fade: land on the new slot so the next move starts from the right place.
        if (!landed) jumpToTarget();
        landed = true;
      };
    }

    const animations = [
      animate(slotX, target.x, SLOT_SPRING),
      animate(slotY, target.y, SLOT_SPRING),
      animate(slotH, target.h, SLOT_SPRING),
      animate(wrapFade, 1, { duration: 0.2 }),
    ];
    return () => animations.forEach((animation) => animation.stop());
  }, [slot, layout.kind, target.x, target.y, target.h, reduceMotion, slotX, slotY, slotH, wrapFade]);

  const distance = Math.abs(slot - CENTER_SLOT);
  const enterStart = hero ? 0.04 : 0.1 + distance * 0.07;
  const enterEnd = hero ? 1 : 0.86 + distance * 0.04;
  const timeline = () => ({ ta: ease(a.get()), tb: ease(b.get(), enterStart, enterEnd) });

  const [first, second] = layout.hero;
  const x = useTransform(() => {
    const { ta, tb } = timeline();
    const end = slotX.get();
    return ox + across(hero ? [first.x, second.x, end] : [end, end, end], ta, tb) * s;
  });
  const y = useTransform(() => {
    const { ta, tb } = timeline();
    const end = slotY.get();
    const below = end + layout.drop;
    return oy + across(hero ? [first.y, second.y, end] : [below, below, end], ta, tb) * s;
  });
  const base = hero ? layout.heroBase : layout.lineupBase;
  const rotate = useTransform(() => {
    const { ta, tb } = timeline();
    return hero ? across([first.r, second.r, 0], ta, tb) : 0;
  });
  const scale = useTransform(() => {
    const { ta, tb } = timeline();
    const end = slotH.get();
    return across(hero ? [first.h, second.h, end] : [end, end, end], ta, tb) / base;
  });
  const opacity = useTransform(() => (hero ? 1 : Math.min(1, b.get() * 4)) * wrapFade.get());

  // Idle float and pointer parallax only while the can rests on the first frame.
  const rest = () => 1 - ease(a.get());
  const restX = useTransform(() => (pointerX ? pointerX.get() * 16 : 0) * rest());
  const restY = useTransform(
    () => ((float ? float.get() * 10 : 0) + (pointerY ? pointerY.get() * 10 : 0)) * rest(),
  );
  const restRotate = useTransform(() => (pointerX ? pointerX.get() * 2.5 : 0) * rest());
  const shine = useTransform(() => `${42 + (pointerX ? pointerX.get() * 18 : 0)}%`);

  const isCenter = slot === CENTER_SLOT;
  const shadowOpacity = useTransform(() => ease(b.get(), 0.5, 1) * (isCenter ? 0 : 0.75));

  const infoX = useTransform(() => ox + slotX.get() * s);
  const infoY = useTransform(() => {
    const tb = ease(b.get(), enterStart + 0.08, 1);
    const top = slotY.get() + slotH.get() / 2 + layout.infoGap + (isCenter ? 22 : 0);
    return oy + (top + layout.drop * (1 - tb)) * s;
  });
  const infoOpacity = useTransform(() => ease(b.get(), 0.55, 1) * wrapFade.get());

  const boxHeight = base * s;
  const boxWidth = boxHeight * CAN_RATIO;
  const zIndex = hero && !interactive ? 35 : 34 - distance;

  return (
    <>
      <motion.div className="absolute top-0 left-0" style={{ x, y, zIndex, opacity }}>
        <motion.div style={{ x: restX, y: restY, rotate: restRotate }}>
          <motion.div variants={intro?.variants} initial={intro?.initial} animate={intro?.animate}>
            <motion.button
              type="button"
              // Roving tab stop: arrow keys move through the line-up, Tab leaves it.
              tabIndex={interactive && isCenter ? 0 : -1}
              aria-hidden={!interactive}
              aria-label={isCenter ? `View ${product.name} details` : `Show ${product.name}`}
              data-centered={(interactive && isCenter) || undefined}
              data-focus-target={interactive && isCenter ? "shop" : undefined}
              onClick={() => interactive && onSelect(product, slot)}
              className={cn(
                "group relative block origin-center rounded-[22%/8%] outline-hidden",
                "transition-[translate] duration-500 ease-out-expo",
                "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black",
                interactive ? "cursor-pointer hover:-translate-y-3" : "pointer-events-none",
              )}
              style={{
                width: boxWidth,
                height: boxHeight,
                marginLeft: -boxWidth / 2,
                marginTop: -boxHeight / 2,
                rotate,
                scale,
              }}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-[8%_-30%] rounded-full blur-3xl transition-opacity duration-500",
                  interactive && isCenter ? "opacity-60" : "opacity-0",
                  interactive && "group-hover:opacity-70",
                )}
                style={{ background: `radial-gradient(closest-side, ${product.glow}, transparent)` }}
              />
              <Image
                src={product.image}
                alt=""
                fill
                draggable={false}
                data-hero-can={hero || undefined}
                preload={hero}
                loading={hero ? undefined : "eager"}
                quality={85}
                sizes={hero ? HERO_CAN_SIZES : LINEUP_CAN_SIZES}
                className="pointer-events-none object-contain select-none"
              />
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-[9%_3%] rounded-[8%/3%] mix-blend-soft-light"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, transparent 0%, rgb(255 255 255 / 0%) 30%, rgb(255 255 255 / 55%) 50%, rgb(255 255 255 / 0%) 70%, transparent 100%)",
                  backgroundSize: "60% 100%",
                  backgroundRepeat: "no-repeat",
                  backgroundPositionX: shine,
                }}
              />
              <motion.span
                aria-hidden
                className="pointer-events-none absolute -bottom-[2.5%] left-1/2 h-[6%] w-[105%] -translate-x-1/2 rounded-[50%] bg-black blur-md"
                style={{ opacity: shadowOpacity }}
              />
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>

      {showInfo && (
        <motion.div
          className="absolute top-0 left-0 z-40"
          style={{ x: infoX, y: infoY, opacity: infoOpacity }}
          aria-hidden={!interactive}
        >
          <div className="flex w-[max(9rem,calc(var(--s)*14rem))] -translate-x-1/2 flex-col items-center gap-[calc(var(--s)*3px)] text-center">
            <h3 className="font-display text-[length:max(13px,calc(var(--s)*24px))] leading-[1.5] font-black tracking-tight italic">
              {brandName(product.name)}
            </h3>
            <p className="text-[length:max(11px,calc(var(--s)*17px))] leading-[1.5] text-white/58">
              {product.tagline}
            </p>
            <p className="text-[length:max(13px,calc(var(--s)*24px))] leading-[1.5] font-extrabold tabular-nums">
              {formatPrice(product.price)}
            </p>
          </div>
        </motion.div>
      )}
    </>
  );
}
