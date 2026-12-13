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
      className="fixed inset-0 z-50 bg-[#1D0518]/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[406px] max-h-[90dvh] overflow-y-auto rounded-[28px] bg-[#FFFFFF] dark:bg-[#33092A] text-[#2D0720] dark:text-[#FDF6F8] border border-[#E5B869] shadow-2xl p-5 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-2xl border border-[#E5B869] shadow-sm shrink-0 overflow-hidden bg-white">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT | باسط — الشعار الرسمي"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-[#2D0720] dark:text-[#FDF6F8]">
                عن BASIT | باسط
              </h2>
              <p className="text-xs font-bold text-[#D41872] dark:text-[#F3D29B] leading-snug">
                الشركة الوطنية اللوجستية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#4F0C36] border border-[#E5B869]/60 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#74365C] dark:text-[#F3D29B]" />
          </button>
        </div>

        <p className="text-xs text-[#74365C] dark:text-[#FDF6F8]/85 leading-relaxed">
          منصة <span className="font-black text-[#D41872] dark:text-[#F3D29B]">BASIT | باسط</span>{' '}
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
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] text-white text-xs font-black flex items-center justify-center gap-2 border border-[#E5B869] shadow-sm cursor-pointer transition-all hover:brightness-105"
        >
          <PlayCircle className="w-5 h-5 text-[#F3D29B]" />
          <span>إعادة عرض شاشة الترحيب الرسمية</span>
        </button>

        {/* App Installation Section (PWA + Android Capacitor Readiness) */}
        <div className="rounded-2xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#D41872] dark:text-[#F3D29B]">
            <Smartphone className="w-4 h-4 text-[#D41872] dark:text-[#E5B869]" />
            <span>تثبيت تطبيق BASIT على الهاتف</span>
          </div>
          <p className="text-[11px] text-[#74365C] dark:text-[#FDF6F8]/80 leading-relaxed">
            يمكن تثبيت المنصة كتطبيق ويب تقدمي (PWA) عبر المتصفح على Android وiPhone بالأيقونة
            الرسمية المعتمدة دون شريط المتصفح.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton isRtl className="w-full justify-center min-h-[44px]" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-[#74365C] dark:text-[#F3D29B]/85 pt-1">
          <ShieldCheck className="w-4 h-4 text-[#52B714] shrink-0" />
          <span>الهوية الرسمية والشعار وشاشة الترحيب وبطاقة باسط مفعّلة ومعتمدة من الشركة الوطنية اللوجستية.</span>
        </div>
      </div>
    </div>
  );
};
