import { createContext, useContext, useEffect, useState } from 'react';

import type { AscensionCardType, ExWeapon } from '@/components/ascension-card/types';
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
}

const HeroDataContext = createContext<HeroDataContextType | undefined>(undefined);

export const HeroDataProvider: FC<HeroDataProviderProps> = ({ id, hero, children, save }) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isExport, setExport] = useState<boolean>(false);
  const [type, setType] = useState<AscensionCardType>('Card');
  const [ascension, setAscension] = useState<Ascension>('Supreme+');
  const [exWeapon, setExWeapon] = useState<ExWeapon>('+5');
  const hasEx = enableExWeapon(ascension);
  const exportId = `${hero}-${id}`;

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
        const cookie = getCookie(`${exportId}-${key}`);

        if (cookie) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          set(compareStrings(cookie, 'undefined') ? (cookie as any) : (undefined as any));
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
