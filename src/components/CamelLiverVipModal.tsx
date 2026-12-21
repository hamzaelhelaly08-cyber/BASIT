import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Flame,
  MapPin,
  Phone,
  CheckCircle2,
  X,
  FileText,
  CreditCard,
  Loader2,
  ShieldCheck,
  Plus,
  Minus,
} from 'lucide-react';
import { PaymentGatewayId, VODAFONE_CASH_NUMBER } from '../data/phase1Data';
import { submitVipDirectOrder } from '../services/faydFirestoreService';
import { ingestPurchaseToOwnerLedger } from '../services/ownerFinanceService';
import type { DocItem } from './UniversalDocumentBuilderModal';

export interface CamelTrayOption {
  id: '1kg' | '2kg' | 'vip_feast';
  titleAr: string;
  servingsAr: string;
  priceEGP: number;
  badgeAr?: string;
}

const TRAY_OPTIONS: CamelTrayOption[] = [
  {
    id: '1kg',
    titleAr: 'صينية 1 كجم مشكل كبدة جملي وسجق وكفتة',
    servingsAr: 'تكفي 3 — 4 أفراد',
    priceEGP: 680,
  },
  {
    id: '2kg',
    titleAr: 'صينية 2 كجم ملكية (كبدة جملي VIP)',
    servingsAr: 'تكفي 6 — 8 أفراد',
    priceEGP: 1280,
    badgeAr: 'الأكثر طلباً',
  },
  {
    id: 'vip_feast',
    titleAr: 'صينية العزائم والوفود VIP (4 كجم مشكل)',
    servingsAr: 'تكفي 12 — 15 فرداً',
    priceEGP: 2450,
  },
];

const ALLOWED_PAYMENTS: { id: PaymentGatewayId; labelAr: string; hintAr: string }[] = [
  { id: 'vodafone_cash', labelAr: 'فودافون كاش', hintAr: VODAFONE_CASH_NUMBER },
  { id: 'instapay', labelAr: 'إنستاباي InstaPay', hintAr: 'تحويل لحظي مباشر' },
  { id: 'fawry', labelAr: 'فوري Fawry', hintAr: 'كود دفع فوري' },
  { id: 'cash_on_delivery', labelAr: 'الدفع عند الاستلام', hintAr: 'كاش بالمطعم أو عند التسليم' },
];

interface CamelLiverVipModalProps {
  isOpen: boolean;
  onClose: () => void;
  isRtl?: boolean;
  firebaseUser?: User | null;
  onRequireSignIn?: () => void;
  onShowToast: (msg: string) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
  onOpenInvoicePdf?: (payload: {
    recipientCompany: string;
    contact: string;
    orderRef: string;
    notes: string;
    items: DocItem[];
  }) => void;
}

