import React from 'react';
import { useOwnerCms } from '../context/OwnerCmsContext';
import { resolveRealisticIcon } from '../data/realisticIcons';

interface Service3DIconProps {
  iconKey: string;
  size?: 'sm' | 'md' | 'lg';
  highlighted?: boolean;
}

/**
 * Frameless realistic photographic icon across all BASIT views.
 * Zero borders, zero frames, zero flat vector symbols.
 */
export const Service3DIcon: React.FC<Service3DIconProps> = ({
  iconKey: rawIconKey,
  size = 'md',
}) => {
  const cms = useOwnerCms();
  const iconKey = cms.resolveIconKey(rawIconKey);
  const { src, contain } = resolveRealisticIcon(iconKey);

  const containerSizeClass =
    size === 'lg'
      ? 'w-12 h-12 sm:w-13 sm:h-13'
      : size === 'sm'
        ? 'w-9 h-9'
        : 'w-11 h-11';

  return (
    <img
      src={src}
      alt={iconKey}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`${containerSizeClass} shrink-0 select-none transition-transform duration-200 group-hover:scale-105 ${
        contain ? 'object-contain' : 'object-cover rounded-xl'
      }`}
    />
  );
};
