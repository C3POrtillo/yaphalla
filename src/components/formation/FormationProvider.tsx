'use-client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { ArtifactFormationData, TileData, UnitFormationData } from '@/components/formation/types';
import type { CommunityLogos } from '@/components/hex-tiles/types';
import type { BaseHexes, ImagePath, Phantimal, Talents } from '@/utils/types';
import type { Dispatch, DragEvent, FC, PropsWithChildren, SetStateAction } from 'react';

import { AlwaysShowStates, ArenaPresets } from '@/components/formation/types';
import { countUnits, determineFaction } from '@/components/formation/utils';
import { getPath } from '@/components/hex-tiles/utils';
import { CurrentSeason, PhantimalSet, Phantimals } from '@/utils/types';
import { compareStrings, generateCookies, getCookie, setCookie } from '@/utils/utils';

interface FormationProviderProps extends PropsWithChildren {
  id: number;
  currentId: number;
  allUnits: Set<string> | false;
  units: UnitFormationData;
  setUnits: Dispatch<SetStateAction<UnitFormationData>>;
}

interface FormationContextType {
  id: number;
  currentId: number;
  allUnits: Set<string> | false;
  title: string;
  setTitle: Dispatch<SetStateAction<string>>;
  units: UnitFormationData;
  setUnits: Dispatch<SetStateAction<UnitFormationData>>;
  artifactData: ArtifactFormationData;
  setArtifactData: Dispatch<SetStateAction<ArtifactFormationData>>;
  tileData: number[];
  setTileData: Dispatch<SetStateAction<number[]>>;
  preset: string;
  setPreset: Dispatch<SetStateAction<string>>;
  currentTile: number | undefined;
  setCurrentTile: Dispatch<SetStateAction<number | undefined>>;
  hideEmptyArtifact: boolean;
  setHideEmptyArtifact: Dispatch<SetStateAction<boolean>>;
  hideLogo: boolean;
  setHideLogo: Dispatch<SetStateAction<boolean>>;
  drawType: number;
  setDrawType: Dispatch<SetStateAction<number>>;
  hideEnemy: boolean;
  setHideEnemy: Dispatch<SetStateAction<boolean>>;
  hideEmpty: boolean;
  setHideEmpty: Dispatch<SetStateAction<boolean>>;
  hideNumbers: boolean;
  setHideNumbers: Dispatch<SetStateAction<boolean>>;
  currentArtifact: number | undefined;
  setCurrentArtifact: Dispatch<SetStateAction<number | undefined>>;
  isEditArena: boolean;
  setEditArena: Dispatch<SetStateAction<boolean>>;
  tab: number;
  setTab: Dispatch<SetStateAction<number>>;
  subMenu: number;
  setSubMenu: Dispatch<SetStateAction<number>>;
  baseHex: BaseHexes | undefined;
  setBaseHex: Dispatch<SetStateAction<BaseHexes | undefined>>;
  outline: BaseHexes | undefined;
  setOutline: Dispatch<SetStateAction<BaseHexes | undefined>>;
  updateArena: (tile: TileData, nextDrawType?: number) => void;
  updateUnit: (tile: TileData) => void;
  addUnit: (unit: string, sameUnit: boolean) => void;
  playerFaction?: Talents;
  enemyFaction?: Talents;
  hideTalents: boolean;
  setHideTalents: Dispatch<SetStateAction<boolean>>;
  setArtifact: (position: number, artifact: string | boolean) => void;
  background: boolean;
  setBackground: Dispatch<SetStateAction<boolean>>;
  getTileImage: (
    unit: string,
    state: number,
    showTalents: boolean,
    hideUnits?: boolean,
    disableEnemy?: boolean,
  ) => {
    src: string;
    path: ImagePath;
  };
  logo: CommunityLogos | undefined;
  setLogo: Dispatch<SetStateAction<CommunityLogos | undefined>>;
  handleDragOver: (e: DragEvent<HTMLButtonElement>) => void;
  handleInternalDragStart: (e: DragEvent<HTMLButtonElement>, tile: TileData) => void;
  handleDrop: (e: DragEvent<HTMLButtonElement>, tile: TileData) => void;
  modalActive: boolean;
  setModalActive: Dispatch<SetStateAction<boolean>>;
}

