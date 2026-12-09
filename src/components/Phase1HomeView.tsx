import React from 'react';
import {
  Handshake,
  ChefHat,
  UtensilsCrossed,
  CreditCard,
  HeartHandshake,
  Siren,
  KeyRound,
  ShieldCheck,
  LayoutGrid,
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import { BASIT_OFFICIAL_CARD_ASSET } from '../data/basetBenefitsData';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import { PWAInstallButton } from './PWAInstallButton';
import type { AndroidModalType } from './AndroidCateringModals';
import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';

const GNH_LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png';

interface Phase1HomeViewProps {
  lang: LanguageCode;
  isOwnerAdmin?: boolean;
  isAuthenticated?: boolean;
  userDisplayName?: string;
  onNavigateSection: (section: string, kitchenId?: CentralKitchenId) => void;
  onOpenAuthGate: () => void;
  onOpenOwnerPortal: () => void;
  onOpenCateringModal?: (modal: AndroidModalType, preselectedKitchenName?: string) => void;
}

export const Phase1HomeView: React.FC<Phase1HomeViewProps> = ({
  lang,
  isOwnerAdmin = false,
  isAuthenticated = false,
  userDisplayName,
  onNavigateSection,
  onOpenAuthGate,
  onOpenOwnerPortal,
  onOpenCateringModal,
}) => {
  const isRtl = lang === 'ar';

  const sixHomeTiles = [
    {
      id: 'quotation',
      titleAr: 'تعاقد العملاء',
      titleEn: 'Client Contracts',
      icon: Handshake,
      badgeBg: 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)]',
      action: () => onNavigateSection('quotation'),
    },
    {
      id: 'central_kitchens',
      titleAr: 'المطابخ المركزية',
      titleEn: 'Central Kitchens',
      icon: ChefHat,
      badgeBg: 'bg-[linear-gradient(135deg,#FF65A3,#C81363)]',
      action: () => onNavigateSection('central_kitchens'),
    },
    {
      id: 'menus',
      titleAr: 'المنيوهات',
      titleEn: 'Menus',
      icon: UtensilsCrossed,
      badgeBg: 'bg-[linear-gradient(135deg,#65C41C,#52B714)]',
      action: () => onNavigateSection('menus'),
    },
    {
      id: 'baset_card',
      titleAr: 'كارت باسط',
      titleEn: 'BASIT Card',
      icon: CreditCard,
      badgeBg: 'bg-[linear-gradient(135deg,#E91E79,#9D174D)]',
      action: () => onNavigateSection('baset_card'),
    },
    {
      id: 'baset_meals',
      titleAr: 'وجبات باسط',
      titleEn: 'BASIT Meals',
      icon: HeartHandshake,
      badgeBg: 'bg-[linear-gradient(135deg,#F97316,#DC2626)]',
      action: () => onNavigateSection('baset_meals'),
    },
    {
      id: 'gnh_export',
      titleAr: 'حصاد النيل الأخضر',
      titleEn: 'Green Nile Harvest',
      isGnhImage: true,
      soonLabelAr: 'قريباً',
      soonLabelEn: 'Soon',
      action: () => onNavigateSection('gnh_export'),
    },
  ];

  return (
    <div className="w-full pb-2 bg-[linear-gradient(180deg,#FFF3F8_0%,#FFFFFF_55%,#FFE6F0_100%)] dark:bg-[linear-gradient(180deg,#251120_0%,#1A1320_100%)]">
      {/* 1. Seamless Top Hero: Sign In Pill + Centered Glossy 'b' Logo + Symmetric Curved Arch */}
      <section className="relative pt-1 pb-6 px-3.5 bg-[linear-gradient(180deg,#E91E79_0%,#FF2A85_100%)] overflow-hidden">
        <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
          <button
            type="button"
            id="basit-home-auth-btn"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            className="min-h-[34px] px-3 py-1 rounded-full bg-white text-[#1F1F24] text-[11px] font-bold flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-transform max-w-[75%]"
          >
            {isOwnerAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#52B714] shrink-0" />
            ) : (
              <KeyRound className="w-3.5 h-3.5 text-[#E91E79] shrink-0" />
            )}
            <span className="truncate">
              {isOwnerAdmin
                ? isRtl
                  ? 'لوحة المالك والرموز'
                  : 'Owner & Codes'
                : isAuthenticated
                  ? userDisplayName || (isRtl ? 'حسابي' : 'Account')
                  : isRtl
                    ? 'دخول / رمز التفعيل'
                    : 'Sign In / Code'}
            </span>
          </button>

          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/30 text-white text-[10px] font-semibold">
            {isRtl ? 'مصر · 24/7' : 'Egypt · 24/7'}
          </span>
        </div>

        {/* Centered Official 'b' + Green Leaf Badge */}
        <div className="relative z-10 flex justify-center">
          <div className="w-[68px] h-[68px] rounded-[18px] overflow-hidden border-2 border-white shadow-[0_12px_24px_-6px_rgba(31,31,36,0.4),0_0_18px_rgba(255,255,255,0.4)] bg-white">
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT | باسط — الشعار الرسمي"
              loading="eager"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Symmetric Curved Green + Soft-Pink Bottom Arch */}
        <svg
          aria-hidden="true"
          viewBox="0 0 430 28"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-5 block"
        >
          <path d="M0,2 Q215,28 430,2 L430,28 L0,28 Z" fill="#65C41C" />
          <path d="M0,9 Q215,32 430,9 L430,28 L0,28 Z" fill="#FFF3F8" />
        </svg>
      </section>

      {/* Main Content Area — Geometrically Balanced Above the Fold */}
      <div className="px-3 pt-1.5 space-y-2">
        {/* 2. Translucent 7-Star Open Buffet Showcase Banner Above the Tiles */}
        <section
          onClick={() => onNavigateSection('menus')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigateSection('menus');
          }}
          className="relative h-[82px] rounded-[18px] overflow-hidden border-2 border-white shadow-[0_8px_20px_-6px_rgba(233,30,121,0.28)] cursor-pointer group"
        >
          <img
            src={sevenStarBuffetImg}
            alt={isRtl ? 'بوفيه مفتوح ومؤتمرات 7 نجوم — باسط' : '7-Star Open Buffet & Conferences'}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Translucent Brand Pink Glow Overlay letting the 7-star buffet shine through */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              isRtl
                ? 'bg-[linear-gradient(270deg,rgba(233,30,121,0.82)_0%,rgba(233,30,121,0.48)_52%,rgba(233,30,121,0.18)_100%)]'
                : 'bg-[linear-gradient(90deg,rgba(233,30,121,0.82)_0%,rgba(233,30,121,0.48)_52%,rgba(233,30,121,0.18)_100%)]'
            }`}
          />
          <div className="absolute inset-0 px-3 py-2 flex items-center justify-between gap-2 text-white">
            <div className="space-y-0.5 max-w-[68%]">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[9.5px] font-semibold">
                <Sparkles className="w-3 h-3 text-white" />
                <span>{isRtl ? 'بوفيه مفتوح 7 نجوم' : '7-Star Open Buffet'}</span>
              </div>
              <div className="text-sm font-bold leading-tight text-white drop-shadow-xs">
                {isRtl ? 'متعة باسط للإعاشة والمؤتمرات' : 'BASIT Luxury Catering & Events'}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full basit-green-pill text-[10px] font-bold shrink-0">
              {isRtl ? 'أبسط .. أذكى' : 'Explore'}
            </span>
          </div>
        </section>

        {/* 3. Section Pill + Emergency Meals 24/7 Button + 6 Equal 3D Tiles */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#1F1F24] border border-[#ECECF2] shadow-xs">
              <LayoutGrid className="w-3.5 h-3.5 text-[#E91E79] shrink-0" />
              <h2 className="text-[11px] font-bold text-[#1F1F24] dark:text-white">
                {isRtl ? 'أقسام المنصة' : 'Platform Sections'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenCateringModal?.('emergency_catering')}
              className="min-h-[32px] px-2.5 py-1 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[10.5px] font-bold flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 transition-transform"
            >
              <Siren className="w-3.5 h-3.5 text-white shrink-0" />
              <span>{isRtl ? 'وجبات الطوارئ 24/7' : 'Emergency Meals 24/7'}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {sixHomeTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.action}
                  className="basit-pearl-card relative min-h-[76px] px-1 py-1.5 rounded-[16px] flex flex-col items-center justify-center gap-1 text-center cursor-pointer active:scale-[0.97]"
                >
                  {'isGnhImage' in tile && tile.isGnhImage ? (
                    <>
                      <span className="absolute top-1 end-1 px-1.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[8px] font-bold leading-none shadow-xs">
                        {isRtl ? tile.soonLabelAr : tile.soonLabelEn}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-white border border-[#ECECF2] p-0.5 flex items-center justify-center shadow-xs shrink-0">
                        <img
                          src={GNH_LOGO_SRC}
                          alt={isRtl ? tile.titleAr : tile.titleEn}
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </>
                  ) : (
                    Icon && (
                      <div
                        className={`w-9 h-9 rounded-xl ${tile.badgeBg} text-white flex items-center justify-center shadow-[0_5px_12px_-4px_rgba(233,30,121,0.45)] border border-white/60 shrink-0`}
                      >
                        <Icon className="w-4.5 h-4.5 text-white" strokeWidth={2.1} />
                      </div>
                    )
                  )}
                  <span className="text-[10.5px] font-bold text-[#1F1F24] dark:text-[#F9F9FB] leading-tight line-clamp-2">
                    {isRtl ? tile.titleAr : tile.titleEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* BASIT ZERO Integrated Section Entry Tile — 3D Pearl Glossy Icon */}
          <button
            type="button"
            id="basit-home-basit-zero-tile"
            onClick={() => onNavigateSection('basit_zero')}
            className="w-full basit-pearl-card rounded-[20px] px-3 py-2.5 flex items-center justify-between gap-2.5 text-start cursor-pointer active:scale-[0.985] border border-[#FFB3CE]/70 shadow-[0_10px_24px_-12px_rgba(233,30,121,0.35)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-[0_6px_16px_-4px_rgba(233,30,121,0.4)] shrink-0">
                <img
                  src="/assets/aistudio/image_04f37501.png"
                  alt="BASIT ZERO — سجّل مطعمك الآن"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-latin text-xs font-black text-[#E91E79] dark:text-[#FF4D8D]">
                    BASIT ZERO
                  </span>
                  <span className="text-[10px] font-black text-[#52B714]">
                    · {isRtl ? 'عمولة 0%' : '0% Fee'}
                  </span>
                </div>
                <div className="text-xs font-black text-[#1F1F24] dark:text-[#F9F9FB] leading-tight truncate">
                  {isRtl ? 'سجّل مطعمك الآن' : 'Register Your Restaurant Now'}
                </div>
              </div>
            </div>
            <span className="min-h-[34px] px-3 py-1 rounded-full bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-[10.5px] font-black flex items-center gap-1 shadow-xs shrink-0">
              <span>{isRtl ? 'ابدأ' : 'Start'}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </button>
        </section>

        {/* 4. Bottom Family Entertainment Benefits (-10%) + Green PWA Install CTA */}
        <section className="basit-pearl-card rounded-[18px] px-2.5 py-1.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('baset_family_entertainment')}
            className="flex-1 min-w-0 flex items-center gap-2 text-start cursor-pointer"
          >
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt={isRtl ? 'بسطناها على عيلتك' : 'Family Benefits'}
              className="w-12 h-9 rounded-lg object-contain bg-white border border-[#ECECF2] p-0.5 shrink-0 shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-[#1F1F24] dark:text-white leading-tight line-clamp-1">
                {isRtl ? 'بسطناها على عيلتك' : 'Family Fun & Benefits'}
              </div>
            </div>
          </button>

          <PWAInstallButton
            isRtl={isRtl}
            variant="green_pill"
            compact
            labelOverride={isRtl ? 'تثبيت التطبيق' : 'Install App'}
            className="shrink-0"
          />
        </section>
      </div>
    </div>
  );
};
