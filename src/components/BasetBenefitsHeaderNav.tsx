import React from 'react';
import {
  UtensilsCrossed,
  Sparkles,
  CreditCard,
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import type { BasetCardRecord } from '../services/basetBenefitsService';

export type BasetProgramTab =
  | 'baset_food_benefits'
  | 'baset_family_entertainment'
  | 'baset_card';

interface BasetBenefitsHeaderNavProps {
  lang: LanguageCode;
  activeTab: BasetProgramTab;
  cardActivated: boolean;
  cardLoading?: boolean;
  card?: BasetCardRecord | null;
  onNavigateTab: (tab: BasetProgramTab) => void;
  onBackHome: () => void;
}

export const BasetBenefitsHeaderNav: React.FC<BasetBenefitsHeaderNavProps> = ({
  lang,
  activeTab,
  cardActivated,
  cardLoading = false,
  card,
  onNavigateTab,
  onBackHome,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const tabs: {
    id: BasetProgramTab;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'baset_card',
      labelAr: 'كارت باسط',
      labelEn: 'BASIT Card',
      icon: CreditCard,
    },
    {
      id: 'baset_food_benefits',
      labelAr: 'العروض والهدايا 10%',
      labelEn: 'Offers & Gifts 10%',
      icon: UtensilsCrossed,
    },
    {
      id: 'baset_family_entertainment',
      labelAr: 'الحفلات والرحلات',
      labelEn: 'Parties & Trips',
      icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-3">
      {/* Top Status + Back Bar */}
      <div className="rounded-2xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] border border-[#FF4D8D] p-2.5 shadow-md flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[44px] px-3.5 rounded-xl bg-white/20 hover:bg-white/30 border border-white/20 text-[#FFFFFF] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <BackIcon className="w-4 h-4 text-white" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('baset_card')}
          className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all max-w-full ${
            cardLoading
              ? 'bg-white/20 text-white'
              : cardActivated
                ? 'bg-white text-[#E63975] shadow-xs'
                : 'bg-black/20 text-white border border-white/30 hover:bg-black/30'
          }`}
        >
          {cardActivated ? (
            <ShieldCheck className="w-4 h-4 text-[#E63975] shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-white shrink-0" />
          )}
          <span className="leading-tight text-start">
            {cardLoading
              ? isRtl
                ? 'جاري التحقق من الكارت...'
                : 'Checking Card...'
              : cardActivated
                ? isRtl
                  ? `مفعّل (10%) · ${card?.cardNumber.slice(-4) || 'VIP'}`
                  : `Active (10%) · ${card?.cardNumber.slice(-4) || 'VIP'}`
                : isRtl
                  ? 'غير مفعّل — فعّل خصم 10%'
                  : 'Inactive — Activate 10%'}
          </span>
        </button>
      </div>

      {/* 3-Destination Switcher Tabs on Clean Surface */}
      <div
        role="tablist"
        aria-label={isRtl ? 'وجهات برنامج مزايا كارت باسط العائلي' : 'BASET Family Benefits Destinations'}
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] shadow-xs"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onNavigateTab(tab.id)}
              className={`min-h-[48px] px-1.5 py-2 rounded-xl text-[11px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-w-0 leading-tight text-center ${
                active
                  ? 'bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#FFFFFF] shadow-sm'
                  : 'text-[#6E6E77] dark:text-[#F9F9FB] hover:bg-[#F9F9FB] dark:hover:bg-[#2A1B28]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#FF4D8D]'}`} />
              <span className="leading-tight break-words">{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
