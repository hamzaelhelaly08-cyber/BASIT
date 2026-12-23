import React from 'react';

/** Official transparent Green Nile Harvest (GNH) squircle logo/icon (no white background). */
export const GNH_OFFICIAL_LOGO_SRC =
  '/assets/aistudio/gnh_official_icon_transparent.png';

/** Official unmodified transparent Green Nile Harvest Export Membership Card (front & back). */
export const GNH_OFFICIAL_CARD_SRC =
  '/assets/aistudio/Gemini_Generated_Image_6246c96fae0754b1_314fe9d3.png';

export interface GnhExportMembershipCardProps {
  holderName?: string;
  company?: string;
  tier?: string;
  validUntil?: string;
  memberId?: string;
  logoSrc?: string;
  isRtl?: boolean;
  defaultFace?: 'front' | 'back';
  showFlipHint?: boolean;
  className?: string;
}

export const GnhExportMembershipCard: React.FC<GnhExportMembershipCardProps> = ({
  isRtl = true,
  className = '',
}) => {
  return (
    <div className={`w-full flex items-center justify-center ${className}`}>
      <img
        src={GNH_OFFICIAL_CARD_SRC}
        alt={
          isRtl
            ? 'بطاقة عضوية التصدير الرسمية لحصاد النيل الأخضر (الوجه والظهر)'
            : 'Official Green Nile Harvest Export Membership Card (Front & Back)'
        }
        draggable={false}
        className="w-full h-auto object-contain block select-none"
      />
    </div>
  );
};
