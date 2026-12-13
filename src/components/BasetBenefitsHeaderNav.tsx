import React from 'react';
import {
  Tag,
  Sparkles,
  CreditCard,
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowLeft,
  UserRound,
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
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'baset_family_entertainment',
      labelAr: 'مميزات الأسرة',
      labelEn: 'Family Perks',
      icon: Sparkles,
    },
    {
      id: 'baset_food_benefits',
      labelAr: 'العروض الحالية',
      labelEn: 'Offers',
      icon: Tag,
    },
    {
      id: 'baset_card',
      labelAr: 'كارت المزايا',
      labelEn: 'BASIT Card',
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-2.5">
      {/* Top Status + Back Bar */}
      <div className="rounded-2xl basit-islamic-royal-surface border border-[#F3D29B] p-2.5 shadow-md flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[40px] px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-[#F3D29B]/55 text-[#FFFFFF] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <BackIcon className="w-4 h-4 text-[#F3D29B]" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('baset_card')}
          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all max-w-full ${
            cardLoading
              ? 'bg-white/20 text-white'
              : cardActivated
                ? 'bg-white text-[#D41872] border border-[#E5B869] shadow-xs'
                : 'bg-[#4F0C36]/75 text-white border border-[#F3D29B]/55 hover:bg-[#4F0C36]/95'
          }`}
        >
          {cardActivated ? (
            <ShieldCheck className="w-4 h-4 text-[#D41872] shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-[#F3D29B] shrink-0" />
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
        className={`grid ${onOpenAccount ? 'grid-cols-4' : 'grid-cols-3'} gap-1.5 p-1.5 rounded-2xl basit-royale-card basit-signature-gold-edge shadow-xs`}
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
              className={`min-h-[46px] px-1 py-1.5 rounded-xl text-[10.5px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-w-0 leading-tight text-center ${
                active
                  ? 'basit-islamic-royal-surface border border-[#F3D29B] text-[#FFFFFF] shadow-sm'
                  : 'text-[#74365C] dark:text-[#F3D29B] hover:bg-[#FDF4F9] dark:hover:bg-[#4F0C36]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F3D29B]' : 'text-[#D41872] dark:text-[#E5B869]'}`} />
              <span className="leading-tight truncate max-w-full">{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}

        {onOpenAccount && (
          <button
            type="button"
            onClick={onOpenAccount}
            className="min-h-[46px] px-1 py-1.5 rounded-xl text-[10.5px] font-black flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-w-0 leading-tight text-center text-[#74365C] dark:text-[#F3D29B] hover:bg-[#FDF4F9] dark:hover:bg-[#4F0C36]"
          >
            <UserRound className="w-4 h-4 shrink-0 text-[#D41872] dark:text-[#E5B869]" />
            <span className="leading-tight truncate max-w-full">{isRtl ? 'حسابي' : 'Account'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