const FormationContext = createContext<FormationContextType | undefined>(undefined);

export const FormationProvider: FC<FormationProviderProps> = ({
  id,
  currentId,
  allUnits,
  units,
  setUnits,
  children,
}) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [artifactData, setArtifactData] = useState<ArtifactFormationData>({
    player: [],
    enemy: [],
  });
  const [tileData, setTileData] = useState<number[]>([...ArenaPresets['Arena I']]);
  const [preset, setPreset] = useState<string>('Arena I');
  const [currentTile, setCurrentTile] = useState<number>();
  const [drawType, setDrawType] = useState<number>(1);
  const [hideTalents, setHideTalents] = useState<boolean>(true);
  const [hideEmpty, setHideEmpty] = useState<boolean>(true);
  const [hideEnemy, setHideEnemy] = useState<boolean>(true);
  const [hideNumbers, setHideNumbers] = useState<boolean>(true);
  const [hideEmptyArtifact, setHideEmptyArtifact] = useState<boolean>(false);
  const [background, setBackground] = useState<boolean>(false);
  const [currentArtifact, setCurrentArtifact] = useState<number>();
  const [isEditArena, setEditArena] = useState<boolean>(false);
  const [playerFaction, setPlayerFaction] = useState<Talents>();
  const [enemyFaction, setHideEnemyFaction] = useState<Talents>();
  const [hideLogo, setHideLogo] = useState<boolean>(false);
  const [tab, setTab] = useState<number>(0);
  const [subMenu, setSubMenu] = useState<number>(0);
  const [baseHex, setBaseHex] = useState<BaseHexes | undefined>();
  const [outline, setOutline] = useState<BaseHexes | undefined>();
  const [logo, setLogo] = useState<CommunityLogos>();
  const [modalActive, setModalActive] = useState<boolean>(false);

  const draggedTileRef = useRef<number | null>(null);
  const validDropOccurred = useRef<boolean>(false);

  const updateArena = useCallback(
    (tile: TileData, nextDrawType?: number) =>
      setTileData(prev =>
        prev.map((prevTile, index) => {
          if (tile.index === index) {
            setPreset('Custom');
            if (nextDrawType !== undefined) {
              setDrawType(nextDrawType);

              return nextDrawType;
            }

            if (prevTile === drawType) {
              setUnits(prevUnits => {
                const copy = { ...prevUnits };
                delete copy[index];

                return copy;
              });
              setCurrentTile(undefined);

              return 0;
            }

            return drawType;
          }

          return prevTile;
        }),
      ),
    [drawType],
  );

  const updateUnit = useCallback(
    ({ index }: TileData) => {
      setUnits(prevUnits => {
        const copy = { ...prevUnits };
        let updated = false;

        if (currentTile === index && copy[currentTile]) {
          delete copy[currentTile];
          updated = true;
        } else if (currentTile !== undefined && copy[currentTile]) {
          if (copy[index]) {
            [copy[index], copy[currentTile]] = [copy[currentTile], copy[index]];
          } else {
            copy[index] = copy[currentTile];
            delete copy[currentTile];
          }
          updated = true;
          setCurrentTile(undefined);
        } else if (currentTile === index) {
          setCurrentTile(undefined);
        } else {
          setCurrentTile(index);
        }

        return updated ? copy : prevUnits;
      });
    },
    [currentTile],
  );

  const addUnit = useCallback(
    (unit: string, sameUnit: boolean) => {
      if (currentTile === undefined) {
        return;
      }

      setUnits(prevUnits => {
        const copy = { ...prevUnits };
        const unitIndex = currentTile;

        if (sameUnit && copy[unitIndex]) {
          delete copy[unitIndex];
        } else {
          copy[unitIndex] = { unit, type: tileData[currentTile] };
          setCurrentTile(undefined);
        }

        return copy;
      });
    },
    [currentTile, tileData],
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setCurrentTile(undefined);
  }, []);

  const handleInternalDragStart = useCallback(
    (e: DragEvent<HTMLButtonElement>, tile: TileData) => {
      const { index } = tile;
      const unit = units[index]?.unit;

      if (unit) {
        e.dataTransfer.setData(
          'application/arena-hero',
          JSON.stringify({
            sourceIndex: index,
            hero: unit,
            type: units[index].type,
          }),
        );
        e.dataTransfer.effectAllowed = 'move';

        draggedTileRef.current = index;
        validDropOccurred.current = false;
      }
    },
    [units],
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLButtonElement>, tile: TileData) => {
      e.preventDefault();

      try {
        const internalData = e.dataTransfer.getData('application/arena-hero');

        if (internalData) {
          const { sourceIndex, hero } = JSON.parse(internalData);
          if (sourceIndex === tile.index) {
            return;
          }

          setUnits(prev => {
            const newUnits = { ...prev };

            if (newUnits[tile.index]) {
              const destHero = newUnits[tile.index];
              newUnits[sourceIndex] = destHero;
              newUnits[tile.index] = { unit: hero, type: tile.state };
              setCurrentTile(undefined);
            } else {
              delete newUnits[sourceIndex];
              newUnits[tile.index] = { unit: hero, type: tile.state };
              setCurrentTile(undefined);
            }

            return newUnits;
          });

          validDropOccurred.current = true;

          return;
        }

        const externalData = e.dataTransfer.getData('application/hero');
        if (!externalData) {
          return;
        }

        const { hero, sameUnit } = JSON.parse(externalData);

        setUnits(prev => {
          const newUnits = { ...prev };
          if (sameUnit) {
            delete newUnits[tile.index];
            setCurrentTile(undefined);
          } else {
            newUnits[tile.index] = { unit: hero, type: tile.state };
            setCurrentTile(undefined);
          }

          return newUnits;
        });
      } catch (error) {
        console.error('Error handling drop:', error);
      }
    },
    [setUnits],
  );

  useEffect(() => {
    const handleGlobalDrop = () => {
      validDropOccurred.current = true;
    };

    const handleGlobalDragEnd = () => {
      if (draggedTileRef.current !== null && !validDropOccurred.current) {
        setUnits(prev => {
          const newUnits = { ...prev };
          const tileIndex = draggedTileRef.current;
          if (tileIndex !== null) {
            delete newUnits[tileIndex];
          }

          return newUnits;
        });
      }

      draggedTileRef.current = null;
      validDropOccurred.current = false;
    };

    document.addEventListener('drop', handleGlobalDrop);
    document.addEventListener('dragend', handleGlobalDragEnd);

    return () => {
      document.removeEventListener('drop', handleGlobalDrop);
      document.removeEventListener('dragend', handleGlobalDragEnd);
    };
  }, [setUnits]);

  const setArtifact = useCallback(
    (position: number, artifact: string | boolean) => {
      setCurrentArtifact(currentArtifact === position ? undefined : position);
      if (currentArtifact === position) {
        const key = position ? 'enemy' : 'player';
        if (typeof artifact === 'string' && !!artifactData[key].length) {
          setArtifactData(prev => {
            const updated = { ...prev };
            const currentArtifacts = updated[key] || [];

            if (currentArtifacts.includes(artifact)) {
              updated[key] = currentArtifacts.filter(a => a !== artifact);
            }

            return updated;
          });
        }
      } else {
        setTab(0);
      }
    },
    [currentArtifact, artifactData],
  );

  const getTileImage = useCallback(
    (unit: string, state: number, showTalents: boolean, hideUnits?: boolean, disableEnemy?: boolean) => {
      const getFactionTile = (value: string, type: number) => {
        const factionValue = type === 1 ? playerFaction : enemyFaction;
        const custom = type === 1 && (baseHex || outline);

        if (custom || !showTalents || !factionValue) {
          return value;
        }

        return `${factionValue}-${background ? 'Hex' : 'Outline'}`;
      };

      let src = 'Grid-Outline';
      if (unit && state === 100 && hideUnits) {
        return {
          src: 'Enemy-Outline',
          path: 'base' as const,
        };
      }
      if ((hideUnits || !unit) && state === 2) {
        return { src: 'Grid-Hex', path: 'base' as const };
      }
      if (AlwaysShowStates.has(state)) {
        const fallback = baseHex || outline || `Generic-${background ? 'Hex' : 'Outline'}`;
        src = (!hideUnits && unit) || getFactionTile(fallback, 1);
      }
      if (state === -1 && !disableEnemy) {
        const fallback = `Enemy-${background ? 'Hex' : 'Outline'}`;
        src = (!hideUnits && unit) || getFactionTile(fallback, -1);
      }
      if (state === -2) {
        src = 'Breakable-Hex';
      }
      if (state === -3) {
        src = 'Unbreakable-Hex';
      }

      const path = getPath(src);

      return { src, path };
    },
    [enemyFaction, playerFaction, baseHex, outline, background],
  );

  useEffect(() => {
    const loadCookies = async () => {
      const setters = {
        hideTalents: setHideTalents,
        hideEmpty: setHideEmpty,
        hideEnemy: setHideEnemy,
        hideNumbers: setHideNumbers,
        hideEmptyArtifact: setHideEmptyArtifact,
        background: setBackground,
        logo: setLogo,
        baseHex: setBaseHex,
        outline: setOutline,
        preset: setPreset,
      };
      Object.entries(setters).forEach(([key, set]) => {
        let cookie: string | number | boolean | undefined = getCookie(`${id}-${key}`);
        if (cookie) {
          if (!compareStrings(cookie, 'undefined')) {
            cookie = undefined;
          } else if (cookie.match(/0|1/)) {
            cookie = !!Number(cookie);
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          set(cookie as any);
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
          hideTalents,
          hideEmpty,
          hideEnemy,
          hideNumbers,
          hideEmptyArtifact,
          background,
          logo,
          baseHex,
          outline,
          preset,
        },
        id,
      ).forEach(cookie => {
        setCookie(cookie);
      });
    };
    saveCookies();
  }, [
    loaded,
    hideTalents,
    hideEmpty,
    hideEnemy,
    hideNumbers,
    hideEmptyArtifact,
    background,
    logo,
    baseHex,
    outline,
    preset,
  ]);

  useEffect(() => {
    setEditArena(false);
    setCurrentTile(undefined);
    setCurrentArtifact(undefined);
  }, [currentId]);

  useEffect(() => {
    if (['Custom', 'Double Artifacts'].some(check => !compareStrings(preset, check))) {
      return;
    }

    setUnits({});
    setTileData(ArenaPresets[preset as keyof typeof ArenaPresets] as number[]);
  }, [preset]);

  useEffect(() => {
    if (hideEnemy && currentTile !== undefined && tileData[currentTile] !== 1 && tileData[currentTile] !== 2) {
      setCurrentTile(undefined);
    }
  }, [hideEnemy, currentTile]);

  useEffect(() => {
    if (currentArtifact !== undefined && hideEmptyArtifact) {
      setCurrentArtifact(undefined);
    }
  }, [hideEmptyArtifact]);

  useEffect(() => {
    if (Object.keys(units).length) {
      setUnits(prev => {
        const copy = { ...prev };
        Object.keys(copy).forEach(index => {
          const key = Number(index);
          const { unit } = copy[key];
          copy[key] = { unit, type: tileData[key] };
        });

        return copy;
      });
    }
  }, [tileData]);

  useEffect(() => {
    let currentPlayer = undefined as Talents | undefined;
    let currentEnemy = undefined as Talents | undefined;
    const countPlayer = {} as Record<Talents, number>;
    const countEnemy = {} as Record<Talents, number>;
    countUnits(countPlayer, units, 1, (faction?: Talents) => {
      if (!playerFaction) {
        currentPlayer = faction;
      }
    });

    countUnits(countEnemy, units, -1, (faction?: Talents) => {
      if (!enemyFaction) {
        currentEnemy = faction;
      }
    });

    setPlayerFaction(determineFaction(countPlayer, currentPlayer ?? playerFaction));
    setHideEnemyFaction(determineFaction(countEnemy, currentEnemy ?? enemyFaction));
  }, [units]);

  useEffect(() => {
    setUnits(prev => {
      const newUnits = { ...prev };
      let phantimalCount = 0;
      Object.entries(newUnits).forEach(([tile, hero]) => {
        if (!PhantimalSet.has(hero.unit) || playerFaction === undefined) {
          return;
        }
        const index = tile as unknown as number;
        const phantimalObject = Phantimals[CurrentSeason][playerFaction];
        let replacement = phantimalObject;
        if (Array.isArray(phantimalObject)) {
          if (phantimalObject[phantimalCount]) {
            replacement = phantimalObject[phantimalCount];
          } else {
            delete newUnits[index];

            return;
          }
        } else if (phantimalCount >= 1) {
          delete newUnits[index];

          return;
        }
        phantimalCount++;
        newUnits[index] = {
          unit: (replacement as Phantimal).hero,
          type: newUnits[index].type,
        };
      });

      return newUnits;
    });
  }, [playerFaction]);

  const storageData = useMemo(
    () => ({
      title: { key: `title-${id}`, value: title, set: setTitle },
      artifactData: { key: `artifacts-${id}`, value: artifactData, set: setArtifactData },
      tileData: { key: `tiles-${id}`, value: tileData, set: setTileData },
    }),
    [title, artifactData, tileData, id],
  );

  useEffect(() => {
    Object.values(storageData).forEach(({ key, value, set }) => {
      const storedData = localStorage.getItem(key);
      if (storedData) {
        if (typeof value === 'string') {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          set(storedData as any)
        } else {
          set(JSON.parse(storedData))
        }
      }
    });
  }, []);

  useEffect(() =>{
    Object.values(storageData).forEach(({ key, value }) => {
      let convertedValue = value
      if (typeof convertedValue !== 'string') {
        convertedValue = JSON.stringify(value);
      }

      localStorage.setItem(key, convertedValue);
    });
  }, [title, artifactData, tileData])

  return (
    <FormationContext.Provider
      value={{
        id,
        currentId,
        allUnits,
        title,
        setTitle,
        units,
        setUnits,
        artifactData,
        setArtifactData,
        tileData,
        setTileData,
        preset,
        setPreset,
        currentTile,
        setCurrentTile,
        drawType,
        setDrawType,
        hideEmptyArtifact,
        setHideEmptyArtifact,
        hideLogo,
        setHideLogo,
        hideEnemy,
        setHideEnemy,
        hideEmpty,
        setHideEmpty,
        hideNumbers,
        setHideNumbers,
        currentArtifact,
        setCurrentArtifact,
        isEditArena,
        setEditArena,
        tab,
        setTab,
        subMenu,
        setSubMenu,
        updateArena,
        updateUnit,
        addUnit,
        playerFaction,
        enemyFaction,
        hideTalents,
        setHideTalents,
        setArtifact,
        getTileImage,
        baseHex,
        setBaseHex,
        outline,
        setOutline,
        background,
        setBackground,
        logo,
        setLogo,
        handleDragOver,
        handleInternalDragStart,
        handleDrop,
        modalActive,
        setModalActive,
      }}
    >
      {children}
    </FormationContext.Provider>
  );
};

export const useFormation = (): FormationContextType => {
  const context = useContext(FormationContext);
  if (!context) {
    throw new Error('useFormation must be used within a FormationProvider');
  }

  return context;
};
