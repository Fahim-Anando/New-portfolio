# Design System Inspired by Loupelle

> Note: Tokens, typography, and radii in this document were audited from the computed styles of a live curation platform in the browser (December 2026). Loupelle is an invented name used for this system. It is a place where people share recommendations: collections of objects, places, films and food, each picked by a named person. Its design language is built to make the pictures look like a well-hung exhibition and to make the interface almost disappear.

---

## 1. Visual Theme & Atmosphere

Loupelle looks like a gallery wall on warm paper. The canvas is a slightly yellowed off-white (`#F4F3F0`). Photographs float across it in loose, uneven scatter, at different sizes, with no frames, no shadows and no rounded cards. A single sans serif, set at weight 400 with a hair of negative tracking, does every job from the 57px headline to the 16px caption. It never goes bold, so the voice stays quiet and curatorial, closer to a museum wall label than to a startup. Small-caps-style monospace labels (`CURRENTLY IN BETA`, `PROJECT 04 · SPORT`) act as the system's index cards. The one loud colour is a pale acid lime (`#E3F794`). It appears in the primary button and, a few times per page, as a full-bleed flood behind giant geometric display words ("Curate", "your", "taste") that are set at 250px and split letter by letter.

**Key Characteristics**
- One surface: warm paper `#F4F3F0`. White `#FFFFFF` appears only as floating panels (the dock, modals, label cards). There is no dark section.
- One text family at one weight (400) for the headline, body and UI. Hierarchy comes from size alone.
- DM Mono, uppercase, 12.35px, +0.03em tracking, for every label, button and meta line.
- Geometric display face (CM Geom; Urbanist is the stand-in) used only at poster scale, letter-split, on lime.
- Lime `#E3F794` is the brand. It is used for the primary CTA, the cursor dot and the full-bleed "taste" sections, and nowhere else.
- Square geometry: 0px corners everywhere. Images get a barely-there 2px. Circles (100%) appear only for the cursor dot and the button end caps.
- **Stadium button:** a square block with two half-ellipse caps added as pseudo-elements. It gives the button soft ends that are flatter than a pill, and the label rolls up character by character on hover.
- **The dock:** a floating white bar pinned bottom-centre with the wordmark, a mono text link and the lime CTA. It replaces a top nav.
- No box-shadows anywhere. Depth comes from layering, a stone scrim and clip-path reveals, never from blur or glow.

---

## 2. Color Palette & Roles

### Surface Primary
**Paper `#F4F3F0`**: warm, faintly yellow off-white. It reads like uncoated stock. Everything sits on it: the image scatter, headlines, galleries and the waitlist. It is never pure white. The warmth is what makes the photographs look printed.

### Supporting Surfaces

| Token | Value | Role |
|-------|-------|------|
| `surface-paper` | `#F4F3F0` | Page canvas, input fields inside white panels |
| `surface-panel` | `#FFFFFF` | Dock bar, modal content, floating label cards, icon buttons |
| `surface-stone` | `#CFCDC7` | Modal scrim (fades in at 100% opacity behind panels) and image placeholders |
| `surface-lime` | `#E3F794` | Full-bleed brand sections ("Curate your taste") |

### Ink & Text

| Token | Value | Role |
|-------|-------|------|
| `ink` | `#1A1915` | All primary text, black button fill, icons |
| `ink-muted` | `#82868E` | Secondary lines, collection descriptions, years |
| `ink-on-image` | `#FFFFFF` | Text set over photographs (curator names, section heads over imagery) |

Text is either ink or muted gray, never a mid-tone opacity ramp. The gray `#82868E` is slightly cool against the warm paper, which keeps captions clearly secondary.

### Borders

| Token | Value | Role |
|-------|-------|------|
| `hairline` | `rgba(26, 25, 21, 0.12)` | Rare dividers (footer rule, list separators) |
| `field-border` | `1px solid transparent` → `#1A1915` | Inputs show no border until focus |

The system almost never draws a line. Space and panels separate things.

### Brand Pops

