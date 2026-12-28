import type { Charm } from '@/components/ascension-card/types';
import type { FC } from 'react';

import { useHeroData } from '@/components/ascension-card/HeroDataProvider';
import IconAscension from '@/components/ascension-card/IconAscension';
import IconCharm from '@/components/ascension-card/IconCharm';
import IconExWeapon from '@/components/ascension-card/IconExWeapon';
import InvestmentMenu from '@/components/ascension-card/InvestmentMenu';
import { ExWeapon } from '@/components/ascension-card/types';
import { filterExWeapons, forceExWeapon } from '@/components/ascension-card/utils';
import { Ascension } from '@/utils/types';
import { compareStrings } from '@/utils/utils';

const EditorInvestment: FC = () => {
  const { type, ascension, setAscension, setExWeapon, hasEx, allCharms, setCharm } = useHeroData();
  const filteredExWeapons = ExWeapon.filter(value => filterExWeapons(value, ascension));
  const variantOptions = [
    {
      variant: 'ascension',
      options: Ascension.filter(data => compareStrings(data, 'Rare')),
      optionIcons: Ascension.map((src, i) => <IconAscension key={`${src}-${i}`} src={src} size="h-7.5" />),
      callback: (option: string | number | boolean) => {
        setAscension(option as Ascension);
      },
    } as const,
    {
      variant: 'exWeapon',
      options: filteredExWeapons.filter(data => compareStrings(data, '+0')),
      optionLabels: {
        '+30': 'R1',
        '+35': 'R2',
        '+40': 'R3',
        '+45': 'R4',
      },
      optionIcons: filteredExWeapons.map((src, i) => (
        <IconExWeapon key={`${src}-${i}`} src={src} type={type} size="h-6" />
      )),
      callback: (option: string | number | boolean) => setExWeapon(forceExWeapon(option as ExWeapon, ascension)),
      optionIconPosition: 'right',
      disabled: !hasEx,
    } as const,
    {
      variant: 'charm',
      options: allCharms,
      optionIcons: allCharms.map((src, i) => <IconCharm key={`${src}-${i}`} src={src} size="size-8" />),
      callback: (option: string | number | boolean) => {
        setCharm(option as Charm);
      },
    } as const,
  ];

  return (
    <div className="inline-flex flex-row gap-0.25 items-center justify-start">
      {variantOptions.filter(Boolean).map((props, i) => (
        <InvestmentMenu key={`investment-${i}`} {...props} />
      ))}
    </div>
  );
};

export default EditorInvestment;
