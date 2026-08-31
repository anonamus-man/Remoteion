import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, LAYOUT, POP, SOFT} from '../theme';
import {Rise, useCaretOpacity} from './primitives';

/* ------------------------------------------------------------------ */
/* Terminal / code window mockup with typewriter lines                 */
/* ------------------------------------------------------------------ */
export type CodeLine = {text: string; color?: string; at: number; prefix?: string};

export const CodeWindow: React.FC<{
  title?: string;
  lines: CodeLine[];
  width?: number;
  charsPerFrame?: number;
  at?: number;
}> = ({title = 'claude', lines, width = 1180, charsPerFrame = 1.8, at = 0}) => {
  const frame = useCurrentFrame();
  const caret = useCaretOpacity();
  return (
    <Rise at={at} y={50}>
      <div
        style={{
          width,
          background: '#111319',
          border: `1px solid ${COLORS.stroke}`,
          borderRadius: LAYOUT.radius,
          overflow: 'hidden',
          boxShadow: '0 40px 100px -40px rgba(0,0,0,0.95)',
          fontFamily: FONT.family,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '20px 26px',
            background: '#181B22',
            borderBottom: `1px solid ${COLORS.stroke}`,
          }}
        >
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />
          ))}
          <div
            style={{
              marginLeft: 16,
              color: COLORS.textDim,
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: '.04em',
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            padding: '32px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
            fontSize: 30,
            lineHeight: 1.4,
            minHeight: 280,
          }}
        >
          {lines.map((l, i) => {
            const d = frame - at - l.at;
            if (d < 0) return <div key={i} style={{height: 42}} />;
            const n = Math.min(l.text.length, Math.floor(d * charsPerFrame));
            const done = n >= l.text.length;
            return (
              <div key={i} style={{color: l.color ?? COLORS.text, whiteSpace: 'pre-wrap'}}>
                {l.prefix ? (
                  <span style={{color: COLORS.accent, marginRight: 12}}>{l.prefix}</span>
                ) : null}
                {l.text.slice(0, n)}
                {!done ? (
                  <span style={{color: COLORS.accent, opacity: caret}}>
                    ▋
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </Rise>
  );
};

/* ------------------------------------------------------------------ */
/* Three numbered cards revealing in sequence (the "3 ways" overview)  */
/* ------------------------------------------------------------------ */
export const WayGrid: React.FC<{
  items: {n: string; title: string; sub: string}[];
  at?: number;
  activeIndex?: number | null;
}> = ({items, at = 0, activeIndex = null}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', gap: 36, justifyContent: 'center'}}>
      {items.map((it, i) => {
        const s = spring({frame: frame - at - i * 10, fps, config: POP});
        const active = activeIndex === i;
        const dim = activeIndex !== null && !active;
        return (
          <div
            key={it.n}
            style={{
              width: 500,
              minHeight: 330,
              padding: 44,
              borderRadius: LAYOUT.radius,
              background: active ? COLORS.accentSoft : COLORS.card,
              border: `2px solid ${active ? COLORS.accent : COLORS.stroke}`,
              opacity: s * (dim ? 0.32 : 1),
              transform: `translateY(${(1 - s) * 60}px) scale(${
                interpolate(s, [0, 1], [0.92, 1]) * (active ? 1.04 : 1)
              })`,
              fontFamily: FONT.family,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: 'transparent',
                WebkitTextStroke: `2px ${active ? COLORS.accent : COLORS.textDim}`,
                lineHeight: 1,
              }}
            >
              {it.n}
            </div>
            <div style={{fontSize: 44, fontWeight: 800, color: COLORS.text, lineHeight: 1.15}}>
              {it.title}
            </div>
            <div style={{fontSize: 28, color: COLORS.textDim, marginTop: 'auto', lineHeight: 1.4}}>
              {it.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Money bar chart — animated growing bars with value labels           */
/* ------------------------------------------------------------------ */
export const MoneyBars: React.FC<{
  bars: {label: string; value: number}[];
  max?: number;
  at?: number;
  prefix?: string;
}> = ({bars, max, at = 0, prefix = '$'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const top = max ?? Math.max(...bars.map((b) => b.value));
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 52, height: 440}}>
      {bars.map((b, i) => {
        const s = spring({frame: frame - at - i * 9, fps, config: SOFT});
        const h = (b.value / top) * 360 * s;
        const last = i === bars.length - 1;
        return (
          <div
            key={b.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              fontFamily: FONT.family,
            }}
          >
            <div style={{fontSize: 34, fontWeight: 800, color: last ? COLORS.accent : COLORS.text, opacity: s}}>
              {prefix}
              {Math.round(b.value * s).toLocaleString('en-US')}
            </div>
            <div
              style={{
                width: 130,
                height: h,
                borderRadius: '16px 16px 6px 6px',
                background: last
                  ? `linear-gradient(180deg, ${COLORS.accent}, ${COLORS.accent}55)`
                  : COLORS.cardHi,
                border: `1px solid ${last ? COLORS.accent : COLORS.stroke}`,
              }}
            />
            <div style={{fontSize: 26, color: COLORS.textDim, fontWeight: 600}}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Flow: horizontal pipeline of steps with connecting arrows           */
/* ------------------------------------------------------------------ */
export const Flow: React.FC<{steps: string[]; at?: number}> = ({steps, at = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
      {steps.map((s, i) => {
        const sp = spring({frame: frame - at - i * 14, fps, config: POP});
        return (
          <React.Fragment key={s}>
            {i > 0 ? (
              <div
                style={{
                  width: 60,
                  height: 3,
                  background: COLORS.accent,
                  transformOrigin: 'left',
                  transform: `scaleX(${spring({frame: frame - at - i * 14 + 6, fps, config: SOFT})})`,
                }}
              />
            ) : null}
            <div
              style={{
                padding: '26px 34px',
                borderRadius: 20,
                background: COLORS.card,
                border: `1px solid ${COLORS.stroke}`,
                fontFamily: FONT.family,
                fontWeight: 700,
                fontSize: 32,
                color: COLORS.text,
                opacity: sp,
                transform: `scale(${interpolate(sp, [0, 1], [0.85, 1])})`,
                whiteSpace: 'nowrap',
              }}
            >
              {s}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Price tag / earnings badge that stamps in                           */
/* ------------------------------------------------------------------ */
export const PriceStamp: React.FC<{
  amount: string;
  note?: string;
  at?: number;
  color?: string;
}> = ({amount, note, at = 0, color = COLORS.good}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 220, mass: 0.6}});
  return (
    <div
      style={{
        opacity: s,
        transform: `scale(${interpolate(s, [0, 1], [1.6, 1])}) rotate(${(1 - s) * -8}deg)`,
        padding: '22px 40px',
        borderRadius: 999,
        background: `${color}1F`,
        border: `2px solid ${color}`,
        fontFamily: FONT.family,
        color,
        fontWeight: 900,
        fontSize: 52,
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 16,
      }}
    >
      {amount}
      {note ? <span style={{fontSize: 26, fontWeight: 600, opacity: 0.8}}>{note}</span> : null}
    </div>
  );
};
