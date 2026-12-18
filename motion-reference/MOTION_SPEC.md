# SN Attarwala: Full-Site Motion Spec (v2)

> **For Claude Code, working in this repo** (`snattarwala-store`, Next.js 16 + React 19 + Tailwind 4 + framer-motion 12 + Lenis).
> Watch `SN Attarwala full site motion reference.mp4` (2 min 30 s, 15 sections) alongside this file. To inspect frames: `ffmpeg -i "SN Attarwala full site motion reference.mp4" -vf fps=1 frames/%03d.png`.
> **Read `AGENTS.md` first:** this Next.js version has breaking changes. Check `node_modules/next/dist/docs/` before writing routing or data code.

---

## 0. Ground rules

1. **Build on what is already here. Do not start a new animation system.** The repo already has:
   - `src/components/motion/reveal.tsx`: `Reveal`, `StaggerGroup`, `SectionHeading`, `LUXE_EASE`
   - `src/components/motion/effects.tsx`: `MotionProvider`, `ScrollProgress`, `Magnetic`, `Marquee`
   - `src/app/(shop)/template.tsx`: page transition
   - `src/app/globals.css`: the "Storefront motion system" block
   - `src/components/providers/smooth-scroll.tsx`: Lenis
   - `ANIMATION_UPGRADE.md`: what was done last time. Keep it, and append a "v2" section when you finish.
2. Animate only `transform`, `opacity`, `clip-path` and (sparingly) `filter`. Use no new packages.
3. `prefers-reduced-motion`: everything shows at once, and particles, smoke, Ken Burns and carousel autoplay are off. `MotionConfig reducedMotion="user"` is already used in places; use it everywhere.
4. Scroll reveals fire **once** at `amount: 0.2`.
5. Use **real data only**: real products, prices, series counts and blog posts from Supabase / `seed-posts.json`. Never hard-code the sample values from the video.
6. Particle effects (gold dust, flakes, embers, mist, smoke) must be cheap: at most about 40 elements, CSS keyframes only, paused when off-screen (`IntersectionObserver` toggling `animation-play-state`), and halved on mobile.

## 1. Things found on the live site (snattarwala.in) to fix first

| # | Issue | Where to look |
|---|---|---|
| 1 | **The live site is running an older build.** Your local code already has the animated search popup (`navbar.tsx` renders `<SearchButton />`) and a Blog link in the nav, but on snattarwala.in the search icon opens nothing and there is no Blog link. Deploying the current code fixes both. After deploying, check them first. | deploy (`DEPLOYMENT.md`) |
| 2 | **`/blog` returns 404 on the live site** for the same reason. `app/(shop)/blog/page.tsx`, `blog/[slug]/page.tsx` and 12 seed posts exist locally. After deploying, check that `getPublishedPosts()` returns posts in production (Supabase table and seed), and rename the nav label "BLOGS" to "Blog". | `app/(shop)/blog`, `lib/blog/server.ts` |
| 3 | **Golden Series and Diamond Series show 0 products**, and all 11 products are in Luxury Series (and also counted as Perfume Flacons). This is a data issue in admin (`series` field), not code. Flag it to the owner; the empty state below must still look good. | admin → products |
| 4 | The Contact page's **WhatsApp link uses +91 98765 43210**, while the phone number shown on the site is +91 90823 77314. Confirm with the owner which is correct. | `app/(shop)/contact/page.tsx` |

## 2. Shared tokens (already roughly present; keep them consistent)

```ts
// motion/reveal.tsx
export const LUXE_EASE = [0.22, 1, 0.36, 1] as const   // main easing
export const SPRING_TAB = { type: "spring", stiffness: 420, damping: 34 } // tab pills
// durations: fast 0.25s · base 0.6s · slow 1.0s · stagger 0.07s (cards) / 0.05s (rows, chips)
```
Colours: gold `#C9A23F`, light gold `#E8C872`, ink `#151515`, cream `#F6F3EE`, navy `#0C1220`. Series accents: Golden `#d4af37`, Diamond `sky-400`, Luxury `amber-600`, Flacons = accent.

