import React from 'react';
import { 
  ChefHat, 
  Building2, 
  Hourglass, 
  ShieldCheck, 
  Percent, 
  Sparkles,
  TrendingUp,
  Award
} from 'lucide-react';

interface StatsBannerProps {
  isRtl: boolean;
  totalModules: number;
  accessibleCount: number;
  roleTitle: string;
}

export const StatsBanner: React.FC<StatsBannerProps> = ({
  isRtl,
  totalModules,
  accessibleCount,
  roleTitle
}) => {
  return (
    <div className="mb-8 space-y-4">
      {/* Corporate Trust Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-white p-4 sm:p-6 text-[#111111] shadow-sm border border-[#D000A8]/22">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-8 h-8 rounded-xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold tracking-wider uppercase text-[#68005F] bg-[#FFFFFF] border border-[#D000A8]/20 px-2.5 py-0.5 rounded-lg">
                {isRtl ? 'الشركة الوطنية اللوجستية' : 'National Logistics Corporation'}
              </span>
              <span className="text-xs bg-[#FFFFFF] border border-[#D000A8]/20 text-[#111111] font-semibold px-2 py-0.5 rounded-lg">
                ISO 22000 & HACCP
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#68005F]">
              {isRtl
                ? 'جودة تستحق الثقة — عروض خاصة لعملاء الوطنية اللوجستية'
                : 'Quality Deserving Trust — Special Offers for National Logistics Clients'}
            </h1>
            <p className="text-xs sm:text-sm text-[#111111] max-w-2xl font-medium">
              {isRtl
                ? 'إدارة متكاملة لـ 5 مطابخ مركزية معتمدة، مواقع استراتيجية، وفرص تعاقد بمزايا حصرية لعملائنا التابعين للشركة وفقاً للاعتماد الإداري.'
                : 'Centralized command for 5 central kitchens, strategic facilities, and exclusive partner benefits.'}
            </p>
          </div>

          {/* Quick RBAC indicator status */}
          <div className="bg-[#FFFFFF] rounded-xl p-3 border border-[#D000A8]/20 flex items-center gap-4 shrink-0">
            <div>
              <div className="text-[11px] text-[#68005F] font-bold">
                {isRtl ? 'صلاحياتك الحالية' : 'Current RBAC Scope'}
              </div>
              <div className="text-sm font-extrabold text-[#111111] truncate max-w-[160px]">
                {roleTitle}
              </div>
            </div>
            <div className="h-8 w-px bg-[#D000A8]/20" />
            <div className="text-center">
              <div className="text-lg font-black text-[#68005F] tabular-nums">
                {accessibleCount}<span className="text-xs text-[#4A4A4A] font-normal">/{totalModules}</span>
              </div>
              <div className="text-[10px] text-[#111111] font-semibold uppercase">
                {isRtl ? 'موديول متاح' : 'Unlocked'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Essential Operational Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Central Kitchens */}
        <div className="rounded-xl p-3.5 sm:p-4 bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#68005F]">
              {isRtl ? 'المطابخ المركزية (3)' : 'Central Kitchens (3)'}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#111111] tabular-nums mt-0.5">
              18,500 <span className="text-xs font-semibold text-[#4A4A4A]">{isRtl ? 'وجبة/يوم' : 'meals/d'}</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{isRtl ? '14,240 منتجة اليوم' : '14,240 cooked today'}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center shrink-0">
            <ChefHat className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2: Active Sites */}
        <div className="rounded-xl p-3.5 sm:p-4 bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#68005F]">
              {isRtl ? 'المواقع المتعاقدة' : 'Active Sites'}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#111111] tabular-nums mt-0.5">
              3 <span className="text-xs font-semibold text-[#4A4A4A]">{isRtl ? 'مواقع استراتيجية' : 'live facilities'}</span>
            </div>
            <div className="text-[11px] text-[#111111] font-medium mt-1">
              {isRtl ? 'رويال · الألمانية · الشروق' : 'Royal · German · Shorouk'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Pending Contracts */}
        <div className="rounded-xl p-3.5 sm:p-4 bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#68005F]">
              {isRtl ? 'صفقات تحت الانتظار' : 'Pending Deals'}
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#111111] tabular-nums mt-0.5">
              14.8M <span className="text-xs font-semibold text-[#4A4A4A]">{isRtl ? 'ج.م قيمة متوقعة' : 'EGP Pipeline'}</span>
            </div>
            <div className="text-[11px] text-[#111111] font-medium mt-1">
              {isRtl ? '5 جهات قيد التفاوض' : '5 prospects in pipeline'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center shrink-0">
            <Hourglass className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4: Food Safety & HACCP */}
        <div className="rounded-xl p-3.5 sm:p-4 bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#68005F]">
              {isRtl ? 'الهايجين وسلامة الغذاء' : 'HACCP & Food Safety'}
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums mt-0.5">
              99.4% <span className="text-xs font-semibold text-[#4A4A4A]">{isRtl ? 'امتثال صحي' : 'Compliance'}</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-1">
              {isRtl ? '0 حوادث (240 يوماً متصلة)' : 'Zero incidents (240 days)'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};
