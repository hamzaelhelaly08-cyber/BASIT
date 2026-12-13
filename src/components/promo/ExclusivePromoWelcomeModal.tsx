import React from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';
import {
  EXCLUSIVE_PROMO_AD_IMAGE,
  EXCLUSIVE_PROMO_BENEFICIARY_AR,
  EXCLUSIVE_PROMO_BENEFICIARY_EN,
  EXCLUSIVE_PROMO_DISCOUNT_PCT,
  EXCLUSIVE_PROMO_PRODUCTS,
  type PromoEligibilityResult,
} from '../../data/exclusivePromoData';

interface ExclusivePromoWelcomeModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  eligibility: PromoEligibilityResult;
  onClose: () => void;
  onBookNow: () => void;
}

export const ExclusivePromoWelcomeModal: React.FC<ExclusivePromoWelcomeModalProps> = ({
  isOpen,
  lang,
  eligibility,
  onClose,
  onBookNow,
}) => {
  if (!isOpen) return null;

  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="basit-exclusive-promo-title"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-2.5 sm:p-4 bg-[#1D0518]/82 backdrop-blur-md"
    >
      <div
        data-no-islamic
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[412px] max-h-[92dvh] overflow-y-auto rounded-[28px] border-2 border-[#F3D29B] bg-[linear-gradient(160deg,rgba(255,248,252,0.97)_0%,rgba(253,244,249,0.94)_55%,rgba(248,215,234,0.96)_100%)] dark:bg-[linear-gradient(160deg,rgba(51,9,42,0.97)_0%,rgba(36,6,30,0.98)_100%)] text-[#2D0720] dark:text-white shadow-[0_28px_70px_-10px_rgba(235,40,133,0.65),0_0_0_1px_rgba(243,210,155,0.45),inset_0_2px_6px_rgba(255,255,255,0.9)] backdrop-blur-xl"
      >
        {/* 3D Royal Neon Top Header with BASIT Logo (#1 Visual Anchor) & Giant 10% (#2 Visual Anchor) */}
        <div
          data-no-islamic
          className="relative px-4 pt-4 pb-5 rounded-b-[28px] bg-[linear-gradient(135deg,#EB2885_0%,#D41872_44%,#8F0E54_82%,#4F0C36_100%)] border-b-2 border-[#F3D29B] text-white shadow-[0_14px_32px_-8px_rgba(212,24,114,0.65),inset_0_1px_2px_rgba(255,255,255,0.35)]"
        >
          {/* Close Button (>=44px touch target) */}
          <button
            type="button"
            onClick={onClose}
            aria-label={isRtl ? 'إغلاق النافذة الترحيبية' : 'Close promotional modal'}
            className="absolute top-3 end-3 w-11 h-11 rounded-full bg-[#1D0518]/45 hover:bg-[#1D0518]/75 border border-[#F3D29B]/75 text-white flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer z-10"
          >
            <X className="w-5 h-5 text-[#F3D29B]" />
          </button>

          {/* #1 Largest Brand Anchor: BASIT Logo */}
          <div className="flex flex-col items-center text-center pt-1">
            <div className="w-20 h-20 rounded-full p-1 bg-[linear-gradient(135deg,#F3D29B,#E5B869,#C98E42)] shadow-[0_12px_28px_rgba(0,0,0,0.4),0_0_24px_rgba(243,210,155,0.55)]">
              <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center">
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT | باسط"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 text-lg font-black tracking-tight text-white drop-shadow-sm">
              <span>باسط</span>
              <span className="text-[#F3D29B]">|</span>
              <span className="font-latin text-[#F3D29B]">BASIT</span>
            </div>

            {/* #2 Largest Visual Element After BASIT Logo: Giant 3D 10% Discount Centerpiece */}
            <div
              id="basit-exclusive-promo-title"
              className="mt-3 w-full rounded-[22px] px-4 py-3 bg-[linear-gradient(145deg,rgba(79,12,54,0.88)_0%,rgba(29,5,24,0.92)_100%)] border-2 border-[#F3D29B] shadow-[0_14px_30px_-6px_rgba(29,5,24,0.65),inset_0_1px_4px_rgba(255,255,255,0.28)]"
            >
              <div className="flex items-center justify-center gap-3 leading-none">
                <span className="text-[46px] sm:text-[52px] font-black tracking-tight bg-[linear-gradient(180deg,#FFF6D6_0%,#F3D29B_48%,#E5B869_100%)] bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(229,184,105,0.45)] tabular-nums">
                  {EXCLUSIVE_PROMO_DISCOUNT_PCT}%
                </span>
                <div className="text-start leading-tight">
                  <div className="text-[22px] sm:text-[25px] font-black text-white drop-shadow-xs">
                    {isRtl ? 'خصم حصري' : 'OFF'}
                  </div>
                  <div className="text-[11px] font-bold text-[#F3D29B]">
                    {isRtl ? 'بدون حد أدنى للطلب' : 'No minimum order'}
                  </div>
                </div>
              </div>
              <div className="mt-1.5 text-[11px] font-bold text-white/90">
                {isRtl
                  ? 'الخصم متاح على أي كمية من المنتجات المختارة'
                  : 'Discount applies to any quantity on selected items'}
              </div>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 space-y-3.5">
          {/* Attached Promotional Visual — Unaltered, Clean Gold Frame */}
          <div className="rounded-[20px] overflow-hidden border-2 border-[#E5B869] bg-[#1D0518] shadow-[0_12px_26px_-8px_rgba(79,12,54,0.5)]">
            <img
              src={EXCLUSIVE_PROMO_AD_IMAGE}
              alt={
                isRtl
                  ? 'عرض باسط الحصري: تمر الوادي 700 جرام، عسل طبيعي بالمكسرات 450 جرام، زعفران إيراني 100%'
                  : 'BASIT Exclusive Offer: Al-Wadi Dates 700g, Natural Honey with Nuts 450g, 100% Iranian Saffron'
              }
              referrerPolicy="no-referrer"
              className="w-full h-auto block object-cover"
            />
          </div>

          {/* Pearl Glass 3D Beneficiary Attribution Card */}
          <div className="rounded-[18px] px-3.5 py-2.5 bg-white/80 dark:bg-[#4F0C36]/75 backdrop-blur-md border border-[#E5B869]/80 shadow-[0_8px_20px_-8px_rgba(212,24,114,0.28),inset_0_1px_2px_rgba(255,255,255,0.85)] flex items-start gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#EB2885,#8F0E54)] border border-[#F3D29B]/70 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <Building2 className="w-4.5 h-4.5 text-[#F3D29B]" />
            </span>
            <p className="text-xs font-black leading-relaxed text-[#4F0C36] dark:text-[#FDF6F8]">
              {isRtl ? EXCLUSIVE_PROMO_BENEFICIARY_AR : EXCLUSIVE_PROMO_BENEFICIARY_EN}
            </p>
          </div>

          {/* 3 Featured Products Clear Listing */}
          <div className="rounded-[20px] p-3 bg-white/85 dark:bg-[#4F0C36]/65 backdrop-blur-md border border-[#E5B869]/75 shadow-[0_8px_20px_-8px_rgba(79,12,54,0.2),inset_0_1px_2px_rgba(255,255,255,0.85)] space-y-2">
            <div className="text-xs font-black text-[#8F0E54] dark:text-[#F3D29B]">
              {isRtl ? 'المنتجات المشمولة في العرض الحصري:' : 'Featured Exclusive Products:'}
            </div>
            <div className="divide-y divide-[#E9C6D9]/70 dark:divide-[#8F0E54]/60">
              {EXCLUSIVE_PROMO_PRODUCTS.map((item) => (
                <div key={item.id} className="py-2 first:pt-1 last:pb-0.5 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D41872] dark:text-[#F3D29B] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#2D0720] dark:text-white leading-snug">
                      {isRtl ? item.titleAr : item.titleEn}
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#74365C] dark:text-[#F3D29B]/90 leading-snug">
                      {isRtl ? item.specBadgeAr : item.specBadgeEn}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Account Eligibility Verification Indicator */}
          <div
            className={`rounded-[16px] px-3 py-2.5 border flex items-center gap-2.5 text-xs ${
              eligibility.isEligible
                ? 'bg-[#F0FDF4] dark:bg-[#14532D]/40 border-[#52B714]/50 text-[#166534] dark:text-[#BBF7D0]'
                : 'bg-[#FFF7FB] dark:bg-[#4F0C36]/80 border-[#D41872]/35 text-[#4F0C36] dark:text-[#F3D29B]'
            }`}
          >
            {eligibility.isEligible ? (
              <ShieldCheck className="w-4.5 h-4.5 text-[#52B714] shrink-0" />
            ) : (
              <Lock className="w-4.5 h-4.5 text-[#D41872] dark:text-[#F3D29B] shrink-0" />
            )}
            <span className="font-bold leading-snug">
              {isRtl ? eligibility.badgeLabelAr : eligibility.badgeLabelEn}
            </span>
          </div>

          {/* Primary CTA: "احجز عرضك الآن" */}
          <button
            type="button"
            onClick={onBookNow}
            className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-[linear-gradient(135deg,#EB2885_0%,#D41872_48%,#8F0E54_100%)] border-2 border-[#F3D29B] text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_14px_28px_-6px_rgba(235,40,133,0.6),inset_0_1px_3px_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isRtl ? 'احجز عرضك الآن' : 'Book Your Offer Now'}</span>
            <ArrowIcon className="w-4.5 h-4.5 text-[#F3D29B]" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl text-xs font-bold text-[#74365C] dark:text-[#F3D29B] hover:bg-[#F8D7EA]/50 dark:hover:bg-[#4F0C36]/60 transition-colors cursor-pointer"
          >
            {isRtl ? 'إغلاق والانتقال للتطبيق' : 'Close & Continue to App'}
          </button>
        </div>
      </div>
    </div>
  );
};
