import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  EGYPT_CATERING_SECTORS,
  type EgyptCateringSectorItem,
} from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import type { AndroidModalType } from '../AndroidCateringModals';
import type { ExtendedAppRoute } from './MobileHeader';
import { BASIT_ZERO_OFFICIAL_EMBLEM, REAL_ICON_IMAGES } from '../../data/realisticIcons';

import cateringVipImg from '../../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../../assets/images/basit_catering_buffet_1795841338773.jpg';
import chefToqueFactoryImg from '../../assets/images/chef_toque_factory_card_1797267472429.jpg';
import factorySystemImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import businessSectorImg from '../../assets/images/sector_basit_business_1795835809972.jpg';

const GNH_OFFICIAL_BANNER_IMG = '/assets/aistudio/Gemini_Generated_Image_nqu3ubnqu3ubnqu3_49b644c0.jpeg';

interface SectorsHubViewProps {
  lang?: LanguageCode;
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
  onNavigate,
  onOpenAlAinWorld,
  onOpenPaymentMethods,
  onOpenCateringModal,
  onOpenAbout,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const coreServices: {
    id: string;
    route: ExtendedAppRoute;
    titleAr: string;
    titleEn: string;
    subAr: string;
    subEn: string;
    image: string;
    contain?: boolean;
  }[] = [
    {
      id: 'menus',
      route: 'menus',
      titleAr: 'الضيافة والمنيوهات',
      titleEn: 'Hospitality & Menus',
      subAr: 'بوفيهات 5 نجوم',
      subEn: '5-Star Buffets',
      image: cateringVipImg,
    },
    {
      id: 'baset_meals',
      route: 'baset_meals',
      titleAr: 'وجبات باسط والخير',
      titleEn: 'BASIT Meals & Aid',
      subAr: 'إطعام وإغاثة يومية',
      subEn: 'Daily Meals & Relief',
      image: sevenStarBuffetImg,
    },
    {
      id: 'central_kitchens',
      route: 'central_kitchens',
      titleAr: 'المصانع وتوريد الوجبات',
      titleEn: 'Factories & Meal Supply',
      subAr: 'طاقة تشغيل معتمدة',
      subEn: 'HACCP Certified',
      image: chefToqueFactoryImg,
    },
    {
      id: 'healthy',
      route: 'healthy',
      titleAr: 'باسط هيلثي',
      titleEn: 'BASIT Healthy',
      subAr: 'برامج تغذية ووجبات صحية',
      subEn: 'Balanced Meal Plans',
      image: REAL_ICON_IMAGES.basitHealthy,
      contain: true,
    },
    {
      id: 'factory',
      route: 'factory',
      titleAr: 'نظام المصانع',
      titleEn: 'Factory System',
      subAr: 'تشغيل وورديات الإنتاج',
      subEn: 'Shift Operations',
      image: factorySystemImg,
    },
    {
      id: 'business',
      route: 'business',
      titleAr: 'تعاقدات الشركات',
      titleEn: 'Corporate Contracts',
      subAr: 'عروض الأسعار والـ RFQ',
      subEn: 'B2B Quotes & RFQs',
      image: businessSectorImg,
    },
    {
      id: 'gnh_export',
      route: 'gnh_export',
      titleAr: 'حصاد النيل الأخضر',
      titleEn: 'Green Nile Harvest',
      subAr: 'عينك وفريقك داخل مصر',
      subEn: 'Your Eyes & Team in Egypt',
      image: GNH_OFFICIAL_BANNER_IMG,
    },
    {
      id: 'basit_zero',
      route: 'basit_zero',
      titleAr: 'باسط زيرو',
      titleEn: 'BASIT ZERO',
      subAr: 'نمو المطاعم الناشئة · 0% عمولة',
      subEn: 'Startup Growth · 0% Commission',
      image: BASIT_ZERO_OFFICIAL_EMBLEM,
      contain: true,
    },
  ];

  const handleEgyptSectorClick = (item: EgyptCateringSectorItem) => {
    if (item.targetRoute) {
      onNavigate(item.targetRoute);
    } else if (item.targetModal) {
      onOpenCateringModal(item.targetModal);
    }
  };

