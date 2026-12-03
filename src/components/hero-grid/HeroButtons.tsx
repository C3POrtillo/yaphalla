'use client';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';

import type { HeroGridProps } from '@/components/hero-grid/HeroGrid';
import type { UnitDivData } from '@/components/hero-grid/types';
import type { Faction, HeroClass } from '@/utils/types';
import type { Filters } from '@/utils/useHeroFilters';
import type { DragEvent, FC } from 'react';

import { filterHero } from '@/components/hero-filter/utils';
import HeroTooltip from '@/components/hero-grid/HeroTooltip';
import { getFormattedUnits, getUnits, hasUnit } from '@/components/hero-grid/utils';
import ButtonTile from '@/components/hex-tiles/ButtonTile';
import { getPath } from '@/components/hex-tiles/utils';
import { HeroPairMap, HeroSet } from '@/utils/pathsHeroes';
import { PhantimalSet } from '@/utils/types';
import { joinStrings } from '@/utils/utils';

interface HeroButtonProps extends HeroGridProps {
  variant: number;
  filters: Filters;
  filterFaction: Faction | undefined;
  filterClass: HeroClass | undefined;
  filterSearch: string;
  isHighlight: boolean;
}

const HeroButtons: FC<HeroButtonProps> = ({
  variant = 0,
  filterFaction,
  filterClass,
  filters,
  allUnits,
  currentUnit,
  disabled,
  onClick,
  isHighlight = true,
}) => {
  const isMdScreen = useMediaQuery({ query: '(min-width: 768px)' });
  const isXlScreen = useMediaQuery({ query: '(min-width: 1280px)' });
  const isXxlScreen = useMediaQuery({ query: '(min-width: 1440px)' });
  const isXxxlScreen = useMediaQuery({ query: '(min-width: 2560px)' });
  const [formattedUnits, setFormattedUnits] = useState<UnitDivData[]>([]);
  const { regexSearch } = filters;

  useEffect(() => {
    const filteredUnits = getUnits(variant)
      .filter(heroData => {
        if (isHighlight) {
          return true;
        }
        const { matchesClass, matchesFaction, validSearch } = filterHero(heroData, filters);
        const isValid =
          filterFaction === undefined && filterClass === undefined
            ? validSearch
            : (matchesFaction && matchesClass) || (!!regexSearch && validSearch);
        
        return isValid;
      })
      .sort((a, b) => {
        const { validSearch: searchA } = filterHero(a, filters);
        const { validSearch: searchB } = filterHero(b, filters);
        let sortValue = 0;
        if (searchA) {
          sortValue = -1;
        }
        if (searchB) {
          sortValue = 1;
        }

        return sortValue;
      });

    setFormattedUnits(getFormattedUnits({ isMdScreen, isXlScreen, isXxlScreen, isXxxlScreen }, filteredUnits));
  }, [isMdScreen, isXlScreen, isXxlScreen, isXxxlScreen, variant, isHighlight, filters]);

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, hero: string, sameUnit: boolean) => {
    e.dataTransfer.setData('application/hero', JSON.stringify({ hero, sameUnit }));
    e.dataTransfer.effectAllowed = 'move';
  };

  return formattedUnits.map(({ offset, tiles }, i) => (
    <div key={i} className={joinStrings('-mt-4 flex flex-row', offset)}>
      {tiles.map(heroData => {
        const { hero } = heroData;
        const { matchesClass, matchesFaction, validSearch } = filterHero(heroData, filters);
        const path = getPath(hero);
        const inAllUnits = !!allUnits && hasUnit(allUnits, hero);
        const sameUnit = !!currentUnit && hasUnit(currentUnit, hero);

        const isValid =
          filterFaction === undefined && filterClass === undefined
            ? validSearch
            : (matchesFaction && matchesClass) || (!!regexSearch && validSearch);

        return (
          <ButtonTile
            key={hero}
            src={hero}
            ariaLabel={hero}
            // selected={sameUnit}
            path={path}
            size="sm"
            disabled={disabled}
            disabledOverlay={!isValid || inAllUnits || sameUnit}
            tooltip={<HeroTooltip {...heroData} />}
            onClick={() => onClick(hero, sameUnit)}
            draggable={isValid && !inAllUnits}
            onDragStart={e => handleDragStart(e, hero, sameUnit)}
            onContextMenu={e => {
              if (e.shiftKey) {
                return;
              }

              e.preventDefault();

              const target = HeroPairMap[hero] || (HeroSet.has(hero) || PhantimalSet.has(hero) ? hero : null);
              if (target) {
                window.open(`/heroes/${encodeURIComponent(target)}`, '_blank');
              }
            }}
          />
        );
      })}
    </div>
  ));
};

export default HeroButtons;
