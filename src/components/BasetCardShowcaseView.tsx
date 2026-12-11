import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  Copy,
  QrCode,
  UtensilsCrossed,
  Gift,
  Building2,
  Phone,
  UserRound,
  BadgeCheck,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import { BASIT_OFFICIAL_CARD_ASSET } from '../data/basetBenefitsData';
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
  onCardStateUpdated: (next: {
    activated: boolean;
    card: BasetCardRecord | null;
    redemptions: BasetRedemptionRecord[];
  }) => void;
  onToast: (msg: string) => void;
}

/** Real scannable QR image rendered strictly from server-issued qrPayload when activated */
function VerifiedCardQrImg({ payload }: { payload: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!payload) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(payload, {
      width: 512,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#1F1F24',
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
      <div className="w-24 h-24 rounded-xl bg-white p-2 flex items-center justify-center border border-[#ECECF2]">
        <QrCode className="w-8 h-8 text-[#FF4D8D]" />
      </div>
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt="BASIT Card Activation QR"
      decoding="async"
      className="w-24 h-24 rounded-xl bg-white p-1.5 shadow-inner shrink-0 object-contain border border-[#ECECF2]"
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
  onCardStateUpdated,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [holderName, setHolderName] = useState(defaultName);
  const [phone, setPhone] = useState('');
  const [entityName, setEntityName] = useState('');
  const [employeeCode, setEmployeeCode] = useState(defaultActivationCode);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Math.round(-py * 12),
      ry: Math.round(px * 14),
    });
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
      onToast(isRtl ? 'تم إيقاف تفعيل الكارت في هذه الجلسة.' : 'Card deactivated for this session.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-3">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_card"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
      />

      {/* Interactive 3D BASIT Benefits Card Stage — Royal Islamic Pearl & Gold */}
      <section className="relative overflow-hidden rounded-[26px] basit-royale-card basit-signature-gold-edge text-[#1F1F24] dark:text-[#FFFFFF] p-4 space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -end-14 w-52 h-52 rounded-full bg-[#FF4D8D]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -start-12 w-52 h-52 rounded-full bg-[#65C41C]/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white text-[11px] font-black shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>{isRtl ? 'خصم 10%' : '10% OFF'}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black backdrop-blur-sm ${
              cardActivated
                ? 'bg-white/85 dark:bg-[#2A1B28]/85 text-[#E63975] dark:text-[#FF4D8D] border border-[#FF4D8D]/25'
                : 'bg-[#1F1F24]/80 text-white border border-white/25'
            }`}
          >
            {cardActivated ? <ShieldCheck className="w-3.5 h-3.5 text-[#E63975] dark:text-[#FF4D8D]" /> : <Lock className="w-3.5 h-3.5 text-white" />}
            <span>
              {cardActivated
                ? isRtl ? 'حالة الكارت: مفعّل ونشط' : 'Status: Active'
                : isRtl ? 'حالة الكارت: غير مفعّل' : 'Status: Inactive'}
            </span>
          </span>
        </div>

        {/* Official Approved Two-Sided BASIT Card Display (Front & Back) */}
        <div
          onPointerMove={handleCardPointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="relative z-10 rounded-3xl bg-white/40 dark:bg-white/5 backdrop-blur-md border border-white/75 dark:border-white/15 p-3 flex flex-col items-center justify-center overflow-hidden space-y-3 shadow-inner"
          style={{ perspective: '900px' }}
        >
          <div
            className="relative w-full flex justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt="كارت BASIT باسط الرسمي المعتمد — الوجه الأمامي والخلفي"
              loading="eager"
              decoding="async"
              className="w-full max-w-[400px] h-auto rounded-2xl object-contain shadow-2xl"
            />
          </div>

          <div className="w-full grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl bg-white/70 dark:bg-[#1F1F24]/65 backdrop-blur-sm border border-white/85 dark:border-white/15 px-3 py-2">
              <div className="font-black text-[#E63975] dark:text-[#FF4D8D]">
                {isRtl ? 'الوجه الأمامي' : 'Front'}
              </div>
              <div className="text-[#4B4B55] dark:text-white/85 text-[10.5px] font-medium">
                {isRtl ? 'هدايا · كاش باك · QR التفعيل' : 'Gifts · Cashback · Scan QR'}
              </div>
            </div>
            <div className="rounded-xl bg-white/70 dark:bg-[#1F1F24]/65 backdrop-blur-sm border border-white/85 dark:border-white/15 px-3 py-2">
              <div className="font-black text-[#E63975] dark:text-[#FF4D8D]">
                {isRtl ? 'الوجه الخلفي' : 'Back'}
              </div>
              <div className="text-[#4B4B55] dark:text-white/85 text-[10.5px] font-medium">
                {isRtl ? 'رقم العضوية السري · الشروط والأحكام' : 'Member PIN · Terms & Conditions'}
              </div>
            </div>
          </div>

          {/* Linked Live Membership Summary Bar */}
          <div className="w-full rounded-xl bg-white/75 dark:bg-[#1F1F24]/70 backdrop-blur-sm border border-white/85 dark:border-white/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-[#1F1F24] dark:text-white font-semibold">
                <strong className="text-[#6E6E77] dark:text-white/80">{isRtl ? 'العضو:' : 'Member:'}</strong>{' '}
                {cardActivated && card ? card.holderName : isRtl ? 'غير مرتبط بعد' : 'Not linked yet'}
              </span>
              <span className="text-[#1F1F24] dark:text-white font-semibold">
                <strong className="text-[#6E6E77] dark:text-white/80">{isRtl ? 'رقم العضوية:' : 'ID:'}</strong>{' '}
                <span className="font-mono text-[#E63975] dark:text-[#FF4D8D]" dir="ltr">
                  {cardActivated && card ? card.cardNumber : '---'}
                </span>
              </span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                cardActivated && card?.status === 'active'
                  ? 'bg-[#E63975] text-white'
                  : 'bg-[#1F1F24]/10 dark:bg-white/15 text-[#1F1F24] dark:text-white'
              }`}
            >
              {cardActivated && card?.status === 'active'
                ? isRtl ? 'مفعّل' : 'Active'
                : isRtl ? 'موقوف / بانتظار التفعيل' : 'Locked / Inactive'}
            </span>
          </div>
        </div>
      </section>

      {/* Real Server-Backed Activation OR Active Credential Panel */}
      {cardActivated && card ? (
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-black text-[#1F1F24] dark:text-[#F9F9FB]">
                  {isRtl ? 'كارت باسط مفعّل الآن' : 'BASIT Card Activated'}
                </h2>
                <p className="text-[11px] font-bold text-[#FF4D8D]">
                  {isRtl ? 'مزايا الكارت متاحة فوراً على جميع العروض' : 'Instant member savings unlocked'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="text-[10px] font-bold text-[#6E6E77] dark:text-[#F9F9FB]/80">
                {isRtl ? 'رقم الكارت التسلسلي المعتمد' : 'Verified Card Serial'}
              </div>
              <div className="font-mono text-sm font-black text-[#FF4D8D] tracking-wider" dir="ltr">
                {card.cardNumber}
              </div>
              <div className="text-xs font-extrabold text-[#1F1F24] dark:text-[#FFFFFF] leading-snug">
                {card.holderName}
              </div>
              <div className="text-[11px] font-semibold text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-snug">
                {card.entityName}
                {card.employeeCode ? ` · #${card.employeeCode}` : ''}
              </div>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(card.cardNumber);
                  onToast(isRtl ? 'تم نسخ رقم الكارت.' : 'Card serial copied.');
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] hover:bg-[#F9F9FB] border border-[#ECECF2] text-[11px] font-black text-[#FF4D8D] inline-flex items-center gap-1.5 cursor-pointer mt-1"
              >
                <Copy className="w-4 h-4 text-[#FF4D8D]" />
                <span>{isRtl ? 'نسخ رقم الكارت' : 'Copy Serial'}</span>
              </button>
            </div>

            <div className="flex flex-col items-center gap-1">
              <VerifiedCardQrImg payload={card.qrPayload} />
              <span className="text-[9px] font-black text-[#6E6E77] flex items-center gap-1 text-center">
                <QrCode className="w-3 h-3 shrink-0 text-[#FF4D8D]" />
                <span>{isRtl ? 'رمز الجلسة المسجلة' : 'Session Issued QR'}</span>
              </span>
            </div>
          </div>

          <p className="text-[11px] font-semibold text-[#6E6E77] dark:text-[#F9F9FB]/85 bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] rounded-xl px-3 py-2">
            {isRtl
              ? 'التحقق الفعلي: رمز QR المعروض معتمد ومرتبط بصلاحية العضوية الصادرة من المالك لدى جميع الشركاء.'
              : 'Verified QR: linked directly to Owner-authorized membership across all partners.'}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('baset_food_benefits')}
              className="min-h-[48px] px-3 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <UtensilsCrossed className="w-4 h-4 text-white shrink-0" />
              <span>{isRtl ? 'العروض والهدايا' : 'Offers & Gifts'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('baset_family_entertainment')}
              className="min-h-[48px] px-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-[#1F1F24] dark:text-[#F9F9FB] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Gift className="w-4 h-4 text-[#FF4D8D] shrink-0" />
              <span>{isRtl ? 'الحفلات والرحلات' : 'Parties & Trips'}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleDeactivate()}
            className="w-full min-h-[44px] rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] hover:bg-rose-50 hover:border-rose-200 text-[11px] font-bold text-[#6E6E77] dark:text-[#F9F9FB] cursor-pointer"
          >
            {isRtl ? 'إلغاء ربط وتفعيل الكارت على هذا الجهاز' : 'Deactivate Card on This Session'}
          </button>
        </section>
      ) : (
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] p-4 shadow-sm">
          <form onSubmit={handleActivateSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <h2 className="text-base font-black text-[#FF4D8D]">
                {isRtl ? 'تفعيل كارت باسط بصلاحية المالك' : 'Owner-Authorized Card Activation'}
              </h2>
              <p className="text-xs text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-relaxed">
                {isOwnerAdmin
                  ? isRtl
                    ? 'أنت مسجّل بصلاحية المالك — يمكنك التفعيل مباشرة أو استخدام أي رمز تفعيل موحّد صادر من لوحة المالك.'
                    : 'Signed in as Owner — direct activation and code issuance enabled.'
                  : isRtl
                    ? 'تفعيل الكارت يتم حصراً عبر رمز التفعيل الموحّد الصادر من المالك (وهو نفس الرمز المستخدم لتسجيل الدخول).'
                    : 'Card activation strictly requires an Owner-issued activation code (same code used for login).'}
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block font-bold text-[#1F1F24] dark:text-[#F9F9FB] mb-1">
                  {isRtl ? 'الاسم الكامل لصاحب الكارت *' : 'Card Holder Full Name *'}
                </label>
                <div className="relative">
                  <UserRound className="w-4 h-4 text-[#FF4D8D] absolute top-3.5 start-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder={isRtl ? 'الاسم ثلاثي كما بالبطاقة' : 'Full Name'}
                    className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-[#1F1F24] dark:text-[#FFFFFF] focus:outline-none focus:border-[#FF4D8D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1F1F24] dark:text-[#F9F9FB] mb-1">
                  {isRtl ? 'رقم الموبايل *' : 'Mobile Number *'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#FF4D8D] absolute top-3.5 start-3 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    minLength={8}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    dir="ltr"
                    className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-[#1F1F24] dark:text-[#FFFFFF] focus:outline-none focus:border-[#FF4D8D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1F1F24] dark:text-[#F9F9FB] mb-1">
                  {isRtl ? 'جهة العمل / الشركة المتعاقدة (أو عضوية عائلية)' : 'Employer / Contracted Entity (or Family)'}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#FF4D8D] absolute top-3.5 start-3 pointer-events-none" />
                  <input
                    type="text"
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                    placeholder={isRtl ? 'مثال: السويدي إليكتريك / XD EGEMAC / Ha-Be / عائلي' : 'e.g. El Sewedy / Ha-Be / Family Member'}
                    className="min-h-[44px] w-full ps-9 pe-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-[#1F1F24] dark:text-[#FFFFFF] focus:outline-none focus:border-[#FF4D8D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1F1F24] dark:text-[#F9F9FB] mb-1">
                  {isOwnerAdmin
                    ? isRtl
                      ? 'رمز التفعيل المعتمد (اختياري للمالك)'
                      : 'Activation Code (Optional for Owner)'
                    : isRtl
                      ? 'رمز التفعيل المعتمد (من المالك) *'
                      : 'Owner-Issued Activation Code *'}
                </label>
                <input
                  type="text"
                  required={!isOwnerAdmin}
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder={
                    isOwnerAdmin
                      ? 'اختياري للمالك أو أدخل رمزاً مثل BST-XXXX-XXXX'
                      : 'مثال: BST-XXXX-XXXX'
                  }
                  dir="ltr"
                  className="min-h-[44px] w-full px-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] font-mono font-bold text-[#1F1F24] dark:text-[#FFFFFF] focus:outline-none focus:border-[#FF4D8D]"
                />
              </div>

              <label className="flex items-start gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 accent-[#FF4D8D] w-4 h-4"
                />
                <span className="text-[11px] text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-relaxed">
                  {isRtl
                    ? 'أقر بصحة البيانات ومطابقتها للشروط المعتمدة للاستفادة من مزايا كارت باسط.'
                    : 'I agree to the verified membership terms for BASIT card benefits.'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !acceptedTerms}
              className="min-h-[48px] w-full rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white text-sm font-black shadow-md cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.99]"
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
        <section className="rounded-[24px] bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] p-4 text-[#1F1F24] dark:text-[#F9F9FB] space-y-2.5 shadow-xs">
          <h3 className="text-xs font-black text-[#FF4D8D]">
            {isRtl ? 'سجل الاستفادة والخصومات المسجلة بالكارت' : 'Verified Card Redemptions'}
          </h3>
          <div className="space-y-2">
            {redemptions.slice(0, 6).map((r) => (
              <div
                key={r.redemptionId}
                className="p-2.5 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] flex items-center justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="font-black text-[#1F1F24] dark:text-[#FFFFFF] leading-snug">{r.offerTitle}</div>
                  <div className="text-[10px] text-[#6E6E77] dark:text-[#F9F9FB]/80 leading-snug">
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

    </div>
  );
};
