import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BASIT_OFFICIAL_CARD_ASSET } from '../../data/basetBenefitsData';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';

export const BASIT_WELCOME_SPLASH_IMAGE_SRC = BASIT_OFFICIAL_CARD_ASSET;
export const BASIT_WELCOME_VIDEO_SRC = BASIT_WELCOME_SPLASH_IMAGE_SRC;
export const BASIT_WELCOME_DURATION_MS = 3000;

interface SplashScreenViewProps {
  onContinue: () => void;
  onEnterAuthGate?: () => void;
  isReplayMode?: boolean;
}

export const SplashScreenView: React.FC<SplashScreenViewProps> = ({
  onContinue,
  isReplayMode = false,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const completedRef = useRef<boolean>(false);

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onContinue();
  }, [onContinue]);

  useEffect(() => {
    completedRef.current = false;
    setProgress(0);

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / BASIT_WELCOME_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed < BASIT_WELCOME_DURATION_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finishSplash();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const timeoutId = window.setTimeout(finishSplash, BASIT_WELCOME_DURATION_MS + 40);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [finishSplash]);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex justify-center bg-[#250027] text-white overflow-hidden select-none"
    >
      <div className="relative w-full max-w-[430px] h-dvh bg-[radial-gradient(circle_at_top,#750068_0%,#38003C_42%,#210424_100%)] overflow-hidden flex flex-col justify-between">
        {/* Discreet Top Skip / Close Control */}
        <div className="relative z-10 px-3.5 pt-3.5 flex items-center justify-between pt-safe">
          <span className="px-3 py-1 rounded-full bg-[#38003C]/80 border border-[#F5B335]/60 text-[10px] font-black text-[#FFD966]">
            BASIT | باسط · PLATINUM
          </span>
          <button
            type="button"
            id="basit-splash-skip-btn"
            onClick={finishSplash}
            aria-label={isReplayMode ? 'إغلاق شاشة الترحيب' : 'تخطي شاشة الترحيب'}
            className="min-h-[34px] px-3.5 rounded-full bg-[#250027]/75 hover:bg-[#38003C]/90 border border-[#F5B335]/70 backdrop-blur-md text-white text-[11px] font-black flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
          >
            {isReplayMode && <X className="w-3.5 h-3.5 text-[#FFD966]" />}
            <span>{isReplayMode ? 'إغلاق' : 'تخطي'}</span>
          </button>
        </div>

        {/* Centered Brand Emblem & Official BASIT Benefits Card */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center space-y-5">
          <div className="flex flex-col items-center gap-2.5">
            <div
              data-no-islamic
              className="w-20 h-20 rounded-full bg-white border-2 border-[#FFD966] p-1 shadow-[0_0_32px_rgba(255,217,102,0.45)] overflow-hidden"
            >
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT Logo"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div className="space-y-0.5">
              <div className="text-xl font-black text-white tracking-tight">
                بـاسـط <span className="font-latin text-[#FFD966]">BASIT</span>
              </div>
              <div className="text-xs font-bold text-[#F8D7EA]">
                شريكك في التميز · الإعاشة • الضيافة • الشركات • التصدير
              </div>
            </div>
          </div>

          <div className="w-full rounded-[24px] p-2 bg-[#210424] border-2 border-[#FFD966]/85 shadow-[0_24px_60px_rgba(0,0,0,0.6),0_0_36px_rgba(208,0,168,0.45)]">
            <img
              src={BASIT_WELCOME_SPLASH_IMAGE_SRC}
              alt="كارت مزايا باسط البلاتيني — الوجه الأمامي والخلفي"
              className="w-full h-auto object-contain rounded-[16px] block mx-auto"
              loading="eager"
              decoding="sync"
            />
          </div>
        </div>

        {/* Sleek 3-Second Loading Progress Bar at Bottom */}
        <div className="relative z-10 px-5 pb-5 pt-6 pb-safe bg-gradient-to-t from-[#210424]/95 via-[#250027]/60 to-transparent space-y-2 pointer-events-none">
          <div className="flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
            <span>جاري تجهيز تجربة BASIT | باسط...</span>
            <span className="text-[#FFD966] tabular-nums">
              {Math.max(1, Math.ceil(((100 - progress) / 100) * 3))}ث
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden backdrop-blur-sm">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#FFD966,#FF3BCF,#D000A8)] shadow-[0_0_12px_rgba(255,59,207,0.75)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
