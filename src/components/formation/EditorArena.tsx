import Image from 'next/image';
import { useMemo, useState } from 'react';

import type { TileData } from '@/components/formation/types';
import type { ModeChanges } from '@/components/hex-tiles/types';
// import type { Talents } from '@/utils/types';
import type { DragEvent, FC } from 'react';

import ButtonArtifact from '@/components/formation/ButtonArtifact';
import EditorClearButtons from '@/components/formation/EditorClearButtons';
import EditorToggles from '@/components/formation/EditorToggles';
import { useFormation } from '@/components/formation/FormationProvider';
import { AlwaysShowStates, ObstacleStates, TileIndexToPosition } from '@/components/formation/types';
import { getIsTopRight, getRelativeTileLabels, processTileData } from '@/components/formation/utils';
import ButtonTile from '@/components/hex-tiles/ButtonTile';
// import Text from '@/components/inputs/text/Text';
import Logo from '@/components/hex-tiles/Logo';
import { compareStrings, getImageURL, joinStrings } from '@/utils/utils';

interface EditorArena {
  id?: string;
  label?: string;
  hideEnemy?: boolean;
  hideEmpty?: boolean;
  hideNumbers?: boolean;
  disableEmpty?: boolean;
  hideArtifacts?: boolean;
  hideUnits?: boolean;
  disableArtifacts?: boolean;
  hideEmptyArtifact?: boolean;
  hideTalents?: boolean;
  disableObstacles?: boolean;
  onClick: (tile: TileData) => void;
}

