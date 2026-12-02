"use client";

import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
  type Transition,
  type Variants,
} from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";

import { RevealLine } from "@/components/motion/reveal-line";
import { useProductDialog } from "@/components/product/product-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { EASE_OUT, EASE_SMART, fadeUp, stagger } from "@/lib/motion";
import { brandName, FEATURED_ID, formatPrice, products, type Product, type ProductId } from "@/lib/products";
import { cn } from "@/lib/utils";

const viewButtonClass =
  "h-11 cursor-pointer gap-2 rounded-none px-6 text-base font-normal hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-hidden";

const panelReveal: Variants = {
  hidden: { opacity: 0, y: 60 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE_OUT } },
};

const cardReveal: Variants = {
  hidden: { opacity: 0, x: 60 },
  show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};

const detailReveal: Variants = {
  hidden: { opacity: 0, y: 16, transition: { duration: 0.2, ease: EASE_SMART } },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

const canPose: Variants = {
  idle: { scale: 0.9, rotate: 0 },
  active: { scale: 1.08, rotate: 8 },
};

const canSpring: Transition = { type: "spring", duration: 0.9, bounce: 0.3 };

export function Gallery() {
  return (
    <section
      id="gallery"
      tabIndex={-1}
      aria-labelledby="gallery-heading"
      className="overflow-x-clip py-24 outline-hidden sm:py-32 lg:py-40"
    >
      <div className="page-container">
        <GalleryHeading />
        <FlavourPanels />
      </div>
      <FlavourCarousel />
      <div className="page-container">
        <GameDayBanner />
      </div>
    </section>
  );
}

function GalleryHeading() {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
      variants={stagger(0.12)}
      className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6"
    >
      <h2 id="gallery-heading" className="type-display text-[clamp(3rem,12vw,10rem)]">
        <RevealLine>Pick your</RevealLine>
        <RevealLine className="type-gradient">Charge.</RevealLine>
      </h2>
      <motion.p
        variants={fadeUp}
        className="flex items-center gap-3 text-sm tracking-[0.24em] text-balance text-white/60 uppercase sm:text-base lg:pb-4"
      >
        <span aria-hidden="true" className="h-px w-10 bg-brand" />
        Five flavours. One rush.
      </motion.p>
    </motion.div>
  );
}

