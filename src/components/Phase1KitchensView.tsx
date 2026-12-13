import React from 'react';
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
} from 'lucide-react';
import {
  CentralKitchenProfile,
  LanguageCode,
  PHASE1_I18N,
  THREE_CENTRAL_KITCHENS,
  CentralKitchenId,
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

export const Phase1KitchensView: React.FC<Phase1KitchensViewProps> = ({
  lang,
  selectedKitchenId,
  onSelectKitchen,
  onBackHome,
  onRequestQuoteForKitchen,
  onAddToCart,
  onOpenOperationalTasksWithDetails,
}) => {
  const isRtl = lang === 'ar';
  const t = PHASE1_I18N[lang];
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const activeKitchen: CentralKitchenProfile | undefined = selectedKitchenId
    ? THREE_CENTRAL_KITCHENS.find((k) => k.id === selectedKitchenId)
    : undefined;

  // Dedicated Independent Kitchen Detail Page
  if (activeKitchen) {
    const hasPricedMenu = activeKitchen.sampleMenuItems.some((i) => i.approvedPrice !== null);

    return (
      <div className="space-y-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectKitchen(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full basit-glass-pill hover:border-[#FFD966] text-xs font-extrabold text-white transition-colors cursor-pointer"
          >
            <BackIcon className="w-4 h-4 text-[#FFD966]" strokeWidth={1.85} />
            <span>{t.backToAllKitchens}</span>
          </button>

          {activeKitchen.isHeadquarters && (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full basit-glass-btn-primary text-xs font-extrabold">
              <Building2 className="w-4 h-4 text-[#FFD966]" strokeWidth={1.85} />
              <span>{t.hqLabel}</span>
            </span>
          )}
        </div>

        {/* Dedicated Kitchen Hero */}
        <div className="rounded-[24px] basit-royale-card border border-[#F5B335]/70 shadow-md overflow-hidden">
          <div className="grid grid-cols-1">
            <div className="flex flex-col">
              <div className="relative aspect-[16/9] bg-[#38003C] overflow-hidden">
                <img
                  src={activeKitchen.imageUrl}
                  alt={isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-3.5 py-2 bg-[#38003C] border-t border-[#F5B335]/35 flex items-center gap-1.5 text-[11px] font-bold text-[#FFD966]">
                <Info className="w-3.5 h-3.5 text-[#FFD966] shrink-0" strokeWidth={1.85} />
                <span>{t.illustrativePhotoNote}</span>
              </div>
            </div>

            {/* Kitchen Core Details */}
            <div className="p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#FFD966] font-extrabold">
                      {activeKitchen.codeNameEn}
                    </div>
                    <h1 className="text-lg sm:text-xl font-black text-white mt-0.5">
                      {isRtl ? activeKitchen.nameAr : activeKitchen.nameEn}
                    </h1>
                  </div>

                  {/* Official Logo */}
                  {activeKitchen.id === 'bait_al_eila' ? (
                    <div
                      data-no-islamic
                      className="flex items-center gap-2 p-2 rounded-2xl bg-[#38003C] border border-[#F5B335]/60 shadow-xs"
                    >
                      <div className="rounded-xl bg-white p-0.5">
                        <BaitAlEilaBrandLogo className="w-10 h-10" />
                      </div>
                      <div className="pe-1">
                        <span className="text-[10px] font-black text-white block">
                          {isRtl ? 'شعار مطبخ بيت العيلة المعتمد' : 'Bait Al-Eila Kitchen Logo'}
                        </span>
                        <span className="text-[9px] font-bold text-[#FFD966]">
                          {isRtl ? 'أشهى المأكولات المنزلية والولائم' : 'Authentic Home-Style Kitchen'}
                        </span>
                      </div>
                    </div>
                  ) : activeKitchen.hasOfficialLogo && activeKitchen.officialLogoUrl ? (
                    <div
                      data-no-islamic
                      className="flex items-center gap-2 p-2 rounded-2xl bg-[#38003C] border border-[#F5B335]/60 shadow-xs"
                    >
                      <img
                        src={activeKitchen.officialLogoUrl}
                        alt={isRtl ? `شعار ${activeKitchen.nameAr}` : `${activeKitchen.nameEn} Official Logo`}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-contain bg-white"
                      />
                      <span className="text-[10px] font-black text-[#FFD966] pe-1">
                        {isRtl ? 'الشعار الرسمي المعتمد' : 'Verified Logo'}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#38003C] border border-[#F5B335]/50 text-[11px] font-bold text-[#FFD966]">
                      <ImageOff className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                      <span>
                        {isRtl
                          ? 'لم يُرفع الشعار الرسمي بعد — بانتظار الاعتماد'
                          : 'Official logo awaiting upload'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Location & Coverage */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl basit-glass-tile space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#FFD966]">
                      <MapPin className="w-4 h-4" strokeWidth={1.85} />
                      <span>{t.locationLabel}</span>
                    </div>
                    <div className="text-sm font-black text-white">
                      {isRtl ? activeKitchen.locationAr : activeKitchen.locationEn}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl basit-glass-tile space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#FFD966]">
                      <ShieldCheck className="w-4 h-4" strokeWidth={1.85} />
                      <span>{t.coverageLabel}</span>
                    </div>
                    <div className="text-xs font-bold text-white/90 leading-relaxed">
                      {isRtl ? activeKitchen.coverageAr : activeKitchen.coverageEn}
                    </div>
                  </div>
                </div>

                {/* Available Services */}
                <div className="space-y-2.5">
                  <h2 className="text-sm font-black text-white flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl basit-glass-btn-primary flex items-center justify-center">
                      <ChefHat className="w-4 h-4 text-[#FFD966]" strokeWidth={1.85} />
                    </span>
                    <span>{t.servicesOfferedLabel}</span>
                  </h2>
                  <ul className="space-y-2">
                    {(isRtl ? activeKitchen.servicesAr : activeKitchen.servicesEn).map(
                      (srv, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-white/90 font-semibold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#FFD966] shrink-0 mt-0.5" strokeWidth={1.85} />
                          <span>{srv}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Menu Categories */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#FFD966]">
                    {t.menusLabel}:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(isRtl ? activeKitchen.menuCategoriesAr : activeKitchen.menuCategoriesEn).map(
                      (cat, idx) => (
                        <span
                          key={idx}
                          className="px-3.5 py-1.5 rounded-full basit-glass-pill text-white text-xs font-bold"
                        >
                          {cat}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-4 border-t border-[#F5B335]/30 flex flex-wrap items-center justify-between gap-3">
                {hasPricedMenu ? (
                  <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-200 bg-emerald-950/60 px-3.5 py-2 rounded-full border border-emerald-400/50">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" strokeWidth={1.85} />
                    <span>
                      {isRtl
                        ? `قائمة مفعلة (${activeKitchen.sampleMenuItems.length} صنفاً) بالأسعار المعتمدة للطلب المباشر داخل باسط`
                        : `${activeKitchen.sampleMenuItems.length} priced items live for immediate order inside BASIT`}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#FFD966] bg-[#38003C] px-3.5 py-2 rounded-full border border-[#F5B335]/55">
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#FFD966]" strokeWidth={1.85} />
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
                      className="min-h-[44px] px-5 py-2.5 rounded-full basit-glass-pill hover:border-[#FFD966] text-xs font-extrabold text-[#FFD966] flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4 text-[#FFD966]" strokeWidth={1.85} />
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
                    className="min-h-[44px] px-6 py-2.5 rounded-full basit-glass-btn-primary text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer"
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
            <h3 className="text-base font-black text-white">
              {hasPricedMenu
                ? isRtl
                  ? `قائمة أصناف ${activeKitchen.nameAr} (${activeKitchen.sampleMenuItems.length} صنفاً)`
                  : `${activeKitchen.nameEn} Menu (${activeKitchen.sampleMenuItems.length} items)`
                : isRtl
                  ? 'نماذج الوجبات المرتبطة بالمطبخ'
                  : 'Operational Meal Templates'}
            </h3>
            {hasPricedMenu ? (
              <span className="text-[11px] font-black text-[#FFD966] bg-[#38003C] px-3 py-1 rounded-full border border-[#F5B335]/60">
                {isRtl ? 'الأسعار بالجنيه المصري — طلب فوري للسلة' : 'Approved EGP Pricing — Direct Cart'}
              </span>
            ) : (
              <span className="text-[11px] font-bold text-[#FFD966] bg-[#38003C] px-3 py-1 rounded-full border border-[#F5B335]/60">
                {t.awaitingApproval}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeKitchen.sampleMenuItems.map((item) => (
              <div
                key={item.id}
                className="rounded-[20px] basit-royale-card border border-[#F5B335]/65 shadow-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.dishImageUrl ? (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#38003C]">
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
                    <div className="aspect-[4/3] w-full bg-[#38003C] flex items-center justify-center text-[#FFD966]">
                      <ChefHat className="w-8 h-8" strokeWidth={1.75} />
                    </div>
                  )}

                  <div className="p-3.5 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-black text-white leading-snug">
                        {isRtl ? item.nameAr : item.nameEn}
                      </h4>
                      {item.rating !== null && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-black text-[#FFD966] tabular-nums shrink-0">
                          <Star className="w-3.5 h-3.5 text-[#FFD966] fill-[#F5B335]" />
                          <span>{item.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-medium text-white/80 leading-relaxed line-clamp-2">
                      {isRtl ? item.descAr : item.descEn}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#F5B335]/25 flex items-center justify-between gap-2">
                  {item.approvedPrice !== null ? (
                    <div className="text-sm font-black text-[#FFD966] tabular-nums">
                      {item.approvedPrice.toLocaleString()} {isRtl ? 'ج.م' : 'EGP'}
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#FFD966]">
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
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/70 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all hover:brightness-105"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-white" strokeWidth={1.85} />
                    <span>{item.approvedPrice !== null ? (isRtl ? 'أضف للسلة' : 'Add to Cart') : t.addToCartTest}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Overview of the 5 Central Kitchens (Visual Cards Only — No Text Clutter)
  return (
    <div className="space-y-3.5 pb-3">
      <div className="grid grid-cols-1 gap-3.5">
        {THREE_CENTRAL_KITCHENS.map((kitchen) => (
          <div
            key={kitchen.id}
            className="group rounded-[22px] basit-royale-card border border-[#F5B335]/70 shadow-md overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/9] w-full bg-[#38003C] overflow-hidden">
              <img
                src={kitchen.imageUrl}
                alt={isRtl ? kitchen.nameAr : kitchen.nameEn}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#250027]/85 via-[#4A004F]/25 to-transparent" />
              {kitchen.id === 'bait_al_eila' ? (
                <div data-no-islamic className="absolute top-3 end-3 rounded-xl bg-white p-1 shadow-md border border-[#F5B335]/80">
                  <BaitAlEilaBrandLogo className="w-10 h-10" />
                </div>
              ) : kitchen.hasOfficialLogo && kitchen.officialLogoUrl ? (
                <div data-no-islamic className="absolute top-3 end-3 w-11 h-11 rounded-xl bg-white p-1 shadow-md border border-[#F5B335]/80">
                  <img
                    src={kitchen.officialLogoUrl}
                    alt={isRtl ? `شعار ${kitchen.nameAr}` : `${kitchen.nameEn} logo`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              ) : null}

              <div className="absolute bottom-2.5 inset-x-3 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <h3 className="text-base font-black text-white leading-snug truncate">
                    {isRtl ? kitchen.nameAr : kitchen.nameEn}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#FFD966]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span className="truncate">{isRtl ? kitchen.locationAr : kitchen.locationEn}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3">
              <button
                type="button"
                onClick={() => onSelectKitchen(kitchen.id)}
                className="w-full min-h-[44px] py-2 px-4 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/75 text-white text-xs font-black flex items-center justify-center gap-2 transition-all hover:brightness-110 cursor-pointer shadow-md"
              >
                <ChefHat className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span>
                  {kitchen.id === 'bait_al_eila'
                    ? isRtl
                      ? 'منيو بيت العيلة (15)'
                      : 'Bait Al-Eila Menu (15)'
                    : isRtl
                      ? 'دخول المطبخ'
                      : 'Open Kitchen'}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
