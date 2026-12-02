"use client";

import { useLenis } from "lenis/react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import Image from "next/image";
import { useCallback, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { useProductDialog } from "@/components/product/product-dialog";
import { useIntro } from "@/components/providers/intro-provider";
import { EASE_OUT } from "@/lib/motion";
import { FEATURED_ID, products, type Product } from "@/lib/products";
import { focusSection, SCROLL_DURATION, type SectionId } from "@/lib/sections";

import { FrameRail } from "./frame-rail";
import { HeroBar } from "./hero-bar";
import { LineupCaption } from "./lineup-caption";
import {
  across,
  CENTER_SLOT,
  ease,
  nearestFrame,
  phase,
  PHOTO_RATIO,
  PHOTO_SIZES,
  slotFor,
  type Frames,
  type Point,
} from "./stage";
import { StageCan } from "./stage-can";
import { useAmbientMotion } from "./use-ambient-motion";
import { useFrameAnchors } from "./use-frame-anchors";
import { useFrameSnap } from "./use-frame-snap";
import { useStageFit, type StageFit } from "./use-stage-fit";

const FEATURED_INDEX = products.findIndex((product) => product.id === FEATURED_ID);
const TAGLINE = ["Since", "2002", "Prod", "ucing"];
/** Scroll progress after which the frame rail fades away with the pinned section. */
const RAIL_EXIT = 0.985;

const headerIntro: Variants = {
  hidden: { clipPath: "inset(0% 0% 100% 0%)", y: 80 },
  show: {
    clipPath: "inset(0% 0% 0% 0%)",
    y: 0,
    transition: { duration: 1.3, ease: EASE_OUT, delay: 0.1 },
  },
};

const canIntro: Variants = {
  hidden: { opacity: 0, x: 260, y: 30, rotate: 16, scale: 0.86 },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 52, damping: 15, mass: 1.1, delay: 0.3 },
  },
};

type Window = readonly [start: number, end: number];

/** Screen position of an element travelling through the three frames, with its own timing windows. */
function useFramePoint(
  fit: StageFit,
  at: Frames<Point>,
  a: MotionValue<number>,
  b: MotionValue<number>,
  windowA: Window = [0, 1],
  windowB: Window = [0, 1],
) {
  const timing = () => [ease(a.get(), ...windowA), ease(b.get(), ...windowB)] as const;
  const x = useTransform(() => fit.ox + across([at[0].x, at[1].x, at[2].x], ...timing()) * fit.s);
  const y = useTransform(() => fit.oy + across([at[0].y, at[1].y, at[2].y], ...timing()) * fit.s);
  return { x, y };
}

