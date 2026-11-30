import React, { useState } from 'react';
import {
  ArrowLeft,
  KeyRound,
  PlayCircle,
  ShieldCheck,
  UtensilsCrossed,
  CreditCard,
  PartyPopper,
  GraduationCap,
  Building2,
  Factory,
  Flame,
  Presentation,
  Hospital,
} from 'lucide-react';
import {
  EGYPT_CATERING_SECTORS,
  PHASE1_SECTORS,
  type AppRoute,
  type EgyptCateringSectorItem,
  type SectorCategoryGroup,
} from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import type { AndroidModalType } from '../AndroidCateringModals';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';
import { PWAInstallButton } from '../PWAInstallButton';
import { SectorIcon } from './SectorIcon';
import { SectorMediaImage } from './SectorMediaImage';

interface SectorsHubViewProps {
  lang?: LanguageCode;
  onNavigate: (route: AppRoute) => void;
  onOpenAlAinWorld: () => void;
  onOpenAuthGate: () => void;
  onOpenPaymentMethods: () => void;
  onOpenCateringModal: (modal: AndroidModalType) => void;
  onOpenAbout: () => void;
}

type FilterOption = 'all' | SectorCategoryGroup;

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
  onOpenAuthGate,
  onOpenPaymentMethods,
  onOpenCateringModal,
  onOpenAbout,
}) => {
  const isRtl = lang === 'ar';
  const [filter, setFilter] = useState<FilterOption>('all');

  const visibleSectors =
    filter === 'all'
      ? PHASE1_SECTORS
      : PHASE1_SECTORS.filter((s) => s.categoryGroup === filter);

  const handleEgyptSectorClick = (item: EgyptCateringSectorItem) => {
    if (item.targetRoute) {
      onNavigate(item.targetRoute);
    } else if (item.targetModal) {
      onOpenCateringModal(item.targetModal);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* 1. Complete Egyptian Catering Sectors Grid (All 7 Specialized Sectors including Oil Rigs & Remote Sites) */}
      <section className="space-y-2.5">
        <div>
          <h2 className="text-base font-black text-[#1F1F24] dark:text-[#F9F9FB]">
            {isRtl ? 'قطاعات الإعاشة والتموين في مصر' : 'Egyptian Catering Sectors'}
          </h2>
          <p className="text-xs font-medium text-[#5C5C66] dark:text-[#E2D9F3] mt-0.5">
            {isRtl
              ? 'اختر القطاع المختص لفتح خدماته أو طلب التسعير الفوري.'
              : 'Select any specialized sector to browse menus or request a quote.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {EGYPT_CATERING_SECTORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleEgyptSectorClick(item)}
              className="basit-pearl-card p-3 rounded-2xl text-start flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.98]"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accentBg} flex items-center justify-center shadow-sm shrink-0`}
                >
                  {renderSectorEmblem(item.id)}
                </div>
                <span className="text-[10px] font-black text-[#E91E79] dark:text-[#FFB3CE]">
                  {isRtl ? item.badgeAr : item.badgeEn}
                </span>
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-black text-[#1F1F24] dark:text-white leading-snug line-clamp-2">
                  {isRtl ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-[10.5px] text-[#5C5C66] dark:text-[#E2D9F3] leading-snug line-clamp-2">
                  {isRtl ? item.subtitleAr : item.subtitleEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Preserved Payment Methods Gateway */}
      <button
        type="button"
        onClick={onOpenPaymentMethods}
        className="w-full min-h-[56px] p-3.5 rounded-2xl bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-start flex items-center justify-between gap-3 shadow-md cursor-pointer transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-white">
              {isRtl ? 'طرق الدفع المعتمدة والسداد الفوري' : 'Approved Payment Methods'}
            </div>
            <div className="text-[11px] font-medium text-white/90">
              {isRtl
                ? 'إنستاباي · فودافون كاش · فوري · التحويل البنكي · بطاقات ميزة وفيزا'
                : 'InstaPay · Vodafone Cash · Fawry · Bank Wire · Cards'}
            </div>
          </div>
        </div>
        <ArrowLeft className="w-4 h-4 text-white shrink-0" />
      </button>

      {/* 3. Core Platform Modules Filter & Directory */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-black text-[#1F1F24] dark:text-[#F9F9FB]">
            {isRtl ? 'وحدات ومنصات باسط التشغيلية' : 'BASIT Core Operational Modules'}
          </h2>
        </div>

        <div
          role="group"
          aria-label={isRtl ? 'تصفية القطاعات' : 'Filter Sectors'}
          className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] shadow-xs"
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
              filter === 'all'
                ? 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white shadow-xs'
                : 'text-[#5C5C66] dark:text-[#F9F9FB]/85'
            }`}
          >
            <span>
              {isRtl ? 'الكل' : 'All'} (<span className="tabular-nums">6</span>)
            </span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('consumer')}
            className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
              filter === 'consumer'
                ? 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white shadow-xs'
                : 'text-[#5C5C66] dark:text-[#F9F9FB]/85'
            }`}
          >
            <span>{isRtl ? 'البرامج والمزايا' : 'Benefits'}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('operations')}
            className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
              filter === 'operations'
                ? 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white shadow-xs'
                : 'text-[#5C5C66] dark:text-[#F9F9FB]/85'
            }`}
          >
            <span>{isRtl ? 'المطابخ والتعاقدات' : 'Operations'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {visibleSectors.map((sector) => (
            <button
              key={sector.id}
              type="button"
              onClick={() => onNavigate(sector.id)}
              className="group text-start rounded-2xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] shadow-xs hover:shadow-md overflow-hidden flex flex-col transition-all cursor-pointer active:scale-[0.99]"
            >
              <SectorMediaImage
                src={sector.imageUrl}
                alt={sector.imageAltAr}
                fallbackTitle={sector.titleAr}
                iconName={sector.iconName}
                aspectClass="aspect-[16/9]"
              />
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 w-full">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-latin text-[11px] font-black tracking-wide text-[#E91E79] dark:text-[#FF4D8D]">
                      {sector.codeEn}
                    </span>
                    <SectorIcon
                      name={sector.iconName}
                      className="w-4 h-4 text-[#E91E79] dark:text-[#FF4D8D] shrink-0"
                    />
                  </div>
                  <h3 className="text-sm font-black text-[#1F1F24] dark:text-[#F9F9FB]">
                    {sector.titleAr}
                  </h3>
                  <p className="text-xs text-[#5C5C66] dark:text-[#E2D9F3] leading-relaxed line-clamp-2">
                    {sector.summaryAr}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-[#ECECF2] flex items-center justify-between text-xs font-black text-[#E91E79] dark:text-[#FF4D8D]">
                  <span>{sector.categoryLabelAr}</span>
                  <span className="inline-flex items-center gap-1">
                    <span>{isRtl ? 'فتح القطاع' : 'Open'}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Preserved Ancillary Gateways */}
      <div className="grid grid-cols-1 gap-3 pt-1">
        <button
          type="button"
          onClick={onOpenAlAinWorld}
          className="min-h-[56px] p-3.5 rounded-2xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] text-start flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-[#E91E79] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5 text-[#E91E79]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB]">
                {isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitor World & Dining'}
              </div>
              <div className="text-[11px] font-medium text-[#5C5C66] dark:text-[#E2D9F3]">
                {isRtl ? 'دليل المطاعم، الكوبونات، والمجالس الفاخرة' : 'Restaurants, coupons & VIP Majlis'}
              </div>
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-[#E91E79] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenAuthGate}
          className="min-h-[56px] p-3.5 rounded-2xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-start flex items-center justify-between gap-3 border border-[#E91E79] shadow-md cursor-pointer transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-white flex items-center gap-1.5">
                <span>{isRtl ? 'بوابة الدخول والصلاحيات' : 'Auth & Access Portal'}</span>
                <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
              </div>
              <div className="text-[11px] text-white/90">
                {isRtl ? 'حسابات الشركات والمصانع والمالك (Google ورموز التفعيل)' : 'Corporate, Factory & Owner Login'}
              </div>
            </div>
          </div>
          <ArrowLeft className="w-4 h-4 text-white shrink-0" />
        </button>
      </div>

      {/* 5. About BASIT, Welcome Video Replay & App Installation */}
      <div className="rounded-2xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] p-4 space-y-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl border border-[#FFB3CE]/70 shrink-0 overflow-hidden bg-white">
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT | باسط"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB]">
              {isRtl ? 'عن BASIT | باسط والتثبيت على الهاتف' : 'About BASIT & App Install'}
            </div>
            <div className="text-[11px] font-medium text-[#5C5C66] dark:text-[#E2D9F3]">
              {isRtl ? 'إعادة مشاهدة الفيديو الترحيبي أو تثبيت التطبيق' : 'Replay intro video or install PWA'}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAbout}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-xs font-black text-[#E91E79] dark:text-[#FF4D8D] flex items-center gap-1.5 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#E91E79] dark:text-[#FF4D8D]" />
            <span>{isRtl ? 'عن BASIT والفيديو' : 'About & Video'}</span>
          </button>
          <PWAInstallButton isRtl={isRtl} compact className="min-h-[44px]" />
        </div>
      </div>
    </div>
  );
};
