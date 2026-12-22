'use client';
import * as htmlToImage from 'html-to-image';
import { useState } from 'react';

import type { StyleTypes } from '@/components/ascension-card/types';
import type { FC } from 'react';

import AscensionHex from '@/components/ascension-card/AscensionHex';
import AscensionPortrait from '@/components/ascension-card/AscensionPortrait';
import DropdownMenu from '@/components/ascension-card/DropdownMenu';
import EditorInvestment from '@/components/ascension-card/EditorInvestment';
import { useHeroData } from '@/components/ascension-card/HeroDataProvider';
import ExportImage from '@/components/export-image/ExportImage';
import IconDetail from '@/components/hero/IconDetail';
import HexImage from '@/components/hex-tiles/HexImage';
import { UnitsByClass, UnitsByFaction } from '@/utils/types';
import { compareStrings, joinStrings } from '@/utils/utils';

export interface CardAscensionProps {
  styleType?: StyleTypes;
  cardClassName?: string | boolean;
  variant?: 'benchmark' | 'full';
}

const CardAscension: FC<CardAscensionProps> = ({ styleType = 'container', cardClassName, variant = 'full' }) => {
  const { hero, type, isExport, setExport, exportId } = useHeroData();
  const [hideExport, setHideExport] = useState<boolean>(false);
  const faction = UnitsByFaction[hero];
  const heroClass = UnitsByClass[hero];
  const isBenchmark = !compareStrings(variant, 'benchmark');

  return (
    <div
      className={joinStrings(
        !isBenchmark ? `${styleType}-primary` : 'w-full',
        'relative flex flex-col gap-1 justify-start items-center',
        cardClassName,
        hideExport && 'export-ignore',
      )}
    >
      <div
        className={joinStrings(
          'flex flex-row items-center gap-2 w-full justify-between',
          !isBenchmark && 'border-b-1 border-primary-750 pb-2',
        )}
      >
        <div className={joinStrings('inline-flex items-center', isBenchmark ? 'gap-1' : 'gap-2')}>
          <span
            className={joinStrings(
              'relative inline-flex flex-row align-middle',
              isBenchmark && 'group rounded-full overflow-hidden size-8 items-center justify-center',
            )}
          >
            <HexImage src={hero} path="unit" size={isBenchmark ? '2xs' : 'xs'} disabled={!isBenchmark} />
            {isBenchmark && (
              <button
                className={joinStrings(
                  'cursor-pointer pointer-events-auto absolute ring-3 ring-inset rounded-full size-8',
                  hideExport ? 'bg-black/50 ring-amber-500 group-hover:bg-black/20' : 'ring-amber-300',
                )}
                onClick={() => {
                  setHideExport(!hideExport);
                }}
              />
            )}
          </span>
          {!isBenchmark ? <h2 className="text-lg">{hero}</h2> : <EditorInvestment />}
        </div>
        {!isBenchmark && (
          <div className="inline-flex align-base gap-2">
            <IconDetail src={faction} />
            <IconDetail src={heroClass} />
          </div>
        )}
      </div>
      {!isBenchmark && (
        <>
          <div className="flex flex-row gap-2 items-center grow">
            <DropdownMenu />
            {compareStrings(type, 'Hex') ? <AscensionPortrait /> : <AscensionHex />}
          </div>
          <div className="w-full pt-1">
            <ExportImage
              selected={isExport}
              getImage={async () => {
                setExport(true);
                const ascensionDiv = document.getElementById(exportId);
                if (!ascensionDiv) {
                  return false;
                }
                const image = await htmlToImage.toPng(ascensionDiv, { pixelRatio: 1 });

                return image;
              }}
              onClick={() => {
                setExport(false);
              }}
              size="sm"
              hasContainer={false}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default CardAscension;
