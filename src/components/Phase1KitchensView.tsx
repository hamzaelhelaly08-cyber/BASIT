import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  ChefHat,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building2,
  FileText,
  ShoppingCart,
  AlertCircle,
  ShieldCheck,
  Info,
  ImageOff,
  Star,
  ClipboardList,
  Search,
  X,
  RotateCcw,
  UtensilsCrossed,
  Flame,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import {
  CentralKitchenProfile,
  LanguageCode,
  PHASE1_I18N,
  THREE_CENTRAL_KITCHENS,
  CentralKitchenId,
  KITCHEN_GOVERNORATES,
  KITCHEN_MEAL_TYPES,
  KitchenGovernorateId,
  KitchenMealTypeId,
} from '../data/phase1Data';
import { Phase1CartItem } from './Phase1CartDrawer';
import { BaitAlEilaBrandLogo } from './BaitAlEilaBrandLogo';

interface Phase1KitchensViewProps {
  lang: LanguageCode;
  selectedKitchenId: CentralKitchenId | null;
  onSelectKitchen: (id: CentralKitchenId | null) => void;
  onBackHome: () => void;
  onRequestQuoteForKitchen: (kitchenName: string) => void;
  onAddToCart: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  onOpenOperationalTasksWithDetails?: (title: string, notes: string) => void;
}

type KitchenSortOption = 'default' | 'capacity' | 'items';

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

