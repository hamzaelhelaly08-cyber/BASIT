import React from 'react';
import { GNH_OFFICIAL_LOGO_SRC } from './GnhExportMembershipCard';

export interface GnhExportAppIconProps {
  /** Pixel width & height (square). */
  size?: number;
  /** Kept for caller compatibility; official transparent icon PNG already contains its original caption. */
  showCaption?: boolean;
  className?: string;
  alt?: string;
}

/**
 * Official Green Nile Harvest (GNH) entry icon with a natural transparent background.
 */
export const GnhExportAppIcon: React.FC<GnhExportAppIconProps> = ({
  size = 56,
  className = '',
  alt = 'Green Nile Harvest — Export & Logistics',
}) => {
  return (
    <img
      src={GNH_OFFICIAL_LOGO_SRC}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className={`shrink-0 object-contain block select-none ${className}`}
    />
  );
};
