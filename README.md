# NITRO — Energy Drink Landing Page

An animated, fully responsive landing page for a fictional energy drink brand, built from the
"3D Animation Energy Drink Website" Figma community design.

The three Figma frames (hero, "since 2002" story and the flavour line-up) are stitched together into one
pinned, scroll-driven scene: the can travels between the frames like Figma's Smart Animate, and scrolling
snaps to each frame so it always lands exactly on the designed layout.

## Highlights

- **Scroll choreography** – a sticky stage maps scroll progress onto the Figma frame positions with eased,
  staggered timing. Short holds around every frame plus direction-aware snapping (Lenis) keep it smooth,
  and snapping only follows the user's own wheel or touch input, so navigation jumps land where they aim.
- **Responsive by design, not by shrinking** – desktop uses the exact Figma coordinates fitted to the viewport,
  while portrait screens (phones and tablets) get their own composition of the same three frames.
- **Interactive line-up** – pick a flavour (click, arrow keys, or the mobile controls) and the cans glide
  into a new order; the centre can opens a product dialog with an add-to-cart flow.
- **Polish** – preloader that waits for fonts and the hero image, pointer parallax and a moving highlight on
  the can, velocity-reactive marquee, expanding flavour gallery, and a cart drawer persisted in
  `localStorage` (kept in sync across tabs).
- **Accessible** – semantic sections, keyboard support with focus that follows in-page navigation, visible
  focus states, and `prefers-reduced-motion` support: snapping, parallax and ambient motion switch off, and
  movement-based transitions are removed or reduced to fades.

The contact form and checkout are simulated; nothing is sent anywhere.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) (Base UI primitives) for the dialog, sheet, input and toasts
- [Motion](https://motion.dev) for scroll-linked and UI animation
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run lint    # eslint
npm run format  # prettier
```

## Project structure

```
src/
  app/                 layout, page, global styles, theme tokens, icons and social preview image
  components/
    hero/              pinned scroll stage: frame layouts, cans, captions, snapping and parallax hooks
    layout/            navbar, cart sheet, preloader, footer
    sections/          marquee, features, gallery, contact
    product/           product dialog
    providers/         smooth scroll, cart, intro state
    motion/            shared animation building blocks
    icons/             social icons
    ui/                shadcn/ui components
  hooks/               shared hooks
  lib/                 product data, page sections, motion presets, helpers
public/images/         can renders and photography exported from the design
```

## Notes

- The Figma file uses the "Sakana" display face, which is only licensed for personal use, so the site uses
  [Saira](https://fonts.google.com/specimen/Saira) (italic, black, slightly expanded) as a close open-source
  match, with [Outfit](https://fonts.google.com/specimen/Outfit) for body copy as in the design.
- Product data, copy and prices are placeholders for a fictional brand.
