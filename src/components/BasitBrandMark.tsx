import React from 'react';
export const BASIT_OFFICIAL_LOGO_PNG = '/assets/aistudio/Gemini_Generated_Image_uhyy1wuhyy1wuhyy_098e3def.png';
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
        data-no-islamic="true"
        className={`relative shrink-0 ${sizeClass} bg-white border-2 border-[#F5B335] shadow-[0_4px_14px_rgba(245,179,53,0.4)] flex items-center justify-center overflow-hidden ${className}`}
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
            <span className="text-sm sm:text-base font-black tracking-tight text-[#68005F]">
              BASIT
            </span>
            <span className="text-xs font-extrabold text-[#9B0087]">
              | باسط
            </span>
          </div>
          <span className="block text-[10px] font-bold text-[#111111] leading-snug">
            {isRtl ? 'الهوية الرسمية المعتمدة' : 'Official Brand Identity'}
          </span>
        </div>
      )}
    </div>
  );
};
