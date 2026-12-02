"use client";

import type Lenis from "lenis";
import { useLenis } from "lenis/react";
import { Menu, X } from "lucide-react";
import { cancelFrame, frame, motion, useReducedMotion, type Variants } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";

import { socialLinks } from "@/components/icons/social-icons";
import { CartSheet } from "@/components/layout/cart-sheet";
import { useIntro } from "@/components/providers/intro-provider";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLenisLock } from "@/hooks/use-lenis-lock";
import { EASE_OUT, EASE_SMART, fadeUp, stagger } from "@/lib/motion";
import { focusSection, NAV_SECTIONS, PAGE_ORDER, SCROLL_DURATION, type SectionId } from "@/lib/sections";
import { cn } from "@/lib/utils";

type SectionOffset = { id: SectionId; top: number };
type PageLayout = { sections: SectionOffset[]; heroEnd: number };
type LinkClickHandler = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => void;

// A section becomes active once its top passes 35% of the viewport height.
const ACTIVE_LINE = 0.35;
// Marks scrolls started from the navbar so the bar stays visible until they land.
const NAVBAR_SCROLL = "navbar";
// Tailwind's lg breakpoint, where the desktop links replace the menu.
const DESKTOP_QUERY = "(min-width: 64rem)";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-black";
const wordmark =
  "font-display text-[23px] leading-none font-black tracking-[-0.03em] text-brand italic [font-stretch:112%]";
const iconButton = cn(
  "grid size-11 shrink-0 place-items-center border border-white/20 text-white transition-colors duration-300 hover:border-brand hover:text-brand",
  focusRing,
);
const rollLayer = "block transition-transform duration-500 ease-out-expo motion-reduce:transition-none";

function dropIn(reduceMotion: boolean | null): Variants {
  return {
    hidden: { opacity: 0, y: -20 },
    show: {
      opacity: 1,
      y: 0,
      transition: reduceMotion ? { duration: 0.4, y: { duration: 0 } } : { duration: 0.9, ease: EASE_OUT },
    },
  };
}

/**
 * Takes over a plain left click on a same-page link. Lenis also handles hash
 * links from a listener on window and would restart the scroll with its own
 * easing, so the event stops here as well.
 */
function claimHashClick(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  event.preventDefault();
  event.stopPropagation();
  return true;
}

function measurePage(header: HTMLElement | null): PageLayout {
  const sections = PAGE_ORDER.flatMap((id) => {
    const element = document.getElementById(id);
    return element ? [{ id, top: element.getBoundingClientRect().top + window.scrollY }] : [];
  });
  const hero = document.getElementById("home");
  const heroBottom = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 0;

  // Offset by the bar height so the backdrop arrives as the hero slides out from under it.
  return { sections, heroEnd: heroBottom - (header?.offsetHeight ?? 0) };
}

