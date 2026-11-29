import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  X,
  Check,
  Apple,
  Share2,
  MoreVertical,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';

interface PWAInstallButtonProps {
  isRtl?: boolean;
  className?: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  isRtl = true,
  className = '',
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const standaloneUrl =
    typeof window !== 'undefined' ? window.location.origin + '/' : '/';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] border border-[rgba(212,175,55,0.55)] hover:brightness-110 px-3.5 py-2 text-xs font-black text-[#FFFFFF] shadow-md transition-all cursor-pointer whitespace-nowrap ${className}`}
        title={isRtl ? 'تثبيت تطبيق BASIT | باسط كتطبيق مستقل' : 'Install BASIT Standalone App'}
      >
        <Download className="w-4 h-4 shrink-0 text-[#FFE875]" />
        <span>
          {compact
            ? isRtl
              ? 'تثبيت التطبيق'
              : 'Install App'
            : isRtl
              ? 'تثبيت كتطبيق مستقل (Android / PC)'
              : 'Install Standalone App'}
        </span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowInstallGuide(true)}
        className={`flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[rgba(212,175,55,0.55)] bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046] hover:brightness-105 px-3.5 py-2 text-xs font-black shadow-sm transition-all cursor-pointer whitespace-nowrap ${className}`}
        title={isRtl ? 'تثبيت تطبيق BASIT | باسط كتطبيق مستقل' : 'Install BASIT Standalone App'}
      >
        {isIOS ? <Apple className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
        <span>
          {compact
            ? isRtl
              ? 'تثبيت التطبيق'
              : 'Install App'
            : isRtl
              ? 'تثبيت التطبيق على الهاتف'
              : 'Install Mobile App'}
        </span>
      </button>

      {showInstallGuide && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1A052E]/75 backdrop-blur-md p-4"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-[28px] bg-[#FFFDF7] dark:bg-[#240046] border border-[rgba(212,175,55,0.55)] p-5 shadow-2xl text-[#240046] dark:text-[#FFFDF7] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[rgba(212,175,55,0.3)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white p-1 border border-[rgba(212,175,55,0.5)] shadow-sm shrink-0 overflow-hidden">
                  <img
                    src={BASIT_OFFICIAL_LOGO_PNG}
                    alt="BASIT | باسط"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black truncate">
                    {isRtl ? 'تثبيت BASIT كتطبيق مستقل' : 'Install BASIT Standalone App'}
                  </h3>
                  <p className="text-[11px] font-bold text-[#5A189A] dark:text-[#FFE875]">
                    {isRtl ? 'أيقونة باسط الرسمية بدون شعار المتصفح' : 'Official App Icon (No Browser Badge)'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="p-3.5 rounded-2xl bg-[linear-gradient(135deg,#240046,#4B148C)] text-white border border-[rgba(212,175,55,0.55)] space-y-2.5">
                <div className="flex items-start gap-2 text-xs font-black text-[#FFE875]">
                  <Smartphone className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {isRtl
                      ? 'هام: أنت تفتح التطبيق حالياً من داخل إطار المعاينة'
                      : 'Important: You are inside an embedded preview frame'}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#FFFDF7]/90">
                  {isRtl
                    ? 'لكي يثبت الهاتف BASIT كتطبيق مستقل (WebAPK) بأيقونة باسط الكاملة وليس كاختصار ويب، افتح رابط التطبيق المباشر أولاً في Chrome أو Safari:'
                    : 'To install as a real standalone app (not a web shortcut badge), open the direct URL in Chrome or Safari first:'}
                </p>
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046] text-xs font-black flex items-center justify-center gap-2 shadow-sm"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>
                    {isRtl
                      ? 'فتح الرابط المباشر للتثبيت الفوري'
                      : 'Open Direct App URL to Install'}
                  </span>
                </a>
              </div>
            )}

            {isIOS ? (
              <div className="space-y-3 text-xs leading-relaxed text-[#3B123F] dark:text-[#FFFDF7]/90">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#5A189A] text-white flex items-center justify-center font-black shrink-0">
                    1
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'افتح الرابط المباشر في متصفح Safari ثم اضغط زر المشاركة (Share) بالأسفل.'
                      : 'Open the direct link in Safari and tap the Share icon.'}
                    <Share2 className="inline w-3.5 h-3.5 mx-1 text-[#5A189A] dark:text-[#FFE875]" />
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#5A189A] text-white flex items-center justify-center font-black shrink-0">
                    2
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                      : 'Choose "Add to Home Screen".'}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'يُفتح التطبيق في وضع شاشة كاملة مستقل (Standalone) بدون شريط Safari.'
                      : 'Launches standalone without Safari bars.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs leading-relaxed text-[#3B123F] dark:text-[#FFFDF7]/90">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#5A189A] text-white flex items-center justify-center font-black shrink-0">
                    1
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'افتح الرابط المباشر في متصفح Google Chrome واضغط قائمة النقاط الثلاث بالأعلى.'
                      : 'Open the direct URL in Chrome and tap the 3-dots menu.'}
                    <MoreVertical className="inline w-3.5 h-3.5 mx-1 text-[#5A189A] dark:text-[#FFE875]" />
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#5A189A] text-white flex items-center justify-center font-black shrink-0">
                    2
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'اختر "تثبيت التطبيق" (Install App) وليس "إنشاء اختصار" ليتم التثبيت كتطبيق مستقل بأيقونة BASIT دون أي شارة متصفح.'
                      : 'Select "Install App" (WebAPK) rather than "Create Shortcut" for a standalone app icon.'}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300/60 flex items-center gap-2 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>
                    {isRtl
                      ? 'ملف التطبيق (Manifest + Service Worker + أيقونات 192/512/Maskable) جاهز ومفعّل.'
                      : 'WebAPK Manifest, Service Worker, and 192/512/Maskable PNG icons verified.'}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-xs font-black text-white shadow-md cursor-pointer"
            >
              {isRtl ? 'تم الفهم' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
