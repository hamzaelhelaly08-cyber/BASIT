import React, { useMemo, useState } from 'react';
import {
  Factory,
  ChefHat,
  Clock,
  ShieldCheck,
  MapPin,
  PackageCheck,
  ArrowLeft,
  CalendarClock,
  FileText,
  ShoppingCart,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  THREE_CENTRAL_KITCHENS,
  type CentralKitchenId,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../../data/phase1Data';
import { CATERING_MEAL_PACKAGES } from '../../data/freshWorldData';
import factoryHeroImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import type { Phase1CartItem } from '../Phase1CartDrawer';
import { HabeGermanMarketPortal } from '../HabeGermanMarketPortal';

export type FactoryTab = 'lines' | 'kitchens' | 'shifts' | 'habe_portal';

interface FactorySystemSectorViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  activeTab?: FactoryTab;
  onTabChange?: (tab: FactoryTab) => void;
  isOwnerAdmin?: boolean;
  canApproveHabePurchases?: boolean;
  isAuthVerified?: boolean;
  currentAuthUserEmail?: string;
  currentUsername?: string;
  currentEmployeeCode?: string;
  onSessionAuthenticated?: (user: unknown) => void;
  onGoogleSignIn?: () => void;
  onSignOut?: () => void;
  onSelectKitchen: (id: CentralKitchenId) => void;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onRequestFactoryQuote: () => void;
  onOpenOperationsOrder?: () => void;
  onAddToCart: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  onShowToast: (msg: string) => void;
}

const KITCHEN_PREP_VIDEO_SRC =
  '/assets/aistudio/AQP2g7nlqo40Rcg_zgkI0HECnJRJ5tE02FKgJ3Xjdl4iP4WHSnL-1KYEGG8GLMJE0CdcgTHV6AmlpWhuoAcV3U7wNghVijE7oltyhaM9zFDpzQ_88bd9bb9.mp4';

const FACTORY_SHIFT_BLOCKS = [
  {
    id: 'shift_morning',
    nameAr: 'الوردية الصباحية الأولى',
    windowAr: '06:30 ص — 09:00 ص',
    focusAr: 'وجبات إفطار وسندوتشات طازجة + مشروبات ساخنة',
  },
  {
    id: 'shift_midday',
    nameAr: 'وردية الغداء الرئيسية',
    windowAr: '12:30 م — 03:30 م',
    focusAr: 'وجبات مصانع حرارية محكمة الغلق مطابقة لمعايير HACCP',
  },
  {
    id: 'shift_night',
    nameAr: 'الوردية الليلية',
    windowAr: '09:30 م — 12:00 ص',
    focusAr: 'عبوات جاهزة للتسخين الفوري بالميكرويف مع حفظ حراري',
  },
];

