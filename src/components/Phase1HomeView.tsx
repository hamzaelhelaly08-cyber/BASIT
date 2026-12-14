import React from 'react';
import {
  UtensilsCrossed,
  Building2,
  Globe,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  Flame,
  ChefHat,
  Heart,
  ShoppingBag,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import { PWAInstallButton } from './PWAInstallButton';
import type { AndroidModalType } from './AndroidCateringModals';

import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import cateringVipImg from '../assets/images/catering_vip_spread_1794513442775.jpg';
import marketplaceImg from '../assets/images/basit_marketplace_produce_1795841339643.jpg';
import healthyProgramImg from '../assets/images/program_fit_life_1797153734494.jpg';
import factorySystemImg from '../assets/images/sector_factory_system_1795835811281.jpg';
import businessSectorImg from '../assets/images/sector_basit_business_1795835809972.jpg';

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

  const visualCards = [
    {
      id: 'baset_meals',
      titleAr: 'وجبات باسط الفاخرة',
      titleEn: 'BASIT Hot Meals',
      subAr: 'إعاشة طازجة يومياً',
      subEn: 'Daily Fresh Catering',
      image: sevenStarBuffetImg,
      icon: UtensilsCrossed,
      action: () => onNavigateSection('baset_meals'),
      badge: 'الأكثر طلباً',
    },
    {
      id: 'hospitality',
      titleAr: 'الضيافة والمؤتمرات',
      titleEn: 'Hospitality & Events',
      subAr: 'بوفيهات 5 نجوم',
      subEn: '5-Star Buffets',
      image: cateringVipImg,
      icon: Building2,
      action: () => onNavigateSection('menus'),
      badge: 'فاخر',
    },
    {
      id: 'gnh_export',
      titleAr: 'حصاد النيل الأخضر',
      titleEn: 'Green Nile Harvest',
      subAr: 'تصدير زراعي عالمي',
      subEn: 'Global Export',
      image: marketplaceImg,
      icon: Globe,
      action: () => onNavigateSection('gnh_export'),
      badge: 'تصدير دولي',
    },
    {
      id: 'healthy',
      titleAr: 'البرامج الغذائية',
      titleEn: 'Healthy Programs',
      subAr: 'تغذية علاجية ورياضية',
      subEn: 'Clinical & Fitness',
      image: healthyProgramImg,
      icon: Heart,
      action: () => onNavigateSection('healthy'),
      badge: 'صحي',
    },
    {
      id: 'factory',
      titleAr: 'المصنع المركزي',
      titleEn: 'Central Kitchens',
      subAr: 'تجهيز طاقة ضخمة',
      subEn: 'Mass Scale Prep',
      image: factorySystemImg,
      icon: ChefHat,
      action: () => onNavigateSection('central_kitchens'),
      badge: 'معتمد HACCP',
    },
    {
      id: 'contracts',
      titleAr: 'تعاقدات الشركات',
      titleEn: 'Corporate Contracts',
      subAr: 'إعاشة المصانع والمستشفيات',
      subEn: 'B2B Solutions',
      image: businessSectorImg,
      icon: ShieldCheck,
      action: () => onNavigateSection('quotation'),
      badge: 'أعمال',
    },
  ];

  return (
    <div className="w-full pb-8 space-y-4 bg-[#250027] text-white selection:bg-[#D000A8] selection:text-white">
      {/* Mobile App Top App Bar */}
      <div className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between gap-3 bg-[#250027]/95 backdrop-blur-md border-b border-[#F5B335]/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            data-no-islamic
            className="w-10 h-10 rounded-full border-2 border-[#F5B335] bg-white p-0.5 shadow-[0_0_15px_rgba(245,179,53,0.4)] shrink-0 overflow-hidden"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-black text-[#FFD966] tracking-tight truncate">
              BASIT | باسط
            </h1>
            <p className="text-[10px] font-bold text-white/80 truncate">
              {isRtl ? 'منصة الإعاشة والضيافة الأولى' : 'Premier Catering App'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Language"
              className="min-h-[38px] px-3 rounded-full bg-[#38003C] border border-[#F5B335]/60 text-xs font-black text-[#FFD966] shadow-sm flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span>{isRtl ? 'EN' : 'عربي'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            className="min-h-[38px] px-3.5 rounded-full bg-[linear-gradient(135deg,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center gap-1.5 shadow-[0_4px_16px_rgba(208,0,168,0.5)] active:scale-95 transition-transform cursor-pointer"
          >
            {isOwnerAdmin ? <ShieldCheck className="w-3.5 h-3.5 text-[#FFD966]" /> : <KeyRound className="w-3.5 h-3.5 text-[#FFD966]" />}
            <span className="truncate max-w-[90px]">
              {isOwnerAdmin ? (isRtl ? 'المالك' : 'Owner') : isAuthenticated ? (userDisplayName || (isRtl ? 'حسابي' : 'Account')) : (isRtl ? 'دخول' : 'Sign In')}
            </span>
          </button>
        </div>
      </div>

      <div className="px-4 space-y-4">
        {/* ================= 1. CINEMATIC HERO BANNER ================= */}
        <div
          data-no-islamic
          onClick={() => onNavigateSection('menus')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigateSection('menus');
          }}
          className="relative h-[180px] sm:h-[210px] rounded-[28px] overflow-hidden border-2 border-[#F5B335] shadow-[0_16px_36px_-10px_rgba(208,0,168,0.5)] cursor-pointer group"
        >
          <img
            src={sevenStarBuffetImg}
            alt="BASIT Hospitality"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 bg-[#250027]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(37,0,37,0.7)_70%,rgba(37,0,37,0.95)_100%)]"
          />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="px-3 py-1 rounded-full bg-[linear-gradient(135deg,#D000A8,#750068)] text-white text-[10px] font-black tracking-wide uppercase border border-[#FFD966]/60 shadow-md">
                {isRtl ? '⭐ الباقة الفاخرة الحصرية' : 'VIP 5-Star Experience'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight drop-shadow-md">
                {isRtl ? 'باقة باسط للضيافة والمؤتمرات الكبرى' : 'BASIT Hospitality & Grand Conferences'}
              </h2>
            </div>

            <span className="min-h-[40px] px-4 py-2 rounded-2xl bg-[linear-gradient(135deg,#F5B335,#D000A8)] text-white text-xs font-black shadow-lg flex items-center gap-1.5 shrink-0">
              <span>{isRtl ? 'اطلب الآن' : 'Book Now'}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4 text-white" /> : <ArrowRight className="w-4 h-4 text-white" />}
            </span>
          </div>
        </div>

        {/* ================= 2. QUICK APP ACTION BAR (Talabat/Careem Style) ================= */}
        <div className="grid grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateSection('baset_meals')}
            className="p-3 rounded-2xl bg-[#38003C] border border-[#F5B335]/40 hover:border-[#FFD966] text-center flex flex-col items-center gap-1.5 cursor-pointer transition-all shadow-sm group active:scale-95"
          >
            <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#D000A8,#4A004F)] text-[#FFD966] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-black text-white truncate w-full">
              {isRtl ? 'وجبات باسط' : 'Meals'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCateringModal?.('emergency_catering')}
            className="p-3 rounded-2xl bg-rose-950/60 border border-rose-500/50 hover:border-rose-400 text-center flex flex-col items-center gap-1.5 cursor-pointer transition-all shadow-sm group active:scale-95"
          >
            <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#E11D48,#881337)] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Flame className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <span className="text-[11px] font-black text-rose-200 truncate w-full">
              {isRtl ? 'طوارئ 24/7' : 'Emergency'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('basit_zero')}
            className="p-3 rounded-2xl bg-[#38003C] border border-[#65C41C]/50 hover:border-[#65C41C] text-center flex flex-col items-center gap-1.5 cursor-pointer transition-all shadow-sm group active:scale-95"
          >
            <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#65C41C,#3F6212)] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-black text-emerald-300 truncate w-full">
              {isRtl ? 'باسط زيرو' : 'BASIT ZERO'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('baset_card')}
            className="p-3 rounded-2xl bg-[#38003C] border border-[#FFD966]/60 hover:border-[#FFD966] text-center flex flex-col items-center gap-1.5 cursor-pointer transition-all shadow-sm group active:scale-95"
          >
            <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#FFD966,#F5B335,#D000A8)] text-[#250027] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5 font-black" />
            </div>
            <span className="text-[11px] font-black text-[#FFD966] truncate w-full">
              {isRtl ? 'كارت باسط' : 'BASIT Card'}
            </span>
          </button>
        </div>

        {/* ================= 3. IMMERSIVE VISUAL GRID (70% Image Ratio Cards) ================= */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-[#FFD966] tracking-wide uppercase">
              {isRtl ? 'استكشف عالم باسط (Explore BASIT)' : 'Explore BASIT World'}
            </h3>
            <span className="text-[10px] font-bold text-white/70">
              {isRtl ? 'تصفح بصري فوري' : 'Visual Feed'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {visualCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={card.action}
                  className="relative h-[180px] rounded-[24px] overflow-hidden border border-[#F5B335]/40 shadow-lg text-start flex flex-col justify-between group cursor-pointer active:scale-[0.98] transition-all bg-[#38003C]"
                >
                  {/* 70% Height Image */}
                  <div className="absolute inset-0 h-[70%] w-full overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.titleAr}
                      className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(37,0,37,0.95)_100%)]" />
                  </div>

                  {/* Top Badge */}
                  <div className="relative z-10 p-3 flex justify-between items-start">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#250027]/80 backdrop-blur-xs border border-[#FFD966]/60 text-[#FFD966] text-[9px] font-black shadow-xs">
                      {card.badge}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-[linear-gradient(135deg,#D000A8,#4A004F)] text-[#FFD966] flex items-center justify-center border border-[#FFD966]/60 shadow-md">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  {/* 30% Height Text Content (Title + 1 short line max) */}
                  <div className="relative z-10 p-3 space-y-0.5 mt-auto">
                    <h4 className="text-xs font-black text-white group-hover:text-[#FFD966] transition-colors truncate">
                      {isRtl ? card.titleAr : card.titleEn}
                    </h4>
                    <p className="text-[10px] font-bold text-[#F8D7EA] truncate">
                      {isRtl ? card.subAr : card.subEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= 4. GREEN NILE HARVEST FEATURED BANNER ================= */}
        <div
          data-no-islamic
          onClick={() => onNavigateSection('gnh_export')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigateSection('gnh_export');
          }}
          className="relative h-[130px] rounded-[24px] overflow-hidden border border-[#52B714] bg-[linear-gradient(135deg,#132E16,#1B4322,#0F2211)] p-4 flex items-center justify-between gap-3 cursor-pointer group shadow-[0_12px_28px_-8px_rgba(82,183,20,0.4)]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(82,183,20,0.25)_0%,transparent_70%)] pointer-events-none" />
          <div className="relative z-10 space-y-1.5 max-w-[65%]">
            <span className="px-2.5 py-0.5 rounded-full bg-[#1B4322] border border-[#52B714] text-[#A3E635] text-[9.5px] font-black uppercase tracking-wider">
              {isRtl ? 'منصة التصدير العالمية' : 'Global Export Hub'}
            </span>
            <h3 className="text-sm font-black text-white group-hover:text-[#A3E635] transition-colors leading-tight">
              {isRtl ? '🌍 حصاد النيل الأخضر للتصدير' : 'Green Nile Harvest Export'}
            </h3>
            <p className="text-[10px] font-bold text-emerald-200 truncate">
              {isRtl ? 'أجود الحاصلات الزراعية والموالح' : 'Premium agricultural produce'}
            </p>
          </div>

          <div
            data-no-islamic
            className="relative z-10 w-16 h-16 rounded-2xl bg-white border-2 border-[#52B714] p-1.5 shadow-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
          >
            <img src={GNH_LOGO_SRC} alt="GNH" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* ================= 5. BOTTOM APP LAUNCHER / INSTALL FOOTER ================= */}
        <div className="basit-royale-card basit-signature-gold-edge rounded-[22px] p-3.5 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#D000A8,#4A004F)] border border-[#FFD966]/60 text-[#FFD966] flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-black text-[#FFD966] truncate">
                {isRtl ? 'حمّل تطبيق باسط الرسمي' : 'Install BASIT App'}
              </div>
              <div className="text-[10px] font-bold text-white/85 truncate">
                {isRtl ? 'تجربة سريعة وسلسة على هاتفك' : 'Fast mobile experience'}
              </div>
            </div>
          </div>

          <PWAInstallButton
            isRtl={isRtl}
            variant="green_pill"
            compact
            labelOverride={isRtl ? 'تثبيت الآن' : 'Install'}
            className="shrink-0"
          />
        </div>
      </div>
    </div>
  );
};
