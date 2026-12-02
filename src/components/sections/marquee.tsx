"use client";

import { Zap } from "lucide-react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
  type MotionValue,
} from "motion/react";
import { useRef, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

const highlights = ["Zero sugar", "High intensity", "Nitro energy", "Since 2002", "5 electric flavours"];

// Each ribbon repeats the highlights so the track is always wider than the
// screen. Moving it by exactly one copy lands on a frame identical to the
// first one, which is what makes the loop seamless.
const COPIES = 4;
const COPY_WIDTH = 100 / COPIES;
const SECONDS_PER_COPY = 32;
const MAX_SCROLL_BOOST = 5;

/**
 * How far the ribbons have moved, as a percentage of the track width.
 * Scrolling speeds them up and the last scroll direction sets which way they run.
 */
function useRibbonTravel(isRunning: boolean) {
  const travel = useMotionValue(0);
  const direction = useRef(1);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const scrollBoost = useTransform(
    smoothVelocity,
    [-2000, 0, 2000],
    [-MAX_SCROLL_BOOST, 0, MAX_SCROLL_BOOST],
  );

  useAnimationFrame((_, delta) => {
    if (!isRunning) return;

    const boost = scrollBoost.get();
    if (boost !== 0) direction.current = Math.sign(boost);

    const speed = (COPY_WIDTH / SECONDS_PER_COPY) * (1 + Math.abs(boost));
    const next = travel.get() + direction.current * speed * (delta / 1000);
    travel.set(wrap(0, COPY_WIDTH, next));
  });

  return travel;
}

type RibbonProps = Pick<ComponentProps<"div">, "className" | "aria-hidden"> & {
  travel: MotionValue<number>;
  reverse?: boolean;
  iconClassName?: string;
};

function Ribbon({ travel, reverse = false, className, iconClassName, ...props }: RibbonProps) {
  const x = useTransform(travel, (value) => `${reverse ? value - COPY_WIDTH : -value}%`);

  return (
    <div
      className={cn(
        "col-start-1 row-start-1 -ml-[10vw] w-[120vw] overflow-hidden py-3 select-none md:py-4 xl:py-5",
        "type-display text-[clamp(2.5rem,6vw,6rem)]",
        className,
      )}
      {...props}
    >
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 items-center">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-center whitespace-nowrap">
                {highlight}
                <Zap className={cn("mx-[0.4em] size-[0.6em] fill-current", iconClassName)} />
              </li>
            ))}
          </ul>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef);
  const reduceMotion = useReducedMotion();
  const travel = useRibbonTravel(isInView && !reduceMotion);

  return (
    <section
      ref={sectionRef}
      aria-label="Nitro highlights"
      className="relative grid items-center overflow-hidden py-16 md:py-24"
    >
      {/* Steeper angles on small screens, where the tall bands would otherwise hide each other. */}
      <Ribbon
        aria-hidden
        travel={travel}
        reverse
        className="rotate-5 border-y border-white/15 bg-black text-white type-outline sm:rotate-3 lg:rotate-2"
        iconClassName="text-brand"
      />
      <Ribbon travel={travel} className="-rotate-6 bg-brand text-black sm:-rotate-4 lg:-rotate-3" />
    </section>
  );
}