export const FactorySystemSectorView: React.FC<FactorySystemSectorViewProps> = ({
  lang,
  currencyLabel,
  activeTab: controlledTab,
  onTabChange,
  isOwnerAdmin = false,
  canApproveHabePurchases = false,
  isAuthVerified = false,
  currentAuthUserEmail,
  currentUsername,
  currentEmployeeCode,
  onSessionAuthenticated,
  onGoogleSignIn,
  onSignOut,
  onSelectKitchen,
  onSelectMenu,
  onRequestFactoryQuote,
  onOpenOperationsOrder,
  onAddToCart,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const [internalTab, setInternalTab] = useState<FactoryTab>('lines');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: FactoryTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const workersMenu = useMemo(
    () =>
      EIGHT_CATERING_MENUS.find((m) => m.id === 'menu_workers') ||
      EIGHT_CATERING_MENUS[0],
    []
  );

  const factoryMealPacks = useMemo(
    () => CATERING_MEAL_PACKAGES.filter((p) => p.segment === 'factory'),
    []
  );

  return (
    <div className="space-y-5 pb-8">
      {/* 16:9 Factory Operations Hero */}
      <section className="relative rounded-[24px] overflow-hidden bg-[#240046] border border-[rgba(212,175,55,0.45)] shadow-md min-h-[236px] flex flex-col justify-end">
        <img
          src={factoryHeroImg}
          alt={isRtl ? 'نظام المصانع والإعاشة الصناعية' : 'Factory System'}
          loading="eager"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(26,5,46,0.96),rgba(36,0,70,0.82),rgba(26,5,46,0.45))]"
        />
        <div className="relative z-10 p-4 text-[#FFFFFF] space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFE875]">
            <Factory className="w-4 h-4 text-[#FFE875] shrink-0" />
            <span className="font-latin tracking-wide">FACTORY SYSTEM</span>
            <span aria-hidden="true">·</span>
            <span>{isRtl ? 'تغذية خطوط الإنتاج' : 'Industrial Catering'}</span>
          </div>
          <h2 className="text-xl font-black leading-tight text-[#FFFFFF]">
            {isRtl ? 'نظام المصانع والورديات المركزية' : 'Factory Catering & Shifts System'}
          </h2>
          <p className="text-xs text-[#FFFDF7]/90 leading-relaxed">
            {isRtl
              ? 'تشغيل خطوط إعاشة المصانع في مدينة بدر والعاصمة الإدارية والشروق عبر 3 مطابخ مركزية معتمدة.'
              : 'End-to-end industrial meal production across Badr City, New Capital, and El Shorouk via 3 certified central kitchens.'}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onRequestFactoryQuote}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <FileText className="w-4 h-4 text-[#240046]" />
              <span>{isRtl ? 'طلب تعاقد مصنع / شركة' : 'Request Factory Contract'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMenu(workersMenu)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-[#FFFFFF] text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-xs cursor-pointer"
            >
              <span>{isRtl ? 'استعراض منيو العمالة' : 'View Workforce Menu'}</span>
            </button>
            {onOpenOperationsOrder && (
              <button
                type="button"
                onClick={onOpenOperationsOrder}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>{isRtl ? 'أمر التشغيل النهائي' : 'Final Operating Order'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Live Central Kitchen Preparation Video Intro */}
      <section className="rounded-3xl overflow-hidden bg-black border-2 border-amber-400/50 shadow-xl relative aspect-[16/9]">
        <video
          src={KITCHEN_PREP_VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="metadata"
          poster={factoryHeroImg}
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute top-3 start-3 z-10">
          <div className="px-2.5 py-1 rounded-full bg-amber-400/95 text-[#240046] text-[10px] font-black inline-flex items-center gap-1 shadow-md">
            <span>{isRtl ? 'تجهيز وتوريد الوجبات — المطبخ المركزي' : 'Central Kitchen Meal Prep'}</span>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] shadow-2xs">
        {(
          [
            { id: 'lines', label: isRtl ? 'الوجبات والخطوط' : 'Meal Packs' },
            { id: 'kitchens', label: isRtl ? 'المطابخ الـ 3' : '3 Kitchens' },
            { id: 'shifts', label: isRtl ? 'جداول الورديات' : 'Shift Grid' },
            { id: 'habe_portal', label: isRtl ? 'بوابة Ha-Be الألمانية' : 'Ha-Be Germany' },
          ] as { id: FactoryTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] px-2 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer text-center leading-tight ${
              activeTab === tab.id
                ? 'bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-[#FFFFFF] border border-[rgba(212,175,55,0.45)]'
                : 'text-[#3B123F] dark:text-[#FFFDF7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Meal Packs & Workforce Menu */}
      {activeTab === 'lines' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {factoryMealPacks.map((pack) => (
              <div
                key={pack.id}
                className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] overflow-hidden shadow-2xs flex flex-col"
              >
                <div className="aspect-[16/9] bg-[#FFFDF7] dark:bg-[#1A052E] overflow-hidden">
                  <img
                    src={pack.imageUrl}
                    alt={isRtl ? pack.nameAr : pack.nameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-[#5A189A] dark:text-[#FFE875]">
                      {isRtl ? pack.unitAr : pack.unitEn}
                    </span>
                    <h3 className="text-sm font-black text-[#240046] dark:text-[#FFFFFF]">
                      {isRtl ? pack.nameAr : pack.nameEn}
                    </h3>
                    <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed">
                      {isRtl ? pack.subtitleAr : pack.subtitleEn}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-[rgba(212,175,55,0.3)] flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                      {pack.priceEgp} {currencyLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAddToCart({
                          id: pack.id,
                          nameAr: pack.nameAr,
                          nameEn: pack.nameEn,
                          kitchenNameAr: 'نظام المصانع · باسط',
                          kitchenNameEn: 'BASIT Factory System',
                          approvedPrice: pack.priceEgp,
                          imageUrl: pack.imageUrl,
                        })
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] border border-[rgba(212,175,55,0.4)] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4 text-[#FFE875]" />
                      <span>{isRtl ? 'إضافة للسلة' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#240046] dark:text-[#FFFFFF] flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>{workersMenu.titleAr}</span>
              </h3>
              <span className="text-[11px] font-bold text-[#5A189A] dark:text-[#FFE875]">
                {workersMenu.clientTierNoteAr}
              </span>
            </div>
            <ul className="divide-y divide-[rgba(212,175,55,0.25)] text-xs font-semibold text-[#240046] dark:text-[#FFFDF7]">
              {workersMenu.sampleDishesAr.map((dish) => (
                <li key={dish} className="py-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                  <span>{dish}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: 3 Approved Central Kitchens */}
      {activeTab === 'kitchens' && (
        <div className="grid grid-cols-1 gap-3">
          {THREE_CENTRAL_KITCHENS.map((kitchen) => (
            <button
              key={kitchen.id}
              type="button"
              onClick={() => onSelectKitchen(kitchen.id)}
              className="group text-start rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] overflow-hidden shadow-2xs hover:border-[#5A189A] flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/9] bg-[#FFFDF7] dark:bg-[#1A052E] overflow-hidden">
                <img
                  src={kitchen.imageUrl}
                  alt={isRtl ? kitchen.nameAr : kitchen.nameEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-2.5 w-full">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A189A] dark:text-[#FFE875]">
                    <ChefHat className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span className="leading-snug">{isRtl ? kitchen.locationAr : kitchen.locationEn}</span>
                  </div>
                  <h3 className="text-sm font-black text-[#240046] dark:text-[#FFFFFF]">
                    {isRtl ? kitchen.nameAr : kitchen.nameEn}
                  </h3>
                  <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/85 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D4AF37]" />
                    <span className="line-clamp-2">{isRtl ? kitchen.coverageAr : kitchen.coverageEn}</span>
                  </p>
                </div>
                <div className="pt-2 border-t border-[rgba(212,175,55,0.3)] flex items-center justify-between text-xs font-extrabold text-[#5A189A] dark:text-[#FFE875]">
                  <span>{isRtl ? 'فتح ملف المطبخ' : 'Open Kitchen Profile'}</span>
                  <ArrowLeft className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Tab 3: Factory Shift Schedule */}
      {activeTab === 'shifts' && (
        <div className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-[#240046] dark:text-[#FFFFFF] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#D4AF37]" />
                <span>{isRtl ? 'جدول ورديات توريد المصانع' : 'Factory Shift Schedule'}</span>
              </h3>
              <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/80">
                {isRtl
                  ? 'توزيع الوجبات الساخنة والمبردة حسب مواعيد كل وردية معتمدة.'
                  : 'Scheduled hot and thermal meal deliveries per plant shift.'}
              </p>
            </div>
          </div>
          <div className="divide-y divide-[rgba(212,175,55,0.25)]">
            {FACTORY_SHIFT_BLOCKS.map((shift) => (
              <div key={shift.id} className="py-3 flex flex-col justify-between gap-1.5">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-[#240046] dark:text-[#FFFFFF]">
                    {shift.nameAr}
                  </h4>
                  <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/85">{shift.focusAr}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{shift.windowAr}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Live Ha-Be Germany Factory Portal & Direct Standalone App */}
      {activeTab === 'habe_portal' && (
        <div className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.45)] p-3 space-y-3">
          <div className="rounded-xl bg-[linear-gradient(135deg,#240046,#4B148C)] text-white p-3 flex flex-wrap items-center justify-between gap-2.5 border border-[rgba(212,175,55,0.45)]">
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-black text-[#FFE875] flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>{isRtl ? 'تطبيق Ha-Be الألمانية المستقل' : 'Ha-Be Germany Standalone App'}</span>
              </div>
              <div className="text-[11px] text-[#FFFDF7]/85">
                {isRtl
                  ? 'فتح وتثبيت تطبيق موظفي Ha-Be بشكل مستقل تماماً'
                  : 'Launch & install Ha-Be employee app standalone'}
              </div>
            </div>
            <a
              href="/habe"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-[11px] font-black inline-flex items-center gap-1.5 shadow-sm shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{isRtl ? 'فتح / تثبيت Ha-Be المستقل' : 'Open Standalone Ha-Be'}</span>
            </a>
          </div>

          <HabeGermanMarketPortal
            isRtl={isRtl}
            onAddAuditLog={() => {}}
            isAuthVerified={isAuthVerified}
            isOwnerAdmin={isOwnerAdmin}
            canApproveHabePurchases={canApproveHabePurchases}
            currentAuthUserEmail={currentAuthUserEmail}
            currentUsername={currentUsername}
            currentEmployeeCode={currentEmployeeCode}
            onSessionAuthenticated={onSessionAuthenticated}
            onGoogleSignIn={onGoogleSignIn}
            onSignOut={onSignOut}
            onShowToast={onShowToast}
          />
        </div>
      )}
    </div>
  );
};
