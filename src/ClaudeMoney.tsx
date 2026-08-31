import React from 'react';
import {AbsoluteFill, Sequence, Series, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {COLORS, FONT, LAYOUT} from './theme';
import {
  Backdrop,
  Burst,
  Card,
  Counter,
  Highlight,
  Kicker,
  Rise,
  WordReveal,
} from './components/primitives';
import {CodeWindow, Flow, MoneyBars, PriceStamp, WayGrid} from './components/extras';
import {SceneChapter, Wipe} from './scenes/Scenes';

const WAYS = [
  {n: '01', title: 'Ship client MVPs', sub: 'Weeks of dev work, delivered in days'},
  {n: '02', title: 'Sell automation', sub: 'Turn messy business ops into scripts'},
  {n: '03', title: 'Productise a tool', sub: 'One niche pain → one paid micro-SaaS'},
];

const Stage: React.FC<{
  children: React.ReactNode;
  gap?: number;
  top?: React.ReactNode;
  name?: string;
}> = ({children, gap = 46, top, name = 'Scene'}) => (
  <AbsoluteFill name={name}>
    <Backdrop />
    <AbsoluteFill
      name="Content"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap,
        padding: LAYOUT.pad,
      }}
    >
      {top}
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- 0. HOOK */
const Hook: React.FC = () => (
  <Stage gap={38} name="Hook">
    <Kicker at={0}>Claude Code</Kicker>
    <WordReveal
      text="3 ways to actually EARN with Claude Code"
      at={8}
      size={96}
      highlight={['EARN']}
      stagger={3}
    />
    <Rise at={38}>
      <div style={{fontFamily: FONT.family, fontSize: FONT.body, color: COLORS.textDim}}>
        No hype. Real services people already pay for.
      </div>
    </Rise>
  </Stage>
);

/* ------------------------------------------------------- 1. PROBLEM FRAME */
const Problem: React.FC = () => (
  <Stage gap={44} name="Problem">
    <WordReveal
      text="Everyone is using it to code. Almost nobody is charging for it."
      at={0}
      size={FONT.h2}
      highlight={['charging']}
      maxWidth={1400}
    />
    <Rise at={40}>
      <div style={{display: 'flex', gap: 30}}>
        {[
          {k: 'Learning it', v: 'Free', c: COLORS.textDim},
          {k: 'Building with it', v: 'Fun', c: COLORS.textDim},
          {k: 'Selling the output', v: 'Paid', c: COLORS.good},
        ].map((x) => (
          <div
            key={x.k}
            style={{
              width: 380,
              padding: 34,
              borderRadius: LAYOUT.radius,
              background: COLORS.card,
              border: `1px solid ${x.c === COLORS.good ? COLORS.good : COLORS.stroke}`,
              fontFamily: FONT.family,
            }}
          >
            <div style={{fontSize: 28, color: COLORS.textDim, marginBottom: 12}}>{x.k}</div>
            <div style={{fontSize: 52, fontWeight: 900, color: x.c}}>{x.v}</div>
          </div>
        ))}
      </div>
    </Rise>
  </Stage>
);

/* -------------------------------------------------------- 2. THE OVERVIEW */
const Overview: React.FC<{active?: number | null}> = ({active = null}) => (
  <Stage gap={56} name="Overview">
    <WordReveal text="The three plays" at={0} size={FONT.h2} />
    <WayGrid items={WAYS} at={10} activeIndex={active} />
  </Stage>
);

/* ------------------------------------------------------------ WAY 1 BODY */
const WayOne: React.FC = () => (
  <Stage gap={40} name="Way 1 - Client MVPs">
    <Kicker at={0}>Way 01 · Client MVPs</Kicker>
    <WordReveal
      text="Sell speed, not code"
      at={6}
      size={FONT.h2}
      highlight={['speed,']}
    />
    <CodeWindow
      at={20}
      title="claude — building client dashboard"
      width={1240}
      lines={[
        {text: 'build a stripe-connected admin dashboard', prefix: '>', at: 0},
        {text: '✓ scaffolding Next.js + auth', color: COLORS.good, at: 26},
        {text: '✓ wiring Stripe webhooks', color: COLORS.good, at: 40},
        {text: '✓ deploying preview', color: COLORS.good, at: 54},
        {text: 'Ready in 3 days. Quoted: 3 weeks.', color: COLORS.accent, at: 68},
      ]}
    />
  </Stage>
);

