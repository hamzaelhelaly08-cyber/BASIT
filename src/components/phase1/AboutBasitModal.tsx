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
      className="fixed inset-0 z-50 bg-[#F9F9FB]/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[406px] max-h-[90dvh] overflow-y-auto rounded-[28px] bg-[#FFFFFF] dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] shadow-2xl p-5 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-white p-1 border border-[#ECECF2] shadow-sm shrink-0 overflow-hidden">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT | باسط — الشعار الرسمي"
                className="w-full h-full object-contain rounded-xl bg-white"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-[#1F1F24] dark:text-[#F9F9FB]">
                عن BASIT | باسط
              </h2>
              <p className="text-xs font-bold text-[#FF4D8D] dark:text-[#FF4D8D] leading-snug">
                الشركة الوطنية اللوجستية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#6E6E77] dark:text-[#FF4D8D]" />
          </button>
        </div>

        <p className="text-xs text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-relaxed">
          منصة <span className="font-black text-[#FF4D8D] dark:text-[#FF4D8D]">BASIT | باسط</span>{' '}
          هي الذراع الرقمي الموحد للشركة الوطنية اللوجستية في تجربة تطبيق موبايل متكاملة
          تشمل السوق، خدمات الأعمال، بطاقة باسط الرسمية، باسط هيلثي، نظام المصانع، والإدارة
          المالية للمالك.
        </p>

        {/* Replay Official Welcome Video */}
        <button
          type="button"
          id="basit-about-replay-video-btn"
          onClick={() => {
            onClose();
            onReplayWelcomeVideo();
          }}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white text-xs font-black flex items-center justify-center gap-2 border border-[#ECECF2] shadow-sm cursor-pointer transition-all hover:brightness-105"
        >
          <PlayCircle className="w-5 h-5 text-[#FF4D8D]" />
          <span>إعادة مشاهدة الفيديو الترحيبي الرسمي</span>
        </button>

        {/* App Installation Section (PWA + Android Capacitor Readiness) */}
        <div className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#1F1F24] border border-[#ECECF2] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#FF4D8D] dark:text-[#FF4D8D]">
            <Smartphone className="w-4 h-4 text-[#FF4D8D]" />
            <span>تثبيت تطبيق BASIT على الهاتف</span>
          </div>
          <p className="text-[11px] text-[#6E6E77] dark:text-[#F9F9FB]/80 leading-relaxed">
            يمكن تثبيت المنصة كتطبيق ويب تقدمي (PWA) عبر المتصفح على Android وiPhone بالأيقونة
            الرسمية المعتمدة. كما تم تجهيز مشروع Capacitor لنظام Android في مجلد{' '}
            <code className="font-mono text-[10px] px-1 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#1F1F24]">
              android/
            </code>{' '}
            لبناء ملف APK في بيئة Android Studio / JDK خارجية.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton isRtl className="w-full justify-center min-h-[44px]" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-[#6E6E77] dark:text-[#F9F9FB]/75 pt-1">
          <ShieldCheck className="w-4 h-4 text-[#FF4D8D] shrink-0" />
          <span>الهوية الرسمية والشعار والفيديو وبطاقة باسط مفعّلة ومعتمدة من الشركة الوطنية اللوجستية.</span>
        </div>
      </div>
    </div>
  );
};
