import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Droplets,
  Flame,
  HardHat,
  Users,
  Utensils,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import {
  HEALTHY_NUTRITION_PROGRAMS,
  type HealthyNutritionProgram,
  type HealthyProgramId,
} from '../../data/healthyProgramsData';

interface WorkerCalorieCalculatorProps {
  lang: LanguageCode;
  currencyLabel: string;
  onSelectProgram: (programId: HealthyProgramId) => void;
  onRequestQuote: () => void;
}

type CalcMode = 'crew' | 'single';
type Gender = 'male' | 'female';
type ActivityKey = 'light' | 'moderate' | 'heavy' | 'extreme';
type GoalKey = 'loss' | 'maintain' | 'energy';
type MealCoverageKey = '1' | '2' | '3';

const ACTIVITY_LEVELS: {
  key: ActivityKey;
  factor: number;
  labelAr: string;
  labelEn: string;
  subAr: string;
  subEn: string;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  waterLiters: number;
}[] = [
  {
    key: 'light',
    factor: 1.35,
    labelAr: 'مكتبي / إداري',
    labelEn: 'Office / Light',
    subAr: 'عمل إداري ومكتبي',
    subEn: 'Desk & admin staff',
    proteinPct: 0.25,
    carbsPct: 0.45,
    fatPct: 0.30,
    waterLiters: 2.2,
  },
  {
    key: 'moderate',
    factor: 1.55,
    labelAr: 'تشغيل خفيف',
    labelEn: 'Light Industrial',
    subAr: 'تعبئة وتغليف وتجهيز',
    subEn: 'Packing & light assembly',
    proteinPct: 0.25,
    carbsPct: 0.50,
    fatPct: 0.25,
    waterLiters: 2.8,
  },
  {
    key: 'heavy',
    factor: 1.725,
    labelAr: 'إنتاج ومخازن',
    labelEn: 'Heavy Industrial',
    subAr: 'خطوط إنتاج وتحميل ومصانع',
    subEn: 'Production lines & warehouse',
    proteinPct: 0.24,
    carbsPct: 0.53,
    fatPct: 0.23,
    waterLiters: 3.5,
  },
  {
    key: 'extreme',
    factor: 1.9,
    labelAr: 'مواقع شاقة',
    labelEn: 'Extreme Field Work',
    subAr: 'إنشاءات وبترول ومناطق نائية',
    subEn: 'Construction & oil rigs',
    proteinPct: 0.22,
    carbsPct: 0.56,
    fatPct: 0.22,
    waterLiters: 4.2,
  },
];

const MEAL_COVERAGE_OPTIONS: {
  key: MealCoverageKey;
  count: number;
  shareOfDaily: number;
  labelAr: string;
  labelEn: string;
  subAr: string;
  subEn: string;
}[] = [
  {
    key: '1',
    count: 1,
    shareOfDaily: 0.45,
    labelAr: 'وجبة رئيسية',
    labelEn: '1 Main Meal',
    subAr: '45% من الاحتياج اليومي',
    subEn: '45% of daily needs',
  },
  {
    key: '2',
    count: 2,
    shareOfDaily: 0.75,
    labelAr: 'وجبتان بالوردية',
    labelEn: '2 Shift Meals',
    subAr: '75% (فطار + غداء)',
    subEn: '75% (Breakfast + Lunch)',
  },
  {
    key: '3',
    count: 3,
    shareOfDaily: 1.0,
    labelAr: 'يوم كامل (3 وجبات)',
    labelEn: 'Full Day (3 Meals)',
    subAr: '100% إعاشة متكاملة',
    subEn: '100% full catering',
  },
];

const CREW_PRESETS = [25, 50, 100, 250, 500];