| Token | Value | Role |
|-------|-------|------|
| `lime` | `#E3F794` | Primary CTA, cursor dot, full-bleed brand sections |
| `lime-ink` | `#1A1915` | Text and icons on lime (always ink, never white) |
| `error` | `#D80000` | Form error text only ("Hmm, no account found"), in mono |

There is no secondary accent. On hover, buttons swap lime for ink (`#1A1915`) with white text, so the system's two colours trade places.

---

## 3. Typography Rules

### Font Family

| Role | Loupelle uses | Web-safe equivalent (this system) |
|------|---------------|-----------------------------------|
| Headlines, body, UI | Beausite (400; a 700 is loaded but never shown) | **Inter Tight** 400 |
| Display (poster words) | CM Geom 400 | **Urbanist** 400 |
| Labels, buttons, meta | DM Mono 400 | **DM Mono** 400 |

### Hierarchy

The root size is 19px at the 1512px design width and scales with the viewport (`max(19px, min(19/1512·100vw, 19/982·100svh))`). The values below are at 1440×900.

| Role | Font | Size | Weight | Line height | Letter spacing | Notes |
|------|------|------|--------|-------------|----------------|-------|
| Display / poster | Urbanist (CM Geom) | 250px | 400 | 1.0 | -0.38px | Letter-split; each letter offset ±50% vertically, settles on scroll |
| H1 / statement | Inter Tight (Beausite) | 57px | 400 | 65.55px (1.15) | -0.38px | "Real recommendations by real people", set in two lines |
| H2 / section | Inter Tight | 40px | 400 | 1.1 | -0.02em | Section heads, gallery titles |
| H3 / dialog title | Inter Tight | 36.66px | 400 | 40.33px | -0.38px | "Sign in to your account" |
| H4 / card title | Inter Tight | 22.8px (1.2rem) | 400 | 23.94px | -0.38px | Curator names, product titles |
| Body | Inter Tight | 19px | 400 | 21.85px (1.15) | -0.38px | Descriptions, links in footer |
| Small | Inter Tight | 16.15px (.85rem) | 400 | 19.38px | -0.38px | Credits, legal copy |
| Mono label | DM Mono | 12.35px (.65rem) | 400 | 13.59px (1.1) | +0.37px (.03em) | UPPERCASE: buttons, eyebrows, meta, errors |

### Principles
- **One weight.** Everything is 400. The bold cut exists in the font files but never ships on screen. Emphasis comes from size and from switching to mono.
- **Tight, not condensed.** Body text carries -0.02em (−0.38px at 19px) everywhere. The tracking is subtle but it is what makes the sans feel editorial.
- **Short line heights.** The body sits at 1.15. Paragraphs are short, so it reads as dense and confident rather than airy.
- **Mono is the interface voice.** Anything you can click or anything that describes metadata is DM Mono uppercase at 12.35px. Prose is never in mono.
- **Display type is architecture, not copy.** The geometric face appears only at 250px+, only on lime, one word per screen, letter by letter.
- **Muted gray for the second line.** A title in ink is followed by its description in `#82868E` at the same size, never smaller.

---

## 4. Component Stylings

### Buttons

**Stadium Button: Lime (primary)**
- **Construction:** `.btn-inner` block plus `::before` and `::after` half-ellipses (`width: .7rem` / 13.3px, `height: 100%`, `border-radius: 100%`), each pushed out by 50% so only the outer half shows
- **Background:** `#E3F794`
- **Text:** `#1A1915`, DM Mono 12.35px / 400, uppercase, +0.37px
- **Height:** `50px` (`--button-height: 2.65rem`)
- **Padding:** `0 19px` inner, plus `0 6.65px` outer so the caps are not clipped
- **Border / radius / shadow:** none / 0 / none. The rounding comes only from the caps.
- **Hover:** background and caps swap to `#1A1915`, text to `#FFFFFF` (`.4s cubic-bezier(.55,0,.1,1)`). At the same time each character rolls up and back (`translateY(-50%)` and back over .4s, staggered 12ms per letter, using a duplicate glyph cast by `text-shadow: 0 1.4em currentColor`).