const WayOneMath: React.FC = () => (
  <Stage gap={44} name="Way 1 - Economics">
    <WordReveal text="Why clients pay for this" at={0} size={FONT.h3} />
    <MoneyBars
      at={12}
      bars={[
        {label: 'Freelance dev', value: 1500},
        {label: 'Agency', value: 6000},
        {label: 'You, in 4 days', value: 3500},
      ]}
    />
    <Rise at={60}>
      <div style={{fontFamily: FONT.family, fontSize: FONT.small, color: COLORS.textDim}}>
        Cheaper than an agency, faster than a freelancer. That gap is your margin.
      </div>
    </Rise>
  </Stage>
);

/* ------------------------------------------------------------ WAY 2 BODY */
const WayTwo: React.FC = () => (
  <Stage gap={44} name="Way 2 - Automation">
    <Kicker at={0}>Way 02 · Automation</Kicker>
    <WordReveal
      text="Every business has a boring, expensive task"
      at={6}
      size={FONT.h3}
      highlight={['boring,', 'expensive']}
    />
    <Rise at={22}>
      <Flow
        at={24}
        steps={['Find the manual task', 'Script it with Claude', 'Charge monthly']}
      />
    </Rise>
    <Rise at={72}>
      <div style={{display: 'flex', gap: 26}}>
        {[
          'Invoice reconciliation',
          'Report generation',
          'Data cleanup & migration',
          'Inbox triage',
        ].map((t, i) => (
          <div
            key={t}
            style={{
              padding: '20px 28px',
              borderRadius: 16,
              background: COLORS.bgSoft,
              border: `1px solid ${COLORS.stroke}`,
              fontFamily: FONT.family,
              fontSize: 26,
              color: COLORS.textDim,
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </Rise>
  </Stage>
);

const WayTwoMoney: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage gap={30} name="Way 2 - Revenue">
      <Rise at={0}>
        <div style={{fontFamily: FONT.family, fontSize: FONT.body, color: COLORS.textDim}}>
          One automation, five clients, every month
        </div>
      </Rise>
      <Rise at={6}>
        <div
          style={{
            fontFamily: FONT.family,
            fontSize: 240,
            fontWeight: 900,
            color: COLORS.good,
            lineHeight: 1,
            letterSpacing: '-0.04em',
          }}
        >
          <Counter to={2500} at={10} duration={40} format={(n) => `$${Math.round(n).toLocaleString('en-US')}`} />
        </div>
      </Rise>
      <Burst at={48} color={COLORS.good} />
      <Rise at={52}>
        <div style={{fontFamily: FONT.family, fontSize: FONT.small, color: COLORS.textDim}}>
          $500/mo retainer × 5 · built once, maintained occasionally
        </div>
      </Rise>
    </Stage>
  );
};

/* ---------------------------------------------------------- WAY 3 BODY */
const WayThree: React.FC = () => (
  <Stage gap={44} name="Way 3 - Micro-SaaS">
    <Kicker at={0}>Way 03 · Micro-SaaS</Kicker>
    <WordReveal
      text="Stop building for everyone. Build one tool for one niche."
      at={6}
      size={FONT.h3}
      highlight={['one', 'niche.']}
      maxWidth={1400}
    />
    <Rise at={26}>
      <div style={{display: 'flex', gap: 36, alignItems: 'stretch'}}>
        <Card at={30} style={{width: 560}}>
          <div style={{fontSize: 26, color: COLORS.bad, fontWeight: 800, letterSpacing: '.14em'}}>
            TOO BROAD
          </div>
          <div style={{fontSize: 42, fontWeight: 700, marginTop: 18, lineHeight: 1.25}}>
            "An AI project management app"
          </div>
          <div style={{fontSize: 26, color: COLORS.textDim, marginTop: 20}}>
            Competing with funded teams
          </div>
        </Card>
        <Card at={44} glow={COLORS.good} style={{width: 560}}>
          <div style={{fontSize: 26, color: COLORS.good, fontWeight: 800, letterSpacing: '.14em'}}>
            SHIPPABLE
          </div>
          <div style={{fontSize: 42, fontWeight: 700, marginTop: 18, lineHeight: 1.25}}>
            <Highlight at={56} color={COLORS.goodSoft}>
              "Invoice chaser for freelance designers"
            </Highlight>
          </div>
          <div style={{fontSize: 26, color: COLORS.textDim, marginTop: 20}}>
            A specific person, a specific pain
          </div>
        </Card>
      </div>
    </Rise>
  </Stage>
);

const WayThreeMoney: React.FC = () => (
  <Stage gap={40} name="Way 3 - Revenue">
    <WordReveal text="Small numbers still work" at={0} size={FONT.h3} />
    <Rise at={14}>
      <div style={{display: 'flex', alignItems: 'center', gap: 40, fontFamily: FONT.family}}>
        {[
          {v: '100', l: 'users'},
          {v: '×', l: ''},
          {v: '$19', l: 'per month'},
          {v: '=', l: ''},
        ].map((x, i) => (
          <div key={i} style={{textAlign: 'center'}}>
            <div style={{fontSize: 84, fontWeight: 900, color: COLORS.text}}>{x.v}</div>
            {x.l ? <div style={{fontSize: 24, color: COLORS.textDim}}>{x.l}</div> : null}
          </div>
        ))}
        <PriceStamp at={44} amount="$1,900/mo" note="recurring" />
      </div>
    </Rise>
    <Rise at={62}>
      <div style={{fontFamily: FONT.family, fontSize: FONT.small, color: COLORS.textDim}}>
        Claude Code makes the build cheap enough that 100 users is a real business.
      </div>
    </Rise>
  </Stage>
);

/* ------------------------------------------------------------- RECAP */
const Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Stage gap={50} name="Recap">
      <WordReveal text="Pick ONE and start this week" at={0} size={FONT.h2} highlight={['ONE']} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
        {[
          'Client MVPs — fastest cash, no audience needed',
          'Automation retainers — recurring, low maintenance',
          'Micro-SaaS — slowest start, best long-term',
        ].map((t, i) => {
          const s = spring({frame: frame - 16 - i * 12, fps, config: {damping: 14, stiffness: 190, mass: 0.7}});
          return (
            <div
              key={t}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: s,
                transform: `translateX(${(1 - s) * -60}px)`,
                background: COLORS.card,
                border: `1px solid ${COLORS.stroke}`,
                borderRadius: 22,
                padding: '24px 34px',
                width: 1200,
                fontFamily: FONT.family,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  background: COLORS.accentSoft,
                  border: `2px solid ${COLORS.accent}`,
                  color: COLORS.accent,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div style={{fontSize: 36, fontWeight: 600, color: COLORS.text}}>{t}</div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

/* -------------------------------------------------------------- OUTRO */
const Outro: React.FC = () => (
  <Stage gap={44} name="Outro">
    <WordReveal
      text="The tool is not the business. The offer is."
      at={0}
      size={FONT.h2}
      highlight={['offer']}
      maxWidth={1300}
    />
    <Rise at={34}>
      <div
        style={{
          padding: '28px 56px',
          borderRadius: 999,
          background: COLORS.accent,
          color: '#fff',
          fontFamily: FONT.family,
          fontWeight: 900,
          fontSize: 44,
        }}
      >
        SUBSCRIBE
      </div>
    </Rise>
  </Stage>
);

/* ================================================================ REEL */
export const ClaudeMoney: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
    <Series>
      <Series.Sequence name="Hook" durationInFrames={135}>
        <Hook />
      </Series.Sequence>
      <Series.Sequence name="Problem" durationInFrames={120}>
        <Problem />
      </Series.Sequence>
      <Series.Sequence name="Overview" durationInFrames={110}>
        <Overview />
      </Series.Sequence>

      <Series.Sequence name="Chapter 01" durationInFrames={75}>
        <SceneChapter n="01" title="Ship client MVPs" />
      </Series.Sequence>
      <Series.Sequence name="Way 1 - Code" durationInFrames={165}>
        <WayOne />
      </Series.Sequence>
      <Series.Sequence name="Way 1 - Money" durationInFrames={130}>
        <WayOneMath />
      </Series.Sequence>

      <Series.Sequence name="Chapter 02" durationInFrames={75}>
        <SceneChapter n="02" title="Sell automation" />
      </Series.Sequence>
      <Series.Sequence name="Way 2 - Flow" durationInFrames={165}>
        <WayTwo />
      </Series.Sequence>
      <Series.Sequence name="Way 2 - Money" durationInFrames={120}>
        <WayTwoMoney />
      </Series.Sequence>

      <Series.Sequence name="Chapter 03" durationInFrames={75}>
        <SceneChapter n="03" title="Productise a tool" />
      </Series.Sequence>
      <Series.Sequence name="Way 3 - Niche" durationInFrames={160}>
        <WayThree />
      </Series.Sequence>
      <Series.Sequence name="Way 3 - Money" durationInFrames={130}>
        <WayThreeMoney />
      </Series.Sequence>

      <Series.Sequence name="Recap" durationInFrames={140}>
        <Recap />
      </Series.Sequence>
      <Series.Sequence name="Outro" durationInFrames={110}>
        <Outro />
      </Series.Sequence>
    </Series>

    {/* accent wipes on the three chapter boundaries */}
    {[365, 710, 1040].map((f) => (
      <Sequence key={f} name="Chapter wipe" from={f - 12} durationInFrames={26}>
        <Wipe at={0} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const CLAUDE_MONEY_DURATION =
  135 + 120 + 110 + 75 + 165 + 130 + 75 + 165 + 120 + 75 + 160 + 130 + 140 + 110;
