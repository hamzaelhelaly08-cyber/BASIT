import React from 'react';
import {
  Home,
  ChefHat,
  Handshake,
  CreditCard,
  LayoutGrid,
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
    id: 'central_kitchens',
    labelAr: 'المطابخ',
    labelEn: 'Kitchens',
    icon: ChefHat,
    matchRoutes: ['central_kitchens'],
  },
  {
    id: 'business',
    labelAr: 'التعاقدات',
    labelEn: 'Contracts',
    icon: Handshake,
    matchRoutes: ['business'],
  },
  {
    id: 'card',
    labelAr: 'البطاقة',
    labelEn: 'Card',
    icon: CreditCard,
    matchRoutes: ['card'],
  },
  {
    id: 'sectors',
    labelAr: 'القطاعات',
    labelEn: 'Sectors',
    icon: LayoutGrid,
    matchRoutes: [
      'sectors',
      'healthy',
      'factory',
      'owner_finance',
      'al_ain',
      'auth_gate',
      'owner_dashboard',
      'gnh_export',
    ],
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
      className="fixed bottom-0 inset-x-0 mx-auto max-w-[430px] z-40 bg-[rgba(255,255,255,0.98)] dark:bg-[rgba(31,31,36,0.98)] backdrop-blur-md border-t border-[#ECECF2] pb-safe shadow-[0_-8px_24px_-8px_rgba(255,77,141,0.12)]"
    >
      <div className="grid grid-cols-5 h-16 w-full">
        {NAV_TABS.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = tab.matchRoutes.includes(activeRoute);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-all cursor-pointer ${
                isActive
                  ? 'text-[#FF4D8D]'
                  : 'text-[#6E6E77] hover:text-[#FF4D8D]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-[3px] rounded-b-full bg-[linear-gradient(90deg,#FF4D8D,#FF9E7D)] shadow-[0_2px_10px_rgba(255,77,141,0.6)]"
                />
              )}
              <span
                className={`w-9 h-7 rounded-xl flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-[linear-gradient(135deg,#FF4D8D,#E63975)] shadow-[0_4px_12px_-3px_rgba(255,77,141,0.45)] border border-[#FFB3CE]'
                    : ''
                }`}
              >
                <IconComponent
                  className={`w-[19px] h-[19px] shrink-0 ${
                    isActive
                      ? 'text-[#FFFFFF]'
                      : 'text-[#6E6E77]'
                  }`}
                  strokeWidth={isActive ? 2.3 : 1.9}
                />
              </span>
              <span
                className={`text-[10.5px] leading-none ${
                  isActive ? 'font-black' : 'font-bold'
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