export const WorkerCalorieCalculator: React.FC<WorkerCalorieCalculatorProps> = ({
  lang,
  currencyLabel,
  onSelectProgram,
  onRequestQuote,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [mode, setMode] = useState<CalcMode>('crew');
  const [gender, setGender] = useState<Gender>('male');
  const [workerCount, setWorkerCount] = useState<number>(100);
  const [weightKg, setWeightKg] = useState<number>(76);
  const [heightCm, setHeightCm] = useState<number>(173);
  const [age, setAge] = useState<number>(32);
  const [activityKey, setActivityKey] = useState<ActivityKey>('heavy');
  const [goalKey, setGoalKey] = useState<GoalKey>('maintain');
  const [mealCoverage, setMealCoverage] = useState<MealCoverageKey>('1');
  const [workDaysPerWeek, setWorkDaysPerWeek] = useState<number>(6);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const activity = ACTIVITY_LEVELS.find((a) => a.key === activityKey) || ACTIVITY_LEVELS[2];
    const coverage = MEAL_COVERAGE_OPTIONS.find((m) => m.key === mealCoverage) || MEAL_COVERAGE_OPTIONS[0];

    const safeWeight = Math.max(40, Math.min(180, weightKg || 75));
    const safeHeight = Math.max(135, Math.min(220, heightCm || 172));
    const safeAge = Math.max(16, Math.min(75, age || 30));
    const safeCrew = mode === 'crew' ? Math.max(1, Math.min(5000, workerCount || 1)) : 1;

    // Mifflin-St Jeor Equation
    const bmr =
      gender === 'male'
        ? 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + 5
        : 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge - 161;

    const goalDelta = goalKey === 'loss' ? -350 : goalKey === 'energy' ? 350 : 0;
    const dailyWorkerKcal = Math.max(1200, Math.round((bmr * activity.factor + goalDelta) / 10) * 10);

    const shiftKcalPerWorker = Math.round((dailyWorkerKcal * coverage.shareOfDaily) / 10) * 10;
    const singleMealKcal = Math.round(shiftKcalPerWorker / coverage.count / 5) * 5;

    // Macro grams per worker for the selected meal coverage
    const proteinGrams = Math.round((shiftKcalPerWorker * activity.proteinPct) / 4);
    const carbsGrams = Math.round((shiftKcalPerWorker * activity.carbsPct) / 4);
    const fatGrams = Math.round((shiftKcalPerWorker * activity.fatPct) / 9);

    // Crew totals
    const totalDailyMeals = safeCrew * coverage.count;
    const totalDailyKcal = safeCrew * shiftKcalPerWorker;
    const totalWeeklyMeals = totalDailyMeals * workDaysPerWeek;
    const totalWaterLiters = Number((activity.waterLiters * safeCrew * coverage.shareOfDaily).toFixed(0));

    // Match closest BASIT Healthy nutrition program by dailyCaloriesOverview
    const matchedProgram: HealthyNutritionProgram = HEALTHY_NUTRITION_PROGRAMS.reduce((best, curr) => {
      const currDiff = Math.abs(curr.dailyCaloriesOverview - dailyWorkerKcal);
      const bestDiff = Math.abs(best.dailyCaloriesOverview - dailyWorkerKcal);
      return currDiff < bestDiff ? curr : best;
    }, HEALTHY_NUTRITION_PROGRAMS[0]);

    return {
      activity,
      coverage,
      safeCrew,
      dailyWorkerKcal,
      shiftKcalPerWorker,
      singleMealKcal,
      proteinGrams,
      carbsGrams,
      fatGrams,
      proteinPct: Math.round(activity.proteinPct * 100),
      carbsPct: Math.round(activity.carbsPct * 100),
      fatPct: Math.round(activity.fatPct * 100),
      totalDailyMeals,
      totalDailyKcal,
      totalWeeklyMeals,
      totalWaterLiters,
      waterPerWorker: activity.waterLiters,
      matchedProgram,
    };
  }, [activityKey, age, gender, goalKey, heightCm, mealCoverage, mode, weightKg, workDaysPerWeek, workerCount]);

  const handleCopySummary = () => {
    const text = isRtl
      ? [
          `ملخص احتياج السعرات الحرارية — باسط هيلثي`,
          `الوضع: ${mode === 'crew' ? `طاقم ${calc.safeCrew} عامل` : 'عامل واحد'}`,
          `طبيعة العمل: ${calc.activity.labelAr}`,
          `تغطية الوردية: ${calc.coverage.labelAr} (${workDaysPerWeek} أيام/أسبوع)`,
          `احتياج العامل اليومي: ${calc.dailyWorkerKcal.toLocaleString('en-US')} سعر حراري`,
          `سعرات الوجبة الواحدة: ${calc.singleMealKcal.toLocaleString('en-US')} سعر`,
          `الماكروز للوردية: بروتين ${calc.proteinGrams}جم · كربوهيدرات ${calc.carbsGrams}جم · دهون صحية ${calc.fatGrams}جم`,
          mode === 'crew'
            ? `إجمالي الوجبات اليومية: ${calc.totalDailyMeals.toLocaleString('en-US')} وجبة | أسبوعياً: ${calc.totalWeeklyMeals.toLocaleString('en-US')} وجبة`
            : `احتياج المياه اليومي: ${calc.waterPerWorker} لتر`,
          `البرنامج المقترح: ${calc.matchedProgram.nameAr} (${calc.matchedProgram.dailyCaloriesOverview} سعر/يوم)`,
        ].join('\n')
      : [
          `BASIT Healthy — Worker Calorie Summary`,
          `Mode: ${mode === 'crew' ? `${calc.safeCrew} Workers Crew` : 'Single Worker'}`,
          `Work Intensity: ${calc.activity.labelEn}`,
          `Shift Coverage: ${calc.coverage.labelEn} (${workDaysPerWeek} days/week)`,
          `Daily Target / Worker: ${calc.dailyWorkerKcal.toLocaleString('en-US')} kcal`,
          `Calories / Single Meal: ${calc.singleMealKcal.toLocaleString('en-US')} kcal`,
          `Macros / Shift: Protein ${calc.proteinGrams}g · Carbs ${calc.carbsGrams}g · Fats ${calc.fatGrams}g`,
          mode === 'crew'
            ? `Total Daily Meals: ${calc.totalDailyMeals.toLocaleString('en-US')} | Weekly: ${calc.totalWeeklyMeals.toLocaleString('en-US')}`
            : `Recommended Water: ${calc.waterPerWorker} L/day`,
          `Recommended Track: ${calc.matchedProgram.nameEn} (${calc.matchedProgram.dailyCaloriesOverview} kcal/day)`,
        ].join('\n');

    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <section
      data-no-islamic
      aria-label={isRtl ? 'حاسبة السعرات الحرارية لوجبات العمال' : 'Worker Meal Calorie Calculator'}
      className="basit-bento-card p-4 sm:p-5 space-y-4 bg-[#FFFFFF] text-[#111111]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#16A34A]/10 text-[#15803D] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-sm sm:text-base font-black text-[#68005F] leading-tight">
              {isRtl ? 'حاسبة سعرات وجبات العمال اليومية' : 'Worker Daily Calorie Calculator'}
            </h2>
            <p className="text-[11px] font-bold text-[#111111]/70 leading-snug">
              {isRtl
                ? 'احسب السعرات والماكروز بدقة لعامل واحد أو لوردية مصنع كاملة'
                : 'Calculate exact kcal & macros for a worker or a full factory shift'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopySummary}
          aria-label={isRtl ? 'نسخ الملخص' : 'Copy summary'}
          className="basit-pressable min-h-[36px] px-2.5 rounded-xl bg-[#68005F]/6 hover:bg-[#68005F]/12 text-[#68005F] text-[10.5px] font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? (isRtl ? 'تم النسخ' : 'Copied') : isRtl ? 'نسخ' : 'Copy'}</span>
        </button>
      </div>

      {/* Mode Switch: Full Crew vs Individual Worker */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#68005F]/6">
        <button
          type="button"
          onClick={() => setMode('crew')}
          className={`min-h-[40px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 ${
            mode === 'crew'
              ? 'bg-white text-[#68005F] shadow-sm'
              : 'text-[#111111]/70 hover:text-[#68005F]'
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span>{isRtl ? 'طاقم / وردية عمال' : 'Factory Shift Crew'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('single')}
          className={`min-h-[40px] px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 ${
            mode === 'single'
              ? 'bg-white text-[#68005F] shadow-sm'
              : 'text-[#111111]/70 hover:text-[#68005F]'
          }`}
        >
          <HardHat className="w-3.5 h-3.5 shrink-0" />
          <span>{isRtl ? 'عامل واحد' : 'Single Worker'}</span>
        </button>
      </div>

      {/* Controls Grid */}
      <div className="space-y-3.5">
        {/* Crew size control */}
        {mode === 'crew' && (
          <div className="rounded-2xl border border-[#68005F]/12 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="calc-crew-count" className="text-xs font-black text-[#68005F]">
                {isRtl ? 'عدد العمال في الوردية' : 'Workers per Shift'}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="calc-crew-count"
                  type="number"
                  min={1}
                  max={5000}
                  value={workerCount}
                  onChange={(e) => setWorkerCount(Math.max(1, Math.min(5000, Number(e.target.value) || 1)))}
                  className="w-20 h-8 px-2 rounded-lg border border-[#D000A8]/30 text-center text-xs font-black text-[#111111] tabular-nums focus:outline-none focus:border-[#D000A8]"
                />
                <span className="text-[11px] font-bold text-[#111111]/70">
                  {isRtl ? 'عامل' : 'staff'}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CREW_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWorkerCount(n)}
                  className={`px-3 py-1 rounded-full text-[11px] font-black tabular-nums cursor-pointer transition-all ${
                    workerCount === n
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-[#68005F]/5 text-[#68005F] hover:bg-[#68005F]/10'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Biometrics: Gender + Weight + Height + Age */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Gender & Age */}
          <div className="rounded-2xl border border-[#68005F]/12 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-black text-[#68005F]">
                {mode === 'crew'
                  ? isRtl
                    ? 'متوسط النوع والعمر'
                    : 'Avg Gender & Age'
                  : isRtl
                    ? 'النوع والعمر'
                    : 'Gender & Age'}
              </span>
              <div className="flex items-center gap-1">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black cursor-pointer transition-all ${
                      gender === g
                        ? 'bg-[#68005F] text-white'
                        : 'bg-[#68005F]/6 text-[#68005F]'
                    }`}
                  >
                    {g === 'male' ? (isRtl ? 'ذكور' : 'Male') : isRtl ? 'إناث' : 'Female'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#111111]/70">{isRtl ? 'العمر' : 'Age'}</span>
                <span className="font-black text-[#68005F] tabular-nums">
                  {age} {isRtl ? 'سنة' : 'yrs'}
                </span>
              </div>
              <input
                type="range"
                min={18}
                max={65}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full accent-[#D000A8] cursor-pointer"
              />
            </div>
          </div>

          {/* Weight & Height */}
          <div className="rounded-2xl border border-[#68005F]/12 p-3 space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#111111]/70">
                  {mode === 'crew'
                    ? isRtl
                      ? 'متوسط الوزن'
                      : 'Avg Weight'
                    : isRtl
                      ? 'الوزن'
                      : 'Weight'}
                </span>
                <span className="font-black text-[#68005F] tabular-nums">
                  {weightKg} {isRtl ? 'كجم' : 'kg'}
                </span>
              </div>
              <input
                type="range"
                min={45}
                max={135}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-[#16A34A] cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#111111]/70">
                  {mode === 'crew'
                    ? isRtl
                      ? 'متوسط الطول'
                      : 'Avg Height'
                    : isRtl
                      ? 'الطول'
                      : 'Height'}
                </span>
                <span className="font-black text-[#68005F] tabular-nums">
                  {heightCm} {isRtl ? 'سم' : 'cm'}
                </span>
              </div>
              <input
                type="range"
                min={145}
                max={205}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full accent-[#68005F] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Work Intensity Selector */}
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-black text-[#68005F]">
            {isRtl ? 'طبيعة المجهود البدني في العمل' : 'Work Physical Intensity'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ACTIVITY_LEVELS.map((lvl) => {
              const active = activityKey === lvl.key;
              return (
                <button
                  key={lvl.key}
                  type="button"
                  onClick={() => setActivityKey(lvl.key)}
                  className={`basit-pressable-soft p-2.5 rounded-2xl border text-start cursor-pointer transition-all ${
                    active
                      ? 'border-[#D000A8] bg-[#D000A8]/6 shadow-xs'
                      : 'border-[#68005F]/12 bg-white hover:border-[#68005F]/30'
                  }`}
                >
                  <div className={`text-xs font-black leading-tight ${active ? 'text-[#68005F]' : 'text-[#111111]'}`}>
                    {isRtl ? lvl.labelAr : lvl.labelEn}
                  </div>
                  <div className="text-[10px] font-bold text-[#111111]/65 mt-0.5 leading-snug">
                    {isRtl ? lvl.subAr : lvl.subEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Meal Coverage & Goal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-[11.5px] font-black text-[#68005F]">
              {isRtl ? 'عدد الوجبات المغطاة يومياً' : 'Daily Meals Covered'}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {MEAL_COVERAGE_OPTIONS.map((opt) => {
                const active = mealCoverage === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setMealCoverage(opt.key)}
                    className={`min-h-[48px] px-2 py-1.5 rounded-xl border text-center cursor-pointer transition-all ${
                      active
                        ? 'basit-glass-btn-primary text-white border-[#F5B335]'
                        : 'bg-white border-[#68005F]/12 text-[#111111] hover:border-[#68005F]/35'
                    }`}
                  >
                    <div className="text-[11px] font-black leading-tight">
                      {isRtl ? opt.labelAr : opt.labelEn}
                    </div>
                    <div className={`text-[9.5px] font-bold mt-0.5 ${active ? 'text-white/90' : 'text-[#111111]/60'}`}>
                      {Math.round(opt.shareOfDaily * 100)}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-black text-[#68005F]">
                {isRtl ? 'الهدف الغذائي للوجبة' : 'Nutrition Goal'}
              </span>
              {mode === 'crew' && (
                <div className="flex items-center gap-1">
                  {[5, 6, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setWorkDaysPerWeek(days)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer ${
                        workDaysPerWeek === days
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#16A34A]/10 text-[#15803D]'
                      }`}
                    >
                      {days}{isRtl ? 'أيام' : 'd'}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'loss', ar: 'خفيف ورشاقة', en: 'Lean' },
                  { id: 'maintain', ar: 'طاقة متوازنة', en: 'Balanced' },
                  { id: 'energy', ar: 'طاقة عالية', en: 'High Energy' },
                ] as { id: GoalKey; ar: string; en: string }[]
              ).map((g) => {
                const active = goalKey === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalKey(g.id)}
                    className={`min-h-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer transition-all ${
                      active
                        ? 'bg-[#16A34A] border-[#16A34A] text-white shadow-xs'
                        : 'bg-white border-[#68005F]/12 text-[#111111] hover:border-[#16A34A]/50'
                    }`}
                  >
                    {isRtl ? g.ar : g.en}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Computed Results Panel */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#68005F] via-[#7E0070] to-[#9B0087] p-4 sm:p-5 text-white space-y-4 shadow-[0_14px_32px_-12px_rgba(104,0,95,0.45)]">
        {/* KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/12 backdrop-blur-xs p-3 space-y-0.5">
            <div className="text-[10px] font-bold text-[#FFD966] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>{isRtl ? 'احتياج العامل / يوم' : 'Daily / Worker'}</span>
            </div>
            <div className="text-xl font-black tabular-nums leading-tight">
              {calc.dailyWorkerKcal.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] font-bold text-white/80">
              {isRtl ? 'سعر حراري' : 'kcal / day'}
            </div>
          </div>

          <div className="rounded-2xl bg-white/12 backdrop-blur-xs p-3 space-y-0.5">
            <div className="text-[10px] font-bold text-[#FFD966] flex items-center gap-1">
              <Utensils className="w-3.5 h-3.5 shrink-0" />
              <span>{isRtl ? 'سعرات الوجبة الواحدة' : 'Per Single Meal'}</span>
            </div>
            <div className="text-xl font-black tabular-nums leading-tight">
              {calc.singleMealKcal.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] font-bold text-white/80">
              {isRtl ? `× ${calc.coverage.count} وجبة بالوردية` : `× ${calc.coverage.count} meal(s)/shift`}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/12 backdrop-blur-xs p-3 space-y-0.5">
            <div className="text-[10px] font-bold text-[#FFD966] flex items-center gap-1">
              {mode === 'crew' ? (
                <Users className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Droplets className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {mode === 'crew'
                  ? isRtl
                    ? `إجمالي الوجبات / يوم`
                    : 'Total Meals / Day'
                  : isRtl
                    ? 'احتياج المياه / يوم'
                    : 'Daily Water'}
              </span>
            </div>
            <div className="text-xl font-black tabular-nums leading-tight">
              {mode === 'crew'
                ? calc.totalDailyMeals.toLocaleString('en-US')
                : `${calc.waterPerWorker} L`}
            </div>
            <div className="text-[10px] font-bold text-white/80 tabular-nums">
              {mode === 'crew'
                ? isRtl
                  ? `${calc.totalWeeklyMeals.toLocaleString('en-US')} وجبة أسبوعياً (${workDaysPerWeek} أيام)`
                  : `${calc.totalWeeklyMeals.toLocaleString('en-US')} meals/week (${workDaysPerWeek}d)`
                : isRtl
                  ? 'موزعة على مدار الوردية'
                  : 'Across shift hours'}
            </div>
          </div>
        </div>

        {/* Macro Stacked Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-black">
            <span>{isRtl ? 'توزيع الماكروز للوجبة/الوردية لكل عامل' : 'Macro Split per Worker / Shift'}</span>
            <span className="text-[#FFD966] tabular-nums">
              {calc.shiftKcalPerWorker.toLocaleString('en-US')} {isRtl ? 'سعر' : 'kcal'}
            </span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/15">
            <div
              style={{ width: `${calc.proteinPct}%` }}
              className="h-full bg-[#4ADE80] transition-all duration-300"
              title="Protein"
            />
            <div
              style={{ width: `${calc.carbsPct}%` }}
              className="h-full bg-[#FFD966] transition-all duration-300"
              title="Carbs"
            />
            <div
              style={{ width: `${calc.fatPct}%` }}
              className="h-full bg-[#FF69E1] transition-all duration-300"
              title="Healthy Fats"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-0.5">
            <div className="rounded-xl bg-white/10 py-1.5 px-1">
              <div className="text-[10px] font-bold text-[#86EFAC]">{isRtl ? 'بروتين' : 'Protein'}</div>
              <div className="text-xs font-black tabular-nums">{calc.proteinGrams}g ({calc.proteinPct}%)</div>
            </div>
            <div className="rounded-xl bg-white/10 py-1.5 px-1">
              <div className="text-[10px] font-bold text-[#FFD966]">{isRtl ? 'كربوهيدرات' : 'Carbs'}</div>
              <div className="text-xs font-black tabular-nums">{calc.carbsGrams}g ({calc.carbsPct}%)</div>
            </div>
            <div className="rounded-xl bg-white/10 py-1.5 px-1">
              <div className="text-[10px] font-bold text-[#FFB8F0]">{isRtl ? 'دهون صحية' : 'Fats'}</div>
              <div className="text-xs font-black tabular-nums">{calc.fatGrams}g ({calc.fatPct}%)</div>
            </div>
          </div>
        </div>

        {/* Crew Total Energy & Hydration Line */}
        {mode === 'crew' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-white/90 pt-1 border-t border-white/15">
            <span className="tabular-nums">
              {isRtl
                ? `إجمالي الطاقة اليومية للطاقم: ${calc.totalDailyKcal.toLocaleString('en-US')} سعر حراري`
                : `Total Crew Shift Energy: ${calc.totalDailyKcal.toLocaleString('en-US')} kcal`}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[#86EFAC]">
              <Droplets className="w-3.5 h-3.5" />
              {isRtl
                ? `مياه مقترحة للوردية: ${calc.totalWaterLiters.toLocaleString('en-US')} لتر`
                : `Shift Hydration: ${calc.totalWaterLiters.toLocaleString('en-US')} L`}
            </span>
          </div>
        )}
      </div>

      {/* Matched BASIT Healthy Program Action Card */}
      <div className="rounded-2xl border border-[#16A34A]/25 bg-[#16A34A]/4 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={calc.matchedProgram.coverImageUrl}
            alt={isRtl ? calc.matchedProgram.nameAr : calc.matchedProgram.nameEn}
            className="w-12 h-12 rounded-xl object-cover object-top shrink-0"
          />
          <div className="min-w-0 space-y-0.5">
            <div className="text-[10.5px] font-black text-[#15803D]">
              {isRtl ? 'البرنامج الأنسب تلقائياً حسب السعرات' : 'Closest Recommended Track'}
            </div>
            <div className="text-xs sm:text-sm font-black text-[#68005F] truncate">
              {isRtl ? calc.matchedProgram.nameAr : calc.matchedProgram.nameEn} ·{' '}
              <span className="tabular-nums text-[#111111]">
                {calc.matchedProgram.dailyCaloriesOverview} {isRtl ? 'سعر/يوم' : 'kcal/d'}
              </span>
            </div>
            <div className="text-[10.5px] font-bold text-[#111111]/70 tabular-nums">
              {isRtl
                ? `يبدأ من ${calc.matchedProgram.weeklyPriceEgp} ${currencyLabel} / أسبوع`
                : `From ${calc.matchedProgram.weeklyPriceEgp} ${currencyLabel}/week`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectProgram(calc.matchedProgram.id)}
            className="flex-1 sm:flex-initial min-h-[38px] px-3 rounded-xl bg-white border border-[#68005F]/20 text-[#68005F] text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span>{isRtl ? 'عرض الخطة' : 'View Plan'}</span>
            <NavArrow className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRequestQuote}
            className="flex-1 sm:flex-initial min-h-[38px] px-3.5 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span>{mode === 'crew' ? (isRtl ? 'عرض سعر للطاقم' : 'Crew Quote') : isRtl ? 'طلب عرض سعر' : 'Get Quote'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