function FlavourPanels() {
  const { openProduct } = useProductDialog();
  const [activeId, setActiveId] = useState<ProductId>(FEATURED_ID);
  const panelRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const targetIndex = indexForKey(event.key, index);
    if (targetIndex === null) return;

    event.preventDefault();
    const nextIndex = (targetIndex + products.length) % products.length;
    setActiveId(products[nextIndex].id);
    panelRefs.current[nextIndex]?.focus();
  }

  return (
    <motion.ul
      aria-label="Flavours"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={stagger(0.08)}
      className="mt-16 hidden h-[70vh] max-h-[720px] min-h-[480px] gap-3 lg:flex xl:mt-20"
    >
      {products.map((product, index) => (
        <FlavourPanel
          key={product.id}
          product={product}
          index={index}
          isActive={product.id === activeId}
          buttonRef={(node) => {
            panelRefs.current[index] = node;
          }}
          onActivate={() => setActiveId(product.id)}
          onOpen={() => openProduct(product.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </motion.ul>
  );
}

function indexForKey(key: string, index: number) {
  switch (key) {
    case "ArrowLeft":
      return index - 1;
    case "ArrowRight":
      return index + 1;
    case "Home":
      return 0;
    case "End":
      return products.length - 1;
    default:
      return null;
  }
}

type FlavourPanelProps = {
  product: Product;
  index: number;
  isActive: boolean;
  buttonRef: Ref<HTMLButtonElement>;
  onActivate: () => void;
  onOpen: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

function FlavourPanel({
  product,
  index,
  isActive,
  buttonRef,
  onActivate,
  onOpen,
  onKeyDown,
}: FlavourPanelProps) {
  return (
    <motion.li
      variants={panelReveal}
      data-active={isActive || undefined}
      className="group relative min-w-0 grow basis-0 transition-[flex-grow] duration-700 ease-smart motion-reduce:transition-none data-active:grow-[3.6]"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-current={isActive || undefined}
        aria-label={`${product.name}, ${product.flavour}, ${formatPrice(product.price)}`}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onActivate();
        }}
        onFocus={(event) => {
          // Pointer focus is left to the click handler, so a tap previews before it opens.
          if (event.currentTarget.matches(":focus-visible")) onActivate();
        }}
        onClick={isActive ? onOpen : onActivate}
        onKeyDown={onKeyDown}
        className="relative block size-full cursor-pointer overflow-hidden rounded-[1.75rem] border border-white/10 text-left transition-colors duration-700 bg-stage group-data-active:border-white/20 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-hidden"
      >
        <span className="absolute top-[5%] right-1/2 aspect-[600/1585] h-[44%] translate-x-1/2 transition-[right,translate] duration-700 ease-smart group-data-active:right-[14%] group-data-active:translate-x-0 motion-reduce:transition-none">
          <FlavourCan product={product} isActive={isActive} sizes="160px" />
        </span>
        <span className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black via-black/70 to-transparent opacity-0 transition-opacity duration-700 group-data-active:opacity-100" />
        <span className="absolute top-6 left-6 type-display text-[5rem] text-white/7 opacity-0 transition-opacity duration-200 group-data-active:opacity-100 group-data-active:delay-300 group-data-active:duration-700 xl:top-8 xl:left-8 xl:text-[7rem]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="absolute bottom-7 left-1/2 -translate-x-1/2 rotate-180 type-display text-2xl whitespace-nowrap text-white/80 normal-case transition-opacity delay-300 duration-500 [writing-mode:vertical-rl] group-data-active:opacity-0 group-data-active:delay-0 group-data-active:duration-200 2xl:text-3xl">
          {brandName(product.name)}
        </span>
        <PanelDetails product={product} isActive={isActive} />
      </button>
    </motion.li>
  );
}

function PanelDetails({ product, isActive }: { product: Product; isActive: boolean }) {
  // Fixed width so the copy never reflows while the panel animates open.
  return (
    <motion.span
      initial={false}
      animate={isActive ? "show" : "hidden"}
      variants={stagger(0.06, 0.3)}
      className="absolute bottom-0 left-0 flex w-[22rem] flex-col items-start p-6 xl:w-[26rem] xl:p-8 2xl:w-[30rem]"
    >
      <motion.span variants={detailReveal} className="type-display text-4xl normal-case 2xl:text-5xl">
        {brandName(product.name)}
      </motion.span>
      <motion.span
        variants={detailReveal}
        className="mt-3 text-sm tracking-[0.2em] uppercase"
        style={{ color: product.accent }}
      >
        {product.flavour}
      </motion.span>
      <motion.span
        variants={detailReveal}
        className="mt-4 line-clamp-3 text-[0.95rem] leading-relaxed text-white/70"
      >
        {product.description}
      </motion.span>
      <motion.span variants={detailReveal} className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="type-display text-[1.75rem]">{formatPrice(product.price)}</span>
        <span className={cn(buttonVariants(), viewButtonClass)}>
          View flavour
          <ArrowRight className="transition-transform duration-300 group-hover/button:translate-x-1" />
        </span>
      </motion.span>
    </motion.span>
  );
}

function FlavourCan({ product, isActive, sizes }: { product: Product; isActive: boolean; sizes: string }) {
  return (
    <>
      <span
        className="absolute -inset-x-[110%] -inset-y-[15%] opacity-40 transition-opacity duration-700 ease-smart group-data-active:opacity-100"
        style={{ backgroundImage: `radial-gradient(closest-side, ${product.glow}, transparent)` }}
      />
      <motion.span
        initial={false}
        animate={isActive ? "active" : "idle"}
        variants={canPose}
        transition={canSpring}
        className="absolute inset-0"
      >
        <Image
          src={product.image}
          alt={`${product.name} can`}
          fill
          sizes={sizes}
          className="object-contain"
        />
      </motion.span>
    </>
  );
}

function FlavourCarousel() {
  const { openProduct } = useProductDialog();
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const cards = Array.from(track.children);
    // The root is narrowed to a thin strip down the middle, so only the centred card intersects.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(cards.indexOf(entry.target));
        }
      },
      { root: track, rootMargin: "0px -49%" },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  function scrollToCard(index: number) {
    const track = trackRef.current;
    const card = track?.children[index];
    if (!track || !(card instanceof HTMLElement)) return;

    track.scrollTo({
      left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <div className="mt-10 sm:mt-14 lg:hidden">
      {/* Sideways trackpad swipes scroll the track natively; vertical ones still drive the page. */}
      <motion.ul
        ref={trackRef}
        data-lenis-prevent-horizontal
        aria-label="Flavours"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        variants={stagger(0.08)}
        className="relative no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[calc(50%_-_min(39vw,180px))] py-4"
      >
        {products.map((product, index) => (
          <FlavourCard
            key={product.id}
            product={product}
            isActive={index === activeIndex}
            onOpen={() => openProduct(product.id)}
          />
        ))}
      </motion.ul>

      <div className="mt-4 flex justify-center">
        {products.map((product, index) => (
          <button
            key={product.id}
            type="button"
            aria-label={`Show ${product.name}`}
            aria-current={index === activeIndex || undefined}
            onClick={() => scrollToCard(index)}
            className="grid size-8 cursor-pointer place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-hidden"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full bg-white/30 transition-[width,background-color] duration-500 ease-smart",
                index === activeIndex && "w-6 bg-brand",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function FlavourCard({
  product,
  isActive,
  onOpen,
}: {
  product: Product;
  isActive: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.li
      variants={cardReveal}
      data-active={isActive || undefined}
      className="group w-[78vw] max-w-[360px] shrink-0 snap-center"
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 p-6 transition-colors duration-500 bg-stage group-data-active:border-white/20 sm:p-8">
        <div className="relative mx-auto aspect-[600/1585] h-60 sm:h-72">
          <FlavourCan product={product} isActive={isActive} sizes="120px" />
        </div>
        <h3 className="relative mt-8 type-display text-[2rem] normal-case sm:text-4xl">
          {brandName(product.name)}
        </h3>
        <p className="relative mt-3 text-sm tracking-[0.2em] uppercase" style={{ color: product.accent }}>
          {product.flavour}
        </p>
        <div className="relative mt-auto flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <span className="type-display text-3xl">{formatPrice(product.price)}</span>
          <Button onClick={onOpen} className={viewButtonClass}>
            View flavour
            <ArrowRight className="transition-transform duration-300 group-hover/button:translate-x-1" />
          </Button>
        </div>
      </article>
    </motion.li>
  );
}

function GameDayBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);

  // The clip opens while the card rises into view; the photo keeps settling for the whole pass.
  // Reduced motion is handled in CSS, since useReducedMotion is null while prerendering.
  const { scrollYProgress: revealProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end end"],
  });
  const { scrollYProgress: passProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });

  const insetY = useTransform(revealProgress, [0, 1], [12, 0]);
  const insetX = useTransform(revealProgress, [0, 1], [8, 0]);
  const clipPath = useMotionTemplate`inset(${insetY}% ${insetX}% round 2rem)`;
  const imageScale = useTransform(passProgress, [0, 1], [1.15, 1]);

  return (
    <motion.div
      ref={bannerRef}
      style={{ clipPath }}
      className="relative mt-20 aspect-[4/5] overflow-hidden rounded-[2rem] bg-neutral-900 motion-reduce:[clip-path:none]! sm:mt-28 sm:aspect-[16/10] lg:mt-32 lg:aspect-[21/9]"
    >
      <motion.div style={{ scale: imageScale }} className="absolute inset-0 motion-reduce:transform-none!">
        <Image
          src="/images/footballer.webp"
          alt="Black and white close-up of a footballer driving the ball across a floodlit pitch"
          fill
          sizes="(min-width: 1920px) 1744px, 100vw"
          className="object-cover object-[30%_88%]"
        />
      </motion.div>
      <div className="absolute inset-0 bg-linear-to-b from-black/90 via-black/55 via-55% to-transparent sm:bg-linear-to-l sm:via-black/45 sm:via-50%" />

      {/* Copy sits over the dark jersey on phones and over the smoke on wider cards, clear of the ball. */}
      <div className="relative flex h-full flex-col p-6 sm:items-end sm:justify-center sm:p-10 lg:p-12 xl:p-16">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          variants={stagger(0.1, 0.1)}
          className="sm:max-w-[50%] sm:text-right"
        >
          <motion.p variants={fadeUp} className="text-xs tracking-[0.3em] text-brand uppercase sm:text-sm">
            Matchday fuel
          </motion.p>
          <h3 className="mt-4 type-display text-[clamp(2.5rem,6.5vw,6.5rem)]">
            <RevealLine>Built for</RevealLine>
            <RevealLine className="type-gradient">Game day.</RevealLine>
          </h3>
          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-sm text-sm leading-relaxed text-white/70 uppercase sm:ml-auto sm:text-base"
          >
            Zero sugar, clean caffeine and a lift that lasts the full ninety.
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  );
}
