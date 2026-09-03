# WEB DESIGNER — thirteen websites, one scroll

An interactive showcase. Not a portfolio grid, not a gallery of screenshots:
one continuous page that travels through **thirteen complete, working
websites**, each with its own typography, palette, layout logic, spacing and
motion language. You scroll out of one design system and into another.

**Open `index.html`.** It is fully self-contained — inline CSS and JS, seven
photographs, zero frameworks, zero build step at runtime.

---

## The journey

| # | Experience | Design language |
|---|---|---|
| 01 | **Portfolio** | Bone paper, Fraunces display, hairlines, cursor-tracking work index |
| 02 | **Business** | Navy field, Sora, structural grid, counters, testimonial slider, enquiry form |
| 03 | **SaaS** | Product-dark, violet/cyan, live dashboard, bento, pricing toggle, code block |
| 04 | **Glassmorphism** | Drifting light field, frosted surfaces, specular edges, pointer parallax |
| 05 | **Premium** | Off-white, ultra-light classic serif, immense whitespace, Ken Burns plate |
| 06 | **Luxury** | Noir and antique gold, letterspaced serif, cinematic full-bleed |
| 07 | **Editorial** | Newsprint, Didone headlines, asymmetric art direction, multi-column measure |
| 08 | **Tech** | Instrument black, phosphor mono, terminal typing, tabs, live telemetry |
| 09 | **3D** | Hand-written WebGL: shaded icosphere, wireframe shell, orbit ring, 700-point depth field |
| 10 | **Editorial Minimal** | White, air, one hairline. The absence is the design |
| 11 | **Glass + Gradient** | Breathing mesh gradient, frosted floating UI, tilt-on-pointer |
| 12 | **Creative** | Acid accent, oversized variable type, scattered work, pointer playground |
| 13 | **Story-Driven** | A canvas film scrubbed by scroll: dawn, a traveller, nightfall, credits |

## The transitions

Twelve bespoke gates sit between the experiences. None of them is a fade or a
slide — each one morphs the outgoing design system into the incoming one:

1. Portfolio type **stretches and collapses into a corporate rule**
2. The business layout **shatters into tiles that assemble a product window**
3. SaaS panels **turn translucent, round off and drift apart** as a light field blooms
4. One glass sheet **expands to full-bleed**, its frost clearing into a premium plate
5. Colour **drains out**, letterbox bars close, gold tracking expands
6. The luxury frame **cuts into shutters** that slide apart to reveal newsprint
7. Editorial letters **break off the baseline** and re-seat as terminal cells
8. The tech grid **lifts into perspective** and flies past the camera
9. Depth **collapses onto one plane**, colour drains, a single rule draws
10. A point **blooms into a saturated field**, a glass sheet sweeps across
11. The gradient **smears into bands**, type slams in at an angle
12. Everything **scatters off-frame**, an iris closes to black, timecode in

Each gate is a sticky 100vh stage driven by a single `--p` custom property
(0 → 1). The stage variables are declared in CSS as `clamp()` windows, so the
whole choreography is declarative and GPU-friendly.

## How it works

```
index.html          ← the deliverable, self-contained
assets/img/         ← 7 optimised JPEGs (~816 KB total)
src/
  html/             ← 9 markup fragments, concatenated in order
  styles/           ← 11 stylesheets (base, frame, 7 experience files, lqip, gates)
  scripts/          ← 4 modules: core, per-section modules, WebGL, story film
build.sh            ← concatenates src/ → index.html (python3 + bash, no deps)
```

Rebuild after editing anything in `src/`:

```bash
./build.sh
```

### Engineering notes

- **One rAF loop.** A passive scroll listener sets a flag; a single
  `requestAnimationFrame` pass writes `--p` only to scenes near the viewport.
  Nothing else touches layout on scroll.
- **Lazy heavy work.** The WebGL context is created on first intersection and
  its render loop stops when the section leaves the screen. Same for the story
  canvas. No 3D or film frames are drawn while you are reading a portfolio.
- **Sticky-safe overflow.** `body` and `.exp` use `overflow: clip`, never
  `hidden`, so `position: sticky` keeps working inside every experience.
- **Isolated modules.** The build emits one `<script>` per module, so a failure
  in one file can never abort the other three.
- **Graceful degradation.** No WebGL → gradient fallback. No
  `IntersectionObserver` → immediate reveals. No `matchMedia` → defaults.
  `prefers-reduced-motion` short-circuits animation, idle spin and typing.
- **Mobile.** Touch scrolling is native; pointer parallax and the cursor work
  preview are skipped on coarse pointers; the rail becomes a bottom pill strip;
  gate and story heights shrink; canvas DPR is capped.

## Verification

```bash
node qa/smoke.js              # 45 checks: executes the page in jsdom
node qa/verify-transitions.js # validates the transition windows from shipped CSS
```

`smoke.js` boots `index.html` in jsdom and exercises the real code paths —
accordion, pricing cycle, module tabs, enquiry form, accent switcher,
testimonial slider, the scroll engine and the HUD — asserting zero runtime
errors. `verify-transitions.js` parses the built file and confirms all 12 gates
complete their hand-over at exactly `p = 1.000` and the 8 story beats are
chronological.

Typography is served by Google Fonts; every family carries a full system
fallback stack so the layout holds if the request is blocked.
