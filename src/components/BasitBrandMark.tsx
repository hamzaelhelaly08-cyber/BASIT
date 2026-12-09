import React from 'react';
import basitOfficialBLogoImg from '../assets/basit-official-b-logo.png';

export const BASIT_OFFICIAL_LOGO_PNG = basitOfficialBLogoImg;
export const BASIT_IDENTITY_BOARD_IMG = BASIT_OFFICIAL_LOGO_PNG;

interface BasitBrandMarkProps {
  customLogoDataUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'purple' | 'yellow' | 'bilingual_banner';
  showBadgeWordmark?: boolean;
  isRtl?: boolean;
  onUploadLogo?: (dataUrl: string) => void;
  className?: string;
}

/**
 * Official BASIT | باسط Brand Mark component.
 * Renders the approved official BASIT | باسط logo cleanly without distortion.
 */
export const BasitBrandMark: React.FC<BasitBrandMarkProps> = ({
  customLogoDataUrl,
  size = 'md',
  showBadgeWordmark = false,
  isRtl = true,
  className = '',
}) => {
  const sizeClass =
    size === 'xs'
      ? 'w-8 h-8 sm:w-9 sm:h-9 rounded-[10px]'
      : size === 'sm'
        ? 'w-11 h-11 sm:w-12 sm:h-12 rounded-[14px]'
        : size === 'md'
          ? 'w-14 h-14 sm:w-16 sm:h-16 rounded-[18px]'
          : size === 'lg'
            ? 'w-20 h-20 sm:w-24 sm:h-24 rounded-[22px]'
            : 'w-28 h-28 sm:w-32 sm:h-32 rounded-[26px]';

  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <div
        className={`relative shrink-0 ${sizeClass} bg-white border border-white/80 shadow-sm flex items-center justify-center overflow-hidden ${className}`}
      >
        <img
          src={customLogoDataUrl || BASIT_OFFICIAL_LOGO_PNG}
          alt="BASIT | باسط — الشعار الرسمي"
          referrerPolicy="no-referrer"
          className="relative z-0 w-full h-full object-contain rounded-[inherit]"
        />
      </div>
      {showBadgeWordmark && (
        <div className="min-w-0 text-start">
          <div className="flex items-center gap-1.5">
            <span className="text-sm sm:text-base font-black tracking-tight text-[#1F1F24] dark:text-white">
              BASIT
            </span>
            <span className="text-xs font-extrabold text-[#FF4D8D] dark:text-[#FF4D8D]">
              | باسط
            </span>
          </div>
          <span className="block text-[10px] font-bold text-[#64748B] dark:text-[#C4B5FD] truncate">
            {isRtl ? 'الهوية الرسمية المعتمدة' : 'Official Brand Identity'}
          </span>
        </div>
      )}
    </div>
  );
};
