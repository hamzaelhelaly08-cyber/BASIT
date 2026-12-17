import React, { useMemo, useState } from 'react';
import {
  Clock,
  ShieldCheck,
  FileText,
  ShoppingCart,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  type CentralKitchenId,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../../data/phase1Data';
import { CATERING_MEAL_PACKAGES } from '../../data/freshWorldData';
import factoryHeroImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';
import type { Phase1CartItem } from '../Phase1CartDrawer';

export type FactoryTab = 'lines' | 'shifts';

interface FactorySystemSectorViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  activeTab?: FactoryTab;
  onTabChange?: (tab: FactoryTab) => void;
  onSelectKitchen: (id: CentralKitchenId) => void;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onRequestFactoryQuote: () => void;
  onOpenOperationsOrder?: () => void;
  onAddToCart: (item: Omit<Phase1CartItem, 'quantity'>) => void;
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
  onSelectMenu,
  onRequestFactoryQuote,
  onOpenOperationsOrder,
  onAddToCart,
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
    <div className="space-y-4 pb-8">
      {/* 16:9 Factory Operations Hero (Photo Top + Milky White Caption Below) */}
      <section data-no-islamic className="rounded-[24px] overflow-hidden bg-white border border-[#D000A8]/25 shadow-sm flex flex-col">
        <div className="aspect-[16/9] w-full overflow-hidden bg-[#FAF9F6]">
          <img
            src={factoryHeroImg}
            alt={isRtl ? 'نظام المصانع والإعاشة الصناعية' : 'Factory System'}
            loading="eager"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-4 bg-white space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#9B0087]">
            <img
              src={REAL_ICON_IMAGES.factory}
              alt="Factory System"
              className="w-6 h-6 rounded-md object-cover shrink-0"
            />
            <span className="font-latin tracking-wide">FACTORY SYSTEM</span>
            <span aria-hidden="true">·</span>
            <span>{isRtl ? 'تغذية خطوط الإنتاج' : 'Industrial Catering'}</span>
          </div>
          <h2 className="text-xl font-black leading-tight text-[#68005F]">
            {isRtl ? 'نظام المصانع والورديات' : 'Factory Shifts System'}
          </h2>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onRequestFactoryQuote}
              className="min-h-[44px] px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <FileText className="w-4 h-4 text-white" />
              <span>{isRtl ? 'طلب تعاقد مصنع / شركة' : 'Request Factory Contract'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMenu(workersMenu)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FAF9F6] border border-[#68005F]/35 text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isRtl ? 'استعراض منيو العمالة' : 'View Workforce Menu'}</span>
            </button>
            {onOpenOperationsOrder && (
              <button
                type="button"
                onClick={onOpenOperationsOrder}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>{isRtl ? 'أمر التشغيل النهائي' : 'Final Operating Order'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Live Central Kitchen Preparation Video Intro */}
      <section data-no-islamic className="rounded-3xl overflow-hidden bg-black border border-[#D000A8]/30 shadow-md relative aspect-[16/9]">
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
          <div className="px-2.5 py-1 rounded-full bg-white/95 border border-[#D000A8]/35 text-[#68005F] text-[10px] font-black inline-flex items-center gap-1 shadow-sm">
            <span>{isRtl ? 'تجهيز وتوريد الوجبات — المطبخ المركزي' : 'Central Kitchen Meal Prep'}</span>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D000A8]/22 shadow-xs">
        {(
          [
            { id: 'lines', label: isRtl ? 'الوجبات' : 'Meal Packs' },
            { id: 'shifts', label: isRtl ? 'الورديات' : 'Shift Grid' },
          ] as { id: FactoryTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] px-2 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer text-center leading-tight ${
              activeTab === tab.id
                ? 'basit-glass-btn-primary text-white shadow-xs'
                : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/15'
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
                className="rounded-2xl bg-white border border-[#D000A8]/22 overflow-hidden flex flex-col shadow-sm"
              >
                <div className="aspect-[16/9] bg-[#FAF9F6] overflow-hidden">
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
                    <span className="text-[11px] font-bold text-[#9B0087]">
                      {isRtl ? pack.unitAr : pack.unitEn}
                    </span>
                    <h3 className="text-sm font-black text-[#68005F]">
                      {isRtl ? pack.nameAr : pack.nameEn}
                    </h3>
                    <p className="text-xs text-[#111111] leading-relaxed">
                      {isRtl ? pack.subtitleAr : pack.subtitleEn}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-[#D000A8]/15 flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#68005F] tabular-nums">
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
                      className="min-h-[44px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4 text-white" />
                      <span>{isRtl ? 'إضافة للسلة' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#68005F] flex items-center gap-2">
                <img
                  src={REAL_ICON_IMAGES.basitMeals}
                  alt={workersMenu.titleAr}
                  className="w-6 h-6 object-contain shrink-0"
                />
                <span>{workersMenu.titleAr}</span>
              </h3>
              <span className="text-[11px] font-bold text-[#4A4A4A]">
                {workersMenu.clientTierNoteAr}
              </span>
            </div>
            <ul className="divide-y divide-[#D000A8]/15 text-xs font-semibold text-[#111111]">
              {workersMenu.sampleDishesAr.map((dish) => (
                <li key={dish} className="py-2.5 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
                  <span>{dish}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Factory Shift Schedule */}
      {activeTab === 'shifts' && (
        <div className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-[#68005F] flex items-center gap-2">
                <img
                  src={REAL_ICON_IMAGES.deliveryVan}
                  alt={isRtl ? 'جدول ورديات توريد المصانع' : 'Factory Shift Schedule'}
                  className="w-6 h-6 object-contain shrink-0"
                />
                <span>{isRtl ? 'جدول ورديات توريد المصانع' : 'Factory Shift Schedule'}</span>
              </h3>
              <p className="text-xs text-[#111111]">
                {isRtl
                  ? 'توزيع الوجبات الساخنة والمبردة حسب مواعيد كل وردية معتمدة.'
                  : 'Scheduled hot and thermal meal deliveries per plant shift.'}
              </p>
            </div>
          </div>
          <div className="divide-y divide-[#D000A8]/15">
            {FACTORY_SHIFT_BLOCKS.map((shift) => (
              <div key={shift.id} className="py-3 flex flex-col justify-between gap-1.5">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-[#68005F]">
                    {shift.nameAr}
                  </h4>
                  <p className="text-xs text-[#111111]">{shift.focusAr}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#68005F] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#68005F]" />
                  <span>{shift.windowAr}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
