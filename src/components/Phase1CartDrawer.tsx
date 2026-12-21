import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  X,
  Plus,
  Minus,
  Trash2,
  FileText,
  AlertCircle,
  Lock,
  Ticket,
  Wallet,
  CheckCircle2,
  UtensilsCrossed,
  CreditCard,
  Building,
  Gift,
} from 'lucide-react';
import { LanguageCode, PHASE1_I18N } from '../data/phase1Data';
import { InteractivePaymentModal, PaymentMethodTab } from './InteractivePaymentModal';
import {
  consumeCartRewardBenefit,
  validateCartRewardBenefit,
} from '../services/dailyRewardsService';
import type { ValidateBenefitResponse } from '../types/dailyRewards';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

export interface Phase1CartItem {
  id: string;
  nameAr: string;
  nameEn: string;
  kitchenNameAr: string;
  kitchenNameEn: string;
  approvedPrice: number | null;
  quantity: number;
  imageUrl?: string;
}

interface Phase1CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  currencyLabel: string;
  items: Phase1CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onConvertToQuote: () => void;
  onCheckoutAndInvoice?: () => void;
  onProceedToB2BContract?: () => void;
  onBrowseMenus?: () => void;
  prefilledCouponCode?: string | null;
  onRewardBenefitChanged?: () => void;
  onShowToast?: (msg: string) => void;
}

