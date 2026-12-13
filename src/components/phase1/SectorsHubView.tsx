import React from 'react';
import {
  ArrowLeft,
  CreditCard,
  UtensilsCrossed,
  PartyPopper,
  GraduationCap,
  Building2,
  Factory,
  Flame,
  Presentation,
  Hospital,
  HeartPulse,
  Landmark,
} from 'lucide-react';
import {
  EGYPT_CATERING_SECTORS,
  type AppRoute,
  type EgyptCateringSectorItem,
} from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import type { AndroidModalType } from '../AndroidCateringModals';

interface SectorsHubViewProps {
  lang?: LanguageCode;
  onNavigate: (route: AppRoute | 'basit_zero') => void;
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
}) => {
  const isRtl = lang === 'ar';

  const handleEgyptSectorClick = (item: EgyptCateringSectorItem) => {
    if (item.targetRoute) {
      onNavigate(item.targetRoute);
    } else if (item.targetModal) {
      onOpenCateringModal(item.targetModal);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* 1. Specialized Catering Sectors Grid — Icon + Short Title Only */}
      <section className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          {EGYPT_CATERING_SECTORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleEgyptSectorClick(item)}
              className="basit-pearl-card min-h-[96px] p-3 rounded-2xl text-center flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.accentBg} flex items-center justify-center shadow-sm shrink-0`}
              >
                {renderSectorEmblem(item.id)}
              </div>
              <h3 className="text-xs font-black text-[#1F1F24] dark:text-white leading-snug line-clamp-2">
                {isRtl ? item.titleAr : item.titleEn}
              </h3>
            </button>
          ))}

          {/* Healthy Sector Tile (Unique destination not on Home) */}
          <button
            type="button"
            onClick={() => onNavigate('healthy')}
            className="basit-pearl-card min-h-[96px] p-3 rounded-2xl text-center flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#65C41C] to-[#52B714] flex items-center justify-center shadow-sm shrink-0">
              <HeartPulse className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>
            <h3 className="text-xs font-black text-[#1F1F24] dark:text-white leading-snug line-clamp-2">
              {isRtl ? 'باسط هيلثي' : 'BASIT Healthy'}
            </h3>
          </button>
        </div>
      </section>

      {/* 2. Unique Utility Gateways (Zero Duplicates from Home/BottomNav) */}
      <div className="grid grid-cols-1 gap-2.5">
        <button
          type="button"
          onClick={onOpenPaymentMethods}
          className="w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-start flex items-center justify-between gap-3 shadow-sm cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="text-xs font-black text-white truncate">
              {isRtl ? 'طرق الدفع المعتمدة' : 'Payment Methods'}
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-white shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenAlAinWorld}
          className="min-h-[54px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#33092A] border border-[#E5B869]/60 text-start flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 text-[#D41872] dark:text-[#F3D29B] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5 text-[#D41872] dark:text-[#F3D29B]" />
            </div>
            <div className="text-xs font-black text-[#2D0720] dark:text-[#FDF6F8] truncate">
              {isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitor World'}
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-[#D41872] dark:text-[#E5B869] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('owner_finance')}
          className="min-h-[54px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#33092A] border border-[#E5B869]/60 text-start flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#4F0C36] border border-[#E5B869]/70 text-[#F3D29B] flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5 text-[#F3D29B]" />
            </div>
            <div className="text-xs font-black text-[#2D0720] dark:text-[#FDF6F8] truncate">
              {isRtl ? 'بوابة المالك والتحكم' : 'Owner Control Portal'}
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-[#D41872] dark:text-[#E5B869] shrink-0" />
        </button>
      </div>
    </div>
  );
};
