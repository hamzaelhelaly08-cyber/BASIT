import React from 'react';
import { PlayCircle, ShieldCheck, Smartphone, X } from 'lucide-react';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';
import { PWAInstallButton } from '../PWAInstallButton';

interface AboutBasitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayWelcomeVideo: () => void;
}

export const AboutBasitModal: React.FC<AboutBasitModalProps> = ({
  isOpen,
  onClose,
  onReplayWelcomeVideo,
}) => {
  if (!isOpen) return null;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[406px] max-h-[90dvh] overflow-y-auto rounded-[28px] basit-royale-card text-white border-2 border-[#F5B335] shadow-2xl p-5 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div data-no-islamic className="w-14 h-14 rounded-2xl border-2 border-[#F5B335] shadow-sm shrink-0 overflow-hidden bg-white p-0.5">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT | باسط — الشعار الرسمي"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-white">
                عن BASIT | باسط
              </h2>
              <p className="text-xs font-bold text-[#FFD966] leading-snug">
                الشركة الوطنية اللوجستية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/65 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#FFD966]" />
          </button>
        </div>

        <p className="text-xs text-white/90 leading-relaxed">
          منصة <span className="font-black text-[#FFD966]">BASIT | باسط</span>{' '}
          هي الذراع الرقمي الموحد للشركة الوطنية اللوجستية في تجربة تطبيق موبايل متكاملة
          تشمل تعاقدات العملاء، المطابخ المركزية، المنيوهات المعتمدة، كارت باسط، وجبات الخير والإغاثة والطوارئ، ونظام المصانع.
        </p>

        {/* Replay Official Welcome Video */}
        <button
          type="button"
          id="basit-about-replay-video-btn"
          onClick={() => {
            onClose();
            onReplayWelcomeVideo();
          }}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 border border-[#FFD966] shadow-sm cursor-pointer transition-all hover:brightness-105"
        >
          <PlayCircle className="w-5 h-5 text-[#FFD966]" />
          <span>إعادة عرض شاشة الترحيب الرسمية</span>
        </button>

        {/* App Installation Section (PWA + Android Capacitor Readiness) */}
        <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/55 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#FFD966]">
            <Smartphone className="w-4 h-4 text-[#FFD966]" />
            <span>تثبيت تطبيق BASIT على الهاتف</span>
          </div>
          <p className="text-[11px] text-white/85 leading-relaxed">
            يمكن تثبيت المنصة كتطبيق ويب تقدمي (PWA) عبر المتصفح على Android وiPhone بالأيقونة
            الرسمية المعتمدة دون شريط المتصفح.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton isRtl className="w-full justify-center min-h-[44px]" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-[#FFD966] pt-1">
          <ShieldCheck className="w-4 h-4 text-[#52B714] shrink-0" />
          <span>الهوية الرسمية والشعار وشاشة الترحيب وبطاقة باسط مفعّلة ومعتمدة من الشركة الوطنية اللوجستية.</span>
        </div>
      </div>
    </div>
  );
};
