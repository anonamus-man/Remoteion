# Script — "3 Ways to Use Claude Code to Earn Money"

Composition: `ClaudeMoney` · 1920×1080 · 30fps · **1630 frames ≈ 54 seconds**

Record the VO against these beats. Frame numbers are absolute in the timeline,
so you can scrub straight to them in the Studio.

| # | Frames | Sec | Scene | Voiceover |
|---|---|---|---|---|
| 1 | 0–135 | 0:00 | Hook | "Everyone's playing with Claude Code. Here are three ways to actually get paid for it." |
| 2 | 135–255 | 0:04 | Problem | "Learning it is free. Building with it is fun. But selling the output — that's the part almost nobody does." |
| 3 | 255–365 | 0:08 | Overview | "Three plays: client MVPs, automation retainers, and a productised tool. Let's break each one down." |
| 4 | 365–440 | 0:12 | Chapter 01 | "Way one — shipping client MVPs." |
| 5 | 440–605 | 0:14 | Code window | "You're not selling code. You're selling speed. What an agency quotes at three weeks, you deliver in three days." |
| 6 | 605–735 | 0:20 | Money bars | "Cheaper than an agency, faster than a freelancer. That gap in the middle is your margin." |
| 7 | 735–810 | 0:24 | Chapter 02 | "Way two — selling automation." |
| 8 | 810–975 | 0:27 | Flow | "Every business has one boring, expensive, manual task. Find it, script it with Claude, and charge monthly." |
| 9 | 975–1095 | 0:32 | $2,500 counter | "Five clients at five hundred a month is twenty-five hundred recurring — built once." |
| 10 | 1095–1170 | 0:36 | Chapter 03 | "Way three — productise a tool." |
| 11 | 1170–1330 | 0:39 | Broad vs niche | "Don't build an AI project manager. Build an invoice chaser for freelance designers. One person, one pain." |
| 12 | 1330–1460 | 0:44 | $1,900 stamp | "A hundred users at nineteen dollars is nineteen hundred a month. Claude Code makes that build cheap enough to be worth it." |
| 13 | 1460–1600 | 0:48 | Recap | "Client MVPs for fast cash. Automation for recurring income. Micro-SaaS for the long game. Pick one, start this week." |
| 14 | 1600–1710 | 0:53 | Outro | "The tool isn't the business. The offer is." |

## Adding your voiceover

Drop `vo.mp3` in `public/`, then at the top of `ClaudeMoney`'s returned JSX:

```tsx
import {Audio, staticFile} from 'remotion';
// ...
<Audio src={staticFile('vo.mp3')} />
```

Then adjust each `Series.Sequence durationInFrames` in `src/ClaudeMoney.tsx`
so reveals land on the words being spoken.

## Render

```bash
npx remotion render ClaudeMoney out/claude-money.mp4
```
