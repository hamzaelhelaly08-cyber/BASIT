import React, { useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  FileText,
  Eye,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../data/phase1Data';

interface MenusHubViewProps {
  lang: LanguageCode;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onRequestQuote: (preselectedMenuTitle?: string) => void;
  onBackHome: () => void;
}

type MenuFilter = 'all' | 'industrial' | 'events' | 'clinical' | 'charity';

const MENU_GROUP_MAP: Record<string, Exclude<MenuFilter, 'all'>> = {
  menu_workers: 'industrial',
  menu_meetings: 'industrial',
  menu_conferences: 'events',
  menu_weddings: 'events',
  menu_open_buffet: 'events',
  menu_hospitals: 'clinical',
  menu_healthy_gym: 'clinical',
  menu_charity: 'charity',
};

export const MenusHubView: React.FC<MenusHubViewProps> = ({
  lang,
  onSelectMenu,
  onRequestQuote,
  onBackHome,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [filter, setFilter] = useState<MenuFilter>('all');

  const filteredMenus = useMemo(() => {
    if (filter === 'all') return EIGHT_CATERING_MENUS;
    return EIGHT_CATERING_MENUS.filter((m) => MENU_GROUP_MAP[m.id] === filter);
  }, [filter]);

  const filterTabs: { id: MenuFilter; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'الكل (8)', labelEn: 'All (8)' },
    { id: 'industrial', labelAr: 'المصانع والشركات', labelEn: 'Factories & Work' },
    { id: 'events', labelAr: 'المناسبات والضيافة', labelEn: 'Events & Buffets' },
    { id: 'clinical', labelAr: 'المستشفيات والهيلثي', labelEn: 'Hospitals & Fit' },
    { id: 'charity', labelAr: 'أعمال الخير', labelEn: 'Charity' },
  ];

  return (
    <div className="space-y-4 pb-3">
      {/* Top Action Strip */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] text-xs font-black text-[#1F1F24] dark:text-white cursor-pointer shadow-xs"
        >
          <BackIcon className="w-4 h-4 text-[#E91E79]" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => onRequestQuote()}
          className="min-h-[44px] px-4 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <FileText className="w-4 h-4 text-white" />
          <span>{isRtl ? 'اطلب تسعير منيو' : 'Request Menu Quote'}</span>
        </button>
      </div>

      {/* Hero Header */}
      <section className="rounded-3xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white p-4 shadow-md space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-white text-[10px] font-black">
          <UtensilsCrossed className="w-3.5 h-3.5 text-white" />
          <span>{isRtl ? 'دليل المنيوهات المعتمد' : 'Certified Catering Menus'}</span>
        </div>
        <h1 className="text-lg font-black text-white leading-snug">
          {isRtl ? 'قوائم الطعام والمنيوهات المرتبة (8 منيوهات)' : '8 Organized Catering Menus'}
        </h1>
        <p className="text-xs text-white/90 leading-relaxed">
          {isRtl
            ? 'اختر القائمة المناسبة لطبيعة التعاقد لاستعراض الأطباق وطلب عرض السعر المخصص.'
            : 'Explore curated menus for factories, conferences, hospitals, fitness, and charity.'}
        </p>
      </section>

      {/* Filter Segmented Control */}
      <div
        role="tablist"
        aria-label={isRtl ? 'تصفية المنيوهات' : 'Filter catering menus'}
        className="flex flex-wrap gap-1.5"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                active
                  ? 'bg-[#E91E79] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] hover:border-[#FF4D8D]'
              }`}
            >
              {isRtl ? tab.labelAr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Organized Menus Grid */}
      <div className="grid grid-cols-1 gap-3.5">
        {filteredMenus.map((menu) => (
          <article
            key={menu.id}
            className="rounded-3xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] overflow-hidden shadow-xs flex flex-col"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F9F9FB] dark:bg-[#2A1B28]">
              <img
                src={menu.imageUrl}
                alt={isRtl ? menu.titleAr : menu.titleEn}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-2.5 inset-x-3 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#FFB3CE]">
                    #{String(menu.order).padStart(2, '0')} · {isRtl ? menu.clientTierNoteAr : menu.clientTierNoteEn}
                  </div>
                  <h2 className="text-base font-black text-white leading-snug">
                    {isRtl ? menu.titleAr : menu.titleEn}
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-3.5 space-y-3">
              <ul className="space-y-1.5">
                {(isRtl ? menu.sampleDishesAr : menu.sampleDishesEn).map((dish, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs font-semibold text-[#1F1F24] dark:text-[#F9F9FB]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#52B714] shrink-0 mt-0.5" />
                    <span>{dish}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectMenu(menu)}
                  className="min-h-[44px] px-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] hover:border-[#E91E79] text-[#1F1F24] dark:text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[#E91E79]" />
                  <span>{isRtl ? 'تفاصيل المنيو' : 'View Dishes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestQuote(isRtl ? menu.titleAr : menu.titleEn)}
                  className="min-h-[44px] px-3 rounded-xl bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FileText className="w-4 h-4 text-white" />
                  <span>{isRtl ? 'تعاقد / تسعير' : 'Get Quote'}</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
