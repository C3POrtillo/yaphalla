import { createContext, useContext, useEffect, useState } from 'react';

import type { AscensionCardType, Charm, ExWeapon } from '@/components/ascension-card/types';
import type { Ascension } from '@/utils/types';
import type { Dispatch, FC, PropsWithChildren, SetStateAction } from 'react';

import { enableExWeapon, forceExWeapon } from '@/components/ascension-card/utils';
import { compareStrings, generateCookies, getCookie, setCookie } from '@/utils/utils';

interface HeroDataProviderProps extends PropsWithChildren {
  id: number;
  hero: string;
  save?: boolean;
}

interface HeroDataContextType {
  id: number;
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
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isExport, setExport] = useState<boolean>(false);
  const [type, setType] = useState<AscensionCardType>('Card');
  const [ascension, setAscension] = useState<Ascension>('Supreme+');
  const [exWeapon, setExWeapon] = useState<ExWeapon>('+5');
  const [allCharms, setAllCharms] = useState<Charm[]>([]);
  const [charm, setCharm] = useState<Charm>('None');
  const hasEx = enableExWeapon(ascension);
  const exportId = `${hero}-${id}`;

  useEffect(() => {
    const getAllCharms = async () => {
      try {
        const res = await fetch(`/api/heroes/${hero}`);
        const { charms } = (await res.json()) as { charms: string[] };
        setAllCharms([
          'None',
          ...charms
            .filter(data => data.endsWith('VI'))
            .map(data => data.split(' ')[0] as Charm)
            .sort((a, b) => compareStrings(a, b)),
        ]);
      } catch {
        return null;
      }
    };
    getAllCharms();
  }, []);

  useEffect(() => {
    setExWeapon(forceExWeapon(exWeapon, ascension));
  }, [ascension]);

  useEffect(() => {
    if (!save) {
      return;
    }

    const loadCookies = () => {
      Object.entries({
        type: setType,
        ascension: setAscension,
        exWeapon: setExWeapon,
      }).forEach(([key, set]) => {
        let cookie: string | number | boolean | undefined = getCookie(`${exportId}-${key}`);

        if (cookie) {
          if (!compareStrings(cookie, 'undefined')) {
            cookie = undefined;
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          set(cookie as any);
        }
      });

      setLoaded(true);
    };

    loadCookies();
    window.addEventListener('update investment', loadCookies);

    return () => {
      window.removeEventListener('update investment', loadCookies);
    };
  }, []);

  useEffect(() => {
    if (!save) {
      return;
    }
    const saveCookies = async () => {
      if (!loaded) {
        return;
      }
      generateCookies(
        {
          type,
          ascension,
          exWeapon,
        },
        exportId,
      ).forEach(cookie => {
        setCookie(cookie, 'update investment');
      });
    };
    saveCookies();
  }, [type, ascension, exWeapon, save]);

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
