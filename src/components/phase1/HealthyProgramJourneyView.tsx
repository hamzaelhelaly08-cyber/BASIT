import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  Sparkles,
  ShoppingCart,
  ShieldCheck,
  Clock,
  Award,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import type { HealthyNutritionProgram, DayMealPlan } from '../../data/healthyProgramsData';
import { HealthyDayMealIcon, HealthyProgramIcon } from './HealthyProgramIcons';

export type SubscriptionBillingCycle = 'weekly' | 'monthly';

interface HealthyProgramJourneyViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  program: HealthyNutritionProgram;
  completedDays: number[];
  isSubscribedInCart: boolean;
  onToggleDayComplete: (programId: HealthyNutritionProgram['id'], dayNumber: number) => void;
  onSubscribe: (program: HealthyNutritionProgram, cycle: SubscriptionBillingCycle) => void;
  onOpenCart: () => void;
  onBack: () => void;
}

export const HealthyProgramJourneyView: React.FC<HealthyProgramJourneyViewProps> = ({
  lang,
  currencyLabel,
  program,
  completedDays,
  isSubscribedInCart,
  onToggleDayComplete,
  onSubscribe,
  onOpenCart,
  onBack,
}) => {
  const isRtl = lang === 'ar';
  const [selectedDayNum, setSelectedDayNum] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [billingCycle, setBillingCycle] = useState<SubscriptionBillingCycle>('weekly');
  const dayDetailRef = useRef<HTMLElement | null>(null);

  const selectedDay: DayMealPlan = useMemo(
    () => program.days.find((d) => d.dayNumber === selectedDayNum) || program.days[0],
    [program.days, selectedDayNum]
  );

  const activeDaysCount = completedDays.length;
  const commitmentPercent = Math.round((activeDaysCount / 6) * 100);
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (commitmentPercent / 100) * ringCircumference;

  const isSelectedDayDone = completedDays.includes(selectedDay.dayNumber);
  const activePrice = billingCycle === 'weekly' ? program.weeklyPriceEgp : program.monthlyPriceEgp;

  const handleOpenDay = (dayNum: 1 | 2 | 3 | 4 | 5 | 6) => {
    setSelectedDayNum(dayNum);
    requestAnimationFrame(() => {
      dayDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <div
      data-no-islamic
      className="space-y-3.5 pb-6 text-[#FFFFFF]"
    >
      {/* Top Action Strip Matching Cloned Pill Buttons */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[linear-gradient(180deg,#E81DC4_0%,#9B0085_62%,#5A0052_100%)] border border-[#F5B335] text-[#FFFFFF] text-xs font-black inline-flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,179,53,0.45),0_0_12px_rgba(255,59,207,0.55)] cursor-pointer active:scale-95 transition-transform"
        >
          {isRtl ? (
            <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]" />
          ) : (
            <ArrowLeft className="w-3.5 h-3.5 text-[#FFFFFF]" />
          )}
          <span>{isRtl ? 'العودة للباقات' : 'Back'}</span>
        </button>

        {isSubscribedInCart && (
          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#F5B335] border border-[#FFFFFF]/80 text-[#250027] text-xs font-black inline-flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,179,53,0.65)] cursor-pointer active:scale-95 transition-transform"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{isRtl ? 'عرض الاشتراك بالسلة' : 'View Cart'}</span>
          </button>
        )}
      </div>

      {/* 1. CLONED BASIT HERO PROGRAM CARD (Identical Card Frame & Border System) */}
      <section
        data-no-islamic
        className="relative rounded-[18px] p-2 overflow-hidden bg-[linear-gradient(180deg,#9B0087_0%,#750068_55%,#43003D_100%)] border border-[#FF85EA]/85 shadow-[0_6px_24px_rgba(208,0,168,0.55),inset_0_1px_1.5px_rgba(255,255,255,0.45)]"
      >
        {program.badgeText && (
          <div className="absolute top-3 -end-8 z-20 rotate-[40deg] bg-[linear-gradient(90deg,#FFE28A,#F5B335)] text-[#250027] px-9 py-0.5 text-[10px] font-black tracking-wider shadow-sm">
            {program.badgeText}
          </div>
        )}

        {/* Bright Untinted Photo */}
        <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden border border-[#FFFFFF]/85 bg-white">
          <img
            src={program.coverImageUrl}
            alt={isRtl ? program.nameAr : program.nameEn}
            loading="eager"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="p-2.5 pt-3 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <HealthyProgramIcon iconKey={program.iconKey} className="w-5 h-5 shrink-0" />
                <h1 className="text-lg font-black text-[#FFFFFF] leading-tight">
                  {isRtl ? program.nameAr : program.nameEn}
                </h1>
              </div>
              <p className="text-[11px] font-bold text-[#F5B335]">
                {isRtl ? program.shortDescAr : program.shortDescEn} · 6 {isRtl ? 'أيام' : 'Days'}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#FFFFFF]/95">
            {isRtl ? program.fullDescAr : program.fullDescEn}
          </p>

          {/* Weekly & Monthly Price Cards (Cloned Track Card Style) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBillingCycle('weekly')}
              className={`min-h-[60px] p-2.5 rounded-[14px] text-start transition-all cursor-pointer border ${
                billingCycle === 'weekly'
                  ? 'bg-[linear-gradient(125deg,#B80097_0%,#750068_100%)] border-[#F5B335] shadow-[0_0_16px_rgba(245,179,53,0.45)]'
                  : 'bg-[#4A004F]/85 border-[#FF85EA]/55 hover:border-[#F5B335]'
              }`}
            >
              <div className="text-[10px] font-bold text-[#FFFFFF]/90">
                {isRtl ? 'الاشتراك الأسبوعي' : 'Weekly Plan'}
              </div>
              <div className="text-base font-black text-[#F5B335] tabular-nums mt-0.5">
                {program.weeklyPriceEgp} {currencyLabel}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`min-h-[60px] p-2.5 rounded-[14px] text-start transition-all cursor-pointer border ${
                billingCycle === 'monthly'
                  ? 'bg-[linear-gradient(125deg,#B80097_0%,#750068_100%)] border-[#F5B335] shadow-[0_0_16px_rgba(245,179,53,0.45)]'
                  : 'bg-[#4A004F]/85 border-[#FF85EA]/55 hover:border-[#F5B335]'
              }`}
            >
              <div className="text-[10px] font-bold text-[#FFFFFF]/90">
                {isRtl ? 'الاشتراك الشهري' : 'Monthly Plan'}
              </div>
              <div className="text-base font-black text-[#F5B335] tabular-nums mt-0.5">
                {program.monthlyPriceEgp} {currencyLabel}
              </div>
            </button>
          </div>

          {/* Exact Cloned < details / Subscribe Pill Button */}
          <button
            type="button"
            onClick={() => onSubscribe(program, billingCycle)}
            className="w-full min-h-[44px] px-4 rounded-full bg-[linear-gradient(180deg,#E81DC4_0%,#9B0085_62%,#5A0052_100%)] border border-[#F5B335] text-[#FFFFFF] text-xs font-black flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(245,179,53,0.45),0_0_14px_rgba(255,59,207,0.55)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            {isSubscribedInCart ? (
              <CheckCircle2 className="w-4 h-4 text-[#F5B335]" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#F5B335]" />
            )}
            <span>
              {isRtl
                ? `اشترك الآن (${activePrice} ${currencyLabel})`
                : `Subscribe Now (${activePrice} ${currencyLabel})`}
            </span>
          </button>
        </div>
      </section>

      {/* 2. PROGRAM PROGRESS CARD (Cloned Identical Card Frame) */}
      <section
        data-no-islamic
        className="rounded-[18px] p-3.5 bg-[linear-gradient(180deg,#8F007E_0%,#5B0053_100%)] border border-[#FF85EA]/85 shadow-[0_0_18px_rgba(255,59,207,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black text-[#FFFFFF] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#F5B335]" />
              <span>{isRtl ? 'مؤشر التقدم والالتزام' : 'Program Progress'}</span>
            </h2>
            <p className="text-[11px] text-[#FFFFFF]/85 mt-0.5">
              {isRtl
                ? 'سجّل إنجاز أيام الوجبات لتحديث تقدمك'
                : 'Complete daily meals to track your commitment'}
            </p>
          </div>

          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
              <defs>
                <linearGradient id="basitProgressRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF3BCF" />
                  <stop offset="100%" stopColor="#F5B335" />
                </linearGradient>
              </defs>
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="5.5"
              />
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="url(#basitProgressRingGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <span className="absolute text-xs font-black text-[#F5B335] tabular-nums">
              {commitmentPercent}%
            </span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#43003D] border border-[#FF85EA]/60 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#FF3BCF_0%,#F5B335_100%)] transition-all duration-500 ease-out"
            style={{ width: `${Math.max(commitmentPercent, 8)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/55 p-2.5 flex items-center justify-between gap-1.5">
            <div>
              <div className="text-[10px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'نسبة الالتزام' : 'Commitment'}
              </div>
              <div className="text-sm font-black text-[#F5B335] tabular-nums">
                {commitmentPercent}%
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-[#F5B335] shrink-0" />
          </div>

          <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/55 p-2.5 flex items-center justify-between gap-1.5">
            <div>
              <div className="text-[10px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'الأيام النشطة' : 'Active Days'}
              </div>
              <div className="text-sm font-black text-[#FFFFFF] tabular-nums">
                {activeDaysCount} / 6 {isRtl ? 'أيام' : 'days'}
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-[#FF3BCF] shrink-0" />
          </div>

          <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/55 p-2.5 flex items-center justify-between gap-1.5">
            <div>
              <div className="text-[10px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'السعرات اليومية' : 'Calories'}
              </div>
              <div className="text-sm font-black text-[#FFFFFF] tabular-nums">
                {program.dailyCaloriesOverview.toLocaleString('en-US')}{' '}
                <span className="text-[10px] text-[#F5B335]">kcal</span>
              </div>
            </div>
            <Flame className="w-4 h-4 text-[#F5B335] shrink-0" />
          </div>

          <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/55 p-2.5 flex items-center justify-between gap-1.5">
            <div>
              <div className="text-[10px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'البروتين اليومي' : 'Protein'}
              </div>
              <div className="text-sm font-black text-[#FFFFFF] tabular-nums">
                {program.dailyProteinOverview}{' '}
                <span className="text-[10px] text-[#FF3BCF]">g</span>
              </div>
            </div>
            <ShieldCheck className="w-4 h-4 text-[#FF3BCF] shrink-0" />
          </div>
        </div>
      </section>

      {/* 3. 6-DAY MEAL PROGRAM GRID (Cloned BASIT Card Components — Clean Untinted Photos) */}
      <section className="space-y-2.5">
        <div className="inline-flex flex-col">
          <h2 className="text-[15px] font-black text-[#FFFFFF]">
            {isRtl ? 'برنامج الوجبات (6 أيام)' : '6-Day Meal Program'}
          </h2>
          <span className="h-[1.5px] w-full bg-[linear-gradient(90deg,#F5B335,transparent)] rounded-full mt-0.5" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {program.days.map((day) => {
            const isActive = day.dayNumber === selectedDay.dayNumber;
            const isDone = completedDays.includes(day.dayNumber);

            return (
              <button
                key={day.dayNumber}
                type="button"
                data-no-islamic
                onClick={() => handleOpenDay(day.dayNumber)}
                className={`rounded-[18px] p-1.5 text-start transition-transform active:scale-[0.98] flex flex-col justify-between cursor-pointer bg-[linear-gradient(180deg,#9B0087_0%,#750068_55%,#43003D_100%)] border ${
                  isActive
                    ? 'border-[#F5B335] ring-1 ring-[#F5B335] shadow-[0_0_20px_rgba(245,179,53,0.65)]'
                    : 'border-[#FF85EA]/85 shadow-[0_6px_18px_rgba(208,0,168,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)]'
                }`}
              >
                {/* Clean Framed Untinted Meal Image */}
                <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden border border-[#FFFFFF]/80 bg-white">
                  <img
                    src={day.imageUrl}
                    alt={isRtl ? day.mealNameAr : day.mealNameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Clean Footer Below Photo */}
                <div className="pt-2 pb-1 px-0.5 flex-1 flex flex-col justify-between gap-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-[#F5B335]">
                      <HealthyDayMealIcon iconKey={day.mealIconKey} className="w-3.5 h-3.5" />
                      <span>{isRtl ? day.dayTitleAr : day.dayTitleEn}</span>
                    </span>
                    {isDone && (
                      <Check className="w-3.5 h-3.5 text-[#F5B335] shrink-0" strokeWidth={2.8} />
                    )}
                  </div>
                  <h3 className="text-xs font-black text-[#FFFFFF] leading-snug line-clamp-2">
                    {isRtl ? day.mealNameAr : day.mealNameEn}
                  </h3>
                  <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold pt-1 border-t border-white/15 tabular-nums">
                    <span className="text-[#F5B335]">{day.calories} kcal</span>
                    <span className="text-[#FFFFFF]">{day.proteinGrams}g P</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. DAY DETAILS VIEW (Identical Cloned BASIT Card) */}
      <section
        ref={dayDetailRef}
        data-no-islamic
        className="rounded-[18px] p-2 overflow-hidden bg-[linear-gradient(180deg,#9B0087_0%,#750068_55%,#43003D_100%)] border border-[#F5B335] shadow-[0_0_24px_rgba(245,179,53,0.45),0_0_18px_rgba(255,59,207,0.45)]"
      >
        <div className="aspect-[16/10] w-full rounded-[12px] overflow-hidden border border-[#FFFFFF]/85 bg-white">
          <img
            src={selectedDay.imageUrl}
            alt={isRtl ? selectedDay.mealNameAr : selectedDay.mealNameEn}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-2.5 pt-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#F5B335]">
              <HealthyDayMealIcon iconKey={selectedDay.mealIconKey} className="w-4 h-4" />
              <span>{isRtl ? selectedDay.dayTitleAr : selectedDay.dayTitleEn}</span>
            </span>
          </div>

          <h3 className="text-sm font-black text-[#FFFFFF] leading-snug">
            {isRtl ? selectedDay.mealNameAr : selectedDay.mealNameEn}
          </h3>

          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="rounded-[12px] bg-[#43003D]/90 border border-[#FF85EA]/60 p-2">
              <div className="text-[9.5px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'السعرات' : 'Calories'}
              </div>
              <div className="text-xs font-black text-[#F5B335] tabular-nums mt-0.5">
                {selectedDay.calories}
              </div>
              <div className="text-[9px] text-[#FFFFFF]/75">kcal</div>
            </div>

            <div className="rounded-[12px] bg-[#43003D]/90 border border-[#FF85EA]/60 p-2">
              <div className="text-[9.5px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'البروتين' : 'Protein'}
              </div>
              <div className="text-xs font-black text-[#FF3BCF] tabular-nums mt-0.5">
                {selectedDay.proteinGrams}g
              </div>
              <div className="text-[9px] text-[#FFFFFF]/75">{isRtl ? 'صافي' : 'Lean'}</div>
            </div>

            <div className="rounded-[12px] bg-[#43003D]/90 border border-[#FF85EA]/60 p-2">
              <div className="text-[9.5px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'الكارب' : 'Carbs'}
              </div>
              <div className="text-xs font-black text-[#FFFFFF] tabular-nums mt-0.5">
                {selectedDay.carbsGrams}g
              </div>
              <div className="text-[9px] text-[#FFFFFF]/75">{isRtl ? 'نقي' : 'Clean'}</div>
            </div>

            <div className="rounded-[12px] bg-[#43003D]/90 border border-[#FF85EA]/60 p-2">
              <div className="text-[9.5px] font-bold text-[#FFFFFF]/80">
                {isRtl ? 'الدهون' : 'Fats'}
              </div>
              <div className="text-xs font-black text-[#FFFFFF] tabular-nums mt-0.5">
                {selectedDay.fatsGrams}g
              </div>
              <div className="text-[9px] text-[#FFFFFF]/75">{isRtl ? 'صحية' : 'Good'}</div>
            </div>
          </div>

          <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/50 p-3 space-y-1.5">
            <h4 className="text-xs font-black text-[#F5B335]">
              {isRtl ? 'الفوائد الغذائية' : 'Benefits'}
            </h4>
            <ul className="space-y-1">
              {(isRtl ? selectedDay.benefitsAr : selectedDay.benefitsEn).map((benefit) => (
                <li key={benefit} className="flex items-center gap-1.5 text-xs text-[#FFFFFF]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F5B335] shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/50 p-2.5 space-y-1">
              <div className="text-[11px] font-black text-[#F5B335] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isRtl ? 'ملاحظات غذائية' : 'Nutrition Notes'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#FFFFFF]/95">
                {isRtl ? selectedDay.nutritionNotesAr : selectedDay.nutritionNotesEn}
              </p>
            </div>

            <div className="rounded-[12px] bg-[#43003D]/85 border border-[#FF85EA]/50 p-2.5 space-y-1">
              <div className="text-[11px] font-black text-[#F5B335] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{isRtl ? 'الاستخدام الموصى به' : 'Recommended Usage'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#FFFFFF]/95">
                {isRtl ? selectedDay.recommendedUsageAr : selectedDay.recommendedUsageEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleDayComplete(program.id, selectedDay.dayNumber)}
            className={`w-full min-h-[42px] px-4 rounded-full text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform border ${
              isSelectedDayDone
                ? 'bg-[#F5B335] border-[#FFFFFF] text-[#250027]'
                : 'bg-[linear-gradient(180deg,#E81DC4_0%,#9B0085_62%,#5A0052_100%)] border-[#F5B335] text-[#FFFFFF] shadow-[0_0_14px_rgba(245,179,53,0.45),0_0_12px_rgba(255,59,207,0.55)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isSelectedDayDone
                ? isRtl
                  ? 'تم إنجاز اليوم ✓'
                  : 'Day Completed ✓'
                : isRtl
                  ? 'تسجيل إتمام اليوم'
                  : 'Complete Day'}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
