import React, { useCallback, useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Send,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import type {
  BzDispute,
  BzDisputeStatus,
  BzOrder,
  BzReportReconciliationStatus,
  BzRestaurant,
} from '../../types/basitZero';
import {
  fetchBzRestaurantPortal,
  openBzDispute,
  updateBzReportStatus,
  type BzPortalPayload,
} from '../../services/basitZeroService';

interface BasitZeroReportsDisputesViewProps {
  myRestaurants: BzRestaurant[];
  myCustomerOrders: BzOrder[];
  myDisputes: BzDispute[];
  selectedRestaurantId: string | null;
  onSelectRestaurantId: (id: string) => void;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onReloadDiscovery: () => Promise<void>;
  onToast: (msg: string) => void;
}

const REPORT_STATUS_LABELS: Record<BzReportReconciliationStatus, { label: string; cls: string }> = {
  open_for_review: { label: 'مفتوح للمراجعة (12 ساعة)', cls: 'bg-[#FAF9FB] border border-[#D000A8]/25 text-[#68005F]' },
  reconciled_confirmed: { label: 'تمت المطابقة والتأكيد', cls: 'bg-emerald-50 border border-emerald-200 text-emerald-800' },
  disputed: { label: 'مُعترض عليه / قيد التدقيق', cls: 'bg-rose-50 border border-rose-200 text-rose-800' },
  under_review: { label: 'قيد المراجعة الإدارية', cls: 'bg-amber-50 border border-amber-200 text-amber-800' },
  resolved: { label: 'مغلق ومُسوّى إدارياً', cls: 'bg-white border border-neutral-200 text-[#111111]' },
};

const DISPUTE_STATUS_LABELS: Record<BzDisputeStatus, { label: string; cls: string }> = {
  open: { label: 'مفتوح', cls: 'bg-rose-50 border border-rose-200 text-rose-800' },
  under_review: { label: 'قيد المراجعة', cls: 'bg-amber-50 border border-amber-200 text-amber-800' },
  resolved_restaurant: { label: 'حُسم لصالح المطعم', cls: 'bg-emerald-50 border border-emerald-200 text-emerald-800' },
  resolved_customer: { label: 'حُسم لصالح العميل', cls: 'bg-[#FAF9FB] border border-[#D000A8]/25 text-[#68005F]' },
  closed: { label: 'مغلق', cls: 'bg-white border border-neutral-200 text-[#111111]' },
};

export const BasitZeroReportsDisputesView: React.FC<BasitZeroReportsDisputesViewProps> = ({
  myRestaurants,
  myCustomerOrders,
  myDisputes,
  selectedRestaurantId,
  onSelectRestaurantId,
  isAuthenticated,
  onRequireAuth,
  onReloadDiscovery,
  onToast,
}) => {
  const activeRestId = selectedRestaurantId || myRestaurants[0]?.restaurantId || null;
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [portal, setPortal] = useState<BzPortalPayload | null>(null);
  const [loading, setLoading] = useState(false);

  // Dispute form state
  const [orderIdInput, setOrderIdInput] = useState('');
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [evidenceRef, setEvidenceRef] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const loadPortalReport = useCallback(async () => {
    if (!activeRestId || !isAuthenticated) return;
    setLoading(true);
    try {
      const data = await fetchBzRestaurantPortal(activeRestId, reportDate);
      setPortal(data);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحميل التقرير اليومي.');
    } finally {
      setLoading(false);
    }
  }, [activeRestId, isAuthenticated, reportDate, onToast]);

  useEffect(() => {
    void loadPortalReport();
  }, [loadPortalReport]);

  const selectableOrders = portal?.orders.length ? portal.orders : myCustomerOrders;
  const displayedDisputes = portal?.disputes.length ? portal.disputes : myDisputes;

  if (!isAuthenticated) {
    return (
      <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-3">
        <FileSpreadsheet className="w-8 h-8 text-[#68005F] mx-auto" />
        <p className="text-xs font-bold text-[#111111]">
          سجّل الدخول بحساب باسط للاطلاع على تقارير مبيعاتك ومطابقة التحصيل أو فتح ومتابعة النزاعات.
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
        >
          تسجيل الدخول
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Restaurant Daily Sales & Collection Reconciliation Report */}
      {activeRestId && myRestaurants.length > 0 && (
        <div className="space-y-3">
          <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>تقرير المبيعات اليومي ومطابقة التحصيل (عمولة 0% — ليس تسوية مالية)</span>
            </div>
            <p className="text-[11px] font-medium text-[#111111] leading-relaxed">
              تُحتسب المبيعات فقط من الطلبات المسلمة فعلياً؛ الطلبات الملغاة أو المرفوضة أو غير المكتملة مستبعدة تماماً وتُعرض منفصلة للمراجعة.
            </p>
          </div>

          {/* Restaurant & Date Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={activeRestId}
              onChange={(e) => onSelectRestaurantId(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-black focus:outline-none focus:border-[#68005F]"
            >
              {myRestaurants.map((r) => (
                <option key={r.restaurantId} value={r.restaurantId}>
                  {r.nameAr}
                </option>
              ))}
            </select>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-[#68005F] absolute start-3 pointer-events-none" />
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full min-h-[42px] ps-9 pe-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-black focus:outline-none focus:border-[#68005F]"
              />
            </div>
          </div>

          {loading && !portal ? (
            <div className="p-5 text-center text-xs font-bold text-[#68005F]">
              جاري إعداد التقرير اليومي...
            </div>
          ) : portal ? (
            <>
              {/* Report Status & 12h Operational Review Window */}
              {(() => {
                const st = REPORT_STATUS_LABELS[portal.dailyReport.reconciliationStatus];
                return (
                  <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${st.cls}`}>
                        {st.label}
                      </span>
                      <span className="text-[10.5px] font-bold text-[#111111] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#68005F]" />
                        نهاية نافذة المراجعة (12س):{' '}
                        <span dir="ltr" className="text-[#68005F]">{portal.dailyReport.reviewWindowEndsAt.slice(0, 16).replace('T', ' ')}</span>
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#111111] bg-[#FAF9F6] border border-[#D000A8]/18 p-2 rounded-xl">
                      نافذة الـ 12 ساعة مخصصة لتنظيم المراجعة اليومية فقط ولا تُسقط حق التصحيح أو الاعتراض أو الحقوق القانونية لأي طرف.
                    </p>
                  </div>
                );
              })()}

              {/* Summary Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-[#4A4A4A]">مبيعات المسلمة فقط (100% للمطعم)</div>
                  <div className="text-lg font-black text-[#68005F] tabular-nums">
                    {portal.dailyReport.deliveredSalesEGP} ج.م
                  </div>
                  <div className="text-[10px] text-[#4A4A4A]">
                    {portal.dailyReport.deliveredCount} طلب مسلم من أصل {portal.dailyReport.totalOrdersCount}
                  </div>
                </div>

                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-[#4A4A4A]">ملغاة / مرفوضة (مستبعدة)</div>
                  <div className="text-lg font-black text-rose-700 tabular-nums">
                    {portal.dailyReport.cancelledOrIncompleteValueEGP} ج.م
                  </div>
                  <div className="text-[10px] text-[#4A4A4A]">
                    ملغى: {portal.dailyReport.cancelledCount} · مرفوض: {portal.dailyReport.rejectedCount}
                  </div>
                </div>

                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-[#4A4A4A]">تحصيل كاش مسجل</div>
                  <div className="text-base font-black text-[#111111] tabular-nums">
                    {portal.dailyReport.cashRecordedEGP} ج.م
                  </div>
                </div>

                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-[#4A4A4A]">تحصيل إلكتروني مسجل</div>
                  <div className="text-base font-black text-[#68005F] tabular-nums">
                    {portal.dailyReport.electronicRecordedEGP} ج.م
                  </div>
                </div>
              </div>

              {/* Weekly & Monthly Rollups */}
              <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-black text-[#68005F]">
                  <TrendingUp className="w-4 h-4" />
                  <span>التجميع الدوري (المسلمة فقط):</span>
                </div>
                <div className="flex flex-wrap gap-3 font-bold text-[#111111] tabular-nums text-[11px]">
                  <span>
                    أسبوعياً: {portal.aggregations.weeklyDeliveredSalesEGP} ج.م ({portal.aggregations.weeklyDeliveredCount})
                  </span>
                  <span>
                    شهرياً: {portal.aggregations.monthlyDeliveredSalesEGP} ج.م ({portal.aggregations.monthlyDeliveredCount})
                  </span>
                </div>
              </div>

              {/* Reconciliation Confirmation Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await updateBzReportStatus(
                        portal.restaurant.restaurantId,
                        reportDate,
                        'reconciled_confirmed'
                      );
                      await loadPortalReport();
                      onToast('تم تأكيد مطابقة التقرير اليومي.');
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : 'تعذر التحديث.');
                    }
                  }}
                  className="min-h-[42px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تأكيد مطابقة اليوم</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await updateBzReportStatus(portal.restaurant.restaurantId, reportDate, 'disputed');
                      await loadPortalReport();
                      onToast('تم تسجيل اعتراض على مطابقة اليوم للمراجعة.');
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : 'تعذر التحديث.');
                    }
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>اعتراض / طلب مراجعة</span>
                </button>
              </div>

              {/* Daily Orders Breakdown Rows */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-[#68005F]">
                  تفصيل طلبات اليوم ({portal.dailyReport.rows.length})
                </h4>
                {portal.dailyReport.rows.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D000A8]/30 bg-white p-4 text-center text-xs text-[#4A4A4A]">
                    لا توجد طلبات مسجلة في تاريخ {reportDate}.
                  </div>
                ) : (
                  portal.dailyReport.rows.map((row) => (
                    <div key={row.orderId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-black text-[#68005F]" dir="ltr">
                          {row.orderId} · {row.time}
                        </span>
                        <span className="font-black text-[#111111] tabular-nums">
                          {row.totalEGP} ج.م
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#111111]">
                        {row.customerDisplay} — {row.itemsSummary}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-[#4A4A4A]">
                        <span>
                          أصناف {row.subtotalEGP} + توصيل {row.deliveryFeeEGP} · حالة: {row.status}
                        </span>
                        <span>
                          تحصيل: {row.collectionStatus} (
                          {row.proofVerifiedStatus === 'external_verified'
                            ? 'موثق خارجياً'
                            : row.proofVerifiedStatus === 'restaurant_declared'
                              ? 'تصريح المطعم'
                              : 'غير مسجل'}
                          )
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Disputes & Evidence Section */}
      <div className="space-y-3 pt-2 border-t border-[#D000A8]/20">
        <div className="flex items-center gap-2 text-sm font-black text-[#68005F]">
          <ShieldCheck className="w-4 h-4" />
          <span>سجل النزاعات والأدلة</span>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSubmittingDispute(true);
            try {
              await openBzDispute({
                orderId: orderIdInput.trim(),
                reason: reason.trim(),
                details: details.trim(),
                evidenceRef: evidenceRef.trim(),
              });
              setOrderIdInput('');
              setReason('');
              setDetails('');
              setEvidenceRef('');
              await Promise.all([loadPortalReport(), onReloadDiscovery()]);
              onToast('تم فتح النزاع وتوثيقه في سجل المراجعة.');
            } catch (err) {
              onToast(err instanceof Error ? err.message : 'تعذر فتح النزاع.');
            } finally {
              setSubmittingDispute(false);
            }
          }}
          className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2"
        >
          <div className="text-xs font-black text-[#68005F]">
            فتح نزاع أو اعتراض على طلب
          </div>

          {selectableOrders.length > 0 && (
            <select
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              className="w-full min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold focus:outline-none focus:border-[#68005F]"
            >
              <option value="">اختر رقم الطلب أو اكتبه بالأسفل</option>
              {selectableOrders.map((o) => (
                <option key={o.orderId} value={o.orderId}>
                  {o.orderId} — {o.restaurantNameAr} ({o.totalEGP} ج.م)
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            required
            dir="ltr"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="رقم الطلب (مثال: BZO_...)"
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-mono focus:outline-none focus:border-[#68005F]"
          />
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="سبب النزاع (فرق تحصيل، تأخير، نقص طلب...)"
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
          />
          <textarea
            required
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="تفاصيل الحالة والوقائع..."
            className="w-full p-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
          />
          <input
            type="text"
            value={evidenceRef}
            onChange={(e) => setEvidenceRef(e.target.value)}
            placeholder="مرجع إثبات أو إيصال أو ملاحظة موثقة (اختياري)"
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
          />
          <button
            type="submit"
            disabled={submittingDispute}
            className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{submittingDispute ? 'جاري الإرسال...' : 'تسجيل النزاع بالمستندات'}</span>
          </button>
        </form>

        {/* Disputes Timeline List */}
        {displayedDisputes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D000A8]/30 bg-white p-4 text-center text-xs text-[#4A4A4A]">
            لا توجد نزاعات مسجلة لحسابك حالياً.
          </div>
        ) : (
          <div className="space-y-2.5">
            {displayedDisputes.map((dsp) => {
              const dst = DISPUTE_STATUS_LABELS[dsp.status];
              return (
                <div key={dsp.disputeId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10.5px] font-black text-[#68005F]" dir="ltr">
                        {dsp.disputeId} · {dsp.orderId}
                      </div>
                      <div className="text-xs font-black text-[#111111]">
                        {dsp.reason}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${dst.cls}`}>
                      {dst.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#111111]">{dsp.details}</p>
                  {dsp.evidenceRef && (
                    <div className="text-[10.5px] font-bold text-[#68005F]">
                      الإثبات المرفق: {dsp.evidenceRef}
                    </div>
                  )}
                  {dsp.resolutionNote && (
                    <div className="p-2 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/25 text-[11px] font-bold text-[#68005F]">
                      قرار الإدارة: {dsp.resolutionNote}
                    </div>
                  )}
                  <div className="space-y-1 pt-1 border-t border-[#D000A8]/15">
                    {dsp.history.map((h, i) => (
                      <div key={i} className="text-[10px] text-[#4A4A4A] flex justify-between gap-2">
                        <span>
                          {h.actionAr} ({h.actorRole})
                        </span>
                        <span dir="ltr">{h.timestamp.slice(0, 16).replace('T', ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
