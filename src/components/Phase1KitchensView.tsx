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
      <div className="space-y-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectKitchen(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#68005F]/30 hover:border-[#D000A8] text-xs font-extrabold text-[#111111] transition-colors cursor-pointer shadow-xs"
          >
            <BackIcon className="w-4 h-4 text-[#68005F]" strokeWidth={1.85} />
            <span>{t.backToAllKitchens}</span>
          </button>

          {activeKitchen.isHeadquarters && (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold">
              <Building2 className="w-4 h-4 text-white" strokeWidth={1.85} />
              <span>{t.hqLabel}</span>
            </span>
          )}
        </div>

        {/* Dedicated Kitchen Hero */}
        <div className="rounded-[24px] bg-white border border-[#D000A8]/25 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1">
            <div className="flex flex-col">
              <div className="relative aspect-[16/9] bg-[#FAF9F6] overflow-hidden">
                <img
                  src={activeKitchen.imageUrl}
                  alt={isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-3.5 py-2 bg-[#FAF9F6] border-t border-[#D000A8]/15 flex items-center gap-1.5 text-[11px] font-bold text-[#4A4A4A]">
                <Info className="w-3.5 h-3.5 text-[#68005F] shrink-0" strokeWidth={1.85} />
                <span>{t.illustrativePhotoNote}</span>
              </div>
            </div>

            {/* Kitchen Core Details */}
            <div className="p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#68005F] font-extrabold">
                      {activeKitchen.codeNameEn}
                    </div>
                    <h1 className="text-lg sm:text-xl font-black text-[#68005F] mt-0.5">
                      {isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
                    </h1>
                  </div>

                  {/* Official Logo */}
                  {activeKitchen.id === 'bait_al_eila' ? (
                    <div
                      data-no-islamic
                      className="flex items-center gap-2 p-2 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/25 shadow-xs"
                    >
                      <div className="rounded-xl bg-white p-0.5 border border-[#D000A8]/15">
                        <BaitAlEilaBrandLogo className="w-10 h-10" />
                      </div>
                      <div className="pe-1">
                        <span className="text-[10px] font-black text-[#68005F] block">
                          {isRtl ? 'شعار مطبخ بيت العيلة المعتمد' : 'Bait Al-Eila Kitchen Logo'}
                        </span>
                        <span className="text-[9px] font-bold text-[#111111]">
                          {isRtl ? 'أشهى المأكولات المنزلية والولائم' : 'Authentic Home-Style Kitchen'}
                        </span>
                      </div>
                    </div>
                  ) : activeKitchen.hasOfficialLogo && activeKitchen.officialLogoUrl ? (
                    <div
                      data-no-islamic
                      className="flex items-center gap-2 p-2 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/25 shadow-xs"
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
                        className="w-11 h-11 rounded-xl object-contain bg-white border border-[#D000A8]/15"
                      />
                      <span className="text-[10px] font-black text-[#68005F] pe-1">
                        {isRtl ? 'الشعار الرسمي المعتمد' : 'Verified Logo'}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/20 text-[11px] font-bold text-[#4A4A4A]">
                      <ImageOff className="w-4 h-4 text-[#68005F] shrink-0" strokeWidth={1.85} />
                      <span>
                        {isRtl
                          ? 'لم يُرفع الشعار الرسمي بعد — بانتظار الاعتماد'
                          : 'Official logo awaiting upload'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Location & Coverage + Governorate & Daily Capacity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#68005F]">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" strokeWidth={1.85} />
                        <span>{t.locationLabel}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#D000A8]/25 text-[10px] font-black text-[#68005F]">
                        {isRtl
                          ? activeKitchen.primaryGovernorateAr
                          : activeKitchen.primaryGovernorateEn}
                      </span>
                    </div>
                    <div className="text-sm font-black text-[#111111]">
                      {isRtl ? activeKitchen.locationAr : activeKitchen.locationEn}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#68005F]">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" strokeWidth={1.85} />
                        <span>{t.coverageLabel}</span>
                      </span>
                      <span className="text-[10px] font-black text-[#111111] tabular-nums">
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
                <div className="space-y-2.5">
                  <h2 className="text-sm font-black text-[#68005F] flex items-center gap-2">
                    <img
                      src={REAL_ICON_IMAGES.chefKitchen}
                      alt={t.servicesOfferedLabel}
                      className="w-8 h-8 rounded-xl object-cover shrink-0"
                    />
                    <span>{t.servicesOfferedLabel}</span>
                  </h2>
                  <ul className="space-y-2">
                    {(isRtl ? activeKitchen.servicesAr : activeKitchen.servicesEn).map(
                      (srv, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#111111] font-semibold"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5"
                            strokeWidth={1.85}
                          />
                          <span>{srv}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Menu Categories */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#68005F]">{t.menusLabel}:</div>
                  <div className="flex flex-wrap gap-2">
                    {(isRtl ? activeKitchen.menuCategoriesAr : activeKitchen.menuCategoriesEn).map(
                      (cat, idx) => (
                        <span
                          key={idx}
                          className="px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] text-xs font-bold"
                        >
                          {cat}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-4 border-t border-[#D000A8]/15 flex flex-wrap items-center justify-between gap-3">
                {hasPricedMenu ? (
                  <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3.5 py-2 rounded-full border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" strokeWidth={1.85} />
                    <span>
                      {isRtl
                        ? `قائمة مفعلة (${activeKitchen.sampleMenuItems.length} صنفاً) بالأسعار المعتمدة للطلب المباشر داخل باسط`
                        : `${activeKitchen.sampleMenuItems.length} priced items live for immediate order inside BASIT`}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#111111] bg-[#FAF9F6] px-3.5 py-2 rounded-full border border-[#D000A8]/25">
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#68005F]" strokeWidth={1.85} />
                    <span>
                      {isRtl
                        ? 'عقود التوريد المؤسسي المخصصة: تسعّر حسب أعداد الوجبات اليومية ومواصفات التعاقد'
                        : 'Corporate meal contracts priced per shift volume & agreed specifications'}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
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
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-[#68005F]/35 hover:border-[#D000A8] text-xs font-extrabold text-[#111111] flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4 text-[#68005F]" strokeWidth={1.85} />
                      <span>{isRtl ? 'مهام التشغيل والمتابعة' : 'Operational Tasks'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onRequestQuoteForKitchen(
                        isRtl ? activeKitchen.nameAr : activeKitchen.nameEn
                      )
                    }
                    className="min-h-[44px] px-6 py-2.5 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-white" strokeWidth={1.85} />
                    <span>{t.requestKitchenQuote}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kitchen Menu Items */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-[#68005F]">
              {hasPricedMenu
                ? isRtl
                  ? `قائمة أصناف ${activeKitchen.nameAr} (${activeKitchen.sampleMenuItems.length} صنفاً)`
                  : `${activeKitchen.nameEn} Menu (${activeKitchen.sampleMenuItems.length} items)`
                : isRtl
                  ? 'نماذج الوجبات المرتبطة بالمطبخ'
                  : 'Operational Meal Templates'}
            </h3>
            {hasPricedMenu ? (
              <span className="text-[11px] font-black text-[#68005F] bg-white px-3 py-1 rounded-full border border-[#D000A8]/25">
                {isRtl ? 'الأسعار بالجنيه المصري — طلب فوري للسلة' : 'Approved EGP Pricing — Direct Cart'}
              </span>
            ) : (
              <span className="text-[11px] font-bold text-[#68005F] bg-white px-3 py-1 rounded-full border border-[#D000A8]/25">
                {t.awaitingApproval}
              </span>
            )}
          </div>

          {activeKitchen.sampleMenuItems.length > 3 && (
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                strokeWidth={2}
              />
              <input
                type="text"
                value={detailDishQuery}
                onChange={(e) => setDetailDishQuery(e.target.value)}
                placeholder={
                  isRtl ? 'ابحث في أصناف هذا المطبخ...' : 'Search dishes in this kitchen...'
                }
                className="w-full min-h-[42px] ps-10 pe-10 py-2 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#D000A8] outline-none text-xs font-bold text-[#111111] placeholder:text-[#6B7280] shadow-xs"
              />
              {detailDishQuery && (
                <button
                  type="button"
                  onClick={() => setDetailDishQuery('')}
                  aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 w-7 h-7 rounded-full bg-[#FAF9F6] border border-[#D000A8]/20 flex items-center justify-center text-[#68005F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {filteredDetailDishes.length === 0 ? (
            <div className="rounded-[20px] bg-white border border-[#D000A8]/25 p-5 text-center space-y-2.5">
              <p className="text-xs font-bold text-[#111111]">
                {isRtl
                  ? 'لا توجد أصناف مطابقة لبحثك داخل هذا المطبخ'
                  : 'No dishes match your search in this kitchen'}
              </p>
              <button
                type="button"
                onClick={() => setDetailDishQuery('')}
                className="min-h-[38px] px-4 py-1.5 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold cursor-pointer"
              >
                {isRtl ? 'عرض كل الأصناف' : 'Show all dishes'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredDetailDishes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[20px] bg-white border border-[#D000A8]/22 shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {item.dishImageUrl ? (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF9F6]">
                        <img
                          src={item.dishImageUrl}
                          alt={isRtl ? item.nameAr : item.nameEn}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full bg-[#FAF9F6] flex items-center justify-center">
                        <img
                          src={activeKitchen.imageUrl}
                          alt={isRtl ? item.nameAr : item.nameEn}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-3.5 space-y-1">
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
                      <p className="text-xs font-medium text-[#111111] leading-relaxed line-clamp-2">
                        {isRtl ? item.descAr : item.descEn}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#D000A8]/15 flex items-center justify-between gap-2">
                    {item.approvedPrice !== null ? (
                      <div className="text-sm font-black text-[#68005F] tabular-nums">
                        {item.approvedPrice.toLocaleString()} {isRtl ? 'ج.م' : 'EGP'}
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#4A4A4A]">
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
                      className="min-h-[44px] px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all"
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

  // Overview with Advanced Search & Multi-Faceted Filtering
  return (
    <div className="space-y-3.5 pb-3">
      {/* Advanced Search & Multi-Filter Card */}
      <section className="rounded-[22px] bg-white border border-[#D000A8]/25 p-3.5 shadow-sm space-y-3">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={REAL_ICON_IMAGES.chefKitchen}
              alt={isRtl ? 'بحث وفلترة المطابخ المركزية' : 'Search & Filter Central Kitchens'}
              className="w-10 h-10 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-sm font-black text-[#68005F] truncate">
                {isRtl ? 'بحث وفلترة المطابخ المركزية' : 'Search & Filter Central Kitchens'}
              </h2>
              <p className="text-[11px] font-bold text-[#111111] tabular-nums">
                {isRtl
                  ? `عرض ${filteredKitchens.length} من أصل ${THREE_CENTRAL_KITCHENS.length} مطابخ`
                  : `Showing ${filteredKitchens.length} of ${THREE_CENTRAL_KITCHENS.length} kitchens`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[36px] px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#D000A8]/30 hover:border-[#D000A8] text-[11px] font-extrabold text-[#68005F] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={2.1} />
                <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setFiltersExpanded((prev) => !prev)}
              aria-expanded={filtersExpanded}
              aria-label={isRtl ? 'تبديل الفلاتر' : 'Toggle filters'}
              className="w-9 h-9 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 flex items-center justify-center text-[#68005F] cursor-pointer"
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
            className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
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
            className="w-full min-h-[44px] ps-10 pe-10 py-2 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#D000A8] outline-none text-xs font-bold text-[#111111] placeholder:text-[#6B7280] shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-2.5 w-7 h-7 rounded-full bg-[#FAF9F6] border border-[#D000A8]/20 flex items-center justify-center text-[#68005F] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {filtersExpanded && (
          <div className="space-y-2.5 pt-0.5">
            {/* Governorate Filter */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>{isRtl ? 'المحافظة' : 'Governorate'}</span>
              </div>
              <div className="overflow-x-auto scrollbar-none flex items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedGov('all')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                    selectedGov === 'all'
                      ? 'basit-glass-btn-primary text-white shadow-xs'
                      : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8]'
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
                      className={`min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'basit-glass-btn-primary text-white shadow-xs'
                          : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8]'
                      }`}
                    >
                      {isRtl ? `${gov.labelAr} (${count})` : `${gov.labelEn} (${count})`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meal Type Filter */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
                <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>{isRtl ? 'نوع الوجبات' : 'Meal Type'}</span>
              </div>
              <div className="overflow-x-auto scrollbar-none flex items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedMealType('all')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                    selectedMealType === 'all'
                      ? 'basit-glass-btn-primary text-white shadow-xs'
                      : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8]'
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
                      className={`min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'basit-glass-btn-primary text-white shadow-xs'
                          : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8]'
                      }`}
                    >
                      {isRtl ? `${mt.labelAr} (${count})` : `${mt.labelEn} (${count})`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Controls: Instant Priced + Sort */}
            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyDirectPriced((prev) => !prev)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  onlyDirectPriced
                    ? 'basit-glass-btn-primary text-white shadow-xs'
                    : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#D000A8]'
                }`}
              >
                <Flame
                  className={`w-3.5 h-3.5 shrink-0 ${
                    onlyDirectPriced ? 'text-white' : 'text-[#D000A8]'
                  }`}
                  strokeWidth={2}
                />
                <span>{isRtl ? 'طلب مباشر بالسعر المعلن' : 'Instant Priced Menu'}</span>
              </button>

              <div className="relative flex-1 min-w-0">
                <ArrowUpDown
                  className="w-3.5 h-3.5 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none"
                  strokeWidth={2}
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as KitchenSortOption)}
                  aria-label={isRtl ? 'ترتيب المطابخ' : 'Sort kitchens'}
                  className="w-full min-h-[40px] ps-8 pe-2.5 py-1.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#D000A8] outline-none text-[11px] font-extrabold text-[#111111] cursor-pointer"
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

      {/* Filtered Kitchens Results or Empty State */}
      {filteredKitchens.length === 0 ? (
        <div className="rounded-[22px] bg-white border border-[#D000A8]/25 p-6 text-center space-y-3 shadow-sm">
          <img
            src={REAL_ICON_IMAGES.chefKitchen}
            alt={isRtl ? 'لا توجد مطابخ مطابقة' : 'No matching kitchens'}
            className="w-14 h-14 mx-auto rounded-xl object-cover"
          />
          <div className="space-y-1">
            <h3 className="text-sm font-black text-[#68005F]">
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
            className="min-h-[42px] px-5 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-white" />
            <span>{isRtl ? 'عرض جميع المطابخ المركزية' : 'Show All Central Kitchens'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredKitchens.map((kitchen) => {
            const matchedDishes = getMatchedDishes(kitchen, normalizedQuery);
            const kitchenDirectPriced = hasPricedItems(kitchen);

            return (
              <div
                key={kitchen.id}
                className="group rounded-[22px] bg-white border border-[#D000A8]/22 shadow-sm overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] w-full bg-[#FAF9F6] overflow-hidden">
                  <img
                    src={kitchen.imageUrl}
                    alt={isRtl ? kitchen.nameAr : kitchen.nameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {kitchen.id === 'bait_al_eila' ? (
                    <div
                      data-no-islamic
                      className="absolute top-3 end-3 rounded-xl bg-white p-1 shadow-md border border-[#F5B335]/80"
                    >
                      <BaitAlEilaBrandLogo className="w-10 h-10" />
                    </div>
                  ) : kitchen.hasOfficialLogo && kitchen.officialLogoUrl ? (
                    <div
                      data-no-islamic
                      className="absolute top-3 end-3 w-11 h-11 rounded-xl bg-white p-1 shadow-md border border-[#F5B335]/80"
                    >
                      <img
                        src={kitchen.officialLogoUrl}
                        alt={isRtl ? `شعار ${kitchen.nameAr}` : `${kitchen.nameEn} logo`}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="p-3.5 bg-white space-y-2.5">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-black text-[#68005F] leading-snug">
                        {isRtl ? kitchen.nameAr : kitchen.nameEn}
                      </h3>
                      {kitchenDirectPriced && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-[10px] font-black text-emerald-800 whitespace-nowrap shrink-0">
                          {isRtl ? 'طلب فوري' : 'Instant Order'}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-extrabold text-[#4A4A4A] tabular-nums">
                      <span>
                        {isRtl ? kitchen.primaryGovernorateAr : kitchen.primaryGovernorateEn}
                      </span>
                      <span>·</span>
                      <span>
                        {isRtl
                          ? `طاقة ${kitchen.dailyCapacityMeals.toLocaleString()} وجبة/يوم`
                          : `${kitchen.dailyCapacityMeals.toLocaleString()} meals/day`}
                      </span>
                    </div>

                    <div className="flex items-start gap-1 text-[11px] font-bold text-[#111111]">
                      <MapPin className="w-3.5 h-3.5 text-[#68005F] shrink-0 mt-0.5" strokeWidth={2} />
                      <span className="leading-snug">
                        {isRtl ? kitchen.locationAr : kitchen.locationEn}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold text-[#4A4A4A] leading-snug line-clamp-1">
                      {isRtl ? `التغطية: ${kitchen.coverageAr}` : `Coverage: ${kitchen.coverageEn}`}
                    </p>
                  </div>

                  {/* Meal Types Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {kitchen.mealTypeIds.slice(0, 3).map((mtId) => {
                      const entry = mealTypeMap.get(mtId);
                      if (!entry) return null;
                      const isHighlighted = selectedMealType === mtId;
                      return (
                        <span
                          key={mtId}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold whitespace-nowrap ${
                            isHighlighted
                              ? 'bg-[#68005F] text-white'
                              : 'bg-[#FAF9F6] border border-[#D000A8]/20 text-[#68005F]'
                          }`}
                        >
                          {isRtl ? entry.labelAr : entry.labelEn}
                        </span>
                      );
                    })}
                  </div>

                  {/* Matched Dish Snippets when search matches dishes */}
                  {normalizedQuery && matchedDishes.length > 0 && (
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#D000A8]/20 p-2.5 space-y-1.5">
                      <div className="text-[10px] font-black text-[#68005F]">
                        {isRtl
                          ? `الأصناف المطابقة للبحث (${matchedDishes.length})`
                          : `Matching Dishes (${matchedDishes.length})`}
                      </div>
                      <div className="space-y-1.5">
                        {matchedDishes.slice(0, 3).map((dish) => (
                          <div
                            key={dish.id}
                            className="flex items-center justify-between gap-2 bg-white rounded-lg px-2.5 py-1.5 border border-[#D000A8]/15"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectKitchen(kitchen.id)}
                              className="min-w-0 text-start flex-1 cursor-pointer"
                            >
                              <div className="text-[11px] font-extrabold text-[#111111] truncate">
                                {isRtl ? dish.nameAr : dish.nameEn}
                              </div>
                              <div className="text-[10px] font-bold text-[#68005F] tabular-nums">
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
                              className="min-h-[30px] px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white text-[10px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3 h-3 text-white" />
                              <span>{isRtl ? 'للسلة' : 'Add'}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectKitchen(kitchen.id)}
                    className="w-full min-h-[44px] py-2 px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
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
