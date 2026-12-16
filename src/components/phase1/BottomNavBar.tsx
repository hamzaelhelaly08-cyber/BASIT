import React from 'react';
import {
  Home,
  LayoutGrid,
  Crown,
  ClipboardList,
  UserRound,
} from 'lucide-react';
import type { ExtendedAppRoute } from './MobileHeader';
import type { LanguageCode } from '../../data/phase1Data';

interface BottomNavBarProps {
  activeRoute: ExtendedAppRoute;
  lang: LanguageCode;
  onNavigate: (route: ExtendedAppRoute) => void;
}

interface NavTabItem {
  id: ExtendedAppRoute;
  labelAr: string;
  labelEn: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  matchRoutes: ExtendedAppRoute[];
}

const NAV_TABS: NavTabItem[] = [
  {
    id: 'home',
    labelAr: 'الرئيسية',
    labelEn: 'Home',
    icon: Home,
    matchRoutes: ['home'],
  },
  {
    id: 'sectors',
    labelAr: 'الخدمات',
    labelEn: 'Services',
    icon: LayoutGrid,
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
    icon: Crown,
    matchRoutes: ['card', 'daily_rewards'],
  },
  {
    id: 'orders',
    labelAr: 'طلباتي',
    labelEn: 'Orders',
    icon: ClipboardList,
    matchRoutes: ['orders'],
  },
  {
    id: 'auth_gate',
    labelAr: 'حسابي',
    labelEn: 'Account',
    icon: UserRound,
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
      className="sticky bottom-0 shrink-0 w-full z-40 bg-[#260422]/96 backdrop-blur-md border-t border-[#F5B335]/40 shadow-[0_-8px_24px_-6px_rgba(0,0,0,0.65)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-5 h-[50px] w-full px-3 items-center gap-1">
        {NAV_TABS.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = tab.matchRoutes.includes(activeRoute);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative h-[44px] min-w-[40px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all cursor-pointer ${
                isActive
                  ? 'text-[#FFD966] bg-[#4A004F]/75 border border-[#F5B335]/45 shadow-[0_0_12px_rgba(245,179,53,0.18)]'
                  : 'text-white/75 hover:text-[#FFD966]'
              }`}
            >
              <IconComponent
                className={`w-[20px] h-[20px] shrink-0 ${
                  isActive ? 'text-[#FFD966]' : 'text-white/75'
                }`}
                strokeWidth={isActive ? 2.3 : 1.85}
              />
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  isActive ? 'font-black text-[#FFD966]' : 'font-bold text-white/80'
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
