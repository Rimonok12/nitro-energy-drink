"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { useLenis } from "lenis/react";
import { ArrowRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { MAX_QTY, useCart, type CartLine } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLenisLock } from "@/hooks/use-lenis-lock";
import { EASE_OUT, stagger } from "@/lib/motion";
import { FEATURED_ID, formatPrice, getProduct } from "@/lib/products";
import { focusSection, SCROLL_DURATION } from "@/lib/sections";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black";
const ctaButton = cn(
  "h-11 gap-2 rounded-none px-[45px] text-base duration-300 ease-out-expo hover:-translate-y-0.5 hover:bg-white motion-reduce:transition-none",
  focusRing,
);
const stepButton =
  "grid h-full w-9 place-items-center text-white/70 transition-colors hover:not-data-disabled:text-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset data-disabled:cursor-not-allowed data-disabled:text-white/25";

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
  exit: { opacity: 0, x: 48, transition: { duration: 0.3, ease: EASE_OUT } },
};

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function CartSheet({ triggerClassName }: { triggerClassName?: string }) {
  const lenis = useLenis();
  const { lines, count, subtotal } = useCart();
  const [open, setOpen] = useState(false);
  const browseOnCloseRef = useRef(false);

  useLenisLock(open);

  function browseProducts() {
    browseOnCloseRef.current = true;
    setOpen(false);
  }

  // Wait for the close animation so the page is unlocked before it scrolls.
  function handleOpenChangeComplete(isOpen: boolean) {
    if (isOpen || !browseOnCloseRef.current) return;
    browseOnCloseRef.current = false;
    lenis?.scrollTo("#shop", { duration: SCROLL_DURATION, onComplete: () => focusSection("shop") });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={handleOpenChangeComplete}>
      <CartTrigger count={count} className={triggerClassName} />
      <SheetContent
        side="right"
        showCloseButton={false}
        overlayClassName="bg-black/60"
        className="gap-0 border-white/10 bg-black p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <CartHeader count={count} />
        {/* The last line fades out with the summary before the empty state comes in. */}
        <AnimatePresence mode="wait">
          {lines.length > 0 ? (
            <motion.div
              key="lines"
              exit={{ opacity: 0, transition: { duration: 0.25, ease: EASE_OUT } }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <CartLines lines={lines} />
              <CartSummary subtotal={subtotal} />
            </motion.div>
          ) : (
            <EmptyCart key="empty" onBrowse={browseProducts} />
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}

function CartTrigger({ count, className }: { count: number; className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <SheetTrigger
      aria-label={count > 0 ? `Open cart, ${pluralize(count, "item")}` : "Open cart"}
      className={cn("relative", className)}
    >
      <ShoppingBag className="size-5" strokeWidth={1.5} />
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
            className="absolute -top-2 -right-2"
          >
            {/* Keyed by count, so every change remounts the pill and replays the pop. */}
            <motion.span
              key={count}
              initial={reduceMotion ? false : { scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 600, damping: 15 }}
              className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] leading-none font-semibold text-black tabular-nums"
            >
              {count}
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </SheetTrigger>
  );
}

function CartHeader({ count }: { count: number }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 pt-6 pb-5 sm:px-8">
      <div className="min-w-0">
        <SheetTitle className="type-display text-4xl leading-[0.9] font-black text-white">
          Your cart
        </SheetTitle>
        <SheetDescription className="mt-2 text-xs tracking-[0.16em] text-white/50 uppercase">
          {count > 0 ? `${pluralize(count, "item")} ready to go` : "Nothing added yet"}
        </SheetDescription>
      </div>
      <SheetClose
        aria-label="Close cart"
        className={cn(
          "group/close -mt-2 -mr-2 grid size-11 shrink-0 place-items-center text-white/70 transition-colors hover:text-white",
          focusRing,
        )}
      >
        <X
          className="size-5 transition-transform duration-500 ease-out-expo group-hover/close:rotate-90 motion-reduce:transition-none"
          strokeWidth={1.5}
        />
      </SheetClose>
    </div>
  );
}

function CartLines({ lines }: { lines: CartLine[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.ul
      layoutScroll
      data-lenis-prevent
      aria-label="Cart items"
      variants={stagger(0.06, 0.12)}
      initial={reduceMotion ? false : "hidden"}
      animate="show"
      className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 sm:px-8"
    >
      <AnimatePresence mode="popLayout">
        {lines.map((line) => (
          <CartLineItem key={line.id} line={line} />
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}

function CartLineItem({ line }: { line: CartLine }) {
  const { setQty, remove } = useCart();
  const reduceMotion = useReducedMotion();
  const product = getProduct(line.id);

  return (
    <motion.li
      layout={reduceMotion ? false : "position"}
      variants={lineVariants}
      exit={reduceMotion ? undefined : "exit"}
      transition={{ layout: { duration: 0.5, ease: EASE_OUT } }}
      className="flex gap-4 border-b border-white/10 py-5 last:border-b-0"
    >
      <div
        className="relative h-24 w-16 shrink-0 border border-white/10 sm:w-20"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 70%, ${product.glow}, transparent 70%)`,
        }}
      >
        <Image
          src={product.image}
          alt={`${product.name} can`}
          fill
          sizes="80px"
          className="object-contain p-2.5"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-base leading-tight font-medium">{product.name}</p>
            <p className="mt-1 truncate text-xs tracking-[0.12em] text-white/50 uppercase">
              {product.flavour}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Remove ${product.name}`}
            onClick={() => remove(product.id)}
            className={cn(
              "-mt-1 -mr-1 grid size-8 shrink-0 place-items-center text-white/40 transition-colors hover:text-white",
              focusRing,
            )}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper name={product.name} qty={line.qty} onChange={(qty) => setQty(product.id, qty)} />
          <div className="ml-auto text-right whitespace-nowrap tabular-nums">
            <p className="text-base">{formatPrice(product.price * line.qty)}</p>
            {line.qty > 1 && <p className="text-xs text-white/60">{formatPrice(product.price)} each</p>}
          </div>
        </div>
      </div>
    </motion.li>
  );
}

function QuantityStepper({
  name,
  qty,
  onChange,
}: {
  name: string;
  qty: number;
  onChange: (qty: number) => void;
}) {
  const reduceMotion = useReducedMotion();

  // The steps stay focusable when disabled, so keyboard focus survives reaching a limit.
  return (
    <div role="group" aria-label={`${name} quantity`} className="flex h-9 border border-white/15">
      <ButtonPrimitive
        aria-label={`Decrease ${name} quantity`}
        disabled={qty <= 1}
        focusableWhenDisabled
        onClick={() => onChange(qty - 1)}
        className={stepButton}
      >
        <Minus className="size-3.5" />
      </ButtonPrimitive>
      <output aria-live="polite" className="grid w-8 place-items-center text-sm tabular-nums">
        <motion.span
          key={qty}
          initial={reduceMotion ? false : { scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
        >
          {qty}
        </motion.span>
      </output>
      <ButtonPrimitive
        aria-label={`Increase ${name} quantity`}
        disabled={qty >= MAX_QTY}
        focusableWhenDisabled
        onClick={() => onChange(qty + 1)}
        className={stepButton}
      >
        <Plus className="size-3.5" />
      </ButtonPrimitive>
    </div>
  );
}

function CartSummary({ subtotal }: { subtotal: number }) {
  function handleCheckout() {
    toast("Checkout opens soon", {
      description: "Secure payments are almost ready. Your cart is saved until then.",
    });
  }

  return (
    <div className="border-t border-white/10 px-5 pt-5 pb-6 sm:px-8 sm:pb-8">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-xs tracking-[0.16em] text-white/60 uppercase">Subtotal</span>
        <span className="type-display text-3xl leading-none tabular-nums">{formatPrice(subtotal)}</span>
      </div>
      <p className="mt-2 text-xs text-white/60">Shipping and taxes are calculated at checkout.</p>
      <Button onClick={handleCheckout} className={cn(ctaButton, "mt-6 w-full")}>
        Checkout
        <ArrowRight className="size-4 transition-transform duration-300 group-hover/button:translate-x-1" />
      </Button>
    </div>
  );
}

function EmptyCart({ onBrowse }: { onBrowse: () => void }) {
  const reduceMotion = useReducedMotion();
  const featured = getProduct(FEATURED_ID);

  // Auto margins centre the content yet keep it scrollable on short landscape screens.
  return (
    <div data-lenis-prevent className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
        className="m-auto flex flex-col items-center px-8 py-12 text-center"
      >
        <div className="relative isolate">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-1/4 bottom-0 -z-10 animate-glow-pulse rounded-full bg-brand/25 blur-2xl"
          />
          <Image src={featured.image} alt="" width={72} height={190} className="animate-float" />
        </div>
        <h3 className="mt-10 type-display text-3xl leading-[0.9]">Your cart is empty</h3>
        <p className="mt-3 max-w-[28ch] text-sm text-white/60">Pick a flavour and feel the charge.</p>
        <Button onClick={onBrowse} className={cn(ctaButton, "mt-8")}>
          Shop flavours
          <ArrowRight className="size-4 transition-transform duration-300 group-hover/button:translate-x-1" />
        </Button>
      </motion.div>
    </div>
  );
}
