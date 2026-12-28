import { createContext, useContext, useEffect, useState } from 'react';

import type { AscensionCardType, Charm, ExWeapon } from '@/components/ascension-card/types';
import type { Ascension } from '@/utils/types';
import type { Dispatch, FC, PropsWithChildren, SetStateAction } from 'react';

import { enableExWeapon, forceExWeapon } from '@/components/ascension-card/utils';
import CachedAPIData from '@/utils/cachedAPIData';
import { compareStrings } from '@/utils/utils';

interface HeroDataProviderProps extends PropsWithChildren {
  id: number | string;
  hero: string;
  save?: boolean;
}

interface HeroDataContextType {
  id: number | string;
  hero: string;
  exportId: string;
  type: AscensionCardType;
  setType: Dispatch<SetStateAction<AscensionCardType>>;
  ascension: Ascension;
  setAscension: Dispatch<SetStateAction<Ascension>>;
  exWeapon: ExWeapon;
  setExWeapon: Dispatch<SetStateAction<ExWeapon>>;
  isExport: boolean;
  setExport: Dispatch<SetStateAction<boolean>>;
  hasEx: boolean;
  allCharms: Charm[];
  charm: Charm;
  setCharm: Dispatch<SetStateAction<Charm>>;
}

const HeroDataContext = createContext<HeroDataContextType | undefined>(undefined);

export const HeroDataProvider: FC<HeroDataProviderProps> = ({ id, hero, children, save }) => {
  const cachedAPIData = CachedAPIData[hero as keyof typeof CachedAPIData];
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isExport, setExport] = useState<boolean>(false);
  const [type, setType] = useState<AscensionCardType>('Card');
  const [ascension, setAscension] = useState<Ascension>('Supreme+');
  const [exWeapon, setExWeapon] = useState<ExWeapon>('+5');
  const [charm, setCharm] = useState<Charm>('None');
  const hasEx = enableExWeapon(ascension);
  const allCharms: Charm[] = (() => {
    if (!('charms' in cachedAPIData)) {
      return [];
    }

    const charms = cachedAPIData.charms
      .filter(data => data.endsWith('VI'))
      .map(data => data.split(' ')[0] as Charm)
      .sort((a, b) => compareStrings(a, b));

    if (charms.length === 0) {
      return [];
    }

    return ['None', ...charms];
  })();
  const exportId = `${id}-${hero}`;

  useEffect(() => {
    setExWeapon(forceExWeapon(exWeapon, ascension));
  }, [ascension]);

  useEffect(() => {
    if (!save) {
      return;
    }

    const loadStorage = () => {
      Object.entries({
        type: setType,
        ascension: setAscension,
        exWeapon: setExWeapon,
      }).forEach(([key, set]) => {
        const value = localStorage.getItem(`${exportId}-${key}`);

        if (value !== null) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          set(value === 'undefined' ? undefined : (value as any));
        }
      });

      setLoaded(true);
    };

    loadStorage();
    window.addEventListener('update investment', loadStorage);

    return () => {
      window.removeEventListener('update investment', loadStorage);
    };
  }, []);

  useEffect(() => {
    if (!save || !loaded) {
      return;
    }

    Object.entries({
      type,
      ascension,
      exWeapon,
    }).forEach(([key, value]) => {
      localStorage.setItem(`${exportId}-${key}`, value === undefined ? 'undefined' : String(value));
    });

    window.dispatchEvent(new Event('update investment'));
  }, [type, ascension, exWeapon, save, loaded]);

  return (
    <HeroDataContext.Provider
      value={{
        id,
        exportId,
        hero,
        type,
        setType,
        ascension,
        setAscension,
        exWeapon,
        setExWeapon,
        isExport,
        setExport,
        hasEx,
        allCharms,
        charm,
        setCharm,
      }}
    >
      {children}
    </HeroDataContext.Provider>
  );
};

export const useHeroData = (): HeroDataContextType => {
  const context = useContext(HeroDataContext);
  if (!context) {
    throw new Error('useHeroData must be used within a HeroDataProvider');
  }

  return context;
};