export const Phase1KitchensView: React.FC<Phase1KitchensViewProps> = ({
  lang,
  selectedKitchenId,
  onSelectKitchen,
  onBackHome: _onBackHome,
  onRequestQuoteForKitchen,
  onAddToCart,
  onOpenOperationalTasksWithDetails,
}) => {
  const isRtl = lang === 'ar';
  const t = PHASE1_I18N[lang];
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  // Overview search & multi-faceted filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGov, setSelectedGov] = useState<'all' | KitchenGovernorateId>('all');
  const [selectedMealType, setSelectedMealType] = useState<'all' | KitchenMealTypeId>('all');
  const [onlyDirectPriced, setOnlyDirectPriced] = useState(false);
  const [sortBy, setSortBy] = useState<KitchenSortOption>('default');
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  // Detail view dish filter state
  const [detailDishQuery, setDetailDishQuery] = useState('');

  useEffect(() => {
    setDetailDishQuery('');
  }, [selectedKitchenId]);

  const normalizedQuery = useMemo(() => normalizeSearchText(searchQuery), [searchQuery]);
  const normalizedDetailQuery = useMemo(
    () => normalizeSearchText(detailDishQuery),
    [detailDishQuery]
  );

  const mealTypeMap = useMemo(() => {
    const map = new Map<KitchenMealTypeId, { labelAr: string; labelEn: string }>();
    for (const mt of KITCHEN_MEAL_TYPES) {
      map.set(mt.id, { labelAr: mt.labelAr, labelEn: mt.labelEn });
    }
    return map;
  }, []);

  const kitchenMatchesQuery = (kitchen: CentralKitchenProfile, query: string): boolean => {
    if (!query) return true;
    const mealLabels = kitchen.mealTypeIds
      .map((id) => {
        const entry = mealTypeMap.get(id);
        return entry ? `${entry.labelAr} ${entry.labelEn}` : '';
      })
      .join(' ');

    const searchableBlob = normalizeSearchText(
      [
        kitchen.nameAr,
        kitchen.nameEn,
        kitchen.codeNameEn,
        kitchen.primaryGovernorateAr,
        kitchen.primaryGovernorateEn,
        kitchen.locationAr,
        kitchen.locationEn,
        kitchen.coverageAr,
        kitchen.coverageEn,
        ...kitchen.coverageAreasAr,
        ...kitchen.coverageAreasEn,
        ...kitchen.menuCategoriesAr,
        ...kitchen.menuCategoriesEn,
        ...kitchen.servicesAr,
        ...kitchen.servicesEn,
        mealLabels,
        ...kitchen.sampleMenuItems.flatMap((m) => [m.nameAr, m.nameEn, m.descAr, m.descEn]),
      ].join(' ')
    );

    return searchableBlob.includes(query);
  };

  const getMatchedDishes = (kitchen: CentralKitchenProfile, query: string) => {
    if (!query) return [];
    return kitchen.sampleMenuItems.filter((item) => {
      const dishBlob = normalizeSearchText(
        `${item.nameAr} ${item.nameEn} ${item.descAr} ${item.descEn}`
      );
      return dishBlob.includes(query);
    });
  };

  const hasPricedItems = (kitchen: CentralKitchenProfile) =>
    kitchen.sampleMenuItems.some((item) => item.approvedPrice !== null);

  // Dynamic Governorate facet counts respecting search, selected meal type & direct-priced toggle
  const govCounts = useMemo(() => {
    const baseFiltered = THREE_CENTRAL_KITCHENS.filter((k) => {
      if (selectedMealType !== 'all' && !k.mealTypeIds.includes(selectedMealType)) return false;
      if (onlyDirectPriced && !hasPricedItems(k)) return false;
      return kitchenMatchesQuery(k, normalizedQuery);
    });

    const perGov: Record<KitchenGovernorateId, number> = {
      cairo: 0,
      giza: 0,
      sharqia: 0,
      qalyubia: 0,
    };

    for (const k of baseFiltered) {
      for (const gId of k.governorateIds) {
        perGov[gId] = (perGov[gId] || 0) + 1;
      }
    }

    return { all: baseFiltered.length, perGov };
  }, [normalizedQuery, selectedMealType, onlyDirectPriced, mealTypeMap]);

  // Dynamic Meal Type facet counts respecting search, selected governorate & direct-priced toggle
  const mealTypeCounts = useMemo(() => {
    const baseFiltered = THREE_CENTRAL_KITCHENS.filter((k) => {
      if (selectedGov !== 'all' && !k.governorateIds.includes(selectedGov)) return false;
      if (onlyDirectPriced && !hasPricedItems(k)) return false;
      return kitchenMatchesQuery(k, normalizedQuery);
    });

    const perType: Record<KitchenMealTypeId, number> = {
      factory_shifts: 0,
      corporate_vip: 0,
      grills_banquets: 0,
      home_style: 0,
      schools_hospitals: 0,
      emergency_thermal: 0,
    };

    for (const k of baseFiltered) {
      for (const mtId of k.mealTypeIds) {
        perType[mtId] = (perType[mtId] || 0) + 1;
      }
    }

    return { all: baseFiltered.length, perType };
  }, [normalizedQuery, selectedGov, onlyDirectPriced, mealTypeMap]);

  const filteredKitchens = useMemo(() => {
    const list = THREE_CENTRAL_KITCHENS.filter((k) => {
      if (selectedGov !== 'all' && !k.governorateIds.includes(selectedGov)) return false;
      if (selectedMealType !== 'all' && !k.mealTypeIds.includes(selectedMealType)) return false;
      if (onlyDirectPriced && !hasPricedItems(k)) return false;
      return kitchenMatchesQuery(k, normalizedQuery);
    });

    if (sortBy === 'capacity') {
      return [...list].sort((a, b) => b.dailyCapacityMeals - a.dailyCapacityMeals);
    }
    if (sortBy === 'items') {
      return [...list].sort((a, b) => b.sampleMenuItems.length - a.sampleMenuItems.length);
    }
    return list;
  }, [normalizedQuery, selectedGov, selectedMealType, onlyDirectPriced, sortBy, mealTypeMap]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedGov !== 'all' ||
    selectedMealType !== 'all' ||
    onlyDirectPriced ||
    sortBy !== 'default';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedGov('all');
    setSelectedMealType('all');
    setOnlyDirectPriced(false);
    setSortBy('default');
  };

  const activeKitchen: CentralKitchenProfile | undefined = selectedKitchenId
    ? THREE_CENTRAL_KITCHENS.find((k) => k.id === selectedKitchenId)
    : undefined;

  const filteredDetailDishes = useMemo(() => {
    if (!activeKitchen) return [];
    if (!normalizedDetailQuery) return activeKitchen.sampleMenuItems;
    return activeKitchen.sampleMenuItems.filter((item) => {
      const blob = normalizeSearchText(
        `${item.nameAr} ${item.nameEn} ${item.descAr} ${item.descEn}`
      );
      return blob.includes(normalizedDetailQuery);
    });
  }, [activeKitchen, normalizedDetailQuery]);

  // Dedicated Independent Kitchen Detail Page
  if (activeKitchen) {
    const hasPricedMenu = activeKitchen.sampleMenuItems.some((i) => i.approvedPrice !== null);

    return (
      <div className="space-y-5 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectKitchen(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white shadow-sm hover:shadow-md text-xs font-extrabold text-[#111111] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <BackIcon className="w-4 h-4 text-[#68005F]" strokeWidth={1.85} />
            <span>{t.backToAllKitchens}</span>
          </button>

          {activeKitchen.isHeadquarters && (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold whitespace-nowrap shrink-0">
              <Building2 className="w-4 h-4 text-white" strokeWidth={1.85} />
              <span>{t.hqLabel}</span>
            </span>
          )}
        </div>

        {/* Full-Bleed Dedicated Kitchen Hero Bento Card */}
        <div className="basit-bento-card overflow-hidden">
          <div className="relative aspect-[16/9] md:aspect-[21/9] bg-[#FAF9F6] overflow-hidden">
            <img
              src={activeKitchen.imageUrl}
              alt={isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 basit-scrim-plum pointer-events-none" />

            {/* Floating Official Logo (Frameless Elevation) */}
            {activeKitchen.id === 'bait_al_eila' ? (
              <div
                data-no-islamic
                className="absolute top-3.5 end-3.5 flex items-center gap-2.5 p-2 rounded-2xl bg-white/95 backdrop-blur-sm shadow-lg"
              >
                <BaitAlEilaBrandLogo className="w-10 h-10 shrink-0" />
                <div className="pe-1 hidden sm:block">
                  <span className="text-[11px] font-black text-[#68005F] block leading-tight">
                    {isRtl ? 'مطبخ بيت العيلة المعتمد' : 'Bait Al-Eila Kitchen'}
                  </span>
                  <span className="text-[10px] font-bold text-[#111111]">
                    {isRtl ? 'المأكولات المنزلية والولائم' : 'Authentic Home-Style'}
                  </span>
                </div>
              </div>
            ) : activeKitchen.hasOfficialLogo && activeKitchen.officialLogoUrl ? (
              <div
                data-no-islamic
                className="absolute top-3.5 end-3.5 flex items-center gap-2 p-2 rounded-2xl bg-white/95 backdrop-blur-sm shadow-lg"
              >
                <img
                  src={activeKitchen.officialLogoUrl}
                  alt={
                    isRtl
                      ? `شعار ${activeKitchen.nameAr}`
                      : `${activeKitchen.nameEn} Official Logo`
                  }
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-contain"
                />
                <span className="text-[10px] font-black text-[#68005F] pe-1 hidden sm:inline">
                  {isRtl ? 'الشعار المعتمد' : 'Verified Logo'}
                </span>
              </div>
            ) : null}

            {/* Scrim Headline & Core Metadata */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold text-[#FFD966] tabular-nums">
                <span className="font-mono uppercase tracking-wider">
                  {activeKitchen.codeNameEn}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isRtl
                    ? activeKitchen.primaryGovernorateAr
                    : activeKitchen.primaryGovernorateEn}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isRtl
                    ? `${activeKitchen.dailyCapacityMeals.toLocaleString()} وجبة/يوم`
                    : `${activeKitchen.dailyCapacityMeals.toLocaleString()} meals/day`}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
                {isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
              </h1>
            </div>
          </div>

          <div className="px-4 sm:px-6 py-2.5 bg-[#FAF9F6] flex items-center justify-between gap-2 text-[11px] font-bold text-[#4A4A4A]">
            <div className="flex items-center gap-1.5 min-w-0">
              <Info className="w-3.5 h-3.5 text-[#68005F] shrink-0" strokeWidth={1.85} />
              <span className="truncate">{t.illustrativePhotoNote}</span>
            </div>
            {!activeKitchen.hasOfficialLogo && activeKitchen.id !== 'bait_al_eila' && (
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#68005F] shrink-0">
                <ImageOff className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                <span>{isRtl ? 'بانتظار الشعار' : 'Logo pending'}</span>
              </div>
            )}
          </div>

          {/* Kitchen Core Bento Info Grid */}
          <div className="p-4 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#68005F]">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                    <span>{t.locationLabel}</span>
                  </span>
                  <span className="text-[11px] font-black text-[#68005F]">
                    {isRtl
                      ? activeKitchen.primaryGovernorateAr
                      : activeKitchen.primaryGovernorateEn}
                  </span>
                </div>
                <div className="text-sm font-black text-[#111111]">
                  {isRtl ? activeKitchen.locationAr : activeKitchen.locationEn}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#68005F]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                    <span>{t.coverageLabel}</span>
                  </span>
                  <span className="text-[11px] font-black text-[#111111] tabular-nums">
                    {isRtl
                      ? `${activeKitchen.dailyCapacityMeals.toLocaleString()} وجبة/يوم`
                      : `${activeKitchen.dailyCapacityMeals.toLocaleString()} meals/day`}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#111111] leading-relaxed">
                  {isRtl ? activeKitchen.coverageAr : activeKitchen.coverageEn}
                </div>
              </div>
            </div>

            {/* Available Services */}
            <div className="space-y-3">
              <h2 className="text-sm sm:text-base font-black text-[#68005F] flex items-center gap-2.5">
                <img
                  src={REAL_ICON_IMAGES.chefKitchen}
                  alt={t.servicesOfferedLabel}
                  className="w-9 h-9 rounded-2xl object-cover shrink-0"
                />
                <span>{t.servicesOfferedLabel}</span>
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(isRtl ? activeKitchen.servicesAr : activeKitchen.servicesEn).map((srv, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111] font-semibold bg-[#FAF9F6] rounded-2xl p-3"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5"
                      strokeWidth={1.85}
                    />
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Menu Categories Edge-to-Edge Horizontal Strip */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-[#68005F]">{t.menusLabel}</div>
              <div className="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto scrollbar-none flex items-center gap-2 pb-0.5">
                {(isRtl ? activeKitchen.menuCategoriesAr : activeKitchen.menuCategoriesEn).map(
                  (cat, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-[#FAF9F6] text-[#111111] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      {cat}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#68005F]/10 flex flex-wrap items-center justify-between gap-3">
              {hasPricedMenu ? (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" strokeWidth={1.85} />
                  <span>
                    {isRtl
                      ? `قائمة مفعلة (${activeKitchen.sampleMenuItems.length} صنفاً) بالأسعار المعتمدة للطلب المباشر داخل باسط`
                      : `${activeKitchen.sampleMenuItems.length} priced items live for immediate order inside BASIT`}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#68005F]" strokeWidth={1.85} />
                  <span>
                    {isRtl
                      ? 'عقود التوريد المؤسسي المخصصة: تسعّر حسب أعداد الوجبات اليومية ومواصفات التعاقد'
                      : 'Corporate meal contracts priced per shift volume & agreed specifications'}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                {onOpenOperationalTasksWithDetails && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenOperationalTasksWithDetails(
                        isRtl
                          ? `متابعة تشغيل وتوريد: ${activeKitchen.nameAr}`
                          : `Catering Task: ${activeKitchen.nameEn}`,
                        isRtl
                          ? `المطبخ المركزي: ${activeKitchen.codeNameEn}\nالموقع: ${activeKitchen.locationAr}\nالتغطية: ${activeKitchen.coverageAr}`
                          : `Central Kitchen: ${activeKitchen.codeNameEn}\nLocation: ${activeKitchen.locationEn}`
                      )
                    }
                    className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#FAF9F6] hover:bg-[#F3EEF4] text-xs font-extrabold text-[#111111] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ClipboardList className="w-4 h-4 text-[#68005F]" strokeWidth={1.85} />
                    <span>{isRtl ? 'مهام التشغيل والمتابعة' : 'Operational Tasks'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onRequestQuoteForKitchen(isRtl ? activeKitchen.nameAr : activeKitchen.nameEn)
                  }
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FileText className="w-4 h-4 text-white" strokeWidth={1.85} />
                  <span>{t.requestKitchenQuote}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Kitchen Menu Items */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h3 className="text-base sm:text-lg font-black text-[#68005F]">
              {hasPricedMenu
                ? isRtl
                  ? `قائمة أصناف ${activeKitchen.nameAr} (${activeKitchen.sampleMenuItems.length} صنفاً)`
                  : `${activeKitchen.nameEn} Menu (${activeKitchen.sampleMenuItems.length} items)`
                : isRtl
                  ? 'نماذج الوجبات المرتبطة بالمطبخ'
                  : 'Operational Meal Templates'}
            </h3>
            <span className="text-xs font-extrabold text-[#68005F]">
              {hasPricedMenu
                ? isRtl
                  ? 'الأسعار بالجنيه المصري · طلب فوري للسلة'
                  : 'Approved EGP Pricing · Direct Cart'
                : t.awaitingApproval}
            </span>
          </div>

          {activeKitchen.sampleMenuItems.length > 3 && (
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                strokeWidth={2}
              />
              <input
                type="text"
                value={detailDishQuery}
                onChange={(e) => setDetailDishQuery(e.target.value)}
                placeholder={
                  isRtl ? 'ابحث في أصناف هذا المطبخ...' : 'Search dishes in this kitchen...'
                }
                className="w-full min-h-[46px] ps-11 pe-11 py-2.5 rounded-2xl bg-white shadow-sm outline-none text-xs font-bold text-[#111111] placeholder:text-[#6B7280]"
              />
              {detailDishQuery && (
                <button
                  type="button"
                  onClick={() => setDetailDishQuery('')}
                  aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 w-8 h-8 rounded-full bg-[#FAF9F6] flex items-center justify-center text-[#68005F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {filteredDetailDishes.length === 0 ? (
            <div className="basit-bento-card p-6 text-center space-y-3">
              <p className="text-xs font-bold text-[#111111]">
                {isRtl
                  ? 'لا توجد أصناف مطابقة لبحثك داخل هذا المطبخ'
                  : 'No dishes match your search in this kitchen'}
              </p>
              <button
                type="button"
                onClick={() => setDetailDishQuery('')}
                className="min-h-[44px] px-5 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold cursor-pointer"
              >
                {isRtl ? 'عرض كل الأصناف' : 'Show all dishes'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDetailDishes.map((item) => (
                <div
                  key={item.id}
                  className="group basit-bento-card overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF9F6]">
                      <img
                        src={item.dishImageUrl || activeKitchen.imageUrl}
                        alt={isRtl ? item.nameAr : item.nameEn}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="p-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-black text-[#68005F] leading-snug">
                          {isRtl ? item.nameAr : item.nameEn}
                        </h4>
                        {item.rating !== null && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-black text-[#111111] tabular-nums shrink-0">
                            <Star className="w-3.5 h-3.5 text-[#F5B335] fill-[#F5B335]" />
                            <span>{item.rating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#4A4A4A] leading-relaxed line-clamp-2">
                        {isRtl ? item.descAr : item.descEn}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
                    {item.approvedPrice !== null ? (
                      <div className="text-base font-black text-[#68005F] tabular-nums">
                        {item.approvedPrice.toLocaleString()}{' '}
                        <span className="text-xs">{isRtl ? 'ج.م' : 'EGP'}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-bold text-[#4A4A4A]">
                        {isRtl ? 'السعر وفق التعاقد' : 'Contract pricing'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onAddToCart({
                          id: item.id,
                          nameAr: item.nameAr,
                          nameEn: item.nameEn,
                          kitchenNameAr: activeKitchen.nameAr,
                          kitchenNameEn: activeKitchen.nameEn,
                          approvedPrice: item.approvedPrice,
                          imageUrl: item.dishImageUrl || activeKitchen.imageUrl,
                        })
                      }
                      className="min-h-[44px] px-4 py-2 rounded-2xl basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-white" strokeWidth={1.85} />
                      <span>
                        {item.approvedPrice !== null
                          ? isRtl
                            ? 'أضف للسلة'
                            : 'Add to Cart'
                          : t.addToCartTest}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Overview with Borderless Bento Search, Edge-to-Edge Carousels & Asymmetric Bento Kitchens Grid
  return (
    <div className="space-y-5 pb-4">
      {/* Advanced Search & Multi-Filter Bento Card */}
      <section className="basit-bento-card p-4 sm:p-5 space-y-4">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={REAL_ICON_IMAGES.chefKitchen}
              alt={isRtl ? 'بحث وفلترة المطابخ المركزية' : 'Search & Filter Central Kitchens'}
              className="w-11 h-11 rounded-2xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-[#68005F] truncate">
                {isRtl ? 'بحث وفلترة المطابخ المركزية' : 'Search & Filter Central Kitchens'}
              </h2>
              <p className="text-[11px] font-bold text-[#4A4A4A] tabular-nums">
                {isRtl
                  ? `عرض ${filteredKitchens.length} من أصل ${THREE_CENTRAL_KITCHENS.length} مطابخ`
                  : `Showing ${filteredKitchens.length} of ${THREE_CENTRAL_KITCHENS.length} kitchens`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#FAF9F6] hover:bg-[#F3EEF4] text-[11px] font-extrabold text-[#68005F] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.1} />
                <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setFiltersExpanded((prev) => !prev)}
              aria-expanded={filtersExpanded}
              aria-label={isRtl ? 'تبديل الفلاتر' : 'Toggle filters'}
              className="w-10 h-10 rounded-full bg-[#FAF9F6] hover:bg-[#F3EEF4] flex items-center justify-center text-[#68005F] cursor-pointer transition-colors"
            >
              {filtersExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Live Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isRtl
                ? 'ابحث باسم المطبخ، المحافظة، المنطقة، أو الصنف...'
                : 'Search by kitchen, governorate, area, or dish...'
            }
            className="w-full min-h-[46px] ps-11 pe-11 py-2.5 rounded-2xl bg-[#FAF9F6] outline-none text-xs font-bold text-[#111111] placeholder:text-[#6B7280]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-2.5 w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center text-[#68005F] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {filtersExpanded && (
          <div className="space-y-3.5 pt-1">
            {/* Governorate Edge-to-Edge Horizontal Carousel */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>{isRtl ? 'المحافظة' : 'Governorate'}</span>
              </div>
              <div className="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto scrollbar-none flex items-center gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedGov('all')}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                    selectedGov === 'all'
                      ? 'basit-glass-btn-primary text-white shadow-xs'
                      : 'bg-[#FAF9F6] text-[#111111] hover:bg-[#F3EEF4]'
                  }`}
                >
                  {isRtl ? `الكل (${govCounts.all})` : `All (${govCounts.all})`}
                </button>
                {KITCHEN_GOVERNORATES.map((gov) => {
                  const count = govCounts.perGov[gov.id] || 0;
                  const isActive = selectedGov === gov.id;
                  return (
                    <button
                      key={gov.id}
                      type="button"
                      onClick={() => setSelectedGov(isActive ? 'all' : gov.id)}
                      className={`min-h-[40px] px-4 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'basit-glass-btn-primary text-white shadow-xs'
                          : 'bg-[#FAF9F6] text-[#111111] hover:bg-[#F3EEF4]'
                      }`}
                    >
                      {isRtl ? `${gov.labelAr} (${count})` : `${gov.labelEn} (${count})`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meal Type Edge-to-Edge Horizontal Carousel */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
                <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>{isRtl ? 'نوع الوجبات' : 'Meal Type'}</span>
              </div>
              <div className="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto scrollbar-none flex items-center gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedMealType('all')}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                    selectedMealType === 'all'
                      ? 'basit-glass-btn-primary text-white shadow-xs'
                      : 'bg-[#FAF9F6] text-[#111111] hover:bg-[#F3EEF4]'
                  }`}
                >
                  {isRtl
                    ? `كل الأنواع (${mealTypeCounts.all})`
                    : `All Types (${mealTypeCounts.all})`}
                </button>
                {KITCHEN_MEAL_TYPES.map((mt) => {
                  const count = mealTypeCounts.perType[mt.id] || 0;
                  const isActive = selectedMealType === mt.id;
                  return (
                    <button
                      key={mt.id}
                      type="button"
                      onClick={() => setSelectedMealType(isActive ? 'all' : mt.id)}
                      className={`min-h-[40px] px-4 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'basit-glass-btn-primary text-white shadow-xs'
                          : 'bg-[#FAF9F6] text-[#111111] hover:bg-[#F3EEF4]'
                      }`}
                    >
                      {isRtl ? `${mt.labelAr} (${count})` : `${mt.labelEn} (${count})`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Controls: Instant Priced + Sort */}
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOnlyDirectPriced((prev) => !prev)}
                className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  onlyDirectPriced
                    ? 'basit-glass-btn-primary text-white shadow-xs'
                    : 'bg-[#FAF9F6] text-[#111111] hover:bg-[#F3EEF4]'
                }`}
              >
                <Flame
                  className={`w-4 h-4 shrink-0 ${
                    onlyDirectPriced ? 'text-white' : 'text-[#D000A8]'
                  }`}
                  strokeWidth={2}
                />
                <span>{isRtl ? 'طلب مباشر بالسعر المعلن' : 'Instant Priced Menu'}</span>
              </button>

              <div className="relative flex-1 min-w-[180px]">
                <ArrowUpDown
                  className="w-3.5 h-3.5 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                  strokeWidth={2}
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as KitchenSortOption)}
                  aria-label={isRtl ? 'ترتيب المطابخ' : 'Sort kitchens'}
                  className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-2xl bg-[#FAF9F6] outline-none text-xs font-extrabold text-[#111111] cursor-pointer"
                >
                  <option value="default">
                    {isRtl ? 'الترتيب: الافتراضي' : 'Sort: Default'}
                  </option>
                  <option value="capacity">
                    {isRtl ? 'الأعلى طاقة إنتاجية' : 'Highest Daily Capacity'}
                  </option>
                  <option value="items">
                    {isRtl ? 'الأكثر أصنافاً' : 'Most Menu Items'}
                  </option>
                </select>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Filtered Kitchens Asymmetric Bento Results or Empty State */}
      {filteredKitchens.length === 0 ? (
        <div className="basit-bento-card p-8 text-center space-y-3.5">
          <img
            src={REAL_ICON_IMAGES.chefKitchen}
            alt={isRtl ? 'لا توجد مطابخ مطابقة' : 'No matching kitchens'}
            className="w-16 h-16 mx-auto rounded-2xl object-cover"
          />
          <div className="space-y-1">
            <h3 className="text-base font-black text-[#68005F]">
              {isRtl ? 'لا توجد مطابخ مطابقة لخيارات البحث الحالية' : 'No matching kitchens found'}
            </h3>
            <p className="text-xs font-semibold text-[#4A4A4A]">
              {isRtl
                ? 'جرّب تغيير المحافظة أو نوع الوجبات أو مسح نص البحث لعرض كل المطابخ المتاحة.'
                : 'Try changing the governorate, meal type, or clearing the search query.'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-6 py-2.5 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-white" />
            <span>{isRtl ? 'عرض جميع المطابخ المركزية' : 'Show All Central Kitchens'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredKitchens.map((kitchen, index) => {
            const matchedDishes = getMatchedDishes(kitchen, normalizedQuery);
            const kitchenDirectPriced = hasPricedItems(kitchen);
            const isFeaturedLead = filteredKitchens.length > 2 && index === 0;

            return (
              <div
                key={kitchen.id}
                className={`group basit-bento-card overflow-hidden flex flex-col justify-between ${
                  isFeaturedLead ? 'md:col-span-2' : ''
                }`}
              >
                {/* Full-Bleed Kitchen Hero Media with Deep Plum Scrim */}
                <div
                  className={`relative w-full bg-[#FAF9F6] overflow-hidden ${
                    isFeaturedLead ? 'aspect-[16/9] md:aspect-[21/9]' : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={kitchen.imageUrl}
                    alt={isRtl ? kitchen.nameAr : kitchen.nameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 basit-scrim-plum pointer-events-none" />

                  {kitchen.id === 'bait_al_eila' ? (
                    <div
                      data-no-islamic
                      className="absolute top-3.5 end-3.5 rounded-2xl bg-white/95 backdrop-blur-sm p-1.5 shadow-lg"
                    >
                      <BaitAlEilaBrandLogo className="w-10 h-10" />
                    </div>
                  ) : kitchen.hasOfficialLogo && kitchen.officialLogoUrl ? (
                    <div
                      data-no-islamic
                      className="absolute top-3.5 end-3.5 w-11 h-11 rounded-2xl bg-white/95 backdrop-blur-sm p-1 shadow-lg"
                    >
                      <img
                        src={kitchen.officialLogoUrl}
                        alt={isRtl ? `شعار ${kitchen.nameAr}` : `${kitchen.nameEn} logo`}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </div>
                  ) : null}

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-extrabold text-[#FFD966] tabular-nums">
                      <span>
                        {isRtl ? kitchen.primaryGovernorateAr : kitchen.primaryGovernorateEn}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isRtl
                          ? `طاقة ${kitchen.dailyCapacityMeals.toLocaleString()} وجبة/يوم`
                          : `${kitchen.dailyCapacityMeals.toLocaleString()} meals/day`}
                      </span>
                      {kitchenDirectPriced && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-white">
                            {isRtl ? 'طلب فوري' : 'Instant Order'}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
                      {isRtl ? kitchen.nameAr : kitchen.nameEn}
                    </h3>

                    <p className="text-[11px] font-semibold text-white/85 line-clamp-1">
                      {isRtl ? kitchen.locationAr : kitchen.locationEn}
                    </p>
                  </div>
                </div>

                {/* Borderless Content & Action Body */}
                <div className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#4A4A4A] leading-relaxed line-clamp-2">
                      {isRtl ? `التغطية: ${kitchen.coverageAr}` : `Coverage: ${kitchen.coverageEn}`}
                    </p>

                    {/* Meal Types Edge-to-Edge Strip */}
                    <div className="overflow-x-auto scrollbar-none flex items-center gap-1.5">
                      {kitchen.mealTypeIds.slice(0, 3).map((mtId) => {
                        const entry = mealTypeMap.get(mtId);
                        if (!entry) return null;
                        const isHighlighted = selectedMealType === mtId;
                        return (
                          <span
                            key={mtId}
                            className={`px-3 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                              isHighlighted
                                ? 'bg-[#68005F] text-white'
                                : 'bg-[#FAF9F6] text-[#68005F]'
                            }`}
                          >
                            {isRtl ? entry.labelAr : entry.labelEn}
                          </span>
                        );
                      })}
                    </div>

                    {/* Matched Dish Snippets when search matches dishes */}
                    {normalizedQuery && matchedDishes.length > 0 && (
                      <div className="rounded-2xl bg-[#FAF9F6] p-3 space-y-2">
                        <div className="text-[11px] font-black text-[#68005F]">
                          {isRtl
                            ? `الأصناف المطابقة للبحث (${matchedDishes.length})`
                            : `Matching Dishes (${matchedDishes.length})`}
                        </div>
                        <div className="space-y-1.5">
                          {matchedDishes.slice(0, 3).map((dish) => (
                            <div
                              key={dish.id}
                              className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 shadow-xs"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectKitchen(kitchen.id)}
                                className="min-w-0 text-start flex-1 cursor-pointer"
                              >
                                <div className="text-xs font-extrabold text-[#111111] truncate">
                                  {isRtl ? dish.nameAr : dish.nameEn}
                                </div>
                                <div className="text-[11px] font-bold text-[#68005F] tabular-nums">
                                  {dish.approvedPrice !== null
                                    ? `${dish.approvedPrice.toLocaleString()} ${isRtl ? 'ج.م' : 'EGP'}`
                                    : isRtl
                                      ? 'وفق التعاقد'
                                      : 'Contract pricing'}
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onAddToCart({
                                    id: dish.id,
                                    nameAr: dish.nameAr,
                                    nameEn: dish.nameEn,
                                    kitchenNameAr: kitchen.nameAr,
                                    kitchenNameEn: kitchen.nameEn,
                                    approvedPrice: dish.approvedPrice,
                                    imageUrl: dish.dishImageUrl || kitchen.imageUrl,
                                  })
                                }
                                className="min-h-[34px] px-3 py-1 rounded-xl basit-glass-btn-primary text-white text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5 text-white" />
                                <span>{isRtl ? 'للسلة' : 'Add'}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectKitchen(kitchen.id)}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <ChefHat className="w-4 h-4 text-white shrink-0" />
                    <span>
                      {kitchen.id === 'bait_al_eila'
                        ? isRtl
                          ? `منيو بيت العيلة (${kitchen.sampleMenuItems.length})`
                          : `Bait Al-Eila Menu (${kitchen.sampleMenuItems.length})`
                        : isRtl
                          ? 'دخول المطبخ'
                          : 'Open Kitchen'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
