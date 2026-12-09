import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Volume2, VolumeX, X } from 'lucide-react';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';

export const BASIT_WELCOME_VIDEO_SRC = '/assets/aistudio/__________________7__035816fc.mp4';

interface SplashScreenViewProps {
  onContinue: () => void;
  onEnterAuthGate?: () => void;
  isReplayMode?: boolean;
}

export const SplashScreenView: React.FC<SplashScreenViewProps> = ({
  onContinue,
  onEnterAuthGate,
  isReplayMode = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showVideo, setShowVideo] = useState<boolean>(isReplayMode);
  const [isMuted, setIsMuted] = useState<boolean>(!isReplayMode);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [videoError, setVideoError] = useState<boolean>(false);

  useEffect(() => {
    if (!showVideo) return;
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = isMuted;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!vid.muted) {
          vid.muted = true;
          setIsMuted(true);
          void vid.play().catch(() => {});
        }
      });
    }
  }, [showVideo, isMuted]);

  const handleToggleSound = () => {
    const vid = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (vid) {
      vid.muted = nextMuted;
      if (vid.paused) {
        void vid.play().catch(() => {});
      }
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || Number.isNaN(vid.duration)) return;
    const pct = Math.min(100, Math.max(0, (vid.currentTime / vid.duration) * 100));
    setVideoProgress(pct);
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex justify-center bg-[#E91E79] text-white overflow-y-auto"
    >
      <div className="w-full max-w-[430px] min-h-dvh flex flex-col justify-between bg-[linear-gradient(180deg,#E91E79_0%,#FF2A85_56%,#C81363_100%)] sm:shadow-2xl overflow-hidden">
        {/* Top White Quarter with Symmetric Green & Pink Curved Wave + Official New 'b' Logo */}
        <section className="relative bg-white min-h-[27dvh] flex flex-col items-center justify-center pt-safe px-4 pt-6 pb-10">
          <div className="w-28 h-28 rounded-[26px] overflow-hidden border-2 border-[#FFB3CE] shadow-[0_18px_36px_-8px_rgba(233,30,121,0.38)] bg-white">
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT | باسط — الشعار الرسمي"
              className="w-full h-full object-contain"
            />
          </div>

          {/* 100% Symmetric Bottom Curved Green & Magenta Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 430 42"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-9 block"
          >
            <path d="M0,4 Q215,42 430,4 L430,42 L0,42 Z" fill="#65C41C" />
            <path d="M0,13 Q215,46 430,13 L430,42 L0,42 Z" fill="#E91E79" />
          </svg>
        </section>

        {/* Center Brand Identity & Optional Welcome Video */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 space-y-4 text-center">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white">
              BASIT <span className="text-[#FFB3CE]">|</span> باسط
            </h1>
            <p className="text-xs font-extrabold text-white/95">
              الشركة الوطنية اللوجستية للإعاشة والتغذية المركزية
            </p>
          </div>

          {showVideo ? (
            <div className="w-full space-y-2">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border-2 border-white/85 shadow-2xl">
                {!videoError ? (
                  <video
                    ref={videoRef}
                    src={BASIT_WELCOME_VIDEO_SRC}
                    autoPlay
                    muted={isMuted}
                    playsInline
                    preload="auto"
                    poster={BASIT_OFFICIAL_LOGO_PNG}
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={() => {
                      if (isReplayMode) onContinue();
                      else setShowVideo(false);
                    }}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 text-xs font-bold text-white">
                    تعذر تحميل الفيديو التعريفي — مرحباً بكم في باسط
                  </div>
                )}

                <div className="absolute top-2 inset-x-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    aria-label={isMuted ? 'تفعيل صوت الفيديو' : 'كتم صوت الفيديو'}
                    className="min-h-[36px] px-2.5 rounded-full bg-black/65 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isMuted ? 'الصوت' : 'كتم'}</span>
                  </button>

                  {!isReplayMode && (
                    <button
                      type="button"
                      onClick={() => setShowVideo(false)}
                      aria-label="إغلاق الفيديو"
                      className="min-h-[36px] min-w-[36px] rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#65C41C] transition-all duration-150"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsMuted(false);
                setShowVideo(true);
              }}
              className="min-h-[44px] px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/60 text-white text-xs font-black flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-white text-white" />
              <span>مشاهدة الفيديو التعريفي</span>
            </button>
          )}
        </div>

        {/* Bottom Entry Actions */}
        <div className="w-full px-4 pb-6 pb-safe space-y-2.5">
          <button
            type="button"
            id="basit-splash-skip-btn"
            onClick={onContinue}
            className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-white hover:bg-[#FFF5F9] active:scale-[0.98] text-[#E91E79] text-sm font-black flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer"
          >
            <span>{isReplayMode ? 'العودة إلى التطبيق' : 'دخول الزائر — تصفح المنصة'}</span>
            <ArrowLeft className="w-4 h-4 text-[#E91E79]" strokeWidth={2.4} />
          </button>

          {!isReplayMode && onEnterAuthGate && (
            <button
              type="button"
              id="basit-splash-auth-btn"
              onClick={onEnterAuthGate}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white text-xs font-black flex items-center justify-center gap-2 border border-white/55 transition-all cursor-pointer"
            >
              <span>دخول الأعضاء والشركات / رمز التفعيل</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
