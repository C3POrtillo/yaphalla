import { useState } from 'react';

import type { FC } from 'react';

import IconAscension from '@/components/ascension-card/IconAscension';
import { BenchmarkSuffixes } from '@/components/benchmark/types';
import { cycle } from '@/components/benchmark/utils';
import IconDetail from '@/components/hero/IconDetail';
import Text from '@/components/inputs/text/Text';
import Tooltip from '@/components/tooltip/Tooltip';
import { Ascension, Difficulties } from '@/utils/types';
import { compareStrings, joinStrings, kebabCase } from '@/utils/utils';

interface BenchmarkValue {
  id: string | number;
  defaultAscension?: Ascension;
}

const BenchmarkValue: FC<BenchmarkValue> = ({ id, defaultAscension = 'Supreme+' }) => {
  const [difficulty, setDifficulty] = useState<Difficulties>('Endless');
  const difficulties = Difficulties.filter(data => data !== 'Ravaged Realm');
  const [ascension, setAscension] = useState<Ascension>(defaultAscension);
  const ascensions = Ascension.filter(data => data.includes('Paragon') || !compareStrings(data, 'Supreme+'));
  const [suffix, setSuffix] = useState<BenchmarkSuffixes>('M');
  const [value, setValue] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [resonance, setResonance] = useState<string>('240');
  const buttonClasses =
    'group flex items-center justify-center absolute hover:brightness-125 cursor-pointer pointer-events-auto z-10';

  return (
    <div className={joinStrings('flex flex-col gap-0.5', !value && 'export-ignore')}>
      <div className="flex flex-row items-center gap-2">
        <div className="relative flex flex-row items-center ml-4 mr-2 w-32">
          <button
            className={joinStrings(buttonClasses, 'left-0 -translate-x-1/4 w-8')}
            onClick={() => {
              setDifficulty(cycle(difficulties, difficulty));
            }}
            onContextMenu={e => {
              if (e.shiftKey) {
                return;
              }

              e.preventDefault();
              setDifficulty(cycle(difficulties, difficulty, { reverse: true }));
            }}
          >
            <IconDetail src={difficulty} className="w-full" />
            <Tooltip className="text-xs bottom-0 translate-y-full">
              <span>{difficulty}</span>
            </Tooltip>
          </button>
          <div
            className={joinStrings('flex flex-row px-5 ml-2 benchmark w-32 gap-1', ascension && kebabCase(ascension))}
          >
            <Text
              id={`value-${id}`}
              className={joinStrings(
                'font-afk-journey font-thin items-center justify-center pb-1 w-18 text-right placeholder:text-xs',
              )}
              label="Benchmark"
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Benchmark"
              value={value}
              setState={setValue}
              variant="transparent"
              maxLength={7}
              hideLabel
            />
            <button
              className="flex font-afk-journey font-thin cursor-pointer pointer-events-auto input-tertiary rounded-sm"
              onClick={() => {
                setSuffix(cycle(BenchmarkSuffixes, suffix));
              }}
              onContextMenu={e => {
                if (e.shiftKey) {
                  return;
                }

                e.preventDefault();
                setSuffix(cycle(BenchmarkSuffixes, suffix, { reverse: true }));
              }}
            >
              <span className="px-0.5 min-w-5 text-left">{suffix}</span>
            </button>
          </div>
          <button
            className={joinStrings(buttonClasses, 'right-0 translate-x-full')}
            onClick={() => {
              setAscension(cycle(ascensions, ascension));
            }}
            onContextMenu={e => {
              if (e.shiftKey) {
                return;
              }

              e.preventDefault();
              setAscension(cycle(ascensions, ascension, { reverse: true }));
            }}
          >
            <IconAscension src={ascension} size="h-8" />
            <Tooltip className="text-xs bottom-0 translate-y-full">
              <span>{ascension}</span>
            </Tooltip>
          </button>
        </div>
        <div
          className={joinStrings(
            'flex flex-row items-center font-afk-journey font-thin text-xs gap-0.5 resonance bg-stone-800/50 pl-1 py-0.5 w-22 ',
            !resonance && 'export-ignore',
          )}
        >
          <IconDetail src="baseline_level" size="sm" />
          <span>Lvl.</span>
          <Text
            className="text-xs flex w-full resonance !rounded-tl-none"
            label="Resonance"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="#"
            value={resonance}
            setState={setResonance}
            variant="transparent"
            maxLength={4}
            hideLabel
          />
        </div>
      </div>
      <Text
        id={`name-${id}`}
        className={joinStrings('ml-6 text-sm', !name && 'export-ignore')}
        label="Name"
        type="text"
        placeholder="Name"
        value={name}
        setState={setName}
        variant="transparent"
        hideLabel
      />
    </div>
  );
};

export default BenchmarkValue;
