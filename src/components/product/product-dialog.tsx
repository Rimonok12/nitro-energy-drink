"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ArrowRight, Minus, Plus, X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import Image, { getImageProps } from "next/image";
import { createContext, useCallback, useContext, useId, useMemo, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import { toast } from "sonner";

import { MAX_QTY, useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import {
  brandName,
  FEATURED_ID,
  formatPrice,
  getProduct,
  nutrition,
  products,
  type Product,
  type ProductId,
} from "@/lib/products";

const MIN_QTY = 1;
const CAN_SIZES = "(min-width: 768px) 190px, 100px";

type Selection = { id: ProductId; qty: number };

type ProductDialogContextValue = {
  openProduct: (id: ProductId) => void;
};

const ProductDialogContext = createContext<ProductDialogContextValue | null>(null);

const glowVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.5, ease: EASE_IN_OUT } },
};

const backdropWordVariants: Variants = {
  hidden: { opacity: 0, x: 60 },
  show: { opacity: 1, x: 0, transition: { duration: 1.1, ease: EASE_OUT } },
  exit: { opacity: 0, x: -60, transition: { duration: 0.45, ease: EASE_IN_OUT } },
};

const canVariants: Variants = {
  hidden: { opacity: 0, y: 90, rotate: -8 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 1, ease: EASE_OUT } },
  exit: { opacity: 0, y: -70, rotate: 6, transition: { duration: 0.45, ease: EASE_IN_OUT } },
};

const copyVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: EASE_IN_OUT } },
};

const copyItemVariants: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE_OUT } },
};

const countVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, y: direction * 14 }),
  center: { opacity: 1, y: 0 },
  exit: (direction: number) => ({ opacity: 0, y: direction * -14 }),
};

// Requests every flavour at the exact URLs <Image> will use, so switching
// flavours inside the dialog never waits on the network.
function preloadCans() {
  for (const product of products) {
    const { props } = getImageProps({ src: product.image, alt: "", fill: true, sizes: CAN_SIZES });
    preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes });
  }
}

export function ProductDialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<Selection>({ id: FEATURED_ID, qty: MIN_QTY });

  const openProduct = useCallback((id: ProductId) => {
    preloadCans();
    setSelection({ id, qty: MIN_QTY });
    setOpen(true);
  }, []);

  const value = useMemo<ProductDialogContextValue>(() => ({ openProduct }), [openProduct]);

  return (
    <ProductDialogContext.Provider value={value}>
      {children}
      <ProductDialog
        open={open}
        onOpenChange={setOpen}
        selection={selection}
        onSelectionChange={setSelection}
      />
    </ProductDialogContext.Provider>
  );
}

export function useProductDialog() {
  const context = useContext(ProductDialogContext);
  if (!context) throw new Error("useProductDialog must be used inside <ProductDialogProvider>");
  return context;
}

type ProductDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selection: Selection;
  onSelectionChange: (selection: Selection) => void;
};

