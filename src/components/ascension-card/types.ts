import type { Ascension } from '@/utils/types';

export const AscensionCardType = ['Hex', 'Card'] as const;
export type AscensionCardType = (typeof AscensionCardType)[number];

export const ExWeapon = [
  'None',
  ...Array(10)
    .fill(null)
    .map((_, i) => `+${45 - 5 * i}` as `+${number}`),
] as const;
export type ExWeapon = (typeof ExWeapon)[number];

export type StyleTypes = 'container' | 'inset';

export const FrameSet = new Set([
  'supreme',
  'supreme+',
  ...(Array(4)
    .fill(null)
    .map((_, i) => `paragon ${i + 1}`) as `paragon ${number}`[]),
  'crown',
] as const);
export type FrameSet = typeof FrameSet extends Set<infer T> ? T : never;

export const CardIcons = {
  Hex: 'akar-icons:hexagon-fill',
  Card: 'fa-solid:id-badge',
} as const;

type Adjustment = {
  bottom?: string;
  left?: string;
  size?: string;
};

export const ManualAdjustments = {
  Temesia: {
    bottom: '-bottom-2',
    size: 'w-34',
  },
  Ludovic: {
    bottom: '-bottom-4.5',
    size: 'w-29',
  },
  Alsa: {
    bottom: '-bottom-0.5',
    size: 'w-30',
  },
  Reinier: {
    bottom: 'bottom-1',
    size: 'w-28',
  },
  Phraesto: {
    left: '-left-6',
  },
} as Record<string, Adjustment>;

export const WeaponLimits: Partial<Record<Ascension, string>> = {
  'Mythic+': '+10',
  Supreme: '+15',
  'Supreme+': '+25',
  'Paragon 1': '+30',
  'Paragon 2': '+35',
  'Paragon 3': '+40',
  'Paragon 4': '+45',
  Crown: '+25',
} as const;

export const refineLabels = {
  '+30': 'R1',
  '+35': 'R2',
  '+40': 'R3',
  '+45': 'R4',
} as const;

export const charmsByColor = {
  blue: ['Focus', 'Glory', 'Resolute', 'Sturdy'],
  green: ['Healer', 'Recovering', 'Wizard'],
  indigo: ['Acute', 'Combat', 'Mystic', 'Ruthless'],
  orange: ['Balanced', 'Bloodlust', 'Cheetah'],
  purple: ['Arcane', 'Blast', 'Destructive'],
  red: ['Butcher', 'Reaper', 'Titanic'],
  teal: ['Gale', 'Overloaded', 'Swift'],
  white: ['Eagle', 'Energy', 'Insight', 'Sorcery'],
  yellow: ['Bear', 'Ironwall', 'Vigorous'],
} as const;

type CharmColor = keyof typeof charmsByColor;

export type Charm = 'None' | (typeof charmsByColor)[CharmColor][number];

export const colorByCharms = Object.fromEntries(
  Object.entries(charmsByColor).flatMap(([color, charms]) => charms.map(charm => [charm, color])),
) as Record<Charm, CharmColor>;
