import React from 'react';
import {
  Home,
  Factory,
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
    id: 'factory',
    labelAr: 'المصانع',
    labelEn: 'Factories',
    icon: Factory,
    matchRoutes: ['factory'],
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
    labelAr: 'تصفح القطاعات',
    labelEn: 'Sectors',
    icon: LayoutGrid,
    matchRoutes: [
      'sectors',
      'central_kitchens',
      'menus',
      'baset_meals',
      'healthy',
      'owner_finance',
      'al_ain',
      'auth_gate',
      'gnh_export',
      'basit_zero',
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
      className="fixed bottom-0 inset-x-0 mx-auto max-w-[430px] z-40 bg-[rgba(255,255,255,0.98)] dark:bg-[rgba(31,31,36,0.98)] backdrop-blur-md border-t border-[#ECECF2] dark:border-[#3B243A] pb-safe shadow-[0_-10px_28px_-8px_rgba(233,30,121,0.2)]"
    >
      <div className="grid grid-cols-5 h-[62px] w-full px-1">
        {NAV_TABS.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = tab.matchRoutes.includes(activeRoute);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-0.5 transition-all cursor-pointer ${
                isActive
                  ? 'text-[#E91E79]'
                  : 'text-[#4B4B54] dark:text-[#E2D9F3] hover:text-[#E91E79]'
              }`}
            >
              {isActive ? (
                <div className="-mt-1.5 px-2.5 py-1.5 rounded-2xl bg-[linear-gradient(180deg,#FF4D8D_0%,#E91E79_100%)] text-white shadow-[0_6px_14px_-4px_rgba(233,30,121,0.5)] border border-[#FFB3CE] flex flex-col items-center justify-center gap-0.5 min-w-[56px]">
                  <IconComponent className="w-[18px] h-[18px] text-white shrink-0" strokeWidth={2.3} />
                  <span className="text-[9.5px] font-black leading-tight text-white text-center">
                    {isRtl ? tab.labelAr : tab.labelEn}
                  </span>
                </div>
              ) : (
                <>
                  <IconComponent
                    className="w-[19px] h-[19px] shrink-0 text-[#4B4B54] dark:text-[#E2D9F3]"
                    strokeWidth={1.9}
                  />
                  <span className="text-[9.5px] font-bold leading-tight text-center">
                    {isRtl ? tab.labelAr : tab.labelEn}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
