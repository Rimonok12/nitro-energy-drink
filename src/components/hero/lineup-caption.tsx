"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, type MotionValue } from "motion/react";

import { EASE_OUT } from "@/lib/motion";
import { brandName, formatPrice, products, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";

type LineupCaptionProps = {
  product: Product;
  activeIndex: number;
  opacity: MotionValue<number>;
  y: MotionValue<number>;
  hidden: boolean;
  onStep: (direction: -1 | 1) => void;
  onPick: (index: number) => void;
  onView: () => void;
};

const stepButton =
  "grid size-11 shrink-0 place-items-center rounded-full border border-white/25 transition-colors hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-hidden";

// Short screens (an iPhone SE with the toolbars showing) drop the flavour line so the
// caption stays clear of the platform under the centre can.
const short = "[@media(max-height:640px)]";

/** Product details for the centred can on narrow screens, where the per-can labels would not fit. */
export function LineupCaption({
  product,
  activeIndex,
  opacity,
  y,
  hidden,
  onStep,
  onPick,
  onView,
}: LineupCaptionProps) {
  return (
    <motion.div
      inert={hidden}
      className="absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 px-5"
      style={{ opacity, y }}
    >
      <div className={cn("mx-auto flex max-w-sm flex-col items-center gap-4 text-center", `${short}:gap-3`)}>
        <div
          className={cn("relative h-[4.75rem] w-full overflow-hidden", `${short}:h-[3.4rem]`)}
          aria-live="polite"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="absolute inset-x-0 top-0 flex flex-col items-center"
            >
              <h3 className="type-display text-[1.7rem] leading-none normal-case">
                {brandName(product.name)}
              </h3>
              <p className={cn("mt-1.5 text-sm text-white/60", `${short}:hidden`)}>
                {product.tagline} · {product.flavour}
              </p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums">{formatPrice(product.price)}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous flavour"
            className={stepButton}
          >
            <ChevronLeft className="size-5" />
          </button>

          <div role="group" aria-label="Choose a flavour" className="flex items-center">
            {products.map((item, index) => {
              const current = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-current={current || undefined}
                  onClick={() => onPick(index)}
                  className="group grid h-6 min-w-6 place-items-center rounded-full px-1 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-hidden"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-all duration-500 ease-out-expo",
                      current ? "w-7" : "w-2 bg-white/25 group-hover:bg-white/50",
                    )}
                    style={current ? { backgroundColor: item.accent } : undefined}
                  />
                </button>
              );
            })}
          </div>

          <button type="button" onClick={() => onStep(1)} aria-label="Next flavour" className={stepButton}>
            <ChevronRight className="size-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onView}
          className="h-11 w-full bg-brand text-sm font-medium text-black transition-[filter,translate] duration-300 hover:-translate-y-0.5 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden"
        >
          Shop {product.name}
        </button>
      </div>
    </motion.div>
  );
}
