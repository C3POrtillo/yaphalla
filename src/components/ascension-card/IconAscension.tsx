import Image from 'next/image';

import type { Ascension } from '@/utils/types';
import type { FC } from 'react';

import { compareStrings, getImageURL, joinStrings } from '@/utils/utils';

interface IconAscensionProps {
  src: Ascension;
  hasAlt?: boolean;
  size: `w-${number | 'full'}` | `h-${number | 'full'}`;
  className?: string;
}

const IconAscension: FC<IconAscensionProps> = ({ src, hasAlt, size, className }) => {
  if (!compareStrings(src, 'None')) {
    return null;
  }

  return (
    <div className={joinStrings('ascension-icon relative group', size, className)}>
      <Image
        src={getImageURL(`/assets/images/ascension/icon/${src.toLowerCase()}.png`)}
        alt={hasAlt ? src : ''}
        fill
        objectFit="cover"
      />
    </div>
  );
};

export default IconAscension;
