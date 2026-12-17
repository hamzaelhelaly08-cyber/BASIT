import React from 'react';
import type { SectorIconName } from '../../data/phase1Sectors';
import { resolveRealisticIcon } from '../../data/realisticIcons';

interface SectorIconProps {
  name: SectorIconName;
  className?: string;
}

export const SectorIcon: React.FC<SectorIconProps> = ({
  name,
  className = 'w-8 h-8',
}) => {
  const { src, contain } = resolveRealisticIcon(name);

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`${className} shrink-0 ${contain ? 'object-contain' : 'object-cover rounded-lg'}`}
    />
  );
};
