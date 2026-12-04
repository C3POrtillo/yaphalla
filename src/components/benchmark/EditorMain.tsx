'use client';
import * as htmlToImage from 'html-to-image';
import { Suspense, useEffect, useState } from 'react';


import type { FC } from 'react';

import ExportImage from '@/components/export-image/ExportImage';
import EditorArena from '@/components/benchmark/EditorArena';
import EditorSidebar from '@/components/formation/EditorSidebar';
import { useFormation } from '@/components/formation/FormationProvider';
import TilePreview from '@/components/formation/PreviewArena';
import { TileData } from '@/components/formation/types';

const EditorMain: FC = () => {
  const [isExport, setExport] = useState<boolean>(false);
  const { id, isEditArena, setEditArena, setCurrentArtifact, setCurrentTile } = useFormation();

  useEffect(() => {
    setCurrentTile(undefined);
  }, []);

  const unitProps = {
    id: `unit-grid-${id}`,
    hideEnemy: true,
    hideEmpty: true,
    hideNumbers: true,
    hideEmptyArtifact: true,
    disableEmpty: true,
    hideTalents: true,
    disableObstacles: true,
  };

  return (
    <div className="w-full flex flex-col items-start gap-2 p-2 2xl:flex-row">
      <div className="size-full flex flex-col gap-2 items-start justify-center sm:w-fit">
        <Suspense
          fallback={<div className="container-primary w-full flex flex-col grow gap-2 p-2 sm:w-min">Loading...</div>}
        >
          <EditorSidebar variant="benchmark" />
        </Suspense>
        {/* <EditorArena {...gridProps} /> */}
      </div>
      <div className="flex flex-col gap-2 items-center">
        <EditorArena onClick={() => {}} {...unitProps} hideInputs disableAll>
          <ExportImage
            disabled={isEditArena}
            selected={isExport}
            getImage={async () => {
              setExport(true);
              setEditArena(false);
              setCurrentArtifact(undefined);
              const unitGrid = document.getElementById(`unit-grid-${id}`);
              if (!unitGrid) {
                return false;
              }
              const image = await htmlToImage.toPng(unitGrid, { pixelRatio: 1 });

              return image;
            }}
            onClick={() => {
              setExport(false);
            }}
            hasContainer={false}
          />
        </EditorArena>
      </div>
    </div>
  );
};

export default EditorMain;
