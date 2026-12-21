import React, { useState } from 'react';
import type { SectorIconName } from '../../data/phase1Sectors';
import { SectorIcon } from './SectorIcon';

interface SectorMediaImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  iconName: SectorIconName;
  aspectClass?: string;
  fit?: 'cover' | 'contain';
  eager?: boolean;
  className?: string;
}

export const SectorMediaImage: React.FC<SectorMediaImageProps> = ({
  src,
  alt,
  fallbackTitle,
  iconName,
  aspectClass = 'aspect-[4/3]',
  fit = 'cover',
  eager = false,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#FFFFFF] ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-300 group-hover:scale-[1.03]`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-[#FFFFFF] text-center">
          <SectorIcon name={iconName} className="w-11 h-11" />
          <span className="text-xs font-bold text-[#111111]">{fallbackTitle}</span>
        </div>
      )}
    </div>
  );
};
