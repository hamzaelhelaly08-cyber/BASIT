import React from 'react';
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import type { BasetCardRecord } from '../services/basetBenefitsService';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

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
  onOpenAccount?: () => void;
}

export const BasetBenefitsHeaderNav: React.FC<BasetBenefitsHeaderNavProps> = ({
  lang,
  activeTab,
  cardActivated,
  cardLoading = false,
  card,
  onNavigateTab,
  onBackHome,
  onOpenAccount,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const tabs: {
    id: BasetProgramTab;
    labelAr: string;
    labelEn: string;
    photo: string;
  }[] = [
    {
      id: 'baset_family_entertainment',
      labelAr: 'مميزات الأسرة',
      labelEn: 'Family Perks',
      photo: REAL_ICON_IMAGES.rewardsGift,
    },
    {
      id: 'baset_food_benefits',
      labelAr: 'العروض الحالية',
      labelEn: 'Offers',
      photo: REAL_ICON_IMAGES.coupons,
    },
    {
      id: 'baset_card',
      labelAr: 'كارت المزايا',
      labelEn: 'BASIT Card',
      photo: REAL_ICON_IMAGES.basitCard,
    },
  ];

  return (
    <div className="space-y-2.5">
      {/* Top Status + Back Bar */}
      <div className="rounded-2xl bg-white border border-[#D000A8]/20 p-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors hover:border-[#D000A8]"
        >
          <BackIcon className="w-4 h-4 text-[#68005F]" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('baset_card')}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all max-w-full ${
            cardLoading
              ? 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/25'
              : cardActivated
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-400 shadow-xs'
                : 'bg-[#FAF9F6] text-[#68005F] border border-[#D000A8]/35 hover:border-[#D000A8]'
          }`}
        >
          {cardActivated ? (
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-[#68005F] shrink-0" />
          )}
          <span className="leading-tight text-start">
            {cardLoading
              ? isRtl
                ? 'جاري التحقق...'
                : 'Checking...'
              : cardActivated
                ? isRtl
                  ? `مفعّل · ${card?.cardNumber.slice(-4) || 'VIP'}`
                  : `Active · ${card?.cardNumber.slice(-4) || 'VIP'}`
                : isRtl
                  ? 'فعّل الكارت'
                  : 'Activate Card'}
          </span>
        </button>
      </div>

      {/* 4-Destination Switcher Bar */}
      <div
        role="tablist"
        aria-label={isRtl ? 'وجهات برنامج مزايا كارت باسط' : 'BASIT Benefits Destinations'}
        className={`grid ${onOpenAccount ? 'grid-cols-4' : 'grid-cols-3'} gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs`}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => onNavigateTab(tab.id)}
              className={`min-h-[44px] px-1 py-1.5 rounded-xl text-[10.5px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-w-0 leading-tight text-center ${
                active
                  ? 'bg-[#FAF9F6] text-[#68005F]'
                  : 'text-[#111111] hover:bg-[#FAF9F6]'
              }`}
            >
              <img
                src={tab.photo}
                alt={isRtl ? tab.labelAr : tab.labelEn}
                className={`w-7 h-7 object-contain shrink-0 transition-transform ${active ? 'scale-110' : ''}`}
              />
              <span className="leading-tight max-w-full">{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}

        {onOpenAccount && (
          <button
            type="button"
            onClick={onOpenAccount}
            className="min-h-[44px] px-1 py-1.5 rounded-xl text-[10.5px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-w-0 leading-tight text-center text-[#111111] hover:bg-[#FAF9F6]"
          >
            <img
              src={REAL_ICON_IMAGES.basitLogo}
              alt={isRtl ? 'حسابي' : 'Account'}
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="leading-tight max-w-full">{isRtl ? 'حسابي' : 'Account'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
