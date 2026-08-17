// Data-viz palette (light mode only — this app has no dark mode) per the dataviz skill's
// validated default: fixed categorical order for identity, one hue for magnitude, and the
// reserved status pair for gain/loss. Do not reorder CATEGORICAL or reuse STATUS for series.

export const CATEGORICAL = [
  '#2a78d6', // 1 blue
  '#eb6834', // 2 orange
  '#1baf7a', // 3 aqua
  '#eda100', // 4 yellow
  '#e87ba4', // 5 magenta
  '#008300', // 6 green
  '#4a3aa7', // 7 violet
  '#e34948', // 8 red
] as const;

export const SEQUENTIAL_BLUE = {
  100: '#cde2fb',
  200: '#9ec5f4',
  300: '#6da7ec',
  400: '#3987e5',
  450: '#2a78d6',
  500: '#256abf',
  600: '#184f95',
  700: '#0d366b',
} as const;

export const STATUS = {
  good: '#0ca30c',
  warning: '#fab219',
  serious: '#ec835a',
  critical: '#d03b3b',
} as const;

export const DELTA_TEXT = {
  positive: '#006300',
  negative: '#d03b3b',
} as const;

export const CHART_INK = {
  surface: '#fcfcfb',
  primary: '#0b0b0b',
  secondary: '#52514e',
  muted: '#898781',
  gridline: '#e1e0d9',
  baseline: '#c3c2b7',
} as const;

/** Fixed-order categorical color for a series index — fold anything past 8 into "Other". */
export function categoricalColor(index: number): string {
  return CATEGORICAL[index % CATEGORICAL.length];
}
