import { Icon } from '@iconify/react/dist/iconify.js';
import { useMemo, useRef, useState } from 'react';

import type { TileData } from '@/components/formation/types';
import type { ModeChanges } from '@/components/hex-tiles/types';
import type { FC, ReactNode } from 'react';

import CardDeckAscension from '@/components/ascension-card/CardDeckAscension';
import IconExWeapon from '@/components/ascension-card/IconExWeapon';
import { ExWeapon } from '@/components/ascension-card/types';
import { filterExWeapons, unitCanBeInvested } from '@/components/ascension-card/utils';
import BenchmarkValue from '@/components/benchmark/BenchmarkValue';
import { cycle, getFactionPriorityOrder } from '@/components/benchmark/utils';
import ButtonArtifact from '@/components/formation/ButtonArtifact';
import { useFormation } from '@/components/formation/FormationProvider';
import { AlwaysShowStates, ObstacleStates, TileIndexToPosition } from '@/components/formation/types';
import { getIsTopRight, getRelativeTileLabels, processTileData } from '@/components/formation/utils';
import ButtonTile from '@/components/hex-tiles/ButtonTile';
import Logo from '@/components/hex-tiles/Logo';
import Text from '@/components/inputs/text/Text';
import { HeroPairMap } from '@/utils/pathsHeroes';
import { compareStrings, joinStrings } from '@/utils/utils';

interface EditorArena {
  id?: string;
  label?: string;
  hideEnemy?: boolean;
  hideArtifacts?: boolean;
  hideUnits?: boolean;
  hideInputs?: boolean;
  disableAll?: boolean;
  disableArtifacts?: boolean;
  children?: ReactNode;
}