  return (
    <div className="space-y-4 pb-6 bg-[#FAF9F6] text-[#111111]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Core Services (Clean Realistic Media Without Frames) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-sm font-black text-[#68005F]">
            {isRtl ? 'منظومة خدمات باسط' : 'BASIT Core Services'}
          </h2>
          <span className="text-[11px] font-bold text-[#111111]">
            {isRtl ? '8 خدمات متكاملة' : '8 Services'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          {coreServices.map((svc) => (
            <button
              key={svc.id}
              type="button"
              onClick={() => onNavigate(svc.route)}
              className="h-full rounded-2xl overflow-hidden bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)] flex flex-col"
            >
              <div className="h-[96px] w-full overflow-hidden bg-white flex items-center justify-center">
                <img
                  src={svc.image}
                  alt={isRtl ? svc.titleAr : svc.titleEn}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${
                    svc.contain ? 'object-contain' : 'object-cover object-center'
                  } group-hover:scale-105 transition-transform duration-500`}
                />
              </div>
              <div className="px-2.5 py-2 bg-white border-t border-[#D000A8]/10 space-y-0.5 min-w-0">
                <h3 className="text-[11.5px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? svc.titleAr : svc.titleEn}
                </h3>
                <p className="text-[10px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? svc.subAr : svc.subEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Specialized Catering Sectors (Frameless Realistic Photos) */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-[#68005F] px-0.5">
          {isRtl ? 'القطاعات التخصصية للإعاشة' : 'Specialized Catering Sectors'}
        </h2>
        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          {EGYPT_CATERING_SECTORS.map((item) => {
            const media = getSectorRealisticPhoto(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleEgyptSectorClick(item)}
                className="h-full rounded-2xl bg-white border border-[#D000A8]/20 hover:border-[#D000A8]/50 min-h-[96px] p-2.5 text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] shadow-xs transition-all min-w-0"
              >
                <img
                  src={media.src}
                  alt={isRtl ? item.titleAr : item.titleEn}
                  referrerPolicy="no-referrer"
                  className={`w-12 h-12 shrink-0 ${
                    media.contain ? 'object-contain' : 'object-cover rounded-xl'
                  }`}
                />
                <h3 className="w-full text-[11px] font-black text-[#111111] leading-snug truncate">
                  {isRtl ? item.titleAr : item.titleEn}
                </h3>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onOpenCateringModal('emergency_catering')}
            className="h-full rounded-2xl bg-white border border-[#D000A8]/25 hover:border-[#D000A8]/60 min-h-[96px] p-2.5 text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] shadow-xs transition-all min-w-0"
          >
            <img
              src={REAL_ICON_IMAGES.emergency}
              alt={isRtl ? 'طوارئ وإغاثة 24/7' : 'Emergency 24/7'}
              referrerPolicy="no-referrer"
              className="w-12 h-12 object-contain shrink-0"
            />
            <h3 className="w-full text-[11px] font-black text-[#111111] leading-snug truncate">
              {isRtl ? 'طوارئ وإغاثة 24/7' : 'Emergency 24/7'}
            </h3>
          </button>
        </div>
      </section>

      {/* 3. Additional Portals (Frameless Realistic Photos) */}
      <section className="space-y-2">
        <h2 className="text-sm font-black text-[#68005F] px-0.5">
          {isRtl ? 'بوابات وخدمات مساندة' : 'Additional Portals'}
        </h2>
        <div className="grid grid-cols-1 gap-2">
          {[
            {
              key: 'ai_studio',
              label: isRtl ? 'استوديو باسط الذكي والـ 3D' : 'BASIT Smart AI & 3D Studio',
              image: REAL_ICON_IMAGES.aiStudio,
              contain: true,
              onClick: () => onNavigate('ai_studio'),
            },
            {
              key: 'daily_rewards',
              label: isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel',
              image: REAL_ICON_IMAGES.rewardsGift,
              contain: true,
              onClick: () => onNavigate('daily_rewards'),
            },
            {
              key: 'card',
              label: isRtl ? 'كارت باسط والمزايا' : 'BASIT Card & Benefits',
              image: REAL_ICON_IMAGES.basitCard,
              contain: true,
              onClick: () => onNavigate('card'),
            },
            {
              key: 'payments',
              label: isRtl ? 'طرق الدفع المعتمدة' : 'Payment Methods',
              image: REAL_ICON_IMAGES.cashback,
              contain: false,
              onClick: onOpenPaymentMethods,
            },
            {
              key: 'al_ain',
              label: isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitor World',
              image: REAL_ICON_IMAGES.alAin,
              contain: false,
              onClick: onOpenAlAinWorld,
            },
            {
              key: 'about',
              label: isRtl ? 'عن مجموعة باسط' : 'About BASIT Group',
              image: REAL_ICON_IMAGES.basitLogo,
              contain: true,
              onClick: onOpenAbout,
            },
            {
              key: 'owner',
              label: isRtl ? 'بوابة المالك والتحكم' : 'Owner Control Portal',
              image: REAL_ICON_IMAGES.ownerFinance,
              contain: false,
              onClick: () => onNavigate('owner_finance'),
            },
          ].map((row) => (
            <button
              key={row.key}
              type="button"
              onClick={row.onClick}
              className="rounded-2xl bg-white border border-[#D000A8]/20 hover:border-[#D000A8]/55 min-h-[50px] px-3 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={row.image}
                  alt={row.label}
                  referrerPolicy="no-referrer"
                  className={`w-10 h-10 shrink-0 ${
                    row.contain ? 'object-contain' : 'object-cover rounded-xl'
                  }`}
                />
                <span className="text-xs font-black text-[#111111] leading-snug">
                  {row.label}
                </span>
              </div>
              <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
