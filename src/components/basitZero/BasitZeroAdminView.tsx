import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldAlert,
  Store,
  AlertTriangle,
  Sparkles,
  History,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Plus,
} from 'lucide-react';
import type { BzDisputeStatus, BzVerificationStatus } from '../../types/basitZero';
import {
  decideBzAdminGrow,
  fetchBzAdminOverview,
  resolveBzDispute,
  reviewBzRestaurant,
  type BzAdminOverviewPayload,
} from '../../services/basitZeroService';

interface BasitZeroAdminViewProps {
  isOwnerAdmin: boolean;
  onOpenOwnerFinance: () => void;
  onReloadDiscovery: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const BasitZeroAdminView: React.FC<BasitZeroAdminViewProps> = ({
  isOwnerAdmin,
  onOpenOwnerFinance,
  onReloadDiscovery,
  onToast,
}) => {
  const [overview, setOverview] = useState<BzAdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'restaurants' | 'disputes' | 'grow' | 'audit'>('restaurants');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [disputeNotes, setDisputeNotes] = useState<Record<string, string>>({});
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(0);

  const loadOverview = useCallback(async () => {
    if (!isOwnerAdmin) return;
    setLoading(true);
    try {
      const data = await fetchBzAdminOverview();
      setOverview(data);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحميل لوحة حوكمة BASIT ZERO.');
    } finally {
      setLoading(false);
    }
  }, [isOwnerAdmin, onToast]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (!isOwnerAdmin) {
    return (
      <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
        <h3 className="text-sm font-black text-[#68005F]">
          لوحة الإدارة المركزية لـ BASIT ZERO مقيدة للمالك فقط
        </h3>
        <p className="text-xs text-[#111111]">
          يجب تسجيل الدخول بحساب المالك المعتمد للوصول إلى اعتماد المطاعم، الفصل في النزاعات، ومراقبة الحسابات المنفصلة.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 3 STRICTLY SEPARATED FINANCIAL TOTALS */}
      {overview && (
        <div className="space-y-2.5">
          <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl text-[#111111] p-3.5 space-y-2">
            <div className="text-[11px] font-black text-[#68005F]">
              الفصل المالي والمحاسبي الصارم (3 دفاتر منفصلة تماماً)
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 flex items-center justify-between">
                <div>
                  <div className="font-black text-[#68005F]">
                    1. مبيعات الطلبات المباشرة للمطاعم (Direct GMV)
                  </div>
                  <div className="text-[10.5px] text-[#4A4A4A]">
                    عمولة باسط المحصلة من العملاء/المطاعم: {overview.financialSeparation.totalOrderCommissionsEGP} ج.م (0% حصرياً)
                  </div>
                </div>
                <div className="text-sm font-black text-[#111111] tabular-nums">
                  {overview.financialSeparation.directRestaurantGmvEGP} ج.م
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 flex items-center justify-between">
                <div>
                  <div className="font-black text-[#68005F]">
                    2. إيرادات ومصروفات خدمات BASIT ZERO
                  </div>
                  <div className="text-[10.5px] text-[#4A4A4A]">
                    إيراد خدمات النمو {overview.financialSeparation.basitZeroServiceRevenuesEGP} − مصروفات{' '}
                    {overview.financialSeparation.basitZeroExpensesEGP} ج.م
                  </div>
                </div>
                <div className="text-sm font-black tabular-nums text-[#68005F]">
                  {overview.financialSeparation.basitZeroNetServicesEGP} ج.م
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-black text-[#68005F]">
                    3. حسابات توريد الإعاشة والشركات الأساسية في باسط
                  </div>
                  <div className="text-[10.5px] text-[#4A4A4A]">
                    معزولة كلياً عن طلبات المطاعم وإيرادات BASIT ZERO
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenOwnerFinance}
                  className="px-2.5 py-1.5 rounded-lg basit-glass-btn-primary text-white text-[10px] font-black cursor-pointer shrink-0"
                >
                  فتح مالية باسط
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white border border-[#D000A8]/22 shadow-sm">
        {[
          { id: 'restaurants', label: 'المطاعم', icon: Store },
          { id: 'disputes', label: 'النزاعات', icon: AlertTriangle },
          { id: 'grow', label: 'GROW', icon: Sparkles },
          { id: 'audit', label: 'التدقيق', icon: History },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`min-h-[42px] rounded-xl text-[10.5px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                tab === t.id
                  ? 'basit-glass-btn-primary text-white'
                  : 'text-[#111111] hover:text-[#68005F]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading && !overview ? (
        <div className="p-6 text-center text-xs font-bold text-[#68005F]">
          جاري تحميل بيانات الحوكمة...
        </div>
      ) : overview ? (
        <>
          {/* 1. RESTAURANTS APPROVAL & MODERATION */}
          {tab === 'restaurants' && (
            <div className="space-y-2.5">
              {overview.restaurants.length === 0 ? (
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-4 text-center text-xs text-[#111111]">
                  لا توجد مطاعم مسجلة للمراجعة حتى الآن.
                </div>
              ) : (
                overview.restaurants.map((rest) => (
                  <div key={rest.restaurantId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-[#111111]">
                          {rest.nameAr}
                        </div>
                        <div className="text-[11px] text-[#4A4A4A]">
                          {rest.ownerName} · {rest.city} · ترخيص {rest.licenseRef}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black">
                        {rest.verificationStatus}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={reviewNotes[rest.restaurantId] || ''}
                      onChange={(e) =>
                        setReviewNotes((p) => ({ ...p, [rest.restaurantId]: e.target.value }))
                      }
                      placeholder="ملاحظة المراجعة أو سبب الإجراء..."
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                    />

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { status: 'approved', label: 'اعتماد ونشر', cls: 'basit-glass-btn-primary text-white', icon: CheckCircle2 },
                          { status: 'needs_info', label: 'طلب استكمال', cls: 'bg-amber-50 border border-amber-300 text-amber-900', icon: AlertTriangle },
                          { status: 'suspended', label: 'إيقاف مؤقت', cls: 'bg-slate-100 border border-slate-300 text-slate-900', icon: PauseCircle },
                          { status: 'rejected', label: 'رفض', cls: 'bg-rose-600 text-white', icon: XCircle },
                        ] as Array<{ status: BzVerificationStatus; label: string; cls: string; icon: React.FC<{ className?: string }> }>
                      ).map((act) => {
                        const Icon = act.icon;
                        return (
                          <button
                            key={act.status}
                            type="button"
                            onClick={async () => {
                              try {
                                await reviewBzRestaurant(
                                  rest.restaurantId,
                                  act.status,
                                  reviewNotes[rest.restaurantId] || `تحديث إداري: ${act.label}`
                                );
                                await Promise.all([loadOverview(), onReloadDiscovery()]);
                                onToast(`تم تحديث حالة ${rest.nameAr} إلى ${act.label}`);
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'تعذر التحديث.');
                              }
                            }}
                            className={`min-h-[36px] px-2.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer ${act.cls}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{act.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 2. DISPUTES RESOLUTION */}
          {tab === 'disputes' && (
            <div className="space-y-2.5">
              {overview.disputes.length === 0 ? (
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-4 text-center text-xs text-[#111111]">
                  لا توجد نزاعات مفتوحة.
                </div>
              ) : (
                overview.disputes.map((dsp) => (
                  <div key={dsp.disputeId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2">
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10.5px] font-black text-[#68005F]" dir="ltr">
                          {dsp.disputeId} · {dsp.orderId}
                        </div>
                        <div className="text-xs font-black text-[#111111]">
                          {dsp.restaurantNameAr} — {dsp.reason}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black h-fit">
                        {dsp.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#111111]">{dsp.details}</p>
                    <input
                      type="text"
                      value={disputeNotes[dsp.disputeId] || ''}
                      onChange={(e) =>
                        setDisputeNotes((p) => ({ ...p, [dsp.disputeId]: e.target.value }))
                      }
                      placeholder="قرار الفصل في النزاع ومبرراته..."
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { status: 'resolved_restaurant', label: 'لصالح المطعم' },
                          { status: 'resolved_customer', label: 'لصالح العميل' },
                          { status: 'closed', label: 'إغلاق نهائي' },
                        ] as Array<{ status: BzDisputeStatus; label: string }>
                      ).map((act) => (
                        <button
                          key={act.status}
                          type="button"
                          onClick={async () => {
                            try {
                              await resolveBzDispute(
                                dsp.disputeId,
                                act.status,
                                disputeNotes[dsp.disputeId] || act.label
                              );
                              await Promise.all([loadOverview(), onReloadDiscovery()]);
                              onToast('تم توثيق قرار الفصل في النزاع.');
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'تعذر الفصل.');
                            }
                          }}
                          className="min-h-[36px] px-3 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer"
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. GROW APPROVALS & BASIT ZERO EXPENSES */}
          {tab === 'grow' && (
            <div className="space-y-3">
              {/* Record BASIT ZERO Service Expense */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await decideBzAdminGrow('expense', `exp_${Date.now()}`, 'recorded', {
                      restaurantId: 'platform_global',
                      descriptionAr: expDesc,
                      amountEGP: expAmount,
                    });
                    setExpDesc('');
                    setExpAmount(0);
                    await loadOverview();
                    onToast('تم تسجيل مصروف تشغيل BASIT ZERO في السجل المستقل.');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'تعذر تسجيل المصروف.');
                  }
                }}
                className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2"
              >
                <div className="text-xs font-black text-[#68005F]">
                  تسجيل مصروف تشغيلي خاص بخدمات BASIT ZERO
                </div>
                <div className="grid grid-cols-[1fr_100px] gap-2">
                  <input
                    type="text"
                    required
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="وصف المصروف (تصوير، استضافة، حملة...)"
                    className="min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={expAmount || ''}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    placeholder="المبلغ"
                    className="min-h-[38px] px-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[38px] rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة مصروف BASIT ZERO</span>
                </button>
              </form>

              {/* Campaigns */}
              {overview.campaigns.map((c) => (
                <div key={c.campaignId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-2">
                  <div className="flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black text-[#111111]">{c.titleAr}</div>
                      <div className="text-[11px] text-[#4A4A4A]">
                        {c.restaurantNameAr} · {c.budgetEGP} ج.م · فاتورة {c.invoiceNumber}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black h-fit">
                      {c.approvalStatus}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await decideBzAdminGrow('campaign', c.campaignId, 'active');
                          await Promise.all([loadOverview(), onReloadDiscovery()]);
                          onToast('تم تفعيل الحملة.');
                        } catch (err) {
                          onToast(err instanceof Error ? err.message : 'تعذر تفعيل الحملة.');
                        }
                      }}
                      className="min-h-[34px] px-3 rounded-lg basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer"
                    >
                      تفعيل
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await decideBzAdminGrow('campaign', c.campaignId, 'paused');
                          await loadOverview();
                          onToast('تم إيقاف الحملة مؤقتاً.');
                        } catch (err) {
                          onToast(err instanceof Error ? err.message : 'تعذر إيقاف الحملة.');
                        }
                      }}
                      className="min-h-[34px] px-3 rounded-lg bg-[#FFFFFF] border border-[#D000A8]/25 text-[#111111] text-[11px] font-black cursor-pointer"
                    >
                      إيقاف
                    </button>
                  </div>
                </div>
              ))}

              {/* Business B2B Contracts */}
              {overview.businessContracts.map((bc) => (
                <div key={bc.contractId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-2">
                  <div className="flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black text-[#111111]">عقد BASIT BUSINESS — {bc.entityClientName}</div>
                      <div className="text-[11px] text-[#4A4A4A]">
                        {bc.restaurantNameAr} · {bc.monthlyMealsTarget} وجبة/شهر · {bc.contractValueEGP} ج.م
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black h-fit">
                      {bc.contractStatus}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await decideBzAdminGrow('business_contract', bc.contractId, 'active');
                        await loadOverview();
                        onToast('تم اعتماد ربط العقد في BASIT BUSINESS.');
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'تعذر اعتماد العقد.');
                      }
                    }}
                    className="min-h-[34px] px-3 rounded-lg basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer"
                  >
                    اعتماد عقد B2B المنفصل
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 4. IMMUTABLE AUDIT LOG */}
          {tab === 'audit' && (
            <div className="space-y-2">
              {overview.auditLogs.slice(0, 60).map((log) => (
                <div key={log.logId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between font-black text-[#68005F]">
                    <span>{log.actionAr}</span>
                    <span dir="ltr" className="text-[10px] text-[#4A4A4A]">
                      {log.createdAt.slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                  <div className="text-[#111111]">{log.details}</div>
                  <div className="text-[10px] text-[#4A4A4A]">
                    الجهة: {log.actorRole} · {log.actorUid}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};