New reusable pieces to add in `components/motion/`:
- `ParticleField` (`variant: "dust" | "flakes" | "embers" | "mist"`, `count`, `className`): one component behind every particle effect in §3. Seeded random positions; CSS animations; pauses off-screen.
- `Smoke` (2–3 blurred radial gradients rising, a 5–5.5 s loop).
- `CountUp` (number tween on enter, `en-IN` formatting with ₹).
- `BlurUpImage` (wraps `next/image`: `blur(14px) scale(1.1)` → sharp on load + enter). Use it for blog covers and banners.

---

## 3. Page by page (video timestamps in brackets)

### 3.1 Home banner, NEW [0:04–0:14] (`components/home/hero.tsx`)
- **New image:** `home-banner-split.jpg` (1920×1080) uses your own hero photo, re-graded, with a dark extension on the left so copy never sits on the bottles. `home-banner-mobile.jpg` (1080×1350) is for phones, and `home-banner.jpg` is a centred version. Put them in `public/hero/` and use `next/image` with `priority`. Keep the existing hero video as an optional layer on top for desktop only (poster = new image).
- **Layout:** copy is left-aligned in the left 45%: eyebrow "SN ATTARWALA · MUMBAI", H1 "Discover Your / *Signature Scent*", subtitle, 2 CTAs (Shop Collection = gold, Explore Collections = outline), and a trust row (100% Non-Alcoholic · 12+ hr longevity · Free shipping above ₹999). Mobile: image on top, copy below, CTAs full-width.
- **Motion:**
  1. Letterbox bars (120 px) retract with `scaleY 1→0, 1.3s, cubic-bezier(.7,0,.2,1)`, delay 0.25 s.
  2. Image Ken Burns `scale 1.16→1.03` over 9 s, plus subtle mouse parallax (≤10 px, desktop, `useMotionValue` + spring).
  3. Eyebrow letter-spacing `.05em→.42em`; H1 words rise out of masks (use the existing `SectionHeading` logic); "Signature Scent" uses the existing liquid-gold text class.
  4. **Light sweep:** a warm 200 px band crosses the bottles every 4.6 s (`mix-blend-mode: screen`, right half only).
  5. **Bakhoor smoke** above the jar (`<Smoke />`) and gold dust (`<ParticleField variant="dust" count={40} />`).
  6. **Shop-the-look hotspots:** pulsing dots on real products in the photo (Ameer Al Oudh Bakhoor jar, and others the owner confirms). Hover or tap opens a glass tooltip with name, category and "View →" linking to `/product/<slug>`. Position them in % so they survive resizing.
  7. Scroll cue and the existing "Ask Fragrance AI" chip with its breathing ring.

### 3.2 Header [0:14–0:21] (`navbar.tsx`, `offer-bar.tsx`)
Keep the existing frosted sticky header. Add: a **mega menu** on Collections (3 columns: Attar Series → Golden/Diamond/Luxury · Perfume Flacons → For Him/For Her/Unisex · Bakhoor; plus a "New Arrivals" image card). It fades down 200 ms, with a 150 ms open delay and 200 ms close delay, and is keyboard accessible. Blog is already in the links (label "BLOGS" → "Blog").

### 3.3 Search popup [0:21–0:31] (`search-modal.tsx`, already built)
Already built. It just needs deploying (see §1.1). Expected behaviour, already coded:
- Backdrop `bg-black/55 backdrop-blur-[6px]`. Panel `scale .94→1, y 18→0, blur 6→0, 350 ms`.
- Popular-search chips cascade 50 ms apart; New Arrivals card.
- Typing: `AnimatedHeight` eases the panel; suggestion rows (photo, name, ₹ price) stagger in.
- ↑/↓ moves the `layoutId="search-highlight"` pill with a spring, plus the "↵ Enter" badge.
- Close or select: lower rows fade first, then the panel dissolves (blur 8 px).
- Add one thing: on mobile the panel docks to the top, full width, and the keyboard opens immediately.

