// Design tokens reverse-engineered from the DecodingYT motion-graphics style.
// Flat, high-contrast, near-black canvas + one hot accent + soft cards.

export const COLORS = {
  bg: '#0E0F13',
  bgSoft: '#15171D',
  card: '#1C1F27',
  cardHi: '#242833',
  stroke: 'rgba(255,255,255,0.10)',
  text: '#FFFFFF',
  textDim: 'rgba(255,255,255,0.62)',
  accent: '#FF3B30', // YouTube red
  accentSoft: 'rgba(255,59,48,0.16)',
  good: '#2BD97C',
  goodSoft: 'rgba(43,217,124,0.16)',
  bad: '#FF5A5F',
  warn: '#FFC53D',
  blue: '#4C8DFF',
};

export const FONT = {
  family: '"Poppins", "Inter", system-ui, sans-serif',
  // Type scale (1920x1080)
  h1: 108,
  h2: 76,
  h3: 54,
  body: 38,
  small: 28,
};

export const LAYOUT = {
  width: 1920,
  height: 1080,
  pad: 140,
  radius: 28,
};

export const FPS = 30;

// Signature spring: snappy, tiny overshoot. Used for every element entrance.
export const POP = {damping: 14, stiffness: 190, mass: 0.7};
export const SOFT = {damping: 20, stiffness: 110, mass: 0.9};
