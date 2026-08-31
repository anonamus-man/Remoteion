import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from 'remotion';
import {COLORS, FONT, LAYOUT, POP, SOFT} from '../theme';
import {
  Backdrop,
  Burst,
  Card,
  Counter,
  Cursor,
  Highlight,
  Kicker,
  Rise,
  WordReveal,
  useCaretOpacity,
} from '../components/primitives';

const Center: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 40}) => (
  <AbsoluteFill
    style={{
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap,
      padding: LAYOUT.pad,
      textAlign: 'center',
    }}
  >
    {children}
  </AbsoluteFill>
);

/* =================================================================== */
/* 1. HOOK — big kinetic question, the way both videos open            */
/* =================================================================== */
export const SceneHook: React.FC<{
  kicker?: string;
  line: string;
  highlight?: string[];
  sub?: string;
}> = ({
  kicker = 'Decoding YouTube',
  line = 'Which niche should you actually pick?',
  highlight = ['actually'],
  sub = 'A clear, step-by-step framework',
}) => (
  <AbsoluteFill>
    <Backdrop />
    <Center>
      <Kicker at={0}>{kicker}</Kicker>
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <WordReveal text={line} at={8} size={FONT.h1} highlight={highlight} stagger={3} />
      </div>
      <Rise at={8 + line.split(' ').length * 3}>
        <div
          style={{
            fontFamily: FONT.family,
            fontSize: FONT.body,
            color: COLORS.textDim,
            fontWeight: 500,
          }}
        >
          {sub}
        </div>
      </Rise>
    </Center>
  </AbsoluteFill>
);

/* =================================================================== */
/* 2. CHAPTER CARD — numbered step wipe between sections               */
/* =================================================================== */
export const SceneChapter: React.FC<{n: string; title: string}> = ({
  n = '01',
  title = 'Identify your interests',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: SOFT});
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 60,
          flexDirection: 'row',
        }}
      >
        <div
          style={{
            fontFamily: FONT.family,
            fontSize: 300,
            fontWeight: 900,
            color: 'transparent',
            WebkitTextStroke: `3px ${COLORS.accent}`,
            opacity: s,
            transform: `translateX(${(1 - s) * -120}px)`,
            lineHeight: 1,
          }}
        >
          {n}
        </div>
        <div
          style={{
            width: 4,
            height: 240,
            background: COLORS.stroke,
            transform: `scaleY(${s})`,
          }}
        />
        <div style={{maxWidth: 800, textAlign: 'left'}}>
          <WordReveal text={title} at={6} size={FONT.h2} align="flex-start" maxWidth={800} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* 3. NICHE-DOWN — the "broad -> sub-niche" cascading tree             */
