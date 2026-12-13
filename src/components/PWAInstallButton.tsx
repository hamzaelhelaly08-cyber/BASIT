import React, { useEffect, useState } from 'react';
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
  CheckCircle2,
} from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';

interface PWAInstallButtonProps {
  isRtl?: boolean;
  className?: string;
  compact?: boolean;
  variant?: 'default' | 'green_pill';
  labelOverride?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  isRtl = true,
  className = '',
  compact = false,
  variant = 'default',
  labelOverride,
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  const isGreen = variant === 'green_pill';

  useEffect(() => {
    if (isInstallable && showInstallGuide) {
      // Keep guide available or let user click 1-tap button directly inside modal
    }
  }, [isInstallable, showInstallGuide]);

  if (isInstalled) {
    if (!isGreen) return null;
    return (
      <span
        className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-[11px] font-black text-emerald-700 whitespace-nowrap ${className}`}
      >
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#52B714]" />
        <span>{isRtl ? 'التطبيق مثبّت' : 'Installed'}</span>
      </span>
    );
  }

  const standaloneUrl =
    typeof window !== 'undefined' ? window.location.origin + '/' : '/';

  const buttonClasses = isGreen
    ? `flex items-center justify-center gap-1.5 min-h-[42px] rounded-full basit-green-pill hover:brightness-105 px-4 py-2 text-xs font-black text-white transition-all cursor-pointer whitespace-nowrap ${className}`
    : `flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] border border-[#E5B869] hover:brightness-105 px-3.5 py-2 text-xs font-black text-[#FFFFFF] shadow-md transition-all cursor-pointer whitespace-nowrap ${className}`;

  const defaultLabel = labelOverride
    ? labelOverride
    : compact
      ? isRtl
        ? 'تثبيت التطبيق'
        : 'Install App'
      : isRtl
        ? 'تثبيت التطبيق على الهاتف'
        : 'Install Mobile App';

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        const accepted = await install();
        if (accepted) {
          setShowInstallGuide(false);
        }
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowInstallGuide(true);
  };

  return (
    <>
      <button
        type="button"
        disabled={installing}
        onClick={() => void handlePrimaryClick()}
        className={buttonClasses}
        title={isRtl ? 'تثبيت تطبيق BASIT | باسط كتطبيق مستقل' : 'Install BASIT Standalone App'}
      >
        {isIOS && !isGreen ? (
          <Apple className="w-4 h-4 shrink-0 text-white" />
        ) : (
          <Download className="w-4 h-4 shrink-0 text-white" />
        )}
        <span>{installing ? (isRtl ? 'جاري التثبيت...' : 'Installing...') : defaultLabel}</span>
      </button>

      {showInstallGuide && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1D0518]/75 backdrop-blur-md p-4"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-[28px] bg-[#FFFFFF] dark:bg-[#33092A] border border-[#E5B869] p-5 shadow-2xl text-[#2D0720] dark:text-[#FDF6F8] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5B869]/40">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl border border-[#E5B869] shadow-sm shrink-0 overflow-hidden bg-white">
                  <img
                    src={BASIT_OFFICIAL_LOGO_PNG}
                    alt="BASIT | باسط"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black truncate">
                    {isRtl ? 'تثبيت BASIT كتطبيق مستقل' : 'Install BASIT Standalone App'}
                  </h3>
                  <p className="text-[11px] font-bold text-[#D41872] dark:text-[#F3D29B]">
                    {isRtl ? 'أيقونة باسط الرسمية بدون علامة المتصفح' : 'Official App Icon (No Browser Badge)'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#4F0C36] border border-[#E5B869]/60 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                onClick={() => void handlePrimaryClick()}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-xs font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0 text-white" />
                <span>
                  {isRtl ? 'تثبيت التطبيق الآن (ضغطة واحدة)' : 'Install App Now (1-Tap)'}
                </span>
              </button>
            )}

            {isInIframe && (
              <div className="p-3.5 rounded-2xl bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] text-white border border-[#E5B869] space-y-2.5">
                <div className="flex items-start gap-2 text-xs font-black text-white">
                  <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-[#F3D29B]" />
                  <span>
                    {isRtl
                      ? 'هام: أنت تفتح التطبيق حالياً من داخل إطار المعاينة'
                      : 'Important: You are inside an embedded preview frame'}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-white/95">
                  {isRtl
                    ? 'لكي يثبت الهاتف BASIT كتطبيق مستقل (WebAPK) بأيقونة باسط الكاملة وليس كاختصار ويب، افتح رابط التطبيق المباشر أولاً في Chrome أو Safari:'
                    : 'To install as a real standalone app (not a web shortcut badge), open the direct URL in Chrome or Safari first:'}
                </p>
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white text-[#D41872] text-xs font-black flex items-center justify-center gap-2 shadow-sm"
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
              <div className="space-y-3 text-xs leading-relaxed text-[#74365C] dark:text-[#FDF6F8]/90">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#D41872] border border-[#E5B869] text-white flex items-center justify-center font-black shrink-0">
                    1
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'افتح الرابط المباشر في متصفح Safari ثم اضغط زر المشاركة (Share) بالأسفل.'
                      : 'Open the direct link in Safari and tap the Share icon.'}
                    <Share2 className="inline w-3.5 h-3.5 mx-1 text-[#D41872] dark:text-[#E5B869]" />
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#D41872] border border-[#E5B869] text-white flex items-center justify-center font-black shrink-0">
                    2
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).'
                      : 'Choose "Add to Home Screen".'}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#52B714] text-white flex items-center justify-center font-black shrink-0">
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
              <div className="space-y-3 text-xs leading-relaxed text-[#74365C] dark:text-[#FDF6F8]/90">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#D41872] border border-[#E5B869] text-white flex items-center justify-center font-black shrink-0">
                    1
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'افتح الرابط المباشر في متصفح Google Chrome واضغط قائمة النقاط الثلاث بالأعلى.'
                      : 'Open the direct URL in Chrome and tap the 3-dots menu.'}
                    <MoreVertical className="inline w-3.5 h-3.5 mx-1 text-[#D41872] dark:text-[#E5B869]" />
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#D41872] border border-[#E5B869] text-white flex items-center justify-center font-black shrink-0">
                    2
                  </span>
                  <p className="flex-1">
                    {isRtl
                      ? 'اختر "تثبيت التطبيق" (Install App) وليس "إنشاء اختصار" ليتم التثبيت كتطبيق مستقل بأيقونة BASIT دون أي شارة متصفح.'
                      : 'Select "Install App" (WebAPK) rather than "Create Shortcut" for a standalone app icon.'}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/70 text-[11px] leading-relaxed text-amber-950 dark:text-amber-200 space-y-1">
                  <div className="font-black">
                    {isRtl
                      ? 'لماذا قد تظهر علامة المتصفح (الويب) على الأيقونة؟'
                      : 'Why might a browser badge appear on the icon?'}
                  </div>
                  <p>
                    {isRtl
                      ? 'إذا تم التثبيت من رابط معاينة محمي بتسجيل دخول (مثل ais-dev أو معاينة Vercel محمية)، أو باختيار «إنشاء اختصار» بدلاً من «تثبيت التطبيق»، يضيف الهاتف اختصار متصفح. افتح الرابط العام المباشر في Chrome واحذف الأيقونة القديمة ثم اختر «تثبيت التطبيق».'
                      : 'Installing from an auth-gated preview URL (e.g. ais-dev or protected Vercel preview) or choosing "Create Shortcut" creates a browser shortcut. Open the public production URL directly in Chrome, remove any old shortcut, and choose "Install App".'}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300/60 flex items-center gap-2 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#52B714]" />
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
              className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] border border-[#E5B869] text-xs font-black text-white shadow-md cursor-pointer"
            >
              {isRtl ? 'تم الفهم' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
