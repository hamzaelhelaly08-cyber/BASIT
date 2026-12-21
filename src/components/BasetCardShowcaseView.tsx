import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ShieldCheck,
  Lock,
  Copy,
  QrCode,
  Gift,
  Building2,
  Phone,
  UserRound,
  BadgeCheck,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  X,
  Sparkles,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  activateBasetCard,
  deactivateBasetCard,
  type BasetCardRecord,
  type BasetRedemptionRecord,
} from '../services/basetBenefitsService';
import {
  BasetBenefitsHeaderNav,
  type BasetProgramTab,
} from './BasetBenefitsHeaderNav';
import { BASIT_OFFICIAL_CARD_ASSET } from '../data/basetBenefitsData';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

interface BasetCardShowcaseViewProps {
  lang: LanguageCode;
  cardActivated: boolean;
  cardLoading: boolean;
  card: BasetCardRecord | null;
  redemptions: BasetRedemptionRecord[];
  defaultName?: string;
  isOwnerAdmin?: boolean;
  defaultActivationCode?: string;
  rewardPoints?: number;
  rewardCashbackEgp?: number;
  onOpenDailyRewards?: () => void;
  onOpenAiStudio?: () => void;
  onNavigateTab: (tab: BasetProgramTab) => void;
  onBackHome: () => void;
  onOpenAccount?: () => void;
  onCardStateUpdated: (next: {
    activated: boolean;
    card: BasetCardRecord | null;
    redemptions: BasetRedemptionRecord[];
  }) => void;
  onToast: (msg: string) => void;
}

