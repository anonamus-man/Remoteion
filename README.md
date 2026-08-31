# Remoteion — DecodingYT-style motion graphics

A Remotion project that recreates the motion-graphics language used in the two
reference videos (both from the **DecodingYT** channel):

- *How to Choose a YouTube Niche That Actually Grows*
- *How to Write PERFECT Title, Description, Tags for More Views*

## Style analysis (what those videos actually do)

| Element | What they do | Where it lives here |
|---|---|---|
| **Canvas** | Near-black (#0E0F13), never pure black. Faint drifting grid + vignette so flat shapes read as depth. | `components/primitives.tsx → Backdrop` |
| **Palette** | Monochrome dark base, ONE hot accent (YouTube red) + green/red only for verdicts. Nothing else. | `theme.ts → COLORS` |
| **Type** | One geometric sans (Poppins), 3 weights. Huge headline, dim 60%-white support text. Tight letter-spacing. | `theme.ts → FONT` |
| **Entrance** | Everything enters with the *same* spring: fade + 40–60px rise + 0.94→1 scale, slight overshoot. Consistency is what makes it feel professional. | `Rise`, `POP` spring |
| **Kinetic text** | Headlines animate **word by word** (2–3 frame stagger), key word in accent colour. Timed to voiceover. | `WordReveal` |
| **Emphasis** | Swipe-in highlighter bar behind a phrase, not colour changes. | `Highlight` |
| **Cards** | Rounded 28px panels, 1px white-10% border, deep soft shadow. Used for every mockup and list row. | `Card` |
| **Lists** | Items slide in from the left, staggered ~12 frames, with a stroke-dash animated checkmark. | `SceneChecklist` |
| **Numbers** | Cubic-eased counters, tabular figures, then a particle burst on landing. | `Counter`, `Burst` |
| **UI mockups** | Fake YouTube UI re-drawn in the brand's own style (never a raw screenshot), driven by a fake cursor + typewriter text. | `SceneSearchMock`, `Cursor` |
| **Comparison** | Side-by-side "NOT THIS / DO THIS" cards, the good one glowing green. Their most-used explainer device. | `SceneCompare` |
| **Chapters** | Giant outlined number + rule + title, as a hard reset between sections. | `SceneChapter` |
| **Transitions** | Fast skewed accent wipe (~0.4s) only on chapter boundaries; cuts everywhere else. | `Wipe` |
| **Pacing** | 3–5s per idea. Nothing is ever static for more than ~1s — there's always a slow drift or a pending stagger. | scene durations in `Reel.tsx` |

## Run it

```bash
npm install
npm run dev          # Remotion Studio on :3000 — scrub, edit props live
```

## Render

Rendering needs headless Chrome, which downloads on first run:

```bash
npx remotion render Reel out/reel.mp4
npx remotion render Compare out/compare.mp4          # single scene
npx remotion still Hook out/hook.png --frame=60      # thumbnail-ish still
```

## Compositions

`Reel` (full 39s demo), plus each scene standalone so you can render just the
piece you need: `Hook`, `Chapter`, `Checklist`, `NicheDown`, `Compare`, `Stat`,
`SearchMock`, `Outro`, and `Short-Hook` (1080×1920 for Shorts).

Every scene is prop-driven — change the text in the Studio's right-hand props
panel, or in `Root.tsx` `defaultProps`, and nothing about the animation breaks.

## Making your own video

1. Write/record the voiceover first.
2. Split the script into beats of one idea each.
3. Pick a scene component per beat and set its props.
4. Add them to `Reel.tsx` as `Series.Sequence` entries, tuning `durationInFrames`
   so each reveal lands on the word being spoken.
5. Add `<Audio src={staticFile('vo.mp3')} />` at the top of `Reel` and adjust.

---

## Video: "3 Ways to Use Claude Code to Earn Money"

Composition **`ClaudeMoney`** — 1920×1080, 30fps, ~54s, 14 scenes.
Beat-by-beat script and VO timings: [`SCRIPT-claude-money.md`](./SCRIPT-claude-money.md).

New style devices added for it (`src/components/extras.tsx`):

- `CodeWindow` — terminal mockup with per-line typewriter + coloured success lines
- `WayGrid` — three numbered cards, with a dim/focus state for callbacks
- `MoneyBars` — springing bar chart with counting value labels
- `Flow` — horizontal pipeline with drawing-in connector arrows
- `PriceStamp` — overshoot "stamp" badge for earnings figures

```bash
npx remotion render ClaudeMoney out/claude-money.mp4
```
