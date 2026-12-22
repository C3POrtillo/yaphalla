'use client';
import { useState } from 'react';

import type { HeroSkill } from '@/components/hero/types';
import type { FC } from 'react';

import ParserSkill from '@/components/hero/ParserSkill';
import { Label, SkillMap } from '@/components/hero/types';
import { getBaseUnlock, getLevelUnlock } from '@/components/hero/utils';
import Toggle from '@/components/inputs/toggle/Toggle';
import { PhantimalSet } from '@/utils/types';

interface CardSkillProps extends HeroSkill {
  hero: string;
  isNPC?: boolean;
}

const CardSkill: FC<CardSkillProps> = ({
  hero,
  DisplayName,
  DisplaySlot,
  UnlockLevel,
  SimpleDescription,
  Levels,
  CD,
  InitCD,
  isNPC,
  ...props
}) => {
  const [isFull, setFull] = useState<boolean>(true);
  const isNPCorPhantimal = isNPC || PhantimalSet.has(hero);
  const hasLabel = !isNPCorPhantimal && Label.has(DisplaySlot);
  const slot = isNPC ? undefined : DisplaySlot;
  const { baseUnlock, classUnlock } = getBaseUnlock(DisplaySlot, UnlockLevel || 1, PhantimalSet.has(hero));
  const heroLabel = hasLabel && <span className="text-tertiary-600">{SkillMap[DisplaySlot - 1]}</span>;
  const bossLabel = isNPC && (
    <span className="text-tertiary-600">{DisplaySlot === 1 ? 'Ultimate' : `Skill ${DisplaySlot}`}</span>
  );

  return (
    <div className="container-transparent overflow-hidden !p-0 size-full">
      <div className="flex flex-col size-full max-h-100 overflow-auto scroll-bar-auto scroll-bar-thin !px-1 py-2">
        <span className="text-xs lg:text-sm">
          {heroLabel || bossLabel}
          {hasLabel && ' - '}
          {!isNPC && baseUnlock && (
            <span className="text-neutral-400 text-xs lg:text-sm">
              Unlocks at <span className={classUnlock}>{baseUnlock}</span>
            </span>
          )}
        </span>
        <div className="flex flex-row items-end justify-between pb-1 border-b-2 border-tertiary-600">
          <h3 className="font-medium">{DisplayName}</h3>
          <Toggle
            value={`${hero}-${DisplayName}`}
            variant="switch"
            disableLabel="Lite"
            activeLabel="Full"
            hierarchy="tertiary"
            defaultChecked={isFull}
            onChange={e => {
              setFull(e.target.checked);
            }}
          />
        </div>
        {(!!CD || !!InitCD) && (
          <div className="flex flex-row gap-1 pb-1 border-b-2 border-primary-750 mt-1 pb-0.5 justify-between text-sm">
            {!!CD && (
              <span>
                <span className="text-neutral-400">Cooldown:</span> {CD}s
              </span>
            )}
            {
              <span>
                {!!InitCD && (
                  <>
                    <span className="text-neutral-400">Initial Cooldown:</span>
                    {` ${InitCD}s`}
                  </>
                )}
              </span>
            }
          </div>
        )}
        <div>
          {isFull ? (
            <ParserSkill hero={hero} hasLine={!!Levels?.length} {...props} DisplaySlot={slot} />
          ) : (
            <p className="flex flex-col my-1 input-secondary size-sm !cursor-auto !text-white text-base">
              {SimpleDescription}
            </p>
          )}
        </div>
        {isFull && Levels && (
          <div className="grow">
            {Levels?.map(({ DisplayLevel, UnlockLevel: unlock, ...level }, i) => {
              const prefix = getLevelUnlock(DisplaySlot, DisplayLevel!, unlock, isNPC, PhantimalSet.has(hero));
              const prefixSpan = <span className="text-neutral-400 text-xs">{`${prefix}\n`}</span>;

              return (
                <ParserSkill
                  key={DisplayLevel}
                  hero={hero}
                  {...level}
                  prefix={prefixSpan}
                  hasLine={i < Levels.length - 1}
                  DisplaySlot={slot}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CardSkill;
