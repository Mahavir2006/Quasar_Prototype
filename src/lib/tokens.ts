export const Z_INDEX = {
  content: 1,
  sticky: 10,
  sheet: 100,
  modal: 200,
  palette: 300,
  toast: 400,
  cursor: 500,
} as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1440,
  '3xl': 1920,
} as const;

export const SPACING = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
} as const;

export const BORDER_RADIUS = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  full: 9999,
} as const;

export const TRANSITION_DURATION = {
  fast: 150,
  base: 250,
  slow: 450,
  cinematic: 700,
} as const;

export const SHADOWS = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  glow: '0 0 24px rgb(255 138 0 / 0.12)',
  glowSubtle: '0 0 12px rgb(255 138 0 / 0.08)',
} as const;

export const COLORS = {
  bg: {
    0: '#09090B',
    1: '#0E0E11',
    2: '#151519',
    3: '#1C1C21',
  },
  line: 'rgb(255 255 255 / .07)',
  lineStrong: 'rgb(255 255 255 / .12)',
  ink: {
    1: '#F4F4F5',
    2: '#B4B4BC',
    3: '#8B8B94',
  },
  ember: {
    50: '#FFF1DD',
    200: '#FFD28A',
    300: '#FFB23E',
    500: '#FF8A00',
    600: '#FF6A00',
    800: '#7A3A00',
    950: '#2A1500',
  },
  semantic: {
    ok: '#5FBF8F',
    pend: '#D6B35A',
    block: '#E5676B',
    info: '#6E9BD1',
  },
} as const;

export const SKILL_STATE_COLORS = {
  CLAIMED: COLORS.ink[3],
  OBSERVED: COLORS.semantic.info,
  EVIDENCE_LINKED: COLORS.semantic.pend,
  VERIFIED: COLORS.semantic.ok,
  EXPIRED: COLORS.semantic.ok,
} as const;

export const AVATAR_HUES = [
  { h: 25, s: 55, l: 45 },
  { h: 35, s: 60, l: 42 },
  { h: 195, s: 55, l: 40 },
  { h: 210, s: 50, l: 45 },
  { h: 160, s: 45, l: 42 },
  { h: 140, s: 50, l: 40 },
  { h: 320, s: 45, l: 45 },
  { h: 280, s: 40, l: 42 },
  { h: 45, s: 55, l: 48 },
  { h: 15, s: 60, l: 40 },
  { h: 230, s: 50, l: 45 },
  { h: 10, s: 55, l: 38 },
] as const;

export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_HUES.length;
  const hue = AVATAR_HUES[index]!;
  return `hsl(${hue.h}, ${hue.s}%, ${hue.l}%)`;
}

export function getAvatarGradient(seed: string): string {
  const base = getAvatarColor(seed);
  const hslMatch = base.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (!hslMatch) return base;
  const h = parseInt(hslMatch[1]!, 10);
  const s = parseInt(hslMatch[2]!, 10);
  const l = parseInt(hslMatch[3]!, 10);
  return `linear-gradient(135deg, hsl(${h}, ${s}%, ${l}%), hsl(${(h + 30) % 360}, ${Math.min(s + 10, 80)}%, ${Math.max(l - 10, 20)}%))`;
}