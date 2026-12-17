import React, { useState } from 'react';
import {
  Sparkles,
  Megaphone,
  Camera,
  BarChart3,
  HeartHandshake,
  Rocket,
  Tag,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { BzRestaurant } from '../../types/basitZero';
import { subscribeBzGrowService } from '../../services/basitZeroService';

interface BasitZeroGrowViewProps {
  myRestaurants: BzRestaurant[];
  selectedRestaurantId: string | null;
  onSelectRestaurantId: (id: string) => void;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onGoRegister: () => void;
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

interface GrowProgramSpec {
  id:
    | 'discovery'
    | 'spotlight'
    | 'media'
    | 'insights'
    | 'loyalty'
    | 'boost'
    | 'campaigns'
    | 'business';
  code: string;
  titleAr: string;
  subtitleAr: string;
  priceEGP: number;
  durationDays: number;
  kind: 'campaign' | 'service' | 'business_contract';
  serviceType?: 'discovery' | 'spotlight' | 'boost' | 'campaigns';
  serviceCategory?: 'media' | 'insights' | 'loyalty' | 'pro' | 'subscription';
  criteriaAr?: string;
  icon: React.FC<{ className?: string }>;
}

const GROW_PROGRAMS: GrowProgramSpec[] = [
  {
    id: 'discovery',
    code: 'BASIT DISCOVERY',
    titleAr: 'الظهور والبحث الذكي',
    subtitleAr: 'ظهور مجاني أساسياً في البحث والفلاتر، مع باقة تثبيت أعلى نتائج التصنيف.',
    priceEGP: 450,
    durationDays: 30,
    kind: 'campaign',
    serviceType: 'discovery',
    icon: Sparkles,
  },
  {
    id: 'spotlight',
    code: 'BASIT SPOTLIGHT',
    titleAr: 'واجهة التميز الموثقة',
    subtitleAr: 'تمييز تحريري وبصري واضح بشفافية كاملة لمعايير الأهلية دون تلاعب بالتقييمات.',
    priceEGP: 750,
    durationDays: 30,
    kind: 'campaign',
    serviceType: 'spotlight',
    criteriaAr: 'معايير الأهلية الشفافة: جودة الصور والمنيو + التزام تشغيلي >= 90% + تقييمات حقيقية موثقة.',
    icon: Megaphone,
  },
  {
    id: 'media',
    code: 'BASIT MEDIA',
    titleAr: 'التصوير والمحتوى الإعلاني',
    subtitleAr: 'جلسة تصوير احترافية للأطباق وتصميم قوائم منيو وبوستات سوشيال جاهزة.',
    priceEGP: 1200,
    durationDays: 14,
    kind: 'service',
    serviceCategory: 'media',
    icon: Camera,
  },
  {
    id: 'insights',
    code: 'BASIT INSIGHTS',
    titleAr: 'تحليلات الأداء والنمو',
    subtitleAr: 'تقارير دقيقة للأصناف الأكثر طلباً، ساعات الذروة، ومقارنة أداء الفروع.',
    priceEGP: 350,
    durationDays: 30,
    kind: 'service',
    serviceCategory: 'insights',
    icon: BarChart3,
  },
  {
    id: 'loyalty',
    code: 'BASIT LOYALTY',
    titleAr: 'ولاء العملاء وعروض الإعادة',
    subtitleAr: 'برنامج نقاط واسترداد للعملاء المتكررين بعد موافقة العميل الصريحة.',
    priceEGP: 400,
    durationDays: 30,
    kind: 'service',
    serviceCategory: 'loyalty',
    icon: HeartHandshake,
  },
  {
    id: 'boost',
    code: 'BASIT BOOST',
    titleAr: 'إبراز مموّل داخل التطبيق',
    subtitleAr: 'مساحة إعلانية واضحة الوسم ("مُروّج") بميزانية ومدة محددة مسبقاً.',
    priceEGP: 600,
    durationDays: 14,
    kind: 'campaign',
    serviceType: 'boost',
    icon: Rocket,
  },
  {
    id: 'campaigns',
    code: 'BASIT CAMPAIGNS',
    titleAr: 'الحملات الموسمية والخصومات',
    subtitleAr: 'حملات رمضان والأعياد وعروض الكمبو بصفحة ترويجية مخصصة.',
    priceEGP: 550,
    durationDays: 15,
    kind: 'campaign',
    serviceType: 'campaigns',
    icon: Tag,
  },
  {
    id: 'business',
    code: 'BASIT BUSINESS',
    titleAr: 'ربط عقود الشركات والمصانع (B2B)',
    subtitleAr: 'ربط المطاعم المؤهلة بطلبات توريد الشركات والمؤسسات في باسط بعقود وتقارير منفصلة كلياً عن الطلبات المباشرة.',
    priceEGP: 1500,
    durationDays: 30,
    kind: 'business_contract',
    icon: Briefcase,
  },
];

export const BasitZeroGrowView: React.FC<BasitZeroGrowViewProps> = ({
  myRestaurants,
  selectedRestaurantId,
  onSelectRestaurantId,
  isAuthenticated,
  onRequireAuth,
  onGoRegister,
  onReload,
  onToast,
}) => {
  const activeRestId = selectedRestaurantId || myRestaurants[0]?.restaurantId || null;
  const activeRest = myRestaurants.find((r) => r.restaurantId === activeRestId) || null;
  const [selectedProgram, setSelectedProgram] = useState<GrowProgramSpec | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [entityClientName, setEntityClientName] = useState('');
  const [monthlyMealsTarget, setMonthlyMealsTarget] = useState(500);
  const [submitting, setSubmitting] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<string | null>(null);

  const handleConfirmSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!activeRestId || !selectedProgram) return;
    if (!consentAccepted) {
      onToast('يجب تحديد مربع الموافقة الصريحة على السعر والنطاق قبل التفعيل.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await subscribeBzGrowService({
        restaurantId: activeRestId,
        kind: selectedProgram.kind,
        serviceType: selectedProgram.serviceType,
        serviceCategory: selectedProgram.serviceCategory,
        titleAr: `${selectedProgram.code} — ${selectedProgram.titleAr}`,
        packageLabel: selectedProgram.subtitleAr,
        durationDays: selectedProgram.durationDays,
        priceEGP: selectedProgram.priceEGP,
        consentAccepted: true,
        entityClientName: selectedProgram.kind === 'business_contract' ? entityClientName : undefined,
        monthlyMealsTarget: selectedProgram.kind === 'business_contract' ? monthlyMealsTarget : undefined,
      });
      setLastInvoice(res.invoiceNumber || null);
      setSelectedProgram(null);
      setConsentAccepted(false);
      await onReload();
      onToast(res.messageAr || 'تم تفعيل الخدمة وإصدار الفاتورة بنجاح.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تسجيل الطلب.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 90-Day Trial & No Auto-Billing Guarantee Banner */}
      <div className="rounded-3xl bg-white border border-[#D000A8]/22 text-[#111111] p-4 space-y-2 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-latin text-xs font-black tracking-wider text-[#68005F]">BASIT GROW SUITE</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black">
            تجربة أساسية مجانية 90 يوماً
          </span>
        </div>
        <h3 className="text-sm font-black text-[#68005F]">خدمات نمو اختيارية للمطاعم — بدون أي خصم تلقائي</h3>
        <p className="text-[11px] text-[#111111] leading-relaxed">
          التشغيل الأساسي وطلبات العملاء بعمولة 0% مجاناً لمدة 90 يوماً. أي خدمة إضافية في BASIT GROW لا تتفعل ولا تصدر لها فاتورة إلا بموافقة صريحة ومسبقة من المطعم.
        </p>
        {activeRest && (
          <div className="rounded-xl bg-[#FAF9F6] border border-[#D000A8]/18 px-3 py-2 text-[11px] font-bold flex items-center justify-between">
            <span className="text-[#111111]">فترة تجربة {activeRest.nameAr} تنتهي:</span>
            <span dir="ltr" className="text-[#68005F]">{activeRest.trialEndsAt.slice(0, 10)} (تلقائي: معطل)</span>
          </div>
        )}
      </div>

      {lastInvoice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3 text-xs font-black text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>تم تسجيل طلب الخدمة وإصدار الفاتورة رقم {lastInvoice} بنجاح.</span>
        </div>
      )}

      {myRestaurants.length > 0 ? (
        <select
          value={activeRestId || ''}
          onChange={(e) => onSelectRestaurantId(e.target.value)}
          className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-black focus:outline-none focus:border-[#68005F]"
        >
          {myRestaurants.map((r) => (
            <option key={r.restaurantId} value={r.restaurantId}>
              التطبيق على مطعم: {r.nameAr}
            </option>
          ))}
        </select>
      ) : (
        <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#111111]">سجّل مطعمك أولاً لتفعيل خدمات النمو.</span>
          <button
            type="button"
            onClick={onGoRegister}
            className="min-h-[38px] px-3 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer shrink-0"
          >
            تسجيل مطعم
          </button>
        </div>
      )}

      {/* 8 Programs Grid */}
      <div className="grid grid-cols-1 gap-3">
        {GROW_PROGRAMS.map((prog) => {
          const Icon = prog.icon;
          return (
            <div key={prog.id} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-latin text-[10.5px] font-black text-[#68005F]">
                      {prog.code}
                    </div>
                    <h4 className="text-xs font-black text-[#111111]">
                      {prog.titleAr}
                    </h4>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[10.5px] font-black text-[#68005F] tabular-nums shrink-0">
                  {prog.priceEGP} ج.م / {prog.durationDays} يوم
                </span>
              </div>

              <p className="text-[11px] text-[#111111] leading-relaxed">
                {prog.subtitleAr}
              </p>

              {prog.criteriaAr && (
                <div className="rounded-xl bg-[#FAF9F6] border border-[#D000A8]/18 p-2 text-[10.5px] font-bold text-[#68005F]">
                  {prog.criteriaAr}
                </div>
              )}

              <button
                type="button"
                disabled={!activeRestId}
                onClick={() => {
                  setSelectedProgram(prog);
                  setConsentAccepted(false);
                }}
                className="w-full min-h-[40px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer disabled:opacity-45"
              >
                معاينة الباقة وتأكيد الموافقة الصريحة
              </button>
            </div>
          );
        })}
      </div>

      {/* Explicit Consent Confirmation Modal */}
      {selectedProgram && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <form
            onSubmit={handleConfirmSubscription}
            className="w-full max-w-[410px] rounded-3xl bg-white border border-[#D000A8]/22 text-[#111111] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-latin text-[11px] font-black text-[#68005F]">
                  {selectedProgram.code}
                </div>
                <h4 className="text-sm font-black text-[#68005F]">
                  تأكيد الموافقة الصريحة على الخدمة المدفوعة
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                className="w-8 h-8 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">المطعم المستفيد</span>
                <span className="font-black text-[#111111]">{activeRest?.nameAr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">النطاق والمدة</span>
                <span className="font-black text-[#111111]">{selectedProgram.durationDays} يوم</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A4A4A]">التكلفة الواضحة</span>
                <span className="font-black text-[#68005F] tabular-nums">
                  {selectedProgram.priceEGP} ج.م (شامل الفاتورة)
                </span>
              </div>
            </div>

            {selectedProgram.kind === 'business_contract' && (
              <div className="space-y-2">
                <input
                  type="text"
                  required
                  value={entityClientName}
                  onChange={(e) => setEntityClientName(e.target.value)}
                  placeholder="اسم الجهة أو الشركة طالبة الوجبات *"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                />
                <input
                  type="number"
                  min={50}
                  required
                  value={monthlyMealsTarget}
                  onChange={(e) => setMonthlyMealsTarget(Number(e.target.value))}
                  placeholder="متوسط عدد الوجبات الشهرية"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                />
              </div>
            )}

            <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 text-[11px] font-bold text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#68005F] shrink-0"
              />
              <span>
                أقر بالموافقة الصريحة على تفعيل باقة «{selectedProgram.titleAr}» بقيمة{' '}
                {selectedProgram.priceEGP} ج.م لمدة {selectedProgram.durationDays} يوم وإصدار فاتورة رسمية في سجل خدمات BASIT ZERO المنفصل عن مبيعات الطلبات.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !consentAccepted}
              className="w-full min-h-[46px] rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'جاري التفعيل...' : 'تأكيد التفعيل وإصدار الفاتورة'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
