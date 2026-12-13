import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export const BASIT_WELCOME_SPLASH_IMAGE_SRC = '/assets/aistudio/basit_welcome_splash.png';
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
      className="fixed inset-0 z-50 flex justify-center bg-[#2D0720] text-white overflow-hidden select-none"
    >
      <div className="relative w-full max-w-[430px] h-dvh bg-[#2D0720] overflow-hidden">
        {/* Full-screen borderless BASIT welcome graphic */}
        <img
          src={BASIT_WELCOME_SPLASH_IMAGE_SRC}
          alt="باسط BASIT — بطاقة المزايا وشريكك في التميز"
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="eager"
          decoding="sync"
        />

        {/* Discreet Top Skip / Close Control */}
        <div className="absolute top-3 inset-x-3 z-10 flex items-center justify-end pt-safe">
          <button
            type="button"
            id="basit-splash-skip-btn"
            onClick={finishSplash}
            aria-label={isReplayMode ? 'إغلاق شاشة الترحيب' : 'تخطي شاشة الترحيب'}
            className="min-h-[34px] px-3.5 rounded-full bg-[#2D0720]/55 hover:bg-[#2D0720]/75 border border-[#F3D29B]/55 backdrop-blur-md text-white text-[11px] font-black flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
          >
            {isReplayMode && <X className="w-3.5 h-3.5 text-[#F3D29B]" />}
            <span>{isReplayMode ? 'إغلاق' : 'تخطي'}</span>
          </button>
        </div>

        {/* Sleek 3-Second Loading Progress Bar at Bottom */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-5 pt-10 pb-safe bg-gradient-to-t from-[#2D0720]/85 via-[#4F0C36]/35 to-transparent space-y-2 pointer-events-none">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#FDF6F8]/95 drop-shadow">
            <span>جاري تجهيز تجربة BASIT | باسط...</span>
            <span className="text-[#F3D29B] tabular-nums">
              {Math.max(1, Math.ceil(((100 - progress) / 100) * 3))}ث
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden backdrop-blur-sm">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#F3D29B,#EB2885,#D41872)] shadow-[0_0_12px_rgba(235,40,133,0.75)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