**Stadium Button: Black**
- Same construction. Background `#1A1915`, text `#FFFFFF`. Hover swaps to lime with ink text. Used for "Continue" inside white modals.

**Stadium Button: White**
- Same construction. Background `#FFFFFF`, text `#1A1915`. Hover swaps to ink. Used for icon buttons on paper (scroll arrow, close).

**Icon Button**
- Same stadium, but square: `width: calc(50px - .35rem)`, no padding, a 16px chevron or cross centred.

**Text Link (ghost)**
- DM Mono 12.35px uppercase, ink, `padding: 9.5px 0`, no underline. Sits beside the primary CTA in the dock ("LOGIN").

### Cards & Containers

**Floating Label Card**
- **Background:** `#FFFFFF`
- **Padding:** `11.4px` (.6rem)
- **Radius / shadow:** 0 / none
- **Content:** a mono line ("COLLECTION BY") over a 19px name
- Used to tag a photograph and follows the cursor. Fades in and out with `opacity .2s` plus a small transform.

**Image Tile (the scatter)**
- **Radius:** `2px`
- **Size:** about 335px wide at 1440, in mixed ratios (1:1, 4:5, landscape), placed in loose scatter with uneven gaps
- **Treatment:** no border, no shadow, no caption on the tile. Background `#CFCDC7` while loading.

**Modal Panel (Sign in / Credits)**
- **Scrim:** full-screen `#CFCDC7` at 100% opacity
- **Panel:** `#FFFFFF`, 495px wide (sign-in) or 699px (credits), padding `66.5px 33.25px 19px`
- **Entrance:** `clip-path` wipe, `.6s cubic-bezier(.215,.61,.355,1)`
- **Close:** a lime icon stadium pinned top-right of the panel

**Section Container**
- Full-bleed. The grid has 12 columns with `.75rem` (14.25px) margin and gutter on desktop, and 6 columns with `.6rem` on mobile. Sections are usually a full viewport tall and pinned while their content scrolls through.

### Inputs & Forms

**Text Input**
- **Background:** `#F4F3F0` (paper, inside a white panel)
- **Text:** DM Mono 12.35px uppercase, ink
- **Height:** `62px`
- **Padding:** `0 19px`
- **Border:** `1px solid transparent` → `1px solid #1A1915` on focus (`.4s cubic-bezier(.215,.61,.355,1)`)
- **Radius:** 0
- **Error:** a mono line in `#D80000` under the field, uppercase, conversational ("HMM, NO ACCOUNT FOUND")

### Navigation

**The Dock (replaces a top nav)**
- **Position:** fixed, bottom-centre, `--header-height: calc(50px + .6rem)` = 61.4px
- **Background:** `#FFFFFF`
- **Padding:** `5.7px 14.25px`
- **Content:** wordmark left ("Loupelle", 24px), then the text link `LOGIN` and a lime stadium `SIGN UP`
- **Corners / shadow:** none

**Corner labels**
- Mono labels pinned to the bottom corners of the viewport: `CURRENTLY IN BETA` bottom-left, `SCROLL` plus a white icon stadium bottom-right.

### Pills, Badges, Tags

There are no rounded pills. Tags are mono text, sometimes in a stadium:
- **Eyebrow:** DM Mono uppercase, ink, no background (`SELECTED WORK`)
- **Meta pair:** two mono lines, ink then muted (`PROJECT 04` / `2026`)
- **Lime tag:** a stadium in lime for a single status ("NEW"). Use it sparingly.

### Cursor
- **Dot:** a lime circle (`border-radius: 100%`) that follows the pointer over galleries and grows into a "next" arrow over sliders.

---

## 5. Layout Principles

### Spacing System
Base unit is the root size (19px at the design width). The steps are rem fractions:

