import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Gift,
  Sparkles,
  Volume2,
  VolumeX,
  Bell,
  BellRing,
  Clock,
  Wallet,
  Ticket,
  Crown,
  Copy,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Settings,
  X,
  ArrowLeft,
  ArrowRight,
  Star,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import type {
  OpenGiftResponse,
  PublicDailyRewardsStateResponse,
  RewardCategory,
  RewardVoucherRecord,
} from '../../types/dailyRewards';
import {
  fetchDailyRewardsState,
  markRewardNotificationsRead,
  openDailyGift,
  spinDailyWheel,
} from '../../services/dailyRewardsService';
import {
  isRewardsSoundMuted,
  playBoxOpen,
  playBoxShake,
  playPointerStop,
  playPointsCredit,
  playSpinStart,
  playWheelTick,
  playWinFanfare,
  setRewardsSoundMuted,
  unlockRewardsAudio,
} from '../../utils/rewardsAudio';
import { DailyRewardsAdminPanel } from './DailyRewardsAdminPanel';

import rewardGiftboxImg from '../../assets/images/basit_reward_giftbox_1797440658232.jpg';
import rewardCashbackImg from '../../assets/images/basit_reward_cashback_1797440657943.jpg';
import rewardVoucherImg from '../../assets/images/basit_reward_voucher_1797440659287.jpg';
import rewardMealBonusImg from '../../assets/images/basit_reward_meal_bonus_1797440660390.jpg';
import rewardVipUpgradeImg from '../../assets/images/basit_reward_vip_upgrade_1797440660305.jpg';

