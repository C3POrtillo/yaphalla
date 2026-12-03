import { Icon } from '@iconify/react/dist/iconify.js';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { FC } from 'react';

import HeroFilter from '@/components/hero-filter/HeroFilter';
import HeroButtons from '@/components/hero-grid/HeroButtons';
import Button from '@/components/inputs/button/Button';
import Toggle from '@/components/inputs/toggle/Toggle';
import Tooltip from '@/components/tooltip/Tooltip';
import useHeroFilters from '@/utils/useHeroFilters';
import { compareStrings, generateCookies, getCookie, isDevMode, setCookie } from '@/utils/utils';

export interface HeroGridProps {
  allUnits?: Set<string> | false;
  currentUnit: string | false | undefined;
  disabled?: boolean;
  onClick: (unit: string, sameUnit: boolean) => void;
}

const HeroGrid: FC<HeroGridProps> = ({ disabled, ...props }) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const isDev = isDevMode(searchParams);
  const [variant, setVariant] = useState<number>(0);
  const [isHighlight, setHighlight] = useState<boolean>(true);
  const filterProps = useHeroFilters();

  useEffect(() => {
    const loadCookies = async () => {
      Object.entries({
        highlight: setHighlight,
      }).forEach(([key, set]) => {
        const cookie = getCookie(`yapgrid-${key}`);
        if (cookie) {
          if (!compareStrings(cookie, 'undefined')) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            set(undefined as any);
          } else {
            set(Boolean(Number(cookie)));
          }
        }
      });
      setLoaded(true);
    };
    loadCookies();
  }, []);

  useEffect(() => {
    const saveCookies = async () => {
      if (!loaded) {
        return;
      }
      generateCookies(
        {
          highlight: isHighlight,
        },
        'yapgrid',
      ).forEach(cookie => {
        setCookie(cookie);
      });
    };
    saveCookies();
  }, [isHighlight]);

  const tooltip = (
    <Tooltip className="text-left font-medium text-base bottom-0 translate-y-full left-1/2 -translate-x-1/2">
      <span className="text-xs">Right click Hero to open skills page</span>
    </Tooltip>
  );

  const unitOptions = (
    <div className="flex flex-row gap-1 items-center">
      <span className="relative group text-white hover:text-tertiary-400">
        <Icon icon="mdi:question-mark-circle-outline" />
        {tooltip}
      </span>
      <Toggle
        defaultChecked={isHighlight}
        value="Highlight"
        onChange={() => {
          setHighlight(!isHighlight);
        }}
      />
      {['Units', 'Other', isDev && 'Artifacts', isDev && 'Tiles']
        .map(
          (label, i) =>
            label && (
              <Button
                key={label}
                size="sm"
                className="!px-2 !py-0.5"
                selected={variant === i}
                hasActiveBorder
                hierarchy="primary"
                onClick={() => setVariant(i)}
              >
                {label}
              </Button>
            ),
        )
        .reverse()}
    </div>
  );

  return (
    <div className="container-primary w-full flex flex-col grow gap-2 p-2 max-h-fit">
      <HeroFilter {...filterProps}>{unitOptions}</HeroFilter>
      <div className="inset-black scroll-bar-thin scroll-bar-auto relative flex grow flex-row justify-center min-h-[41rem] max-h-[41rem] overflow-auto">
        <div className="z-10 flex flex-row flex-wrap p-4 pt-8 h-max mb-2 w-full">
          <HeroButtons disabled={disabled} variant={variant} isHighlight={isHighlight} {...filterProps} {...props} />
        </div>
      </div>
    </div>
  );
};

export default HeroGrid;
