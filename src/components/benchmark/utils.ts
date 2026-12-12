import { UnitsByFaction } from '@/utils/types';

export const cycle = <T>(values: readonly T[], current: T, { reverse = false }: { reverse?: boolean } = {}) => {
  const i = values.indexOf(current);
  if (reverse) {
    if (i === 0) {
      return values[values.length - 1];
    }

    return values[i - 1];
  }
  if (i === values.length - 1) {
    return values[0];
  }

  return values[i + 1];
};

export const getFactionPriorityOrder = (unit: string) => {
  switch (UnitsByFaction[unit]) {
    case 'Lightbearer':
      return 4;
    case 'Wilder':
      return 5;
    case 'Mauler':
      return 6;
    case 'Graveborn':
      return 7;
    case 'Celestial':
      return 2;
    case 'Hypogean':
      return 3;
    case 'Dimensional':
      return 1;
    default:
      return 0;
  }
};
