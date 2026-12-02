export const NAV_SECTIONS = [
  { id: "home", label: "Home" },
  { id: "shop", label: "Shop" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof NAV_SECTIONS)[number]["id"];

/** Document order. About and Shop are frames inside the pinned hero, so they sit above the rest. */
export const PAGE_ORDER: SectionId[] = ["home", "about", "shop", "gallery", "contact"];

/** Seconds for in-page smooth scrolls, shared by every link and button that jumps around the page. */
export const SCROLL_DURATION = 1.6;

/**
 * Moves keyboard focus to a section once a smooth scroll lands, like a native anchor jump would.
 * Hero frames mark their own target, since their anchors are just scroll positions.
 */
export function focusSection(id: SectionId) {
  const target =
    document.querySelector<HTMLElement>(`[data-focus-target="${id}"]`) ?? document.getElementById(id);
  target?.focus({ preventScroll: true });
}
