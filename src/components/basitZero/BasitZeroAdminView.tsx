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
      <div className="basit-pearl-card rounded-3xl p-5 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
        <h3 className="text-sm font-black text-[#1F1F24] dark:text-white">
          لوحة الإدارة المركزية لـ BASIT ZERO مقيدة للمالك فقط
        </h3>
        <p className="text-xs text-[#5C5C66]">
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
          <div className="rounded-2xl bg-[#4F0C36] text-white p-3.5 space-y-2">
            <div className="text-[11px] font-black text-[#E5B869]">
              الفصل المالي والمحاسبي الصارم (3 دفاتر منفصلة تماماً)
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="rounded-xl bg-white/10 p-2.5 flex items-center justify-between">
                <div>
                  <div className="font-black text-emerald-300">
                    1. مبيعات الطلبات المباشرة للمطاعم (Direct GMV)
                  </div>
                  <div className="text-[10.5px] text-white/80">
                    عمولة باسط المحصلة من العملاء/المطاعم: {overview.financialSeparation.totalOrderCommissionsEGP} ج.م (0% حصرياً)
                  </div>
                </div>
                <div className="text-sm font-black tabular-nums">
                  {overview.financialSeparation.directRestaurantGmvEGP} ج.م
                </div>
              </div>

              <div className="rounded-xl bg-white/10 p-2.5 flex items-center justify-between">
                <div>
                  <div className="font-black text-[#E5B869]">
                    2. إيرادات ومصروفات خدمات BASIT ZERO
                  </div>
                  <div className="text-[10.5px] text-white/80">
                    إيراد خدمات النمو {overview.financialSeparation.basitZeroServiceRevenuesEGP} − مصروفات{' '}
                    {overview.financialSeparation.basitZeroExpensesEGP} ج.م
                  </div>
                </div>
                <div className="text-sm font-black tabular-nums text-[#E5B869]">
                  {overview.financialSeparation.basitZeroNetServicesEGP} ج.م
                </div>
              </div>

              <div className="rounded-xl bg-white/10 p-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-black text-sky-300">
                    3. حسابات توريد الإعاشة والشركات الأساسية في باسط
                  </div>
                  <div className="text-[10.5px] text-white/80">
                    معزولة كلياً عن طلبات المطاعم وإيرادات BASIT ZERO
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenOwnerFinance}
                  className="px-2.5 py-1.5 rounded-lg bg-white text-[#1F1F24] text-[10px] font-black cursor-pointer shrink-0"
                >
                  فتح مالية باسط
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#F9F9FB] dark:bg-[#4F0C36] border border-[#ECECF2]">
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
                  ? 'bg-[linear-gradient(135deg,#D41872,#8F0E54,#4F0C36)] text-white'
                  : 'text-[#5C5C66]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading && !overview ? (
        <div className="p-6 text-center text-xs font-bold text-[#D41872]">
          جاري تحميل بيانات الحوكمة...
        </div>
      ) : overview ? (
        <>
          {/* 1. RESTAURANTS APPROVAL & MODERATION */}
          {tab === 'restaurants' && (
            <div className="space-y-2.5">
              {overview.restaurants.length === 0 ? (
                <div className="basit-pearl-card rounded-2xl p-4 text-center text-xs text-[#5C5C66]">
                  لا توجد مطاعم مسجلة للمراجعة حتى الآن.
                </div>
              ) : (
                overview.restaurants.map((rest) => (
                  <div key={rest.restaurantId} className="basit-pearl-card rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-[#1F1F24] dark:text-white">
                          {rest.nameAr}
                        </div>
                        <div className="text-[11px] text-[#5C5C66]">
                          {rest.ownerName} · {rest.city} · ترخيص {rest.licenseRef}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FDF4F9] border border-[#E5B869] text-[#D41872] text-[10px] font-black">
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
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#F9F9FB] border border-[#ECECF2] text-xs"
                    />

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { status: 'approved', label: 'اعتماد ونشر', cls: 'bg-[#52B714] text-white', icon: CheckCircle2 },
                          { status: 'needs_info', label: 'طلب استكمال', cls: 'bg-amber-100 text-amber-900', icon: AlertTriangle },
                          { status: 'suspended', label: 'إيقاف مؤقت', cls: 'bg-slate-200 text-slate-900', icon: PauseCircle },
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
                <div className="basit-pearl-card rounded-2xl p-4 text-center text-xs text-[#5C5C66]">
                  لا توجد نزاعات مفتوحة.
                </div>
              ) : (
                overview.disputes.map((dsp) => (
                  <div key={dsp.disputeId} className="basit-pearl-card rounded-2xl p-3.5 space-y-2">
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10.5px] font-black text-[#D41872]" dir="ltr">
                          {dsp.disputeId} · {dsp.orderId}
                        </div>
                        <div className="text-xs font-black">
                          {dsp.restaurantNameAr} — {dsp.reason}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">
                        {dsp.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C5C66]">{dsp.details}</p>
                    <input
                      type="text"
                      value={disputeNotes[dsp.disputeId] || ''}
                      onChange={(e) =>
                        setDisputeNotes((p) => ({ ...p, [dsp.disputeId]: e.target.value }))
                      }
                      placeholder="قرار الفصل في النزاع ومبرراته..."
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#F9F9FB] border border-[#ECECF2] text-xs"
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
                          className="min-h-[36px] px-3 rounded-xl bg-[#4F0C36] text-white text-[11px] font-black cursor-pointer"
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
                  await decideBzAdminGrow('expense', `exp_${Date.now()}`, 'recorded', {
                    restaurantId: 'platform_global',
                    descriptionAr: expDesc,
                    amountEGP: expAmount,
                  });
                  setExpDesc('');
                  setExpAmount(0);
                  await loadOverview();
                  onToast('تم تسجيل مصروف تشغيل BASIT ZERO في السجل المستقل.');
                }}
                className="basit-pearl-card rounded-2xl p-3.5 space-y-2"
              >
                <div className="text-xs font-black text-[#D41872]">
                  تسجيل مصروف تشغيلي خاص بخدمات BASIT ZERO
                </div>
                <div className="grid grid-cols-[1fr_100px] gap-2">
                  <input
                    type="text"
                    required
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="وصف المصروف (تصوير، استضافة، حملة...)"
                    className="min-h-[38px] px-2.5 rounded-xl bg-[#F9F9FB] border border-[#ECECF2] text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={expAmount || ''}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    placeholder="المبلغ"
                    className="min-h-[38px] px-2 rounded-xl bg-[#F9F9FB] border border-[#ECECF2] text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[38px] rounded-xl bg-[#4F0C36] text-white text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة مصروف BASIT ZERO</span>
                </button>
              </form>

              {/* Campaigns */}
              {overview.campaigns.map((c) => (
                <div key={c.campaignId} className="basit-pearl-card rounded-2xl p-3 space-y-2">
                  <div className="flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black">{c.titleAr}</div>
                      <div className="text-[11px] text-[#5C5C66]">
                        {c.restaurantNameAr} · {c.budgetEGP} ج.م · فاتورة {c.invoiceNumber}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FDF4F9] text-[#D41872] text-[10px] font-black h-fit">
                      {c.approvalStatus}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await decideBzAdminGrow('campaign', c.campaignId, 'active');
                        await Promise.all([loadOverview(), onReloadDiscovery()]);
                        onToast('تم تفعيل الحملة.');
                      }}
                      className="min-h-[34px] px-3 rounded-lg bg-[#52B714] text-white text-[11px] font-black cursor-pointer"
                    >
                      تفعيل
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await decideBzAdminGrow('campaign', c.campaignId, 'paused');
                        await loadOverview();
                        onToast('تم إيقاف الحملة مؤقتاً.');
                      }}
                      className="min-h-[34px] px-3 rounded-lg bg-slate-200 text-[11px] font-black cursor-pointer"
                    >
                      إيقاف
                    </button>
                  </div>
                </div>
              ))}

              {/* Business B2B Contracts */}
              {overview.businessContracts.map((bc) => (
                <div key={bc.contractId} className="basit-pearl-card rounded-2xl p-3 space-y-2">
                  <div className="flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black">عقد BASIT BUSINESS — {bc.entityClientName}</div>
                      <div className="text-[11px] text-[#5C5C66]">
                        {bc.restaurantNameAr} · {bc.monthlyMealsTarget} وجبة/شهر · {bc.contractValueEGP} ج.م
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-black h-fit">
                      {bc.contractStatus}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await decideBzAdminGrow('business_contract', bc.contractId, 'active');
                      await loadOverview();
                      onToast('تم اعتماد ربط العقد في BASIT BUSINESS.');
                    }}
                    className="min-h-[34px] px-3 rounded-lg bg-indigo-600 text-white text-[11px] font-black cursor-pointer"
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
                <div key={log.logId} className="basit-pearl-card rounded-2xl p-3 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between font-black text-[#D41872]">
                    <span>{log.actionAr}</span>
                    <span dir="ltr" className="text-[10px] text-[#5C5C66]">
                      {log.createdAt.slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                  <div className="text-[#1F1F24] dark:text-white">{log.details}</div>
                  <div className="text-[10px] text-[#5C5C66]">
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
