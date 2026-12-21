import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Power,
  Download,
  RefreshCw,
  Save,
  RotateCcw,
  Ban,
  CheckCircle2,
  AlertTriangle,
  History,
  BarChart3,
  Ticket,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import type {
  AdminRewardsOverviewResponse,
  DailyRewardsConfig,
  RewardPrizeTierConfig,
} from '../../types/dailyRewards';
import {
  downloadAdminRewardsReportCsv,
  fetchAdminRewardsOverview,
  reverseAdminSpin,
  updateAdminRewardsConfig,
  updateAdminVoucherStatus,
} from '../../services/dailyRewardsService';

interface DailyRewardsAdminPanelProps {
  lang: LanguageCode;
  onToast: (msg: string) => void;
  onConfigUpdated: () => void;
}

export const DailyRewardsAdminPanel: React.FC<DailyRewardsAdminPanelProps> = ({
  lang,
  onToast,
  onConfigUpdated,
}) => {
  const isRtl = lang === 'ar';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overview, setOverview] = useState<AdminRewardsOverviewResponse | null>(null);
  const [draftConfig, setDraftConfig] = useState<DailyRewardsConfig | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sectionTab, setSectionTab] = useState<'controls' | 'vouchers' | 'spins' | 'audit'>(
    'controls'
  );

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchAdminRewardsOverview();
      setOverview(data);
      setDraftConfig(JSON.parse(JSON.stringify(data.config)) as DailyRewardsConfig);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر تحميل لوحة إدارة المكافآت.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const activeProbSum =
    draftConfig?.prizes
      .filter((p) => p.enabled)
      .reduce((sum, p) => sum + (Number(p.probabilityPct) || 0), 0) ?? 0;

  const handlePrizeField = <K extends keyof RewardPrizeTierConfig>(
    tierId: RewardPrizeTierConfig['tierId'],
    field: K,
    value: RewardPrizeTierConfig[K]
  ) => {
    setDraftConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prizes: prev.prizes.map((p) =>
          p.tierId === tierId ? { ...p, [field]: value } : p
        ),
      };
    });
  };

  const handleSaveConfig = async () => {
    if (!draftConfig) return;
    if (Math.abs(activeProbSum - 100) > 0.05) {
      onToast(
        isRtl
          ? `يجب أن يساوي مجموع احتمالات الجوائز المفعلة 100% (الحالي: ${activeProbSum.toFixed(1)}%)`
          : `Active probabilities must sum to 100% (currently ${activeProbSum.toFixed(1)}%)`
      );
      return;
    }
    setSaving(true);
    try {
      const res = await updateAdminRewardsConfig(draftConfig);
      onToast(res.messageAr || (isRtl ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved'));
      await loadOverview();
      onConfigUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      await downloadAdminRewardsReportCsv();
      onToast(isRtl ? 'تم تنزيل تقرير استخدام المكافآت (CSV).' : 'CSV report downloaded.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تصدير التقرير');
    }
  };

  const handleCancelVoucher = async (voucherId: string) => {
    try {
      await updateAdminVoucherStatus(voucherId, 'cancelled');
      onToast(isRtl ? 'تم إيقاف القسيمة وتوثيقها في التدقيق.' : 'Voucher cancelled.');
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إلغاء القسيمة');
    }
  };

  const handleReverseSpin = async (spinId: string) => {
    try {
      await reverseAdminSpin(spinId, 'طلب ملغى / مراجعة إدارة المالك');
      onToast(isRtl ? 'تم عكس المكافأة وحماية الرصيد.' : 'Reward reversed.');
      await loadOverview();
      onConfigUpdated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر عكس الجائزة');
    }
  };

  if (loading && !overview) {
    return (
      <div className="p-6 rounded-3xl bg-white border border-[#D000A8]/20 text-center text-xs font-black text-[#68005F]">
        {isRtl ? 'جاري تحميل لوحة إدارة عجلة الجوائز...' : 'Loading rewards admin console...'}
      </div>
    );
  }

  if (errorMsg || !overview || !draftConfig) {
    return (
      <div className="p-5 rounded-3xl bg-rose-50 border border-rose-300 text-center space-y-2.5">
        <p className="text-xs font-black text-rose-700">{errorMsg || 'خطأ في التحميل'}</p>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="px-4 py-2 rounded-xl bg-white border border-rose-300 text-[#111111] text-xs font-black cursor-pointer"
        >
          {isRtl ? 'إعادة المحاولة' : 'Retry'}
        </button>
      </div>
    );
  }

  const m = overview.metrics;
  const dailyPct =
    m.dailyBudgetEgp > 0 ? Math.min(100, Math.round((m.dailyCostEgp / m.dailyBudgetEgp) * 100)) : 0;
  const monthlyPct =
    m.monthlyBudgetEgp > 0
      ? Math.min(100, Math.round((m.monthlyCostEgp / m.monthlyBudgetEgp) * 100))
      : 0;

  return (
    <div className="space-y-4 text-[#111111]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Executive Header & Global Toggle */}
      <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="basit-icon-frame-3d w-10 h-10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#68005F]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[#68005F]">
                {isRtl ? 'إدارة عجلة جوائز باسط اليومية' : 'Daily Rewards Admin Console'}
              </h3>
              <p className="text-[11px] text-[#111111]">
                {isRtl
                  ? 'التحكم الكامل بالنسب، الميزانية، الصلاحية، وإبطال المكافآت'
                  : 'Full control over odds, budgets, expiry & reversals'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleExportCsv()}
              className="min-h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRtl ? 'تصدير CSV' : 'Export'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadOverview()}
              aria-label={isRtl ? 'تحديث' : 'Refresh'}
              className="basit-icon-frame-3d min-h-[38px] min-w-[38px] text-[#68005F] flex items-center justify-center cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15">
            <div className="text-base font-black text-[#68005F] tabular-nums">
              {m.todaySpinsCount} / {m.totalSpinsAllTime}
            </div>
            <div className="text-[10px] font-bold text-[#111111]">
              {isRtl ? 'لفات اليوم / الإجمالي' : 'Today / Total Spins'}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15">
            <div className="text-base font-black text-emerald-700 tabular-nums">
              {m.activeVouchersCount} / {m.usedVouchersCount}
            </div>
            <div className="text-[10px] font-bold text-[#111111]">
              {isRtl ? 'قسائم نشطة / مستخدمة' : 'Active / Used Vouchers'}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15">
            <div className="text-base font-black text-[#111111] tabular-nums">
              {m.totalPointsIssued.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-[#111111]">
              {isRtl ? 'إجمالي النقاط الممنوحة' : 'Points Issued'}
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15">
            <div className="text-base font-black text-rose-700 tabular-nums">
              {m.expiredVouchersCount} / {m.reversedCount}
            </div>
            <div className="text-[10px] font-bold text-[#111111]">
              {isRtl ? 'منتهية / ملغاة' : 'Expired / Reversed'}
            </div>
          </div>
        </div>

        {/* Budget Utilization Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-[#111111]">{isRtl ? 'الميزانية اليومية' : 'Daily Budget'}</span>
              <span className="text-[#68005F] tabular-nums">
                {m.dailyCostEgp} / {m.dailyBudgetEgp} {isRtl ? 'ج.م' : 'EGP'} ({dailyPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  dailyPct >= 90 ? 'bg-rose-500' : 'bg-[linear-gradient(90deg,#D000A8,#F5B335)]'
                }`}
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-[#111111]">{isRtl ? 'الميزانية الشهرية' : 'Monthly Budget'}</span>
              <span className="text-[#68005F] tabular-nums">
                {m.monthlyCostEgp} / {m.monthlyBudgetEgp} {isRtl ? 'ج.م' : 'EGP'} ({monthlyPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  monthlyPct >= 90 ? 'bg-rose-500' : 'bg-[linear-gradient(90deg,#68005F,#D000A8)]'
                }`}
                style={{ width: `${monthlyPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sub-navigation inside Admin */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
        {[
          { id: 'controls' as const, labelAr: 'النسب والميزانية', icon: BarChart3 },
          { id: 'vouchers' as const, labelAr: `القسائم (${overview.vouchers.length})`, icon: Ticket },
          { id: 'spins' as const, labelAr: `السجل (${overview.recentSpins.length})`, icon: RotateCcw },
          { id: 'audit' as const, labelAr: `التدقيق (${overview.auditLogs.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = sectionTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id)}
              className={`min-h-[38px] px-3 rounded-full text-[11px] font-black whitespace-nowrap flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'basit-glass-btn-primary text-white'
                  : 'bg-white border border-[#D000A8]/25 text-[#111111]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-[#68005F]'}`} />
              <span>{t.labelAr}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CONFIG & PROBABILITIES */}
      {sectionTab === 'controls' && (
        <div className="space-y-3">
          <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-[#68005F]">
                {isRtl ? 'حالة تشغيل عجلة الجوائز بالكامل' : 'Global Wheel Status'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraftConfig((prev) =>
                    prev ? { ...prev, enabled: !prev.enabled } : prev
                  )
                }
                className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                  draftConfig.enabled
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-rose-600 border-rose-500 text-white'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>
                  {draftConfig.enabled
                    ? isRtl
                      ? 'العجلة مفعلة'
                      : 'Enabled'
                    : isRtl
                      ? 'العجلة متوقفة'
                      : 'Paused'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="text-[10.5px] font-bold text-[#68005F] block">
                  {isRtl ? 'حد الميزانية اليومي (ج.م)' : 'Daily Budget (EGP)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={draftConfig.dailyBudgetEgp}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      dailyBudgetEgp: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] font-bold tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[10.5px] font-bold text-[#68005F] block">
                  {isRtl ? 'حد الميزانية الشهري (ج.م)' : 'Monthly Budget (EGP)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={draftConfig.monthlyBudgetEgp}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      monthlyBudgetEgp: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] font-bold tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[10.5px] font-bold text-[#68005F] block">
                  {isRtl ? 'سقف تكلفة الجائزة الواحدة' : 'Max Single Prize Cost'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={draftConfig.maxSinglePrizeCostEgp}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      maxSinglePrizeCostEgp: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] font-bold tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[10.5px] font-bold text-[#68005F] block">
                  {isRtl ? 'أدنى طلب للكاش باك (ج.م)' : 'Cashback Min Order'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={draftConfig.cashbackMinOrderEgp}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      cashbackMinOrderEgp: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] font-bold tabular-nums"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={draftConfig.autoPauseExpensiveOnBudgetCap}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    autoPauseExpensiveOnBudgetCap: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#D000A8]"
              />
              <span className="text-[11px] font-bold text-[#111111]">
                {isRtl
                  ? 'إيقاف الجوائز عالية التكلفة تلقائياً عند اقتراب نفاد الميزانية'
                  : 'Auto-pause high-cost tiers when remaining budget is tight'}
              </span>
            </label>
          </section>

          {/* Prize Tiers Editor */}
          <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-black text-[#68005F]">
                {isRtl ? 'تعديل نسب وقيم الجوائز السبع' : 'Prize Tiers & Odds'}
              </h4>
              <span
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-black border flex items-center gap-1 tabular-nums ${
                  Math.abs(activeProbSum - 100) <= 0.05
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                    : 'bg-rose-50 border-rose-400 text-rose-700'
                }`}
              >
                {Math.abs(activeProbSum - 100) <= 0.05 ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <AlertTriangle className="w-3 h-3" />
                )}
                <span>
                  {isRtl ? `المجموع: ${activeProbSum.toFixed(1)}%` : `Sum: ${activeProbSum.toFixed(1)}%`}
                </span>
              </span>
            </div>

            <div className="space-y-2.5">
              {draftConfig.prizes.map((tier) => (
                <div
                  key={tier.tierId}
                  className={`p-3 rounded-2xl border space-y-2 ${
                    tier.enabled
                      ? 'bg-[#FFFFFF] border-[#D000A8]/20'
                      : 'bg-gray-50 border-gray-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#68005F]">{tier.titleAr}</span>
                    <button
                      type="button"
                      onClick={() => handlePrizeField(tier.tierId, 'enabled', !tier.enabled)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer ${
                        tier.enabled
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                          : 'bg-rose-50 border-rose-400 text-rose-700'
                      }`}
                    >
                      {tier.enabled ? (isRtl ? 'مفعّل' : 'Active') : isRtl ? 'معطّل' : 'Disabled'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <label className="space-y-0.5">
                      <span className="text-[10px] font-bold text-[#111111] block">
                        {isRtl ? 'الاحتمال (%)' : 'Prob %'}
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={100}
                        value={tier.probabilityPct}
                        onChange={(e) =>
                          handlePrizeField(
                            tier.tierId,
                            'probabilityPct',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                      />
                    </label>

                    {(tier.category === 'points' || tier.category === 'card_perk') && (
                      <label className="space-y-0.5">
                        <span className="text-[10px] font-bold text-[#111111] block">
                          {isRtl ? 'النقاط' : 'Points'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={tier.pointsValue}
                          onChange={(e) =>
                            handlePrizeField(
                              tier.tierId,
                              'pointsValue',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                        />
                      </label>
                    )}

                    {tier.category === 'cashback' && (
                      <label className="space-y-0.5">
                        <span className="text-[10px] font-bold text-[#111111] block">
                          {isRtl ? 'الكاش باك (ج.م)' : 'Cashback'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={tier.cashbackEgp}
                          onChange={(e) =>
                            handlePrizeField(
                              tier.tierId,
                              'cashbackEgp',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                        />
                      </label>
                    )}

                    {(tier.category === 'coupon' || tier.category === 'card_perk') && (
                      <>
                        <label className="space-y-0.5">
                          <span className="text-[10px] font-bold text-[#111111] block">
                            {isRtl ? 'الخصم %' : 'Disc %'}
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={60}
                            value={tier.discountPct}
                            onChange={(e) =>
                              handlePrizeField(
                                tier.tierId,
                                'discountPct',
                                Math.min(60, Math.max(0, Number(e.target.value) || 0))
                              )
                            }
                            className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[10px] font-bold text-[#111111] block">
                            {isRtl ? 'أقصى خصم (ج.م)' : 'Max Disc'}
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={tier.maxDiscountEgp}
                            onChange={(e) =>
                              handlePrizeField(
                                tier.tierId,
                                'maxDiscountEgp',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                          />
                        </label>
                      </>
                    )}

                    {tier.category !== 'points' && (
                      <label className="space-y-0.5">
                        <span className="text-[10px] font-bold text-[#111111] block">
                          {isRtl ? 'أدنى طلب (ج.م)' : 'Min Order'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={tier.minOrderEgp}
                          onChange={(e) =>
                            handlePrizeField(
                              tier.tierId,
                              'minOrderEgp',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                        />
                      </label>
                    )}

                    <label className="space-y-0.5">
                      <span className="text-[10px] font-bold text-[#111111] block">
                        {isRtl ? 'الصلاحية (أيام)' : 'Valid Days'}
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={tier.validityDays}
                        onChange={(e) =>
                          handlePrizeField(
                            tier.tierId,
                            'validityDays',
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                      />
                    </label>

                    <label className="space-y-0.5">
                      <span className="text-[10px] font-bold text-[#111111] block">
                        {isRtl ? 'التكلفة التقديرية' : 'Est Cost'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={tier.estimatedCostEgp}
                        onChange={(e) =>
                          handlePrizeField(
                            tier.tierId,
                            'estimatedCostEgp',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="w-full h-9 px-2 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] font-bold tabular-nums"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={saving || Math.abs(activeProbSum - 100) > 0.05}
              onClick={() => void handleSaveConfig()}
              className="w-full min-h-[46px] rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? isRtl
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : isRtl
                    ? 'حفظ واعتماد الإعدادات في الخادم'
                    : 'Save Rewards Configuration'}
              </span>
            </button>
          </section>
        </div>
      )}

      {/* TAB 2: VOUCHERS */}
      {sectionTab === 'vouchers' && (
        <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-2.5 shadow-xs">
          {overview.vouchers.length === 0 ? (
            <p className="text-xs font-bold text-center text-[#111111] py-4">
              {isRtl ? 'لا توجد قسائم صادرة بعد.' : 'No vouchers issued yet.'}
            </p>
          ) : (
            overview.vouchers.map((v) => (
              <div
                key={v.voucherId}
                className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono font-black text-[#68005F]" dir="ltr">
                    {v.code}
                  </div>
                  <div className="font-bold text-[#111111] truncate">
                    {v.titleAr} · {v.holderEmail}
                  </div>
                  <div className="text-[10px] text-[#4A4A4A]">
                    {isRtl ? `الحالة: ${v.status}` : `Status: ${v.status}`}
                  </div>
                </div>
                {v.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => void handleCancelVoucher(v.voucherId)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-[10.5px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'إلغاء' : 'Cancel'}</span>
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 3: SPINS & REVERSAL */}
      {sectionTab === 'spins' && (
        <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-2.5 shadow-xs">
          {overview.recentSpins.length === 0 ? (
            <p className="text-xs font-bold text-center text-[#111111] py-4">
              {isRtl ? 'لا توجد لفات مسجلة بعد.' : 'No spins recorded yet.'}
            </p>
          ) : (
            overview.recentSpins.map((s) => (
              <div
                key={s.spinId}
                className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-black text-[#68005F] truncate">{s.titleAr}</div>
                  <div className="text-[10.5px] text-[#111111] truncate">{s.userEmail}</div>
                  <div className="text-[10px] text-[#4A4A4A]">
                    {s.dayKey} · {s.status} · {s.estimatedCostEgp} {isRtl ? 'ج.م' : 'EGP'}
                  </div>
                </div>
                {s.status !== 'reversed' && (
                  <button
                    type="button"
                    onClick={() => void handleReverseSpin(s.spinId)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-[10.5px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'عكس' : 'Reverse'}</span>
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 4: AUDIT LOG */}
      {sectionTab === 'audit' && (
        <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-4 space-y-2.5 shadow-xs">
          {overview.auditLogs.length === 0 ? (
            <p className="text-xs font-bold text-center text-[#111111] py-4">
              {isRtl ? 'سجل التدقيق نظيف — لم تُسجل تغييرات بعد.' : 'No audit entries yet.'}
            </p>
          ) : (
            overview.auditLogs.map((log) => (
              <div
                key={log.auditId}
                className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/15 space-y-1 text-xs"
              >
                <div className="font-black text-[#68005F]">{log.actionAr}</div>
                <div className="text-[11px] text-[#111111]">{log.detailsAr}</div>
                <div className="text-[10px] text-[#4A4A4A]">
                  {log.actorEmail} · {new Date(log.createdAt).toLocaleString('ar-EG')}
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
};
