export const colors = {
  lavender: '#EDE5DB',
  lavenderLight: '#F6F1EB',
  lilac: '#CDA882',
  grape: '#9A6C45',
  grapeDark: '#6F4C2E',
  blush: '#F5D9D6',
  blushLight: '#FBEDEB',
  coral: '#E2554D',
  coralDark: '#B23B34',
  peach: '#EE9A4D',
  peachLight: '#FCEEDF',
  peachDark: '#9A5718',
  butter: '#F2DFA7',
  butterLight: '#FBF4E1',
  sage: '#8DB487',
  sageLight: '#E7F0E4',
  sageDark: '#44703F',
  sky: '#8FB3DE',
  skyLight: '#E8F0FA',
  skyDark: '#3F6FA8',
  iris: '#A795E6',
  irisLight: '#EEEAFA',
  irisDark: '#6A52C7',
  cream: '#F8F5F1',
  white: '#FFFFFF',
  cocoa: '#7A6D64',
  ink: '#2B2420',
  mist: '#ECE5DE',
} as const;

export const gradients = {
  primary: ['#A87A50', '#8C613C'] as const,
  sunset: ['#F7DCC0', '#EFB48A'] as const,
  dream: [colors.grape, colors.grapeDark] as const,
  candy: [colors.blushLight, colors.lavender] as const,
  meadow: [colors.butterLight, colors.sageLight] as const,
} as const;

export const shadow = {
  card: { boxShadow: '0px 6px 18px rgba(120, 88, 56, 0.08)' },
  raised: { boxShadow: '0px 10px 24px rgba(120, 88, 56, 0.18)' },
  soft: { boxShadow: '0px 2px 8px rgba(43, 36, 32, 0.06)' },
} as const;

export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = (v: number) => {
    const t = amount < 0 ? 0 : 255;
    const p = Math.abs(amount);
    return Math.round((t - v) * p + v);
  };
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
