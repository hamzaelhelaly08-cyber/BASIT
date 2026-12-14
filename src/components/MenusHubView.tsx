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
    <div className="space-y-3.5 pb-3">
      {/* Compact Primary Action */}
      <button
        type="button"
        onClick={() => onRequestQuote()}
        className="w-full min-h-[46px] px-4 rounded-2xl basit-islamic-royal-surface text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
      >
        <FileText className="w-4 h-4 text-[#FFD966]" />
        <span>{isRtl ? 'اطلب تسعير منيو' : 'Request Menu Quote'}</span>
      </button>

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
                  ? 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-xs'
                  : 'bg-[#4A004F] text-white/90 border border-[#F5B335]/50 hover:border-[#FFD966]'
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
            className="basit-royale-card rounded-[18px] border border-[#F5B335]/55 overflow-hidden shadow-xs flex flex-col"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#38003C]">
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
                  <div className="text-[10px] font-bold text-[#FFD966]">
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
                    className="flex items-start gap-2 text-xs font-semibold text-white/95"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#74D824] shrink-0 mt-0.5" />
                    <span>{dish}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectMenu(menu)}
                  className="min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/65 hover:border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[#FFD966]" />
                  <span>{isRtl ? 'تفاصيل المنيو' : 'View Dishes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestQuote(isRtl ? menu.titleAr : menu.titleEn)}
                  className="min-h-[44px] px-3 rounded-xl bg-[linear-gradient(135deg,#65C41C,#52B714)] border border-[#FFD966]/45 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FileText className="w-4 h-4 text-white" />
                  <span>{isRtl ? 'تعاقد / تسعير' : 'Get Quote'}</span>
                </button>
              </div>

              {menu.id === 'menu_healthy_gym' && onOpenHealthyPrograms && (
                <button
                  type="button"
                  onClick={onOpenHealthyPrograms}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#4A004F)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>
                    {isRtl
                      ? 'استكشف باقات التغذية الصحية الـ 6 التفاعلية'
                      : 'Explore 6 Interactive Healthy Programs'}
                  </span>
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
