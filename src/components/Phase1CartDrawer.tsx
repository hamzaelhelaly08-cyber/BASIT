import React, { useState } from 'react';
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
} from 'lucide-react';
import { LanguageCode, PHASE1_I18N } from '../data/phase1Data';
import { InteractivePaymentModal, PaymentMethodTab } from './InteractivePaymentModal';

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
}) => {
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [useWalletCredit, setUseWalletCredit] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodTab>('instapay');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (!isOpen) return null;

  const isRtl = lang === 'ar';
  const t = PHASE1_I18N[lang];

  const pricedSubtotal = items.reduce((acc, item) => {
    if (typeof item.approvedPrice === 'number') {
      return acc + item.approvedPrice * item.quantity;
    }
    return acc;
  }, 0);

  const hasUnapprovedItems = items.some((i) => i.approvedPrice === null);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-xs flex justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-[#250027] h-full shadow-2xl border-x border-[#F5B335]/65 flex flex-col pt-safe overflow-x-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#F5B335]/60 flex items-center justify-between bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#4A004F)] text-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[14px] bg-[#38003C]/80 border border-[#FFD966]/70 text-[#FFD966] flex items-center justify-center shadow-sm">
              <ClipboardList className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {t.cartTitle}
              </h3>
              <p className="text-xs font-bold text-[#FFD966] tabular-nums">
                {isRtl
                  ? `${items.length} أصناف · ${totalQty} وجبة`
                  : `${items.length} items · ${totalQty} units`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] text-white hover:text-[#FFD966] flex items-center justify-center cursor-pointer"
            aria-label={isRtl ? 'إغلاق السلة' : 'Close Cart'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#250027]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-20 h-20 rounded-[22px] bg-[#38003C] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shadow-sm">
                <ClipboardList className="w-9 h-9" strokeWidth={1.85} />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-black text-white">{t.cartEmpty}</p>
                <p className="text-xs font-medium text-white/80 max-w-xs leading-relaxed">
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
                className="min-h-[46px] px-5 rounded-2xl basit-glass-btn-primary text-xs font-black text-white flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span>{isRtl ? 'استعراض المنيوهات وإضافة وجبات' : 'Browse Menus & Add Meals'}</span>
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl basit-royale-card border border-[#F5B335]/60 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={isRtl ? item.nameAr : item.nameEn}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#F5B335]/55 bg-[#38003C]"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-[#FFD966] flex items-center justify-center shrink-0">
                        <UtensilsCrossed className="w-5 h-5" strokeWidth={1.85} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-black text-white leading-snug">
                        {isRtl ? item.nameAr : item.nameEn}
                      </h4>
                      <p className="text-[11px] font-semibold text-[#FFD966] mt-0.5 leading-snug">
                        {isRtl ? item.kitchenNameAr : item.kitchenNameEn}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="min-w-[40px] min-h-[40px] rounded-xl text-white/70 hover:text-rose-300 hover:bg-rose-950/50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    title={t.cartRemove}
                    aria-label={t.cartRemove}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F5B335]/25">
                  <div>
                    {typeof item.approvedPrice === 'number' ? (
                      <span
                        className="text-xs sm:text-sm font-extrabold text-[#FFD966] tabular-nums"
                        dir="ltr"
                      >
                        {(item.approvedPrice * item.quantity).toLocaleString()} {currencyLabel}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#FFD966] bg-[#38003C] px-2.5 py-1 rounded-full border border-[#F5B335]/55">
                        {t.awaitingApproval}
                      </span>
                    )}
                  </div>

                  {/* Mobile Quantity Steppers ("− 1 +") */}
                  <div className="flex items-center gap-1 bg-[#38003C] border border-[#F5B335]/55 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="w-9 h-9 rounded-full bg-[#4A004F] text-white hover:bg-[#D000A8] flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-black text-white tabular-nums" dir="ltr">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="w-9 h-9 rounded-full bg-[#4A004F] text-white hover:bg-[#D000A8] flex items-center justify-center transition-colors cursor-pointer"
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
          <div className="p-4 sm:p-5 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-[#38003C] border-t border-[#F5B335]/60 space-y-3">
            {hasUnapprovedItems && (
              <div className="p-2.5 rounded-2xl bg-[#4A004F] border border-[#F5B335]/50 flex items-start gap-2 text-[11px] font-bold text-[#FFD966]">
                <AlertCircle className="w-4 h-4 text-[#FFD966] shrink-0 mt-0.5" />
                <span>{t.cartUnapprovedNote}</span>
              </div>
            )}

            {/* Total Pill */}
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#4A004F] border border-[#F5B335]/55 text-xs">
              <span className="font-bold text-white/90">{t.cartSubtotal}</span>
              <span className="text-base font-black text-[#FFD966] tabular-nums" dir="ltr">
                {pricedSubtotal.toLocaleString()} {currencyLabel}
              </span>
            </div>

            {/* Primary Royal Purple Proceed to B2B Contract CTA */}
            <button
              type="button"
              onClick={() => {
                if (onProceedToB2BContract) onProceedToB2BContract();
                else if (onCheckoutAndInvoice) onCheckoutAndInvoice();
              }}
              className="w-full min-h-[48px] py-3 px-4 rounded-2xl basit-glass-btn-primary font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-99"
            >
              <Building className="w-4 h-4 text-white" />
              <span>{isRtl ? 'متابعة للتعاقد' : 'Proceed to Contract'}</span>
            </button>

            {onCheckoutAndInvoice && (
              <button
                type="button"
                onClick={onCheckoutAndInvoice}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl basit-glass-btn-yellow font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4 text-[#250027]" />
                <span>{isRtl ? 'إتمام الطلب وإصدار فاتورة' : 'Complete Order & Invoice'}</span>
              </button>
            )}

            {/* Coupon & Wallet Credit Action Rows */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCouponOpen((prev) => !prev)}
                className={`min-h-[44px] py-2 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  appliedCoupon
                    ? 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] text-white border-[#FFD966]'
                    : 'bg-[#4A004F] border-[#F5B335]/60 text-[#FFD966] hover:border-[#FFD966]'
                }`}
              >
                <Ticket className="w-4 h-4 shrink-0" />
                <span className="leading-snug text-center">{isRtl ? 'استخدام قسيمة خصم' : 'Use Coupon'}</span>
              </button>

              <button
                type="button"
                onClick={() => setUseWalletCredit((prev) => !prev)}
                className={`min-h-[44px] py-2 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  useWalletCredit
                    ? 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] text-white border-[#FFD966]'
                    : 'bg-[#4A004F] border-[#F5B335]/60 text-[#FFD966] hover:border-[#FFD966]'
                }`}
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span className="leading-snug text-center">{isRtl ? 'استخدام رصيد' : 'Use Credit'}</span>
              </button>
            </div>

            {couponOpen && (
              <div className="p-2.5 rounded-2xl bg-[#4A004F] border border-[#F5B335]/50 flex items-center gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder={isRtl ? 'أدخل كود القسيمة (مثل CE-DEMO-DINE)' : 'Enter voucher code'}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white placeholder:text-white/55 focus:outline-none focus:border-[#FFD966]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (couponCode.trim()) {
                      setAppliedCoupon(couponCode.trim().toUpperCase());
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl basit-glass-btn-primary text-xs font-black cursor-pointer shrink-0"
                >
                  {isRtl ? 'تطبيق' : 'Apply'}
                </button>
              </div>
            )}

            {(appliedCoupon || useWalletCredit) && (
              <div className="px-3 py-2 rounded-xl bg-[#4A004F] border border-[#FFD966]/70 text-[11px] font-bold text-[#FFD966] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {appliedCoupon
                    ? isRtl
                      ? `تم إرفاق القسيمة (${appliedCoupon}) للمراجعة مع الطلب.`
                      : `Coupon (${appliedCoupon}) attached to order review.`
                    : isRtl
                      ? 'تم تفعيل طلب الخصم من رصيد الحساب / التعاقد.'
                      : 'Account/Contract credit request attached.'}
                </span>
              </div>
            )}

            {/* Direct Interactive Payment & Instant Transfer */}
            <button
              type="button"
              onClick={() => {
                setSelectedMethod('instapay');
                setPaymentModalOpen(true);
              }}
              className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl basit-glass-btn-yellow font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <CreditCard className="w-4 h-4 text-[#250027]" />
              <span>{isRtl ? 'الدفع الإلكتروني الفوري وإتمام الطلب' : 'Instant Online Payment & Checkout'}</span>
            </button>

            {/* Convert to Official RFQ + Clear All with Smart Confirmation */}
            {confirmClearOpen ? (
              <div className="p-3 rounded-2xl bg-rose-950/65 border border-rose-400/55 space-y-2.5">
                <p className="text-xs font-black text-rose-100 text-center">
                  {isRtl ? 'الاحتفاظ بالسلة أم مسحها؟' : 'Keep Cart or Clear all items?'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="min-h-[40px] px-3 rounded-xl bg-[#4A004F] border border-[#F5B335]/60 text-white text-xs font-black cursor-pointer"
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
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-2xl basit-glass-btn-primary font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-white" />
                  <span>{t.cartConvertQuote}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="min-h-[44px] px-3.5 rounded-2xl bg-rose-950/60 border border-rose-400/55 text-rose-200 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  title={isRtl ? 'مسح الكل' : 'Clear All'}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isRtl ? 'مسح الكل' : 'Clear All'}</span>
                </button>
              </div>
            )}

            {/* Interactive Payment Gateway Shortcuts */}
            <div className="pt-2 border-t border-[#F5B335]/25 space-y-1.5">
              <span className="text-[10px] font-bold text-[#FFD966] block">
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
                    className="px-2.5 py-1 rounded-xl bg-[#4A004F] border border-[#F5B335]/50 hover:bg-[#D000A8] hover:text-white text-[10px] font-black text-[#FFD966] cursor-pointer transition-colors"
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
        totalAmount={pricedSubtotal}
        currencyLabel={currencyLabel}
        appliedCoupon={appliedCoupon || (useWalletCredit ? 'CONTRACT_CREDIT' : null)}
        initialMethod={selectedMethod}
      />
    </div>
  );
};
