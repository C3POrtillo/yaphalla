import Image from 'next/image';

import type { InputSizeTypes } from '@/utils/siteTypes';
import type { FC } from 'react';

import { getDetailIconSize, getDetailSrc } from '@/components/hero/utils';
import { joinStrings } from '@/utils/utils';

interface IconDetail {
  src: string;
  size?: InputSizeTypes;
  className?: string;
  aspectRatio?: string;
}

const IconDetail: FC<IconDetail> = ({ src, size = 'base', className, aspectRatio = 'aspect-square' }) => {
  const formattedSrc = getDetailSrc(src);
  if (!formattedSrc) {
    return;
  }

  return (
    <div
      className={joinStrings(
        aspectRatio,
        'group relative flex justify-center items-center',
        className || getDetailIconSize(size),
      )}
    >
      <Image key={formattedSrc} src={formattedSrc} alt={formattedSrc} fill sizes="64px" unoptimized priority />
    </div>
  );
};

export default IconDetail;
