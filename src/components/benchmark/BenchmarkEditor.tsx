'use client';
import type { ComponentPropsWithoutRef, FC } from 'react';

import EditorMain from '@/components/benchmark/EditorMain';
import Container from '@/components/container/Container';
import { useFormation } from '@/components/formation/FormationProvider';
import SelectBackgroundHex from '@/components/formation/SelectBackgroundHex';
import Modal from '@/components/modal/Modal';
import { joinStrings } from '@/utils/utils';

const BenchmarkEditor: FC<ComponentPropsWithoutRef<'section'>> = ({ className }) => {
  const { subMenu, id, currentId, modalActive, setModalActive } = useFormation();

  return (
    id === currentId && (
      <>
        <Container className={joinStrings('2xl:max-w-[1920px]', className)}>
          <EditorMain />
        </Container>
        {modalActive && (
          <Modal callback={() => setModalActive(false)}>{subMenu === 1 && <SelectBackgroundHex />}</Modal>
        )}
      </>
    )
  );
};

export default BenchmarkEditor;
