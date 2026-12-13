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
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-2.5 sm:p-4 bg-[#250027]/88 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[412px] max-h-[92dvh] overflow-y-auto rounded-[28px] border-2 border-[#FFD966] basit-royale-card text-white shadow-[0_28px_70px_-10px_rgba(255,59,207,0.65)] backdrop-blur-xl"
      >
        {/* 3D Royal Neon Top Header with BASIT Logo (#1 Visual Anchor) & Giant 10% (#2 Visual Anchor) */}
        <div
          className="relative px-4 pt-4 pb-5 rounded-b-[28px] basit-islamic-royal-surface border-b-2 border-[#FFD966] text-white shadow-[0_14px_32px_-8px_rgba(208,0,168,0.65)]"
        >
          {/* Close Button (>=44px touch target) */}
          <button
            type="button"
            onClick={onClose}
            aria-label={isRtl ? 'إغلاق النافذة الترحيبية' : 'Close promotional modal'}
            className="absolute top-3 end-3 w-11 h-11 rounded-full bg-[#38003C]/80 hover:bg-[#38003C] border border-[#FFD966]/80 text-white flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer z-10"
          >
            <X className="w-5 h-5 text-[#FFD966]" />
          </button>

          {/* #1 Largest Brand Anchor: BASIT Logo */}
          <div className="flex flex-col items-center text-center pt-1">
            <div className="w-20 h-20 rounded-full p-1 bg-[linear-gradient(135deg,#FFD966,#F5B335,#C88C16)] shadow-[0_12px_28px_rgba(0,0,0,0.4),0_0_24px_rgba(255,217,102,0.55)]">
              <div data-no-islamic className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center">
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
              <span className="text-[#FFD966]">|</span>
              <span className="font-latin text-[#FFD966]">BASIT</span>
            </div>

            {/* #2 Largest Visual Element After BASIT Logo: Giant 3D 10% Discount Centerpiece */}
            <div
              id="basit-exclusive-promo-title"
              className="mt-3 w-full rounded-[22px] px-4 py-3 bg-[#250027]/90 border-2 border-[#FFD966] shadow-[0_14px_30px_-6px_rgba(37,0,39,0.75)]"
            >
              <div className="flex items-center justify-center gap-3 leading-none">
                <span className="text-[46px] sm:text-[52px] font-black tracking-tight bg-[linear-gradient(180deg,#FFF8DC_0%,#FFD966_48%,#F5B335_100%)] bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(245,179,53,0.45)] tabular-nums">
                  {EXCLUSIVE_PROMO_DISCOUNT_PCT}%
                </span>
                <div className="text-start leading-tight">
                  <div className="text-[22px] sm:text-[25px] font-black text-white drop-shadow-xs">
                    {isRtl ? 'خصم حصري' : 'OFF'}
                  </div>
                  <div className="text-[11px] font-bold text-[#FFD966]">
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
          <div data-no-islamic className="rounded-[20px] overflow-hidden border-2 border-[#F5B335] bg-[#250027] shadow-[0_12px_26px_-8px_rgba(74,0,79,0.6)]">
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

          {/* Royal Beneficiary Attribution Card */}
          <div className="rounded-[18px] px-3.5 py-2.5 bg-[#38003C] border border-[#F5B335]/70 flex items-start gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] border border-[#FFD966]/75 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <Building2 className="w-4.5 h-4.5 text-[#FFD966]" />
            </span>
            <p className="text-xs font-black leading-relaxed text-white">
              {isRtl ? EXCLUSIVE_PROMO_BENEFICIARY_AR : EXCLUSIVE_PROMO_BENEFICIARY_EN}
            </p>
          </div>

          {/* 3 Featured Products Clear Listing */}
          <div className="rounded-[20px] p-3 bg-[#38003C] border border-[#F5B335]/70 space-y-2">
            <div className="text-xs font-black text-[#FFD966]">
              {isRtl ? 'المنتجات المشمولة في العرض الحصري:' : 'Featured Exclusive Products:'}
            </div>
            <div className="divide-y divide-[#F5B335]/25">
              {EXCLUSIVE_PROMO_PRODUCTS.map((item) => (
                <div key={item.id} className="py-2 first:pt-1 last:pb-0.5 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FFD966] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white leading-snug">
                      {isRtl ? item.titleAr : item.titleEn}
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#FFD966]/90 leading-snug">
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
                ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-200'
                : 'bg-[#38003C] border-[#F5B335]/60 text-[#FFD966]'
            }`}
          >
            {eligibility.isEligible ? (
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
            ) : (
              <Lock className="w-4.5 h-4.5 text-[#FFD966] shrink-0" />
            )}
            <span className="font-bold leading-snug">
              {isRtl ? eligibility.badgeLabelAr : eligibility.badgeLabelEn}
            </span>
          </div>

          {/* Primary CTA: "احجز عرضك الآن" */}
          <button
            type="button"
            onClick={onBookNow}
            className="w-full min-h-[50px] px-5 py-3 rounded-2xl basit-glass-btn-primary border-2 border-[#FFD966] text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_14px_28px_-6px_rgba(255,59,207,0.6)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isRtl ? 'احجز عرضك الآن' : 'Book Your Offer Now'}</span>
            <ArrowIcon className="w-4.5 h-4.5 text-[#FFD966]" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl text-xs font-bold text-[#FFD966] bg-[#38003C]/70 hover:bg-[#38003C] border border-[#F5B335]/40 transition-colors cursor-pointer"
          >
            {isRtl ? 'إغلاق والانتقال للتطبيق' : 'Close & Continue to App'}
          </button>
        </div>
      </div>
    </div>
  );
};