### 3.4 Home: Curated Editions, Categories, Families, Reviews, Boutiques, Footer [0:31–1:06]
These are mostly done in v1. Check against the video:
- **Series cards:** stagger rise, prices count up (`CountUp`), hover lift 12 px with an accent-coloured glow, icon spins once. The Attar ↔ Perfume toggle slides a pill and cross-fades to Perfume Flacons (30/50/100 ml, from ₹499). Use real data.
- **Categories:** clip-path curtain reveal; hover zoom 1.1, gold ring, label lifts; the Bakhoor card has a subtle `<Smoke />`.
- **Fragrance families:** spring pop-in; selecting a family filters (or links to `/shop?family=`).
- **Reviews:** stars fill one by one; "500+" counts up; auto-slide every 5 s, pausing on hover.
- **Boutiques:** lazy-load the map iframes, add a pulsing pin ring, stagger the addresses.
- **Footer:** columns cascade; the newsletter underline draws in, then a success message appears.

### 3.5 Collections page: every series gets its own motion [1:06–1:28] (`app/(shop)/collections/page.tsx`)
The tabs already use `layoutId="collections-active-tab"`. Add:
- **Sticky tabs:** after the page hero scrolls away, the tab row pins under the header (glass background). The active pill keeps sliding.
- **A themed header card per series.** Add a `theme` key to `SERIES_CONFIGS` and render a `<SeriesAmbient theme=… />` absolutely inside the card (`overflow-hidden`, `pointer-events-none`):

| Series | Ambient effect | Icon motion |
|---|---|---|
| **Golden** | `ParticleField variant="flakes"`: 16 tiny gold diamonds drifting down and rotating. A honey shimmer band sweeps across the card every 3.2 s. Faint warm radial glow, top-right. | Crown bobs ±4 px, with a 2.4 s glow pulse |
| **Diamond** | 6 four-point glints twinkle (`scale 0→1.4→0`, rotate 45°, staggered). A prism sweep (sky → lilac → pale gold at 16% alpha) crosses every 3.6 s. | Gem rotates `rotateY 360°` every 4 s |
| **Luxury** | `<Smoke />` drifting behind the right side, plus `ParticleField variant="embers"`: 18 amber sparks rising with a glow. Deep brown radial tint at the bottom. | Sparkle icon bobs |
| **Perfume Flacons** | `ParticleField variant="mist"`: 12 soft puffs "sprayed" leftwards from the icon every 2.2 s. | Icon "presses" (scale 0.88) in time with each puff |

- **Switching series:** keep `AnimatePresence mode="wait"`, with the old panel going `y 0→-12, opacity→0` and the new one `y 22→0`. The ambient effect starts after the card lands (delay 0.3 s).
- **Product grid:** a curtain-rise per card (`y 40→0` + `clip-path: inset(30% 0 0 0)→inset(0)`, 0.1 s stagger, using `StaggerGroup`).
- **Empty state** ("New fragrances are currently being blended…"): replace the plain dashed box with an animated **vial**: a drop falls (1.2 s loop) and the liquid fills to 78% (3.6 s loop), in the series colour (gold for Golden, sky for Diamond).
- **Product card hover** (shared `product-card.tsx`, mostly there already): lift 8 px, 1 px gold hairline, cursor spotlight (CSS vars `--sx/--sy`), slow zoom to 1.1, and "Add to cart" sliding up from the bottom of the image.

### 3.6 Shop [1:28–1:37] (`app/(shop)/shop/page.tsx`)
Checkbox ticks draw in (`stroke-dashoffset`). Each active filter pops in as a removable chip above the grid, with "Clear all". The sort menu unfolds from the top with options cascading. The grid uses framer `layout` so cards glide to new positions when filtering or sorting. Size chips invert when chosen.

### 3.7 Product page and cart [1:37–1:47] (`product-detail-view.tsx`, `cart-drawer.tsx`)
The gallery unmasks and thumbnails cascade; changing photos crossfades with a slight zoom. The Description / Notes / Shipping underline slides and resizes. **Add to cart:** the button presses, a round thumbnail flies in an arc to the bag icon (about 0.9 s), and the badge pops. The cart drawer springs in with a slight overshoot, the free-shipping progress bar fills, and the item rises in.

