import React from 'react';
import baitAlEilaKitchenPhoto from '../assets/images/bait_al_eila_kitchen_prep_1795368109434.jpg';

interface BaitAlEilaLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Bait Al-Eila Central Kitchen realistic visual mark (clean frameless photography).
 */
export const BaitAlEilaBrandLogo: React.FC<BaitAlEilaLogoProps> = ({
  className = 'w-14 h-14',
}) => {
  return (
    <img
      src={baitAlEilaKitchenPhoto}
      alt="مطبخ بيت العيلة | BAIT AL-EILA"
      title="مطبخ بيت العيلة | BAIT AL-EILA"
      loading="lazy"
      decoding="async"
      className={`rounded-2xl object-cover shrink-0 shadow-[0_6px_16px_rgba(74,0,79,0.22)] ${className}`}
    />
  );
};
