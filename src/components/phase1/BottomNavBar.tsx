import React, { useState } from 'react';
import {
  Home,
  CreditCard,
  ClipboardList,
  MapPin,
  MoreHorizontal,
  X,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import type { ExtendedAppRoute } from './MobileHeader';
import type { LanguageCode } from '../../data/phase1Data';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';

interface BottomNavBarProps {
  activeRoute: ExtendedAppRoute;
  lang: LanguageCode;
  canAccessSmartStudio?: boolean;
  isOwnerAdmin?: boolean;
  onNavigate: (route: ExtendedAppRoute) => void;
}

interface NavTabItem {
  id: ExtendedAppRoute | 'more';
  labelAr: string;
  labelEn: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
  matchRoutes: ExtendedAppRoute[];
}

const NAV_TABS: NavTabItem[] = [
  {
    id: 'home',
    labelAr: 'الرئيسية',
    labelEn: 'Home',
    Icon: Home,
    matchRoutes: ['home'],
  },
  {
    id: 'card',
    labelAr: 'كارت المزايا',
    labelEn: 'Card',
    Icon: CreditCard,
    matchRoutes: ['card'],
  },
  {
    id: 'orders',
    labelAr: 'التوريد / طلباتي',
    labelEn: 'Orders',
    Icon: ClipboardList,
    matchRoutes: ['orders'],
  },
  {
    id: 'sectors',
    labelAr: 'الوجهات',
    labelEn: 'Destinations',
    Icon: MapPin,
    matchRoutes: [
      'sectors',
      'central_kitchens',
      'menus',
      'baset_meals',
      'healthy',
      'factory',
      'business',
      'al_ain',
      'gnh_export',
      'basit_zero',
    ],
  },
  {
    id: 'more',
    labelAr: 'المزيد',
    labelEn: 'More',
    Icon: MoreHorizontal,
    matchRoutes: ['offers', 'auth_gate', 'daily_rewards', 'entertainment', 'notifications', 'ai_studio', 'owner_finance'],
  },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeRoute,
  lang,
  canAccessSmartStudio = false,
  isOwnerAdmin = false,
  onNavigate,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;
  const [moreOpen, setMoreOpen] = useState(false);
  const activeTabIndex = Math.max(
    0,
    NAV_TABS.findIndex((t) => t.matchRoutes.includes(activeRoute))
  );
  const indicatorTransform = isRtl
    ? `translate3d(${-activeTabIndex * 100}%, 0, 0)`
    : `translate3d(${activeTabIndex * 100}%, 0, 0)`;

  const moreItems: {
    route: ExtendedAppRoute;
    titleAr: string;
    titleEn: string;
    subAr: string;
    subEn: string;
    image: string;
    contain?: boolean;
  }[] = [
    {
      route: 'offers',
      titleAr: 'العروض والمزايا (كل يوم جمعة)',
      titleEn: 'Offers & Friday Deals',
      subAr: 'تمر الوادي + عسل بالمكسرات + زعفران إيراني',
      subEn: 'Refreshed exclusive bundles every Friday',
      image: REAL_ICON_IMAGES.rewardsGift,
      contain: true,
    },
    {
      route: 'auth_gate',
      titleAr: 'حسابي والمنشأة',
      titleEn: 'Account & Organization',
      subAr: 'البيانات الشخصية · الفواتير · الإعدادات',
      subEn: 'Profile, company info & invoices',
      image: REAL_ICON_IMAGES.corporateContract,
      contain: true,
    },
    {
      route: 'entertainment',
      titleAr: 'ترفيه العائلة والرحلات',
      titleEn: 'Family Entertainment',
      subAr: 'الملاعب · العمرة · السينما · السفر',
      subEn: 'Parks, sports, trips & Umrah perks',
      image: REAL_ICON_IMAGES.circus,
    },
    {
      route: 'daily_rewards',
      titleAr: 'عجلة الجوائز اليومية',
      titleEn: 'Daily Rewards Wheel',
      subAr: 'نقاط وهدايا وكاش باك يومي',
      subEn: 'Daily spins & member cashback',
      image: REAL_ICON_IMAGES.coupons,
    },
    {
      route: 'notifications',
      titleAr: 'الإشعارات والتذكيرات الذكية',
      titleEn: 'Smart Alerts & Reminders',
      subAr: 'مواعيد الوجبات وتنبيهات المصانع والجمعة',
      subEn: 'Meals, factory voice & Friday alerts',
      image: REAL_ICON_IMAGES.deliveryVan,
      contain: true,
    },
    ...(canAccessSmartStudio
      ? [
          {
            route: 'ai_studio' as ExtendedAppRoute,
            titleAr: 'الاستوديو الذكي والـ 3D',
            titleEn: 'Smart AI & 3D Studio',
            subAr: 'حصري لحاملي الكارت المفعّل ولوحة المالك',
            subEn: 'Exclusive for cardholders & owner',
            image: REAL_ICON_IMAGES.aiStudio,
            contain: true,
          },
        ]
      : []),
    ...(isOwnerAdmin
      ? [
          {
            route: 'owner_finance' as ExtendedAppRoute,
            titleAr: 'لوحة تحكم المالك',
            titleEn: 'Owner Control Portal',
            subAr: 'الدفاتر · الفواتير · الإدارة',
            subEn: 'Operations & invoices',
            image: REAL_ICON_IMAGES.ownerFinance,
          },
        ]
      : []),
  ];

  return (
    <>
      <nav
        aria-label={isRtl ? 'شريط التنقل السفلي' : 'Bottom Tab Bar'}
        className="sticky bottom-0 shrink-0 w-full z-40 bg-[#FFFFFF] border-t border-[#68005F]/10 shadow-[0_-8px_26px_-14px_rgba(74,0,79,0.16)] pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="relative max-w-[740px] mx-auto grid grid-cols-5 h-[62px] w-full px-1 sm:px-3 items-center gap-0.5">
          {/* Smooth sliding top active indicator bar (RTL & LTR aware) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 sm:inset-x-3 top-0 h-[3px] overflow-hidden"
          >
            <div
              style={{ transform: indicatorTransform }}
              className="basit-nav-indicator w-1/5 h-full flex justify-center"
            >
              <span className="w-9 h-full rounded-b-full bg-gradient-to-r from-[#8C006C] via-[#D000A8] to-[#F5B335] shadow-[0_2px_10px_rgba(208,0,168,0.45)]" />
            </div>
          </div>

          {NAV_TABS.map((tab) => {
            const isActive = tab.matchRoutes.includes(activeRoute);
            const Icon = tab.Icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'more') {
                    setMoreOpen(true);
                  } else {
                    setMoreOpen(false);
                    onNavigate(tab.id);
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                className="relative h-[54px] min-w-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-all duration-150 cursor-pointer active:scale-[0.88]"
              >
                <span
                  key={isActive ? `${tab.id}-active` : `${tab.id}-idle`}
                  className={`flex items-center justify-center transition-colors duration-200 ${
                    isActive ? 'text-[#8C006C] basit-nav-icon-active' : 'text-[#4A004F]/70'
                  }`}
                >
                  <Icon className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.4 : 1.9} />
                </span>
                <span
                  className={`text-[10px] sm:text-[10.5px] leading-none whitespace-nowrap truncate max-w-full transition-colors duration-200 ${
                    isActive ? 'font-black text-[#68005F]' : 'font-bold text-[#333333]'
                  }`}
                >
                  {isRtl ? tab.labelAr : tab.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {moreOpen && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={() => setMoreOpen(false)}
          className="basit-backdrop-in fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="basit-sheet-up w-full max-w-[460px] max-h-[82dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#FFFFFF] shadow-2xl flex flex-col overflow-hidden text-[#111111]"
          >
            <div className="px-5 py-4 border-b border-[#68005F]/10 bg-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 object-contain"
                />
                <h3 className="text-sm font-black text-[#68005F]">
                  {isRtl ? 'المزيد من خدمات ووجهات باسط' : 'More BASIT Destinations'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-full bg-[#FFFFFF] border border-[#68005F]/12 text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-4 space-y-2.5 overflow-y-auto">
              {moreItems.map((item, idx) => (
                <button
                  key={item.route}
                  type="button"
                  style={{ animationDelay: `${idx * 32}ms` }}
                  onClick={() => {
                    setMoreOpen(false);
                    onNavigate(item.route);
                  }}
                  className="basit-stagger-in group w-full min-h-[58px] px-3.5 py-2.5 rounded-2xl bg-white border border-[#8C006C]/15 hover:border-[#D000A8]/50 flex items-center justify-between gap-3 text-start cursor-pointer transition-all duration-150 active:scale-[0.975]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={isRtl ? item.titleAr : item.titleEn}
                      referrerPolicy="no-referrer"
                      className={`w-10 h-10 shrink-0 ${
                        item.contain ? 'object-contain' : 'object-cover rounded-xl'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#68005F] truncate">
                        {isRtl ? item.titleAr : item.titleEn}
                      </div>
                      <div className="text-[10.5px] font-semibold text-[#555555] truncate">
                        {isRtl ? item.subAr : item.subEn}
                      </div>
                    </div>
                  </div>
                  <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