### 3.8 Blog list, NEW motion [1:47–1:57] (`app/(shop)/blog/page.tsx`, `blog-card.tsx`, `blog-banner.tsx`)
- Banner: Ken Burns on the admin banner image, eyebrow tracking opening, title words rising (italic gold second phrase). The texts in the video ("The Attarwala Journal / Attar Guides, Rituals & Heritage") are suggestions; the real ones come from blog settings in admin.
- **New category filter** built from the posts' real `category` values (Attar Guide, How To, Heritage, Buying Guide, Gifting, Top Picks, Seasonal Picks, Shopping Guide). A gold pill slides between them (`layoutId`). Filtering is client-side: non-matching cards scale to 0.88 and fade, and matches glide into place (`layout`). Keep `?page=` pagination working with the filter (`?category=`).
- Cards: replace the current `animate-in` classes with `StaggerGroup` and add `BlurUpImage` covers. Hover: lift 6 px, cover zoom 1.06, "Read More ›" arrow nudges 6 px (mostly there already).
- A gold reading-progress bar sits under the header (reuse `ScrollProgress`).

### 3.9 Blog article, NEW motion [1:57–2:06] (`components/blog/article-view.tsx`)
- Header: "← Back to Blog" fades, the category's letter-spacing opens, the title rises line by line, and the meta row fades up.
- Cover: `clip-path: inset(20% round 12px) → inset(0)` from the centre over 1.2 s, then a slow drift.
- Key-takeaways box fades up; **gold drop cap** on the first paragraph (CSS `::first-letter`, pop-in); blockquotes get a gold rule; `h2`s and list items reveal on scroll, with ✦ gold markers on bullets.
- **New:** a sticky **"On this page"** contents list (desktop ≥1280) built from the `##` headings in the markdown, with an active marker that springs to the heading in view (IntersectionObserver). Share buttons (`share-buttons.tsx`) float in a vertical rail on the left on desktop and pop in one by one; on mobile they sit in a bottom row.
- Reading progress bar at the top. Related posts cards stagger in at the end.

### 3.10 Wholesale / About / Contact / FAQ / Shipping [2:06–2:16]
- **Wholesale:** benefit cards flip up (`rotateX(-25°)→0`, 120 ms stagger). The volume tiers (50–100 / 100–500 / 500–2,000 / 2,000+) render as gold bars growing from the baseline. "How it works" steps pop in while a connecting line draws between them. A dark CTA band offers "Submit Wholesale Inquiry" and WhatsApp. The form fields focus with a gold underline, and submitting shows an animated tick.
- **About:** the boutique photo unmasks upward; the "Our Heritage" title rises; the four Ittar Promise cards rise; "12+" counts up.
- **Contact / FAQ / Shipping:** same pattern. Cards fade up, FAQ accordions animate height with a rotating chevron, and the store hours highlight today's day.
- **Page transitions:** keep `template.tsx`, and add a thin gold hairline that sweeps across on route change.

### 3.11 Responsive [2:16–2:26]
| Width | Rules |
|---|---|
| ≥1280 | As shown: mega menu, hover effects, parallax, sticky article contents |
| 768–1279 | Hamburger from 1024 down; series and product grids 2–3 columns; collections tabs scroll horizontally (`overflow-x:auto`, snap) |
| <768 (design at 390) | Mobile banner image; left **drawer menu** with staggered links and Collections as an accordion; product and blog grids become 1 column or swipe carousels (`scroll-snap`); **bottom tab bar** (Home · Shop · ✦ AI · Wishlist · Cart, safe-area aware; it exists as `mobile-bottom-nav.tsx`, so fix its "Collections" link, which currently points to `/shop`); search panel docks to the top; particle counts halved; no parallax |

Tap targets ≥44 px; no horizontal overflow at 360 px; `@media (hover:hover)` guards on every hover effect.

## 4. Acceptance checklist
- [ ] Search opens on the live site (desktop and mobile) and keyboard navigation works.
- [ ] `/blog` and `/blog/[slug]` load in production; Blog is in the nav (and add it to the footer).
- [ ] Each of the 4 series has its own ambient effect and the vial empty state; tabs are sticky.
- [ ] The new banner is live, with hotspots linking to real products, and there is no CLS from the hero.
- [ ] Lighthouse mobile: Performance ≥85, Accessibility ≥95, CLS <0.05.
- [ ] Reduced motion turns all of the above into simple fades or nothing.
- [ ] `npm run typecheck && npm run lint` pass.
- [ ] `ANIMATION_UPGRADE.md` has a v2 section listing the files changed.
