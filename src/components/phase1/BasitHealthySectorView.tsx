import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  HeartPulse,
  Plus,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../../data/phase1Data';
import { CATERING_MEAL_PACKAGES } from '../../data/freshWorldData';
import {
  HEALTHY_NUTRITION_PROGRAMS,
  loadHealthyJourneyProgress,
  saveHealthyJourneyProgress,
  type HealthyNutritionProgram,
  type HealthyProgramId,
  type ProgramProgressMap,
} from '../../data/healthyProgramsData';
import type { Phase1CartItem } from '../Phase1CartDrawer';
import {
  HealthyProgramJourneyView,
  type SubscriptionBillingCycle,
} from './HealthyProgramJourneyView';

interface BasitHealthySectorViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  cartItems: Phase1CartItem[];
  onAddProduct: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  onOpenCart: () => void;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onRequestHealthyQuote: () => void;
  onOpenBasitCard?: () => void;
  onBackHome?: () => void;
}

const BASIT_CARD_IMG = '/assets/aistudio/image_34dded3f.png';

const MAIN_FIVE_IDS: HealthyProgramId[] = [
  'rashaqa',
  'rashaqa_plus',
  'fit_life',
  'fit_life_plus',
  'power',
];

const TRACK_SIX_IDS: HealthyProgramId[] = [
  'rashaqa',
  'rashaqa_plus',
  'fit_life',
  'fit_life_plus',
  'power',
  'power_max',
];