function useScrollState(headerRef: RefObject<HTMLElement | null>) {
  const pageRef = useRef<PageLayout>({ sections: [], heroEnd: Number.POSITIVE_INFINITY });
  const [activeId, setActiveId] = useState<SectionId>("home");
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);

  const update = useCallback((scroll: number, direction = 0, fromNavbar = false) => {
    const { sections, heroEnd } = pageRef.current;
    const activeLine = scroll + window.innerHeight * ACTIVE_LINE;
    const isPastHero = scroll >= heroEnd;

    setActiveId(sections.findLast((section) => section.top <= activeLine)?.id ?? "home");
    setPastHero(isPastHero);
    // The hero is pinned, so the bar only tucks away once the page has moved past it.
    if (!isPastHero || fromNavbar || direction < 0) setHidden(false);
    else if (direction > 0) setHidden(true);
  }, []);

  const handleScroll = useCallback(
    (instance: Lenis) =>
      update(instance.scroll, instance.direction, instance.userData.source === NAVBAR_SCROLL),
    [update],
  );
  const lenis = useLenis(handleScroll);

  useEffect(() => {
    const measure = () => {
      pageRef.current = measurePage(headerRef.current);
      update(window.scrollY);
    };
    // Waits a frame so the hero has already repositioned its #about and #shop anchors.
    const scheduleMeasure = () => frame.read(measure);

    // The observer fires on start and on page resizes; the window listener also catches
    // viewport-only changes, like a mobile toolbar collapsing.
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(document.body);
    window.addEventListener("resize", scheduleMeasure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      cancelFrame(measure);
    };
  }, [headerRef, update]);

  return { lenis, activeId, pastHero, hidden, reveal: () => setHidden(false) };
}

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const { ready } = useIntro();
  const reduceMotion = useReducedMotion();
  const { lenis, activeId, pastHero, hidden, reveal } = useScrollState(headerRef);
  const item = dropIn(reduceMotion);

  function scrollToSection(id: SectionId) {
    lenis?.scrollTo(`#${id}`, {
      duration: SCROLL_DURATION,
      onComplete: () => focusSection(id),
      userData: { source: NAVBAR_SCROLL },
    });
  }

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (claimHashClick(event)) scrollToSection(id);
  }

  return (
    <motion.header
      ref={headerRef}
      layoutRoot
      initial={false}
      animate={{ y: hidden && !reduceMotion ? "-100%" : "0%" }}
      transition={{ duration: 0.6, ease: EASE_SMART }}
      onFocus={reveal}
      className="fixed inset-x-0 top-0 z-50"
    >
      {/* Past the hero the bar tightens up and gains a frosted backdrop. */}
      <div
        className={cn(
          "relative transition-transform duration-700 ease-out-expo motion-reduce:transition-none",
          pastHero && "lg:-translate-y-3",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 border-b border-white/10 bg-black/60 backdrop-blur-md transition-[opacity,visibility] duration-500",
            // Invisible once faded out, so the blur costs nothing during the long hero scroll.
            pastHero ? "visible opacity-100" : "invisible opacity-0",
          )}
        />

        <motion.nav
          aria-label="Main"
          initial="hidden"
          animate={ready ? "show" : "hidden"}
          variants={stagger(0.06, 0.1)}
          className={cn(
            "page-container",
            "relative grid grid-cols-[1fr_auto] items-center py-4 sm:py-5 lg:grid-cols-[1fr_auto_1fr] lg:pt-8",
          )}
        >
          <motion.a
            variants={item}
            href="#home"
            aria-label="Nitro home"
            onClick={(event) => handleLinkClick(event, "home")}
            className={cn(wordmark, "group/logo justify-self-start", focusRing)}
          >
            {/* Motion owns the link's opacity for the entrance, so hover fades a child. */}
            <span className="block transition-opacity duration-300 group-hover/logo:opacity-70">NiTRO</span>
          </motion.a>

          <DesktopLinks activeId={activeId} itemVariants={item} onLinkClick={handleLinkClick} />

          <div className="flex items-center gap-3 justify-self-end">
            <motion.div variants={item}>
              <CartSheet triggerClassName={iconButton} />
            </motion.div>
            <motion.div variants={item} className="hidden lg:block">
              <BuyNowLink onClick={(event) => handleLinkClick(event, "shop")} />
            </motion.div>
            <motion.div variants={item} className="lg:hidden">
              <MobileMenu activeId={activeId} onNavigate={scrollToSection} />
            </motion.div>
          </div>
        </motion.nav>
      </div>
    </motion.header>
  );
}

