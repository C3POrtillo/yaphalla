'use client';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useState } from 'react';

import type { ExWeapon } from '@/components/ascension-card/types';
import type { Ascension } from '@/utils/types';
import type { FC, ReactNode } from 'react';

import { useHeroData } from '@/components/ascension-card/HeroDataProvider';
import IconAscension from '@/components/ascension-card/IconAscension';
import IconCharm from '@/components/ascension-card/IconCharm';
import { refineLabels } from '@/components/ascension-card/types';
import Tooltip from '@/components/tooltip/Tooltip';
import TooltipToggle from '@/components/tooltip/TooltipToggle';
import { compareStrings, joinStrings } from '@/utils/utils';

interface InvestmentMenu {
  variant: 'ascension' | 'exWeapon' | 'charm';
  options: readonly (Ascension | ExWeapon | string)[];
  optionIcons: ReactNode[];
  callback: (data: string | number | boolean) => void;
}

const InvestmentMenu: FC<InvestmentMenu> = ({ variant, options, optionIcons, callback }) => {
  const { ascension, exWeapon, hasEx, charm } = useHeroData();
  const [isOpen, setOpen] = useState<boolean>(false);
  const exLabel = exWeapon in refineLabels ? refineLabels[exWeapon as keyof typeof refineLabels] : exWeapon;
  const isAscension = !compareStrings(variant, 'ascension');
  const isExWeapon = !compareStrings(variant, 'exWeapon');
  const exIsNoneOr0 = !compareStrings(exLabel, 'None') || !compareStrings(exLabel, '+0');
  const ascensionIsNone = !compareStrings(ascension, 'None');
  const isCharm = !compareStrings(variant, 'charm');
  const charmIsNone = !compareStrings(charm, 'None');
  const hideIcon = <Icon className="text-lg" icon="akar-icons:eye-slashed" />;
  const ignoreInvestment =
    ((isExWeapon && (exIsNoneOr0 || !hasEx)) || (isAscension && ascensionIsNone) || (isCharm && charmIsNone)) &&
    'export-ignore';

  if (options.length === 0) {
    return;
  }

  return (
    <div className={joinStrings('flex relative', ignoreInvestment)}>
      {!(isExWeapon && ascensionIsNone) && (
        <button
          className="cursor-pointer pointer-events-auto group input-tertiary rounded-sm p-0.5"
          onClick={() => {
            setOpen(!isOpen);
          }}
        >
          <div className={joinStrings('ascension-icon flex flex-row items-center justify-start h-8 text-xs')}>
            {isExWeapon && <span className="p-0.5 font-afk-journey font-thin">{exIsNoneOr0 ? hideIcon : exLabel}</span>}
            {isAscension && (ascensionIsNone ? hideIcon : <IconAscension src={ascension} size="h-8" />)}
            {isCharm && (charmIsNone ? hideIcon : <IconCharm src={charm} size="size-8" />)}
          </div>
        </button>
      )}
      {isOpen && (
        <TooltipToggle
          className="bottom-0 left-1/2 right-0 translate-y-full -translate-x-1/2 export-ignore"
          callback={() => setOpen(false)}
        >
          <div
            className={joinStrings(
              'gap-0.5 items-center justify-center',
              isAscension && 'min-w-28 grid grid-cols-8',
              isCharm && 'min-w-28 flex flex-row',
            )}
          >
            {options.map((option, i) => {
              let tooltipLabel: string =
                option in refineLabels ? refineLabels[option as keyof typeof refineLabels] : option;
              tooltipLabel = compareStrings(tooltipLabel, 'None') ? tooltipLabel : 'Hide';

              return (
                <button
                  key={`${option}-${i}`}
                  className="relative flex cursor-pointer pointer-events-auto input-tertiary rounded-sm size-full items-center justify-center group"
                  onClick={() => callback(option)}
                >
                  {compareStrings(option, 'None') ? optionIcons[i] : hideIcon}
                  <Tooltip className="text-xs bottom-0 translate-y-full !z-20">{tooltipLabel}</Tooltip>
                </button>
              );
            })}
          </div>
        </TooltipToggle>
      )}
    </div>
  );
};

export default InvestmentMenu;
