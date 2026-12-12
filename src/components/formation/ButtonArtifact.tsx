'use client';
import type { DragEvent, FC } from 'react';

import { useFormation } from '@/components/formation/FormationProvider';
import HexImage from '@/components/hex-tiles/HexImage';
import { createDragClone, getArtifactPath } from '@/components/hex-tiles/utils';

interface ButtonArtifactProps {
  playerType: number;
  label: string;
  hideNumbers?: boolean;
  hideArtifacts?: boolean;
  disableArtifacts?: boolean;
  hideEmptyArtifact?: boolean;
}

const ButtonArtifact: FC<ButtonArtifactProps> = ({
  playerType,
  label,
  hideNumbers,
  hideArtifacts,
  disableArtifacts,
  hideEmptyArtifact,
}) => {
  const { currentArtifact, setArtifact, artifactData } = useFormation();
  const key = playerType === 0 ? 'player' : 'enemy';
  const artifact = !!artifactData[key].length && artifactData[key][0];
  const isArtifactDisabled = hideArtifacts || disableArtifacts || (hideEmptyArtifact && !artifact);

  const handleDragStart = (e: DragEvent<HTMLButtonElement>) => {
    createDragClone(e);
  };

  return (
    <button
      className="hex-button cursor-pointer disabled:cursor-auto"
      onClick={() => setArtifact(playerType, artifact)}
      onDragStart={handleDragStart}
      disabled={isArtifactDisabled}
    >
      <HexImage
        src={artifact || 'Artifact-Hex'}
        selected={currentArtifact === playerType && !hideArtifacts}
        label={artifact ? undefined : label}
        hideLabel={hideNumbers || isArtifactDisabled}
        path={getArtifactPath(artifact || '')}
        disabled={isArtifactDisabled}
        hideImage={isArtifactDisabled}
      />
    </button>
  );
};

export default ButtonArtifact;
