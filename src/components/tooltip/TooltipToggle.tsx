'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { TooltipProps } from '@/components/tooltip/Tooltip';
import type { FC, PropsWithChildren } from 'react';

import { joinStrings } from '@/utils/utils';

interface TooltipToggleProps extends PropsWithChildren, TooltipProps {
  callback: () => void;
}

const TooltipToggle: FC<TooltipToggleProps> = ({ className, children, callback }) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<string>('');

  const updatePosition = () => {
    const tooltip = tooltipRef.current;

    if (!tooltip || tooltip.offsetParent === null) {
      return;
    }

    const { left, right } = tooltip.getBoundingClientRect();

    if (left < 0) {
      setPosition('left-0 !translate-x-0');
    } else if (right > window.innerWidth) {
      setPosition('right-0 !translate-x-0');
    } else {
      setPosition('');
    }
  };

  useLayoutEffect(() => {
    updatePosition();
  });

  useEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) {
      return;
    }

    const observer = new MutationObserver(() => {
      requestAnimationFrame(updatePosition);
    });

    observer.observe(tooltip, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', updatePosition);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        callback();
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);

    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
    };
  }, [callback]);

  return (
    <div ref={tooltipRef} className={joinStrings('container-primary !p-1 absolute w-fit z-10', position, className)}>
      {children}
    </div>
  );
};

export default TooltipToggle;
