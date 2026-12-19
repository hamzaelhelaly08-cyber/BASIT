import React, { useMemo, useState } from 'react';
import {
  FileText,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../data/phase1Data';

interface MenusHubViewProps {
  lang: LanguageCode;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onOpenHealthyPrograms?: () => void;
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
  onOpenHealthyPrograms,
  onRequestQuote,
}) => {
  const isRtl = lang === 'ar';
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
    <div className="space-y-5 pb-6">
      {/* Compact Primary Action */}
      <button
        type="button"
        onClick={() => onRequestQuote()}
        className="w-full min-h-[48px] px-5 rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_26px_-10px_rgba(104,0,95,0.42)] hover:brightness-105 active:scale-[0.99] transition-all"
      >
        <FileText className="w-4 h-4 text-white" />
        <span>{isRtl ? 'اطلب تسعير منيو' : 'Request Menu Quote'}</span>
      </button>

      {/* Edge-to-Edge Horizontal Filter Tabs */}
      <div
        role="tablist"
        aria-label={isRtl ? 'تصفية المنيوهات' : 'Filter catering menus'}
        className="-mx-4 sm:mx-0 px-4 sm:px-0 flex gap-2.5 overflow-x-auto pb-1 scrollbar-none touch-pan-x"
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
              className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-black whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                active
                  ? 'basit-glass-btn-primary text-white shadow-sm'
                  : 'bg-white text-[#111111] shadow-[0_6px_16px_-8px_rgba(74,0,79,0.14)] hover:text-[#68005F]'
              }`}
            >
              {isRtl ? tab.labelAr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Organized Menus Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredMenus.map((menu, idx) => {
          const isSpotlight = idx === 0 && filteredMenus.length > 2;
          return (
            <article
              key={menu.id}
              className={`basit-bento-card flex flex-col justify-between ${
                isSpotlight ? 'md:col-span-2' : ''
              }`}
            >
              <div
                onClick={() => onSelectMenu(menu)}
                className={`relative w-full overflow-hidden bg-[#38003C] cursor-pointer group ${
                  isSpotlight ? 'aspect-[16/9] md:aspect-[21/9]' : 'aspect-[16/10]'
                }`}
              >
                <img
                  src={menu.imageUrl}
                  alt={isRtl ? menu.titleAr : menu.titleEn}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1">
                  <div className="text-[11px] font-black text-[#FFD966]">
                    #{String(menu.order).padStart(2, '0')} · {isRtl ? menu.clientTierNoteAr : menu.clientTierNoteEn}
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                    {isRtl ? menu.titleAr : menu.titleEn}
                  </h2>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
                <ul className="space-y-2">
                  {(isRtl ? menu.sampleDishesAr : menu.sampleDishesEn).map((dish, dishIdx) => (
                    <li
                      key={dishIdx}
                      className="flex items-start gap-2.5 text-xs font-semibold text-[#111111]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5" />
                      <span>{dish}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectMenu(menu)}
                      className="min-h-[44px] px-3 rounded-2xl bg-[#FAF9F6] hover:bg-[#FAF9F6]/80 text-[#111111] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Eye className="w-4 h-4 text-[#68005F]" />
                      <span>{isRtl ? 'تفاصيل المنيو' : 'View Dishes'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestQuote(isRtl ? menu.titleAr : menu.titleEn)}
                      className="min-h-[44px] px-3 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <FileText className="w-4 h-4 text-white" />
                      <span>{isRtl ? 'تعاقد / تسعير' : 'Get Quote'}</span>
                    </button>
                  </div>

                  {menu.id === 'menu_healthy_gym' && onOpenHealthyPrograms && (
                    <button
                      type="button"
                      onClick={onOpenHealthyPrograms}
                      className="w-full min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>
                        {isRtl
                          ? 'استكشف باقات التغذية الصحية الـ 6 التفاعلية'
                          : 'Explore 6 Interactive Healthy Programs'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
