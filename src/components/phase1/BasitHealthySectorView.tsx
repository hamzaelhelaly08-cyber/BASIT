import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, UtensilsCrossed, X } from 'lucide-react';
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
  onBackHome,
}) => {
  const isRtl = lang === 'ar';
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

  const totalCartQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <div
      data-no-islamic
      className={`relative w-full bg-[#38003C] text-[#FFFFFF] overflow-x-clip ${
        activeProgram
          ? 'min-h-full'
          : 'h-[calc(100dvh-62px-env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center overflow-hidden px-1.5 py-1'
      }`}
    >
      {/* ROUTE A: INTERACTIVE PROGRAM JOURNEY VIEW (Opens on tapping any program or track) */}
      {activeProgram ? (
        <>
          <div dir="ltr" className="relative w-full select-none px-1 pt-0.5">
            <img
              src="/assets/basit-nutrition-ui/header_strip.png?v=2"
              alt="BASIT | باسط — منصة الإعاشة والتوريد المتكاملة"
              className="w-full h-auto block"
              draggable={false}
            />
            <button
              type="button"
              onClick={() => setActiveProgramId(null)}
              aria-label="العودة للباقات"
              className="absolute inset-y-0 left-0 w-[34%] cursor-pointer active:opacity-80"
            />
            <button
              type="button"
              onClick={() => setReadyMealsModalOpen(true)}
              aria-label="منيو الهيلثي والوجبات الجاهزة"
              className="absolute inset-y-0 left-[34%] w-[48%] cursor-pointer"
            />
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="الإشعارات والسلة"
              className="absolute inset-y-0 right-0 w-[18%] cursor-pointer active:opacity-80 flex items-start justify-end p-2"
            >
              {totalCartQty > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5B335] text-[#250027] text-[10px] font-black flex items-center justify-center shadow-md tabular-nums">
                  {totalCartQty}
                </span>
              )}
            </button>
          </div>

          <div className="px-3 pt-3 pb-6">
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
          </div>
        </>
      ) : (
        /* ROUTE B: SINGLE-SCREEN PIXEL-FAITHFUL BASIT HUB (Fits 100% above BottomNavBar with safe margins) */
        <div
          dir="ltr"
          className="w-full max-w-[calc((100dvh-72px)*0.585)] h-full mx-auto flex flex-col justify-between bg-[#38003C] select-none"
        >
          {/* 1. EXACT OFFICIAL TOP HEADER BAR FROM REFERENCE SCREEN */}
          <div className="relative w-full shrink-0">
            <img
              src="/assets/basit-nutrition-ui/header_strip.png?v=2"
              alt="BASIT | باسط — منصة الإعاشة والتوريد المتكاملة"
              className="w-full h-auto block"
              draggable={false}
            />

            {/* Interactive Hotspot: BASIT 3D Emblem & Brand -> Back / Home */}
            <button
              type="button"
              onClick={() => onBackHome?.()}
              aria-label="BASIT | باسط"
              className="absolute inset-y-0 left-0 w-[34%] cursor-pointer active:opacity-80"
            />

            {/* Interactive Hotspot: Platform Tagline -> Ready Meals & Menu Quick Access */}
            <button
              type="button"
              onClick={() => setReadyMealsModalOpen(true)}
              aria-label="منيو الهيلثي والوجبات الجاهزة"
              className="absolute inset-y-0 left-[34%] w-[48%] cursor-pointer"
            />

            {/* Interactive Hotspot: Notification Bell -> Cart & Alerts */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="الإشعارات والسلة"
              className="absolute inset-y-0 right-0 w-[18%] cursor-pointer active:opacity-80 flex items-start justify-end p-1.5"
            >
              {totalCartQty > 0 && (
                <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-[#F5B335] text-[#250027] text-[10px] font-black flex items-center justify-center shadow-md tabular-nums">
                  {totalCartQty}
                </span>
              )}
            </button>
          </div>

          {/* 2. بطاقة المزايا · شريكك في التميز Banner */}
          <button
            type="button"
            onClick={() => onOpenBasitCard?.()}
            aria-label="بطاقة المزايا - شريكك في التميز"
            className="w-full shrink-0 block cursor-pointer active:scale-[0.99] transition-transform"
          >
            <img
              src="/assets/basit-nutrition-ui/benefits_banner.png?v=2"
              alt="بطاقة المزايا · شريكك في التميز"
              className="w-full h-auto block"
              draggable={false}
            />
          </button>

          {/* 3. الباقات الرئيسية (5 Compact Side-by-Side Cards + View All Trigger) */}
          <div className="relative w-full shrink-0">
            <img
              src="/assets/basit-nutrition-ui/main_packages_row.png?v=2"
              alt="الباقات الرئيسية"
              className="w-full h-auto block"
              draggable={false}
            />

            {/* Hotspot: < عرض الكل */}
            <button
              type="button"
              onClick={() => setAllPackagesModalOpen(true)}
              aria-label="عرض الكل"
              className="absolute top-0 left-0 w-[30%] h-[13%] cursor-pointer active:opacity-80"
            />

            {/* 5 Uniform Side-by-Side Card Hotspots (رشاقة | رشاقة بلس | فيت لايف | فيت لايف بلس | باور) */}
            <div className="absolute inset-x-[1%] top-[14%] bottom-[10%] grid grid-cols-5">
              {MAIN_FIVE_IDS.map((pid) => {
                const prog = HEALTHY_NUTRITION_PROGRAMS.find((p) => p.id === pid);
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setActiveProgramId(pid)}
                    aria-label={prog ? `${prog.nameAr} - تفاصيل` : pid}
                    className="w-full h-full cursor-pointer active:bg-white/10 transition-colors rounded-xl"
                  />
                );
              })}
            </div>
          </div>

          {/* 4. تصفح المسارات والباقات (Exact 2x3 = 6 Track Cards) */}
          <div className="relative w-full shrink-0">
            <img
              src="/assets/basit-nutrition-ui/tracks_grid.png?v=2"
              alt="تصفح المسارات والباقات"
              className="w-full h-auto block"
              draggable={false}
            />

            <div className="absolute inset-x-[1%] top-[10%] bottom-[1%] grid grid-cols-2 grid-rows-3">
              {TRACK_SIX_IDS.map((pid) => {
                const prog = HEALTHY_NUTRITION_PROGRAMS.find((p) => p.id === pid);
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => setActiveProgramId(pid)}
                    aria-label={prog ? `${prog.nameAr} - المسار` : pid}
                    className="w-full h-full cursor-pointer active:bg-white/10 transition-colors rounded-xl"
                  />
                );
              })}
            </div>
          </div>

          {/* 5. شركات · المكتب الصحي (للشركات والفنادق) Wide Banner */}
          <button
            type="button"
            onClick={onRequestHealthyQuote}
            aria-label="شركات - المكتب الصحي للشركات والفنادق"
            className="w-full shrink-0 block cursor-pointer active:scale-[0.99] transition-transform"
          >
            <img
              src="/assets/basit-nutrition-ui/corporate_banner.png?v=2"
              alt="المكتب الصحي للشركات والفنادق"
              className="w-full h-auto block"
              draggable={false}
            />
          </button>
        </div>
      )}

      {/* Modal: عرض الكل (All 6 Programs Including باور ماكس + Quick Ready Meals Switch) */}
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
                  className="relative rounded-[18px] p-1.5 bg-[linear-gradient(180deg,#9B0087_0%,#750068_55%,#43003D_100%)] border border-[#FF85EA]/85 shadow-[0_6px_18px_rgba(208,0,168,0.45)] flex flex-col justify-between overflow-hidden"
                >
                  {program.badgeText && (
                    <div className="absolute top-2 -end-7 z-20 rotate-[42deg] bg-[linear-gradient(90deg,#FFE28A,#F5B335)] text-[#250027] px-8 py-0.5 text-[9px] font-black tracking-wider">
                      {program.badgeText}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAllPackagesModalOpen(false);
                      setActiveProgramId(program.id);
                    }}
                    className="aspect-square w-full rounded-[12px] overflow-hidden border border-white/80 bg-white block cursor-pointer"
                  >
                    <img
                      src={program.coverImageUrl}
                      alt={isRtl ? program.nameAr : program.nameEn}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                  <div className="pt-2 pb-1 px-0.5 text-center space-y-0.5">
                    <div className="text-xs font-black text-[#FFFFFF]">
                      {isRtl ? program.nameAr : program.nameEn}
                    </div>
                    <div className="text-[10px] text-[#FFFFFF]/90">
                      {isRtl ? program.shortDescAr : program.shortDescEn}
                    </div>
                    <div className="text-sm font-black text-[#F5B335] tabular-nums">
                      {program.weeklyPriceEgp} {isRtl ? 'جنيه' : currencyLabel}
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
                    className="rounded-[16px] p-1.5 bg-[linear-gradient(180deg,#9B0087_0%,#43003D_100%)] border border-[#FF85EA]/85 flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] rounded-[10px] overflow-hidden border border-white/80 bg-white">
                      <img
                        src={product.imageUrl}
                        alt={isRtl ? product.nameAr : product.nameEn}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pt-2 px-0.5 flex-1 flex flex-col justify-between gap-1.5">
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
                              ? 'bg-[#F5B335] border-white text-[#250027] font-black px-2 gap-1 text-[10px]'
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
