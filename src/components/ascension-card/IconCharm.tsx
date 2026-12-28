import Image from 'next/image';

import type { FC } from 'react';

import { type Charm, colorByCharms } from '@/components/ascension-card/types';
import { compareStrings, getImageURL, joinStrings } from '@/utils/utils';

interface IconCharmProps {
  src: Charm;
  hasAlt?: boolean;
  size: `w-${number | 'full'}` | `h-${number | 'full'}` | `size-${number | 'full'}`;
}

const IconCharm: FC<IconCharmProps> = ({ src, hasAlt, size }) => {
  if (!compareStrings(src, 'None')) {
    return null;
  }

  return (
    <div
      className={joinStrings(
        'ratio-square relative border-3 rounded-full inset-ring-1 inset-ring-white',
        `charm-${colorByCharms[src]}`,
        size,
      )}
    >
      {/* <div className={joinStrings('absolute inset-0 m-auto rounded-full', `charm-${colorByCharms[src]}`, 'size-7')}/> */}
      <Image
        src={getImageURL(`/assets/images/charms/icon_${src.toLowerCase()}.png`)}
        className="rounded-full white-image-outline"
        alt={hasAlt ? src : ''}
        fill
        objectFit="cover"
      />
    </div>
  );
};

export default IconCharm;
