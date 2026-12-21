import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';
import {
  EXCLUSIVE_PROMO_AD_IMAGE,
  EXCLUSIVE_PROMO_BENEFICIARY_AR,
  EXCLUSIVE_PROMO_BENEFICIARY_EN,
  EXCLUSIVE_PROMO_COMPANY_AR,
  EXCLUSIVE_PROMO_DISCOUNT_PCT,
  EXCLUSIVE_PROMO_PRODUCTS,
  computeDiscountedPrice,
  type PromoEligibilityResult,
} from '../../data/exclusivePromoData';
import {
  readStoredExclusivePromoOrders,
  submitExclusivePromoOrder,
  verifyPromoEmployeeCode,
  type ExclusivePromoOrderConfirmation,
} from '../../services/exclusivePromoService';

interface ExclusivePromoDetailsViewProps {
  lang: LanguageCode;
  eligibility: PromoEligibilityResult;
  defaultEmail?: string;
  onVerifiedInlineCode: (verified: { code: string; label: string }) => void;
  onOpenAuthGate: () => void;
  onBack: () => void;
  onShowToast: (msg: string) => void;
}

export const ExclusivePromoDetailsView: React.FC<ExclusivePromoDetailsViewProps> = ({
  lang,
  eligibility,
  defaultEmail = '',
  onVerifiedInlineCode,
  onOpenAuthGate,
  onBack,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const currency = isRtl ? 'ج.م' : 'EGP';

  const [quantities, setQuantities] = useState<Record<string, number>>({
    wadi_dates_700g: 1,
    royal_nut_honey_450g: 0,
    iranian_saffron_100: 0,
  });

  // Inline Employee/Contractor Verification State
  const [codeInput, setCodeInput] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  // Order Checkout Form State (Only visible when eligibility.isEligible === true)
  const [customerName, setCustomerName] = useState(eligibility.holderName || '');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] =
    useState<ExclusivePromoOrderConfirmation | null>(null);
  const [pastOrders, setPastOrders] = useState<ExclusivePromoOrderConfirmation[]>(
    () => readStoredExclusivePromoOrders()
  );

  useEffect(() => {
    if (eligibility.holderName && !customerName.trim()) {
      setCustomerName(eligibility.holderName);
    }
  }, [eligibility.holderName, customerName]);

  const totals = useMemo(() => {
    let totalQty = 0;
    let subtotalOriginal = 0;
    let netTotal = 0;
    for (const p of EXCLUSIVE_PROMO_PRODUCTS) {
      const q = Math.max(0, quantities[p.id] || 0);
      if (q > 0) {
        const netUnit = computeDiscountedPrice(p.originalPriceEgp, EXCLUSIVE_PROMO_DISCOUNT_PCT);
        totalQty += q;
        subtotalOriginal += p.originalPriceEgp * q;
        netTotal += netUnit * q;
      }
    }
    return {
      totalQty,
      subtotalOriginal,
      discountSaved: subtotalOriginal - netTotal,
      netTotal,
    };
  }, [quantities]);

  const handleAdjustQty = (productId: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, Math.min(99, (prev[productId] || 0) + delta)),
    }));
  };

  const handleVerifyInlineCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    setVerifyingCode(true);
    try {
      const result = await verifyPromoEmployeeCode(codeInput);
      if (!result.ok || !result.code) {
        setCodeError(
          result.messageAr ||
            (isRtl
              ? 'تعذر التحقق من رمز العامل/المتعاقد.'
              : 'Could not verify employee/contractor code.')
        );
        return;
      }
      onVerifiedInlineCode({
        code: result.code,
        label: result.label || EXCLUSIVE_PROMO_COMPANY_AR,
      });
      onShowToast(
        result.messageAr ||
          (isRtl ? 'تم التحقق من الأهلية بنجاح!' : 'Eligibility verified!')
      );
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleCompleteBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligibility.isEligible) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const confirmation = await submitExclusivePromoOrder({
        customerName,
        phone,
        email: defaultEmail,
        entityName: eligibility.entityName || EXCLUSIVE_PROMO_COMPANY_AR,
        employeeCode: eligibility.employeeCode || 'ELIGIBLE-STAFF',
        deliveryAddress,
        notes,
        quantities,
      });
      setConfirmedOrder(confirmation);
      setPastOrders(readStoredExclusivePromoOrders());
      onShowToast(
        isRtl
          ? `تم تأكيد حجز العرض بنجاح برقم ${confirmation.orderId}`
          : `Offer booking confirmed (#${confirmation.orderId})`
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'تعذر إتمام الطلب. تحقق من البيانات وحاول مجدداً.'
            : 'Failed to submit order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[65] flex justify-center bg-black/45 backdrop-blur-md overflow-y-auto"
    >
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#FFFFFF] text-[#111111] shadow-2xl sm:border-x sm:border-[#D000A8]/25 flex flex-col">
        {/* Sticky Compact Mobile Top Bar (56px) */}
        <header
          className="sticky top-0 z-30 h-[56px] px-3 bg-white border-b border-[#D000A8]/20 text-[#111111] flex items-center justify-between gap-2 shadow-xs"
        >
          <button
            type="button"
            onClick={onBack}
            aria-label={isRtl ? 'العودة' : 'Back'}
            className="w-11 h-11 rounded-full bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/25 hover:border-[#68005F] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <BackIcon className="w-5 h-5 text-[#68005F]" />
          </button>

          <h1 className="text-[13px] font-black tracking-tight text-[#68005F] text-center leading-tight">
            {isRtl ? 'العرض الحصري للعاملين والمتعاقدين' : 'Exclusive Staff & Contractors Offer'}
          </h1>

          <div data-no-islamic className="w-10 h-10 rounded-full border border-[#D000A8]/30 bg-white overflow-hidden p-0.5 shrink-0 shadow-xs">
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
        </header>

        <div className="flex-1 px-3.5 py-4 pb-10 space-y-4">
          {/* Hero Card: BASIT Logo (#1) + Giant 10% Discount (#2) */}
          <section
            className="rounded-[26px] p-4 bg-white border border-[#D000A8]/22 text-[#111111] shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-14 h-14 rounded-full p-0.5 border-2 border-[#D000A8]/30 bg-white shadow-sm shrink-0">
                  <div data-no-islamic className="w-full h-full rounded-full bg-white overflow-hidden">
                    <img
                      src={BASIT_OFFICIAL_LOGO_PNG}
                      alt="BASIT | باسط"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div>
                  <div className="text-base font-black leading-tight text-[#68005F]">
                    باسط <span className="text-[#9B0087]">| BASIT</span>
                  </div>
                  <div className="text-[11px] font-bold text-[#111111]">
                    {isRtl ? 'شريكك في التميز' : 'Your Partner in Excellence'}
                  </div>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[11px] font-black text-[#68005F]">
                {isRtl ? 'عرض حصري' : 'Exclusive'}
              </span>
            </div>

            {/* #2 Largest Visual Element After BASIT Logo: Giant 10% Discount Centerpiece */}
            <div className="rounded-[20px] px-4 py-3 bg-[#FFFFFF] border border-[#D000A8]/25 text-center shadow-xs">
              <div className="flex items-center justify-center gap-3 leading-none">
                <span className="text-[46px] font-black text-[#68005F] tabular-nums">
                  {EXCLUSIVE_PROMO_DISCOUNT_PCT}%
                </span>
                <div className="text-start">
                  <div className="text-[22px] font-black text-[#68005F]">
                    {isRtl ? 'خصم فوري' : 'Instant OFF'}
                  </div>
                  <div className="text-[11px] font-bold text-[#111111]">
                    {isRtl
                      ? 'متاح على أي كمية · بدون حد أدنى للطلب'
                      : 'Valid on any quantity · No minimum order'}
                  </div>
                </div>
              </div>
            </div>

            {/* Untouched Official Promotional Image */}
            <div data-no-islamic className="rounded-[18px] overflow-hidden border border-[#D000A8]/20 bg-white shadow-sm">
              <img
                src={EXCLUSIVE_PROMO_AD_IMAGE}
                alt={
                  isRtl
                    ? 'إعلان العرض الحصري — تمر الوادي 700 جرام، عسل طبيعي بالمكسرات 450 جرام، زعفران إيراني 100%'
                    : 'Exclusive Promotional Visual'
                }
                referrerPolicy="no-referrer"
                className="w-full h-auto block object-cover"
              />
            </div>

            {/* Beneficiary Notice */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 px-3 py-2.5 flex items-start gap-2.5">
              <Building2 className="w-4.5 h-4.5 text-[#68005F] shrink-0 mt-0.5" />
              <p className="text-xs font-bold leading-relaxed text-[#111111]">
                {isRtl ? EXCLUSIVE_PROMO_BENEFICIARY_AR : EXCLUSIVE_PROMO_BENEFICIARY_EN}
              </p>
            </div>
          </section>

          {/* STEP 1: ELIGIBILITY VERIFICATION GATE (Mandatory before showing booking controls) */}
          <section className="rounded-[24px] p-4 bg-white border border-[#D000A8]/22 shadow-sm space-y-3">
            <div className="flex items-start gap-2.5">
              <span className="basit-icon-frame-3d w-10 h-10 rounded-xl text-[#68005F] flex items-center justify-center shrink-0">
                {eligibility.isEligible ? (
                  <ShieldCheck className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <h2 className="text-sm font-black text-[#68005F] leading-snug">
                  {isRtl ? eligibility.badgeLabelAr : eligibility.badgeLabelEn}
                </h2>
                <p className="text-xs font-semibold text-[#111111] leading-relaxed">
                  {isRtl ? eligibility.detailAr : eligibility.detailEn}
                </p>
              </div>
            </div>

            {!eligibility.isEligible && (
              <div className="pt-2 border-t border-[#D000A8]/15 space-y-3">
                <div className="text-xs font-black text-[#68005F]">
                  {isRtl
                    ? 'للتحقق من الأهلية وإتاحة الحجز:'
                    : 'Verify Eligibility to Unlock Booking:'}
                </div>

                {/* Inline Employee/Contractor Activation Code Check */}
                <form onSubmit={handleVerifyInlineCode} className="space-y-2">
                  <label className="block text-[11px] font-bold text-[#111111]">
                    {isRtl
                      ? 'أدخل رمز العامل أو المتعاقد المعتمد:'
                      : 'Enter Authorized Employee / Contractor Code:'}
                  </label>
                  <div className="flex items-stretch gap-2">
                    <div className="relative flex-1">
                      <KeyRound className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                      <input
                        type="text"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        dir="ltr"
                        placeholder="BST-XXXX-XXXX"
                        className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-black text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={verifyingCode}
                      className="min-h-[44px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {verifyingCode
                        ? isRtl
                          ? 'جاري التحقق...'
                          : 'Checking...'
                        : isRtl
                          ? 'تحقق الآن'
                          : 'Verify'}
                    </button>
                  </div>
                  {codeError && (
                    <p className="text-[11px] font-bold text-rose-700">
                      {codeError}
                    </p>
                  )}
                </form>

                {!eligibility.isSignedIn && (
                  <button
                    type="button"
                    onClick={onOpenAuthGate}
                    className="w-full min-h-[46px] rounded-xl bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-[#68005F] text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <UserRound className="w-4 h-4" />
                    <span>
                      {isRtl
                        ? 'تسجيل الدخول بحساب موظف / متعاقد'
                        : 'Sign In as Employee / Contractor'}
                    </span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* CONFIRMATION SCREEN AFTER SUCCESSFUL ORDER */}
          {confirmedOrder ? (
            <section className="rounded-[26px] p-5 bg-white border border-[#D000A8]/25 shadow-md space-y-4">
              <div className="flex items-center gap-3">
                <div className="basit-icon-frame-3d w-12 h-12 rounded-2xl text-[#68005F] flex items-center justify-center shrink-0">
                  <PackageCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-black text-[#68005F]">
                    {isRtl ? 'تم تأكيد حجز عرضك بنجاح!' : 'Your Offer Booking is Confirmed!'}
                  </h2>
                  <p className="text-xs font-bold text-[#111111]" dir="ltr">
                    Ref: {confirmedOrder.orderId}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl p-3.5 bg-[#FFFFFF] border border-[#D000A8]/20 space-y-2 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-[#4A4A4A]">
                    {isRtl ? 'صاحب الطلب:' : 'Customer:'}
                  </span>
                  <span className="font-black text-[#111111]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-[#4A4A4A]">
                    {isRtl ? 'الجهة:' : 'Entity:'}
                  </span>
                  <span className="font-black text-end text-[#111111]">{confirmedOrder.entityName}</span>
                </div>
                <div className="border-t border-[#D000A8]/15 pt-2 space-y-1">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-2 text-[#111111]">
                      <span className="font-bold">
                        {item.titleAr} × {item.quantity}
                      </span>
                      <span className="font-black tabular-nums shrink-0 text-[#68005F]">
                        {item.lineTotalEgp} {currency}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#D000A8]/15 pt-2 flex justify-between text-sm font-black text-[#68005F]">
                  <span>{isRtl ? 'الصافي بعد خصم 10%:' : 'Net Total (10% OFF):'}</span>
                  <span className="tabular-nums">
                    {confirmedOrder.netTotalEgp} {currency}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="min-h-[46px] rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 hover:border-[#68005F] text-xs font-black text-[#111111] cursor-pointer"
                >
                  {isRtl ? 'طلب كمية أخرى' : 'New Order'}
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[46px] rounded-xl basit-glass-btn-primary text-xs font-black text-white cursor-pointer"
                >
                  {isRtl ? 'العودة للتطبيق' : 'Back to App'}
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* STEP 2: 3 FEATURED PRODUCTS (Interactive qty unlocked ONLY if eligible) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h2 className="text-sm font-black text-[#68005F] flex items-center gap-1.5">
                    <ShoppingBag className="w-4.5 h-4.5 text-[#68005F]" />
                    <span>
                      {isRtl
                        ? 'منتجات العرض (بدون حد أدنى للطلب)'
                        : 'Featured Offer Products (No Minimum)'}
                    </span>
                  </h2>
                  <span className="text-[11px] font-black text-[#68005F] tabular-nums">
                    {EXCLUSIVE_PROMO_DISCOUNT_PCT}%-
                  </span>
                </div>

                {EXCLUSIVE_PROMO_PRODUCTS.map((product) => {
                  const qty = quantities[product.id] || 0;
                  const netPrice = computeDiscountedPrice(
                    product.originalPriceEgp,
                    EXCLUSIVE_PROMO_DISCOUNT_PCT
                  );
                  const lineTotal = netPrice * qty;

                  return (
                    <article
                      key={product.id}
                      className="rounded-[22px] p-3.5 bg-white border border-[#D000A8]/22 shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="text-sm font-black text-[#68005F] leading-snug">
                            {isRtl ? product.titleAr : product.titleEn}
                          </h3>
                          <div className="text-[11px] font-bold text-[#9B0087]">
                            {isRtl ? product.specBadgeAr : product.specBadgeEn}
                          </div>
                          <p className="text-[11px] text-[#111111] leading-relaxed">
                            {isRtl ? product.descriptionAr : product.descriptionEn}
                          </p>
                        </div>

                        <div className="text-end shrink-0 space-y-0.5">
                          <div className="text-[11px] line-through text-[#4A4A4A] tabular-nums">
                            {product.originalPriceEgp} {currency}
                          </div>
                          <div className="text-base font-black text-[#68005F] tabular-nums">
                            {netPrice} {currency}
                          </div>
                          <div className="text-[10px] font-bold text-emerald-700">
                            {isRtl ? 'بعد خصم 10%' : 'After 10% OFF'}
                          </div>
                        </div>
                      </div>

                      {eligibility.isEligible ? (
                        <div className="pt-2 border-t border-[#D000A8]/15 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdjustQty(product.id, -1)}
                              disabled={qty === 0}
                              aria-label={isRtl ? 'إنقاص الكمية' : 'Decrease quantity'}
                              className="w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center disabled:opacity-40 cursor-pointer active:scale-95 transition-transform"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="min-w-[36px] text-center text-sm font-black text-[#111111] tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustQty(product.id, 1)}
                              aria-label={isRtl ? 'زيادة الكمية' : 'Increase quantity'}
                              className="w-11 h-11 rounded-xl basit-glass-btn-primary text-white flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-transform"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-end">
                            <div className="text-[10px] font-bold text-[#4A4A4A]">
                              {isRtl ? product.unitLabelAr : product.unitLabelEn}
                            </div>
                            <div className="text-xs font-black text-[#68005F] tabular-nums">
                              {qty > 0
                                ? `${lineTotal} ${currency}`
                                : isRtl
                                  ? 'غير محدد'
                                  : 'Not selected'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-[#D000A8]/15 flex items-center justify-between text-[11px] font-bold text-[#111111]">
                          <span className="flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-[#68005F]" />
                            <span>
                              {isRtl
                                ? 'يُتاح اختيار الكميات بعد التحقق من الأهلية أعلى الصفحة'
                                : 'Quantity selection unlocks after eligibility check above'}
                            </span>
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>

              {/* STEP 3: LIVE SUMMARY & ORDER CHECKOUT FORM (ONLY SHOWN WHEN ELIGIBLE) */}
              {eligibility.isEligible && (
                <form
                  onSubmit={handleCompleteBooking}
                  className="rounded-[24px] p-4 bg-white border border-[#D000A8]/25 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-black text-[#68005F] flex items-center gap-1.5">
                      <ReceiptText className="w-4.5 h-4.5" />
                      <span>{isRtl ? 'ملخص الطلب وإتمام الحجز' : 'Order Summary & Checkout'}</span>
                    </h2>
                    <span className="text-[11px] font-black text-[#68005F]">
                      {isRtl ? 'بدون حد أدنى' : 'No Minimum'}
                    </span>
                  </div>

                  {/* Summary Totals */}
                  <div className="rounded-2xl p-3 bg-[#FFFFFF] border border-[#D000A8]/20 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#111111]">
                        {isRtl ? 'إجمالي القطع المختارة:' : 'Selected Units:'}
                      </span>
                      <span className="font-black text-[#111111] tabular-nums">{totals.totalQty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold text-[#111111]">
                        {isRtl ? 'القيمة قبل الخصم:' : 'Original Subtotal:'}
                      </span>
                      <span className="font-bold text-[#4A4A4A] line-through tabular-nums">
                        {totals.subtotalOriginal} {currency}
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-black">
                      <span>{isRtl ? 'خصم العاملين والمتعاقدين (10%):' : 'Staff Discount (10%):'}</span>
                      <span className="tabular-nums">
                        -{totals.discountSaved} {currency}
                      </span>
                    </div>
                    <div className="pt-1.5 border-t border-[#D000A8]/15 flex justify-between text-sm font-black text-[#68005F]">
                      <span>{isRtl ? 'الصافي المطلوب:' : 'Net Total:'}</span>
                      <span className="tabular-nums">
                        {totals.netTotal} {currency}
                      </span>
                    </div>
                  </div>

                  {/* Contact & Delivery Inputs */}
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {isRtl ? 'الاسم الكامل للعامل / المتعاقد *' : 'Full Name *'}
                      </label>
                      <div className="relative">
                        <UserRound className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder={isRtl ? 'الاسم ثلاثي' : 'Full Name'}
                          className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {isRtl ? 'رقم الموبايل للتواصل والتسليم *' : 'Mobile Phone *'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                        <input
                          type="tel"
                          required
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="01000000000"
                          className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {isRtl ? 'الجهة / الشركة المتعاقدة' : 'Organization'}
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={eligibility.entityName || EXCLUSIVE_PROMO_COMPANY_AR}
                        className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 text-xs font-black text-[#68005F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {isRtl ? 'موقع العمل أو عنوان التسليم' : 'Delivery Location'}
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={
                          isRtl ? 'مقر الشركة، القسم، أو عنوان المنزل' : 'Worksite or delivery address'
                        }
                        className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {isRtl ? 'ملاحظات إضافية (اختياري)' : 'Notes (Optional)'}
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={isRtl ? 'أي تفاصيل خاصة بالموعد أو الاستلام...' : 'Delivery timing or notes...'}
                        className="w-full p-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                      />
                    </div>
                  </div>

                  {formError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || totals.totalQty === 0}
                    className="w-full min-h-[50px] px-5 py-3 rounded-2xl basit-glass-btn-primary text-white text-sm font-black flex items-center justify-center gap-2 shadow-md hover:brightness-110 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4.5 h-4.5 text-white" />
                    <span>
                      {submitting
                        ? isRtl
                          ? 'جاري تسجيل الحجز...'
                          : 'Submitting...'
                        : isRtl
                          ? `تأكيد وإتمام الحجز بخصم 10% (${totals.netTotal} ${currency})`
                          : `Complete Booking with 10% OFF (${totals.netTotal} ${currency})`}
                    </span>
                  </button>
                </form>
              )}
            </>
          )}

          {/* Previous Promo Reservations (if any) */}
          {pastOrders.length > 0 && (
            <section className="rounded-[22px] p-3.5 bg-white border border-[#D000A8]/22 shadow-sm space-y-2">
              <div className="text-xs font-black text-[#68005F] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#68005F]" />
                <span>{isRtl ? 'حجوزاتي المسجلة من هذا العرض' : 'My Promo Reservations'}</span>
              </div>
              <div className="space-y-1.5">
                {pastOrders.slice(0, 3).map((ord) => (
                  <div
                    key={ord.orderId}
                    className="rounded-xl p-2.5 bg-[#FFFFFF] border border-[#D000A8]/18 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-[#111111] truncate" dir="ltr">
                        {ord.orderId}
                      </div>
                      <div className="text-[11px] font-bold text-[#4A4A4A]">
                        {ord.totalQuantity} {isRtl ? 'عبوة' : 'units'} · {ord.customerName}
                      </div>
                    </div>
                    <div className="text-end font-black text-[#68005F] tabular-nums shrink-0">
                      {ord.netTotalEgp} {currency}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