export const BasitHealthySectorView: React.FC<BasitHealthySectorViewProps> = ({
  lang,
  currencyLabel,
  cartItems,
  onAddProduct,
  onOpenCart,
  onSelectMenu,
  onRequestHealthyQuote,
  onOpenBasitCard,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;
  const [activeProgramId, setActiveProgramId] = useState<HealthyProgramId | null>(null);
  const [allPackagesModalOpen, setAllPackagesModalOpen] = useState(false);
  const [readyMealsModalOpen, setReadyMealsModalOpen] = useState(false);
  const [progressMap, setProgressMap] = useState<ProgramProgressMap>(() =>
    loadHealthyJourneyProgress()
  );

  const healthyMenu = useMemo(
    () =>
      EIGHT_CATERING_MENUS.find((m) => m.id === 'menu_healthy_gym') ||
      EIGHT_CATERING_MENUS[0],
    []
  );

  const healthyFreshItems = useMemo(
    () => CATERING_MEAL_PACKAGES.filter((p) => p.segment === 'healthy'),
    []
  );

  const activeProgram = useMemo(
    () =>
      activeProgramId
        ? HEALTHY_NUTRITION_PROGRAMS.find((p) => p.id === activeProgramId) || null
        : null,
    [activeProgramId]
  );

  const mainFivePrograms = useMemo(
    () =>
      MAIN_FIVE_IDS.map((id) => HEALTHY_NUTRITION_PROGRAMS.find((p) => p.id === id)).filter(
        (p): p is HealthyNutritionProgram => Boolean(p)
      ),
    []
  );

  const trackSixPrograms = useMemo(
    () =>
      TRACK_SIX_IDS.map((id) => HEALTHY_NUTRITION_PROGRAMS.find((p) => p.id === id)).filter(
        (p): p is HealthyNutritionProgram => Boolean(p)
      ),
    []
  );

  const getQty = (id: string) =>
    cartItems.find((c) => c.id === id)?.quantity || 0;

  const isProgramInCart = (programId: HealthyProgramId) =>
    cartItems.some(
      (c) =>
        c.id === `prog_${programId}_weekly` || c.id === `prog_${programId}_monthly`
    );

  const handleToggleDayComplete = (programId: HealthyProgramId, dayNumber: number) => {
    setProgressMap((prev) => {
      const current = prev[programId] || [];
      const nextDays = current.includes(dayNumber)
        ? current.filter((d) => d !== dayNumber)
        : [...current, dayNumber].sort((a, b) => a - b);
      const updated: ProgramProgressMap = {
        ...prev,
        [programId]: nextDays,
      };
      saveHealthyJourneyProgress(updated);
      return updated;
    });
  };

  const handleSubscribeProgram = (
    program: HealthyNutritionProgram,
    cycle: SubscriptionBillingCycle = 'weekly'
  ) => {
    const isWeekly = cycle === 'weekly';
    const price = isWeekly ? program.weeklyPriceEgp : program.monthlyPriceEgp;
    onAddProduct({
      id: `prog_${program.id}_${cycle}`,
      nameAr: `اشتراك برنامج ${program.nameAr} (${isWeekly ? 'أسبوعي · 6 أيام' : 'شهري'})`,
      nameEn: `${program.nameEn} (${isWeekly ? 'Weekly 6-Day' : 'Monthly'} Plan)`,
      kitchenNameAr: 'التغذية الصحية والبرامج الغذائية · باسط',
      kitchenNameEn: 'BASIT Healthy Nutrition Programs',
      approvedPrice: price,
      imageUrl: program.coverImageUrl,
    });
  };

  return (
    <div
      data-no-islamic
      dir={isRtl ? 'rtl' : 'ltr'}
      className="w-full space-y-4 pb-6 text-white"
    >
      {/* ROUTE A: INTERACTIVE PROGRAM JOURNEY VIEW */}
      {activeProgram ? (
        <HealthyProgramJourneyView
          lang={lang}
          currencyLabel={currencyLabel}
          program={activeProgram}
          completedDays={progressMap[activeProgram.id] || []}
          isSubscribedInCart={isProgramInCart(activeProgram.id)}
          onToggleDayComplete={handleToggleDayComplete}
          onSubscribe={handleSubscribeProgram}
          onOpenCart={onOpenCart}
          onBack={() => setActiveProgramId(null)}
        />
      ) : (
        /* ROUTE B: RESPONSIVE MOBILE HEALTHY NUTRITION HUB (Matches BASIT Reference Design) */
        <>
          {/* 0. Official BASIT HEALTHY Identity Header */}
          <div className="w-full rounded-[20px] bg-[linear-gradient(135deg,#2C0630_0%,#4A004F_100%)] border border-[#F5B335]/65 p-3 flex items-center gap-3 shadow-md">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#FFD966]/75 bg-[#260422] shrink-0">
              <img
                src="/assets/aistudio/basit_healthy_icon.png"
                alt={isRtl ? 'شعار باسط هيلثي' : 'BASIT Healthy Emblem'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.06]"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="font-latin text-[10px] font-black tracking-wider text-[#A3E635]">
                BASIT HEALTHY · NUTRITION PROGRAMS
              </div>
              <h2 className="text-sm font-black text-white truncate">
                {isRtl ? 'باسط هيلثي — البرامج الغذائية الصحية' : 'BASIT Healthy — Daily Meal Programs'}
              </h2>
              <p className="text-[11px] font-medium text-white/80 truncate">
                {isRtl
                  ? 'وجبات محسوبة السعرات للياقة والصحة اليومية'
                  : 'Calorie-counted meal subscriptions for fitness & daily health'}
              </p>
            </div>
          </div>

          {/* 1. BASIT Card Benefits Banner */}
          <button
            type="button"
            onClick={() => onOpenBasitCard?.()}
            className="w-full rounded-[20px] bg-[linear-gradient(135deg,#4A004F_0%,#750068_55%,#38003C_100%)] border border-[#F5B335]/65 p-3 flex items-center justify-between gap-3 text-start cursor-pointer shadow-md active:scale-[0.99] transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-10 rounded-xl overflow-hidden border border-[#FFD966]/70 bg-[#250027] shrink-0">
                <img
                  src={BASIT_CARD_IMG}
                  alt={isRtl ? 'كارت باسط' : 'BASIT Card'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[10.5px] font-black text-[#FFD966] flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  <span>{isRtl ? 'بطاقة المزايا' : 'BASIT Card'}</span>
                </div>
                <div className="text-xs font-black text-white truncate">
                  {isRtl ? 'شريكك في التميز — خصم 10% على الباقات' : '10% Off All Nutrition Plans'}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1.5 rounded-xl bg-[#FFD966] text-[#250027] text-[10.5px] font-black shrink-0 inline-flex items-center gap-1">
              <span>{isRtl ? 'المزايا' : 'Perks'}</span>
              <NavArrow className="w-3 h-3" />
            </span>
          </button>

          {/* 2. Main Packages Horizontal Strip + View All */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-sm font-black text-white flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-[#FFD966]" />
                <span>{isRtl ? 'الباقات الرئيسية' : 'Main Packages'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setAllPackagesModalOpen(true)}
                className="text-xs font-black text-[#FFD966] inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>{isRtl ? 'عرض الكل' : 'View All'}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-stretch gap-3 overflow-x-auto scrollbar-none pb-1">
              {mainFivePrograms.map((prog) => (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setActiveProgramId(prog.id)}
                  data-no-islamic
                  className="relative w-[134px] h-[156px] shrink-0 rounded-[18px] overflow-hidden border border-[#F5B335]/50 hover:border-[#FFD966] bg-[#350930] text-start cursor-pointer active:scale-[0.98] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.65)] transition-all group"
                >
                  <img
                    src={prog.coverImageUrl}
                    alt={isRtl ? prog.nameAr : prog.nameEn}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(22,2,19,0.95)_100%)]"
                  />
                  <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-[#260422]/85 border border-[#F5B335]/40 text-[#FFD966] text-[9px] font-black tabular-nums">
                    {prog.dailyCaloriesOverview} {isRtl ? 'سعر' : 'kcal'}
                  </span>
                  <div className="absolute inset-x-2.5 bottom-2 space-y-0.5">
                    <div className="text-[11px] font-black text-white leading-tight line-clamp-2">
                      {isRtl ? prog.nameAr : prog.nameEn}
                    </div>
                    <div className="text-[10px] font-black text-[#FFD966] tabular-nums">
                      {prog.weeklyPriceEgp} {isRtl ? 'ج.م/أسبوع' : `${currencyLabel}/wk`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 3. Browse Tracks & Packages (2x3 Visual Grid) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-sm font-black text-white">
                {isRtl ? 'تصفح المسارات والباقات' : 'Browse Plans & Tracks'}
              </h2>
              <button
                type="button"
                onClick={() => setReadyMealsModalOpen(true)}
                className="text-xs font-black text-[#FF3BCF] inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>{isRtl ? 'وجبات جاهزة' : 'Ready Meals'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {trackSixPrograms.map((prog) => {
                const completedCount = (progressMap[prog.id] || []).length;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setActiveProgramId(prog.id)}
                    className="relative h-[136px] rounded-[18px] overflow-hidden border border-[#F5B335]/50 hover:border-[#FFD966] bg-[#38003C] text-start cursor-pointer group active:scale-[0.98] transition-all shadow-md"
                  >
                    <img
                      src={prog.coverImageUrl}
                      alt={isRtl ? prog.nameAr : prog.nameEn}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[linear-gradient(180deg,rgba(37,0,39,0.1)_0%,rgba(28,0,30,0.94)_100%)]"
                    />
                    {prog.badgeText && (
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-[#F5B335] text-[#250027] text-[9px] font-black shadow-xs">
                        {prog.badgeText}
                      </span>
                    )}
                    {completedCount > 0 && (
                      <span className="absolute top-2 end-2 px-1.5 py-0.5 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white text-[9px] font-black tabular-nums">
                        {completedCount}/6
                      </span>
                    )}
                    <div className="absolute inset-x-2.5 bottom-2 space-y-0.5">
                      <h3 className="text-xs font-black text-white leading-tight line-clamp-2">
                        {isRtl ? prog.nameAr : prog.nameEn}
                      </h3>
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="text-white/85 flex items-center gap-0.5 tabular-nums">
                          <Flame className="w-3 h-3 text-[#FFD966] shrink-0" />
                          <span>{prog.dailyCaloriesOverview} {isRtl ? 'سعر' : 'kcal'}</span>
                        </span>
                        <span className="font-black text-[#FFD966] shrink-0 tabular-nums">
                          {prog.weeklyPriceEgp} {currencyLabel}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Corporate & Hotel Health Office Banner */}
          <button
            type="button"
            onClick={onRequestHealthyQuote}
            className="w-full rounded-[20px] bg-[linear-gradient(135deg,#4A004F_0%,#750068_60%,#250027_100%)] border border-[#FFD966]/70 p-3.5 flex items-center justify-between gap-3 text-start cursor-pointer shadow-md active:scale-[0.99] transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#38003C] border border-[#FFD966]/70 text-[#FFD966] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[10.5px] font-black text-[#FFD966]">
                  {isRtl ? 'شركات · المكتب الصحي' : 'Corporate Wellness'}
                </div>
                <div className="text-xs font-black text-white leading-snug">
                  {isRtl ? 'تغذية طبية ومؤسسية للشركات والفنادق' : 'Hospitality & Corporate Meal Plans'}
                </div>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#250027] text-[11px] font-black shrink-0 inline-flex items-center gap-1">
              <span>{isRtl ? 'طلب عرض' : 'Quote'}</span>
              <NavArrow className="w-3 h-3" />
            </span>
          </button>
        </>
      )}

      {/* Modal: All 6 Programs */}
      {allPackagesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          onClick={() => setAllPackagesModalOpen(false)}
        >
          <div
            data-no-islamic
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[405px] max-h-[84vh] overflow-y-auto rounded-[20px] p-3.5 bg-[linear-gradient(180deg,#9B0087_0%,#5B0053_100%)] border border-[#F5B335] shadow-[0_0_28px_rgba(255,59,207,0.65)] space-y-3 text-[#FFFFFF]"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FF85EA]/40">
              <h3 className="text-sm font-black text-[#FFFFFF]">
                {isRtl ? 'جميع الباقات الغذائية (6 برامج)' : 'All 6 Nutrition Programs'}
              </h3>
              <button
                type="button"
                onClick={() => setAllPackagesModalOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-full bg-[#43003D] border border-[#FF85EA]/60 flex items-center justify-center text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {HEALTHY_NUTRITION_PROGRAMS.map((program) => (
                <div
                  key={program.id}
                  data-no-islamic
                  className="relative rounded-[18px] p-0 bg-[linear-gradient(180deg,#5A0B52_0%,#350930_100%)] border border-[#F5B335]/60 shadow-[0_8px_20px_rgba(0,0,0,0.45)] flex flex-col justify-between overflow-hidden"
                >
                  {program.badgeText && (
                    <div className="absolute top-2 -end-7 z-20 rotate-[42deg] bg-[linear-gradient(90deg,#FFE28A,#F5B335)] text-[#250027] px-8 py-0.5 text-[9px] font-black tracking-wider shadow-xs">
                      {program.badgeText}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAllPackagesModalOpen(false);
                      setActiveProgramId(program.id);
                    }}
                    className="aspect-square w-full overflow-hidden bg-[#260422] block cursor-pointer"
                  >
                    <img
                      src={program.coverImageUrl}
                      alt={isRtl ? program.nameAr : program.nameEn}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                  <div className="p-2.5 text-center space-y-1">
                    <div className="text-xs font-black text-[#FFFFFF]">
                      {isRtl ? program.nameAr : program.nameEn}
                    </div>
                    <div className="text-[10px] text-[#FFFFFF]/85 line-clamp-1">
                      {isRtl ? program.shortDescAr : program.shortDescEn}
                    </div>
                    <div className="text-sm font-black text-[#F5B335] tabular-nums">
                      {program.weeklyPriceEgp} {currencyLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAllPackagesModalOpen(false);
                        setActiveProgramId(program.id);
                      }}
                      className="mt-1 w-full min-h-[32px] px-2 rounded-full bg-[linear-gradient(180deg,#E81DC4_0%,#9B0085_62%,#5A0052_100%)] border border-[#F5B335] text-white text-[11px] font-black inline-flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <span>{isRtl ? 'تفاصيل' : 'Details'}</span>
                      {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setAllPackagesModalOpen(false);
                setReadyMealsModalOpen(true);
              }}
              className="w-full min-h-[42px] rounded-full bg-[#43003D] border border-[#F5B335] text-[#F5B335] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{isRtl ? 'عرض الوجبات الجاهزة ومنيو الجيم' : 'Browse Ready Meals & Gym Menu'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal: Ready Meals & Approved Gym Menu */}
      {readyMealsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          onClick={() => setReadyMealsModalOpen(false)}
        >
          <div
            data-no-islamic
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] max-h-[82vh] overflow-y-auto rounded-[20px] p-3.5 bg-[linear-gradient(180deg,#9B0087_0%,#5B0053_100%)] border border-[#F5B335] shadow-[0_0_28px_rgba(255,59,207,0.65)] space-y-3 text-[#FFFFFF]"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FF85EA]/40">
              <h3 className="text-sm font-black text-[#FFFFFF]">
                {isRtl ? 'الوجبات الجاهزة ومنيو الهيلثي' : 'Ready Meals & Healthy Menu'}
              </h3>
              <button
                type="button"
                onClick={() => setReadyMealsModalOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-full bg-[#43003D] border border-[#FF85EA]/60 flex items-center justify-center text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setReadyMealsModalOpen(false);
                onSelectMenu(healthyMenu);
              }}
              className="w-full min-h-[40px] rounded-full bg-[linear-gradient(180deg,#E81DC4_0%,#9B0085_62%,#5A0052_100%)] border border-[#F5B335] text-xs font-black text-[#FFFFFF] cursor-pointer"
            >
              {isRtl ? 'فتح منيو الهيلثي والجيم المعتمد' : 'Open Approved Gym Menu'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              {healthyFreshItems.map((product) => {
                const qty = getQty(product.id);
                return (
                  <div
                    key={product.id}
                    data-no-islamic
                    className="rounded-[18px] overflow-hidden p-0 bg-[linear-gradient(180deg,#5A0B52_0%,#350930_100%)] border border-[#F5B335]/60 flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#260422]">
                      <img
                        src={product.imageUrl}
                        alt={isRtl ? product.nameAr : product.nameEn}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                      <h4 className="text-[11px] font-black text-[#FFFFFF] leading-snug line-clamp-2">
                        {isRtl ? product.nameAr : product.nameEn}
                      </h4>
                      <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/15">
                        <span className="text-xs font-black text-[#F5B335] tabular-nums">
                          {product.priceEgp} {currencyLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAddProduct({
                              id: product.id,
                              nameAr: product.nameAr,
                              nameEn: product.nameEn,
                              kitchenNameAr: 'باسط هيلثي',
                              kitchenNameEn: 'BASIT Healthy',
                              approvedPrice: product.priceEgp,
                              imageUrl: product.imageUrl,
                            })
                          }
                          aria-label={isRtl ? `إضافة ${product.nameAr}` : `Add ${product.nameEn}`}
                          className={`min-h-[34px] min-w-[34px] rounded-full flex items-center justify-center cursor-pointer border ${
                            qty > 0
                              ? 'bg-[#F5B335] border-[#FFD966] text-[#250027] font-black px-2 gap-1 text-[10px]'
                              : 'bg-[#E81DC4] border-[#F5B335] text-white'
                          }`}
                        >
                          {qty > 0 ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span className="tabular-nums">{qty}</span>
                            </>
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