function DesktopLinks({
  activeId,
  itemVariants,
  onLinkClick,
}: {
  activeId: SectionId;
  itemVariants: Variants;
  onLinkClick: LinkClickHandler;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="hidden items-center justify-evenly lg:flex lg:w-[min(44.2vw,848px)]">
      {NAV_SECTIONS.map(({ id, label }) => {
        const active = id === activeId;

        return (
          <motion.li key={id} variants={itemVariants} className="relative">
            <a
              href={`#${id}`}
              aria-current={active ? "true" : undefined}
              onClick={(event) => onLinkClick(event, id)}
              className={cn("group/link block text-base leading-normal text-white", focusRing)}
            >
              <RollingLabel>{label}</RollingLabel>
            </a>
            {active && (
              <motion.span
                layoutId="nav-active-dot"
                aria-hidden="true"
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-x-0 -bottom-2.5 mx-auto size-1.5 rounded-full bg-brand shadow-[0_0_12px_var(--brand)]"
              />
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}

// Two stacked copies of the label: on hover the lime one rolls up into view.
function RollingLabel({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span
        className={cn(
          rollLayer,
          "group-hover/link:-translate-y-full group-focus-visible/link:-translate-y-full",
        )}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          rollLayer,
          "absolute inset-0 translate-y-full text-brand group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0",
        )}
      >
        {children}
      </span>
    </span>
  );
}

function BuyNowLink({
  className,
  onClick,
}: {
  className?: string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href="#shop"
      onClick={onClick}
      className={cn(
        "group/buy relative inline-flex h-11 items-center justify-center overflow-hidden bg-brand px-[45px] text-base leading-normal text-black transition-transform duration-300 ease-out-expo hover:-translate-y-0.5 motion-reduce:transition-none",
        focusRing,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-y-full bg-white transition-transform duration-500 ease-out-expo group-hover/buy:translate-y-0 motion-reduce:transition-none"
      />
      <span className="relative">Buy Now</span>
    </a>
  );
}

function MobileMenu({ activeId, onNavigate }: { activeId: SectionId; onNavigate: (id: SectionId) => void }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const pendingSectionRef = useRef<SectionId | null>(null);

  useLenisLock(open);

  // Rotating a tablet can cross into the desktop layout while the menu is open.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (!claimHashClick(event)) return;
    pendingSectionRef.current = id;
    setOpen(false);
  }

  // Scroll only after the close animation, once the page has been unlocked.
  function handleOpenChangeComplete(isOpen: boolean) {
    const section = pendingSectionRef.current;
    if (isOpen || !section) return;
    pendingSectionRef.current = null;
    onNavigate(section);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={handleOpenChangeComplete}>
      <SheetTrigger aria-label="Open menu" className={iconButton}>
        <Menu className="size-5" strokeWidth={1.5} />
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 bg-black bg-[radial-gradient(90%_55%_at_100%_100%,rgb(224_230_0/0.14),transparent_70%)] p-0 data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-none"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="page-container flex items-center justify-between py-4 sm:py-5">
          <span aria-hidden="true" className={wordmark}>
            NiTRO
          </span>
          <SheetClose aria-label="Close menu" className={iconButton}>
            <X className="size-5" strokeWidth={1.5} />
          </SheetClose>
        </div>

        <motion.div
          data-lenis-prevent
          variants={stagger(0.07, 0.1)}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          className={cn(
            "page-container",
            "flex min-h-0 flex-1 flex-col justify-between gap-10 overflow-y-auto overscroll-contain pt-4 pb-10",
          )}
        >
          <nav aria-label="Main">
            <ol>
              {NAV_SECTIONS.map(({ id, label }, index) => {
                const active = id === activeId;

                return (
                  <motion.li key={id} variants={fadeUp} className="border-b border-white/10">
                    <a
                      href={`#${id}`}
                      aria-current={active ? "true" : undefined}
                      onClick={(event) => handleLinkClick(event, id)}
                      className={cn(
                        "group/item flex items-baseline gap-5 py-3 transition-colors duration-300",
                        active ? "text-brand" : "text-white hover:text-brand",
                        focusRing,
                      )}
                    >
                      <span aria-hidden="true" className="w-6 text-xs text-white/40 tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="type-display text-[2.5rem] leading-[0.9] transition-transform duration-500 ease-out-expo group-hover/item:translate-x-2 motion-reduce:transition-none sm:text-6xl">
                        {label}
                      </span>
                    </a>
                  </motion.li>
                );
              })}
            </ol>
          </nav>

          <motion.div variants={fadeUp} className="flex flex-col gap-6">
            <p className="text-xs tracking-[0.2em] text-white/50 uppercase">Zero sugar · High intensity</p>
            <ul className="flex items-center gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Nitro on ${label}`}
                    className={cn(
                      "grid size-[42px] place-items-center rounded-full border border-brand text-brand transition-colors duration-300 hover:bg-brand hover:text-black",
                      focusRing,
                    )}
                  >
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
            <BuyNowLink className="w-full" onClick={(event) => handleLinkClick(event, "shop")} />
          </motion.div>
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}
