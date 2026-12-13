import React from 'react';
import {
  Handshake,
  ChefHat,
  UtensilsCrossed,
  CreditCard,
  HeartHandshake,
  CalendarClock,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  ShieldCheck,
  ShoppingCart,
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
  onToggleLanguage?: () => void;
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
  onToggleLanguage,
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
      subtitleAr: 'عقود الشركات والمؤسسات',
      subtitleEn: 'Corporate Contracts',
      icon: Handshake,
      badgeBg: 'bg-[linear-gradient(135deg,#EB2885,#D41872)] shadow-[0_4px_14px_-2px_rgba(235,40,133,0.52)]',
      action: () => onNavigateSection('quotation'),
    },
    {
      id: 'central_kitchens',
      titleAr: 'المطابخ المركزية',
      titleEn: 'Central Kitchens',
      subtitleAr: 'إنتاج وتجهيز وجبات الإعاشة',
      subtitleEn: 'Standard Daily Prep',
      icon: ChefHat,
      badgeBg: 'bg-[linear-gradient(135deg,#FF3D9A,#D41872)] shadow-[0_4px_14px_-2px_rgba(235,40,133,0.55)]',
      action: () => onNavigateSection('central_kitchens'),
    },
    {
      id: 'baset_card',
      titleAr: 'كارت باسط',
      titleEn: 'BASIT Card',
      subtitleAr: 'بطاقة امتيازات وخصومات',
      subtitleEn: 'Benefits & Membership',
      icon: CreditCard,
      isRoyalCard: true,
      badgeBg: 'bg-[linear-gradient(135deg,#C45FCE,#7B2B82,#4F0C36)] border border-[#F3D29B] shadow-[0_4px_14px_-2px_rgba(196,95,206,0.5)]',
      action: () => onNavigateSection('baset_card'),
    },
    {
      id: 'menus',
      titleAr: 'المنيوهات',
      titleEn: 'Menus',
      subtitleAr: 'قوائم طعام صحية ومتنوعة',
      subtitleEn: 'Healthy & Varied Menus',
      icon: UtensilsCrossed,
      badgeBg: 'bg-[linear-gradient(135deg,#65C41C,#459D0E)]',
      action: () => onNavigateSection('menus'),
    },
    {
      id: 'baset_meals',
      titleAr: 'وجبات باسط',
      titleEn: 'BASIT Meals',
      subtitleAr: 'وجبات ساخنة ومواصفات عالية',
      subtitleEn: 'Hot Packaged Meals',
      icon: HeartHandshake,
      badgeBg: 'bg-[linear-gradient(135deg,#FF7A00,#EA580C)]',
      action: () => onNavigateSection('baset_meals'),
    },
    {
      id: 'gnh_export',
      titleAr: 'حصاد النيل الأخضر',
      titleEn: 'Green Nile Harvest',
      subtitleAr: 'منتجات زراعية طازجة',
      subtitleEn: 'Fresh Agricultural Produce',
      isGnhImage: true,
      soonLabelAr: 'قريباً',
      soonLabelEn: 'Soon',
      action: () => onNavigateSection('gnh_export'),
    },
  ];

  return (
    <div className="w-full pb-3 basit-app-islamic-canvas">
      {/* Top Curved Utility Bar Under Royal Plum Header */}
      <div className="px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2 border-b border-[#E5B869]/45 bg-white/85 dark:bg-[#1D0518]/90 backdrop-blur-xs">
        {/* Brand Badge Lockup */}
        <div className="flex items-center gap-1.5 min-w-0">
          <div
            data-no-islamic
            className="w-8 h-8 rounded-full border border-[#E5B869] bg-white p-0.5 shadow-xs shrink-0 overflow-hidden"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[11px] font-black text-[#4F0C36] dark:text-[#F3D29B] truncate">
              BASIT | باسط
            </div>
            <div className="text-[9px] font-bold text-[#74365C] dark:text-[#E5B869] truncate">
              {isRtl ? 'شريكك في التميز' : 'Partner in Excellence'}
            </div>
          </div>
        </div>

        {/* Language Segmented Pill + Sign-In Action Pill */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isRtl ? 'Switch language' : 'تبديل اللغة'}
              className="min-h-[36px] px-2.5 rounded-full bg-white dark:bg-[#4F0C36] border border-[#E5B869]/70 dark:border-[#E5B869]/50 shadow-xs flex items-center gap-1.5 text-[11px] font-black cursor-pointer active:scale-95 transition-transform"
            >
              <span className={isRtl ? 'text-[#D41872] dark:text-[#F3D29B]' : 'text-[#74365C] dark:text-[#F3D29B]/60'}>ع</span>
              <span className="text-[#E5B869]">|</span>
              <span className={!isRtl ? 'text-[#D41872] dark:text-[#F3D29B]' : 'text-[#2D0720] dark:text-white'}>EN</span>
            </button>
          )}

          <button
            type="button"
            id="basit-home-auth-btn"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            className="min-h-[36px] px-3 py-1 rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-[11px] font-black flex items-center gap-1.5 shadow-[0_6px_18px_-4px_rgba(235,40,133,0.6)] cursor-pointer active:scale-95 transition-transform"
          >
            {isOwnerAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#F3D29B]" />
            ) : (
              <KeyRound className="w-3.5 h-3.5 text-[#F3D29B]" />
            )}
            <span className="truncate max-w-[96px]">
              {isOwnerAdmin
                ? isRtl
                  ? 'لوحة المالك'
                  : 'Owner'
                : isAuthenticated
                  ? userDisplayName || (isRtl ? 'حسابي' : 'Account')
                  : isRtl
                    ? 'تسجيل / دخول'
                    : 'Sign In'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Mobile App Body */}
      <div className="px-3 pt-2.5 space-y-2.5">
        {/* 1. Catering & Conferences Hero Banner with Green Curved Badge */}
        <section
          data-no-islamic
          onClick={() => onNavigateSection('menus')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigateSection('menus');
          }}
          className="relative h-[94px] rounded-[20px] overflow-hidden border-[1.5px] border-[#E5B869] shadow-[0_10px_24px_-8px_rgba(79,12,54,0.35)] cursor-pointer group"
        >
          <img
            src={sevenStarBuffetImg}
            alt={isRtl ? 'باقة باسط للضيافة والمؤتمرات' : 'BASIT Hospitality & Conferences'}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              isRtl
                ? 'bg-[linear-gradient(270deg,rgba(79,12,54,0.68)_0%,rgba(212,24,114,0.28)_55%,transparent_100%)]'
                : 'bg-[linear-gradient(90deg,rgba(79,12,54,0.68)_0%,rgba(212,24,114,0.28)_55%,transparent_100%)]'
            }`}
          />
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
            <div className="inline-flex flex-col px-3.5 py-1.5 rounded-2xl bg-[linear-gradient(135deg,#65C41C,#459D0E)] border border-white/60 text-white shadow-[0_6px_16px_rgba(69,157,14,0.45)]">
              <span className="text-[11px] font-black leading-tight">
                {isRtl ? 'باقة باسط' : 'BASIT Package'}
              </span>
              <span className="text-[10px] font-bold text-white/95 leading-tight">
                {isRtl ? 'للضيافة والمؤتمرات' : 'Hospitality & Conferences'}
              </span>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-[#4F0C36]/90 border border-[#E5B869]/85 text-[#F3D29B] text-[10px] font-black backdrop-blur-xs">
              {isRtl ? 'بوفيه 5 نجوم' : '5-Star Buffet'}
            </span>
          </div>
        </section>

        {/* 2. Full-Width Emergency Meals 24/7 Pill Bar */}
        <section>
          <button
            type="button"
            onClick={() => onOpenCateringModal?.('emergency_catering')}
            className="w-full min-h-[46px] px-2.5 py-1.5 rounded-full bg-[linear-gradient(135deg,#EF4444,#DC2626,#B91C1C)] border border-[#E5B869]/85 text-white text-xs font-black flex items-center justify-between gap-2 shadow-[0_8px_20px_-6px_rgba(220,38,38,0.45)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,#D41872,#4F0C36)] border border-[#E5B869]/70 flex items-center justify-center shrink-0 shadow-xs">
                <CalendarClock className="w-4 h-4 text-[#F3D29B]" />
              </span>
              <span className="text-sm font-black tracking-tight">
                {isRtl ? 'وجبات الطوارئ 24/7' : 'Emergency Meals 24/7'}
              </span>
            </div>
            <span className="text-[10.5px] font-bold bg-white/20 border border-white/30 px-3 py-1 rounded-full">
              {isRtl ? 'تنفيذ فوري' : 'Instant'}
            </span>
          </button>
        </section>

        {/* 3. 2-Column Grid of 6 Capsule-Rounded Cards Matching the Mobile Mockup */}
        <section className="grid grid-cols-2 gap-2.5">
          {sixHomeTiles.map((tile) => {
            const Icon = tile.icon;
            const isRoyal = 'isRoyalCard' in tile && tile.isRoyalCard;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.action}
                className={`relative min-h-[68px] px-2.5 py-2.5 rounded-[22px] flex items-center gap-2 text-start cursor-pointer active:scale-[0.98] transition-all ${
                  isRoyal
                    ? 'basit-islamic-royal-surface text-white border-[1.5px] border-[#E5B869] shadow-[0_10px_22px_-6px_rgba(79,12,54,0.55)]'
                    : 'basit-royale-card basit-signature-gold-edge basit-islamic-pattern-bg text-[#2D0720] dark:text-white'
                }`}
              >
                {'isGnhImage' in tile && tile.isGnhImage ? (
                  <>
                    <span className="absolute top-1.5 end-2 px-1.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[8px] font-bold leading-none shadow-xs">
                      {isRtl ? tile.soonLabelAr : tile.soonLabelEn}
                    </span>
                    <div
                      data-no-islamic
                      className="w-10 h-10 rounded-xl bg-white border border-[#E5B869]/60 p-1 flex items-center justify-center shadow-xs shrink-0"
                    >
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
                      className={`w-10 h-10 rounded-xl ${tile.badgeBg} text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(79,12,54,0.42)] border border-white/45 shrink-0`}
                    >
                      <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />
                    </div>
                  )
                )}

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div
                    className={`text-[11.5px] font-black leading-tight truncate ${
                      isRoyal ? 'text-white' : 'text-[#2D0720] dark:text-white'
                    }`}
                  >
                    {isRtl ? tile.titleAr : tile.titleEn}
                  </div>
                  <div
                    className={`text-[9.5px] font-bold leading-tight truncate ${
                      isRoyal ? 'text-[#F3D29B]' : 'text-[#74365C] dark:text-[#F3D29B]'
                    }`}
                  >
                    {isRtl ? tile.subtitleAr : tile.subtitleEn}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* 4. BASIT ZERO Row with Green Glossy Pill CTA */}
        <section>
          <button
            type="button"
            id="basit-home-basit-zero-tile"
            onClick={() => onNavigateSection('basit_zero')}
            className="w-full basit-royale-card basit-signature-gold-edge basit-islamic-pattern-bg rounded-[22px] px-3 py-2 flex items-center justify-between gap-2 text-start cursor-pointer active:scale-[0.985]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                data-no-islamic
                className="w-11 h-11 rounded-full overflow-hidden bg-white border-2 border-[#E5B869] shadow-sm shrink-0"
              >
                <img
                  src="/assets/aistudio/image_04f37501.png"
                  alt="BASIT ZERO"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs font-black text-[#2D0720] dark:text-white leading-tight truncate">
                  {isRtl ? 'باسط زيرو' : 'BASIT ZERO'}
                </div>
                <div className="text-[10px] font-black text-[#52B714] leading-tight truncate">
                  {isRtl ? 'عمولة 0% للمطاعم' : '0% Commission'}
                </div>
              </div>
            </div>

            <span className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[linear-gradient(135deg,#65C41C,#459D0E)] border border-white/40 text-white text-[11px] font-black flex items-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(82,183,20,0.48)] shrink-0">
              <span>{isRtl ? 'انطلق بمطعمك الآن' : 'Launch Restaurant'}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </span>
          </button>
        </section>

        {/* 5. Bottom Pearl-Blush "Order Now / Family Benefits & Install App" Card */}
        <section className="basit-royale-card basit-signature-gold-edge basit-islamic-pattern-bg rounded-[22px] px-3 py-2.5 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateSection('baset_family_entertainment')}
            className="flex-1 min-w-0 flex items-center gap-2.5 text-start cursor-pointer"
          >
            <div className="relative shrink-0">
              <img
                src={BASIT_OFFICIAL_CARD_ASSET}
                alt={isRtl ? 'بسطناها عليك' : 'Family Benefits'}
                className="w-12 h-9 rounded-lg object-contain bg-white border border-[#E5B869]/70 p-0.5 shadow-xs"
              />
              <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-[#4F0C36] border border-[#E5B869] text-[#F3D29B] flex items-center justify-center shadow-xs">
                <ShoppingCart className="w-2.5 h-2.5" />
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs font-black text-[#D41872] dark:text-[#F3D29B] leading-tight truncate">
                {isRtl ? 'اطلب الآن · بسطناها عليك' : 'Order Now · Family Perks'}
              </div>
              <div className="text-[10px] font-bold text-[#74365C] dark:text-[#E5B869] truncate">
                {isRtl ? 'بسهولة ومرونة مع خصم 10%' : 'Easy & flexible with 10% off'}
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
