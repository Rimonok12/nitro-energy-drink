"use client";

import { useLenis } from "lenis/react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

import { socialLinks } from "@/components/icons/social-icons";
import { useProductDialog } from "@/components/product/product-dialog";
import { fadeUp, stagger } from "@/lib/motion";
import { products } from "@/lib/products";
import { focusSection, NAV_SECTIONS, PAGE_ORDER, SCROLL_DURATION } from "@/lib/sections";

const exploreLinks = PAGE_ORDER.map((id) => ({
  label: NAV_SECTIONS.find((section) => section.id === id)?.label ?? id,
  href: `#${id}`,
}));

const topVariants = stagger(0.08);

const linkClassName =
  "group inline-flex cursor-pointer items-center gap-2.5 text-[15px] text-white/70 transition-colors duration-300 hover:text-white focus-visible:text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-hidden";

// Lime underline that draws in from the left when the parent link is hovered or focused.
const underlineClassName =
  "relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-500 after:ease-out-expo group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100";

export function Footer() {
  const { openProduct } = useProductDialog();

  return (
    <footer className="border-t border-white/10">
      <div className="page-container pt-20 sm:pt-28">
        <motion.div
          variants={topVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-14 lg:grid-cols-12 lg:gap-8"
        >
          <motion.div variants={fadeUp} className="lg:col-span-5">
            <a
              href="#home"
              aria-label="Nitro home"
              className="inline-block pr-[0.08em] type-display text-5xl text-brand normal-case transition-opacity duration-300 hover:opacity-80 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-hidden sm:text-6xl"
            >
              NiTRO
            </a>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-white/60">
              Zero sugar. Full voltage. Five electric flavours for the ones who never switch off.
            </p>
          </motion.div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:col-span-6 lg:col-start-7"
          >
            <FooterColumn title="Flavours">
              {products.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => openProduct(product.id)}
                    className={linkClassName}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full transition-transform duration-300 group-hover:scale-150"
                      style={{ backgroundColor: product.accent }}
                    />
                    <span className={underlineClassName}>{product.name}</span>
                  </button>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Explore">
              {exploreLinks.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} className={linkClassName}>
                    <span className={underlineClassName}>{label}</span>
                  </a>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Follow">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" className={linkClassName}>
                    <Icon className="size-4 text-brand" />
                    <span className={underlineClassName}>{label}</span>
                    <ArrowUpRight className="size-3.5 -translate-x-1 translate-y-1 opacity-0 transition duration-300 ease-out-expo group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </FooterColumn>
          </nav>
        </motion.div>

        <FooterBar />
        <Wordmark />
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div variants={fadeUp}>
      <h2 className="text-xs font-medium tracking-[0.25em] text-white/50 uppercase">{title}</h2>
      <ul className="mt-6 flex flex-col items-start gap-3.5">{children}</ul>
    </motion.div>
  );
}

function FooterBar() {
  const lenis = useLenis();

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
      className="mt-20 flex flex-col gap-6 border-t border-white/10 py-6 sm:mt-28 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs tracking-[0.15em] text-white/50 uppercase">
        © 2026 NITRO Energy. All rights reserved.
      </p>

      <button
        type="button"
        onClick={() =>
          lenis?.scrollTo(0, { duration: SCROLL_DURATION + 0.4, onComplete: () => focusSection("home") })
        }
        className="group inline-flex cursor-pointer items-center gap-3 self-start text-xs font-medium tracking-[0.2em] text-white/70 uppercase transition-colors duration-300 hover:text-brand focus-visible:text-brand focus-visible:outline-hidden sm:self-auto"
      >
        Back to top
        <span className="grid size-10 place-items-center rounded-full border border-white/20 transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-black group-focus-visible:ring-2 group-focus-visible:ring-brand group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-black">
          <ArrowUp className="size-4 transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5" />
        </span>
      </button>
    </motion.div>
  );
}

/**
 * Closing wordmark that rises into place as the page reaches its end. Container units keep it
 * sized to the column, the negative bottom margin lets the clip crop the letters slightly, and
 * reduced motion overrides the inline scroll transform.
 */
function Wordmark() {
  const clipRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: clipRef, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["100%", "0%"]);

  return (
    <div ref={clipRef} aria-hidden="true" className="@container overflow-hidden">
      <motion.div
        style={{ y }}
        className="-mb-[0.22em] type-gradient text-center type-display text-[30cqw] leading-none whitespace-nowrap select-none motion-reduce:transform-none!"
      >
        NITRO
      </motion.div>
    </div>
  );
}
