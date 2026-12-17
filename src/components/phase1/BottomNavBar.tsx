import React from 'react';
import type { ExtendedAppRoute } from './MobileHeader';
import type { LanguageCode } from '../../data/phase1Data';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';

interface BottomNavBarProps {
  activeRoute: ExtendedAppRoute;
  lang: LanguageCode;
  onNavigate: (route: ExtendedAppRoute) => void;
}

interface NavTabItem {
  id: ExtendedAppRoute;
  labelAr: string;
  labelEn: string;
  image: string;
  contain?: boolean;
  matchRoutes: ExtendedAppRoute[];
}

const NAV_TABS: NavTabItem[] = [
  {
    id: 'home',
    labelAr: 'الرئيسية',
    labelEn: 'Home',
    image: REAL_ICON_IMAGES.basitLogo,
    contain: true,
    matchRoutes: ['home'],
  },
  {
    id: 'sectors',
    labelAr: 'الخدمات',
    labelEn: 'Services',
    image: REAL_ICON_IMAGES.proCateringBuffet,
    contain: true,
    matchRoutes: [
      'sectors',
      'central_kitchens',
      'menus',
      'baset_meals',
      'healthy',
      'factory',
      'business',
      'owner_finance',
      'al_ain',
      'gnh_export',
      'basit_zero',
      'ai_studio',
    ],
  },
  {
    id: 'card',
    labelAr: 'المزايا',
    labelEn: 'Benefits',
    image: REAL_ICON_IMAGES.basitCard,
    contain: true,
    matchRoutes: ['card', 'daily_rewards'],
  },
  {
    id: 'orders',
    labelAr: 'طلباتي',
    labelEn: 'Orders',
    image: REAL_ICON_IMAGES.basitMeals,
    contain: true,
    matchRoutes: ['orders'],
  },
  {
    id: 'auth_gate',
    labelAr: 'حسابي',
    labelEn: 'Account',
    image: REAL_ICON_IMAGES.corporateContract,
    contain: true,
    matchRoutes: ['auth_gate'],
  },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeRoute,
  lang,
  onNavigate,
}) => {
  const isRtl = lang === 'ar';

  return (
    <nav
      aria-label={isRtl ? 'شريط التنقل السفلي' : 'Bottom Tab Bar'}
      className="sticky bottom-0 shrink-0 w-full z-40 bg-white/96 backdrop-blur-md border-t border-[#D000A8]/20 shadow-[0_-6px_20px_-8px_rgba(74,0,79,0.12)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-5 h-[56px] w-full px-2 items-center gap-1">
        {NAV_TABS.map((tab) => {
          const isActive = tab.matchRoutes.includes(activeRoute);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative h-[48px] min-w-[40px] flex flex-col items-center justify-center gap-0.5 px-1 transition-all cursor-pointer"
            >
              <img
                src={tab.image}
                alt={isRtl ? tab.labelAr : tab.labelEn}
                referrerPolicy="no-referrer"
                className={`w-6 h-6 shrink-0 transition-transform ${
                  tab.contain ? 'object-contain' : 'object-cover rounded-md'
                } ${isActive ? 'scale-115' : 'opacity-85'}`}
              />
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  isActive ? 'font-black text-[#68005F]' : 'font-bold text-[#111111]'
                }`}
              >
                {isRtl ? tab.labelAr : tab.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