const EditorArena: FC<EditorArena> = ({
  id,
  label,
  hideEnemy,
  hideArtifacts,
  hideUnits,
  disableArtifacts,
  children,
}) => {
  const {
    preset,
    tileData,
    currentTile,
    units,
    getTileImage,
    outline,
    hideLogo,
    logo,
    drawType,
    updateArena,
    artifactData,
    title,
    setTitle,
  } = useFormation();
  const [firstPlayerRow, setFirstPlayerRow] = useState<number>();
  const [lastPlayerRow, setLastPlayerRow] = useState<number>();
  const [rating, setRating] = useState<ExWeapon>('+25');
  const ratings = ExWeapon.filter(value => filterExWeapons(value, 'Supreme+'));
  const containerRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<string[]>(['', '']);

  const ratingIsNone = !compareStrings(rating, 'None');

  const isTopRight = getIsTopRight(tileData);

  const relativeTileLabel = getRelativeTileLabels(tileData);
  const getArtifactProps = () => ({
    hideNumbers: true,
    hideArtifacts,
    disableArtifacts,
    hideEmptyArtifact: true,
  });

  const getTileLabel = (state: number, index: number) => {
    const absolutePosition = TileIndexToPosition[index];
    if (state === 0) {
      return;
    }
    const relativePosition = relativeTileLabel[hideEnemy ? 'player' : 'all'].indexOf(absolutePosition);

    return 1 + relativePosition;
  };

  const formattedTiles = useMemo(
    () => processTileData(tileData, false, setFirstPlayerRow, setLastPlayerRow),
    [preset, tileData],
  );

  const shouldOmitHex = (currentState: number, relativeIndex: number, tiles: TileData[]) => {
    const omitDirection = isTopRight
      ? relativeIndex < tiles.findIndex(a => AlwaysShowStates.has(a.state))
      : relativeIndex > tiles.findLastIndex(a => AlwaysShowStates.has(a.state));

    const validRow = tiles.every(({ state }) => {
      const isGrid = state === 0;
      const isEnemy = state === -1;
      const isObstacle = ObstacleStates.has(state);

      return isGrid || isEnemy || isObstacle;
    });

    const showFirstHex = validRow && (isTopRight ? relativeIndex === tiles.length - 1 : relativeIndex === 0);

    const omit =
      (currentState !== 1 && tiles.some(({ state }) => AlwaysShowStates.has(state)) && omitDirection) ||
      tiles.every(({ state }) => !AlwaysShowStates.has(state));

    return omit && !showFirstHex;
  };

  const shouldHideRow = (i: number) => {
    const beforeFirst = firstPlayerRow !== undefined && i < firstPlayerRow;
    const afterLast = lastPlayerRow !== undefined && i > lastPlayerRow;
    const hideRow = beforeFirst || afterLast;

    return hideRow;
  };

  const getDisabledProps = (state: number) => {
    const disableGrid = state === 0 || !AlwaysShowStates.has(state);
    const disabled = true;

    return { disableGrid, disabled };
  };

  const tileDivs = formattedTiles.map(({ tiles, offset, reverse }, row) => {
    if (shouldHideRow(row)) {
      return null;
    }
    const isFirst = row === 0;
    const isLast = row === formattedTiles.length - 1;
    const relativeFirstRow = row === firstPlayerRow;

    return (
      <div
        key={row}
        className={joinStrings('flex flex-row', row && !relativeFirstRow && '-mt-5', isTopRight ? reverse : offset)}
      >
        {isLast && (
          <>
            <ButtonArtifact playerType={0} label="A1" {...getArtifactProps()} hideArtifacts />
            <Logo logo={isTopRight ? 'dog' : logo} hideLogo={hideLogo} />
          </>
        )}
        {tiles.map((tile, relativeIndex) => {
          const { state, index } = tile;
          const omitHex = shouldOmitHex(state, relativeIndex, tiles);
          if (omitHex) {
            return null;
          }

          const talents = false;
          const unit = units[index]?.unit;
          const tileLabel = getTileLabel(state, index);
          const showUnit = !hideUnits && !!unit;
          const { disableGrid } = getDisabledProps(state);
          const { src, path } = getTileImage(unit, state, !!talents, hideUnits, hideEnemy);
          const talentOutline = false;
          const forceOutline = !unit && ((state === 1 && outline) || talentOutline);

          return (
            <ButtonTile
              key={index}
              src={src}
              ariaLabel={unit ? unit : `Tile ${tileLabel}`}
              selected={!label && currentTile === index}
              label={tileLabel}
              hideLabel
              hideImage={disableGrid || (state === 100 && hideLogo)}
              isEnemy={state === -1 && showUnit}
              isSwap={state === 2 && showUnit}
              disabled={!unit || (!hideUnits && state === 100)}
              path={path}
              forceOutline={forceOutline}
              onClick={() => {
                if (!unit) {
                  return;
                }
              }}
              modeChange={unit as ModeChanges}
              onContextMenu={e => {
                if (e.shiftKey) {
                  return;
                }
                const toggleSwap = () => {
                  let nextDrawType = drawType;

                  if (![1, 2].includes(nextDrawType)) {
                    nextDrawType = 1;
                  }
                  if (state === nextDrawType) {
                    nextDrawType = nextDrawType === 1 ? 2 : 1;
                  }
                  updateArena(tile, nextDrawType);
                };

                e.preventDefault();
                toggleSwap();
              }}
            />
          );
        })}
        {isFirst && (
          <>
            <Logo logo={(isTopRight && logo) || 'cat'} hideLogo={hideLogo} />
            <ButtonArtifact playerType={1} label="A2" {...getArtifactProps()} hideArtifacts />
          </>
        )}
      </div>
    );
  });

  const benchmarkUnits = useMemo(
    () =>
      new Set(
        Object.values(units)
          .map(({ unit }) => (unit in HeroPairMap ? HeroPairMap[unit] : unit))
          .filter(unit => unitCanBeInvested(unit))
          .sort((a, b) => {
            const orderA = getFactionPriorityOrder(a);
            const orderB = getFactionPriorityOrder(b);

            return orderA === orderB ? compareStrings(a, b) : orderA - orderB;
          }),
      ),
    [units],
  );

  return (
    <div className="container-primary flex size-full w-min flex-col items-center gap-2">
      <div className="inset-black p-2 rounded-lg size-full flex items-center justify-center m-auto">
        <div id={id} className="relative flex flex-col w-full gap-2 items-center justify-start">
          <button
            className={joinStrings(
              'group relative flex items-center justify-center cursor-pointer pointer-events-auto w-32 h-8',
              ratingIsNone && 'export-ignore input-tertiary rounded-sm',
              !ratingIsNone && `benchmark-image-button ex-${rating.replaceAll('+', '')}-icon hover:scale-105`,
            )}
            onClick={() => {
              setRating(cycle(ratings, rating));
            }}
            onContextMenu={e => {
              if (e.shiftKey) {
                return;
              }

              e.preventDefault();
              setRating(cycle(ratings, rating, { reverse: true }));
            }}
          >
            {ratingIsNone ? (
              <Icon className="text-lg" icon="akar-icons:eye-slashed" />
            ) : (
              <IconExWeapon src={rating} className="w-full" type="Card" size="h-8" />
            )}
          </button>
          <Text
            id={`benchmark-title-${id}`}
            label="Title"
            className={joinStrings('text-center text-xl', !title && 'export-ignore')}
            value={title}
            setState={setTitle}
            hideLabel
            variant="transparent"
            placeholder="Title"
          />
          <div className="flex flex-row">
            <CardDeckAscension units={benchmarkUnits} label="benchmark" variant="benchmark" />
            <div className="flex flex-row items-end relative ml-24">
              <div className="absolute flex flex-col w-min left-0 -translate-x-1 z-10">
                {Array(1)
                  .fill(0)
                  .map((_, i) => (
                    <div
                      key={`artifact-${i} h-`}
                      className={joinStrings(
                        'flex -mt-5',
                        (i === 1 || i === 3) && '-translate-x-1/2',
                        i === 2 && '-translate-x-full',
                        !artifactData.player[0] && 'export-ignore',
                      )}
                    >
                      <ButtonArtifact playerType={0} label="" />
                    </div>
                  ))
                  .reverse()}
              </div>
              <div className="flex flex-col">{tileDivs}</div>
            </div>
          </div>
          <div
            ref={containerRef}
            className={joinStrings(
              'flex flex-row gap-2 items-center justify-center mx-1',
              values.every(value => !value) && 'export-ignore',
            )}
          >
            <BenchmarkValue
              id={`${id}-0`}
              defaultAscension="Paragon 4"
              callback={value => setValues(prev => [value, prev[1]])}
            />
            <BenchmarkValue id={`${id}-1`} callback={value => setValues(prev => [prev[0], value])} />
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};

export default EditorArena;
