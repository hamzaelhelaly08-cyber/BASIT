import React from 'react';
import {
  Bell,
  Heart,
  Globe2,
  Search,
  ShoppingCart,
  Download,
  Lightbulb,
  X,
  Menu,
} from 'lucide-react';
import { LanguageCode, CountryCode, SUPPORTED_COUNTRIES } from '../data/phase1Data';
import { OfficialCountryFlag } from './OfficialCountryFlags';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

interface IconsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  country: CountryCode;
  onOpenFavorites: () => void;
  onOpenCart: () => void;
  onOpenDrawer: () => void;
}

export const IconsGuideModal: React.FC<IconsGuideModalProps> = ({
  isOpen,
  onClose,
  lang,
  country,
  onOpenFavorites,
  onOpenCart,
  onOpenDrawer,
}) => {
  if (!isOpen) return null;
  const isRtl = lang === 'ar';

  const topIcons = [
    {
      id: 'notif',
      photo: REAL_ICON_IMAGES.rewardsGift,
      titleAr: 'الإشعارات',
      titleEn: 'Notifications',
      descAr: 'يظهر لك التنبيهات والعروض الجديدة',
      descEn: 'Live alerts, RFQs and new offers',
      badge: '1',
    },
    {
      id: 'fav',
      photo: REAL_ICON_IMAGES.charity,
      titleAr: 'المفضلة',
      titleEn: 'Favorites',
      descAr: 'لحفظ ما يعجبك من منتجات وخدمات',
      descEn: 'Save favorite restaurants & deals',
    },
    {
      id: 'lang',
      photo: REAL_ICON_IMAGES.gnh,
      titleAr: 'تغيير اللغة',
      titleEn: 'Language',
      descAr: 'اختر اللغة المناسبة من الأيقونات',
      descEn: 'Switch Arabic / English instantly',
    },
    {
      id: 'search',
      photo: REAL_ICON_IMAGES.proCateringBuffet,
      titleAr: 'البحث',
      titleEn: 'Search',
      descAr: 'ابحث عن المطاعم، الخدمات، أو أي شيء آخر',
      descEn: 'Search restaurants, catering & parks',
    },
    {
      id: 'cart',
      photo: REAL_ICON_IMAGES.basitMeals,
      titleAr: 'السلة',
      titleEn: 'Cart',
      descAr: 'لعرض المنتجات المختارة',
      descEn: 'Review items & checkout',
      badge: '2',
    },
    {
      id: 'install',
      photo: REAL_ICON_IMAGES.basitZero,
      titleAr: 'تثبيت التطبيق',
      titleEn: 'Install App',
      descAr: 'قم بتثبيت التطبيق على جهازك',
      descEn: 'Add BASIT directly to home screen',
    },
  ];

  const steps = [
    {
      num: '1',
      textAr: 'اضغط على العلم لفتح قائمة الدول.',
      textEn: 'Tap the country flag to open the countries list.',
    },
    {
      num: '2',
      textAr: 'اختر الدولة التي تريدها.',
      textEn: 'Select your country (Egypt, Qatar, Oman, UK).',
    },
    {
      num: '3',
      textAr: 'ستتغير اللغة والمحتوى تلقائياً.',
      textEn: 'Currency, routing & content adapt automatically.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FAF9F6] border border-[#D000A8]/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-[#D000A8]/20 flex items-center justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black mb-1">
              {isRtl ? 'دليل الاستخدام السريع' : 'Quick Walkthrough'}
            </span>
            <h2 className="text-base sm:text-xl font-black text-[#68005F]">
              {isRtl ? 'استخدام الأيقونات العلوية' : 'Using the Top Navigation Icons'}
            </h2>
            <p className="text-[11px] font-bold text-[#111111]">
              {isRtl
                ? 'لتتنقل بسهولة بين الإعدادات والخيارات المختلفة'
                : 'Navigate effortlessly between preferences and channels'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 hover:border-[#68005F] text-[#111111] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            aria-label={isRtl ? 'إغلاق الدليل' : 'Close guide'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Top Icons Explainers */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {topIcons.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs flex flex-col items-center text-center gap-2"
                >
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <img
                      src={item.photo}
                      alt={isRtl ? item.titleAr : item.titleEn}
                      className="w-12 h-12 object-contain"
                    />
                    {item.badge && (
                      <span className="absolute -top-1 -end-1 w-5 h-5 rounded-full basit-glass-btn-primary text-white text-[10px] font-black flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-black text-[#68005F]">
                    {isRtl ? item.titleAr : item.titleEn}
                  </div>
                  <p className="text-[11px] font-medium text-[#111111] leading-snug">
                    {isRtl ? item.descAr : item.descEn}
                  </p>
                </div>
            ))}
          </div>

          {/* Country Flags Row */}
          <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div>
              <div className="text-xs font-black text-[#68005F]">
                {isRtl ? 'اختيار الدولة المتاحة' : 'Supported Countries'}
              </div>
              <p className="text-[11px] font-medium text-[#111111]">
                {isRtl
                  ? 'اضغط على العلم في الشريط العلوي لعرض الدول المتاحة'
                  : 'Tap the flag in the header bar to pick a region'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {SUPPORTED_COUNTRIES.slice(0, 4).map((c) => (
                <div
                  key={c.code}
                  className={`p-1.5 rounded-full border-2 ${
                    c.code === country
                      ? 'border-[#68005F] bg-[#FAF9F6]'
                      : 'border-[#D000A8]/20 bg-white'
                  }`}
                >
                  <OfficialCountryFlag country={c.code} className="w-7 h-5" />
                </div>
              ))}
            </div>
          </div>

          {/* 3-Step Walkthrough matching Poster 2 Bottom */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#D000A8]/20 space-y-3 shadow-xs">
            <h3 className="text-sm font-black text-[#68005F]">
              {isRtl ? 'طريقة استخدام الأيقونات' : 'How to Use Icons & Markets'}
            </h3>
            <div className="space-y-2.5">
              {steps.map((s) => (
                <div key={s.num} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                    {s.num}
                  </span>
                  <span className="text-xs font-bold text-[#111111]">
                    {isRtl ? s.textAr : s.textEn}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/20 flex items-center gap-2 text-xs font-bold text-[#111111]">
              <Lightbulb className="w-4 h-4 text-[#68005F] shrink-0" />
              <span>
                {isRtl
                  ? 'يعمل التطبيق بعدة دول ولغات لراحتك.'
                  : 'BASIT works across multiple countries and languages seamlessly.'}
              </span>
            </div>
          </div>

          {/* Quick Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFavorites();
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-xs font-black text-[#111111] flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Heart className="w-4 h-4 text-[#68005F]" />
                <span>{isRtl ? 'فتح المفضلة' : 'Open Favorites'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-xs font-black text-[#111111] flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ShoppingCart className="w-4 h-4 text-[#68005F]" />
                <span>{isRtl ? 'عرض السلة' : 'View Cart'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDrawer();
              }}
              className="min-h-[44px] px-5 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Menu className="w-4 h-4" />
              <span>{isRtl ? 'اضغط على ☰ لفتح القائمة' : 'Open Side Menu ☰'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