interface BasitDailyRewardsViewProps {
  lang: LanguageCode;
  isAuthenticated: boolean;
  isOwnerAdmin: boolean;
  initialTab?: 'wheel' | 'wallet' | 'notifications' | 'admin';
  onRequireAuth: () => void;
  onOpenCartWithCoupon?: (code?: string) => void;
  onOpenCardView?: () => void;
  onRewardSettled?: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

type WheelPhase = 'idle' | 'spinning' | 'ready_to_open' | 'opening' | 'revealed';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

function getRewardHeroImage(category: RewardCategory): string {
  switch (category) {
    case 'cashback':
      return rewardCashbackImg;
    case 'coupon':
      return rewardVoucherImg;
    case 'gift_item':
      return rewardMealBonusImg;
    case 'card_perk':
      return rewardVipUpgradeImg;
    default:
      return rewardGiftboxImg;
  }
}

function formatCountdown(targetIso: string): string {
  const diffMs = Math.max(0, Date.parse(targetIso) - Date.now());
  const totalSec = Math.floor(diffMs / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BasitDailyRewardsView: React.FC<BasitDailyRewardsViewProps> = ({
  lang,
  isAuthenticated,
  isOwnerAdmin,
  initialTab = 'wheel',
  onRequireAuth,
  onOpenCartWithCoupon,
  onOpenCardView,
  onRewardSettled,
  onBackHome,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<'wheel' | 'wallet' | 'notifications' | 'admin'>(
    initialTab
  );
  const [stateData, setStateData] = useState<PublicDailyRewardsStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [muted, setMuted] = useState<boolean>(() => isRewardsSoundMuted());
  const [countdownText, setCountdownText] = useState('00:00:00');
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  // Wheel animation & win sequence state
  const [phase, setPhase] = useState<WheelPhase>('idle');
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [pointerKick, setPointerKick] = useState<boolean>(false);
  const [activeSpinId, setActiveSpinId] = useState<string | null>(null);
  const [winningSectorIdx, setWinningSectorIdx] = useState<number | null>(null);
  const [revealResult, setRevealResult] = useState<OpenGiftResponse | null>(null);
  const [boxImageError, setBoxImageError] = useState(false);

  const animFrameRef = useRef<number | null>(null);
  const currentAngleRef = useRef<number>(0);
  const lastSectorTickRef = useRef<number>(0);

  const loadState = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchDailyRewardsState();
      setStateData(data);
      if (data.pendingSpin) {
        const restingAngle = (360 - data.pendingSpin.targetSectorIndex * 45) % 360;
        currentAngleRef.current = restingAngle;
        setWheelAngle(restingAngle);
        setActiveSpinId(data.pendingSpin.spinId);
        setWinningSectorIdx(data.pendingSpin.targetSectorIndex);
        setPhase('ready_to_open');
      } else {
        setActiveSpinId(null);
        setWinningSectorIdx(null);
        setPhase('idle');
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'تعذر تحميل بيانات عجلة الجوائز.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState, isAuthenticated]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!stateData?.nextSpinAt) return;
    const update = () => setCountdownText(formatCountdown(stateData.nextSpinAt));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [stateData?.nextSpinAt]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setRewardsSoundMuted(next);
    setMuted(next);
    if (!next) unlockRewardsAudio();
  };

  const handleRequestBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') {
      onToast(isRtl ? 'متصفحك لا يدعم إشعارات الدفع.' : 'Browser notifications unsupported.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
      if (perm === 'granted') {
        onToast(isRtl ? 'تم تفعيل تنبيهات جوائز باسط بنجاح!' : 'Reward notifications enabled!');
        new Notification('BASIT | باسط', {
          body: isRtl
            ? 'ستصلك إشعارات عند تجدد لفتك اليومية أو اقتراب انتهاء قسائمك.'
            : 'You will be notified when daily spins refresh or vouchers are expiring.',
        });
      }
    } catch {
      onToast(isRtl ? 'تعذر تفعيل إشعارات المتصفح.' : 'Could not enable notifications.');
    }
  };

  const handleSpinClick = async () => {
    unlockRewardsAudio();

    if (!isAuthenticated) {
      onToast(
        isRtl
          ? 'سجّل الدخول بحسابك أولاً للمشاركة في لفة اليوم المجانية.'
          : 'Please sign in first to spin the daily wheel.'
      );
      onRequireAuth();
      return;
    }

    if (phase === 'ready_to_open' && activeSpinId) {
      void handleOpenWinningBox();
      return;
    }

    if (phase !== 'idle' || !stateData?.canSpinToday) {
      if (stateData?.blockedReasonAr) {
        onToast(isRtl ? stateData.blockedReasonAr : stateData.blockedReasonEn || stateData.blockedReasonAr);
      }
      return;
    }

    const idempotencyKey = `spin-${stateData.todayKey}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      playSpinStart();
      const spinRes = await spinDailyWheel(idempotencyKey);
      setActiveSpinId(spinRes.spinId);
      setWinningSectorIdx(spinRes.targetSectorIndex);
      setPhase('spinning');

      const startAngle = currentAngleRef.current;
      // Align sector center cleanly at 12 o'clock (rotation mod 360 == (360 - sector*45) % 360)
      const desiredBaseMod = (360 - spinRes.targetSectorIndex * 45 + 360) % 360;
      const subtleOffset = ((spinRes.targetSectorIndex % 3) - 1) * 5; // max +-5 deg inside 45 deg wedge
      const currentMod = ((startAngle % 360) + 360) % 360;
      let deltaToTarget = (desiredBaseMod + subtleOffset - currentMod + 360) % 360;
      if (deltaToTarget < 30) deltaToTarget += 360;
      const totalRotation = 6 * 360 + deltaToTarget; // 6 full spins + exact target landing
      const endAngle = startAngle + totalRotation;
      const durationMs = 4600;
      const startTime = performance.now();
      lastSectorTickRef.current = Math.floor((startAngle + 22.5) / 45);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Smooth quartic ease-out for realistic physical deceleration
        const eased = 1 - Math.pow(1 - t, 4.1);
        const angle = startAngle + totalRotation * eased;
        currentAngleRef.current = angle;
        setWheelAngle(angle);

        const sectorCrossIdx = Math.floor((angle + 22.5) / 45);
        if (sectorCrossIdx !== lastSectorTickRef.current) {
          lastSectorTickRef.current = sectorCrossIdx;
          playWheelTick(Math.max(0.12, 1 - t));
          setPointerKick(true);
          window.setTimeout(() => setPointerKick(false), 65);
        }

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          currentAngleRef.current = endAngle;
          setWheelAngle(endAngle);
          playPointerStop();
          window.setTimeout(() => {
            playBoxShake();
          }, 260);
          setPhase('ready_to_open');
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    } catch (err) {
      setPhase('idle');
      onToast(err instanceof Error ? err.message : 'تعذر بدء اللفة اليومية.');
    }
  };

  const handleOpenWinningBox = async () => {
    if (!activeSpinId || phase === 'opening') return;
    unlockRewardsAudio();
    setPhase('opening');
    playBoxOpen();

    try {
      const [result] = await Promise.all([
        openDailyGift(activeSpinId),
        new Promise((resolve) => window.setTimeout(resolve, 680)),
      ]);
      setRevealResult(result);
      setPhase('revealed');
      playWinFanfare();
      if (result.spin.pointsAwarded > 0 || result.spin.cashbackAwardedEgp > 0) {
        window.setTimeout(() => playPointsCredit(), 420);
      }

      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        !result.alreadyClaimed
      ) {
        new Notification('BASIT | باسط', {
          body: isRtl ? result.congratsAr : result.congratsEn,
        });
      }

      onRewardSettled?.();
      await loadState();
      // Preserve reveal modal open until user closes it
      setRevealResult(result);
      setPhase('revealed');
    } catch (err) {
      setPhase('ready_to_open');
      onToast(err instanceof Error ? err.message : 'تعذر فتح صندوق الجائزة.');
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard restrictions
    }
    onToast(isRtl ? `تم نسخ كود القسيمة: ${code}` : `Voucher copied: ${code}`);
  };

  const sectors = useMemo(() => stateData?.sectors || [], [stateData]);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="space-y-4 pb-8 text-white"
    >
      {/* Top Luxury Hero Header */}
      <section
        data-no-islamic
        className="relative rounded-[26px] overflow-hidden bg-[radial-gradient(circle_at_top,#5E0064_0%,#38003C_55%,#250027_100%)] border-2 border-[#FFD966]/75 p-4 shadow-[0_14px_34px_-10px_rgba(255,59,207,0.45)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] border border-white/75 text-[#250027] flex items-center justify-center shrink-0 shadow-md">
              <Gift className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-black text-[#FFD966] tracking-wider uppercase font-latin">
                BASIT DAILY REWARDS
              </div>
              <h2 className="text-base font-black text-white leading-tight">
                {isRtl ? 'عجلة الجوائز اليومية' : 'Daily Rewards Wheel'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? (isRtl ? 'تشغيل الصوت' : 'Unmute') : isRtl ? 'كتم الصوت' : 'Mute'}
              className="w-9 h-9 rounded-xl bg-[#250027]/85 border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[36px] px-3 rounded-xl bg-[#250027]/85 border border-[#F5B335]/60 text-white text-[11px] font-black cursor-pointer"
            >
              {isRtl ? 'الرئيسية' : 'Home'}
            </button>
          </div>
        </div>

        {/* Balance + Daily Countdown Strip */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/45 p-2">
            <div className="text-sm font-black text-[#FFD966] tabular-nums">
              {stateData?.userSummary.pointsBalance ?? 0}
            </div>
            <div className="text-[10px] font-bold text-white/80">
              {isRtl ? 'نقاط كارت باسط' : 'Card Points'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/45 p-2">
            <div className="text-sm font-black text-emerald-300 tabular-nums">
              {stateData?.userSummary.activeCashbackEgp ?? 0} {isRtl ? 'ج.م' : 'EGP'}
            </div>
            <div className="text-[10px] font-bold text-white/80">
              {isRtl ? 'كاش باك ترويجي' : 'Promo Cashback'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/45 p-2">
            <div className="text-xs font-black text-white font-mono tabular-nums flex items-center justify-center gap-1" dir="ltr">
              <Clock className="w-3 h-3 text-[#FFD966] shrink-0" />
              <span>{stateData?.canSpinToday ? 'READY' : countdownText}</span>
            </div>
            <div className="text-[10px] font-bold text-white/80">
              {stateData?.canSpinToday
                ? isRtl
                  ? 'لفة اليوم متاحة'
                  : 'Spin Available'
                : isRtl
                  ? 'اللفة القادمة'
                  : 'Next Free Spin'}
            </div>
          </div>
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div
        role="tablist"
        aria-label={isRtl ? 'أقسام جوائز باسط' : 'Daily Rewards Tabs'}
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5"
      >
        {[
          { id: 'wheel' as const, labelAr: 'العجلة اليومية', labelEn: 'Wheel', icon: Sparkles },
          {
            id: 'wallet' as const,
            labelAr: `مكافآتي (${stateData?.userSummary.vouchers.filter((v) => v.status === 'active').length ?? 0})`,
            labelEn: 'My Rewards',
            icon: Wallet,
          },
          {
            id: 'notifications' as const,
            labelAr: `الإشعارات${
              (stateData?.userSummary.unreadNotificationsCount || 0) > 0
                ? ` (${stateData?.userSummary.unreadNotificationsCount})`
                : ''
            }`,
            labelEn: 'Alerts',
            icon: Bell,
          },
          ...(isOwnerAdmin
            ? [
                {
                  id: 'admin' as const,
                  labelAr: 'إدارة العجلة',
                  labelEn: 'Admin',
                  icon: Settings,
                },
              ]
            : []),
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'notifications' && isAuthenticated) {
                  void markRewardNotificationsRead().then(() => {
                    setStateData((prev) =>
                      prev
                        ? {
                            ...prev,
                            userSummary: {
                              ...prev.userSummary,
                              unreadNotificationsCount: 0,
                              notifications: prev.userSummary.notifications.map((n) => ({
                                ...n,
                                read: true,
                              })),
                            },
                          }
                        : prev
                    );
                  });
                }
              }}
              className={`min-h-[40px] px-3.5 rounded-full text-[11px] font-black whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] border border-[#FFD966] text-white shadow-sm'
                  : 'bg-[#38003C] border border-[#F5B335]/45 text-[#FFD966]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: THE 3D GAMIFIED WHEEL STAGE */}
      {/* ===================================================================== */}
      {activeTab === 'wheel' && (
        <div className="space-y-4">
          {!isAuthenticated && (
            <div className="rounded-2xl bg-[#38003C] border border-[#FFD966]/75 p-3.5 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{isRtl ? 'سجّل الدخول للمشاركة باللفة اليومية' : 'Sign in to spin today'}</span>
                </div>
                <p className="text-[11px] text-white/80 leading-snug">
                  {isRtl
                    ? 'لفة مجانية واحدة يومياً لكل حساب موثق — النقاط والقسائم تُحفظ باسمك.'
                    : '1 free spin per verified account daily — rewards link straight to your profile.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[38px] px-3.5 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black shrink-0 cursor-pointer shadow-sm"
              >
                {isRtl ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            </div>
          )}

          {loadError && (
            <div className="p-3 rounded-2xl bg-rose-950/70 border border-rose-400/60 text-center space-y-2">
              <p className="text-xs font-bold text-rose-100">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadState()}
                className="px-4 py-1.5 rounded-xl bg-[#38003C] border border-[#FFD966] text-[#FFD966] text-xs font-black cursor-pointer"
              >
                {isRtl ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          )}

          {/* LUXURY WHEEL CONTAINER */}
          <section
            data-no-islamic
            className="relative rounded-[30px] bg-[radial-gradient(circle_at_center,#4A004F_0%,#250027_72%,#18001A_100%)] border-2 border-[#FFD966]/80 px-3 pt-7 pb-5 shadow-[0_24px_60px_-14px_rgba(255,59,207,0.55)] flex flex-col items-center space-y-4 overflow-hidden"
          >
            {/* Ambient radial glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,59,207,0.22),transparent_62%)] pointer-events-none"
            />

            {/* Top Gold Pointer */}
            <div
              className={`relative z-30 -mb-6 transition-transform duration-75 ${
                pointerKick ? '-rotate-[14deg] scale-105' : 'rotate-0'
              }`}
              aria-hidden="true"
            >
              <svg width="42" height="46" viewBox="0 0 42 46" className="drop-shadow-[0_6px_14px_rgba(255,217,102,0.8)]">
                <defs>
                  <linearGradient id="basitGoldPointerGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF4B8" />
                    <stop offset="45%" stopColor="#FFD966" />
                    <stop offset="100%" stopColor="#C88C16" />
                  </linearGradient>
                </defs>
                <path
                  d="M21 44 L4 12 C2 6 7 2 13 2 L29 2 C35 2 40 6 38 12 Z"
                  fill="url(#basitGoldPointerGrad)"
                  stroke="#38003C"
                  strokeWidth="2.4"
                />
                <circle cx="21" cy="13" r="4.5" fill="#D000A8" stroke="#FFF4B8" strokeWidth="1.5" />
              </svg>
            </div>

            {/* 3D WHEEL STAGE */}
            <div className="relative w-[312px] h-[312px] sm:w-[340px] sm:h-[340px] flex items-center justify-center select-none">
              {/* Outer Glowing Gold Bezel */}
              <div className="absolute inset-0 rounded-full bg-[linear-gradient(145deg,#FFF0A8,#F5B335,#9E6706,#FFD966)] p-[10px] shadow-[0_0_38px_rgba(245,179,53,0.55),inset_0_2px_6px_rgba(255,255,255,0.6)]">
                <div className="w-full h-full rounded-full bg-[#250027] p-[4px]" />
              </div>

              {/* 16 Decorative Rim Studs */}
              {Array.from({ length: 16 }).map((_, idx) => {
                const deg = idx * 22.5;
                const activeBulb =
                  phase === 'spinning'
                    ? (Math.floor(wheelAngle / 22.5) + idx) % 2 === 0
                    : idx % 2 === 0;
                return (
                  <span
                    key={idx}
                    aria-hidden="true"
                    style={{
                      transform: `rotate(${deg}deg) translateY(-150px)`,
                    }}
                    className={`hidden sm:block absolute w-2.5 h-2.5 rounded-full transition-colors ${
                      activeBulb
                        ? 'bg-[#FFF5BA] shadow-[0_0_8px_#FFD966]'
                        : 'bg-[#7A5208]'
                    }`}
                  />
                );
              })}

              {/* Rotating SVG Wheel + 8 3D Gift Boxes */}
              <div
                style={{ transform: `rotate(${wheelAngle}deg)` }}
                className="relative z-10 w-[286px] h-[286px] sm:w-[314px] sm:h-[314px] rounded-full overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] will-change-transform"
              >
                <svg viewBox="-160 -160 320 320" className="w-full h-full">
                  <defs>
                    {sectors.map((s) => (
                      <linearGradient
                        key={s.sectorIndex}
                        id={`basit-wheel-sector-${s.sectorIndex}`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor={s.fillGradientStart} />
                        <stop offset="100%" stopColor={s.fillGradientEnd} />
                      </linearGradient>
                    ))}
                  </defs>

                  {sectors.map((sector) => {
                    const startDeg = sector.sectorIndex * 45 - 22.5 - 90;
                    const endDeg = sector.sectorIndex * 45 + 22.5 - 90;
                    const isWinner =
                      winningSectorIdx === sector.sectorIndex &&
                      (phase === 'ready_to_open' || phase === 'opening');
                    return (
                      <g key={sector.sectorIndex}>
                        <path
                          d={describeSectorPath(0, 0, 158, startDeg, endDeg)}
                          fill={`url(#basit-wheel-sector-${sector.sectorIndex})`}
                          stroke={isWinner ? '#FFFFFF' : '#FFD966'}
                          strokeWidth={isWinner ? '3.5' : '2'}
                          opacity={sector.enabled ? 1 : 0.45}
                        />
                      </g>
                    );
                  })}
                  {/* Inner shadow ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r="156"
                    fill="none"
                    stroke="rgba(255,217,102,0.5)"
                    strokeWidth="3"
                  />
                </svg>

                {/* 3D Gift Box + Label Placed Cleanly Inside Every Sector */}
                {sectors.map((sector) => {
                  const isWinner =
                    winningSectorIdx === sector.sectorIndex &&
                    (phase === 'ready_to_open' || phase === 'opening');
                  const rotDeg = sector.sectorIndex * 45;
                  return (
                    <div
                      key={sector.sectorIndex}
                      style={{
                        transform: `rotate(${rotDeg}deg)`,
                      }}
                      className="absolute inset-0 flex flex-col items-center pointer-events-none"
                    >
                      <div className="mt-[18px] sm:mt-[21px] flex flex-col items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isWinner && phase === 'ready_to_open') {
                              void handleOpenWinningBox();
                            }
                          }}
                          className={`pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border ${
                            isWinner
                              ? 'border-white ring-2 ring-[#FFD966] shadow-[0_0_20px_#FFD966] animate-bounce scale-110 cursor-pointer'
                              : 'border-[#FFD966]/85 shadow-md'
                          } bg-[#250027] flex items-center justify-center transition-transform`}
                        >
                          {!boxImageError ? (
                            <img
                              src={rewardGiftboxImg}
                              alt="3D Gift"
                              onError={() => setBoxImageError(true)}
                              className="w-full h-full object-cover scale-[1.16]"
                            />
                          ) : (
                            <Gift className="w-5 h-5 text-[#FFD966]" />
                          )}
                        </button>
                        <span
                          className="text-[9.5px] sm:text-[10px] font-black leading-none px-1.5 py-0.5 rounded-md shadow-xs whitespace-nowrap"
                          style={{
                            color: sector.accentHex,
                            backgroundColor:
                              sector.accentHex === '#250027' || sector.accentHex === '#38003C'
                                ? 'rgba(255,255,255,0.45)'
                                : 'rgba(37,0,39,0.58)',
                          }}
                        >
                          {isRtl ? sector.shortLabelAr : sector.shortLabelEn}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CENTER SPIN BUTTON ("لف العجلة") */}
              <button
                type="button"
                disabled={loading || phase === 'spinning' || phase === 'opening'}
                onClick={() => void handleSpinClick()}
                className={`relative z-30 w-[86px] h-[86px] sm:w-[94px] sm:h-[94px] rounded-full border-[3.5px] border-[#FFD966] flex flex-col items-center justify-center text-center shadow-[0_0_28px_rgba(255,217,102,0.75),inset_0_2px_10px_rgba(255,255,255,0.35)] transition-all cursor-pointer active:scale-95 disabled:cursor-not-allowed ${
                  phase === 'ready_to_open'
                    ? 'bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] animate-pulse'
                    : stateData?.canSpinToday || !isAuthenticated
                      ? 'bg-[linear-gradient(145deg,#FF3BCF,#D000A8,#6E007A)] text-white hover:brightness-110'
                      : 'bg-[#38003C] text-white/75 opacity-90'
                }`}
              >
                <span className="text-[12px] sm:text-[13px] font-black leading-tight px-1.5">
                  {phase === 'spinning'
                    ? isRtl
                      ? 'تدور...'
                      : 'Spinning'
                    : phase === 'ready_to_open'
                      ? isRtl
                        ? 'افتح الهدية'
                        : 'Open Gift'
                      : isRtl
                        ? 'لف العجلة'
                        : 'SPIN'}
                </span>
              </button>
            </div>

            {/* WINNING BOX INTERACTIVE STAGE ("اضغط على الهدية لاكتشاف جائزتك") */}
            {(phase === 'ready_to_open' || phase === 'opening') && (
              <div className="w-full rounded-2xl bg-[linear-gradient(135deg,rgba(255,59,207,0.22),rgba(245,179,53,0.18))] border-2 border-[#FFD966] p-4 flex flex-col items-center text-center space-y-2.5 animate-fade-in">
                <p className="text-xs font-black text-[#FFD966]">
                  {isRtl
                    ? '🎉 توقفت العجلة! اضغط على الهدية لاكتشاف جائزتك'
                    : '🎉 Wheel Stopped! Tap the gift box to reveal your prize'}
                </p>
                <button
                  type="button"
                  onClick={() => void handleOpenWinningBox()}
                  disabled={phase === 'opening'}
                  className={`relative w-24 h-24 rounded-3xl overflow-hidden border-2 border-[#FFD966] bg-[#250027] shadow-[0_0_32px_rgba(255,217,102,0.75)] cursor-pointer transition-all ${
                    phase === 'opening'
                      ? 'scale-125 brightness-125 rotate-6'
                      : 'animate-bounce hover:scale-105'
                  }`}
                >
                  <img
                    src={rewardGiftboxImg}
                    alt={isRtl ? 'اضغط لفتح الهدية' : 'Tap to open gift'}
                    className="w-full h-full object-cover scale-[1.1]"
                  />
                </button>
                <span className="text-[11px] font-bold text-white/90">
                  {phase === 'opening'
                    ? isRtl
                      ? 'جاري فتح صندوق الجائزة...'
                      : 'Opening your gift...'
                    : isRtl
                      ? 'اضغط هنا لفتح الهدية الآن'
                      : 'Tap gift to open'}
                </span>
              </div>
            )}

            {/* Status Message Strip Below Wheel */}
            {stateData?.blockedReasonAr && phase === 'idle' && (
              <div className="w-full rounded-2xl bg-[#38003C]/90 border border-[#F5B335]/45 px-3.5 py-2.5 text-center space-y-1">
                <p className="text-xs font-bold text-[#FFD966]">
                  {isRtl ? stateData.blockedReasonAr : stateData.blockedReasonEn}
                </p>
                {stateData.alreadySpunToday && (
                  <p className="text-[11px] font-mono text-white/80 tabular-nums" dir="ltr">
                    {isRtl ? `العد التنازلي للفة القادمة: ${countdownText}` : `Next spin in: ${countdownText}`}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Prize Tiers & Transparency Rules */}
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/55 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>{isRtl ? 'الجوائز المتاحة ونسب الحظ اليومية' : 'Available Daily Prizes'}</span>
              </h3>
              <span className="text-[10px] font-bold text-white/75">
                {isRtl ? '1 لفة مجانية يومياً' : '1 Free Spin / Day'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(stateData?.prizeCatalog || []).map((tier) => (
                <div
                  key={tier.tierId}
                  className="p-2.5 rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40 flex items-center gap-2.5"
                >
                  <img
                    src={getRewardHeroImage(tier.category)}
                    alt={tier.titleAr}
                    className="w-11 h-11 rounded-xl object-cover border border-[#FFD966]/60 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-white truncate">
                        {isRtl ? tier.titleAr : tier.titleEn}
                      </span>
                      <span className="text-[10px] font-black text-[#FFD966] tabular-nums shrink-0">
                        {tier.probabilityPct}%
                      </span>
                    </div>
                    <p className="text-[10px] text-white/75 leading-snug line-clamp-2">
                      {isRtl ? tier.descriptionAr : tier.descriptionEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: MY WALLET, POINTS SYNCED WITH BASIT CARD & VOUCHERS */}
      {/* ===================================================================== */}
      {activeTab === 'wallet' && (
        <div className="space-y-4">
          {!isAuthenticated ? (
            <div className="rounded-3xl basit-royale-card border border-[#F5B335]/60 p-6 text-center space-y-3">
              <Lock className="w-9 h-9 text-[#FFD966] mx-auto" />
              <p className="text-xs font-black text-white">
                {isRtl
                  ? 'سجّل الدخول لعرض نقاط كارت باسط وقسائمك والكاش باك الترويجي.'
                  : 'Sign in to view your BASIT Card points, vouchers & promo cashback.'}
              </p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[42px] px-5 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black cursor-pointer"
              >
                {isRtl ? 'تسجيل الدخول الآن' : 'Sign In'}
              </button>
            </div>
          ) : (
            <>
              {/* BASIT Card Points & Promo Cashback Summary */}
              <section className="rounded-3xl basit-royale-card border border-[#FFD966]/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-[#FFD966]" />
                    <h3 className="text-sm font-black text-[#FFD966]">
                      {isRtl ? 'رصيد النقاط وكارت باسط' : 'BASIT Card Points & Credit'}
                    </h3>
                  </div>
                  {onOpenCardView && (
                    <button
                      type="button"
                      onClick={onOpenCardView}
                      className="text-[11px] font-black text-[#FFD966] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isRtl ? 'عرض الكارت' : 'Open Card'}</span>
                      <NavArrow className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#250027]/90 border border-[#F5B335]/45 space-y-1">
                    <div className="text-[11px] font-bold text-white/75">
                      {isRtl ? 'نقاط العجلة المضافة' : 'Wheel Points'}
                    </div>
                    <div className="text-xl font-black text-[#FFD966] tabular-nums">
                      {stateData?.userSummary.pointsBalance ?? 0}{' '}
                      <span className="text-xs font-bold text-white">{isRtl ? 'نقطة' : 'pts'}</span>
                    </div>
                    <div className="text-[10px] font-semibold text-white/70 truncate">
                      {stateData?.userSummary.linkedCardNumber
                        ? `${isRtl ? 'مرتبط بكارت:' : 'Card:'} ${stateData.userSummary.linkedCardNumber}`
                        : isRtl
                          ? 'مرتبط بحسابك في باسط'
                          : 'Linked to your account'}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#250027]/90 border border-[#F5B335]/45 space-y-1">
                    <div className="text-[11px] font-bold text-white/75">
                      {isRtl ? 'كاش باك ترويجي للطلبات' : 'Promo Order Credit'}
                    </div>
                    <div className="text-xl font-black text-emerald-300 tabular-nums">
                      {stateData?.userSummary.activeCashbackEgp ?? 0}{' '}
                      <span className="text-xs font-bold text-white">{isRtl ? 'ج.م' : 'EGP'}</span>
                    </div>
                    <div className="text-[10px] font-semibold text-white/70">
                      {isRtl
                        ? `للطلبات فوق ${stateData?.userSummary.cashbackMinOrderEgp ?? 250} ج.م · غير قابل للسحب`
                        : `Orders >= ${stateData?.userSummary.cashbackMinOrderEgp ?? 250} EGP · Non-withdrawable`}
                    </div>
                  </div>
                </div>
              </section>

              {/* Vouchers */}
              <section className="rounded-3xl basit-royale-card border border-[#F5B335]/55 p-4 space-y-2.5">
                <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
                  <Ticket className="w-4 h-4" />
                  <span>{isRtl ? 'قسائم وهدايا العجلة الخاصة بك' : 'Your Reward Vouchers'}</span>
                </h3>

                {(stateData?.userSummary.vouchers.length ?? 0) === 0 ? (
                  <p className="text-xs text-white/75 text-center py-4">
                    {isRtl
                      ? 'لا توجد قسائم بعد — لف العجلة اليوم لفرصة الفوز بقسيمة خصم أو هدية غذائية.'
                      : 'No vouchers yet — spin today to win discount vouchers or food gifts.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {stateData!.userSummary.vouchers.map((v: RewardVoucherRecord) => {
                      const active = v.status === 'active';
                      return (
                        <div
                          key={v.voucherId}
                          className={`p-3 rounded-2xl border space-y-2 ${
                            active
                              ? 'bg-[#250027]/90 border-[#FFD966]/70'
                              : 'bg-[#250027]/50 border-white/15 opacity-70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <div className="text-xs font-black text-white">{v.titleAr}</div>
                              <div className="font-mono text-sm font-black text-[#FFD966]" dir="ltr">
                                {v.code}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 ${
                                active
                                  ? 'bg-emerald-950/75 border-emerald-400/60 text-emerald-200'
                                  : 'bg-[#38003C] border-white/25 text-white/70'
                              }`}
                            >
                              {v.status === 'active'
                                ? isRtl
                                  ? 'صالح'
                                  : 'Active'
                                : v.status === 'used'
                                  ? isRtl
                                    ? 'مستخدم'
                                    : 'Used'
                                  : v.status === 'expired'
                                    ? isRtl
                                      ? 'منتهي'
                                      : 'Expired'
                                    : isRtl
                                      ? 'ملغى'
                                      : 'Cancelled'}
                            </span>
                          </div>

                          <div className="text-[10.5px] text-white/80">
                            {v.discountPct > 0
                              ? isRtl
                                ? `خصم ${v.discountPct}% (حد أقصى ${v.maxDiscountEgp} ج.م) · أدنى طلب ${v.minOrderEgp} ج.م`
                                : `${v.discountPct}% OFF (max ${v.maxDiscountEgp} EGP) · Min ${v.minOrderEgp} EGP`
                              : v.giftItemLabelAr || ''}
                            {' · '}
                            {isRtl ? 'ينتهي: ' : 'Expires: '}
                            {new Date(v.expiresAt).toLocaleDateString('ar-EG')}
                          </div>

                          {active && (
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => void handleCopyCode(v.code)}
                                className="min-h-[36px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{isRtl ? 'نسخ الكود' : 'Copy Code'}</span>
                              </button>
                              {onOpenCartWithCoupon && (
                                <button
                                  type="button"
                                  onClick={() => onOpenCartWithCoupon(v.code)}
                                  className="min-h-[36px] px-3 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                                >
                                  <ShoppingBag className="w-3.5 h-3.5 text-[#FFD966]" />
                                  <span>{isRtl ? 'تطبيق في السلة' : 'Use in Cart'}</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Reward Ledger History */}
              {(stateData?.userSummary.ledger.length ?? 0) > 0 && (
                <section className="rounded-3xl basit-royale-card border border-[#F5B335]/50 p-4 space-y-2.5">
                  <h3 className="text-xs font-black text-[#FFD966]">
                    {isRtl ? 'سجل الحركات والمكافآت' : 'Reward Activity Ledger'}
                  </h3>
                  <div className="space-y-1.5">
                    {stateData!.userSummary.ledger.slice(0, 12).map((entry) => (
                      <div
                        key={entry.entryId}
                        className="p-2.5 rounded-xl bg-[#250027]/85 border border-[#F5B335]/35 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white leading-snug">{entry.titleAr}</div>
                          <div className="text-[10px] text-white/65">
                            {new Date(entry.createdAt).toLocaleString('ar-EG')}
                          </div>
                        </div>
                        <span className="font-black text-[#FFD966] tabular-nums shrink-0 text-[11px]">
                          {entry.pointsDelta !== 0
                            ? `${entry.pointsDelta > 0 ? '+' : ''}${entry.pointsDelta} نقطة`
                            : entry.cashbackDeltaEgp !== 0
                              ? `${entry.cashbackDeltaEgp > 0 ? '+' : ''}${entry.cashbackDeltaEgp} ج.م`
                              : '✓'}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: IN-APP NOTIFICATION CENTER + SOUND / PUSH PREFERENCES */}
      {/* ===================================================================== */}
      {activeTab === 'notifications' && (
        <div className="space-y-3">
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/60 p-4 space-y-3">
            <h3 className="text-xs font-black text-[#FFD966]">
              {isRtl ? 'تفضيلات التنبيهات والأصوات' : 'Notification & Sound Settings'}
            </h3>

            <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40">
              <div className="flex items-center gap-2.5">
                {muted ? (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#FFD966]" />
                )}
                <span className="text-xs font-black text-white">
                  {isRtl ? 'المؤثرات الصوتية للعجلة والهدايا' : 'Wheel & Box Sound Effects'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleMute}
                className="min-h-[34px] px-3 rounded-xl bg-[#38003C] border border-[#FFD966]/70 text-[#FFD966] text-[11px] font-black cursor-pointer"
              >
                {muted ? (isRtl ? 'مكتوم' : 'Muted') : isRtl ? 'مفعّل' : 'On'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40">
              <div className="flex items-center gap-2.5 min-w-0">
                <BellRing className="w-4 h-4 text-[#FFD966] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-black text-white">
                    {isRtl ? 'إشعارات المتصفح الفورية' : 'Browser Push Alerts'}
                  </div>
                  <div className="text-[10px] text-white/70">
                    {notifPerm === 'granted'
                      ? isRtl
                        ? 'مفعّلة لهذا الجهاز'
                        : 'Enabled on this device'
                      : isRtl
                        ? 'تذكير يومي باللفة المجانية وانتهاء القسائم'
                        : 'Remind me for daily spins & expiring vouchers'}
                  </div>
                </div>
              </div>
              {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void handleRequestBrowserNotifications()}
                  className="min-h-[34px] px-3 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-[11px] font-black shrink-0 cursor-pointer"
                >
                  {isRtl ? 'تفعيل' : 'Enable'}
                </button>
              )}
              {notifPerm === 'granted' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
              )}
            </div>
          </section>

          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/55 p-4 space-y-2.5">
            <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
              <Bell className="w-4 h-4" />
              <span>{isRtl ? 'سجل إشعارات الجوائز' : 'Rewards Notifications'}</span>
            </h3>

            {(stateData?.userSummary.notifications.length ?? 0) === 0 ? (
              <p className="text-xs text-white/75 text-center py-4">
                {isRtl
                  ? 'لا توجد إشعارات جديدة — ستظهر هنا عند الفوز أو تجدد لفتك اليومية.'
                  : 'No reward notifications yet.'}
              </p>
            ) : (
              <div className="space-y-2">
                {stateData!.userSummary.notifications.map((n) => (
                  <div
                    key={n.notifId}
                    className={`p-3 rounded-2xl border space-y-1 ${
                      n.read
                        ? 'bg-[#250027]/75 border-[#F5B335]/35'
                        : 'bg-[#4A004F]/80 border-[#FFD966]'
                    }`}
                  >
                    <div className="text-xs font-black text-[#FFD966]">
                      {isRtl ? n.titleAr : n.titleEn}
                    </div>
                    <p className="text-[11px] text-white/90 leading-relaxed">
                      {isRtl ? n.bodyAr : n.bodyEn}
                    </p>
                    <div className="text-[10px] text-white/60">
                      {new Date(n.createdAt).toLocaleString('ar-EG')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: OWNER ADMIN PANEL */}
      {/* ===================================================================== */}
      {activeTab === 'admin' && isOwnerAdmin && (
        <DailyRewardsAdminPanel
          lang={lang}
          onToast={onToast}
          onConfigUpdated={() => void loadState()}
        />
      )}

      {/* ===================================================================== */}
      {/* CELEBRATORY REVEAL MODAL */}
      {/* ===================================================================== */}
      {phase === 'revealed' && revealResult && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[140] bg-[#18001C]/88 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPhase('idle')}
        >
          <div
            data-no-islamic
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[380px] rounded-[30px] bg-[radial-gradient(circle_at_top,#5E0064_0%,#38003C_55%,#250027_100%)] border-2 border-[#FFD966] p-5 text-center space-y-4 shadow-[0_0_60px_rgba(255,59,207,0.6)] overflow-hidden"
          >
            {/* Subtle Gold Sparkles */}
            <div aria-hidden="true" className="absolute inset-x-0 top-2 flex justify-around pointer-events-none opacity-80">
              <Star className="w-4 h-4 text-[#FFD966] fill-[#FFD966] animate-pulse" />
              <Sparkles className="w-5 h-5 text-[#FF3BCF] animate-bounce" />
              <Star className="w-4 h-4 text-[#FFD966] fill-[#FFD966] animate-pulse" />
            </div>

            <button
              type="button"
              onClick={() => setPhase('idle')}
              aria-label={isRtl ? 'إغلاق' : 'Close'}
              className="absolute top-3.5 end-3.5 w-8 h-8 rounded-full bg-[#250027] border border-[#FFD966]/70 text-[#FFD966] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pt-2 space-y-2 flex flex-col items-center">
              <div className="w-28 h-28 rounded-3xl overflow-hidden border-2 border-[#FFD966] bg-[#250027] shadow-[0_0_32px_rgba(245,179,53,0.65)]">
                <img
                  src={getRewardHeroImage(revealResult.spin.category)}
                  alt={revealResult.spin.titleAr}
                  className="w-full h-full object-cover"
                />
              </div>

              <span className="px-3 py-1 rounded-full bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#250027] text-[11px] font-black">
                {isRtl ? 'تهانينا! فزت بجائزة اليوم' : 'CONGRATULATIONS!'}
              </span>

              <h3 className="text-xl font-black text-white leading-snug">
                {isRtl ? revealResult.spin.titleAr : revealResult.spin.titleEn}
              </h3>

              <p className="text-xs font-semibold text-[#FFD966] leading-relaxed">
                {isRtl ? revealResult.congratsAr : revealResult.congratsEn}
              </p>
            </div>

            {revealResult.voucher && (
              <div className="p-3 rounded-2xl bg-[#250027]/90 border border-[#FFD966]/70 space-y-2">
                <div className="text-[10.5px] font-bold text-white/75">
                  {isRtl ? 'كود القسيمة الشخصي (استخدام واحد)' : 'Personal Single-Use Code'}
                </div>
                <div className="font-mono text-base font-black text-[#FFD966] tracking-wider" dir="ltr">
                  {revealResult.voucher.code}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(revealResult.voucher!.code)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#38003C] border border-[#FFD966]/70 text-[#FFD966] text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'نسخ الكود' : 'Copy Code'}</span>
                  </button>
                  {onOpenCartWithCoupon && (
                    <button
                      type="button"
                      onClick={() => {
                        const code = revealResult.voucher!.code;
                        setPhase('idle');
                        onOpenCartWithCoupon(code);
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#FFD966]" />
                      <span>{isRtl ? 'تطبيق بالسلة' : 'Use Now'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#250027]/80 border border-[#F5B335]/40">
                <div className="text-[10px] text-white/70">{isRtl ? 'رصيد النقاط' : 'Points'}</div>
                <div className="font-black text-[#FFD966] tabular-nums">
                  {revealResult.pointsBalance} {isRtl ? 'نقطة' : 'pts'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#250027]/80 border border-[#F5B335]/40">
                <div className="text-[10px] text-white/70">{isRtl ? 'الكاش باك' : 'Cashback'}</div>
                <div className="font-black text-emerald-300 tabular-nums">
                  {revealResult.activeCashbackEgp} {isRtl ? 'ج.م' : 'EGP'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPhase('idle')}
              className="w-full min-h-[46px] rounded-2xl basit-glass-btn-yellow font-black text-sm cursor-pointer"
            >
              {isRtl ? 'رائع — حفظ في محفظتي' : 'Awesome — Save to Wallet'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