| Token | rem | px @19 | Use |
|-------|-----|--------|-----|
| `space-1` | .3 | 5.7 | Dock vertical padding |
| `space-2` | .6 | 11.4 | Grid margin (mobile), card padding |
| `space-3` | .75 | 14.25 | Grid margin and gutter (desktop) |
| `space-4` | 1 | 19 | Button and input horizontal padding |
| `space-5` | 1.5 | 28.5 | Gaps between label and title |
| `space-6` | 2 | 38 | Modal side padding |
| `space-7` | 3.5 | 66.5 | Modal top padding, block spacing |
| `space-8` | 5 | 95 | Between paragraphs of large type |
| `space-9` | 8 | 152 | Between sections when not pinned |

### Grid & Container
- 12 columns, 14.25px margin and gutter, full width. There is no max-width container: the layout always spans the viewport.
- Text blocks are capped by column span, not by pixel width. Statements take about 6 of 12 columns.
- The image scatter ignores the grid on purpose. It is placed absolutely at percentage coordinates.

### Section Patterns
- **Scatter hero:** about 20 photos at mixed sizes drifting over paper, statement centred, dock at the bottom.
- **Pinned zoom:** one image grows from a tile to full-bleed as you scroll.
- **Curator slider:** full-bleed portrait with a masked cutout, name in white, three-line specialty list.
- **Lime poster:** a full-bleed lime flood with one geometric word at 250px, letters offset and settling on scroll.
- **Collection grid:** product tiles with a 22.8px title and a mono brand tag.
- **Waitlist:** a statement plus a mono input inside a white panel.

### Border Radius Scale

| Value | Use |
|-------|-----|
| `0` | Everything: buttons, panels, inputs, cards, sections |
| `2px` | Photographs only |
| `100%` | Cursor dot, the two stadium caps on every button |

### Whitespace Philosophy
Space comes from the scatter, not from padding. Photographs are allowed to drift into the margins and overlap section edges. Text blocks sit tight to the grid margin (14px) and leave the middle of the screen empty. The page feels like a pinboard where things were placed by hand, which is why nothing is centred in a card.

---

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| **0 · Paper** | flat `#F4F3F0`, no shadow | Canvas |
| **1 · Print** | image with `2px` radius, no shadow | Photographs in the scatter |
| **2 · Panel** | flat `#FFFFFF` on paper, no shadow | Dock, label cards, icon buttons |
| **3 · Flood** | full-bleed `#E3F794` | Brand poster sections |
| **4 · Scrim** | full-screen `#CFCDC7`, opacity .4s | Behind modals |
| **5 · Modal** | white panel revealed by `clip-path` .6s | Sign-in, credits |

**Shadow philosophy:** none. The audit found zero `box-shadow` and zero `backdrop-filter` on the whole page. Elevation is a colour change (paper → white → stone scrim) and an entrance (clip-path wipe, slide, scale). If something needs to feel on top, give it a white panel and animate it in. Do not lift it with a shadow.

---

## 7. Do's and Don'ts

### Do
- **Keep every corner square.** The only soft edge in the system is the stadium cap on buttons, and it is built, not rounded.
- **Set all copy at weight 400.** Hierarchy is size: 57 / 40 / 22.8 / 19 / 16.15.
- **Use mono for anything clickable or anything that describes metadata.** Uppercase, 12.35px, +0.03em.
- **Let photographs carry the colour.** The interface is ink, paper and one lime. The pictures do the rest.
- **Flood a whole section with lime when you use it big.** Lime is either a button or a full-bleed field, never a tinted card.
- **Put the CTA in the bottom dock.** Wordmark, one text link, one lime stadium, centred at the bottom of the viewport.
- **Animate on entrance.** Clip-path wipes, letter rolls, scroll-scrubbed scale. Motion is how the system says "this is on top".
- **Pair a title with a muted line at the same size.** Ink first, `#82868E` second.

### Don't
- **Don't add box-shadows or blur.** Zero exist in the system.
- **Don't round cards or inputs.** Not even 4px.
- **Don't use bold.** Not even for prices or stats.
- **Don't put white text on lime.** Lime always carries ink.
- **Don't use the display face for sentences.** It is one word at poster scale, letter-split, on lime.
- **Don't draw borders to separate content.** Use a white panel or space.
- **Don't introduce a second accent.** Red is for error text only.
- **Don't use a sticky top navigation bar.** The dock lives at the bottom.