/** Real scannable QR image rendered strictly from server-issued qrPayload when activated */
function VerifiedCardQrImg({
  payload,
  sizeClass = 'w-20 h-20',
}: {
  payload: string;
  sizeClass?: string;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!payload) {
      setQrDataUrl('');
      return () => {
        active = false;
      };
    }
    QRCode.toDataURL(payload, {
      width: 512,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#38003C',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [payload]);

  if (!payload) {
    return (
      <div
        data-no-islamic
        className={`${sizeClass} p-1.5 flex flex-col items-center justify-center gap-1`}
      >
        <Lock className="w-5 h-5 text-[#68005F]" />
      </div>
    );
  }

  if (!qrDataUrl) {
    return (
      <div
        data-no-islamic
        className={`${sizeClass} p-1.5 flex items-center justify-center`}
      >
        <QrCode className="w-7 h-7 text-[#D000A8]" />
      </div>
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt="BASIT Card QR"
      decoding="async"
      data-no-islamic
      className={`${sizeClass} bg-white shrink-0 object-contain`}
    />
  );
}

export const BasetCardShowcaseView: React.FC<BasetCardShowcaseViewProps> = ({
  lang,
  cardActivated,
  cardLoading,
  card,
  redemptions,
  defaultName = '',
  isOwnerAdmin = false,
  defaultActivationCode = '',
  rewardPoints = 0,
  rewardCashbackEgp = 0,
  onOpenDailyRewards,
  onOpenAiStudio,
  onNavigateTab,
  onBackHome,
  onOpenAccount,
  onCardStateUpdated,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [holderName, setHolderName] = useState(defaultName);
  const [phone, setPhone] = useState('');
  const [entityName, setEntityName] = useState('');
  const [employeeCode, setEmployeeCode] = useState(defaultActivationCode);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [barcodeModalOpen, setBarcodeModalOpen] = useState(false);

  React.useEffect(() => {
    if (defaultName) {
      setHolderName((prev) => prev || defaultName);
    }
  }, [defaultName]);

  React.useEffect(() => {
    if (defaultActivationCode) {
      setEmployeeCode((prev) => prev || defaultActivationCode);
    }
  }, [defaultActivationCode]);

  const displayedCardNumber =
    cardActivated && card ? card.cardNumber : '---- ---- --';
  const displayedQrPayload =
    cardActivated && card ? card.qrPayload : '';

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Math.round(-py * 10),
      ry: Math.round(px * 12),
    });
  };

  const handleCopyCardNumber = () => {
    if (!cardActivated || !card) {
      onToast(
        isRtl
          ? 'فعّل الكارت أولاً للحصول على رقم عضوية معتمد قابل للنسخ.'
          : 'Activate your card first to get a copyable membership number.'
      );
      return;
    }
    void navigator.clipboard?.writeText(card.cardNumber);
    onToast(
      isRtl
        ? `تم نسخ رقم الكارت (${card.cardNumber}).`
        : `Card number (${card.cardNumber}) copied.`
    );
  };

  const handleActivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const resp = await activateBasetCard({
        holderName: holderName.trim(),
        phone: phone.trim(),
        entityName: entityName.trim(),
        employeeCode: employeeCode.trim(),
        acceptedTerms,
      });
      onCardStateUpdated({
        activated: Boolean(resp.activated),
        card: resp.card,
        redemptions: resp.redemptions || [],
      });
      onToast(
        resp.messageAr ||
          (isRtl
            ? 'تم تفعيل كارت باسط بنجاح — جميع المزايا نشطة الآن.'
            : 'BASIT Benefits Card activated — member benefits unlocked.')
      );
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'يرجى التحقق من البيانات المدخلة.'
            : 'Please verify activation details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    setSubmitting(true);
    try {
      await deactivateBasetCard();
      onCardStateUpdated({
        activated: false,
        card: null,
        redemptions,
      });
      onToast(
        isRtl
          ? 'تم إيقاف تفعيل الكارت في هذه الجلسة.'
          : 'Card deactivated for this session.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_card"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
        onOpenAccount={onOpenAccount}
      />

      {/* HEADER BAR: Airy Borderless Title + Status */}
      <section
        data-no-islamic
        className="basit-bento-card px-4 sm:px-5 py-3.5 text-[#111111] flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={onBackHome}
          aria-label={isRtl ? 'الرجوع' : 'Back'}
          className="min-h-[42px] min-w-[42px] rounded-2xl bg-[#FFFFFF] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
        >
          <BackIcon className="w-4 h-4 text-[#68005F]" />
        </button>

        <h1 className="text-base sm:text-lg font-black tracking-tight text-[#68005F]">
          {isRtl ? 'كارت مزايا باسط' : 'BASIT Membership Card'}
        </h1>

        <span
          className={`px-3 py-1 rounded-full text-[11px] font-black shrink-0 ${
            cardLoading
              ? 'bg-[#FFFFFF] text-[#111111]'
              : cardActivated
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-[#FFFFFF] text-[#68005F]'
          }`}
        >
          {cardLoading
            ? isRtl
              ? 'جاري التحقق...'
              : 'Checking...'
            : cardActivated
              ? isRtl
                ? 'مفعّل ومعتمد'
                : 'Active'
              : isRtl
                ? 'بانتظار التفعيل'
                : 'Inactive'}
        </span>
      </section>

      {/* HERO CARD STAGE: Frameless Official BASIT Card + Quick Bento Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section
          onPointerMove={handleCardPointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          style={{ perspective: '900px' }}
          className="lg:col-span-7 space-y-3.5"
        >
          <div
            data-no-islamic
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
            className="relative aspect-[16/9] w-full rounded-[28px] overflow-hidden shadow-[0_20px_42px_-12px_rgba(74,0,79,0.24)] bg-[#FFFFFF] transition-transform duration-200 ease-out"
          >
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt={isRtl ? 'كارت باسط الرسمي للمزايا — الوجه الأمامي والخلفي' : 'BASIT Official Benefits Card — Front & Back'}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain object-center block mx-auto"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,217,102,0.32),rgba(255,255,255,0.35),transparent)] basit-gold-gleam"
            />
          </div>

          <div className="basit-bento-card p-4 sm:p-5 flex items-center justify-between gap-3 text-[#111111]">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="font-black text-[#68005F] leading-snug">
                  {cardActivated && card
                    ? card.holderName
                    : isRtl
                      ? 'بطاقة عضوية باسط'
                      : 'BASIT Membership Card'}
                </span>
                <span aria-hidden="true" className="text-[#D000A8]">·</span>
                <span
                  className={`text-[11px] font-black tracking-wide shrink-0 ${
                    cardActivated && card ? 'text-emerald-700' : 'text-[#D000A8]'
                  }`}
                >
                  {cardLoading
                    ? isRtl
                      ? 'جاري التحقق...'
                      : 'Checking...'
                    : cardActivated && card
                      ? `${card.tier === 'family_benefits' ? 'PLATINUM' : 'BASIT VIP'} · -${card.discountPct}%`
                      : isRtl
                        ? 'بانتظار التفعيل'
                        : 'Not Activated'}
                </span>
              </div>
              {cardActivated && card?.entityName && (
                <div className="text-xs font-bold text-[#111111] leading-snug">
                  {card.entityName}
                </div>
              )}
              <div className="font-mono text-xs sm:text-sm font-black tracking-wider text-[#111111]" dir="ltr">
                {displayedCardNumber}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBarcodeModalOpen(true)}
              aria-label={isRtl ? 'عرض تفاصيل الباركود' : 'Show QR Details'}
              className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#FFFFFF] p-1.5 flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <VerifiedCardQrImg payload={displayedQrPayload} sizeClass="w-11 h-11" />
            </button>
          </div>
        </section>

        {/* BENTO RIGHT COLUMN ON DESKTOP: Card Serial + Primary Barcode CTA + Perks */}
        <div className="lg:col-span-5 space-y-4">
          <section className="basit-bento-card p-5 text-center space-y-2.5">
            <div className="text-xs font-black text-[#68005F]">
              {isRtl ? 'رقم الكارت' : 'Card Number'}
            </div>
            <div className="flex items-center justify-center gap-3">
              <span
                className="font-mono text-xl sm:text-2xl font-black tracking-wider text-[#111111]"
                dir="ltr"
              >
                {displayedCardNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyCardNumber}
                aria-label={isRtl ? 'نسخ رقم الكارت' : 'Copy Card Number'}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FFFFFF] flex items-center justify-center text-[#68005F] cursor-pointer active:scale-95 transition-transform"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={() => setBarcodeModalOpen(true)}
            className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-sm font-black flex items-center justify-center gap-2.5 shadow-[0_12px_26px_-10px_rgba(104,0,95,0.45)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
          >
            <QrCode className="w-5 h-5" />
            <span>{isRtl ? 'عرض الباركود' : 'Show Barcode & QR'}</span>
          </button>

          <section className="basit-bento-card p-5 space-y-4">
            <h2 className="text-sm font-black text-[#68005F]">
              {isRtl ? 'مزايا الكارت' : 'Card Benefits'}
            </h2>

            <ul className="space-y-3 text-xs font-black text-[#111111]">
              <li className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.4} />
                </span>
                <span>{isRtl ? 'خصومات حصرية تصل إلى 10%' : 'Exclusive discounts up to 10%'}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.4} />
                </span>
                <span>{isRtl ? 'عروض خاصة على الترفيه والسفر' : 'Special leisure & travel offers'}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.4} />
                </span>
                <span>{isRtl ? 'مفاجآت وهدايا مميزة' : 'Exclusive seasonal gifts & surprises'}</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => onNavigateTab('baset_food_benefits')}
              className="w-full min-h-[44px] rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>{isRtl ? 'تفاصيل المزايا' : 'Explore Benefit Details'}</span>
            </button>
          </section>
        </div>
      </div>

      {/* CLEAN LINK TO WEEKLY FRIDAY OFFERS ZONE (ZERO COMPETING CARDS) */}
      <button
        type="button"
        onClick={() => onNavigateTab('baset_food_benefits')}
        className="basit-bento-card w-full p-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
      >
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={REAL_ICON_IMAGES.fridayOffer}
            alt={isRtl ? 'عروض كل يوم جمعة الحصرية' : 'Weekly Friday Exclusive Offers'}
            referrerPolicy="no-referrer"
            className="w-16 h-12 sm:w-20 sm:h-14 rounded-2xl object-cover shrink-0 shadow-sm basit-joy-icon"
          />
          <div className="min-w-0 space-y-1">
            <div className="text-[11px] font-black text-[#D000A8]">
              {isRtl ? 'منطقة العروض · كل يوم جمعة' : 'Offers Zone · Every Friday'}
            </div>
            <h2 className="text-sm sm:text-base font-black text-[#68005F] leading-snug truncate">
              {isRtl ? 'تصفح عرض باسط الحصري كل يوم جمعة' : 'Browse BASIT Exclusive Friday Offer'}
            </h2>
          </div>
        </div>
        <span className="px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-black shrink-0">
          {isRtl ? 'تصفح العروض' : 'Browse Offers'}
        </span>
      </button>

      {/* SYNCED BASIT DAILY REWARDS & ACTIVATION BENTO ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 basit-bento-card p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-[#68005F]">
                {isRtl ? 'رصيد عجلة الجوائز المرتبط بالكارت' : 'Linked Daily Rewards Balance'}
              </h3>
              <p className="text-[11px] font-semibold text-[#111111]/80">
                {isRtl
                  ? 'نقاط باسط والكاش باك الترويجي تضاف تلقائياً لحسابك'
                  : 'BASIT points and promo cashback sync directly with your card'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FFFFFF] text-center space-y-0.5">
              <div className="text-[11px] font-bold text-[#111111]/80">
                {isRtl ? 'نقاط المكافآت' : 'Reward Points'}
              </div>
              <div className="text-lg font-black text-[#68005F] tabular-nums">
                {rewardPoints} {isRtl ? 'نقطة' : 'pts'}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FFFFFF] text-center space-y-0.5">
              <div className="text-[11px] font-bold text-[#111111]/80">
                {isRtl ? 'كاش باك ترويجي' : 'Promo Cashback'}
              </div>
              <div className="text-lg font-black text-[#68005F] tabular-nums">
                {rewardCashbackEgp} {isRtl ? 'ج.م' : 'EGP'}
              </div>
            </div>
          </div>

          {onOpenDailyRewards && (
            <button
              type="button"
              onClick={onOpenDailyRewards}
              className="w-full min-h-[44px] rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>{isRtl ? 'لف عجلة جوائز باسط اليومية' : 'Open BASIT Daily Rewards Wheel'}</span>
            </button>
          )}
        </section>

        {/* REAL OWNER-AUTHORIZED ACTIVATION FORM / ACTIVE CONTROLS */}
        {cardActivated && card ? (
          <section className="lg:col-span-7 basit-bento-card text-[#111111] p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#68005F]">
                  {isRtl ? 'كارت باسط مفعّل الآن' : 'BASIT Card Activated'}
                </h2>
                <p className="text-xs font-bold text-[#111111]">
                  {card.holderName} · {card.entityName}
                </p>
              </div>
            </div>

            {onOpenAiStudio && (
              <button
                type="button"
                onClick={onOpenAiStudio}
                className="w-full p-4 rounded-2xl bg-[#FFFFFF] hover:bg-[#FAF9F6]/80 flex items-center justify-between gap-3 text-start cursor-pointer transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={REAL_ICON_IMAGES.aiStudio}
                    alt={isRtl ? 'استوديو باسط الذكي والـ 3D' : 'Smart AI & 3D Studio'}
                    className="w-11 h-11 object-contain shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-black text-[#68005F]">
                      {isRtl ? 'استوديو باسط الذكي والـ 3D (مفعّل بالكارت)' : 'Smart AI & 3D Studio (Unlocked)'}
                    </div>
                    <p className="text-[11px] font-bold text-[#111111]/80 truncate">
                      {isRtl ? 'ميزة حصرية لحاملي الكارت المفعّل — محادثة ذكية وصوت ومجسمات 3D' : 'Exclusive member access: AI Chat, Voice & 3D Models'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 px-3.5 py-1.5 rounded-full basit-glass-btn-primary text-white text-[11px] font-black">
                  {isRtl ? 'دخول' : 'Open'}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleDeactivate()}
              className="w-full min-h-[44px] rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] cursor-pointer hover:bg-[#FAF9F6]/70 transition-colors"
            >
              {isRtl ? 'إلغاء ربط الكارت على هذا الجهاز' : 'Deactivate Card on This Session'}
            </button>
          </section>
        ) : (
          <section className="lg:col-span-7 basit-bento-card text-[#111111] p-5">
            <form onSubmit={handleActivateSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-black text-[#68005F]">
                  {isRtl ? 'تفعيل كارت باسط بصلاحية المالك' : 'Owner-Authorized Card Activation'}
                </h2>
                <p className="text-xs text-[#111111]/85 leading-relaxed">
                  {isOwnerAdmin
                    ? isRtl
                      ? 'أنت مسجّل بصلاحية المالك — يمكنك التفعيل مباشرة أو استخدام أي رمز صادر من لوحة المالك.'
                      : 'Signed in as Owner — direct activation enabled.'
                    : isRtl
                      ? 'أدخل رمز التفعيل المعتمد من المالك لربط رقم الكارت الحقيقي وتفعيل الخصم الفوري.'
                      : 'Enter your Owner-issued activation code to unlock live QR & instant discounts.'}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="relative">
                  <UserRound className="w-4 h-4 text-[#68005F] absolute top-3.5 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder={isRtl ? 'الاسم الكامل لصاحب الكارت *' : 'Card Holder Full Name *'}
                    className="min-h-[46px] w-full ps-10 pe-3.5 rounded-2xl bg-[#FFFFFF] text-[#111111] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                  />
                </div>

                <div className="relative">
                  <Phone className="w-4 h-4 text-[#68005F] absolute top-3.5 start-3.5 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    minLength={8}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    dir="ltr"
                    className="min-h-[46px] w-full ps-10 pe-3.5 rounded-2xl bg-[#FFFFFF] text-[#111111] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                  />
                </div>

                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#68005F] absolute top-3.5 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    placeholder={isRtl ? 'جهة العمل / الشركة المتعاقدة (أو عائلي)' : 'Employer / Contracted Entity'}
                    className="min-h-[46px] w-full ps-10 pe-3.5 rounded-2xl bg-[#FFFFFF] text-[#111111] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                  />
                </div>

                <input
                  type="text"
                  required={!isOwnerAdmin}
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder={
                    isOwnerAdmin
                      ? isRtl
                        ? 'اختياري للمالك أو رمز BST-XXXX-XXXX'
                        : 'Optional for Owner or BST-XXXX-XXXX'
                      : isRtl
                        ? 'رمز التفعيل المعتمد: BST-XXXX-XXXX'
                        : 'Activation code: BST-XXXX-XXXX'
                  }
                  dir="ltr"
                  className="min-h-[46px] w-full px-3.5 rounded-2xl bg-[#FFFFFF] font-mono font-bold text-[#111111] placeholder:text-[#737373] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                />

                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-1 accent-[#D000A8] w-4 h-4"
                  />
                  <span className="text-[11px] text-[#111111] leading-relaxed">
                    {isRtl
                      ? 'أقر بصحة البيانات ومطابقتها للشروط المعتمدة للاستفادة من مزايا كارت باسط.'
                      : 'I agree to the verified membership terms for BASIT card benefits.'}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || !acceptedTerms}
                className="min-h-[48px] w-full rounded-2xl basit-glass-btn-primary text-white text-sm font-black shadow-sm cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.99]"
              >
                {submitting
                  ? isRtl
                    ? 'جاري التحقق والتفعيل...'
                    : 'Verifying...'
                  : isRtl
                    ? 'تفعيل الكارت الآن'
                    : 'Activate Card Now'}
              </button>
            </form>
          </section>
        )}
      </div>

      {/* Recorded Redemptions History */}
      {redemptions.length > 0 && (
        <section className="basit-bento-card p-5 text-[#111111] space-y-3">
          <h3 className="text-sm font-black text-[#68005F]">
            {isRtl ? 'سجل الاستفادة والخصومات المسجلة بالكارت' : 'Verified Card Redemptions'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {redemptions.slice(0, 6).map((r) => (
              <div
                key={r.redemptionId}
                className="p-3 rounded-2xl bg-[#FFFFFF] flex items-center justify-between gap-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-black text-[#111111] leading-snug">{r.offerTitle}</div>
                  <div className="text-[10.5px] text-[#4A4A4A] leading-snug">
                    {r.partnerName} · {r.redemptionId}
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-white text-[#68005F] font-black text-[10.5px]">
                  -{r.discountAppliedPct}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Barcode / QR Popup Modal ("عرض الباركود") */}
      {barcodeModalOpen && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[120] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setBarcodeModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[28px] bg-white p-5 text-center space-y-4 shadow-2xl text-[#111111]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#68005F]">
                {isRtl ? 'باركود كارت المزايا الرقمي' : 'Digital Membership QR'}
              </h3>
              <button
                type="button"
                onClick={() => setBarcodeModalOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="min-h-[38px] min-w-[38px] rounded-xl bg-[#FFFFFF] text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cardActivated && card && displayedQrPayload ? (
              <>
                <div className="flex justify-center">
                  <VerifiedCardQrImg payload={displayedQrPayload} sizeClass="w-52 h-52" />
                </div>

                <div className="space-y-1">
                  <div className="font-mono text-base font-black text-[#111111]" dir="ltr">
                    {card.cardNumber}
                  </div>
                  <div className="text-xs font-bold text-[#68005F]">
                    {`${card.holderName} · ${card.entityName} · خصم ${card.discountPct}% مفعل`}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCardNumber}
                  className="w-full min-h-[44px] rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>{isRtl ? 'نسخ رقم العضوية' : 'Copy Card Serial'}</span>
                </button>
              </>
            ) : (
              <>
                <div className="mx-auto w-44 h-44 rounded-2xl bg-[#FFFFFF] flex flex-col items-center justify-center gap-2.5 p-4">
                  <Lock className="w-10 h-10 text-[#68005F]" />
                  <p className="text-xs font-black text-[#111111] leading-snug">
                    {isRtl ? 'الباركود غير متاح قبل التفعيل' : 'QR Locked Until Activation'}
                  </p>
                </div>

                <div className="text-xs font-bold text-[#111111] leading-relaxed">
                  {isRtl
                    ? 'لن يتم إصدار كود QR أو رقم عضوية فعال إلا بعد إتمام التفعيل برمز المالك المعتمد.'
                    : 'A valid scannable QR and card serial are generated only after Owner-authorized activation.'}
                </div>

                <button
                  type="button"
                  onClick={() => setBarcodeModalOpen(false)}
                  className="w-full min-h-[44px] rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isRtl ? 'إدخال رمز التفعيل الآن' : 'Enter Activation Code'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