const EditorArena: FC<EditorArena> = ({
  id,
  label,
  hideEnemy,
  hideEmpty,
  hideNumbers,
  hideArtifacts,
  disableEmpty,
  disableArtifacts,
  hideUnits,
  hideEmptyArtifact,
  // hideTalents,
  disableObstacles,
  onClick,
}) => {
  const {
    preset,
    isPreset,
    tileData,
    currentTile,
    units,
    // playerFaction,
    // enemyFaction,
    getTileImage,
    outline,
    hideLogo,
    logo,
    // background,
    // baseHex,
    drawType,
    updateArena,
  } = useFormation();
  const [firstPlayerRow, setFirstPlayerRow] = useState<number>();
  const [lastPlayerRow, setLastPlayerRow] = useState<number>();
  const isTopRight = getIsTopRight(tileData);

  const relativeTileLabel = getRelativeTileLabels(tileData);
  const getArtifactProps = () => ({
    hideNumbers,
    hideArtifacts,
    disableArtifacts,
    hideEmptyArtifact,
  });

  // const getTalents = (key: 'player' | 'enemy', faction: Talents | undefined, type: number) =>
  //   !hideTalents && !!faction && getTalentTiles(relativeTileLabel[key], faction, type, preset);
  // const playerTalents = getTalents('player', playerFaction, isTopRight ? -1 : 1);
  // const enemyTalents = getTalents('enemy', enemyFaction, isTopRight ? 1 : -1);

  const getTileLabel = (state: number, index: number) => {
    const absolutePosition = TileIndexToPosition[index];
    if (hideEmpty) {
      if (state === 0) {
        return;
      }
      const relativePosition = relativeTileLabel[hideEnemy ? 'player' : 'all'].indexOf(absolutePosition);

      return 1 + relativePosition;
    }

    return absolutePosition;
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

    return hideEnemy && hideEmpty && omit && !showFirstHex;
  };

  const shouldHideRow = (i: number) => {
    const beforeFirst = firstPlayerRow !== undefined && i < firstPlayerRow;
    const afterLast = lastPlayerRow !== undefined && i > lastPlayerRow;
    const hideRow = hideEmpty && hideEnemy && (beforeFirst || afterLast);

    return hideRow;
  };

  const getDisabledProps = (state: number) => {
    const disableGrid = (state === 0 && hideEmpty) || (hideEmpty && hideEnemy && !AlwaysShowStates.has(state));
    const disableEnemy = state === -1 && hideEnemy;
    const disableObstacle = disableObstacles && ObstacleStates.has(state);
    const disabled = disableObstacle || disableGrid || disableEnemy || (state === 0 && disableEmpty);

    return { disableGrid, disableEnemy, disabled };
  };

  const { handleDragOver, handleInternalDragStart, handleDrop } = useFormation();

  const tileDivs = formattedTiles.map(({ tiles, offset, reverse }, row) => {
    if (shouldHideRow(row)) {
      return null;
    }
    const isFirst = row === 0;
    const isLast = row === formattedTiles.length - 1;
    const relativeFirstRow = hideEmpty && hideEnemy && row === firstPlayerRow;

    return (
      <div
        key={row}
        className={joinStrings(
          'flex flex-row',
          row && !relativeFirstRow && '-mt-5',
          hideEnemy && hideEmpty && isTopRight ? reverse : offset,
        )}
      >
        {isLast && (
          <>
            <ButtonArtifact playerType={0} label="A1" {...getArtifactProps()} />
            <Logo logo={isTopRight ? 'dog' : logo} hideLogo={hideLogo} />
          </>
        )}
        {tiles.map((tile, relativeIndex) => {
          const { state, index } = tile;
          const omitHex = shouldOmitHex(state, relativeIndex, tiles);
          if (omitHex) {
            return null;
          }

          const talents = false; // state === 1 ? playerTalents : enemyTalents;
          const unit = units[index]?.unit;
          const tileLabel = getTileLabel(state, index);
          const showUnit = !hideUnits && !!unit;
          const { disableGrid, disableEnemy, disabled } = getDisabledProps(state);
          const { src, path } = getTileImage(unit, state, !!talents, hideUnits, hideEnemy);
          const talentOutline = false; // talents && (!baseHex || state === -1) && background && 'Grid-Outline';
          const forceOutline = !unit && ((state === 1 && outline) || talentOutline);
          const hideNonPlayerLabel = disableGrid || (!disableEnemy && !!unit);

          return (
            <ButtonTile
              key={index}
              src={src}
              ariaLabel={unit ? unit : `Tile ${tileLabel}`}
              selected={!label && currentTile === index}
              label={tileLabel}
              hideLabel={(!hideUnits && hideNonPlayerLabel) || hideNumbers}
              hideImage={disableGrid || (state === 100 && hideLogo)}
              isEnemy={state === -1 && showUnit && !hideEnemy}
              isSwap={state === 2 && showUnit}
              // isTalent={talents && talents.has(TileIndexToPosition[index])}
              disabled={disabled || (!hideUnits && state === 100)}
              path={path}
              forceOutline={forceOutline}
              onClick={() => {
                onClick(tile);
              }}
              draggable={!disabled && showUnit}
              onDragStart={showUnit ? e => handleInternalDragStart(e, tile) : undefined}
              onDragOver={handleDragOver}
              onDrop={(e: DragEvent<HTMLButtonElement>) => handleDrop(e, tile)}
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
            <ButtonArtifact playerType={1} label="A2" {...getArtifactProps()} />
          </>
        )}
      </div>
    );
  });

  return (
    <div className="container-primary flex size-full md:w-156 flex-col items-center gap-2">
      {/* {label ? (
        <h2 className="flex items-center text-2xl min-h-12">{label}</h2>
      ) : (
        <Text
          className="h-12"
          value={title}
          label="Formation Title"
          placeholder="Formation Title"
          hideLabel
          setState={setTitle}
        />
      )} */}
      <EditorToggles />
      <div className="inset-black p-2 rounded-lg size-full flex items-center justify-center m-auto">
        {/* <div className="inset-primary"> */}
        <div id={id} className="relative flex flex-col">
          {tileDivs}
          {['dog', 'cat'].every(check => logo && compareStrings(logo, check)) && (
            <span className="inline-flex w-full text-sm text-outline items-center justify-end whitespace-pre pt-1 pr-2">
              {'Powered by '}
              <div className="relative logo h-6">
                <Image src={getImageURL('/assets/images/yaphalla-logo.png')} alt="Yaphalla" fill priority />
              </div>
            </span>
          )}
        </div>
        {/* </div> */}
      </div>
      <EditorClearButtons isRow />
    </div>
  );
};

export default EditorArena;
