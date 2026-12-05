import Image from 'next/image';
import { useMemo, useState } from 'react';

import type { TileData } from '@/components/formation/types';
import type { ModeChanges } from '@/components/hex-tiles/types';
import type { DragEvent, FC, ReactNode } from 'react';

import EditorAscension from '@/components/ascension-card/EditorAscension';
import { filterPairs } from '@/components/ascension-card/utils';
import BenchmarkValue from '@/components/benchmark/BenchmarkValue';
import { getFactionPriorityOrder } from '@/components/benchmark/utils';
import ButtonArtifact from '@/components/formation/ButtonArtifact';
import { useFormation } from '@/components/formation/FormationProvider';
import { AlwaysShowStates, ObstacleStates, TileIndexToPosition } from '@/components/formation/types';
import { getIsTopRight, getRelativeTileLabels, processTileData } from '@/components/formation/utils';
import ButtonTile from '@/components/hex-tiles/ButtonTile';
import Logo from '@/components/hex-tiles/Logo';
import Text from '@/components/inputs/text/Text';
import { HeroPairMap } from '@/utils/pathsHeroes';
import { compareStrings, getImageURL, joinStrings } from '@/utils/utils';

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
    isPreset,
    tileData,
    currentTile,
    units,
    getTileImage,
    outline,
    hideLogo,
    logo,
    drawType,
    updateArena,
  } = useFormation();
  const [firstPlayerRow, setFirstPlayerRow] = useState<number>();
  const [lastPlayerRow, setLastPlayerRow] = useState<number>();
  const [title, setTitle] = useState<string>('Title');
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
    [preset, isPreset, tileData],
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

  const { handleDragOver, handleInternalDragStart, handleDrop } = useFormation();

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
            <ButtonArtifact index={0} label="A1" {...getArtifactProps()} hideArtifacts />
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
          const { disableGrid, disabled } = getDisabledProps(state);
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

                toggleSwap();
              }}
              draggable={!disabled && showUnit}
              onDragStart={showUnit ? e => handleInternalDragStart(e, tile) : undefined}
              onDragOver={handleDragOver}
              onDrop={(e: DragEvent<HTMLButtonElement>) => handleDrop(e, tile)}
              modeChange={unit as ModeChanges}
            />
          );
        })}
        {isFirst && (
          <>
            <Logo logo={(isTopRight && logo) || 'cat'} hideLogo={hideLogo} />
            <ButtonArtifact index={1} label="A2" {...getArtifactProps()} hideArtifacts />
          </>
        )}
      </div>
    );
  });

  return (
    <div className="container-primary flex size-full w-min flex-col items-center gap-2">
      <div className="inset-black p-2 rounded-lg size-full flex items-center justify-center m-auto">
        <div id={id} className="relative flex flex-row w-full">
          <EditorAscension
            label="benchmark"
            teams={[
              new Set(
                Object.values(units)
                  .map(({ unit }) => (unit in HeroPairMap ? HeroPairMap[unit] : unit))
                  .filter(unit => filterPairs(unit))
                  .sort((a, b) => {
                    const orderA = getFactionPriorityOrder(a);
                    const orderB = getFactionPriorityOrder(b);
                    if (orderA === orderB) {
                      return compareStrings(a, b);
                    }

                    return orderA - orderB;
                  }),
              ),
            ]}
            variant="benchmark"
          />
          <div className="flex flex-col gap-2 items-start justify-center mx-1">
            <Text
              id={`benchmark-title-${id}`}
              label="Title"
              className="text-center text-xl"
              value={title}
              setState={setTitle}
              hideLabel
              variant="transparent"
              placeholder="Title"
            />
            <BenchmarkValue id={`${id}-0`} defaultAscension="Paragon 4" />
            <BenchmarkValue id={`${id}-1`} />
          </div>
          <div className="flex flex-col">
            <div className="flex flex-col">{tileDivs}</div>
            {['dog', 'cat'].every(check => logo && compareStrings(logo, check)) && (
              <span className="inline-flex w-full text-sm text-outline items-center justify-end whitespace-pre pt-1 pr-2">
                {'Powered by '}
                <div className="relative logo h-6">
                  <Image src={getImageURL('/assets/images/yaphalla-logo.png')} alt="Yaphalla" fill priority />
                </div>
              </span>
            )}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};

export default EditorArena;
