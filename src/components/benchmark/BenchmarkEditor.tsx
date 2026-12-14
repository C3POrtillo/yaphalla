'use client';
import type { ComponentPropsWithoutRef, FC } from 'react';

import EditorMain from '@/components/benchmark/EditorMain';
import Container from '@/components/container/Container';
import { useFormation } from '@/components/formation/FormationProvider';
import { joinStrings } from '@/utils/utils';

const BenchmarkEditor: FC<ComponentPropsWithoutRef<'section'>> = ({ className }) => {
  const { id, currentId } = useFormation();

  return (
    id === currentId && (
      <>
        <Container className={joinStrings('2xl:max-w-[1920px]', className)}>
          <EditorMain />
        </Container>
      </>
    )
  );
};

export default BenchmarkEditor;
