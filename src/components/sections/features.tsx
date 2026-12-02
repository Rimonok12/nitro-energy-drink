"use client";

import { Activity, CandyOff, Check, Flame, Zap, type LucideIcon } from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";

import { RevealLine } from "@/components/motion/reveal-line";
import { EASE_OUT, fadeUp, stagger } from "@/lib/motion";
import { FEATURED_ID, getProduct, nutrition } from "@/lib/products";
import { cn } from "@/lib/utils";

type NutritionFact = (typeof nutrition)[number];

const factDetails: Record<NutritionFact["label"], { description: string; Icon: LucideIcon }> = {
  Caffeine: { description: "Natural caffeine for clean focus", Icon: Zap },
  Sugar: { description: "Full flavour without the crash", Icon: CandyOff },
  Calories: { description: "Light enough for every session", Icon: Flame },
  Taurine: { description: "Helps you go the distance", Icon: Activity },
};

const leftFacts = nutrition.slice(0, 2);
const rightFacts = nutrition.slice(2);
const benefits = ["B-vitamin complex", "Electrolytes", "Zero sugar"];

const numberFormat = new Intl.NumberFormat("en-US");
const revealViewport = { once: true, amount: 0.3 };

const canReveal: Variants = {
  hidden: { opacity: 0, scale: 0.88 },
  show: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: EASE_OUT } },
};

function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const displayed = useTransform(count, (latest) => numberFormat.format(Math.round(latest)));

  useEffect(() => {
    if (!isInView) return;
    if (reduceMotion) {
      count.jump(value);
      return;
    }

    const controls = animate(count, value, { duration: 1.6, delay: 0.2, ease: EASE_OUT });
    return () => controls.stop();
  }, [count, isInView, reduceMotion, value]);

  return (
    <span ref={ref} className={cn("inline-grid tabular-nums", className)}>
      {/* The final value reserves the width while counting and is what screen readers announce. */}
      <span className="col-start-1 row-start-1 opacity-0">{numberFormat.format(value)}</span>
      <motion.span aria-hidden className="col-start-1 row-start-1">
        {displayed}
      </motion.span>
    </span>
  );
}

function FactCard({ fact }: { fact: NutritionFact }) {
  const { description, Icon } = factDetails[fact.label];

  return (
    <motion.div
      variants={fadeUp}
      className={cn(
        "relative isolate flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] p-3.5 sm:p-6 xl:p-8",
        "transition-[translate,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-brand/40",
        "before:absolute before:inset-0 before:-z-10 before:bg-radial-[at_0%_0%] before:from-brand/20 before:to-transparent before:to-70%",
        "before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100",
      )}
    >
      <dt className="mt-4 flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase sm:text-sm">
        <Icon className="size-4 shrink-0 text-brand" />
        {fact.label}
      </dt>
      <dd className="order-first flex flex-wrap items-baseline gap-x-1.5">
        <CountUp
          value={fact.value}
          className="type-display text-[clamp(1.5rem,8vw,3rem)] lg:text-[clamp(3rem,4.5vw,5rem)]"
        />
        <span className="text-sm font-semibold text-brand sm:text-base lg:text-lg">{fact.unit}</span>
      </dd>
      <dd className="mt-2 text-sm leading-snug text-white/60 lg:text-base">{description}</dd>
    </motion.div>
  );
}

function FactList({ facts, className }: { facts: readonly NutritionFact[]; className?: string }) {
  return (
    <motion.dl
      variants={stagger(0.12)}
      initial="hidden"
      whileInView="show"
      viewport={revealViewport}
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-4 lg:w-full lg:max-w-md lg:grid-cols-1 lg:gap-5",
        className,
      )}
    >
      {facts.map((fact) => (
        <FactCard key={fact.label} fact={fact} />
      ))}
    </motion.dl>
  );
}

function FeaturedCan({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  const product = getProduct(FEATURED_ID);
  const y = useTransform(progress, [0, 1], [70, -70]);
  const rotate = useTransform(progress, [0, 1], [-8, 8]);

  return (
    <div className={cn("flex justify-center py-10 sm:py-14 lg:py-6", className)}>
      <div className="relative aspect-[766/2023] h-[360px] sm:h-[440px] lg:h-[540px] xl:h-[620px] 2xl:h-[700px]">
        <div
          className="absolute inset-x-[-70%] inset-y-[4%] animate-glow-pulse"
          style={{ backgroundImage: `radial-gradient(closest-side, ${product.glow}, transparent)` }}
        />
        {/* The parallax is applied as an inline transform, so reduced motion has to override it. */}
        <motion.div
          variants={canReveal}
          initial="hidden"
          whileInView="show"
          viewport={revealViewport}
          style={{ y, rotate }}
          className="size-full motion-reduce:transform-none!"
        >
          <div className="relative size-full animate-float">
            <Image
              src={product.image}
              alt={`${product.name} can`}
              fill
              sizes="(min-width: 1024px) 270px, 170px"
              className="object-contain"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function BenefitList({ className }: { className?: string }) {
  return (
    <motion.ul
      variants={stagger(0.08)}
      initial="hidden"
      whileInView="show"
      viewport={revealViewport}
      className={cn("flex flex-wrap justify-center gap-2 sm:gap-3", className)}
    >
      {benefits.map((benefit) => (
        <motion.li
          key={benefit}
          variants={fadeUp}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium tracking-[0.16em] text-white/80 uppercase sm:px-5 sm:py-2.5 sm:text-sm"
        >
          <Check className="size-3.5 text-brand" strokeWidth={3} />
          {benefit}
        </motion.li>
      ))}
    </motion.ul>
  );
}

export function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-heading"
      className="relative overflow-hidden py-24 md:py-32 xl:py-40"
    >
      <div className="page-container">
        <motion.header
          variants={stagger(0.12)}
          initial="hidden"
          whileInView="show"
          viewport={revealViewport}
          className="flex flex-col items-center text-center"
        >
          <h2 id="features-heading" className="type-display text-[clamp(2rem,12vw,9.5rem)]">
            <RevealLine>Fuel for the</RevealLine>
            <RevealLine className="type-gradient">Bold.</RevealLine>
          </h2>
          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-sm leading-normal tracking-wide text-balance text-white/60 uppercase sm:text-base md:mt-8"
          >
            Clean caffeine, taurine and a <span className="whitespace-nowrap">B-vitamin</span> boost with zero
            sugar. Tuned to keep you sharp from the first whistle to the final push.
          </motion.p>
        </motion.header>

        <div className="mt-12 grid gap-3 sm:gap-4 md:mt-16 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-x-10 xl:gap-x-16">
          <FeaturedCan progress={scrollYProgress} className="lg:col-start-2 lg:row-start-1" />
          <FactList facts={leftFacts} className="lg:col-start-1 lg:row-start-1 lg:justify-self-end" />
          <FactList facts={rightFacts} className="lg:col-start-3 lg:row-start-1 lg:justify-self-start" />
        </div>

        <BenefitList className="mt-12 md:mt-16" />
      </div>
    </section>
  );
}