export const CamelLiverVipModal: React.FC<CamelLiverVipModalProps> = ({
  isOpen,
  onClose,
  firebaseUser,
  onRequireSignIn,
  onShowToast,
  onAddAuditLog,
  onOpenInvoicePdf,
}) => {
  const [traySize, setTraySize] = useState<'1kg' | '2kg' | 'vip_feast'>('2kg');
  const [qty, setQty] = useState(1);
  const [reservationName, setReservationName] = useState(firebaseUser?.displayName || '');
  const [reservationPhone, setReservationPhone] = useState('');
  const [guestCount, setGuestCount] = useState(6);
  const [reservedDate, setReservedDate] = useState(new Date().toISOString().slice(0, 10));
  const [reservationTime, setReservationTime] = useState('07:00 م');
  const [paymentMethod, setPaymentMethod] = useState<PaymentGatewayId>('vodafone_cash');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedTray = TRAY_OPTIONS.find((t) => t.id === traySize) || TRAY_OPTIONS[1];
  const totalEGP = selectedTray.priceEGP * qty;

  const buildCamelInvoicePayload = (orderRefId?: string) => {
    const refId = orderRefId || confirmedOrderId || `CAMEL-VIP-${Date.now().toString().slice(-5)}`;
    const customerLabel = reservationName.trim() || firebaseUser?.displayName || 'عميل ركن الجملي VIP';
    const paymentMeta = ALLOWED_PAYMENTS.find((p) => p.id === paymentMethod);
    return {
      recipientCompany: `${customerLabel} — ركن الجملي VIP (مول العين)`,
      contact: reservationPhone.trim() || firebaseUser?.email || 'طلب فوري من تطبيق باسط',
      orderRef: refId,
      notes: `الموعد: ${reservedDate} ${reservationTime} · الضيوف: ${guestCount} · الدفع: ${paymentMeta?.labelAr || paymentMethod}${paymentMethod === 'vodafone_cash' ? ` (${VODAFONE_CASH_NUMBER})` : ''}${specialRequests ? ` · ملاحظات: ${specialRequests}` : ''}`,
      items: [
        {
          id: `camel-${selectedTray.id}`,
          description: selectedTray.titleAr,
          portionSpec: `${selectedTray.servingsAr} — تشويح سمن بلدي طازج`,
          quantity: qty,
          unitPrice: selectedTray.priceEGP,
        },
      ],
    };
  };

  const handleOpenCamelInvoice = (orderRefId?: string) => {
    if (!onOpenInvoicePdf) return;
    onOpenInvoicePdf(buildCamelInvoicePayload(orderRefId));
  };

  const handleBookTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservationName.trim() || reservationPhone.trim().length < 6) {
      onShowToast('يرجى كتابة الاسم ورقم الهاتف الصحيح (6 أرقام على الأقل).');
      return;
    }

    if (!firebaseUser || !firebaseUser.emailVerified) {
      onShowToast('يرجى تسجيل الدخول بحساب Google لإرسال الطلب مباشرة لصندوق إشعارات المالك.');
      if (onRequireSignIn) onRequireSignIn();
      return;
    }

    setSubmitting(true);
    try {
      const orderId = await submitVipDirectOrder(firebaseUser, {
        customerName: reservationName.trim(),
        phone: reservationPhone.trim(),
        sourceChannel: 'camel_liver_vip',
        items: [
          {
            title: selectedTray.titleAr,
            qty,
            unitPriceEGP: selectedTray.priceEGP,
            note: `${selectedTray.servingsAr} · ${reservedDate} ${reservationTime}`,
          },
        ],
        totalEGP,
        paymentMethod,
        notes: `عدد الضيوف: ${guestCount} · الموعد: ${reservedDate} ${reservationTime}${specialRequests ? ` · ${specialRequests}` : ''}`,
      });

      setConfirmedOrderId(orderId);
      void ingestPurchaseToOwnerLedger({
        source: 'ركن الجملي VIP — مول العين',
        purpose: `${selectedTray.titleAr} × ${qty}`,
        grossEGP: totalEGP,
        paymentMethod,
        orderRef: `VIP-${orderId}`,
      });
      onAddAuditLog(
        `طلب طاسة كبدة جملي VIP رقم ${orderId}`,
        `Submitted VIP Camel Liver order ${orderId}`,
        `${selectedTray.titleAr} ×${qty} = ${totalEGP} ج.م · الدفع: ${paymentMethod}`
      );
      onShowToast(`تم إرسال طلب الكبدة الجملي [${orderId}] إلى المالك بنجاح!`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'تعذر تسجيل الطلب حالياً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-5 overflow-hidden">
      <div className="w-full max-w-3xl bg-white h-dvh sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-3xl border-0 sm:border sm:border-[#D000A8]/25 text-[#111111] shadow-2xl overflow-hidden my-auto flex flex-col">
        {/* Top Hero Image Banner (Untinted Photo + White Caption Header) */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#FFFFFF] shrink-0">
          <img
            src="/assets/catering/camel_liver_tray.jpg"
            alt="طاسة الكبدة الجملي والسجق البلدي"
            className="w-full h-full object-cover select-none"
          />

          <button
            type="button"
            onClick={() => {
              setConfirmedOrderId(null);
              onClose();
            }}
            aria-label="Close"
            className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#D000A8]/30 hover:bg-white text-[#68005F] flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[#D000A8]/18 bg-white shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black mb-1.5">
            <Flame className="w-3.5 h-3.5 text-[#68005F] fill-current" />
            <span>ركن الجملي VIP — إرسال فوري لصاحب المنصة</span>
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-[#68005F] leading-tight">
            طاسة الكبدة الجملي والسجق البلدي والكفتة
          </h3>
          <p className="text-xs text-[#111111] font-bold flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-[#68005F]" />
            <span>مطبخ مول العين — مدينة بدر (توصيل أو قعدة VIP)</span>
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {!confirmedOrderId ? (
            <form onSubmit={handleBookTable} className="space-y-4">
              {!firebaseUser?.emailVerified && (
                <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#111111] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#68005F]" />
                    سجّل دخولك بجوجل لإرسال طلبك مباشرةً لصندوق إشعارات واعتماد المالك
                  </span>
                  {onRequireSignIn && (
                    <button
                      type="button"
                      onClick={onRequireSignIn}
                      className="px-3 py-1.5 rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer"
                    >
                      تسجيل الدخول
                    </button>
                  )}
                </div>
              )}

              <div>
                <h4 className="font-black text-sm text-[#68005F] mb-2.5">
                  1. اختر حجم الصينية والكمية:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TRAY_OPTIONS.map((opt) => {
                    const active = traySize === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTraySize(opt.id)}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                          active
                            ? 'basit-glass-btn-primary text-white border-[#F5B335] shadow-lg'
                            : 'bg-[#FFFFFF] border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
                        }`}
                      >
                        {opt.badgeAr && (
                          <span
                            className={`absolute -top-2.5 right-1/2 translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black shadow-xs ${
                              active
                                ? 'bg-[#F5B335] text-[#250027]'
                                : 'bg-amber-50 border border-amber-300 text-amber-900'
                            }`}
                          >
                            {opt.badgeAr}
                          </span>
                        )}
                        <span className="font-black text-xs block">{opt.titleAr}</span>
                        <span className={`text-[11px] block mt-0.5 ${active ? 'text-white/90' : 'text-[#4A4A4A]'}`}>
                          {opt.servingsAr}
                        </span>
                        <span className={`font-black text-sm block mt-2 ${active ? 'text-[#FFD966]' : 'text-[#68005F]'}`}>
                          {opt.priceEGP.toLocaleString()} ج.م
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Quantity & Subtotal */}
                <div className="mt-3 p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-[#111111]">عدد الصواني:</span>
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#D000A8]/25">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 rounded-lg bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/20 text-[#68005F] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center font-black text-sm tabular-nums text-[#68005F]">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(20, q + 1))}
                        className="w-7 h-7 rounded-lg bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/20 text-[#68005F] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-left">
                    <span className="text-[11px] font-bold text-[#4A4A4A] block">الإجمالي الفوري</span>
                    <span className="text-base font-black text-[#68005F] tabular-nums">
                      {totalEGP.toLocaleString()} ج.م
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Gateway Selection */}
              <div>
                <h4 className="font-black text-xs text-[#68005F] mb-2 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#68005F]" />
                  <span>2. طريقة الدفع المعتمدة:</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALLOWED_PAYMENTS.map((gw) => {
                    const selected = paymentMethod === gw.id;
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() => setPaymentMethod(gw.id)}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          selected
                            ? 'basit-glass-btn-primary text-white border-[#F5B335] shadow-sm'
                            : 'bg-[#FFFFFF] border-[#D000A8]/20 text-[#111111] hover:border-[#68005F]'
                        }`}
                      >
                        <span className="font-black text-[11px] block">{gw.labelAr}</span>
                        <span className={`text-[10px] block mt-0.5 ${selected ? 'text-[#FFD966] font-bold' : 'text-[#4A4A4A]'}`}>
                          {gw.hintAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-[#111111] block mb-1">اسم العميل / المسؤول:</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: م/ حمزة الهلالي"
                    value={reservationName}
                    onChange={(e) => setReservationName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#111111] block mb-1">رقم الهاتف:</label>
                  <input
                    type="tel"
                    required
                    placeholder="010xxxxxxxx"
                    value={reservationPhone}
                    onChange={(e) => setReservationPhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#111111] block mb-1">تاريخ التنفيذ / القعدة:</label>
                  <input
                    type="date"
                    value={reservedDate}
                    onChange={(e) => setReservedDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-[#111111] block mb-1">الموعد:</label>
                    <input
                      type="text"
                      value={reservationTime}
                      onChange={(e) => setReservationTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#111111] block mb-1">الأفراد:</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F]"
                    />
                  </div>
                </div>
              </div>

              <input
                type="text"
                placeholder="ملاحظات التجهيز أو العنوان (اختياري)..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-xs text-[#111111] placeholder:text-[#4A4A4A] outline-none focus:border-[#68005F]"
              />

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-w-[200px] py-3 px-4 rounded-2xl basit-glass-btn-primary disabled:opacity-60 text-white font-black text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>تأكيد الطلب وإشعار المالك ({totalEGP.toLocaleString()} ج.م)</span>
                </button>

                {onOpenInvoicePdf && (
                  <button
                    type="button"
                    onClick={() => handleOpenCamelInvoice()}
                    className="py-3 px-4 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/25 hover:border-[#68005F] text-[#68005F] font-black text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" />
                    <span>فاتورة الصنف PDF</span>
                  </button>
                )}

                <a
                  href="tel:01010430347"
                  className="px-3.5 py-3 rounded-2xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold hover:border-[#68005F] transition-colors flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4 text-[#68005F]" />
                  <span>اتصال</span>
                </a>
              </div>
            </form>
          ) : (
            <div className="p-6 text-center space-y-4 bg-[#FFFFFF] rounded-3xl border border-[#D000A8]/25">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black font-mono mb-2">
                  رقم الطلب: {confirmedOrderId}
                </span>
                <h4 className="font-black text-lg text-[#68005F]">
                  تم إرسال طلب الكبدة الجملي VIP بنجاح وسمّع في إشعارات المالك!
                </h4>
                <p className="text-xs text-[#111111] max-w-md mx-auto mt-1 leading-relaxed">
                  {selectedTray.titleAr} × {qty} — الإجمالي {totalEGP.toLocaleString()} ج.م · يمكنك الآن إصدار وتنزيل الفاتورة الفعلية للطلب.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {onOpenInvoicePdf && (
                  <button
                    type="button"
                    onClick={() => handleOpenCamelInvoice(confirmedOrderId)}
                    className="px-5 py-3 rounded-2xl basit-glass-btn-primary text-white font-black text-xs flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>إصدار وتنزيل فاتورة الكبدة الجملي PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderId(null);
                    onClose();
                  }}
                  className="px-4 py-3 rounded-2xl bg-white border border-[#D000A8]/25 text-[#111111] font-bold text-xs cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
