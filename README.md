# NITRO Energy Drink Landing Page

**Live demo: [nitro-energy-drink-wheat.vercel.app](https://nitro-energy-drink-wheat.vercel.app)**

![NITRO landing page hero](docs/screenshots/desktop-home.jpg)

An animated, fully responsive landing page for a fictional energy drink brand. It is built from the
"3D Animation Energy Drink Website" Figma design, with Next.js, Tailwind CSS, shadcn/ui and Motion.

The Figma file has three frames (hero, the "since 2002" story and the flavour line-up) connected with
Smart Animate. On the website those frames become one pinned scroll scene: as you scroll, the can travels
from one frame to the next, and the page snaps onto each frame so it always rests on the layout as designed.

## Screenshots

| Hero (frame 1)                                   | Story (frame 2)                                    | Line-up (frame 3)                                   |
| ------------------------------------------------ | -------------------------------------------------- | --------------------------------------------------- |
| ![Hero frame](docs/screenshots/desktop-home.jpg) | ![Story frame](docs/screenshots/desktop-about.jpg) | ![Line-up frame](docs/screenshots/desktop-shop.jpg) |

On phones and tablets the same three frames get their own portrait composition:

![Mobile layouts](docs/screenshots/mobile.jpg)

## Features

- **Scroll-driven hero** built from the three Figma frames, using the same ease-in-out curve as Figma's
  Smart Animate, with staggered timing per element and snapping between frames.
- **Responsive layouts**: exact Figma positions on desktop, a dedicated portrait layout for phones and
  tablets, and a compact bar for phones held sideways.
- **Interactive flavour line-up**: click a can, use the arrow keys, or the mobile controls, and the cans
  glide into a new order. The centre can opens a product dialog.
- **Product dialog and cart**: quantity picker, add to cart with toasts, and a cart drawer that is saved
  in `localStorage` and stays in sync between tabs.
- **Extra sections** in the same visual style, so every navbar link has a destination: a scroll-reactive
  marquee, features with animated stats, an expanding flavour gallery, a contact form and a footer.
- **Details**: preloader that waits for the fonts and the hero image, pointer parallax and a moving
  highlight on the can, and a share preview image for social links.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) on Base UI for the dialog, sheet, input and toasts
- [Motion](https://motion.dev) for scroll-linked and UI animation
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Deployed on [Vercel](https://vercel.com)

## How the hero animation works

1. **Design data.** `src/components/hero/stage.ts` stores where every element sits on each Figma frame,
   in design pixels: a 1920×1098 canvas for desktop and a 430×780 canvas for the portrait layout.
2. **Fitting.** `use-stage-fit.ts` scales that canvas into the viewport, similar to `object-fit: contain`,
   so the composition keeps its proportions on any screen.
3. **Scroll mapping.** The section is pinned for 360svh. Scroll progress is split into two transitions with
   short holds around each frame. Each element moves between its frame positions with its own timing
   window, which gives the staggered Smart Animate feel.
4. **Snapping.** `use-frame-snap.ts` waits until the user stops scrolling and settles on the nearest frame
   in the direction they were going. It only reacts to wheel and touch input, so navbar links always land
   exactly where they point.
5. **Line-up.** On frame three the cans move between slots with springs. A can that wraps from one end to
   the other fades across instead of flying over the rest.

All values are Motion values, so scrolling never re-renders React components.

## Responsive approach

| Screen                      | Layout                                                                           |
| --------------------------- | -------------------------------------------------------------------------------- |
| Desktop and laptop          | Figma positions fitted to the viewport, text sizes kept readable with `clamp()`  |
| Tablet and phone (portrait) | Separate composition: vertical wordmark, rotated can, line-up with a caption bar |
| Phone (landscape)           | Desktop composition with a compact bottom bar                                    |

Checked at 320, 375, 390, 768, 820×1180, 1024, 1280, 1366×768, 1440×900, 1920×1080 and 2560 px wide,
plus 844×390.

## Accessibility and performance

- Semantic landmarks and headings, alt text, labelled icon buttons and visible focus styles.
- Keyboard support: arrow keys move through the line-up, and focus follows in-page navigation.
- `prefers-reduced-motion` turns off snapping, parallax and ambient motion and shortens the transitions.
- The page is statically prerendered. Fonts are self-hosted with `next/font`, and images are served
  through `next/image` with responsive sizes.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Script           | What it does               |
| ---------------- | -------------------------- |
| `npm run dev`    | Start the dev server       |
| `npm run build`  | Production build           |
| `npm run start`  | Serve the production build |
| `npm run lint`   | ESLint                     |
| `npm run format` | Prettier                   |

## Project structure

```
src/
  app/                 layout, page, global styles, theme tokens, icons and share image
  components/
    hero/              pinned scroll stage: frame layouts, cans, captions, snapping and parallax hooks
    layout/            navbar, cart sheet, preloader, footer
    sections/          marquee, features, gallery, contact
    product/           product dialog
    providers/         smooth scroll, cart, intro state
    motion/            shared animation pieces
    icons/             social icons
    ui/                shadcn/ui components
  hooks/               shared hooks
  lib/                 product data, page sections, motion presets, helpers
public/images/         can renders and photography exported from the Figma file
docs/screenshots/      images used in this README
```

## Design notes

- The Figma file uses the "Sakana" display font, which is only free for personal use. I used
  [Saira](https://fonts.google.com/specimen/Saira) (black italic, slightly expanded) as the closest
  open-source match, and [Outfit](https://fonts.google.com/specimen/Outfit) for body text as in the design.
- Small fixes to the design copy: "Galleru" became "Gallery", "Nitro ENG" became "Nitro Orange", and the
  lorem ipsum in the hero was replaced with real product copy.
- The can renders and the footballer photo are exported from the Figma file. Product names, prices and
  copy are placeholders for a fictional brand, and the contact form and checkout are simulated.

## Author

Built by **Rimon Debnath** ([@Rimonok12](https://github.com/Rimonok12)).
