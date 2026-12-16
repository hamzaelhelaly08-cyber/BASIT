import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  UtensilsCrossed,
  PartyPopper,
  GraduationCap,
  Building2,
  Factory,
  Flame,
  Presentation,
  Hospital,
  Landmark,
  Info,
  Siren,
  Crown,
  Sparkles,
  Gift,
} from 'lucide-react';
import {
  EGYPT_CATERING_SECTORS,
  type EgyptCateringSectorItem,
} from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import type { AndroidModalType } from '../AndroidCateringModals';
import type { ExtendedAppRoute } from './MobileHeader';

import cateringVipImg from '../../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../../assets/images/basit_catering_buffet_1795841338773.jpg';
import chefToqueFactoryImg from '../../assets/images/chef_toque_factory_card_1797267472429.jpg';
import factorySystemImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import businessSectorImg from '../../assets/images/sector_basit_business_1795835809972.jpg';

const BASIT_HEALTHY_EMBLEM_IMG = '/assets/aistudio/basit_healthy_icon.png';
const BASIT_ZERO_EMBLEM_IMG = '/assets/aistudio/basit_zero_icon.png';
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

function renderSectorEmblem(id: EgyptCateringSectorItem['id']) {
  switch (id) {
    case 'parties_events':
      return <PartyPopper className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'schools':
      return <GraduationCap className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'companies':
      return <Building2 className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'factories':
      return <Factory className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'oil_rigs_remote':
      return <Flame className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'conferences_buffets':
      return <Presentation className="w-5 h-5 text-white" strokeWidth={2.2} />;
    case 'hospitals':
      return <Hospital className="w-5 h-5 text-white" strokeWidth={2.2} />;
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
      image: BASIT_HEALTHY_EMBLEM_IMG,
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
      titleAr: '🌍 حصاد النيل الأخضر',
      titleEn: '🌍 Green Nile Harvest',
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
      image: BASIT_ZERO_EMBLEM_IMG,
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
    <div className="space-y-5 pb-6" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* 1. Core Visual Services Directory (Unified 18px Image Fill Cards) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-black text-white">
            {isRtl ? 'منظومة خدمات باسط' : 'BASIT Core Services'}
          </h2>
          <span className="text-[11px] font-bold text-[#FFD966]">
            {isRtl ? '8 خدمات متكاملة' : '8 Services'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {coreServices.map((svc) => {
            const isGnh = svc.id === 'gnh_export';
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => onNavigate(svc.route)}
                data-no-islamic
                className={`relative h-[114px] rounded-[18px] overflow-hidden border ${
                  isGnh
                    ? 'border-[#D4AF37]/80 hover:border-[#F5D061] bg-[#042112]'
                    : 'border-[#F5B335]/50 hover:border-[#FFD966] bg-[#350930]'
                } text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_10px_24px_-8px_rgba(0,0,0,0.65)]`}
              >
                <img
                  src={svc.image}
                  alt={isRtl ? svc.titleAr : svc.titleEn}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${
                    svc.id === 'healthy'
                      ? 'object-[center_26%] scale-[1.05]'
                      : svc.id === 'basit_zero'
                        ? 'object-[center_42%] scale-[1.05]'
                        : 'object-center'
                  } group-hover:scale-105 transition-transform duration-500`}
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 ${
                    isGnh
                      ? 'bg-[linear-gradient(180deg,transparent_15%,rgba(3,26,15,0.94)_100%)]'
                      : 'bg-[linear-gradient(180deg,transparent_15%,rgba(22,2,19,0.94)_100%)]'
                  }`}
                />
                <div className="absolute inset-x-3 bottom-2.5 space-y-0.5">
                  <h3 className="text-xs font-black text-white leading-snug drop-shadow-sm">
                    {isRtl ? svc.titleAr : svc.titleEn}
                  </h3>
                  <p className={`text-[10px] font-semibold leading-snug ${isGnh ? 'text-[#86EFAC]' : 'text-[#FFD966]/90'}`}>
                    {isRtl ? svc.subAr : svc.subEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Specialized Catering Sectors Grid */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-white px-0.5">
          {isRtl ? 'القطاعات التخصصية للإعاشة' : 'Specialized Catering Sectors'}
        </h2>
        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          {EGYPT_CATERING_SECTORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleEgyptSectorClick(item)}
              className="rounded-2xl bg-[#38003C] border border-[#F5B335]/45 hover:border-[#FFD966] min-h-[94px] p-3 text-center flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shadow-sm transition-all"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accentBg} border border-[#FFD966]/55 flex items-center justify-center shadow-sm shrink-0`}
              >
                {renderSectorEmblem(item.id)}
              </div>
              <h3 className="text-xs font-black text-white leading-snug line-clamp-2">
                {isRtl ? item.titleAr : item.titleEn}
              </h3>
            </button>
          ))}

          <button
            type="button"
            onClick={() => onOpenCateringModal('emergency_catering')}
            className="rounded-2xl bg-rose-950/75 border border-rose-400/55 hover:border-rose-300 min-h-[94px] p-3 text-center flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shadow-sm transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E11D48] to-[#881337] border border-[#FFD966]/55 flex items-center justify-center shadow-sm shrink-0">
              <Siren className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>
            <h3 className="text-xs font-black text-rose-100 leading-snug line-clamp-2">
              {isRtl ? 'طوارئ وإغاثة 24/7' : 'Emergency 24/7'}
            </h3>
          </button>
        </div>
      </section>

      {/* 3. Platform Utilities & Portals */}
      <section className="space-y-2">
        <h2 className="text-sm font-black text-white px-0.5">
          {isRtl ? 'بوابات وخدمات مساندة' : 'Additional Portals'}
        </h2>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onNavigate('ai_studio')}
            className="rounded-2xl bg-[linear-gradient(135deg,#4A004F,#38003C)] border border-[#FFD966]/70 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shrink-0">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-[#FFD966] leading-snug">
                {isRtl ? 'استوديو باسط الذكي والـ 3D' : 'BASIT Smart AI & 3D Studio'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('daily_rewards')}
            className="rounded-2xl bg-[linear-gradient(135deg,#D000A8,#4A004F)] border border-[#FFD966]/75 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027] flex items-center justify-center shrink-0">
                <Gift className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('card')}
            className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#250027] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shrink-0">
                <Crown className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'كارت باسط والمزايا' : 'BASIT Card & Benefits'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenPaymentMethods}
            className="w-full min-h-[52px] px-3.5 py-2 rounded-2xl basit-glass-btn-primary border border-[#FFD966]/70 text-white text-start flex items-center justify-between gap-3 shadow-sm cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#38003C]/65 border border-[#FFD966]/55 text-[#FFD966] flex items-center justify-center shrink-0">
                <CreditCard className="w-4.5 h-4.5 text-[#FFD966]" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'طرق الدفع المعتمدة' : 'Payment Methods'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenAlAinWorld}
            className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#250027] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shrink-0">
                <UtensilsCrossed className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitor World'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#250027] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shrink-0">
                <Info className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'عن مجموعة باسط' : 'About BASIT Group'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('owner_finance')}
            className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 min-h-[52px] px-3.5 py-2 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#250027] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shrink-0">
                <Landmark className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-black text-white leading-snug">
                {isRtl ? 'بوابة المالك والتحكم' : 'Owner Control Portal'}
              </span>
            </div>
            <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
};
