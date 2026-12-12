'use client';
import * as htmlToImage from 'html-to-image';
import { Suspense, useEffect, useState } from 'react';

import type { FC } from 'react';

import EditorArena from '@/components/benchmark/EditorArena';
import ExportImage from '@/components/export-image/ExportImage';
import { filter } from '@/components/export-image/utils';
import EditorSidebar from '@/components/formation/EditorSidebar';
import { useFormation } from '@/components/formation/FormationProvider';

const EditorMain: FC = () => {
  const [isExport, setExport] = useState<boolean>(false);
  const { id, setEditArena, setCurrentArtifact, setCurrentTile } = useFormation();

  useEffect(() => {
    setCurrentTile(undefined);
    setCurrentArtifact(undefined);
  }, []);

  return (
    <div className="flex flex-col items-start gap-2 p-2 2xl:flex-row">
      <div className="size-full flex flex-col gap-2 items-start justify-center sm:w-fit">
        <Suspense
          fallback={<div className="container-primary w-full flex flex-col grow gap-2 p-2 sm:w-min">Loading...</div>}
        >
          <EditorSidebar variant="benchmark" />
        </Suspense>
      </div>
      <div className="flex flex-col gap-2 items-center">
        <EditorArena id={`benchmark-grid-${id}`}>
          <ExportImage
            selected={isExport}
            hasContainer={false}
            getImage={async () => {
              setExport(true);
              setEditArena(false);
              setCurrentArtifact(undefined);
              const unitGrid = document.getElementById(`benchmark-grid-${id}`);
              if (!unitGrid) {
                return false;
              }
              const image = await htmlToImage.toPng(unitGrid, { pixelRatio: 1, filter });

              return image;
            }}
            onClick={() => {
              setExport(false);
            }}
          />
        </EditorArena>
      </div>
    </div>
  );
};

export default EditorMain;
