import React from 'react';
import { PlayCircle, ShieldCheck, Smartphone, X } from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';
import { PWAInstallButton } from '../PWAInstallButton';

interface AboutBasitModalProps {
  isOpen: boolean;
  lang?: LanguageCode;
  onClose: () => void;
  onReplayWelcomeVideo: () => void;
}

export const AboutBasitModal: React.FC<AboutBasitModalProps> = ({
  isOpen,
  lang = 'ar',
  onClose,
  onReplayWelcomeVideo,
}) => {
  if (!isOpen) return null;
  const isRtl = lang === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[406px] max-h-[90dvh] overflow-y-auto rounded-[28px] bg-white text-[#111111] border border-[#D000A8]/25 shadow-2xl p-5 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-2xl border border-[#D000A8]/25 shadow-sm shrink-0 overflow-hidden bg-white p-0.5">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt={isRtl ? 'BASIT | باسط — الشعار الرسمي' : 'BASIT Official Logo'}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-[#68005F]">
                {isRtl ? 'عن BASIT | باسط' : 'About BASIT'}
              </h2>
              <p className="text-xs font-bold text-[#111111] leading-snug">
                {isRtl ? 'الشركة الوطنية اللوجستية' : 'National Logistics Catering Co.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isRtl ? 'إغلاق' : 'Close'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#111111] leading-relaxed">
          {isRtl ? (
            <>
              منصة <span className="font-black text-[#68005F]">BASIT | باسط</span>{' '}
              هي الذراع الرقمي الموحد للشركة الوطنية اللوجستية في تجربة تطبيق موبايل متكاملة
              تشمل تعاقدات العملاء، المطابخ المركزية، المنيوهات المعتمدة، كارت باسط، وجبات الخير والإغاثة والطوارئ، ونظام المصانع.
            </>
          ) : (
            <>
              <span className="font-black text-[#68005F]">BASIT</span> is the unified digital
              platform of National Logistics Catering Co., covering corporate contracts,
              central kitchens, approved menus, BASIT Card benefits, charity & emergency meals,
              Green Nile Harvest export, and BASIT ZERO.
            </>
          )}
        </p>

        {/* Replay Official Welcome Video */}
        <button
          type="button"
          id="basit-about-replay-video-btn"
          onClick={() => {
            onClose();
            onReplayWelcomeVideo();
          }}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 border border-[#F5B335]/70 shadow-sm cursor-pointer transition-all hover:brightness-105"
        >
          <PlayCircle className="w-5 h-5" />
          <span>{isRtl ? 'إعادة عرض شاشة الترحيب الرسمية' : 'Replay Official Welcome Screen'}</span>
        </button>

        {/* App Installation Section (PWA + Android Capacitor Readiness) */}
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
            <Smartphone className="w-4 h-4 text-[#68005F]" />
            <span>{isRtl ? 'تثبيت تطبيق BASIT على الهاتف' : 'Install BASIT App on Mobile'}</span>
          </div>
          <p className="text-[11px] text-[#111111] leading-relaxed">
            {isRtl
              ? 'يمكن تثبيت المنصة كتطبيق ويب تقدمي (PWA) عبر المتصفح على Android وiPhone بالأيقونة الرسمية المعتمدة دون شريط المتصفح.'
              : 'Install the platform as a standalone Progressive Web App (PWA) on Android & iPhone with the official app icon.'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton isRtl={isRtl} className="w-full justify-center min-h-[44px]" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-[#111111] pt-1">
          <ShieldCheck className="w-4 h-4 text-[#68005F] shrink-0" />
          <span>
            {isRtl
              ? 'الهوية الرسمية والشعار وشاشة الترحيب وبطاقة باسط مفعّلة ومعتمدة من الشركة الوطنية اللوجستية.'
              : 'Official BASIT identity, logo, and membership card are verified by National Logistics Co.'}
          </span>
        </div>
      </div>
    </div>
  );
};
