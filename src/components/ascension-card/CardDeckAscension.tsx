'use client';
import type { CardAscensionProps } from '@/components/ascension-card/CardAscension';
import type { FC, PropsWithChildren } from 'react';

import CardAscension from '@/components/ascension-card/CardAscension';
import { HeroDataProvider } from '@/components/ascension-card/HeroDataProvider';
import { unitCanBeInvested } from '@/components/ascension-card/utils';
import HeroFilter from '@/components/hero-filter/HeroFilter';
import { filterHero } from '@/components/hero-filter/utils';
import { SortedHeroes } from '@/utils/types';
import useHeroFilters from '@/utils/useHeroFilters';
import { compareStrings, joinStrings, kebabCase } from '@/utils/utils';

interface CardDeckAscensionProps extends PropsWithChildren, CardAscensionProps {
  label?: string;
  units?: Set<string>;
  hasLabel?: boolean;
}

const CardDeckAscension: FC<CardDeckAscensionProps> = ({ units, hasLabel, label, styleType, variant = 'full' }) => {
  const { filters, ...filterProps } = useHeroFilters();
  const { regexSearch } = filters;
  const { filterClass, filterFaction } = filterProps;
  const isInset = !compareStrings(styleType || '', 'inset');
  const isBenchmark = !compareStrings(variant, 'benchmark');
  const isTeam = !!units?.size;
  const isAllHeroes = !isTeam && !isBenchmark;

  return (
    <div
      id={label ? kebabCase(label) : undefined}
      className={joinStrings(
        isInset && 'container-primary',
        isBenchmark && 'h-min',
        'flex flex-col gap-2 items-center justify-start',
      )}
    >
      {isAllHeroes && (
        <div className="container-primary w-full">
          <HeroFilter className="h-full" {...filterProps} />
        </div>
      )}

      {hasLabel && <h2 className="text-lg w-full text-center">{label}</h2>}
      <div
        className={joinStrings(
          'gap-2 size-full',
          !isBenchmark ? 'flex flex-row flex-wrap justify-center' : 'grid grid-cols-1 w-22',
        )}
      >
        {isAllHeroes &&
          SortedHeroes?.filter(({ hero }) => unitCanBeInvested(hero)).map((heroData, i) => {
            const { hero } = heroData;
            const { matchesClass, matchesDamage, matchesFaction, matchesTier, validSearch } = filterHero(
              heroData,
              filters,
            );
            const noFilter = [filterClass, filterFaction].every(item => item === undefined);
            const withFilter =
              (matchesClass && matchesDamage && matchesFaction && matchesTier) || (!!regexSearch && validSearch);
            const showCard = noFilter ? validSearch : withFilter;

            return (
              <HeroDataProvider key={`${hero}-${i}`} id={`invest-${i}`} hero={hero} save>
                <CardAscension styleType={styleType} cardClassName={!showCard && 'hidden'} variant={variant} />
              </HeroDataProvider>
            );
          })}
        {isTeam &&
          Array.from(units, (hero, i) => (
            <HeroDataProvider key={`${hero}-${i}`} id={!hasLabel && label ? label : i} hero={hero} save>
              <CardAscension styleType={styleType} variant={variant} />
            </HeroDataProvider>
          ))}
      </div>
    </div>
  );
};

export default CardDeckAscension;
