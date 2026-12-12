'use client';
import type { CardAscensionProps } from '@/components/ascension-card/CardAscension';
import type { FC } from 'react';

import CardDeckAscension from '@/components/ascension-card/CardDeckAscension';

interface EditorAscensionProps extends CardAscensionProps {
  teams?: Set<string>[];
  label?: string;
  hasLabel?: boolean;
}

const EditorAscension: FC<EditorAscensionProps> = ({ teams, styleType, label, hasLabel, variant = 'full' }) =>
  teams?.map(
    (units, i) =>
      !!units.size && (
        <CardDeckAscension
          key={`ascension-deck-${i}`}
          units={units}
          label={label ? `${label} ${i + 1}` : `Team ${i + 1}`}
          hasLabel={hasLabel}
          styleType={styleType}
          variant={variant}
        />
      ),
  );

export default EditorAscension;
