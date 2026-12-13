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
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import basitRoyalCardBgImg from '../assets/images/basit_royal_card_bg_1797107222589.jpg';

interface BasetCardShowcaseViewProps {
  lang: LanguageCode;
  cardActivated: boolean;
  cardLoading: boolean;
  card: BasetCardRecord | null;
  redemptions: BasetRedemptionRecord[];
  defaultName?: string;
  isOwnerAdmin?: boolean;
  defaultActivationCode?: string;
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

/** Real scannable QR image rendered from server-issued qrPayload or preview payload */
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
    const effectivePayload = payload || 'BASET:MEMBERSHIP:1234567890:10PCT';
    QRCode.toDataURL(effectivePayload, {
      width: 512,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#2D0720',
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

  if (!qrDataUrl) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-white p-1.5 flex items-center justify-center border border-[#E5B869]/60`}
      >
        <QrCode className="w-7 h-7 text-[#D41872]" />
      </div>
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt="BASIT Card QR"
      decoding="async"
      className={`${sizeClass} rounded-xl bg-white p-1 shadow-md shrink-0 object-contain border border-[#F3D29B]`}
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

  const displayedCardNumber =
    cardActivated && card ? card.cardNumber : '1234567890';
  const displayedQrPayload =
    cardActivated && card
      ? card.qrPayload
      : 'BASET:CARD:1234567890:ACTIVATION_REQUIRED';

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
    void navigator.clipboard?.writeText(displayedCardNumber);
    onToast(
      isRtl
        ? `تم نسخ رقم الكارت (${displayedCardNumber}).`
        : `Card number (${displayedCardNumber}) copied.`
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
        className="rounded-[24px] bg-[linear-gradient(135deg,#EB2885_0%,#D41872_48%,#8F0E54_100%)] border border-[#F3D29B] px-3.5 py-3 text-white shadow-[0_10px_28px_-6px_rgba(235,40,133,0.52)] flex items-center justify-between gap-2"
      >
        <button
          type="button"
          onClick={() => onNavigateTab('baset_family_entertainment')}
          aria-label={isRtl ? 'الرجوع' : 'Back'}
          className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
        >
          <BackIcon className="w-5 h-5 text-white" />
        </button>

        <h1 className="text-base font-black tracking-tight text-white">
          {isRtl ? 'كارت المزايا' : 'Membership Card'}
        </h1>

        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
            cardActivated
              ? 'bg-[#2ECC71] border-white text-white'
              : 'bg-[#4F0C36]/80 border-[#F3D29B] text-[#F3D29B]'
          }`}
        >
          {cardActivated ? (isRtl ? 'مفعّل' : 'Active') : isRtl ? 'جاهز للتفعيل' : 'Ready'}
        </span>
      </section>

      {/* PHONE 3 HERO CARD STAGE: Neon Magenta + Gold Mosque Card with QR */}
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
          className="relative rounded-[26px] overflow-hidden border-2 border-[#F3D29B] shadow-[0_18px_40px_-8px_rgba(235,40,133,0.55)] aspect-[16/10] transition-transform duration-200 ease-out"
        >
          <img
            src={basitRoyalCardBgImg}
            alt="كارت المزايا BASIT"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
            {/* Top Row: Brand Lockup */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-14 h-14 rounded-full bg-white border-2 border-[#F3D29B] shadow-lg overflow-hidden p-0.5 shrink-0">
                  <img
                    src={BASIT_OFFICIAL_LOGO_PNG}
                    alt="BASIT"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="leading-tight">
                  <div className="text-lg font-black text-white drop-shadow">بـاسـط</div>
                  <div className="font-latin text-xs font-extrabold tracking-widest text-[#F3D29B]">
                    BASIT
                  </div>
                </div>
              </div>

              <div className="text-end leading-tight">
                <div className="text-lg font-black text-[#FFE875] drop-shadow">
                  {isRtl ? 'كارت المزايا' : 'BASIT Perks'}
                </div>
                <div className="font-latin text-[11px] font-bold text-white/95">
                  Membership Card
                </div>
              </div>
            </div>

            {/* Bottom Row: Member Name + Real Scannable QR */}
            <div className="flex items-end justify-between gap-3">
              <div className="space-y-0.5 bg-[#4F0C36]/65 backdrop-blur-xs border border-[#F3D29B]/55 rounded-xl px-3 py-1.5">
                <div className="text-[10px] font-bold text-[#F3D29B]">
                  {cardActivated && card
                    ? card.holderName
                    : isRtl
                      ? 'عضوية باسط المعتمدة'
                      : 'Verified BASIT Member'}
                </div>
                <div className="font-mono text-xs font-black tracking-wider text-white" dir="ltr">
                  {displayedCardNumber}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBarcodeModalOpen(true)}
                aria-label={isRtl ? 'تكبير الباركود' : 'Enlarge QR'}
                className="cursor-pointer active:scale-95 transition-transform"
              >
                <VerifiedCardQrImg payload={displayedQrPayload} sizeClass="w-16 h-16" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PHONE 3 CARD NUMBER PANEL: "رقم الكارت" + Copy Button */}
      <section className="rounded-[22px] bg-white/95 dark:bg-[#33092A] border border-[#E5B869]/75 px-4 py-3 text-center space-y-1.5 shadow-xs">
        <div className="text-xs font-black text-[#74365C] dark:text-[#F3D29B]">
          {isRtl ? 'رقم الكارت' : 'Card Number'}
        </div>
        <div className="flex items-center justify-center gap-2.5">
          <span
            className="font-mono text-xl font-black tracking-wider text-[#2D0720] dark:text-white"
            dir="ltr"
          >
            {displayedCardNumber}
          </span>
          <button
            type="button"
            onClick={handleCopyCardNumber}
            aria-label={isRtl ? 'نسخ رقم الكارت' : 'Copy Card Number'}
            className="w-8 h-8 rounded-lg bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/60 flex items-center justify-center text-[#D41872] dark:text-[#F3D29B] cursor-pointer hover:brightness-105"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* PHONE 3 PRIMARY BUTTON: "عرض الباركود" */}
      <button
        type="button"
        onClick={() => setBarcodeModalOpen(true)}
        className="w-full min-h-[48px] rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border-2 border-[#F3D29B] text-white text-sm font-black flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-6px_rgba(235,40,133,0.62)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
      >
        <QrCode className="w-5 h-5 text-[#F3D29B]" />
        <span>{isRtl ? 'عرض الباركود' : 'Show Barcode & QR'}</span>
      </button>

      {/* PHONE 3 PERKS LIST CARD: "مزايا الكارت" */}
      <section className="rounded-[22px] bg-white/95 dark:bg-[#33092A] border border-[#E5B869]/75 p-4 space-y-3 shadow-xs">
        <h2 className="text-center text-sm font-black text-[#4F0C36] dark:text-[#F3D29B]">
          {isRtl ? 'مزايا الكارت' : 'Card Benefits'}
        </h2>

        <ul className="space-y-2.5 text-xs font-black text-[#2D0720] dark:text-white">
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#52B714] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'خصومات حصرية تصل إلى 10%' : 'Exclusive discounts up to 10%'}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#52B714] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'عروض خاصة على الترفيه والسفر' : 'Special leisure & travel offers'}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#52B714] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span>{isRtl ? 'مفاجآت وهدايا مميزة' : 'Exclusive seasonal gifts & surprises'}</span>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => onNavigateTab('baset_food_benefits')}
          className="w-full min-h-[46px] rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border-2 border-[#F3D29B] text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(235,40,133,0.58)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Gift className="w-4.5 h-4.5 text-[#F3D29B]" />
          <span>{isRtl ? 'تفاصيل المزايا' : 'Explore Benefit Details'}</span>
        </button>
      </section>

      {/* REAL OWNER-AUTHORIZED ACTIVATION FORM / ACTIVE CONTROLS */}
      {cardActivated && card ? (
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#33092A] text-[#2D0720] dark:text-[#FDF6F8] border border-[#E5B869]/70 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] border border-[#E5B869] text-white flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5 text-[#F3D29B]" />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#2D0720] dark:text-[#FDF6F8]">
                {isRtl ? 'كارت باسط مفعّل الآن' : 'BASIT Card Activated'}
              </h2>
              <p className="text-[11px] font-bold text-[#D41872] dark:text-[#F3D29B]">
                {card.holderName} · {card.entityName}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleDeactivate()}
            className="w-full min-h-[42px] rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/45 text-[11px] font-bold text-[#74365C] dark:text-[#F3D29B] cursor-pointer"
          >
            {isRtl ? 'إلغاء ربط الكارت على هذا الجهاز' : 'Deactivate Card on This Session'}
          </button>
        </section>
      ) : (
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#33092A] text-[#2D0720] dark:text-[#FDF6F8] border border-[#E5B869]/70 p-4 shadow-sm">
          <form onSubmit={handleActivateSubmit} className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-sm font-black text-[#D41872] dark:text-[#F3D29B]">
                {isRtl ? 'تفعيل كارت باسط بصلاحية المالك' : 'Owner-Authorized Card Activation'}
              </h2>
              <p className="text-[11px] text-[#74365C] dark:text-[#F3D29B]/85 leading-relaxed">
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
                <UserRound className="w-4 h-4 text-[#D41872] dark:text-[#E5B869] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  minLength={3}
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder={isRtl ? 'الاسم الكامل لصاحب الكارت *' : 'Card Holder Full Name *'}
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 text-[#2D0720] dark:text-[#FFFFFF] focus:outline-none focus:border-[#D41872]"
                />
              </div>

              <div className="relative">
                <Phone className="w-4 h-4 text-[#D41872] dark:text-[#E5B869] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="tel"
                  required
                  minLength={8}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  dir="ltr"
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 text-[#2D0720] dark:text-[#FFFFFF] focus:outline-none focus:border-[#D41872]"
                />
              </div>

              <div className="relative">
                <Building2 className="w-4 h-4 text-[#D41872] dark:text-[#E5B869] absolute top-3.5 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder={isRtl ? 'جهة العمل / الشركة المتعاقدة (أو عائلي)' : 'Employer / Contracted Entity'}
                  className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 text-[#2D0720] dark:text-[#FFFFFF] focus:outline-none focus:border-[#D41872]"
                />
              </div>

              <input
                type="text"
                required={!isOwnerAdmin}
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                placeholder={
                  isOwnerAdmin
                    ? 'اختياري للمالك أو رمز BST-XXXX-XXXX'
                    : 'رمز التفعيل المعتمد: BST-XXXX-XXXX'
                }
                dir="ltr"
                className="min-h-[44px] w-full px-3 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 font-mono font-bold text-[#2D0720] dark:text-[#FFFFFF] focus:outline-none focus:border-[#D41872]"
              />

              <label className="flex items-start gap-2 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 accent-[#D41872] w-4 h-4"
                />
                <span className="text-[11px] text-[#74365C] dark:text-[#F3D29B] leading-relaxed">
                  {isRtl
                    ? 'أقر بصحة البيانات ومطابقتها للشروط المعتمدة للاستفادة من مزايا كارت باسط.'
                    : 'I agree to the verified membership terms for BASIT card benefits.'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !acceptedTerms}
              className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-sm font-black shadow-md cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.99]"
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
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#33092A] border border-[#E5B869]/60 p-4 text-[#2D0720] dark:text-[#FDF6F8] space-y-2.5 shadow-xs">
          <h3 className="text-xs font-black text-[#D41872] dark:text-[#F3D29B]">
            {isRtl ? 'سجل الاستفادة والخصومات المسجلة بالكارت' : 'Verified Card Redemptions'}
          </h3>
          <div className="space-y-2">
            {redemptions.slice(0, 6).map((r) => (
              <div
                key={r.redemptionId}
                className="p-2.5 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/45 flex items-center justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="font-black text-[#2D0720] dark:text-[#FFFFFF] leading-snug">{r.offerTitle}</div>
                  <div className="text-[10px] text-[#74365C] dark:text-[#F3D29B]/85 leading-snug">
                    {r.partnerName} · {r.redemptionId}
                  </div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#2ECC71] text-white font-black text-[10px]">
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
          className="fixed inset-0 z-50 bg-[#1D0518]/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setBarcodeModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-[28px] bg-white dark:bg-[#33092A] border-2 border-[#F3D29B] p-5 text-center space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#D41872] dark:text-[#F3D29B]">
                {isRtl ? 'باركود كارت المزايا الرقمي' : 'Digital Membership QR'}
              </h3>
              <button
                type="button"
                onClick={() => setBarcodeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FDF4F9] dark:bg-[#4F0C36] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center">
              <VerifiedCardQrImg payload={displayedQrPayload} sizeClass="w-52 h-52" />
            </div>

            <div className="space-y-1">
              <div className="font-mono text-base font-black text-[#2D0720] dark:text-white" dir="ltr">
                {displayedCardNumber}
              </div>
              <div className="text-xs font-bold text-[#74365C] dark:text-[#F3D29B]">
                {cardActivated && card
                  ? `${card.holderName} · خصم ${card.discountPct}% مفعل`
                  : isRtl
                    ? 'فعّل الكارت برمز المالك لتوثيق الكود عند الشركاء'
                    : 'Activate card with Owner code for live partner scanning'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCardNumber}
              className="w-full min-h-[44px] rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#F3D29B]" />
              <span>{isRtl ? 'نسخ رقم العضوية' : 'Copy Card Serial'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
