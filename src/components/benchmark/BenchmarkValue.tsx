import { useState } from 'react';

import type { FC } from 'react';

import IconAscension from '@/components/ascension-card/IconAscension';
import { cycle } from '@/components/benchmark/utils';
import IconDetail from '@/components/hero/IconDetail';
import Text from '@/components/inputs/text/Text';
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
  const [value, setValue] = useState<string>('');
  const [author, setAuthor] = useState<string>('');
  const [resonance, setResonance] = useState<string>('240');

  return (
    <div className={joinStrings('flex flex-col gap-0.5', !value && 'export-ignore')}>
      <div className="flex flex-row items-center gap-2">
        <div className="relative flex flex-row items-center ml-4 mr-2 w-32">
          <button
            className="absolute left-0 -translate-x-1/2 w-8 hover:brightness-125 cursor-pointer pointer-events-auto z-10"
            onClick={() => {
              setDifficulty(cycle(difficulties, difficulty));
            }}
          >
            <IconDetail src={difficulty} className="w-full" />
          </button>
          <Text
            id={`value-${id}`}
            className={joinStrings(
              'font-afk-journey font-thin px-3 pb-1 ml-2 benchmark items-center justify-center',
              ascension && kebabCase(ascension),
            )}
            label="Benchmark"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Damage"
            value={value}
            setState={setValue}
            variant="transparent"
            hideLabel
          />
          <button
            className="absolute right-0 translate-x-1/2 hover:brightness-125 cursor-pointer pointer-events-auto z-10"
            onClick={() => {
              setAscension(cycle(ascensions, ascension));
            }}
          >
            <IconAscension src={ascension} size="h-8" />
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
            className="text-xs flex w-full"
            label="Resonance"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="#"
            value={resonance}
            setState={setResonance}
            variant="transparent"
            hideLabel
          />
        </div>
      </div>
      <Text
        id={`author-${id}`}
        className={joinStrings('ml-6 text-sm', !author && 'export-ignore')}
        label="Author"
        type="text"
        placeholder="Author"
        value={author}
        setState={setAuthor}
        variant="transparent"
        hideLabel
        maxLength={4}
      />
    </div>
  );
};

export default BenchmarkValue;
