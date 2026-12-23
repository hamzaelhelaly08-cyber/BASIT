import React from 'react';
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react';
import {
  EGYPT_CATERING_SECTORS,
  type EgyptCateringSectorItem,
} from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import type { AndroidModalType } from '../AndroidCateringModals';
import type { ExtendedAppRoute } from './MobileHeader';
import { BASIT_ZERO_OFFICIAL_EMBLEM, REAL_ICON_IMAGES } from '../../data/realisticIcons';
import {
  BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
  BASIT_OFFICIAL_CARD_ASSET,
  BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET,
} from '../../data/basetBenefitsData';

import cateringVipImg from '../../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../../assets/images/basit_catering_buffet_1795841338773.jpg';
import chefToqueFactoryImg from '../../assets/images/chef_toque_factory_card_1797267472429.jpg';
import factorySystemImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import businessSectorImg from '../../assets/images/sector_basit_business_1795835809972.jpg';
import { GnhExportAppIcon } from '../GnhExportAppIcon';

const GNH_OFFICIAL_BANNER_IMG = '/assets/aistudio/Gemini_Generated_Image_nqu3ubnqu3ubnqu3_49b644c0.jpeg';

interface SectorsHubViewProps {
  lang?: LanguageCode;
  canAccessSmartStudio?: boolean;
  onNavigate: (route: ExtendedAppRoute) => void;
  onOpenAlAinWorld: () => void;
  onOpenAuthGate: () => void;
  onOpenPaymentMethods: () => void;
  onOpenCateringModal: (modal: AndroidModalType) => void;
  onOpenAbout: () => void;
}

function getSectorRealisticPhoto(id: EgyptCateringSectorItem['id']): {
  src: string;
  contain?: boolean;
} {
  switch (id) {
    case 'parties_events':
      return { src: REAL_ICON_IMAGES.events };
    case 'schools':
      return { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true };
    case 'companies':
      return { src: REAL_ICON_IMAGES.corporateContract, contain: true };
    case 'factories':
      return { src: REAL_ICON_IMAGES.factory };
    case 'oil_rigs_remote':
      return { src: REAL_ICON_IMAGES.grills };
    case 'conferences_buffets':
      return { src: REAL_ICON_IMAGES.proCateringBuffet, contain: true };
    case 'hospitals':
      return { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true };
  }
}