export const Phase1CartDrawer: React.FC<Phase1CartDrawerProps> = ({
  isOpen,
  onClose,
  lang,
  currencyLabel,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onConvertToQuote,
  onCheckoutAndInvoice,
  onProceedToB2BContract,
  onBrowseMenus,
  prefilledCouponCode = null,
  onRewardBenefitChanged,
  onShowToast,
}) => {
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [useWalletCredit, setUseWalletCredit] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodTab>('instapay');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [validatedBenefit, setValidatedBenefit] = useState<ValidateBenefitResponse | null>(null);
  const [benefitError, setBenefitError] = useState<string | null>(null);
  const [validatingBenefit, setValidatingBenefit] = useState(false);

  const pricedSubtotal = items.reduce((acc, item) => {
    if (typeof item.approvedPrice === 'number') {
      return acc + item.approvedPrice * item.quantity;
    }
    return acc;
  }, 0);

  useEffect(() => {
    if (isOpen && prefilledCouponCode && prefilledCouponCode.trim()) {
      const normalized = prefilledCouponCode.trim().toUpperCase();
      setCouponCode(normalized);
      setAppliedCoupon(normalized);
      setCouponOpen(true);
    }
  }, [isOpen, prefilledCouponCode]);

  useEffect(() => {
    if (!isOpen || items.length === 0 || (!appliedCoupon && !useWalletCredit)) {
      setValidatedBenefit(null);
      setBenefitError(null);
      return;
    }
    let active = true;
    setValidatingBenefit(true);
    setBenefitError(null);
    void validateCartRewardBenefit({
      subtotalEgp: pricedSubtotal,
      couponCode: appliedCoupon || undefined,
      applyCashback: useWalletCredit,
    })
      .then((res) => {
        if (!active) return;
        setValidatedBenefit(res);
        const errs = [res.couponErrorAr, res.cashbackErrorAr].filter(Boolean);
        setBenefitError(errs.length > 0 ? errs.join(' · ') : null);
      })
      .catch((err) => {
        if (!active) return;
        setValidatedBenefit(null);
        setBenefitError(
          err instanceof Error
            ? err.message
            : 'يرجى تسجيل الدخول لتطبيق قسائم أو رصيد مكافآت باسط.'
        );
      })
      .finally(() => {
        if (active) setValidatingBenefit(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, items.length, pricedSubtotal, appliedCoupon, useWalletCredit]);

  if (!isOpen) return null;

  const isRtl = lang === 'ar';
  const t = PHASE1_I18N[lang];
  const effectiveDiscount = validatedBenefit ? validatedBenefit.totalDiscountEgp : 0;
  const effectiveTotal = validatedBenefit ? validatedBenefit.finalTotalEgp : pricedSubtotal;

  const hasUnapprovedItems = items.some((i) => i.approvedPrice === null);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-[#FFFFFF] h-full shadow-2xl border-x border-[#D000A8]/25 flex flex-col pt-safe overflow-x-hidden text-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#D000A8]/20 flex items-center justify-between bg-white text-[#111111]">
          <div className="flex items-center gap-3">
            <img
              src={REAL_ICON_IMAGES.basitMeals}
              alt={t.cartTitle}
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <h3 className="text-base font-black text-[#68005F]">
                {t.cartTitle}
              </h3>
              <p className="text-xs font-bold text-[#111111] tabular-nums">
                {isRtl
                  ? `${items.length} أصناف · ${totalQty} وجبة`
                  : `${items.length} items · ${totalQty} units`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] text-[#68005F] flex items-center justify-center cursor-pointer"
            aria-label={isRtl ? 'إغلاق السلة' : 'Close Cart'}
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFFFF]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <img
                src={REAL_ICON_IMAGES.basitMeals}
                alt={t.cartEmpty}
                className="w-20 h-20 object-contain"
              />
              <div className="space-y-1.5">
                <p className="text-sm font-black text-[#68005F]">{t.cartEmpty}</p>
                <p className="text-xs font-medium text-[#111111] max-w-xs leading-relaxed">
                  {isRtl
                    ? 'أضف وجبات من المنيوهات المعتمدة أو المطابخ المركزية لتعديل الكميات وإتمام التعاقد.'
                    : 'Add meals from approved menus or central kitchens to adjust quantities and proceed.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onBrowseMenus) onBrowseMenus();
                  else onClose();
                }}
                className="min-h-[44px] px-5 rounded-2xl basit-glass-btn-primary text-xs font-black text-white flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>{isRtl ? 'استعراض المنيوهات وإضافة وجبات' : 'Browse Menus & Add Meals'}</span>
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={isRtl ? item.nameAr : item.nameEn}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 bg-white"
                      />
                    ) : (
                      <img
                        src={REAL_ICON_IMAGES.basitMeals}
                        alt={isRtl ? item.nameAr : item.nameEn}
                        className="w-12 h-12 object-contain shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-black text-[#111111] leading-snug">
                        {isRtl ? item.nameAr : item.nameEn}
                      </h4>
                      <p className="text-[11px] font-semibold text-[#68005F] mt-0.5 leading-snug">
                        {isRtl ? item.kitchenNameAr : item.kitchenNameEn}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="min-w-[36px] min-h-[36px] rounded-xl text-[#4A4A4A] hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    title={t.cartRemove}
                    aria-label={t.cartRemove}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#D000A8]/15">
                  <div>
                    {typeof item.approvedPrice === 'number' ? (
                      <span
                        className="text-xs sm:text-sm font-extrabold text-[#68005F] tabular-nums"
                        dir="ltr"
                      >
                        {(item.approvedPrice * item.quantity).toLocaleString()} {currencyLabel}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#68005F] bg-[#FFFFFF] px-2.5 py-1 rounded-full border border-[#D000A8]/25">
                        {t.awaitingApproval}
                      </span>
                    )}
                  </div>

                  {/* Mobile Quantity Steppers ("− 1 +") */}
                  <div className="flex items-center gap-1 bg-[#FFFFFF] border border-[#D000A8]/25 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="w-8 h-8 rounded-full bg-white border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8] flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-black text-[#111111] tabular-nums" dir="ltr">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="w-8 h-8 rounded-full bg-white border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8] flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer Summary */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-white border-t border-[#D000A8]/20 space-y-3">
            {hasUnapprovedItems && (
              <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 flex items-start gap-2 text-[11px] font-bold text-[#111111]">
                <AlertCircle className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5" />
                <span>{t.cartUnapprovedNote}</span>
              </div>
            )}

            {/* Total Pill */}
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#111111]">{t.cartSubtotal}</span>
                <span className="text-sm font-black text-[#68005F] tabular-nums" dir="ltr">
                  {pricedSubtotal.toLocaleString()} {currencyLabel}
                </span>
              </div>
              {effectiveDiscount > 0 && (
                <>
                  <div className="flex items-center justify-between text-[11px] text-emerald-700 font-black">
                    <span>{isRtl ? 'خصم ومكافآت باسط' : 'BASIT Rewards Discount'}</span>
                    <span dir="ltr">-{effectiveDiscount.toLocaleString()} {currencyLabel}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#D000A8]/15">
                    <span className="font-black text-[#111111]">{isRtl ? 'الصافي بعد الخصم' : 'Net Total'}</span>
                    <span className="text-base font-black text-[#68005F] tabular-nums" dir="ltr">
                      {effectiveTotal.toLocaleString()} {currencyLabel}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Primary Proceed to B2B Contract CTA */}
            <button
              type="button"
              onClick={() => {
                if (onProceedToB2BContract) onProceedToB2BContract();
                else if (onCheckoutAndInvoice) onCheckoutAndInvoice();
              }}
              className="w-full min-h-[46px] py-3 px-4 rounded-2xl basit-glass-btn-primary text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-99"
            >
              <Building className="w-4 h-4 text-white" />
              <span>{isRtl ? 'متابعة للتعاقد' : 'Proceed to Contract'}</span>
            </button>

            {onCheckoutAndInvoice && (
              <button
                type="button"
                onClick={onCheckoutAndInvoice}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-2xl bg-white border border-[#D000A8]/35 text-[#68005F] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4 text-[#68005F]" />
                <span>{isRtl ? 'إتمام الطلب وإصدار فاتورة' : 'Complete Order & Invoice'}</span>
              </button>
            )}

            {/* Coupon & Wallet Credit Action Rows */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCouponOpen((prev) => !prev)}
                className={`min-h-[42px] py-2 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  appliedCoupon
                    ? 'basit-glass-btn-primary text-white border-[#D000A8]'
                    : 'bg-white border-[#D000A8]/30 text-[#111111] hover:border-[#D000A8]'
                }`}
              >
                <Ticket className={`w-4 h-4 shrink-0 ${appliedCoupon ? 'text-white' : 'text-[#68005F]'}`} />
                <span className="leading-snug text-center">{isRtl ? 'استخدام قسيمة خصم' : 'Use Coupon'}</span>
              </button>

              <button
                type="button"
                onClick={() => setUseWalletCredit((prev) => !prev)}
                className={`min-h-[42px] py-2 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  useWalletCredit
                    ? 'basit-glass-btn-primary text-white border-[#D000A8]'
                    : 'bg-white border-[#D000A8]/30 text-[#111111] hover:border-[#D000A8]'
                }`}
              >
                <Wallet className={`w-4 h-4 shrink-0 ${useWalletCredit ? 'text-white' : 'text-[#68005F]'}`} />
                <span className="leading-snug text-center">{isRtl ? 'استخدام رصيد' : 'Use Credit'}</span>
              </button>
            </div>

            {couponOpen && (
              <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/25 flex items-center gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder={isRtl ? 'أدخل كود القسيمة (مثل BASIT-RW-...)' : 'Enter voucher code'}
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#D000A8]/30 text-xs font-bold text-[#111111] placeholder:text-[#737373] focus:outline-none focus:border-[#D000A8]"
                />
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponCode('');
                    }}
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/30 text-[11px] font-black text-[#111111] cursor-pointer shrink-0"
                  >
                    {isRtl ? 'إلغاء' : 'Clear'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (couponCode.trim()) {
                      setAppliedCoupon(couponCode.trim().toUpperCase());
                    }
                  }}
                  className="min-h-[40px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer shrink-0"
                >
                  {validatingBenefit ? '...' : isRtl ? 'تطبيق' : 'Apply'}
                </button>
              </div>
            )}

            {benefitError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-[11px] font-bold text-rose-700 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{benefitError}</span>
              </div>
            )}

            {(appliedCoupon || useWalletCredit) && !benefitError && validatedBenefit && (
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-[11px] font-bold text-emerald-800 space-y-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {validatedBenefit.couponValid && validatedBenefit.couponCodeApplied
                      ? isRtl
                        ? `تم تطبيق القسيمة (${validatedBenefit.couponCodeApplied}) بخصم ${validatedBenefit.couponDiscountEgp} ج.م`
                        : `Voucher (${validatedBenefit.couponCodeApplied}) applied: -${validatedBenefit.couponDiscountEgp} EGP`
                      : validatedBenefit.cashbackAppliedEgp > 0
                        ? isRtl
                          ? `تم تطبيق ${validatedBenefit.cashbackAppliedEgp} ج.م من الكاش باك الترويجي`
                          : `${validatedBenefit.cashbackAppliedEgp} EGP promo cashback applied`
                        : isRtl
                          ? 'تم التحقق من المكافأة بنجاح'
                          : 'Reward benefit verified'}
                  </span>
                </div>
                {validatedBenefit.giftItemLabelAr && (
                  <div className="flex items-center gap-1.5 text-emerald-700">
                    <Gift className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isRtl
                        ? `هدية إضافية مرفقة بالطلب: ${validatedBenefit.giftItemLabelAr}`
                        : `Bonus gift attached: ${validatedBenefit.giftItemLabelAr}`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Direct Interactive Payment & Instant Transfer */}
            <button
              type="button"
              onClick={() => {
                setSelectedMethod('instapay');
                setPaymentModalOpen(true);
              }}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl basit-glass-btn-primary text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <CreditCard className="w-4 h-4" />
              <span>{isRtl ? 'الدفع الإلكتروني الفوري وإتمام الطلب' : 'Instant Online Payment & Checkout'}</span>
            </button>

            {/* Convert to Official RFQ + Clear All with Smart Confirmation */}
            {confirmClearOpen ? (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 space-y-2.5">
                <p className="text-xs font-black text-rose-800 text-center">
                  {isRtl ? 'الاحتفاظ بالسلة أم مسحها؟' : 'Keep Cart or Clear all items?'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="min-h-[40px] px-3 rounded-xl bg-white border border-rose-300 text-[#111111] text-xs font-black cursor-pointer"
                  >
                    {isRtl ? 'الاحتفاظ بالسلة' : 'Keep Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClearOpen(false);
                      onClearCart();
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer"
                  >
                    {isRtl ? 'مسح السلة' : 'Clear Cart'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onConvertToQuote}
                  className="flex-1 min-h-[42px] py-2.5 px-4 rounded-2xl bg-white border border-[#D000A8]/35 text-[#68005F] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.cartConvertQuote}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="min-h-[42px] px-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-700 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  title={isRtl ? 'مسح الكل' : 'Clear All'}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isRtl ? 'مسح الكل' : 'Clear All'}</span>
                </button>
              </div>
            )}

            {/* Interactive Payment Gateway Shortcuts */}
            <div className="pt-2 border-t border-[#D000A8]/15 space-y-1.5">
              <span className="text-[10px] font-bold text-[#68005F] block">
                {isRtl ? 'اختر وسيلة السداد المفضلة للتحويل الفوري:' : 'Select instant payment method:'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'instapay' as const, label: 'InstaPay إنستاباي' },
                  { id: 'vodafone_cash' as const, label: 'فودافون كاش' },
                  { id: 'fawry' as const, label: 'فوري باي' },
                  { id: 'bank_transfer' as const, label: 'IBAN البنك' },
                  { id: 'card' as const, label: 'Visa / Meeza' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedMethod(m.id);
                      setPaymentModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-white border border-[#D000A8]/30 hover:border-[#D000A8] text-[10px] font-black text-[#111111] cursor-pointer transition-colors"
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <InteractivePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        isRtl={isRtl}
        totalAmount={effectiveTotal}
        currencyLabel={currencyLabel}
        appliedCoupon={null}
        initialMethod={selectedMethod}
        onPaymentSuccess={(_method, refId) => {
          if (validatedBenefit && (validatedBenefit.couponValid || validatedBenefit.cashbackAppliedEgp > 0)) {
            void consumeCartRewardBenefit({
              orderRef: refId,
              subtotalEgp: pricedSubtotal,
              couponCode: validatedBenefit.couponCodeApplied || undefined,
              applyCashback: validatedBenefit.cashbackAppliedEgp > 0,
            })
              .then(() => {
                setAppliedCoupon(null);
                setCouponCode('');
                setUseWalletCredit(false);
                setValidatedBenefit(null);
                onRewardBenefitChanged?.();
                onShowToast?.(
                  isRtl
                    ? `تم إتمام الطلب (${refId}) وتطبيق مكافأة باسط بنجاح.`
                    : `Order (${refId}) completed with BASIT reward applied.`
                );
              })
              .catch((err) => {
                onShowToast?.(
                  err instanceof Error ? err.message : 'تعذر تسجيل استهلاك المكافأة على الطلب.'
                );
              });
          }
        }}
      />
    </div>
  );
};