export function HeroScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLSpanElement>(null);
  const shopRef = useRef<HTMLSpanElement>(null);

  const fit = useStageFit(stageRef);
  const { layout, s, ox, oy } = fit;
  const portrait = layout.kind === "portrait";

  const lenis = useLenis();
  const { ready } = useIntro();
  const { openProduct } = useProductDialog();
  const reduceMotion = useReducedMotion();
  const isInView = useInView(sectionRef);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const a = useTransform(scrollYProgress, (progress) => phase(progress).a);
  const b = useTransform(scrollYProgress, (progress) => phase(progress).b);

  const [frame, setFrame] = useState(0);
  const [active, setActive] = useState(FEATURED_INDEX);
  const [railHidden, setRailHidden] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const next = nearestFrame(progress);
    if (next !== frame) {
      setFrame(next);
      // Restore the original line-up so the hero can retrace its path when scrolling back up.
      if (next !== 2) setActive(FEATURED_INDEX);
    }
    const leaving = progress > RAIL_EXIT;
    if (leaving !== railHidden) setRailHidden(leaving);
  });

  useFrameAnchors(sectionRef, aboutRef, shopRef);
  useFrameSnap(sectionRef, !reduceMotion);
  const { float, pointerX, pointerY } = useAmbientMotion(isInView);

  // MotionConfig reducedMotion="user" drops the movement from these; the fades still play.
  const intro = { initial: "hidden", animate: ready ? "show" : "hidden" };

  const jumpTo = useCallback(
    (id: SectionId) => {
      if (!lenis) {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      lenis.scrollTo(`#${id}`, { duration: SCROLL_DURATION, onComplete: () => focusSection(id) });
    },
    [lenis],
  );

  const step = useCallback((direction: -1 | 1) => {
    setActive((current) => (current + direction + products.length) % products.length);
  }, []);

  const handleSelect = useCallback(
    (product: Product, slot: number) => {
      if (slot === CENTER_SLOT) openProduct(product.id);
      else setActive(products.indexOf(product));
    },
    [openProduct],
  );

  const onLineupKey = (event: KeyboardEvent) => {
    if (frame !== 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
    // Follow the selection: the roving tab stop moves to the new centre can after this render.
    requestAnimationFrame(() => stageRef.current?.querySelector<HTMLElement>("[data-centered]")?.focus());
  };

  const { header, photo, tagline, platform, glow, bar } = layout;
  const headerPoint = useFramePoint(fit, header.at, a, b, [0, 0.85]);
  const headerX = useTransform(() => headerPoint.x.get() - pointerX.get() * 12 * (1 - ease(a.get())));
  const photoPoint = useFramePoint(fit, photo.at, a, b, [0.08, 1], [0, 0.9]);
  const photoScale = useTransform(() => 1.12 - 0.12 * ease(a.get(), 0.1, 1));
  const taglinePoint = useFramePoint(fit, tagline.at, a, b, [0.16, 1], [0, 0.85]);
  const glowPoint = useFramePoint(fit, glow.at, a, b);
  const glowOpacity = useTransform(() => 0.16 + 0.16 * ease(b.get(), 0.3, 1));
  const platformY = useTransform(
    () => oy + (platform.at.y + layout.drop * (1 - ease(b.get(), 0.05, 0.9))) * s,
  );

  const barY = useTransform(() => -bar.exit * s * ease(a.get(), 0, 0.9));
  const barOpacity = useTransform(() => 1 - ease(a.get(), 0.2, 0.75));
  const captionY = useTransform(() => 60 * (1 - ease(b.get(), 0.4, 1)));
  const captionOpacity = useTransform(() => ease(b.get(), 0.45, 1));
  const railOpacity = useTransform(() => 1 - ease(scrollYProgress.get(), RAIL_EXIT, 1));
  const hintOpacity = useTransform(() => (1 - ease(a.get(), 0, 0.25)) * (ready ? 1 : 0));

  const activeProduct = products[active];
  const stageStyle = { "--s": s } as CSSProperties;
  const photoWidth = photo.width * s;
  // Keep the first frame's buttons inside short landscape screens such as phones on their side.
  const barTop = bar.top === null ? undefined : Math.min(oy + bar.top * s, fit.height - 76);

  return (
    <section
      ref={sectionRef}
      id="home"
      tabIndex={-1}
      aria-label="Nitro energy drink"
      className="relative h-[360svh] bg-black outline-hidden"
    >
      <span
        ref={aboutRef}
        id="about"
        aria-hidden
        className="pointer-events-none absolute top-[130svh] left-0 h-px w-px"
      />
      <span
        ref={shopRef}
        id="shop"
        aria-hidden
        className="pointer-events-none absolute top-[260svh] left-0 h-px w-px"
      />

      <div
        ref={stageRef}
        className="sticky top-0 h-svh w-full overflow-hidden select-none bg-stage"
        style={stageStyle}
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-full blur-[120px]"
          style={{
            x: glowPoint.x,
            y: glowPoint.y,
            width: glow.width * s,
            height: glow.height * s,
            marginLeft: (-glow.width / 2) * s,
            marginTop: (-glow.height / 2) * s,
            opacity: glowOpacity,
            backgroundColor: frame === 2 ? activeProduct.accent : "var(--brand)",
            transition: "background-color 700ms ease",
          }}
        />

        <motion.div className="absolute top-0 left-0 z-10" style={{ x: headerX, y: headerPoint.y }}>
          <motion.h1
            variants={headerIntro}
            initial={intro.initial}
            animate={intro.animate}
            className="-translate-x-1/2 -translate-y-1/2 type-gradient pr-[0.06em] type-display leading-[0.8] whitespace-nowrap"
            style={{ fontSize: header.size * s, fontStretch: `${header.stretch}%`, rotate: header.rotate }}
          >
            Nitro
          </motion.h1>
        </motion.div>

        <motion.div
          className="absolute top-0 left-0 z-20"
          style={{ x: photoPoint.x, y: photoPoint.y }}
          aria-hidden={frame !== 1}
        >
          <div
            className="relative -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[4.5%/4.35%] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]"
            style={{ width: photoWidth, height: photoWidth * PHOTO_RATIO }}
          >
            <motion.div className="absolute inset-0" style={{ scale: photoScale }}>
              <Image
                src="/images/footballer.webp"
                alt="Footballer in full stride striking the ball under stadium lights"
                fill
                loading="eager"
                quality={85}
                sizes={PHOTO_SIZES}
                className="object-cover"
              />
            </motion.div>
            <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
          </div>
        </motion.div>

        <motion.div
          aria-hidden
          className="absolute top-0 left-0 z-[25]"
          style={{ x: ox + platform.at.x * s, y: platformY }}
        >
          <div
            className="-translate-x-1/2 -translate-y-1/2 rounded-[50%] border-[3px] border-[#3c3c3c] bg-[radial-gradient(closest-side,#a3a3a3,#828282_60%,#5e5e5e)] transition-shadow duration-700"
            style={{
              width: platform.width * s,
              height: platform.height * s,
              boxShadow: `0 ${4 * s}px ${30 * s}px ${activeProduct.glow}, 0 0 ${60 * s}px ${activeProduct.glow}`,
            }}
          />
        </motion.div>

        <div role="group" aria-label="Flavour line-up" className="contents" onKeyDown={onLineupKey}>
          {products.map((product, index) => {
            const hero = index === FEATURED_INDEX;
            return (
              <StageCan
                key={product.id}
                product={product}
                fit={fit}
                slot={slotFor(index, active, products.length)}
                hero={hero}
                a={a}
                b={b}
                float={hero ? float : undefined}
                pointerX={hero ? pointerX : undefined}
                pointerY={hero ? pointerY : undefined}
                interactive={frame === 2}
                showInfo={!portrait}
                intro={hero ? { variants: canIntro, ...intro } : undefined}
                onSelect={handleSelect}
              />
            );
          })}
        </div>

        <motion.div
          className="absolute top-0 left-0 z-40"
          style={{ x: taglinePoint.x, y: taglinePoint.y }}
          aria-hidden={frame !== 1}
        >
          <h2
            tabIndex={-1}
            data-focus-target="about"
            aria-label="Since 2002 producing"
            className="type-display leading-[0.93] text-brand outline-hidden"
            style={{ fontSize: tagline.size * s }}
          >
            {TAGLINE.map((line, index) => (
              <TaglineLine key={line} index={index} a={a}>
                {line}
              </TaglineLine>
            ))}
          </h2>
        </motion.div>

        <HeroBar
          portrait={portrait}
          top={barTop}
          y={barY}
          opacity={barOpacity}
          hidden={frame !== 0}
          initial={intro.initial}
          animate={intro.animate}
          onBuy={() => openProduct(FEATURED_ID)}
          onMore={() => jumpTo("about")}
        />

        {portrait && (
          <LineupCaption
            product={activeProduct}
            activeIndex={active}
            opacity={captionOpacity}
            y={captionY}
            hidden={frame !== 2}
            onStep={step}
            onPick={setActive}
            onView={() => openProduct(activeProduct.id)}
          />
        )}

        {!portrait && <FrameRail frame={frame} opacity={railOpacity} hidden={railHidden} onJump={jumpTo} />}

        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 z-50 hidden -translate-y-1/2 items-center gap-3 md:flex xl:left-6"
          style={{ opacity: hintOpacity }}
        >
          <span className="relative block h-16 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-hint_2.2s_var(--ease-smart)_infinite] bg-brand" />
          </span>
          <span className="text-[11px] tracking-[0.3em] text-white/60 uppercase [writing-mode:vertical-rl]">
            Scroll
          </span>
        </motion.div>
      </div>
    </section>
  );
}

function TaglineLine({ index, a, children }: { index: number; a: MotionValue<number>; children: ReactNode }) {
  const x = useTransform(() => 90 * (1 - ease(a.get(), 0.3 + index * 0.08, 0.9 + index * 0.025)));
  return (
    <motion.span aria-hidden className="block" style={{ x }}>
      {children}
    </motion.span>
  );
}
