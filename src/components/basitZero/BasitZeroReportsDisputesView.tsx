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
  open_for_review: { label: 'مفتوح للمراجعة (12 ساعة)', cls: 'bg-sky-100 text-sky-900' },
  reconciled_confirmed: { label: 'تمت المطابقة والتأكيد', cls: 'bg-emerald-100 text-emerald-900' },
  disputed: { label: 'مُعترض عليه / قيد التدقيق', cls: 'bg-rose-100 text-rose-900' },
  under_review: { label: 'قيد المراجعة الإدارية', cls: 'bg-amber-100 text-amber-900' },
  resolved: { label: 'مغلق ومُسوّى إدارياً', cls: 'bg-slate-200 text-slate-900' },
};

const DISPUTE_STATUS_LABELS: Record<BzDisputeStatus, { label: string; cls: string }> = {
  open: { label: 'مفتوح', cls: 'bg-rose-100 text-rose-900' },
  under_review: { label: 'قيد المراجعة', cls: 'bg-amber-100 text-amber-900' },
  resolved_restaurant: { label: 'حُسم لصالح المطعم', cls: 'bg-emerald-100 text-emerald-900' },
  resolved_customer: { label: 'حُسم لصالح العميل', cls: 'bg-indigo-100 text-indigo-900' },
  closed: { label: 'مغلق', cls: 'bg-slate-200 text-slate-800' },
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
      <div className="basit-royale-card rounded-3xl p-5 text-center space-y-3">
        <FileSpreadsheet className="w-8 h-8 text-[#FFD966] mx-auto" />
        <p className="text-xs font-bold text-white/85">
          سجّل الدخول بحساب باسط للاطلاع على تقارير مبيعاتك ومطابقة التحصيل أو فتح ومتابعة النزاعات.
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-xs font-black cursor-pointer"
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
          <div className="basit-royale-card rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-black text-[#FFD966]">
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>تقرير المبيعات اليومي ومطابقة التحصيل (عمولة 0% — ليس تسوية مالية)</span>
            </div>
            <p className="text-[11px] font-medium text-white/85 leading-relaxed">
              تُحتسب المبيعات فقط من الطلبات المسلمة فعلياً؛ الطلبات الملغاة أو المرفوضة أو غير المكتملة مستبعدة تماماً وتُعرض منفصلة للمراجعة.
            </p>
          </div>

          {/* Restaurant & Date Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={activeRestId}
              onChange={(e) => onSelectRestaurantId(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/65 text-white text-xs font-black focus:outline-none focus:border-[#FFD966]"
            >
              {myRestaurants.map((r) => (
                <option key={r.restaurantId} value={r.restaurantId}>
                  {r.nameAr}
                </option>
              ))}
            </select>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-[#FFD966] absolute start-3 pointer-events-none" />
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full min-h-[42px] ps-9 pe-3 rounded-xl bg-[#38003C] border border-[#F5B335]/65 text-white text-xs font-black focus:outline-none focus:border-[#FFD966]"
              />
            </div>
          </div>

          {loading && !portal ? (
            <div className="p-5 text-center text-xs font-bold text-[#FFD966]">
              جاري إعداد التقرير اليومي...
            </div>
          ) : portal ? (
            <>
              {/* Report Status & 12h Operational Review Window */}
              {(() => {
                const st = REPORT_STATUS_LABELS[portal.dailyReport.reconciliationStatus];
                return (
                  <div className="basit-royale-card rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${st.cls}`}>
                        {st.label}
                      </span>
                      <span className="text-[10.5px] font-bold text-white/85 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#FFD966]" />
                        نهاية نافذة المراجعة (12س):{' '}
                        <span dir="ltr" className="text-[#FFD966]">{portal.dailyReport.reviewWindowEndsAt.slice(0, 16).replace('T', ' ')}</span>
                      </span>
                    </div>
                    <p className="text-[10.5px] text-white/85 bg-[#38003C] border border-[#F5B335]/40 p-2 rounded-xl">
                      نافذة الـ 12 ساعة مخصصة لتنظيم المراجعة اليومية فقط ولا تُسقط حق التصحيح أو الاعتراض أو الحقوق القانونية لأي طرف.
                    </p>
                  </div>
                );
              })()}

              {/* Summary Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="basit-royale-card rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-white/80">مبيعات المسلمة فقط (100% للمطعم)</div>
                  <div className="text-lg font-black text-[#FFD966] tabular-nums">
                    {portal.dailyReport.deliveredSalesEGP} ج.م
                  </div>
                  <div className="text-[10px] text-white/75">
                    {portal.dailyReport.deliveredCount} طلب مسلم من أصل {portal.dailyReport.totalOrdersCount}
                  </div>
                </div>

                <div className="basit-royale-card rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-white/80">ملغاة / مرفوضة (مستبعدة)</div>
                  <div className="text-lg font-black text-rose-300 tabular-nums">
                    {portal.dailyReport.cancelledOrIncompleteValueEGP} ج.م
                  </div>
                  <div className="text-[10px] text-white/75">
                    ملغى: {portal.dailyReport.cancelledCount} · مرفوض: {portal.dailyReport.rejectedCount}
                  </div>
                </div>

                <div className="basit-royale-card rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-white/80">تحصيل كاش مسجل</div>
                  <div className="text-base font-black text-white tabular-nums">
                    {portal.dailyReport.cashRecordedEGP} ج.م
                  </div>
                </div>

                <div className="basit-royale-card rounded-2xl p-3">
                  <div className="text-[10.5px] font-bold text-white/80">تحصيل إلكتروني مسجل</div>
                  <div className="text-base font-black text-[#FFD966] tabular-nums">
                    {portal.dailyReport.electronicRecordedEGP} ج.م
                  </div>
                </div>
              </div>

              {/* Weekly & Monthly Rollups */}
              <div className="basit-royale-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-black text-[#FFD966]">
                  <TrendingUp className="w-4 h-4" />
                  <span>التجميع الدوري (المسلمة فقط):</span>
                </div>
                <div className="flex flex-wrap gap-3 font-bold text-white tabular-nums text-[11px]">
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
                  className="min-h-[42px] px-4 rounded-xl basit-glass-btn-primary text-white border border-[#FFD966]/70 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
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
                  className="min-h-[42px] px-4 rounded-xl bg-rose-950/70 border border-rose-400/60 text-rose-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>اعتراض / طلب مراجعة</span>
                </button>
              </div>

              {/* Daily Orders Breakdown Rows */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-white">
                  تفصيل طلبات اليوم ({portal.dailyReport.rows.length})
                </h4>
                {portal.dailyReport.rows.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#F5B335]/50 bg-[#38003C]/70 p-4 text-center text-xs text-white/80">
                    لا توجد طلبات مسجلة في تاريخ {reportDate}.
                  </div>
                ) : (
                  portal.dailyReport.rows.map((row) => (
                    <div key={row.orderId} className="basit-royale-card rounded-2xl p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-black text-[#FFD966]" dir="ltr">
                          {row.orderId} · {row.time}
                        </span>
                        <span className="font-black text-white tabular-nums">
                          {row.totalEGP} ج.م
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-white/90">
                        {row.customerDisplay} — {row.itemsSummary}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-white/75">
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
      <div className="space-y-3 pt-2 border-t border-[#F5B335]/40">
        <div className="flex items-center gap-2 text-sm font-black text-[#FFD966]">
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
          className="basit-royale-card rounded-2xl p-3.5 space-y-2"
        >
          <div className="text-xs font-black text-white">
            فتح نزاع أو اعتراض على طلب
          </div>

          {selectableOrders.length > 0 && (
            <select
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white text-xs font-bold focus:outline-none focus:border-[#FFD966]"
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
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white placeholder:text-white/55 text-xs font-mono focus:outline-none focus:border-[#FFD966]"
          />
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="سبب النزاع (فرق تحصيل، تأخير، نقص طلب...)"
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white placeholder:text-white/55 text-xs font-bold focus:outline-none focus:border-[#FFD966]"
          />
          <textarea
            required
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="تفاصيل الحالة والوقائع..."
            className="w-full p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white placeholder:text-white/55 text-xs focus:outline-none focus:border-[#FFD966]"
          />
          <input
            type="text"
            value={evidenceRef}
            onChange={(e) => setEvidenceRef(e.target.value)}
            placeholder="مرجع إثبات أو إيصال أو ملاحظة موثقة (اختياري)"
            className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white placeholder:text-white/55 text-xs focus:outline-none focus:border-[#FFD966]"
          />
          <button
            type="submit"
            disabled={submittingDispute}
            className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{submittingDispute ? 'جاري الإرسال...' : 'تسجيل النزاع بالمستندات'}</span>
          </button>
        </form>

        {/* Disputes Timeline List */}
        {displayedDisputes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#F5B335]/50 bg-[#38003C]/70 p-4 text-center text-xs text-white/80">
            لا توجد نزاعات مسجلة لحسابك حالياً.
          </div>
        ) : (
          <div className="space-y-2.5">
            {displayedDisputes.map((dsp) => {
              const dst = DISPUTE_STATUS_LABELS[dsp.status];
              return (
                <div key={dsp.disputeId} className="basit-royale-card rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10.5px] font-black text-[#FFD966]" dir="ltr">
                        {dsp.disputeId} · {dsp.orderId}
                      </div>
                      <div className="text-xs font-black text-white">
                        {dsp.reason}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${dst.cls}`}>
                      {dst.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/80">{dsp.details}</p>
                  {dsp.evidenceRef && (
                    <div className="text-[10.5px] font-bold text-[#FFD966]">
                      الإثبات المرفق: {dsp.evidenceRef}
                    </div>
                  )}
                  {dsp.resolutionNote && (
                    <div className="p-2 rounded-xl bg-[#4A004F] border border-[#FFD966]/70 text-[11px] font-bold text-[#FFD966]">
                      قرار الإدارة: {dsp.resolutionNote}
                    </div>
                  )}
                  <div className="space-y-1 pt-1 border-t border-[#F5B335]/30">
                    {dsp.history.map((h, i) => (
                      <div key={i} className="text-[10px] text-white/75 flex justify-between gap-2">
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