function ProductDialog({ open, onOpenChange, selection, onSelectionChange }: ProductDialogProps) {
  const { add } = useCart();
  const product = getProduct(selection.id);

  function addToCart() {
    add(product.id, selection.qty);
    toast.success(`${product.name} added to cart`, {
      description: `${selection.qty} × ${formatPrice(product.price)}`,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/75 duration-300 supports-backdrop-filter:backdrop-blur-md" />
        {/* Lenis listens on window, so the whole layer opts out of it: wheel and
            touch input stays with the dialog instead of scrolling the page. */}
        <DialogPrimitive.Viewport
          data-lenis-prevent
          className="fixed inset-0 z-50 grid place-items-center p-3 sm:p-6"
        >
          <DialogPrimitive.Popup className="relative w-full max-w-3xl bg-card text-card-foreground shadow-[0_40px_120px_-24px_rgb(0_0_0/0.9)] ring-1 ring-white/10 outline-hidden transition-[opacity,scale,translate] duration-500 ease-out-expo data-ending-style:opacity-0 data-ending-style:duration-300 data-ending-style:ease-smart data-starting-style:opacity-0 motion-safe:data-ending-style:translate-y-3 motion-safe:data-ending-style:scale-[0.98] motion-safe:data-starting-style:translate-y-8 motion-safe:data-starting-style:scale-95">
            <DialogClose
              aria-label="Close"
              className="group absolute top-3 right-3 z-10 grid size-10 place-items-center border border-white/15 bg-black/40 text-white outline-hidden backdrop-blur-sm transition-colors hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="size-5 transition-transform duration-300 ease-out-expo group-hover:rotate-90 motion-reduce:transition-none" />
            </DialogClose>

            <div className="grid max-h-[90svh] overflow-y-auto overscroll-contain md:grid-cols-2">
              <CanStage product={product} />

              <div className="flex flex-col gap-5 p-5 sm:p-7">
                <ProductCopy product={product} />
                <NutritionFacts />
                <FlavourPicker
                  value={product.id}
                  onValueChange={(id) => onSelectionChange({ id, qty: MIN_QTY })}
                />

                <div className="mt-auto flex flex-col gap-3 border-t border-white/10 pt-5">
                  <div className="flex items-end justify-between gap-4">
                    <p className="flex flex-col gap-2">
                      <span className="text-xs tracking-[0.2em] text-white/50 uppercase">Total</span>
                      <span className="type-display text-4xl leading-none text-brand">
                        {formatPrice(product.price * selection.qty)}
                      </span>
                    </p>
                    <p className="text-xs text-white/50">{formatPrice(product.price)} / can</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <QuantityStepper
                      value={selection.qty}
                      onValueChange={(qty) => onSelectionChange({ ...selection, qty })}
                    />
                    <Button
                      onClick={addToCart}
                      className="h-11 min-w-36 flex-1 gap-2 rounded-none px-4 text-base duration-300 ease-out-expo hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      Add to cart
                      <ArrowRight className="transition-transform duration-300 ease-out-expo group-hover/button:translate-x-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPortal>
    </Dialog>
  );
}

function CanStage({ product }: { product: Product }) {
  return (
    <div className="relative h-52 overflow-hidden bg-stage sm:h-72 md:h-auto md:min-h-[32rem]">
      <AnimatePresence>
        <motion.div key={product.id} initial="hidden" animate="show" exit="exit" className="absolute inset-0">
          <motion.div
            variants={glowVariants}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(50% 42% at 50% 55%, ${product.glow}, transparent)`,
            }}
          />
          <motion.span
            variants={backdropWordVariants}
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center type-display text-[6.5rem] whitespace-nowrap text-white/10 type-outline sm:text-[8.5rem]"
          >
            {product.id}
          </motion.span>
          <motion.div variants={canVariants} className="absolute inset-0 flex items-center justify-center">
            <div className="relative aspect-[600/1585] h-[82%] animate-float">
              <Image
                src={product.image}
                alt={`${product.name} can`}
                fill
                sizes={CAN_SIZES}
                className="object-contain drop-shadow-[0_32px_36px_rgb(0_0_0/0.6)]"
              />
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ProductCopy({ product }: { product: Product }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={product.id}
        variants={copyVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        className="flex flex-col gap-2.5"
      >
        <motion.p
          variants={copyItemVariants}
          className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-white/60 uppercase"
        >
          <span className="size-1.5 rounded-full" style={{ backgroundColor: product.accent }} />
          {product.tagline}
        </motion.p>
        {/* w-min puts every word on its own line, and min-h on the description
            holds three lines, so switching flavours never resizes the dialog. */}
        <DialogTitle
          render={<motion.h2 variants={copyItemVariants} />}
          className="w-min type-display text-[2.75rem] leading-[0.9] font-black normal-case sm:text-6xl md:text-5xl"
        >
          {brandName(product.name)}
        </DialogTitle>
        <motion.p variants={copyItemVariants} className="font-medium" style={{ color: product.accent }}>
          {product.flavour}
        </motion.p>
        <DialogDescription
          render={<motion.p variants={copyItemVariants} />}
          className="min-h-[3lh] text-sm leading-relaxed text-white/65"
        >
          {product.description}
        </DialogDescription>
      </motion.div>
    </AnimatePresence>
  );
}

function NutritionFacts() {
  return (
    <dl className="flex justify-between gap-2 border-y border-white/10 py-3.5">
      {nutrition.map((fact) => (
        <div key={fact.label} className="flex flex-col gap-1.5">
          <dt className="order-last text-[0.625rem] tracking-[0.1em] text-white/50 uppercase">
            {fact.label}
          </dt>
          <dd className="text-base leading-none font-semibold tabular-nums">
            {fact.value}
            <span className="ml-0.5 text-[0.6875rem] font-normal text-white/60">{fact.unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

type FlavourPickerProps = {
  value: ProductId;
  onValueChange: (id: ProductId) => void;
};

function FlavourPicker({ value, onValueChange }: FlavourPickerProps) {
  const id = useId();
  const labelId = `${id}-label`;
  // Motion remembers the last element of each layoutId, so a fixed id would make
  // a reopened dialog fly the ring in from where it was when the dialog closed.
  const ringLayoutId = `${id}-ring`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <span id={labelId} className="text-xs tracking-[0.2em] text-white/50 uppercase">
        Flavour
      </span>
      <RadioGroup
        aria-labelledby={labelId}
        value={value}
        onValueChange={onValueChange}
        className="flex flex-wrap gap-2"
      >
        {products.map((item) => (
          <Radio.Root
            key={item.id}
            value={item.id}
            aria-label={item.name}
            style={{ color: item.accent }}
            className="group relative grid size-9 cursor-pointer place-items-center rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span className="size-3.5 rounded-full bg-current shadow-[0_0_14px_currentColor] transition-transform duration-300 ease-out-expo group-hover:scale-125" />
            {item.id === value && (
              <motion.span
                layoutId={ringLayoutId}
                transition={{ type: "spring", stiffness: 520, damping: 34 }}
                className="absolute inset-0 rounded-full border border-current"
              />
            )}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}

type QuantityStepperProps = {
  value: number;
  onValueChange: (qty: number) => void;
};

function QuantityStepper({ value, onValueChange }: QuantityStepperProps) {
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState(1);

  // Slide the number up when it grows and down when it shrinks, including
  // when the parent resets it after a flavour change.
  if (value !== previous) {
    setPrevious(value);
    setDirection(value > previous ? 1 : -1);
  }

  return (
    <div role="group" aria-label="Quantity" className="flex h-11 border border-white/15">
      <StepperButton
        label="Decrease quantity"
        disabled={value <= MIN_QTY}
        onClick={() => onValueChange(Math.max(MIN_QTY, value - 1))}
      >
        <Minus className="size-4" />
      </StepperButton>
      <output
        aria-live="polite"
        className="relative grid w-9 place-items-center overflow-hidden border-x border-white/15 text-sm font-medium tabular-nums"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={value}
            custom={direction}
            variants={countVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </output>
      <StepperButton
        label="Increase quantity"
        disabled={value >= MAX_QTY}
        onClick={() => onValueChange(Math.min(MAX_QTY, value + 1))}
      >
        <Plus className="size-4" />
      </StepperButton>
    </div>
  );
}

type StepperButtonProps = {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function StepperButton({ label, disabled, onClick, children }: StepperButtonProps) {
  return (
    <ButtonPrimitive
      aria-label={label}
      disabled={disabled}
      focusableWhenDisabled
      onClick={onClick}
      className="grid w-10 place-items-center text-white outline-hidden transition-colors hover:not-data-disabled:bg-white/10 hover:not-data-disabled:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset data-disabled:cursor-not-allowed data-disabled:text-white/25"
    >
      {children}
    </ButtonPrimitive>
  );
}
