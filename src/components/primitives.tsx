import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  random,
} from 'remotion';
import {COLORS, FONT, LAYOUT, POP, SOFT} from '../theme';

/** Frame-shifted child: everything inside behaves as if the timeline started at `at`. */
export const useLocal = (at: number) => useCurrentFrame() - at;

/* ------------------------------------------------------------------ */
/* Background: subtle vignette + slow drifting grid + grain            */
/* ------------------------------------------------------------------ */
export const Backdrop: React.FC<{tint?: string}> = ({tint = COLORS.accent}) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.25) % 80;
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COLORS.stroke} 1px, transparent 1px),
                            linear-gradient(90deg, ${COLORS.stroke} 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `${drift}px ${drift}px`,
          opacity: 0.35,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at 50% 42%, ${tint}22 0%, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(75% 75% at 50% 50%, transparent 40%, rgba(0,0,0,0.65) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Rise: the workhorse entrance (fade + y-slide + micro scale)         */
/* ------------------------------------------------------------------ */
export const Rise: React.FC<{
  at?: number;
  y?: number;
  scaleFrom?: number;
  out?: number; // frame at which it exits
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({at = 0, y = 60, scaleFrom = 0.94, out, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: POP});
  const exit = out === undefined ? 0 : spring({frame: frame - out, fps, config: SOFT});
  const opacity = s * (1 - exit);
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${(1 - s) * y - exit * 40}px) scale(${
          interpolate(s, [0, 1], [scaleFrom, 1]) * (1 - exit * 0.06)
        })`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* WordReveal: word-by-word kinetic typography (the channel's staple)  */
/* ------------------------------------------------------------------ */
export const WordReveal: React.FC<{
  text: string;
  at?: number;
  stagger?: number;
  size?: number;
  weight?: number;
  align?: React.CSSProperties['justifyContent'];
  highlight?: string[]; // words rendered in the accent colour
  color?: string;
  accent?: string;
  maxWidth?: number;
  lineHeight?: number;
}> = ({
  text,
  at = 0,
  stagger = 2.5,
  size = FONT.h2,
  weight = 800,
  align = 'center',
  highlight = [],
  color = COLORS.text,
  accent = COLORS.accent,
  maxWidth = 1500,
  lineHeight = 1.16,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(' ');
  const norm = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  const hi = highlight.map(norm);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align,
        alignItems: 'baseline',
        gap: `${size * 0.12}px ${size * 0.28}px`,
        maxWidth,
        fontFamily: FONT.family,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        letterSpacing: '-0.02em',
      }}
    >
      {words.map((w, i) => {
        const s = spring({frame: frame - at - i * stagger, fps, config: POP});
        const isHi = hi.includes(norm(w));
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: s,
              transform: `translateY(${(1 - s) * size * 0.5}px)`,
              color: isHi ? accent : color,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Highlighter: swipe-in marker bar behind a phrase                    */
/* ------------------------------------------------------------------ */
export const Highlight: React.FC<{
  at?: number;
  color?: string;
  children: React.ReactNode;
}> = ({at = 0, color = COLORS.accentSoft, children}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame - at, [0, 12], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 .12em'}}>
      <span
        style={{
          position: 'absolute',
          inset: '0.06em -0.02em 0.02em -0.02em',
          background: color,
          width: `${w}%`,
          borderRadius: 10,
        }}
      />
      <span style={{position: 'relative'}}>{children}</span>
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Card: the rounded panel used for every UI mockup / list item        */
/* ------------------------------------------------------------------ */
export const Card: React.FC<{
  at?: number;
  pad?: number;
  glow?: string | null;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({at = 0, pad = 44, glow = null, style, children}) => (
  <Rise at={at} y={44}>
    <div
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.stroke}`,
        borderRadius: LAYOUT.radius,
        padding: pad,
        boxShadow: glow
          ? `0 0 0 2px ${glow}, 0 30px 80px -30px ${glow}`
          : '0 30px 80px -40px rgba(0,0,0,0.9)',
        fontFamily: FONT.family,
        color: COLORS.text,
        ...style,
      }}
    >
      {children}
    </div>
  </Rise>
);

/* ------------------------------------------------------------------ */
/* Counter: spring-eased number ticker                                 */
/* ------------------------------------------------------------------ */
export const Counter: React.FC<{
  to: number;
  at?: number;
  duration?: number;
  suffix?: string;
  format?: (n: number) => string;
  style?: React.CSSProperties;
}> = ({to, at = 0, duration = 40, suffix = '', format, style}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - at, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });
  const v = to * t;
  return (
    <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
      {format ? format(v) : Math.round(v).toLocaleString('en-US')}
      {suffix}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Cursor: fake mouse pointer that moves between hotspots + clicks     */
/* ------------------------------------------------------------------ */
export const Cursor: React.FC<{
  path: {x: number; y: number; at: number}[];
  clickAt?: number[];
}> = ({path, clickAt = []}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let x = path[0].x;
  let y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const s = spring({frame: frame - path[i].at, fps, config: SOFT});
    x = interpolate(s, [0, 1], [x, path[i].x]);
    y = interpolate(s, [0, 1], [y, path[i].y]);
  }
  const click = clickAt.reduce((acc, c) => {
    const d = frame - c;
    return d >= 0 && d < 10 ? Math.max(acc, 1 - d / 10) : acc;
  }, 0);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-6px,-4px)'}}>
      <div
        style={{
          position: 'absolute',
          left: -30,
          top: -30,
          width: 60,
          height: 60,
          borderRadius: 30,
          border: `3px solid ${COLORS.accent}`,
          opacity: click,
          transform: `scale(${1.4 - click})`,
        }}
      />
      <svg width="34" height="34" viewBox="0 0 24 24">
        <path
          d="M4 2l14 8-6 1.6L9.4 18z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Confetti-free "pop" burst used on reveals                           */
/* ------------------------------------------------------------------ */
export const Burst: React.FC<{at: number; color?: string; count?: number}> = ({
  at,
  color = COLORS.accent,
  count = 14,
}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 30) return null;
  const t = d / 30;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`a${i}`);
        const r = interpolate(t, [0, 1], [40, 260 + random(`r${i}`) * 120]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 12,
              height: 12,
              borderRadius: 6,
              background: color,
              opacity: 1 - t,
              transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${1 - t})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Kicker / chapter label                                              */
/* ------------------------------------------------------------------ */
export const Kicker: React.FC<{children: React.ReactNode; at?: number; color?: string}> = ({
  children,
  at = 0,
  color = COLORS.accent,
}) => (
  <Rise at={at} y={24}>
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '12px 26px',
        borderRadius: 999,
        background: `${color}22`,
        border: `1px solid ${color}55`,
        color,
        fontFamily: FONT.family,
        fontWeight: 700,
        fontSize: FONT.small,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}
    >
      <span style={{width: 10, height: 10, borderRadius: 5, background: color}} />
      {children}
    </div>
  </Rise>
);

/* ------------------------------------------------------------------ */
/* Smooth blinking caret opacity.                                      */
/* Per Remotion's typography skill: cursors should fade, not flash.    */
/* ------------------------------------------------------------------ */
export const useCaretOpacity = (blinkFrames = 16) => {
  const frame = useCurrentFrame();
  return interpolate(
    frame % blinkFrames,
    [0, blinkFrames / 2, blinkFrames],
    [1, 0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
};
