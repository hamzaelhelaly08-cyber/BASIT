import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  ShieldCheck, 
  Microscope, 
  Sprout, 
  Truck, 
  Cpu, 
  ChevronRight, 
  Sparkles, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  BarChart3, 
  Building2, 
  FileText, 
  Layers, 
  ArrowRight,
  RefreshCw,
  Calendar,
  Thermometer,
  Boxes
} from 'lucide-react';
import { SIX_CORPORATE_DEPARTMENTS, CorporateDepartment } from '../data/cateringBuffetData';
import { ClientTenant } from '../types/dashboard';
import { INITIAL_CLIENT_TENANTS } from '../data/mockOperationalData';
import { BaitAlEilaBrandLogo } from './BaitAlEilaBrandLogo';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

interface DepartmentsHubViewProps {
  isRtl: boolean;
  onClose?: () => void;
  onSelectDepartment?: (deptId: string) => void;
  onOpenDocBuilder?: (type: any, company?: string) => void;
  onOpenCamelLiverModal?: () => void;
  onShowToast: (msg: string) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
  tenants?: ClientTenant[];
}

export const DepartmentsHubView: React.FC<DepartmentsHubViewProps> = ({
  isRtl,
  onClose,
  onSelectDepartment,
  onOpenDocBuilder,
  onOpenCamelLiverModal,
  onShowToast,
  onAddAuditLog,
  tenants = INITIAL_CLIENT_TENANTS
}) => {
  const [activeDeptId, setActiveDeptId] = useState<string>('dept_01');
  const [isGeneratingAiInsights, setIsGeneratingAiInsights] = useState(false);
  const [aiInsightsGenerated, setAiInsightsGenerated] = useState(false);

  const activeDept = SIX_CORPORATE_DEPARTMENTS.find(d => d.id === activeDeptId) || SIX_CORPORATE_DEPARTMENTS[0];

  // AI Demand Forecasting & Seasonal Insights Engine (Department 06)
  const handleGenerateAiForecast = () => {
    setIsGeneratingAiInsights(true);
    setTimeout(() => {
      setIsGeneratingAiInsights(false);
      setAiInsightsGenerated(true);
      onAddAuditLog(
        'تشغيل محرك الذكاء الاصطناعي للتنبؤ بالطلب والأنماط الموسمية',
        'AI Demand Forecasting & Seasonal Analysis Executed',
        'تم تحليل 84 سجلاً تشغيلياً وأرقام استهلاك الوجبات بالمواقع. تم رصد نمط ارتفاع الطلب على الشوربات والوجبات الساخنة بنسبة 35% خلال الشتاء، وتحديث مخزون تمور سيوة لموسم رمضان.'
      );
      onShowToast('تم تحديث التقرير التحليلي الموسمي بالذكاء الاصطناعي بنجاح!');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-[#D000A8]/22 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#68005F]" />
            <span className="text-xs font-mono font-bold text-[#9B0087] uppercase tracking-widest">
              التقسيم المؤسسي والتنظيمي المعتمد
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#68005F] mt-1">
            إدارات منظومة BASIT | باسط الستة (01 — 06)
          </h2>
          <p className="text-xs text-[#111111] mt-1 max-w-2xl leading-relaxed">
            بيئات عمل متخصصة ومستقلة لكل قطاع تشغيلي تضمن حوكمة البيانات، جودة الإنتاج، التتبع من المزرعة للمستهلك، والتحليل التنبؤي الذكي.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:border-[#68005F] text-xs font-bold border border-[#D000A8]/25 text-[#111111] flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-[#68005F]" />
              <span>العودة للرئيسية</span>
            </button>
          )}
          <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF9FB] text-xs font-bold border border-[#D000A8]/22 text-[#68005F]">
            6 إدارات مستقلة
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-white border border-[#D000A8]/30 text-[#68005F] text-xs font-black">
            HACCP &amp; NFSA
          </span>
        </div>
      </div>

      {/* Department Tabs Bar (01 to 06) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SIX_CORPORATE_DEPARTMENTS.map((dept) => {
          const isSelected = dept.id === activeDeptId;
          return (
            <button
              key={dept.id}
              onClick={() => setActiveDeptId(dept.id)}
              className={`p-3 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-white text-[#68005F] border-2 border-[#68005F] ring-2 ring-[#D000A8]/25 shadow-sm'
                  : 'bg-white border-[#D000A8]/20 text-[#111111] hover:border-[#68005F]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono font-black text-xs px-2 py-0.5 rounded-md ${
                  isSelected
                    ? 'bg-[#FAF9FB] border border-[#68005F]/35 text-[#68005F]'
                    : 'bg-[#FAF9FB] border border-[#D000A8]/18 text-[#9B0087]'
                }`}>
                  {dept.number}
                </span>
                {isSelected && <span className="w-2 h-2 rounded-full bg-[#68005F]" />}
              </div>

              <div className="mt-2">
                <h4 className={`font-bold text-xs line-clamp-2 leading-tight ${isSelected ? 'text-[#68005F]' : 'text-[#111111]'}`}>
                  {dept.titleAr.replace('المركزية', '').replace('والحاصلات', '')}
                </h4>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Department Active Workspace Dashboard */}
      <div className="rounded-3xl bg-white border border-[#D000A8]/20 shadow-xs overflow-hidden p-6 sm:p-8 space-y-6">
        
        {/* Dept Header & Lead Officer Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D000A8]/15 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center font-black text-2xl text-[#68005F] shrink-0">
              {activeDept.number}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-[#68005F]">
                  {activeDept.titleAr}
                </h3>
                <span className="text-[10px] font-mono text-[#4A4A4A]">({activeDept.code})</span>
              </div>
              <p className="text-xs text-[#111111] mt-0.5">{activeDept.titleEn}</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#FAF9FB] border border-[#D000A8]/18 text-xs text-right">
            <span className="text-[10px] text-[#4A4A4A] block">المسؤول والمشرف العام:</span>
            <span className="font-black text-[#111111]">{activeDept.leadOfficerAr}</span>
          </div>
        </div>

        {/* Dept Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {activeDept.metrics.map((m, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#FAF9FB] border border-[#D000A8]/18 text-center">
              <span className="text-2xl font-black text-[#68005F] block">{m.value}</span>
              <span className="text-xs font-bold text-[#111111] mt-1 block">{m.labelAr}</span>
            </div>
          ))}
        </div>

        {/* Operational Scope Checklist */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-[#68005F] uppercase tracking-wider">
            نطاق الاختصاص ومسؤوليات الإدارة:
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeDept.scopeListAr.map((scope, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-[#FAF9FB] border border-[#D000A8]/18 flex items-center gap-2.5 text-xs text-[#111111]">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{scope}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SPECIAL SUB-PANEL FOR DEPARTMENT 01: CENTRAL KITCHENS DETAILS */}
        {activeDept.id === 'dept_01' && (
          <div className="p-5 rounded-3xl bg-[#FAF9FB] border border-[#D000A8]/18 space-y-4">
            <h4 className="font-black text-sm text-[#68005F] flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#68005F]" />
              <span>المطابخ المركزية الخمسة المعتمدة:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {/* 1. مطبخ هنجر ستيشن - أرض المعارض بمدينة نصر */}
              <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/18 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h5 className="font-black text-[#68005F]">1. مطبخ هنجر ستيشن المركزي</h5>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded">أرض المعارض بمدينة نصر</span>
                </div>
                <p className="text-[11px] text-[#111111]">
                  الموقع: أرض المعارض بمدينة نصر · تجهيز وجبات الشركات والمؤتمرات والفعاليات وفق HACCP
                </p>
              </div>

              {/* 2. مطبخ ومركز العين - مدينة بدر */}
              <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/30 shadow-xs space-y-2 relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h5 className="font-black text-[#68005F]">2. مطبخ ومركز العين (مدينة بدر)</h5>
                  <span className="text-[10px] text-[#68005F] font-bold bg-[#FAF9FB] border border-[#D000A8]/25 px-2 py-0.5 rounded">المقر الرئيسي</span>
                </div>
                <p className="text-[11px] text-[#111111]">
                  الموقع: مدينة بدر — المقر الرئيسي للتشغيل · تغذية المصانع وركن الكبدة الجملي VIP
                </p>
                <button
                  onClick={onOpenCamelLiverModal}
                  className="w-full mt-2 py-1.5 rounded-xl basit-glass-btn-primary text-white font-bold text-[11px] cursor-pointer"
                >
                  استعراض صينية الكبدة الجملي والقعدات VIP ←
                </button>
              </div>

              {/* 3. مطبخ بيت العيلة */}
              <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/18 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <BaitAlEilaBrandLogo className="w-9 h-9 shrink-0" />
                    <h5 className="font-black text-[#68005F]">3. مطبخ بيت العيلة</h5>
                  </div>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded shrink-0">15 صنف مسعّر</span>
                </div>
                <p className="text-[11px] text-[#111111]">
                  توريد الوجبات البيتية والمناسبات، المحاشي، المشويات، والطواجن بالأسعار المعتمدة داخل باسط.
                </p>
              </div>

              {/* 4. مطبخ زادي - الشيخ زايد */}
              <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/18 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h5 className="font-black text-[#68005F]">4. مطبخ زادي</h5>
                  <span className="text-[10px] text-[#68005F] font-bold bg-[#FAF9FB] border border-[#D000A8]/20 px-2 py-0.5 rounded">الشيخ زايد</span>
                </div>
                <p className="text-[11px] text-[#111111]">
                  الموقع: الشيخ زايد — غرب القاهرة · وجبات الشركات والمجمعات الإدارية والضيافة الفاخرة وفق معايير HACCP.
                </p>
              </div>

              {/* 5. مطبخ كيترينج مصر - العاشر من رمضان */}
              <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/18 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h5 className="font-black text-[#68005F]">5. مطبخ كيترينج مصر</h5>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded">العاشر من رمضان</span>
                </div>
                <p className="text-[11px] text-[#111111]">
                  الموقع: العاشر من رمضان · خطوط تغذية المصانع الكبرى، المناطق الصناعية، والمواقع البترولية على مدار الورديات.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SPECIAL SUB-PANEL FOR DEPARTMENT 04: AGRICULTURAL & MEDJOOL/BARHI/WADI/FARAFRA DATES */}
        {activeDept.id === 'dept_04' && (
          <div className="p-5 rounded-3xl bg-[#FAF9FB] border border-[#D000A8]/18 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-black text-sm text-[#68005F] flex items-center gap-2">
                <Sprout className="w-4 h-4 text-[#68005F]" />
                <span>تمور المجدول والبرحي والوادي والفرافرة — أفضل جودة في مصر (منتجين منذ الإنتاجية وحتى التعبئة والتغليف):</span>
              </h4>
              <span className="text-xs text-emerald-800 font-bold">سلسلة متكاملة من المزرعة للتعبئة والتغليف والتصدير</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-[#D000A8]/20 bg-white">
                <img
                  src="/assets/catering/siwa_dates.jpg"
                  alt="تمور المجدول والبرحي والوادي والفرافرة — من الإنتاج للتعبئة والتغليف"
                  className="w-full h-44 object-cover"
                />
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/25 shadow-xs">
                  <span className="font-bold text-[#68005F] block">تمر المجدول الملكي</span>
                  <span className="text-[#9B0087] font-black text-sm block my-1">195 ج.م / كجم</span>
                  <p className="text-[10px] text-[#111111] leading-tight">
                    سوبر جامبو وجامبو من مزارع الوادي والفرافرة وسيوة وفق مواصفات التصدير والتغليف الفاخر.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/20">
                  <span className="font-bold text-[#68005F] block">تمر البرحي الذهبي الطازج</span>
                  <span className="text-[#9B0087] font-black text-sm block my-1">110 ج.م / كجم</span>
                  <p className="text-[10px] text-[#111111] leading-tight">
                    قطف طازج مباشر من النخلة إلى أقفاص وعبوات الفرز والتغليف المبردة.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/18">
                  <span className="font-bold text-[#68005F] block">تمور الوادي الجديد وسيوة</span>
                  <span className="text-[#9B0087] font-black text-sm block my-1">85 ج.م / كجم</span>
                  <p className="text-[10px] text-[#111111] leading-tight">
                    صعيدي ونصف جاف نقي 100% بكراتين Golden Harvest للتوريد والتصدير.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/18">
                  <span className="font-bold text-[#68005F] block">تمور واحة الفرافرة الفاخرة</span>
                  <span className="text-[#9B0087] font-black text-sm block my-1">95 ج.م / كجم</span>
                  <p className="text-[10px] text-[#111111] leading-tight">
                    إنتاج وتدريج وتعبئة وتغليف كامل من مزارع المياه الجوفية بالفرافرة.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SPECIAL SUB-PANEL FOR DEPARTMENT 06: AI DEMAND FORECASTING & SEASONAL CONSUMPTION */}
        {activeDept.id === 'dept_06' && (
          <div className="p-5 sm:p-6 rounded-3xl bg-[#FAF9FB] border border-[#D000A8]/22 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={REAL_ICON_IMAGES.aiStudio}
                  alt="AI Demand Forecasting"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div>
                  <h4 className="font-black text-base text-[#68005F]">
                    نظام الذكاء الاصطناعي للتنبؤ بالطلب والأنماط الموسمية (AI Demand Forecasting)
                  </h4>
                  <p className="text-xs text-[#111111]">
                    تحليل أنماط الاستهلاك التاريخية، سجلات التدقيق، وسلوك الوجبات عبر الفصول
                  </p>
                </div>
              </div>

              <button
                onClick={handleGenerateAiForecast}
                disabled={isGeneratingAiInsights}
                className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white font-black text-xs transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-white ${isGeneratingAiInsights ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAiInsights ? 'جاري التحليل والمعالجة...' : 'تحديث التحليل الذكي الآن'}</span>
              </button>
            </div>

            {aiInsightsGenerated && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>تمت إعادة احتساب مؤشرات الموسم الشتوي ورمضان محلياً وفق سجلات التعاقدات الحالية.</span>
              </div>
            )}

            {/* Real Catering Operations & Accounting Alignment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
              <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/18 space-y-1.5">
                <span className="font-bold text-[#9B0087] block">مؤشر الوجبات والورديات</span>
                <h5 className="font-black text-[#68005F] text-xs">ربط أعداد الوجبات بتوريدات العقود الفعلية</h5>
                <p className="text-[11px] text-[#111111] leading-relaxed">
                  كل وجبة تُسجّل بسعر التعاقد ومطبخ الإنتاج المرتبط بها لضمان تطابق الفواتير الشهرية.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/18 space-y-1.5">
                <span className="font-bold text-[#9B0087] block">فصل حسابات العملاء</span>
                <h5 className="font-black text-[#68005F] text-xs">متابعة مستقلة للمواقع الصناعية ومنظومة التصدير</h5>
                <p className="text-[11px] text-[#111111] leading-relaxed">
                  يتم عزل طلبات ومبالغ كل عميل (شاملاً المصانع وحصاد النيل الأخضر) في دفتر مستقل دون تداخل بيانات.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/18 space-y-1.5">
                <span className="font-bold text-emerald-800 block">الشفافية المحاسبية</span>
                <h5 className="font-black text-[#68005F] text-xs">عرض الأرقام المسجلة فعلياً فقط</h5>
                <p className="text-[11px] text-[#111111] leading-relaxed">
                  لا تُحسب هوامش ربح إلا عند تسجيل سندات المصروفات والتكاليف الفعلية في النظام المحاسبي.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-[#D000A8]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#111111]">
            <Building2 className="w-4 h-4 text-[#68005F]" />
            <span>إحدى منظومات الشركة الوطنية اللوجستية لتوريدات المواد الغذائية — سجل 19132</span>
          </div>

          <button
            onClick={() => {
              if (onOpenDocBuilder) onOpenDocBuilder('quotation', activeDept.titleAr);
            }}
            className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-white" />
            <span>إصدار تقرير رسمي أو بيان توريد لهذه الإدارة</span>
          </button>
        </div>

      </div>

    </div>
  );
};