/* =================================================================== */
export const SceneNicheDown: React.FC<{steps?: string[]; label?: string}> = ({
  steps = ['Art', 'Pencil Sketches', 'Portrait Pencil Sketches'],
  label = 'Niching down',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 34}}>
        <Kicker at={0}>{label}</Kicker>
        {steps.map((s, i) => {
          const at = 10 + i * 18;
          const sp = spring({frame: frame - at, fps, config: POP});
          const isLast = i === steps.length - 1;
          const width = interpolate(i, [0, steps.length - 1], [780, 430]);
          return (
            <React.Fragment key={s}>
              {i > 0 ? (
                <div
                  style={{
                    width: 3,
                    height: 46,
                    background: COLORS.accent,
                    transformOrigin: 'top',
                    transform: `scaleY(${spring({
                      frame: frame - (at - 8),
                      fps,
                      config: SOFT,
                    })})`,
                  }}
                />
              ) : null}
              <div
                style={{
                  width,
                  opacity: sp,
                  transform: `scale(${interpolate(sp, [0, 1], [0.9, 1])})`,
                  background: isLast ? COLORS.accentSoft : COLORS.card,
                  border: `2px solid ${isLast ? COLORS.accent : COLORS.stroke}`,
                  borderRadius: LAYOUT.radius,
                  padding: '28px 40px',
                  textAlign: 'center',
                  fontFamily: FONT.family,
                  fontWeight: 700,
                  fontSize: isLast ? FONT.h3 : FONT.body,
                  color: COLORS.text,
                }}
              >
                {s}
              </div>
            </React.Fragment>
          );
        })}
        <Rise at={10 + steps.length * 18 + 6}>
          <div
            style={{
              fontFamily: FONT.family,
              color: COLORS.textDim,
              fontSize: FONT.small,
              letterSpacing: '.04em',
            }}
          >
            Fewer competitors · easier to stand out · clearer audience
          </div>
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* 4. TITLE A/B — side-by-side comparison with verdict stamps          */
/* =================================================================== */
export const SceneCompare: React.FC<{
  heading?: string;
  bad?: string;
  good?: string;
  badNote?: string;
  goodNote?: string;
}> = ({
  heading = 'Which title grabs you first?',
  bad = 'How To Find A Good Niche For Your New YouTube Channel In 2026 Guide',
  good = 'Pick a YouTube Niche That ACTUALLY Grows',
  badNote = '69 chars · cut off · no power word',
  goodNote = '41 chars · clear · power word',
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 56}}>
        <WordReveal text={heading} at={0} size={FONT.h3} />
        <div style={{display: 'flex', gap: 48}}>
          {[
            {t: bad, note: badNote, ok: false, at: 14},
            {t: good, note: goodNote, ok: true, at: 30},
          ].map((c) => (
            <Card
              key={c.note}
              at={c.at}
              glow={frame > c.at + 22 && c.ok ? COLORS.good : null}
              style={{width: 660, minHeight: 300}}
            >
              <div style={{display: 'flex', flexDirection: 'column', gap: 22, height: '100%'}}>
                <div
                  style={{
                    fontSize: FONT.small,
                    color: c.ok ? COLORS.good : COLORS.bad,
                    fontWeight: 800,
                    letterSpacing: '.14em',
                  }}
                >
                  {c.ok ? 'DO THIS' : 'NOT THIS'}
                </div>
                <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.25}}>
                  {c.ok ? <Highlight at={c.at + 18} color={COLORS.goodSoft}>{c.t}</Highlight> : c.t}
                </div>
                <div style={{marginTop: 'auto', fontSize: FONT.small, color: COLORS.textDim}}>
                  {c.note}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* 5. STAT — big animated number with context, used for social proof   */
/* =================================================================== */
export const SceneStat: React.FC<{
  value?: number;
  suffix?: string;
  caption?: string;
  detail?: string;
}> = ({
  value = 60,
  suffix = ' chars',
  caption = 'Keep your title under',
  detail = 'Anything longer gets truncated in search & suggested',
}) => (
  <AbsoluteFill>
    <Backdrop tint={COLORS.accent} />
    <Center gap={24}>
      <Rise at={0}>
        <div style={{fontFamily: FONT.family, fontSize: FONT.body, color: COLORS.textDim}}>
          {caption}
        </div>
      </Rise>
      <Rise at={6}>
        <div
          style={{
            fontFamily: FONT.family,
            fontSize: 260,
            fontWeight: 900,
            color: COLORS.accent,
            lineHeight: 1,
            letterSpacing: '-0.04em',
          }}
        >
          <Counter to={value} at={8} duration={38} suffix={suffix} />
        </div>
      </Rise>
      <Burst at={44} />
      <Rise at={48}>
        <div
          style={{
            fontFamily: FONT.family,
            fontSize: FONT.small,
            color: COLORS.textDim,
            maxWidth: 900,
          }}
        >
          {detail}
        </div>
      </Rise>
    </Center>
  </AbsoluteFill>
);

/* =================================================================== */
/* 6. CHECKLIST — staggered ticks (used for the 4 questions / recap)   */
/* =================================================================== */
export const SceneChecklist: React.FC<{title?: string; items?: string[]}> = ({
  title = 'Ask yourself 4 questions',
  items = [
    'What content do you already consume?',
    'What could you talk about for 10 minutes?',
    'What do people come to you for?',
    'What are you currently learning?',
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill
        style={{justifyContent: 'center', padding: LAYOUT.pad, gap: 42}}
      >
        <WordReveal text={title} at={0} size={FONT.h2} align="flex-start" maxWidth={1400} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 10}}>
          {items.map((it, i) => {
            const at = 16 + i * 12;
            const s = spring({frame: frame - at, fps, config: POP});
            const tick = spring({frame: frame - at - 8, fps, config: POP});
            return (
              <div
                key={it}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 26,
                  opacity: s,
                  transform: `translateX(${(1 - s) * -50}px)`,
                  background: COLORS.card,
                  border: `1px solid ${COLORS.stroke}`,
                  borderRadius: 22,
                  padding: '26px 34px',
                  maxWidth: 1400,
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    background: COLORS.goodSoft,
                    border: `2px solid ${COLORS.good}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${tick})`,
                    flexShrink: 0,
                  }}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24">
                    <path
                      d="M4 12.5l5 5L20 6.5"
                      fill="none"
                      stroke={COLORS.good}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="30"
                      strokeDashoffset={30 - 30 * tick}
                    />
                  </svg>
                </div>
                <div
                  style={{
                    fontFamily: FONT.family,
                    fontSize: FONT.body,
                    fontWeight: 600,
                    color: COLORS.text,
                  }}
                >
                  {it}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* 7. UI MOCKUP — fake YouTube search with animated cursor + typing    */
/* =================================================================== */
export const SceneSearchMock: React.FC<{query?: string; suggestions?: string[]}> = ({
  query = 'title description tags',
  suggestions = [
    'title description tags kaise likhe',
    'title description tags for youtube',
    'title description tags generator',
  ],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const caret = useCaretOpacity();
  const chars = Math.floor(
    interpolate(frame, [12, 12 + query.length * 1.6], [0, query.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typed = query.slice(0, chars);
  const doneAt = 12 + query.length * 1.6;
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <Card at={0} pad={0} style={{width: 1200, overflow: 'hidden'}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '30px 36px',
              borderBottom: `1px solid ${COLORS.stroke}`,
              background: COLORS.cardHi,
            }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" fill="none" stroke={COLORS.textDim} strokeWidth="2" />
              <path d="M16.5 16.5L21 21" stroke={COLORS.textDim} strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div style={{fontSize: 38, fontWeight: 600}}>
              {typed}
              <span style={{opacity: caret, color: COLORS.accent}}>▌</span>
            </div>
          </div>
          {suggestions.map((s, i) => {
            const at = doneAt + 6 + i * 7;
            const sp = spring({frame: frame - at, fps, config: POP});
            return (
              <div
                key={s}
                style={{
                  padding: '26px 36px',
                  fontSize: 34,
                  color: COLORS.textDim,
                  opacity: sp,
                  transform: `translateY(${(1 - sp) * 16}px)`,
                  borderBottom: `1px solid ${COLORS.stroke}`,
                }}
              >
                <span style={{color: COLORS.text}}>{query}</span>
                {s.slice(query.length)}
              </div>
            );
          })}
        </Card>
        <Cursor
          path={[
            {x: 1500, y: 900, at: 0},
            {x: 520, y: 470, at: 4},
            {x: 620, y: 700, at: doneAt + 14},
          ]}
          clickAt={[10]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* 8. OUTRO — end card                                                 */
/* =================================================================== */
export const SceneOutro: React.FC<{line?: string; cta?: string}> = ({
  line = 'Strong content + strong packaging = growth',
  cta = 'Watch this next',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 24, fps, config: POP});
  return (
    <AbsoluteFill>
      <Backdrop />
      <Center gap={48}>
        <WordReveal text={line} at={0} size={FONT.h2} highlight={['growth']} />
        <div
          style={{
            display: 'flex',
            gap: 30,
            opacity: s,
            transform: `translateY(${(1 - s) * 40}px)`,
          }}
        >
          <div
            style={{
              width: 520,
              height: 292,
              borderRadius: 22,
              background: COLORS.cardHi,
              border: `2px solid ${COLORS.stroke}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.family,
              color: COLORS.textDim,
              fontSize: FONT.small,
            }}
          >
            {cta}
          </div>
          <div
            style={{
              width: 520,
              height: 292,
              borderRadius: 22,
              background: COLORS.accentSoft,
              border: `2px solid ${COLORS.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.family,
              color: COLORS.text,
              fontWeight: 800,
              fontSize: FONT.h3,
            }}
          >
            SUBSCRIBE
          </div>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

/* =================================================================== */
/* Transition wrapper: accent wipe between scenes                      */
/* =================================================================== */
export const Wipe: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 24) return null;
  const p = interpolate(d, [0, 12, 24], [-110, 0, 110], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill
      style={{
        background: COLORS.accent,
        transform: `translateX(${p}%) skewX(-8deg)`,
      }}
    />
  );
};

export const Scenes = {
  SceneHook,
  SceneChapter,
  SceneNicheDown,
  SceneCompare,
  SceneStat,
  SceneChecklist,
  SceneSearchMock,
  SceneOutro,
  Sequence,
};
