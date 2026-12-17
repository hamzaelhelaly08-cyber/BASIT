import React, { useEffect, useState } from 'react';
import { CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import { LanguageCode } from '../data/phase1Data';
import { BASIT_OFFICIAL_CARD_ASSET } from '../data/basetBenefitsData';
import {
  MobileCoverWaves,
  BottomRoyalWaveFooter,
} from './MobileCoverFrame';

interface SplashScreenProps {
  lang: LanguageCode;
  customLogoDataUrl?: string | null;
  onEnterPlatform: () => void;
}

/**
 * Exact 5-Second Startup Splash Screen featuring the 3D BASET Family Benefits Card
 * prominently while loading, styled strictly in the BASET Royal Purple, Deep Purple,
 * Metallic Gold & Pure White aesthetic.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  lang,
  onEnterPlatform,
}) => {
  const isRtl = lang === 'ar';
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Exact 5.0-second startup loading window (4700ms exit transition -> 5000ms enter platform)
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 4700);

    const doneTimer = window.setTimeout(() => {
      onEnterPlatform();
    }, 5000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onEnterPlatform]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onEnterPlatform, 220);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`fixed inset-0 max-w-[430px] w-full mx-auto z-[100] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#38003C] via-[#68005F] to-[#D000A8] text-white transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top Deep Plum Cover */}
      <div className="relative z-20 bg-gradient-to-b from-[#38003C] via-[#68005F] to-[#4A004F] pt-safe">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-[#F5B335]/55 text-[10px] font-black text-white">
            <CreditCard className="w-3.5 h-3.5 text-[#F5B335]" />
            <span>{isRtl ? 'برنامج مزايا كارت باسط العائلي' : 'BASET Family Benefits'}</span>
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="min-h-[36px] px-4 py-1 rounded-full bg-gradient-to-r from-[#F5B335] to-[#FFD966] hover:brightness-105 text-[#38003C] text-xs font-black shadow-sm transition-all cursor-pointer"
          >
            {isRtl ? 'تخطي' : 'Skip'}
          </button>
        </div>
        <MobileCoverWaves />
      </div>

      {/* Centered 3D BASET Family Benefits Card with Metallic Gold Light Sweep */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center ce-splash-fade">
        <div className="relative flex items-center justify-center mb-4 ce-splash-float w-full max-w-[305px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-64 h-64 rounded-full bg-[#D000A8]/35 blur-3xl ce-splash-ring"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-52 h-40 rounded-3xl bg-[#F5B335]/25 blur-2xl"
          />

          {/* Metallic Milky White Card Showcase Pedestal */}
          <div className="relative w-full rounded-[28px] p-2.5 bg-white border border-[#F5B335]/70 shadow-[0_24px_60px_rgba(56,0,60,0.45),0_0_28px_rgba(245,179,53,0.3)] overflow-hidden">
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt="كارت باسط الرسمي المعتمد — الوجه الأمامي والخلفي"
              loading="eager"
              decoding="async"
              className="relative z-10 w-full h-auto max-h-[220px] object-contain mx-auto rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-1.5 mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-black text-[#FFD966]">
            <Sparkles className="w-3 h-3" />
            <span>BASET | باسط</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {isRtl ? 'فعّل كارت باسط العائلي' : 'Activate BASET Family Card'}
          </h1>
        </div>

        <div className="space-y-2 max-w-xs">
          <div className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#F5B335] via-[#FFD966] to-[#F5B335] border border-white/80 shadow-[0_8px_24px_rgba(245,179,53,0.4)]">
            <ShieldCheck className="w-5 h-5 text-[#38003C]" />
            <span className="text-sm font-black text-[#38003C]">
              {isRtl ? 'مزايا وعروض حصرية للعائلة' : 'Exclusive Family Card Benefits'}
            </span>
          </div>

          <p className="text-xs font-extrabold text-white/95 tracking-wide pt-0.5">
            {isRtl ? 'وجبات باسط · ترفيه العائلة · توفير واستمرارية' : 'Meals · Family Entertainment · Verified Savings'}
          </p>
        </div>
      </div>

      {/* Bottom Footer with Progress Bar */}
      <BottomRoyalWaveFooter>
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-7 h-7 rounded-full border-[3px] border-[#F5B335]/30 border-t-[#F5B335] animate-spin"
            style={{ animationDuration: '1.15s' }}
            aria-hidden="true"
          />
          <span className="text-xs font-extrabold text-white tracking-wide">
            {isRtl ? 'جاري تجهيز برنامج مزايا كارت باسط...' : 'Preparing BASET Family Benefits...'}
          </span>
          <div className="w-40 h-1.5 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#F5B335] via-[#FFD966] to-white ce-splash-5s-bar" />
          </div>
        </div>
      </BottomRoyalWaveFooter>
    </div>
  );
};