---

## 8. Responsive Behavior

| Name | Width | Key Changes |
|------|-------|-------------|
| **Mobile** | 320–1023px | 6-column grid, 11.4px margin and gutter, root 17px, statement about 35px, scatter thins to about 10 images, curator portraits switch to portrait crops |
| **Desktop** | 1024px+ | 12-column grid, 14.25px margin and gutter, root `max(19px, 19/1512·100vw)` so the whole layout scales with the window |
| **Large** | 1512px+ | Root keeps scaling. Type and buttons grow with the viewport rather than capping. |

### Touch Targets
- Buttons are 50px tall on desktop and about 45px on mobile (2.65rem at 17px). Icon stadiums are square at the same height.
- Inputs are 62px tall.
- The dock stays full-height on mobile and drops the extra footer links.

### Typography Scaling

| Role | Mobile | Desktop @1440 |
|------|--------|---------------|
| Display | 35vw-ish (min 120px) | 250px (scales with vw/svh) |
| H1 | 35px | 57px |
| H2 | 1.17rem ≈ 20px | 40px |
| Body | 17px | 19px |
| Mono | 11.05px | 12.35px |

---

## 9. Agent Prompt Guide

### Quick Color Reference
- Paper (canvas): `#F4F3F0`
- Panel (dock, modal, card): `#FFFFFF`
- Stone (scrim, placeholder): `#CFCDC7`
- Ink (text, black button): `#1A1915`
- Muted (second lines): `#82868E`
- Lime (brand, CTA, poster flood): `#E3F794`
- Error (form text only): `#D80000`
- On lime: always `#1A1915`
- Over photographs: `#FFFFFF`

### Iteration Guide
1. **Paper is the page.** Use `#F4F3F0` as the only page background. White exists only as floating panels. No dark sections.
2. **One sans at 400 for everything.** Inter Tight (stand-in for Beausite). H1 57px / 1.15, H2 40px / 1.1, card title 22.8px, body 19px, small 16.15px, all with −0.02em tracking. Never bold.
3. **DM Mono is the UI voice.** 12.35px, uppercase, +0.03em, line-height 1.1. Use it for buttons, eyebrows, meta, input text and error lines.
4. **Build the stadium button, don't round it.** A 50px-tall square block with 19px side padding, plus two `::before`/`::after` half-ellipses (13.3px wide, `border-radius: 100%`) pushed 50% outside each end. On hover, swap lime ↔ ink and roll each character up and back with a 12ms stagger.
5. **Lime has exactly two jobs.** The primary stadium (`SIGN UP`, `JOIN`) and full-bleed poster sections with one 250px geometric word. Ink text on lime, always.
6. **Zero radius, zero shadow.** Panels, inputs and cards are square and flat. Only photographs get 2px. Only the cursor dot and button caps are round.
7. **Navigation is a bottom dock.** A white bar, fixed bottom-centre, holding the wordmark, a mono text link and the lime stadium. Mono corner labels (`CURRENTLY IN BETA`, `SCROLL`) pin to the viewport's bottom corners.
8. **Photographs float in a loose scatter.** Mixed sizes and ratios, absolute positions, overlapping edges, 2px corners, no captions on the tile. A white label card (`COLLECTION BY` / name) follows the cursor.
9. **Modals wipe in over a stone scrim.** Full-screen `#CFCDC7`, then a white panel revealed by `clip-path` over .6s. Inputs inside are paper-coloured, 62px tall and mono, with a border only on focus.
10. **Motion explains depth.** Use `cubic-bezier(.55,0,.1,1)` for button colour swaps, `cubic-bezier(.215,.61,.355,1)` for wipes and `cubic-bezier(.19,1,.22,1)` for scroll-scrubbed reveals. If something is in front, it got there by moving, not by casting a shadow.
