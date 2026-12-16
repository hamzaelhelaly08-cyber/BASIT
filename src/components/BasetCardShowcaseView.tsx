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
        className={`${sizeClass} rounded-xl bg-[#38003C] p-1.5 flex flex-col items-center justify-center gap-1 border border-[#FFD966]/70`}
      >
        <Lock className="w-5 h-5 text-[#FFD966]" />
      </div>
    );
  }

  if (!qrDataUrl) {
    return (
      <div
        data-no-islamic
        className={`${sizeClass} rounded-xl bg-white p-1.5 flex items-center justify-center border border-[#F5B335]/70`}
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
      className={`${sizeClass} rounded-xl bg-white p-1 shadow-md shrink-0 object-contain border border-[#FFD966]`}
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
    <div className="space-y-3.5 pb-4">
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

      {/* PHONE 3 HEADER BANNER: "كارت المزايا" */}
      <section
        data-no-islamic
        className="rounded-[24px] bg-[linear-gradient(135deg,#FF3BCF_0%,#D000A8_48%,#750068_100%)] border border-[#FFD966] px-3.5 py-3 text-white shadow-[0_10px_28px_-6px_rgba(255,59,207,0.52)] flex items-center justify-between gap-2"
      >
        <button
          type="button"
          onClick={onBackHome}
          aria-label={isRtl ? 'الرجوع' : 'Back'}
          className="w-9 h-9 rounded-full bg-[#38003C]/65 hover:bg-[#38003C] border border-[#F5B335]/60 flex items-center justify-center cursor-pointer"
        >
          <BackIcon className="w-5 h-5 text-white" />
        </button>

        <h1 className="text-base font-black tracking-tight text-white">
          {isRtl ? 'كارت المزايا' : 'Membership Card'}
        </h1>

        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-black border shrink-0 ${
            cardLoading
              ? 'bg-[#38003C]/85 border-[#F5B335]/60 text-white'
              : cardActivated
                ? 'bg-[linear-gradient(135deg,#FFD966,#F5B335)] border-white text-[#250027]'
                : 'bg-[#38003C]/85 border-[#FFD966] text-[#FFD966]'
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

      {/* PHONE 3 HERO CARD STAGE: Official BASIT BENEFITS Platinum Card (Front & Back) */}
      <section
        onPointerMove={handleCardPointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{ perspective: '900px' }}
        className="px-0.5"
      >
        <div
          data-no-islamic
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
          className="relative rounded-[26px] overflow-hidden bg-[#210424] border-2 border-[#FFD966] shadow-[0_18px_40px_-8px_rgba(255,59,207,0.55)] transition-transform duration-200 ease-out"
        >
          <div className="bg-[#210424] overflow-hidden">
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt={isRtl ? 'كارت باسط الرسمي للمزايا — الوجه الأمامي والخلفي' : 'BASIT Benefits Card — Front & Back'}
              loading="eager"
              decoding="async"
              className="w-full h-auto object-cover block mx-auto"
            />
          </div>

          <div className="px-3.5 py-2.5 bg-[linear-gradient(135deg,#38003C_0%,#250027_100%)] border-t border-[#FFD966]/45 flex items-center justify-between gap-2.5 text-white">
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-black text-[#FFD966] leading-snug">
                  {cardActivated && card
                    ? card.holderName
                    : isRtl
                      ? 'بطاقة عضوية باسط'
                      : 'BASIT Membership Card'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide shrink-0 ${
                    cardActivated && card
                      ? 'bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027]'
                      : 'bg-[#4A004F] border border-[#FFD966]/60 text-[#FFD966]'
                  }`}
                >
                  {cardLoading
                    ? isRtl
                      ? 'جاري التحقق...'
                      : 'Checking...'
                    : cardActivated && card
                      ? `${card.tier === 'family_benefits' ? 'PLATINUM' : 'BASIT VIP'} · -${card.discountPct}%`
                      : isRtl
                        ? 'غير مفعّل'
                        : 'Not Activated'}
                </span>
              </div>
              {cardActivated && card?.entityName && (
                <div className="text-[10px] font-bold text-white/80 leading-snug">
                  {card.entityName}
                </div>
              )}
              <div className="font-mono text-xs font-black tracking-wider text-white/95" dir="ltr">
                {displayedCardNumber}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBarcodeModalOpen(true)}
              aria-label={isRtl ? 'عرض تفاصيل الباركود' : 'Show QR Details'}
              className="shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <VerifiedCardQrImg payload={displayedQrPayload} sizeClass="w-12 h-12" />
            </button>
          </div>
        </div>
      </section>

      {/* PHONE 3 CARD NUMBER PANEL: "رقم الكارت" + Copy Button */}
      <section className="rounded-[22px] basit-royale-card px-4 py-3 text-center space-y-1.5 shadow-xs">
        <div className="text-xs font-black text-[#FFD966]">
          {isRtl ? 'رقم الكارت' : 'Card Number'}
        </div>
        <div className="flex items-center justify-center gap-2.5">
          <span
            className="font-mono text-xl font-black tracking-wider text-white"
            dir="ltr"
          >
            {displayedCardNumber}
          </span>
          <button
            type="button"
            onClick={handleCopyCardNumber}
            aria-label={isRtl ? 'نسخ رقم الكارت' : 'Copy Card Number'}
            className="w-8 h-8 rounded-lg bg-[#38003C] border border-[#F5B335]/70 flex items-center justify-center text-[#FFD966] cursor-pointer hover:brightness-110"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* PHONE 3 PRIMARY BUTTON: "عرض الباركود" */}
      <button
        type="button"
        onClick={() => setBarcodeModalOpen(true)}
        className="w-full min-h-[48px] rounded-full bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border-2 border-[#FFD966] text-white text-sm font-black flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-6px_rgba(255,59,207,0.62)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
      >
        <QrCode className="w-5 h-5 text-[#FFD966]" />
        <span>{isRtl ? 'عرض الباركود' : 'Show Barcode & QR'}</span>
      </button>

      {/* PHONE 3 PERKS LIST CARD: "مزايا الكارت" */}
      <section className="rounded-[22px] basit-royale-card p-4 space-y-3 shadow-xs">
        <h2 className="text-center text-sm font-black text-[#FFD966]">
          {isRtl ? 'مزايا الكارت' : 'Card Benefits'}
        </h2>

        <ul className="space-y-2.5 text-xs font-black text-white">
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#D000A8] border border-[#FFD966]/80 text-[#FFD966] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'خصومات حصرية تصل إلى 10%' : 'Exclusive discounts up to 10%'}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#D000A8] border border-[#FFD966]/80 text-[#FFD966] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'عروض خاصة على الترفيه والسفر' : 'Special leisure & travel offers'}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#D000A8] border border-[#FFD966]/80 text-[#FFD966] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'مفاجآت وهدايا مميزة' : 'Exclusive seasonal gifts & surprises'}</span>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => onNavigateTab('baset_food_benefits')}
          className="w-full min-h-[46px] rounded-full bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border-2 border-[#FFD966] text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(255,59,207,0.58)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Gift className="w-4.5 h-4.5 text-[#FFD966]" />
          <span>{isRtl ? 'تفاصيل المزايا' : 'Explore Benefit Details'}</span>
        </button>
      </section>

      {/* SYNCED BASIT DAILY REWARDS LINKED TO CARD */}
      <section className="rounded-[22px] basit-royale-card border border-[#FFD966]/70 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#38003C] border border-[#FFD966]/70 text-[#FFD966] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-black text-[#FFD966]">
                {isRtl ? 'رصيد عجلة الجوائز المرتبط بالكارت' : 'Linked Daily Rewards Balance'}
              </h3>
              <p className="text-[10px] font-bold text-white/80">
                {isRtl
                  ? 'نقاط باسط والكاش باك الترويجي تضاف تلقائياً لحسابك'
                  : 'BASIT points and promo cashback sync directly with your card'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/50 text-center">
            <div className="text-[10px] font-bold text-white/75">
              {isRtl ? 'نقاط المكافآت' : 'Reward Points'}
            </div>
            <div className="text-base font-black text-[#FFD966] tabular-nums">
              {rewardPoints} {isRtl ? 'نقطة' : 'pts'}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/50 text-center">
            <div className="text-[10px] font-bold text-white/75">
              {isRtl ? 'كاش باك ترويجي' : 'Promo Cashback'}
            </div>
            <div className="text-base font-black text-[#FFD966] tabular-nums">
              {rewardCashbackEgp} {isRtl ? 'ج.م' : 'EGP'}
            </div>
          </div>
        </div>

        {onOpenDailyRewards && (
          <button
            type="button"
            onClick={onOpenDailyRewards}
            className="w-full min-h-[44px] rounded-full bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            <span>{isRtl ? 'لف عجلة جوائز باسط اليومية' : 'Open BASIT Daily Rewards Wheel'}</span>
          </button>
        )}
      </section>

      {/* REAL OWNER-AUTHORIZED ACTIVATION FORM / ACTIVE CONTROLS */}
      {cardActivated && card ? (
        <section className="rounded-[24px] basit-royale-card text-white p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5 text-[#FFD966]" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">
                {isRtl ? 'كارت باسط مفعّل الآن' : 'BASIT Card Activated'}
              </h2>
              <p className="text-[11px] font-bold text-[#FFD966]">
                {card.holderName} · {card.entityName}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleDeactivate()}
            className="w-full min-h-[42px] rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[11px] font-bold text-[#FFD966] cursor-pointer"
          >
            {isRtl ? 'إلغاء ربط الكارت على هذا الجهاز' : 'Deactivate Card on This Session'}
          </button>
        </section>
      ) : (
        <section className="rounded-[24px] basit-royale-card text-white p-4 shadow-sm">
          <form onSubmit={handleActivateSubmit} className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-sm font-black text-[#FFD966]">
                {isRtl ? 'تفعيل كارت باسط بصلاحية المالك' : 'Owner-Authorized Card Activation'}
              </h2>
              <p className="text-[11px] text-white/85 leading-relaxed">
                {isOwnerAdmin
                  ? isRtl
                    ? 'أنت مسجّل بصلاحية المالك — يمكنك التفعيل مباشرة أو استخدام أي رمز صادر من لوحة المالك.'
                    : 'Signed in as Owner — direct activation enabled.'
                  : isRtl
                    ? 'أدخل رمز التفعيل المعتمد من المالك لربط رقم الكارت الحقيقي وتفعيل الخصم الفوري.'
                    : 'Enter your Owner-issued activation code to unlock live QR & instant discounts.'}
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="relative">
                <UserRound className="w-4 h-4 text-[#FFD966] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  minLength={3}
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder={isRtl ? 'الاسم الكامل لصاحب الكارت *' : 'Card Holder Full Name *'}
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFFFFF] focus:outline-none focus:border-[#FFD966]"
                />
              </div>

              <div className="relative">
                <Phone className="w-4 h-4 text-[#FFD966] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="tel"
                  required
                  minLength={8}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  dir="ltr"
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFFFFF] focus:outline-none focus:border-[#FFD966]"
                />
              </div>

              <div className="relative">
                <Building2 className="w-4 h-4 text-[#FFD966] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder={isRtl ? 'جهة العمل / الشركة المتعاقدة (أو عائلي)' : 'Employer / Contracted Entity'}
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFFFFF] focus:outline-none focus:border-[#FFD966]"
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
                className="min-h-[44px] w-full px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 font-mono font-bold text-[#FFFFFF] focus:outline-none focus:border-[#FFD966]"
              />

              <label className="flex items-start gap-2 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 accent-[#D000A8] w-4 h-4"
                />
                <span className="text-[11px] text-[#FFD966] leading-relaxed">
                  {isRtl
                    ? 'أقر بصحة البيانات ومطابقتها للشروط المعتمدة للاستفادة من مزايا كارت باسط.'
                    : 'I agree to the verified membership terms for BASIT card benefits.'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !acceptedTerms}
              className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-sm font-black shadow-md cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.99]"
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

      {/* Recorded Redemptions History */}
      {redemptions.length > 0 && (
        <section className="rounded-[24px] basit-royale-card p-4 text-white space-y-2.5 shadow-xs">
          <h3 className="text-xs font-black text-[#FFD966]">
            {isRtl ? 'سجل الاستفادة والخصومات المسجلة بالكارت' : 'Verified Card Redemptions'}
          </h3>
          <div className="space-y-2">
            {redemptions.slice(0, 6).map((r) => (
              <div
                key={r.redemptionId}
                className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/50 flex items-center justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="font-black text-[#FFFFFF] leading-snug">{r.offerTitle}</div>
                  <div className="text-[10px] text-[#FFD966]/90 leading-snug">
                    {r.partnerName} · {r.redemptionId}
                  </div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white font-black text-[10px]">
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
          className="fixed inset-0 z-[120] bg-[#250027]/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setBarcodeModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[28px] basit-royale-card border-2 border-[#FFD966] p-5 text-center space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#FFD966]">
                {isRtl ? 'باركود كارت المزايا الرقمي' : 'Digital Membership QR'}
              </h3>
              <button
                type="button"
                onClick={() => setBarcodeModalOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-8 h-8 rounded-full bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer"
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
                  <div className="font-mono text-base font-black text-white" dir="ltr">
                    {card.cardNumber}
                  </div>
                  <div className="text-xs font-bold text-[#FFD966]">
                    {`${card.holderName} · ${card.entityName} · خصم ${card.discountPct}% مفعل`}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCardNumber}
                  className="w-full min-h-[44px] rounded-full bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-[#FFD966]" />
                  <span>{isRtl ? 'نسخ رقم العضوية' : 'Copy Card Serial'}</span>
                </button>
              </>
            ) : (
              <>
                <div className="mx-auto w-44 h-44 rounded-2xl bg-[#38003C] border-2 border-dashed border-[#FFD966]/70 flex flex-col items-center justify-center gap-2.5 p-4">
                  <Lock className="w-10 h-10 text-[#FFD966]" />
                  <p className="text-xs font-black text-white leading-snug">
                    {isRtl ? 'الباركود غير متاح قبل التفعيل' : 'QR Locked Until Activation'}
                  </p>
                </div>

                <div className="text-xs font-bold text-[#FFD966] leading-relaxed">
                  {isRtl
                    ? 'لن يتم إصدار كود QR أو رقم عضوية فعال إلا بعد إتمام التفعيل برمز المالك المعتمد.'
                    : 'A valid scannable QR and card serial are generated only after Owner-authorized activation.'}
                </div>

                <button
                  type="button"
                  onClick={() => setBarcodeModalOpen(false)}
                  className="w-full min-h-[44px] rounded-full bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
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
