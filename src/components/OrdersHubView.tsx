import React, { useState } from 'react';
import {
  ClipboardList,
  ShoppingBag,
  FileText,
  Crown,
  Siren,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  UtensilsCrossed,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import type { Phase1CartItem } from './Phase1CartDrawer';
import type { Phase1RfqSubmission } from './Phase1ServicesHub';
import type { BasetRedemptionRecord } from '../services/basetBenefitsService';
import type { AndroidModalType } from './AndroidCateringModals';
import type { ExtendedAppRoute } from './phase1/MobileHeader';

interface OrdersHubViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  cartItems: Phase1CartItem[];
  rfqSubmissions: Phase1RfqSubmission[];
  redemptions: BasetRedemptionRecord[];
  bzCartCount: number;
  onUpdateCartQty: (id: string, delta: number) => void;
  onRemoveCartItem: (id: string) => void;
  onConvertCartToQuote: () => void;
  onNavigate: (route: ExtendedAppRoute) => void;
  onOpenCateringModal: (modal: AndroidModalType) => void;
}

type OrdersTab = 'all' | 'cart' | 'rfqs' | 'benefits';

export const OrdersHubView: React.FC<OrdersHubViewProps> = ({
  lang,
  currencyLabel,
  cartItems,
  rfqSubmissions,
  redemptions,
  bzCartCount,
  onUpdateCartQty,
  onRemoveCartItem,
  onConvertCartToQuote,
  onNavigate,
  onOpenCateringModal,
}) => {
  const isRtl = lang === 'ar';
  const CtaArrow = isRtl ? ArrowLeft : ArrowRight;
  const [activeTab, setActiveTab] = useState<OrdersTab>('all');

  const cartQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (item.approvedPrice ?? 0) * item.quantity,
    0
  );

  const tabs: { id: OrdersTab; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All' },
    { id: 'cart', labelAr: `السلة (${cartQty})`, labelEn: `Cart (${cartQty})` },
    { id: 'rfqs', labelAr: `التعاقدات (${rfqSubmissions.length})`, labelEn: `RFQs (${rfqSubmissions.length})` },
    { id: 'benefits', labelAr: `المزايا (${redemptions.length})`, labelEn: `Perks (${redemptions.length})` },
  ];

  return (
    <div className="space-y-4 pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Summary Hero Card matching Reference Style */}
      <section className="rounded-[22px] bg-[linear-gradient(135deg,#4A004F_0%,#750068_55%,#38003C_100%)] border border-[#F5B335]/70 p-4 shadow-md space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-[11px] font-bold text-[#FFD966]">
              {isRtl ? 'متابعة فورية موحدة' : 'Unified Live Tracking'}
            </div>
            <h2 className="text-base font-black text-white leading-snug">
              {isRtl ? 'طلباتي وسلة التسعير' : 'My Orders & Requests'}
            </h2>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#250027] border border-[#F5B335]/60 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5 text-[#FFD966]" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#250027]/80 border border-[#F5B335]/40 p-2">
            <div className="text-base font-black text-[#FFD966] tabular-nums">{cartQty}</div>
            <div className="text-[10px] font-bold text-white/85 leading-snug">
              {isRtl ? 'وجبات السلة' : 'Cart Meals'}
            </div>
          </div>
          <div className="rounded-xl bg-[#250027]/80 border border-[#F5B335]/40 p-2">
            <div className="text-base font-black text-[#FFD966] tabular-nums">
              {rfqSubmissions.length}
            </div>
            <div className="text-[10px] font-bold text-white/85 leading-snug">
              {isRtl ? 'طلبات التعاقد' : 'Contracts'}
            </div>
          </div>
          <div className="rounded-xl bg-[#250027]/80 border border-[#F5B335]/40 p-2">
            <div className="text-base font-black text-[#FFD966] tabular-nums">
              {redemptions.length}
            </div>
            <div className="text-[10px] font-bold text-white/85 leading-snug">
              {isRtl ? 'حجوزات المزايا' : 'Benefits'}
            </div>
          </div>
        </div>

        {/* Quick Order Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenCateringModal('quote_tasting')}
            className="min-h-[42px] px-3 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="leading-snug text-center">{isRtl ? 'طلب تسعير جديد' : 'New Quote'}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenCateringModal('emergency_catering')}
            className="min-h-[42px] px-3 rounded-xl bg-[#DC2626]/90 border border-[#FFD966]/55 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <Siren className="w-4 h-4 shrink-0" />
            <span className="leading-snug text-center">{isRtl ? 'طوارئ 24/7' : 'Emergency 24/7'}</span>
          </button>
        </div>
      </section>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label={isRtl ? 'تصفية طلباتي' : 'Filter orders'}
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-3.5 rounded-full text-[11px] font-black whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[#4A004F] border border-[#FFD966] text-[#FFD966] shadow-xs'
                  : 'bg-[#38003C] border border-[#F5B335]/35 text-white/80 hover:text-white'
              }`}
            >
              {isRtl ? tab.labelAr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Section 1: Active Cart Items */}
      {(activeTab === 'all' || activeTab === 'cart') && (
        <section className="rounded-[22px] bg-[#38003C] border border-[#F5B335]/50 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'سلة الطلبات والوجبات' : 'Current Cart'}</span>
            </h3>
            {cartItems.length > 0 && (
              <span className="text-xs font-black text-white tabular-nums">
                {cartTotal > 0 ? `${cartTotal.toLocaleString()} ${currencyLabel}` : isRtl ? 'تحت التسعير' : 'Quote'}
              </span>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="rounded-2xl bg-[#250027]/75 border border-[#F5B335]/30 p-4 text-center space-y-2.5">
              <p className="text-xs font-bold text-white/80">
                {isRtl
                  ? 'سلتك فارغة حالياً — تصفح الوجبات والمنيوهات أو البرامج الصحية.'
                  : 'Your cart is empty — explore meals, menus, or healthy plans.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('menus')}
                  className="min-h-[38px] px-3.5 rounded-full bg-[#4A004F] border border-[#F5B335]/60 text-[#FFD966] text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'استعراض المنيوهات' : 'Browse Menus'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('healthy')}
                  className="min-h-[38px] px-3.5 rounded-full bg-[#4A004F] border border-[#F5B335]/60 text-white text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{isRtl ? 'البرامج الغذائية' : 'Healthy Plans'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40 p-2.5 flex items-center gap-2.5"
                >
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={isRtl ? item.nameAr : item.nameEn}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#F5B335]/40"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs font-black text-white leading-snug">
                      {isRtl ? item.nameAr : item.nameEn}
                    </div>
                    <div className="text-[10px] font-bold text-[#FFD966] leading-snug tabular-nums">
                      {item.approvedPrice !== null
                        ? `${(item.approvedPrice * item.quantity).toLocaleString()} ${currencyLabel}${
                            item.quantity > 1 ? ` (${item.approvedPrice} × ${item.quantity})` : ''
                          }`
                        : isRtl
                          ? 'تسعير تعاقدي'
                          : 'Contract Price'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(item.id, -1)}
                      aria-label={isRtl ? 'تقليل الكمية' : 'Decrease'}
                      className="w-7 h-7 rounded-lg bg-[#38003C] border border-[#F5B335]/50 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-black text-white tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(item.id, 1)}
                      aria-label={isRtl ? 'زيادة الكمية' : 'Increase'}
                      className="w-7 h-7 rounded-lg bg-[#38003C] border border-[#F5B335]/50 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveCartItem(item.id)}
                      aria-label={isRtl ? 'حذف' : 'Remove'}
                      className="w-7 h-7 rounded-lg bg-rose-950/70 border border-rose-400/40 text-rose-300 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={onConvertCartToQuote}
                className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>{isRtl ? 'اعتماد وتحويل لطلب تسعير رسمي' : 'Submit Cart as Official Quote'}</span>
                <CtaArrow className="w-4 h-4" />
              </button>
            </div>
          )}

          {bzCartCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('basit_zero')}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#250027] border border-[#FFD966]/70 text-[#FFD966] text-xs font-black flex items-center justify-between cursor-pointer"
            >
              <span>
                {isRtl
                  ? `لديك ${bzCartCount} أصناف في سلة باسط زيرو`
                  : `${bzCartCount} items in BASIT ZERO cart`}
              </span>
              <CtaArrow className="w-4 h-4" />
            </button>
          )}
        </section>
      )}

      {/* Section 2: RFQ & Contracting Requests */}
      {(activeTab === 'all' || activeTab === 'rfqs') && (
        <section className="rounded-[22px] bg-[#38003C] border border-[#F5B335]/50 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
              <FileText className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'طلبات التعاقد وعروض الأسعار' : 'RFQs & Contracts'}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('business')}
              className="text-[11px] font-black text-[#FFD966] hover:underline cursor-pointer"
            >
              {isRtl ? 'بوابة التعاقدات' : 'Contracts Hub'}
            </button>
          </div>

          {rfqSubmissions.length === 0 ? (
            <div className="rounded-2xl bg-[#250027]/75 border border-[#F5B335]/30 p-3.5 text-center space-y-2">
              <p className="text-xs font-bold text-white/80">
                {isRtl
                  ? 'لا توجد طلبات تعاقد مسجلة في الجلسة الحالية.'
                  : 'No contract requests recorded in this session.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('business')}
                className="min-h-[38px] px-4 rounded-full bg-[#4A004F] border border-[#F5B335]/60 text-[#FFD966] text-[11px] font-black cursor-pointer"
              >
                {isRtl ? 'تقديم طلب تعاقد' : 'Submit Contract Request'}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {rfqSubmissions.slice(0, 10).map((rfq) => (
                <div
                  key={rfq.id}
                  className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-white leading-snug">
                      {rfq.organizationOrKitchenName || rfq.serviceCategory}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#4A004F] border border-[#FFD966]/55 text-[#FFD966] text-[10px] font-black shrink-0 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{rfq.status}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold text-white/75">
                    <span className="font-mono text-[#FFD966]" dir="ltr">
                      {rfq.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{rfq.serviceCategory}</span>
                    {rfq.estimatedMealsPerDay && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{rfq.estimatedMealsPerDay}</span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Section 3: Card Benefits Redemptions */}
      {(activeTab === 'all' || activeTab === 'benefits') && (
        <section className="rounded-[22px] bg-[#38003C] border border-[#F5B335]/50 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
              <Crown className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'حجوزات واستفادة كارت المزايا' : 'Card Benefit Bookings'}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('card')}
              className="text-[11px] font-black text-[#FFD966] hover:underline cursor-pointer"
            >
              {isRtl ? 'فتح المزايا' : 'Open Benefits'}
            </button>
          </div>

          {redemptions.length === 0 ? (
            <div className="rounded-2xl bg-[#250027]/75 border border-[#F5B335]/30 p-3.5 text-center space-y-2">
              <p className="text-xs font-bold text-white/80">
                {isRtl
                  ? 'لم تستخدم عروض الكارت بعد — تصفح العروض واحصل على خصم 10%.'
                  : 'No card redemptions yet — browse offers and enjoy 10% off.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('card')}
                className="min-h-[38px] px-4 rounded-full bg-[#4A004F] border border-[#F5B335]/60 text-[#FFD966] text-[11px] font-black cursor-pointer"
              >
                {isRtl ? 'عرض الكارت والعروض' : 'View Card & Offers'}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {redemptions.slice(0, 8).map((r) => (
                <div
                  key={r.redemptionId}
                  className="rounded-2xl bg-[#250027]/85 border border-[#F5B335]/40 p-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white leading-snug">{r.offerTitle}</div>
                    <div className="text-[10px] font-semibold text-[#FFD966] leading-snug">
                      {r.partnerName} · {r.redemptionId}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white text-[10px] font-black shrink-0 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>-{r.discountAppliedPct}%</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
