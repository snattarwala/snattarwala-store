# Animation upgrade and fixes

This update adds cinematic, luxury-style motion to the storefront and fixes several
broken shopping flows. No new packages were added. It uses **Framer Motion** and
**Lenis**, which were already in `package.json`, plus plain CSS. No backend, database,
API, product data, admin, search or blog code was changed.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your existing values
npm run dev                  # http://localhost:3000
```

## Where the motion lives

| File | What it does |
| --- | --- |
| `src/components/motion/reveal.tsx` | `Reveal` (fade/rise into view), `StaggerGroup` (cards cascade in), `SectionHeading` (words rise from a mask, gold rule draws in) |
| `src/components/motion/effects.tsx` | `MotionProvider` (honours "reduce motion"), `ScrollProgress` (gold reading bar), `Magnetic` (buttons drift toward the cursor), `Marquee` |
| `src/app/(shop)/template.tsx` | Soft "focus-in" page transition on every storefront page (CSS only) |
| `src/app/globals.css` | "Storefront motion system" section: page transition, gold shimmer text, button sheen, marquee, hero letterbox, gold dust, link underline, reduced-motion overrides |

## What changed, by area

- **Hero:** cinematic letterbox bars retract on load and the footage settles in.
  The headline reveals word by word with a liquid-gold "Signature Scent". Drifting
  gold dust, scroll parallax (the video moves slower than the copy, which fades away),
  magnetic call-to-action buttons and a scroll cue.
- **Navigation:** the header turns to frosted glass with a shadow once you scroll.
  A gold underline slides to the active page, the cart dot pops when items are added,
  and the mobile menu cascades in with an animated menu/close icon.
- **Product cards:** cursor-following gold spotlight, slow cinematic zoom, a crossfade
  to the second gallery photo on hover (when the product has one), a light sweep and
  tactile button presses.
- **Product page:** image reveal, crossfade between photos, cursor-follow zoom on
  desktop, sticky gallery on desktop, staggered details, price "flips" when the size
  changes, and a sliding tab indicator.
- **Home sections:** category cards unveil with a clip-path reveal. Products, testimonials,
  fragrance families and the boutiques section animate in on scroll. A marquee ribbon
  sits under the Attar Series. The Attar/Perfume switcher has a sliding pill and crossfade.
- **Shop and Collections:** products glide into new positions when filters or sorting
  change. Animated sort menu, sliding collection tabs and crossfading views.
- **Cart drawer:** spring slide-in, staggered items, animated removal and quantity,
  and now a real closing animation.
- **Offer bar, footer, mobile bottom nav:** rolling offers and a gold glint, staggered
  footer columns, and a sliding active indicator with a cart badge pop.
- **Smooth scroll:** in-page links (for example "Attar Series") glide to their section.
  Scrollable panels keep their own scrolling. Lenis is skipped for visitors who prefer
  reduced motion.

Performance: animations use only `transform`, `opacity` and occasionally `filter`.
Hover effects are CSS, cursor effects write CSS variables (no React re-renders), and
the hero and logo are never hidden waiting for JavaScript.

## Bugs fixed

1. **Product page size/bottle choice snapped back.** Product cards link with
   `?variant=…`, and the page re-applied it after every click, so shoppers could not
   pick another size (`product-detail-view.tsx`).
2. **Shop filters:** *Bottle Size* and *Bottle Type* did nothing until another filter
   changed, *In Stock Only* was ignored, and footer links (*For Him / For Her / Unisex*,
   `?gender=`) and category changes while already on /shop were ignored (`shop/page.tsx`).
3. **Cart item links went to "not found".** They use the product id, so `/product/<id>`
   now redirects to the product's real address (`product/[slug]/page.tsx`).
4. **Refreshing /checkout bounced to /shop** because the bag had not loaded yet. Likewise,
   refreshing the order-success page brought the cleared bag back (`use-cart.tsx`,
   `checkout/page.tsx`, `checkout/success/page.tsx`).
5. **Cart quantity could be added twice** (in-place state change), and the saved bag
   could be overwritten with an empty one on load (`use-cart.tsx`).
6. **Cart drawer:** no closing animation, the page behind kept scrolling, and the mouse
   wheel could not scroll a long bag (smooth-scroll captured it).
7. **Footer:** *Store Locator* (`/store`) and *Track Order* (`/track`) returned 404. They
   now open `/contact` and `/account/orders/track`. On phones the bottom bar no longer
   covers the copyright line.

## Not changed (needs a decision)

- The **wishlist heart** buttons on product cards and the product page do nothing yet,
  and `/account/wishlist` shows sample items when the table is empty. Making them work
  needs a write to the `wishlists` table, so it was left as-is.
- The shop's **"Load More Products"** button is a placeholder. All products are
  already shown.
- The product page **pincode "Check Availability"** button has no action.

---

## v2: full-site motion from the reference video

Built from `motion-reference/MOTION_SPEC.md` and the motion reference video. This pass
changes only visuals and layout. No business logic, data fetching, API routes, Supabase
queries, cart/checkout/payment, search, filter logic, auth, admin, URLs, form submissions
or WhatsApp links were changed, and no packages were added. Only transform, opacity and
clip-path are animated. Particle effects pause when off screen, show half as many
particles on phones, and are turned off under "reduce motion".

### New files

| File | What it does |
| --- | --- |
| `src/components/motion/particles.tsx` | `ParticleField` (dust, flakes, embers, mist) and `Smoke`; pauses off screen, halves on phones |
| `src/components/motion/count-up.tsx` | `CountUp`: numbers and ₹ prices count up when scrolled to |
| `src/components/motion/blur-up-image.tsx` | `BlurUpImage` / `BlurUpImg`: images sharpen from a soft blur when loaded |
| `src/components/motion/use-media-query.ts` | `useMediaQuery` helper (desktop-only parallax and hover) |
| `src/components/motion/fly-to-cart.ts` | Product thumbnail flies in an arc to the cart icon; visual only |
| `src/components/motion/accordion.tsx` | Animated FAQ accordion (answers stay in the HTML) |
| `src/components/collections/series-ambient.tsx` | Per-series ambience (gold flakes, diamond glints, smoke and embers, perfume mist), animated icons, vial empty state |
| `src/components/blog/blog-list.tsx` | Blog grid with client-side category pills (posts are loaded exactly as before) |
| `src/components/blog/table-of-contents.tsx` | Sticky "On this page" list on articles with a sliding marker |
| `src/components/wholesale/wholesale-motion.tsx` | Volume-tier gold bars and "How it works" steps |
| `src/components/wholesale/order-quantities.ts` | Order-volume options, moved unchanged out of the form so the page can draw them |
| `public/hero/*` | The three home banner images from `motion-reference/` |

### Changed files

| File | Change |
| --- | --- |
| `src/app/globals.css` | v2 keyframes: particles, smoke, hero Ken Burns, light sweep, letterbox, hotspots, article entrances, drawn checkbox ticks, collection ambiences, route hairline, reduced-motion overrides |
| `src/app/layout.tsx` | Removed a preload for a hero poster that no longer exists |
| `src/app/(shop)/template.tsx` | Gold hairline sweeps across the top on each page change |
| `src/app/(shop)/page.tsx` | Passes the already-loaded products to the hero for hotspots |
| `src/components/home/hero.tsx` | Split banner, letterbox, light sweep, smoke, dust, parallax, product hotspots (shown only for real products); same buttons and links |
| `src/components/layout/navbar.tsx` | Collections mega menu, "Blog" label, slide-in mobile drawer, larger tap targets, cart icon marked as the fly-to-cart target |
| `src/components/search/search-modal.tsx`, `search-button.tsx` | Panel docks to the top on phones; larger tap target. Search logic unchanged |
| `src/app/(shop)/collections/page.tsx` | Sticky scrolling series tabs, themed ambience, curtain grid reveal, vial empty state |
| `src/app/(shop)/shop/page.tsx` | Drawn checkbox ticks, unfolding sort menu, active filter chips that call the existing toggles |
| `src/components/product/product-card.tsx` | Hover lift, quick add button (same handler), fly-to-cart |
| `src/components/product/product-detail-view.tsx` | Gallery unmask, fly-to-cart on Add to Cart |
| `src/components/cart/cart-drawer.tsx` | Spring slide with overshoot, items rise in |
| `src/app/(shop)/blog/page.tsx`, `blog/[slug]/page.tsx` | Animated list and category pills, staggered related posts |
| `src/components/blog/blog-banner.tsx`, `blog-card.tsx`, `blur-frame.tsx`, `article-view.tsx`, `markdown-content.tsx`, `share-buttons.tsx` | Banner word reveal, card hover, blur-up covers, article entrances, drop cap, TOC, share rail, gold list markers |
| `src/components/motion/reveal.tsx` | `curtain` and `flip` stagger variants, `Unmask`, `SPRING_TAB`, `id` on `Reveal` |
| `src/app/(shop)/about/page.tsx` | Heading reveals, photo unmask, staggered promise cards, count-up |
| `src/app/(shop)/faq/page.tsx` | Animated accordion and heading |
| `src/app/(shop)/contact/page.tsx` | Staggered cards, pulsing map pins, today's hours highlighted, lazy maps |
| `src/app/(shop)/shipping/page.tsx` | Heading and section reveals |
| `src/app/(shop)/wholesale/page.tsx`, `components/wholesale/wholesale-form.tsx` | Flip-up benefit cards, tier bars, steps, dark CTA band, gold field focus underline, animated success tick |

### Checked

- `npm run typecheck`: clean. `npm run lint`: 0 errors. The 11 warnings are in admin and
  account pages this pass did not touch.
- No horizontal overflow on 11 storefront pages at 360, 390, 768, 1024, 1280 and 1440 px.
- Search opens with the input focused and suggests products. Shop filters and chips
  narrow and restore the grid. Add to cart stores the same item and the drawer opens.
  Checkout shows the item and total. The wholesale form accepts input (not submitted).
  FAQ, Contact and WhatsApp links are unchanged.

### Skipped (would need a functional change or an owner decision)

- **Free-shipping progress bar** in the cart drawer: checkout charges ₹500 below ₹10,000,
  but the site and FAQ say free above ₹999. Confirm which rule is correct first.
- **Mobile bottom bar**: its "Collections" tab links to `/shop`, and the AI and Wishlist tabs
  from the video don't exist. Both would change URLs or behaviour.
- **Hero hotspots** look for "Ameer Al Oudh" and "Khamra". Neither is in the catalogue, so
  they stay hidden until those products are added.
- **Golden and Diamond series** have no products, so the vial empty state shows.
- **Contact WhatsApp number** vs. the displayed phone number: confirm, not changed.
- The **live site** needs a deploy to show any of this.
