import React from 'react';
import {
  Factory,
  ChefHat,
  Handshake,
  UtensilsCrossed,
  Sparkles,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Siren,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId, OrganizedCateringMenu } from '../data/phase1Data';
import { EIGHT_CATERING_MENUS } from '../data/phase1Data';
import { BASIT_OFFICIAL_CARD_ASSET } from '../data/basetBenefitsData';
import type { AndroidModalType } from './AndroidCateringModals';

interface Phase1HomeViewProps {
  lang: LanguageCode;
  country?: string;
  customLogoDataUrl?: string | null;
  onUploadLogo?: (dataUrl: string) => void;
  isOwnerAdmin?: boolean;
  isGuestMode?: boolean;
  onNavigateSection: (section: string, kitchenId?: CentralKitchenId) => void;
  onOpenCateringModal?: (modal: AndroidModalType, preselectedKitchenName?: string) => void;
  onSelectMenu?: (menu: OrganizedCateringMenu) => void;
}

export const Phase1HomeView: React.FC<Phase1HomeViewProps> = ({
  lang,
  onNavigateSection,
  onOpenCateringModal,
  onSelectMenu,
}) => {
  const isRtl = lang === 'ar';
  const Arrow = isRtl ? ChevronLeft : ChevronRight;

  const coreDestinations = [
    {
      id: 'quotation',
      titleAr: 'تعاقد العملاء',
      titleEn: 'Client Contracts',
      icon: Handshake,
      action: () => onNavigateSection('quotation'),
    },
    {
      id: 'central_kitchens',
      titleAr: 'المطابخ المركزية',
      titleEn: 'Central Kitchens',
      icon: ChefHat,
      action: () => onNavigateSection('central_kitchens'),
    },
    {
      id: 'factory',
      titleAr: 'إعاشة المصانع',
      titleEn: 'Factory Catering',
      icon: Factory,
      action: () => onNavigateSection('factory'),
    },
    {
      id: 'baset_card',
      titleAr: 'كارت باسط 10%',
      titleEn: 'BASIT Card 10%',
      icon: CreditCard,
      action: () => onNavigateSection('baset_card'),
    },
    {
      id: 'baset_food_benefits',
      titleAr: 'وجبات باسط',
      titleEn: 'Food Offers',
      icon: UtensilsCrossed,
      action: () => onNavigateSection('baset_food_benefits'),
    },
    {
      id: 'baset_family_entertainment',
      titleAr: 'ترفيه العائلة',
      titleEn: 'Family Fun',
      icon: Sparkles,
      action: () => onNavigateSection('baset_family_entertainment'),
    },
  ];

  return (
    <div className="space-y-4 pb-6">
      {/* 1. Ultra-Clean Hero Banner */}
      <section className="rounded-2xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] p-4 text-white shadow-sm flex items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/20 text-white">
            {isRtl ? 'الشركة الوطنية اللوجستية' : 'National Logistics'}
          </span>
          <h1 className="text-base sm:text-lg font-black text-white truncate">
            {isRtl ? 'منصة باسط للإعاشة' : 'BASIT Catering ERP'}
          </h1>
          <p className="text-xs text-white/90 truncate">
            {isRtl ? 'توريد وجبات مركزية للجمهورية' : 'Nationwide Central Catering'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenCateringModal?.('emergency_catering')}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#DC2626] text-white text-xs font-black flex items-center gap-1.5 shrink-0 shadow-sm cursor-pointer hover:bg-rose-700"
        >
          <Siren className="w-4 h-4" />
          <span>{isRtl ? 'طوارئ 24/7' : 'Emergency'}</span>
        </button>
      </section>

      {/* 2. Compact 6-Grid Core Destinations (Zero Clutter, Minimal Text) */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-black text-[#6E6E77] uppercase tracking-wider px-0.5">
          {isRtl ? 'أقسام المنصة الأساسية' : 'Core Destinations'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {coreDestinations.map((dest) => {
            const Icon = dest.icon;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={dest.action}
                className="group min-h-[72px] p-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] hover:border-[#FF4D8D] text-start flex items-center gap-3 shadow-xs transition-all active:scale-[0.98] cursor-pointer"
              >
                <div className="text-[#FF4D8D] flex items-center justify-center shrink-0 p-2 rounded-xl bg-pink-50 dark:bg-pink-950/30 border border-[#FF4D8D]/30 shadow-xs">
                  <Icon className="w-6 h-6" strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB] leading-snug line-clamp-2">
                    {isRtl ? dest.titleAr : dest.titleEn}
                  </div>
                  <div className="text-[10px] text-[#6E6E77] flex items-center gap-1 mt-0.5">
                    <span>{isRtl ? 'فتح القسم' : 'Open'}</span>
                    <Arrow className="w-3 h-3" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Official Card Quick Bar */}
      <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] p-3 shadow-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={BASIT_OFFICIAL_CARD_ASSET}
            alt="كارت باسط"
            className="w-14 h-10 rounded-lg object-contain shrink-0 bg-[#F9F9FB] p-0.5 border border-[#ECECF2]"
          />
          <div className="min-w-0">
            <h2 className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB] truncate">
              {isRtl ? 'كارت باسط العائلي (خصم 10%)' : 'BASIT Family Card (10% Off)'}
            </h2>
            <p className="text-[10.5px] text-[#6E6E77] truncate">
              {isRtl ? 'الطعام، الترفيه، والمصايف والرحلات' : 'Food, Fun & Travel Perks'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('baset_card')}
          className="min-h-[40px] px-3 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-white text-xs font-black shrink-0 cursor-pointer shadow-xs"
        >
          {isRtl ? 'تفعيل' : 'Activate'}
        </button>
      </section>

      {/* 4. Mini Menus Grid (Compact 4:3 cards) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs font-black text-[#6E6E77] uppercase tracking-wider">
            {isRtl ? 'أبرز المنيوهات المعتمدة' : 'Featured Catering Menus'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateSection('central_kitchens')}
            className="min-h-[40px] px-2 text-xs font-black text-[#FF4D8D] cursor-pointer hover:underline"
          >
            {isRtl ? 'عرض الكل' : 'View All'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {EIGHT_CATERING_MENUS.slice(0, 4).map((menu) => (
            <button
              key={menu.id}
              type="button"
              onClick={() => onSelectMenu?.(menu)}
              className="group rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] overflow-hidden text-start shadow-xs hover:border-[#FF4D8D] transition-all cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F9F9FB]">
                <img
                  src={menu.imageUrl}
                  alt={isRtl ? menu.titleAr : menu.titleEn}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-2">
                <div className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB] truncate">
                  {isRtl ? menu.titleAr : menu.titleEn}
                </div>
                <div className="text-[10px] text-[#6E6E77] truncate mt-0.5">
                  {isRtl ? menu.clientTierNoteAr : menu.clientTierNoteEn}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
