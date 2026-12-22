# Project page research (22 Dec 2026)

Picked from portfolios.here. These were read with the built-in browser at 1024×768, measuring the live pages for structure, navigation, media, facts and video handling.
There are 20 real project pages from 13 designers. Not counted: kevbry.in (behind a login), dineshrevunuru.com (private), chang-mou.com (refused to load), ningzh /work/ux (an index page) and z1han the-study (rendered blank).

## 1st priority: claire.io/work/chronicle

- **Shell:** it's a card that slides over the home page and has its own URL. The card has 32px rounded left corners and a shadow of `0 8px 40px rgba(0,0,0,.12)`. The page background is #f4f3f2.
- **Left column (~250px, fixed):** an app icon (30px), the project name (18/400), a one-line summary (18/400, grey), a list of section links (Intro · Agent design · Tasteful defaults · Designing with code · Impact; 16px), and the live site link pinned at the bottom.
- **Right column:** about 636px wide, scrolls on its own. Each section is media first, in a tinted panel (#2a222c at 6%, 12px radius, `object-fit: contain`). Under it is a bold one-line lead (16px bold), then 2–3 short paragraphs (16/300, about 580px wide, ~40px between blocks). Sections are about 40px apart.
- **Media:** mostly videos, all with `preload="metadata"` and no poster. Only the one in view plays.
- **End of page:** facts as pills: Role, Year, Project type ×3, Tools ×5 (14px, 8px radius, tinted background, 4×10px padding).
- **Tone:** first person, plain words, and every section heading is an outcome ("Doubling WAUs overnight by designing with code").

## The others (one line each)

| Site · page | What it does |
|---|---|
| minwookshin.com · atlas | Fixed list of chapter names on the left (tiny type); small title and date; one sentence per media; phone videos centred on grey panels; 6 screens long |
| minwookshin.com · bmw | One-screen stub: title, one image, two lines |
| z1han.com · mantra | Dark, a single narrow column: back link, title + one line, one big rounded media panel, one paragraph. Very short |
| jedashford.com · estate-agent-app | Dark. Huge two-line headline; the left half is sticky and holds a numbered step list (01 / Search …) while the right half scrolls the steps; phone screens |
| samet.works · zero | Small "Role at Company" title, intro paragraphs, then 6 videos at 87% width stacked; fixed side menu |
| samet.works · mues-ai | Same shell, 10 images; headings Challenge → Vision → Role → Solution → Principles |
| meetluc.com · yousign | Pale blue. The headline is the outcome sentence ("…ID check that 1 in 4 people failed"), with client logo, challenge line, a "What I did" row of 4 icons, and "With" chips; sticky labels on the left (Overview / Results) |
| meetluc.com · ignition | Same system: an outcome headline ("A sign-up 70% … finish"), a sticky section label, mosaic images |
| meetluc.com · patois | Same system, with a video next to the headline; an essay-like middle |
| ningzh.design · sublime-captions | Mono labels (TL;DR, PROBLEM, SOLUTION, RESULT) beside the hero video; sticky numbered contents on the right (01 CONTEXT, 02 CASE 1…); 8 videos at 60% width; 25 screens long |
| hahaijia.com · nuzzle | Editorial: 72px serif title + subtitle, meta at the top right, full-width hero, then THE CHALLENGE / APPROACH / OUTCOME, and 3-up image strips |
| hahaijia.com · finra | Same system: THE CLIENT / BRIEF / WHAT WE SHIPPED / MY PART |
| kaplin.design · orchestra | A 41px sentence headline, intro, a facts row (Role · Team · Timeline), wide hero; sections Product map / Core flows / Design system / AI / Delivery; images bleed past the right edge; a next project at the end |
| kaplin.design · sergio-perez | Same system, 14 videos; full-bleed video bands |
| mjongbloet.com · carv | Dark. Back link, 48px outcome headline, intro, 4-column facts (Company · Role · Team · Date), sticky CONTENTS list on the left, wide product shots |
| mjongbloet.com · trellis | Same: the headline is a number ("Finding $3.5MM in three months…"), few images, a text-led argument |
| deeepatel.com · inbetween | Near-black. Small title + one line; hero video in a dark rounded panel; facts row (Duration · Stack · Role · Try it out); a tick-mark scroll scrubber pinned at the left; "tl;dr" first, then feature notes with short headings |
| deeepatel.com · securis | Same system (Role · Platform · Industry · Duration) |
| bogdan.vision · brighty | A full-bleed hero video with a 60px title laid over the bottom; a facts bar (Role · What I've done · Audience); a mosaic (full, then 1/3 + 1/3, full, 2/3, halves) |
| suryajayanata.web.id · luma | Split header (title left, summary right), mono kicker labels, then a "presentation" of full-width slides ("click any slide to zoom") |

## Patterns worth taking

1. **Its own page with a real URL.** Every one of the 20 is a page, not a modal.
2. **The headline states the outcome** (Luc, Matt, Kaplin, Claire's section heads). It's not just the project name.
3. **Facts appear once, early or at the end** (Role · Team · Timeline · Tools). Usually it's a row of 3–4 columns or pills.
4. **There's always a way around the page:** a fixed chapter list (Claire, Minwook, Matt), a numbered index (Ning), a tick scrubber (Deep), or sticky steps (Jed).
5. **Videos play inline:** muted, looping, `preload` set to metadata or none, playing only in view. No controls.
6. **The page closes with a next project or a contact line** (Kaplin, Matt, Luc, Ning).
