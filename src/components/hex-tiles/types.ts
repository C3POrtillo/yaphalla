export const CommunityLogos = {
  dog: 'Yaphalla Dog',
  cat: 'Yaphalla Cat',
  prydwen: 'Prydwen',
  radiant: 'Radiant',
  tea: 'TEA',
  // 'weirdos-club': "Weirdo's Club",
  'fight-club': 'Fight Club',
  vn: 'VN',
  'the-eight': 'TheEight',
  bloodletter: 'Bloodletter',
  sabs: 'Sabs',
  babao: 'Babao',
} as const;

export type CommunityLogos = keyof typeof CommunityLogos;

export const ModeChanges = {
  Dunlingr: ['spellbind', 'curelock'],
  Natsu: ['lightning', 'fire'],
} as const;

export type ModeChanges = keyof typeof ModeChanges;
