import type { UnitDivData } from '@/components/hero-grid/types';
import type { Hero, Phantimal } from '@/utils/types';

import {
  ArtifactHeroes,
  CurrentSeason,
  DevHeroes,
  HexHeroes,
  OtherHeroes,
  Phantimals,
  SortedHeroes,
} from '@/utils/types';
import { compareStrings } from '@/utils/utils';

export const getRowCount = ({ isXxxlScreen, isXxlScreen, isXlScreen, isMdScreen }: Record<string, boolean>) => {
  if (isXxxlScreen) {
    return 16;
  }
  if (isXxlScreen) {
    return 12;
  }
  if (isXlScreen) {
    return 8;
  }
  if (isMdScreen) {
    return 8;
  }

  return 7;
};

export const SeasonalPhantimals = (() =>
  Object.entries(Phantimals[CurrentSeason]).flatMap(([faction, phantimal]) => {
    if (!Array.isArray(phantimal)) {
      return {
        ...phantimal,
        faction,
      } as Phantimal;
    }

    return phantimal.map(
      item =>
        ({
          ...item,
          faction,
        }) as Phantimal,
    );
  }))();

export const getUnits = (variant = 0): Hero[] => {
  switch (variant) {
    case 3:
      return [...HexHeroes, ...DevHeroes];
    case 2:
      return ArtifactHeroes;
    case 1:
      return [...OtherHeroes, ...SeasonalPhantimals];
    default:
      return [...SortedHeroes, ...SeasonalPhantimals];
  }
};

export const getFormattedUnits = (mediaQueries: Record<string, boolean>, data: Hero[]) => {
  const result: UnitDivData[] = [];
  const baseLength = getRowCount(mediaQueries);
  let index = 0;
  let rowParity = 1;

  while (index < data.length) {
    if (index >= data.length) {
      break;
    }
    const length = baseLength + (rowParity === 1 ? 0 : -1);
    const tiles = data.slice(index, index + length);
    result.push({ offset: rowParity > 0 ? '' : 'pl-8', tiles });
    rowParity *= -1;
    index += length;
  }

  return result;
};

export const hasUnit = (currentUnit: string | Set<string>, unit: string) => {
  switch (typeof currentUnit) {
    case 'string':
      return !compareStrings(currentUnit, unit);
    default:
      return currentUnit.has(unit);
  }
};
