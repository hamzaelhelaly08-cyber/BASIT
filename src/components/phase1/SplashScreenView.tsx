import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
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
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);
  const exitStartedRef = useRef<boolean>(false);

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onContinue();
  }, [onContinue]);

  const triggerSmoothExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setIsExiting(true);
    window.setTimeout(finishSplash, 360);
  }, [finishSplash]);

  useEffect(() => {
    completedRef.current = false;
    exitStartedRef.current = false;
    setIsExiting(false);
    setProgress(0);

    const startTime = performance.now();
    const fadeStartMs = BASIT_WELCOME_DURATION_MS - 360;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / BASIT_WELCOME_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed >= fadeStartMs && !exitStartedRef.current) {
        exitStartedRef.current = true;
        setIsExiting(true);
      }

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

  const snowFlakes = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 3) * 1.4) % 98}%`,
        startTop: `${-12 + ((i * 7) % 42)}%`,
        size: i % 4 === 0 ? 11 : i % 2 === 0 ? 7 : 5,
        isCrystal: i % 4 === 0,
        duration: `${3.8 + (i % 5) * 0.45}s`,
        delay: `${(i % 7) * 0.14}s`,
        drift: i % 2 === 0 ? '10px' : '-10px',
        opacity: i % 4 === 0 ? 0.95 : 0.85,
      })),
    []
  );

  return (
    <div
      dir="rtl"
      className={`fixed inset-0 z-50 flex justify-center bg-[#250027]/95 backdrop-blur-sm text-white overflow-hidden select-none transition-all duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting ? 'opacity-0 scale-[1.025] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes basitIdealSnowSlow {
          0% {
            transform: translate3d(0, -8vh, 0) rotate(0deg);
            opacity: 0;
          }
          18% {
            opacity: 0.95;
          }
          82% {
            opacity: 0.9;
          }
          100% {
            transform: translate3d(var(--snow-drift, 10px), 108vh, 0) rotate(120deg);
            opacity: 0;
          }
        }
        @keyframes basitLogoRise {
          0% {
            opacity: 0;
            transform: translate3d(0, 18px, 0) scale(0.86);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        @keyframes basitWordmarkRise {
          0% {
            opacity: 0;
            transform: translate3d(0, 14px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @keyframes basitCardGlide {
          0% {
            opacity: 0;
            transform: translate3d(0, 22px, 0) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        @keyframes basitCardFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -5px, 0);
          }
        }
        @keyframes basitAuraPulse {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.06);
          }
        }
        @keyframes basitGoldSweep {
          0% {
            transform: translate3d(-135%, 0, 0) skewX(-18deg);
            opacity: 0;
          }
          25% {
            opacity: 0.65;
          }
          70% {
            opacity: 0.45;
          }
          100% {
            transform: translate3d(220%, 0, 0) skewX(-18deg);
            opacity: 0;
          }
        }
        .basit-ideal-snowflake {
          position: absolute;
          color: #FFFFFF;
          animation: basitIdealSnowSlow ease-in-out infinite;
          will-change: transform, opacity;
        }
        .basit-ideal-snowdot {
          position: absolute;
          background: radial-gradient(circle, #FFFFFF 0%, rgba(255, 255, 255, 0.88) 55%, rgba(255, 255, 255, 0) 100%);
          border-radius: 9999px;
          box-shadow: 0 0 8px rgba(255, 255, 255, 0.72);
          animation: basitIdealSnowSlow linear infinite;
          will-change: transform, opacity;
        }
        .basit-anim-logo {
          animation: basitLogoRise 580ms cubic-bezier(0.22, 1, 0.36, 1) both;
          will-change: transform, opacity;
        }
        .basit-anim-wordmark {
          animation: basitWordmarkRise 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
          will-change: transform, opacity;
        }
        .basit-anim-card-wrap {
          animation:
            basitCardGlide 680ms cubic-bezier(0.22, 1, 0.36, 1) 220ms both,
            basitCardFloat 3.2s ease-in-out 900ms infinite;
          will-change: transform, opacity;
        }
        .basit-anim-aura {
          animation: basitAuraPulse 2.8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .basit-anim-shimmer {
          animation: basitGoldSweep 2.1s cubic-bezier(0.4, 0, 0.2, 1) 450ms both;
          will-change: transform, opacity;
        }
      `}</style>

      <div className="relative w-full max-w-[430px] h-dvh bg-[radial-gradient(circle_at_top,#750068_0%,#38003C_46%,#210424_100%)] overflow-hidden flex flex-col justify-between shadow-2xl">
        {/* Ideal Slow Pure-White Snow Particles */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
          {snowFlakes.map((flake) =>
            flake.isCrystal ? (
              <svg
                key={`snow-${flake.id}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                className="basit-ideal-snowflake drop-shadow-[0_0_6px_rgba(255,255,255,0.85)]"
                style={
                  {
                    left: flake.left,
                    top: flake.startTop,
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    animationDuration: flake.duration,
                    animationDelay: flake.delay,
                    opacity: flake.opacity,
                    '--snow-drift': flake.drift,
                  } as React.CSSProperties
                }
              >
                <path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17" />
              </svg>
            ) : (
              <div
                key={`snow-${flake.id}`}
                className="basit-ideal-snowdot"
                style={
                  {
                    left: flake.left,
                    top: flake.startTop,
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    animationDuration: flake.duration,
                    animationDelay: flake.delay,
                    opacity: flake.opacity,
                    '--snow-drift': flake.drift,
                  } as React.CSSProperties
                }
              />
            )
          )}
        </div>

        {/* Top Skip Action */}
        <div className="relative z-30 px-4 pt-3.5 flex items-center justify-end pt-safe">
          <button
            type="button"
            id="basit-splash-skip-btn"
            onClick={triggerSmoothExit}
            aria-label={isReplayMode ? 'إغلاق شاشة الترحيب' : 'تخطي شاشة الترحيب'}
            className="min-h-[34px] px-3.5 rounded-full bg-[#250027]/75 hover:bg-[#38003C]/90 border border-[#F5B335]/75 backdrop-blur-md text-white text-[11px] font-black flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
          >
            {isReplayMode && <X className="w-3.5 h-3.5 text-[#FFD966]" />}
            <span>{isReplayMode ? 'إغلاق' : 'تخطي'}</span>
          </button>
        </div>

        {/* Centered BASIT Wordmark + Emblem & Card Showcase */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center space-y-5">
          <div className="relative flex flex-col items-center gap-3">
            {/* Ambient Deep Plum / Neon Magenta / Gold Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 w-32 h-32 rounded-full bg-[radial-gradient(circle,rgba(255,59,207,0.42)_0%,rgba(245,179,53,0.22)_45%,transparent_72%)] blur-xl basit-anim-aura"
            />

            <div className="relative w-20 h-20 rounded-full basit-icon-frame-3d bg-white p-1.5 shadow-[0_0_32px_rgba(255,59,207,0.5)] overflow-hidden basit-anim-logo">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT Logo"
                className="w-full h-full object-contain rounded-full"
              />
            </div>

            <div className="space-y-1 basit-anim-wordmark">
              <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                بـاسـط
              </h1>
              <div className="font-latin text-xs font-black tracking-[0.28em] text-[#FFD966] uppercase">
                BASIT
              </div>
              <p className="text-[11.5px] font-bold text-[#F8D7EA] pt-0.5">
                شريكك في التميز · الإعاشة • الضيافة • التصدير
              </p>
            </div>
          </div>

          <div className="relative w-full max-w-[320px] rounded-[20px] p-1.5 bg-[linear-gradient(135deg,#4A004F,#D000A8,#F5B335)] shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(255,59,207,0.45)] overflow-hidden basit-anim-card-wrap">
            <img
              src={BASIT_WELCOME_SPLASH_IMAGE_SRC}
              alt="كارت مزايا باسط البلاتيني — الوجه الأمامي والخلفي"
              className="w-full h-auto object-contain rounded-[15px] block mx-auto"
              loading="eager"
              decoding="sync"
            />
            {/* Metallic Gold Light Shimmer Sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,217,102,0.45),rgba(255,255,255,0.45),transparent)] basit-anim-shimmer"
            />
          </div>
        </div>

        {/* Bottom 3-Second Progress Bar (GPU-Composited scaleX) */}
        <div className="relative z-10 px-5 pb-5 pt-6 pb-safe bg-gradient-to-t from-[#210424]/95 via-[#250027]/60 to-transparent space-y-2 pointer-events-none">
          <div className="flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
            <span>جاري تجهيز تجربة باسط | BASIT...</span>
            <span className="text-[#FFD966] tabular-nums">
              {Math.max(1, Math.ceil(((100 - progress) / 100) * 3))}ث
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden backdrop-blur-sm">
            <div
              className="h-full w-full origin-right rounded-full bg-[linear-gradient(90deg,#FFD966,#FF3BCF,#D000A8)] shadow-[0_0_12px_rgba(255,59,207,0.75)] will-change-transform"
              style={{ transform: `scaleX(${Math.max(0.02, progress / 100)})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