export const SectorsHubView: React.FC<SectorsHubViewProps> = ({
  lang = 'ar',
  canAccessSmartStudio = false,
  onNavigate,
  onOpenAlAinWorld,
  onOpenPaymentMethods,
  onOpenCateringModal,
  onOpenAbout,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const handleEgyptSectorClick = (item: EgyptCateringSectorItem) => {
    if (item.targetModal) {
      onOpenCateringModal(item.targetModal);
      return;
    }
    if (item.targetRoute) {
      onNavigate(item.targetRoute);
    }
  };

  return (
    <div className="space-y-10 pb-12 bg-[#FFFFFF] text-[#111111]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. DESTINATIONS: MANUAL FINGER-SWIPEABLE PROMOTIONAL CARDS (UMRAH, FRIDAY OFFERS, OFFICIAL CARD, FAMILY FUN) */}
      <section className="space-y-3.5">
        <div className="space-y-0.5 px-1">
          <h2 className="text-base sm:text-lg font-black text-[#68005F]">
            {isRtl ? 'وجهات العروض والمزايا والترفيه' : 'Offers, Card & Entertainment Destinations'}
          </h2>
          <p className="text-[11px] font-bold text-[#111111]/70">
            {isRtl ? 'اسحب بإصبعك يميناً ويساراً للتنقل بين كروت العروض والوجهات' : 'Swipe manually to browse offer & destination cards'}
          </p>
        </div>

        <div
          className="basit-swipe-track scrollbar-none -mx-4 sm:mx-0 px-4 sm:px-0 scroll-px-4 sm:scroll-px-0 flex gap-3.5 pb-2"
        >
          {/* Year-Round Umrah Official Campaign Poster */}
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="basit-swipe-card relative w-[86%] sm:w-[62%] lg:w-[46%] shrink-0 snap-center aspect-[2/1] min-h-[178px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-transform duration-200 shadow-[0_18px_38px_-14px_rgba(74,0,79,0.3)] border-2 border-[#C88C16]/60 bg-gradient-to-b from-[#FFFFFF] via-white to-[#FFFFFF]"
          >
            <img
              src={BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET}
              alt={isRtl ? 'عمرة طوال العام مع تطبيق باسط' : 'Year-Round Umrah with BASIT'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain object-center select-none pointer-events-none"
            />
          </button>

          {/* Weekly Friday Offers Hub */}
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="basit-swipe-card relative w-[82%] sm:w-[58%] lg:w-[42%] shrink-0 snap-center aspect-[2/1] min-h-[178px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-transform duration-200 shadow-[0_18px_38px_-14px_rgba(74,0,79,0.28)] bg-[#38003C]"
          >
            <img
              src={BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET}
              alt={isRtl ? 'منطقة العروض كل يوم جمعة' : 'Weekly Friday Offers Zone'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 select-none pointer-events-none"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3 text-white">
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-black text-[#FFD966] flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'تصفح كل يوم جمعة' : 'Refreshed Every Friday'}</span>
                </div>
                <h3 className="text-base font-black text-white leading-tight">
                  {isRtl ? 'منطقة العروض الحصرية' : 'Exclusive Offers Zone'}
                </h3>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-[#FFD966] flex items-center justify-center shrink-0">
                <NavArrow className="w-4 h-4" />
              </span>
            </div>
          </button>

          {/* Single Primary BASIT Card Destination */}
          <button
            type="button"
            onClick={() => onNavigate('card')}
            className="basit-swipe-card basit-bento-card w-[80%] sm:w-[54%] lg:w-[38%] shrink-0 snap-center overflow-hidden flex flex-col text-start cursor-pointer group"
          >
            <div className="aspect-[16/9] w-full bg-[#FFFFFF] overflow-hidden flex-1">
              <img
                src={BASIT_OFFICIAL_CARD_ASSET}
                alt={isRtl ? 'كارت باسط الرسمي للمزايا' : 'Official BASIT Benefits Card'}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain object-center group-hover:scale-[1.02] transition-transform duration-500 select-none pointer-events-none"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-black text-[#68005F] truncate">
                  {isRtl ? 'كارت باسط الرسمي للمزايا' : 'Official BASIT Card'}
                </h3>
                <p className="text-[10.5px] font-bold text-[#111111]/75 truncate">
                  {isRtl ? 'الوجه والظهر · تفعيل ومتابعة' : 'Front & Back · Activation & Status'}
                </p>
              </div>
              <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
            </div>
          </button>

          {/* Entertainment World */}
          <button
            type="button"
            onClick={() => onNavigate('entertainment')}
            className="basit-swipe-card basit-bento-card w-[56%] sm:w-[36%] lg:w-[24%] shrink-0 snap-center p-4 min-h-[164px] flex flex-col justify-between gap-3 text-start cursor-pointer group"
          >
            <img
              src={REAL_ICON_IMAGES.circus}
              alt={isRtl ? 'ترفيه العائلة والرحلات' : 'Family Entertainment'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-cover rounded-2xl basit-joy-icon select-none pointer-events-none"
            />
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-[#68005F] truncate">
                {isRtl ? 'عالم ترفيه العائلة والرحلات' : 'Family Entertainment & Travel'}
              </h3>
              <p className="text-[10.5px] font-bold text-[#111111]/75 truncate">
                {isRtl ? 'سينما · ملاهي · رحلات سياحية' : 'Cinema · Parks · Trips'}
              </p>
            </div>
          </button>

          {/* Daily Rewards Wheel */}
          <button
            type="button"
            onClick={() => onNavigate('daily_rewards')}
            className="basit-swipe-card basit-bento-card w-[56%] sm:w-[36%] lg:w-[24%] shrink-0 snap-center p-4 min-h-[164px] flex flex-col justify-between gap-3 text-start cursor-pointer group"
          >
            <img
              src={REAL_ICON_IMAGES.rewardsGift}
              alt={isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-contain basit-joy-icon basit-joy-float select-none pointer-events-none"
            />
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-[#68005F] truncate">
                {isRtl ? 'عجلة الجوائز اليومية' : 'Daily Rewards Wheel'}
              </h3>
              <p className="text-[10.5px] font-bold text-[#111111]/75 truncate">
                {isRtl ? 'نقاط وكاش باك' : 'Spins & Cashback'}
              </p>
            </div>
          </button>

          {/* Al Ain Visitor World */}
          <button
            type="button"
            onClick={onOpenAlAinWorld}
            className="basit-swipe-card basit-bento-card w-[56%] sm:w-[36%] lg:w-[24%] shrink-0 snap-center p-4 min-h-[164px] flex flex-col justify-between gap-3 text-start cursor-pointer group"
          >
            <img
              src={REAL_ICON_IMAGES.alAin}
              alt={isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitor World'}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-cover rounded-2xl basit-joy-icon select-none pointer-events-none"
            />
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-[#68005F] truncate">
                {isRtl ? 'عالم الزوار والعين' : 'Al Ain World'}
              </h3>
              <p className="text-[10.5px] font-bold text-[#111111]/75 truncate">
                {isRtl ? 'مطاعم وترفيه الزوار' : 'Dining & Lounges'}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 2. DESTINATIONS: FOOD, HOSPITALITY & NUTRITION */}
      <section className="space-y-4">
        <div className="space-y-0.5 px-1">
          <h2 className="text-base sm:text-lg font-black text-[#68005F]">
            {isRtl ? 'وجهات الطعام والضيافة والصحة' : 'Food, Hospitality & Healthy Destinations'}
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('menus')}
            className="relative col-span-2 min-h-[200px] rounded-[28px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_18px_38px_-14px_rgba(74,0,79,0.28)]"
          >
            <img
              src={cateringVipImg}
              alt={isRtl ? 'الضيافة والمنيوهات' : 'Hospitality & Menus'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3 text-white">
              <div className="space-y-0.5 min-w-0">
                <span className="text-[11px] font-black text-[#FFD966]">
                  {isRtl ? 'بوفيهات 5 نجوم' : '5-Star Buffets'}
                </span>
                <h3 className="text-base sm:text-xl font-black text-white leading-tight">
                  {isRtl ? 'الضيافة والمنيوهات' : 'Hospitality & Menus'}
                </h3>
              </div>
              <NavArrow className="w-4.5 h-4.5 text-[#FFD966] shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('baset_meals')}
            className="relative col-span-1 min-h-[164px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_16px_34px_-14px_rgba(74,0,79,0.26)]"
          >
            <img
              src={sevenStarBuffetImg}
              alt={isRtl ? 'وجبات باسط والخير' : 'BASIT Meals & Aid'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
              <h3 className="text-xs sm:text-sm font-black leading-snug text-white">
                {isRtl ? 'وجبات باسط والخير' : 'BASIT Meals & Aid'}
              </h3>
              <p className="text-[10px] font-semibold text-white/85 truncate">
                {isRtl ? 'إطعام وإغاثة يومية' : 'Daily Meals & Relief'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('healthy')}
            className="basit-bento-card col-span-1 p-4 min-h-[164px] flex flex-col justify-between gap-2 text-start cursor-pointer group"
          >
            <img
              src={REAL_ICON_IMAGES.basitHealthy}
              alt={isRtl ? 'باسط هيلثي' : 'BASIT Healthy'}
              referrerPolicy="no-referrer"
              className="w-15 h-15 object-contain basit-joy-icon"
            />
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-[#68005F] truncate">
                {isRtl ? 'باسط هيلثي' : 'BASIT Healthy'}
              </h3>
              <p className="text-[10.5px] font-bold text-[#111111]/75 truncate">
                {isRtl ? 'برامج تغذية ووجبات صحية' : 'Balanced Meal Plans'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('basit_zero')}
            className="basit-bento-card col-span-2 lg:col-span-4 p-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={BASIT_ZERO_OFFICIAL_EMBLEM}
                alt="BASIT ZERO"
                referrerPolicy="no-referrer"
                className="w-14 h-14 object-contain shrink-0 basit-joy-icon"
              />
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-sm font-black text-[#68005F] truncate">
                  {isRtl ? 'باسط زيرو — BASIT ZERO' : 'BASIT ZERO'}
                </h3>
                <p className="text-[11px] font-bold text-[#111111]/75 truncate">
                  {isRtl ? 'نمو المطاعم الناشئة بدون عمولة 0%' : 'Startup restaurant growth at 0% commission'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4.5 h-4.5 text-[#D000A8] shrink-0" />
          </button>
        </div>
      </section>

      {/* 3. DESTINATIONS: CENTRAL KITCHENS, FACTORIES, B2B & EXPORT */}
      <section className="space-y-4">
        <div className="space-y-0.5 px-1">
          <h2 className="text-base sm:text-lg font-black text-[#68005F]">
            {isRtl ? 'وجهات المصانع والشركات والتصدير' : 'Kitchens, Factories, B2B & Export'}
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('central_kitchens')}
            className="relative col-span-1 min-h-[154px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_14px_30px_-14px_rgba(74,0,79,0.24)]"
          >
            <img
              src={chefToqueFactoryImg}
              alt={isRtl ? 'المطابخ المركزية' : 'Central Kitchens'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
              <h3 className="text-xs sm:text-sm font-black leading-snug text-white">
                {isRtl ? 'المطابخ المركزية' : 'Central Kitchens'}
              </h3>
              <p className="text-[10px] font-semibold text-white/85 truncate">
                {isRtl ? 'معتمد HACCP' : 'HACCP Certified'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('factory')}
            className="relative col-span-1 min-h-[154px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_14px_30px_-14px_rgba(74,0,79,0.24)]"
          >
            <img
              src={factorySystemImg}
              alt={isRtl ? 'نظام المصانع' : 'Factory System'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
              <h3 className="text-xs sm:text-sm font-black leading-snug text-white">
                {isRtl ? 'نظام المصانع' : 'Factory System'}
              </h3>
              <p className="text-[10px] font-semibold text-white/85 truncate">
                {isRtl ? 'تشغيل وورديات الإنتاج' : 'Shift Operations'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('business')}
            className="relative col-span-1 min-h-[154px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_14px_30px_-14px_rgba(74,0,79,0.24)]"
          >
            <img
              src={businessSectorImg}
              alt={isRtl ? 'تعاقدات الشركات' : 'Corporate Contracts'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
              <h3 className="text-xs sm:text-sm font-black text-white">
                {isRtl ? 'تعاقدات الشركات' : 'Corporate Contracts'}
              </h3>
              <p className="text-[10px] font-semibold text-white/85 truncate">
                {isRtl ? 'عروض الأسعار والـ RFQ' : 'B2B Quotes & RFQs'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('gnh_export')}
            className="relative col-span-1 min-h-[154px] rounded-[26px] overflow-hidden text-start cursor-pointer group active:scale-[0.985] transition-all shadow-[0_14px_30px_-14px_rgba(74,0,79,0.24)]"
          >
            <img
              src={GNH_OFFICIAL_BANNER_IMG}
              alt={isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute top-2.5 end-2.5 drop-shadow-[0_6px_12px_rgba(3,40,28,0.55)]">
              <GnhExportAppIcon size={48} showCaption={false} />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
              <h3 className="text-xs sm:text-sm font-black text-white truncate">
                {isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
              </h3>
              <p className="text-[10px] font-semibold text-white/85 truncate">
                {isRtl ? 'عينك وفريقك داخل مصر' : 'Direct Agri-Export'}
              </p>
            </div>
          </button>
        </div>

        {/* Specialized Catering Sectors Horizontal Carousel */}
        <div className="basit-swipe-track scrollbar-none -mx-4 sm:mx-0 px-4 sm:px-0 scroll-px-4 sm:scroll-px-0 flex gap-4 pb-2 pt-2">
          {EGYPT_CATERING_SECTORS.map((item) => {
            const media = getSectorRealisticPhoto(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleEgyptSectorClick(item)}
                className="basit-swipe-card basit-bento-card w-[156px] sm:w-[178px] min-h-[160px] shrink-0 snap-start p-4 text-start flex flex-col justify-between gap-3 cursor-pointer group"
              >
                <img
                  src={media.src}
                  alt={isRtl ? item.titleAr : item.titleEn}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={`w-14 h-14 shrink-0 basit-joy-icon select-none pointer-events-none ${
                    media.contain ? 'object-contain' : 'object-cover rounded-2xl'
                  }`}
                />
                <div className="space-y-1 min-w-0">
                  <h3 className="text-xs font-black text-[#68005F] leading-snug line-clamp-2">
                    {isRtl ? item.titleAr : item.titleEn}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-[#D000A8]">
                    <span>{isRtl ? 'استكشف' : 'Open'}</span>
                    <NavArrow className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onOpenCateringModal('emergency_catering')}
          className="w-full rounded-[26px] bg-gradient-to-l from-[#68005F] to-[#D000A8] p-4 sm:p-5 text-white shadow-[0_14px_30px_-12px_rgba(208,0,168,0.38)] flex items-center justify-between gap-4 text-start cursor-pointer active:scale-[0.985] transition-transform"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={REAL_ICON_IMAGES.emergency}
              alt={isRtl ? 'طوارئ وإغاثة 24/7' : 'Emergency 24/7'}
              referrerPolicy="no-referrer"
              className="w-12 h-12 object-contain shrink-0 basit-joy-icon"
            />
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10.5px] font-black text-[#FFD966]">
                {isRtl ? 'استجابة فورية في كافة المحافظات' : 'Instant Nationwide Dispatch'}
              </div>
              <h3 className="text-sm font-black text-white truncate">
                {isRtl ? 'طوارئ وإغاثة 24/7' : 'Emergency Catering 24/7'}
              </h3>
            </div>
          </div>
          <NavArrow className="w-4.5 h-4.5 text-[#FFD966] shrink-0" />
        </button>
      </section>

      {/* 4. DESTINATIONS: TRACKING, ALERTS, STUDIO & OWNER PORTAL */}
      <section className="space-y-4">
        <h2 className="text-base sm:text-lg font-black text-[#68005F] px-1">
          {isRtl ? 'المتابعة والحساب والإدارة' : 'Tracking, Account & Management'}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {[
            ...(canAccessSmartStudio
              ? [
                  {
                    key: 'ai_studio',
                    label: isRtl ? 'استوديو باسط الذكي والـ 3D' : 'BASIT Smart AI & 3D Studio',
                    sub: isRtl ? 'محادثة · صوت حي · 3D' : 'AI Chat · Voice · 3D',
                    image: REAL_ICON_IMAGES.aiStudio,
                    contain: true,
                    featuredPlum: true,
                    onClick: () => onNavigate('ai_studio'),
                  },
                ]
              : []),
            {
              key: 'notifications',
              label: isRtl ? 'الإشعارات والتذكيرات الذكية' : 'Smart Alerts & Reminders',
              sub: isRtl ? 'مواعيد الوجبات وتنبيهات الجمعة' : 'Meals & Friday alerts',
              image: REAL_ICON_IMAGES.deliveryVan,
              contain: true,
              onClick: () => onNavigate('notifications'),
            },
            {
              key: 'orders',
              label: isRtl ? 'متابعة طلباتي' : 'My Orders',
              sub: isRtl ? 'السلة وطلبات العروض والمزايا' : 'Cart, quotes & bookings',
              image: REAL_ICON_IMAGES.basitMeals,
              contain: true,
              onClick: () => onNavigate('orders'),
            },
            {
              key: 'payments',
              label: isRtl ? 'طرق الدفع المعتمدة' : 'Payment Methods',
              sub: isRtl ? 'خيارات دفع متنوعة وآمنة' : 'Verified payment hubs',
              image: REAL_ICON_IMAGES.cashback,
              contain: false,
              onClick: onOpenPaymentMethods,
            },
            {
              key: 'about',
              label: isRtl ? 'عن مجموعة باسط' : 'About BASIT Group',
              sub: isRtl ? 'الهوية والرؤية والجودة' : 'Identity & quality',
              image: REAL_ICON_IMAGES.basitLogo,
              contain: true,
              onClick: onOpenAbout,
            },
            {
              key: 'owner',
              label: isRtl ? 'بوابة المالك والتحكم' : 'Owner Control Portal',
              sub: isRtl ? 'العمليات والدفاتر والفواتير' : 'Operations & invoices',
              image: REAL_ICON_IMAGES.ownerFinance,
              contain: false,
              onClick: () => onNavigate('owner_finance'),
            },
          ].map((tile) => (
            <button
              key={tile.key}
              type="button"
              onClick={tile.onClick}
              className={`${
                tile.featuredPlum
                  ? 'col-span-2 lg:col-span-1 rounded-[26px] bg-gradient-to-br from-[#38003C] via-[#68005F] to-[#9B0087] text-white shadow-[0_16px_34px_-14px_rgba(74,0,79,0.42)]'
                  : 'basit-bento-card col-span-1'
              } p-4 sm:p-5 min-h-[144px] text-start flex flex-col justify-between gap-3 cursor-pointer group active:scale-[0.985] transition-all`}
            >
              <div className="flex items-start justify-between gap-2">
                <img
                  src={tile.image}
                  alt={tile.label}
                  referrerPolicy="no-referrer"
                  className={`w-12 h-12 shrink-0 basit-joy-icon ${
                    tile.contain ? 'object-contain' : 'object-cover rounded-xl'
                  }`}
                />
                <NavArrow
                  className={`w-4 h-4 shrink-0 ${
                    tile.featuredPlum ? 'text-[#FFD966]' : 'text-[#D000A8]'
                  }`}
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h3
                  className={`text-xs sm:text-[13px] font-black leading-snug line-clamp-2 ${
                    tile.featuredPlum ? 'text-[#FFD966]' : 'text-[#68005F]'
                  }`}
                >
                  {tile.label}
                </h3>
                <p
                  className={`text-[10.5px] font-bold leading-snug truncate ${
                    tile.featuredPlum ? 'text-white/85' : 'text-[#111111]/75'
                  }`}
                >
                  {tile.sub}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
