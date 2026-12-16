import React from 'react';
import { ArrowLeft, ArrowRight, Globe, Info, Moon, Sun, Bell } from 'lucide-react';
import type { AppRoute } from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';

export type ExtendedAppRoute =
  | AppRoute
  | 'al_ain'
  | 'auth_gate'
  | 'gnh_export'
  | 'basit_zero'
  | 'ai_studio'
  | 'orders'
  | 'daily_rewards';

interface MobileHeaderProps {
  activeRoute: ExtendedAppRoute;
  titleAr: string;
  titleEn?: string;
  lang: LanguageCode;
  cartCount: number;
  darkMode: boolean;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onOpenCart: () => void;
  onOpenAbout: () => void;
  onBack?: () => void;
  onNavigate: (route: ExtendedAppRoute) => void;
  isOwnerAdmin?: boolean;
  isAuthenticated?: boolean;
  userDisplayName?: string;
  onOpenAuthGate?: () => void;
  onOpenOwnerPortal?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  activeRoute,
  titleAr,
  titleEn,
  lang,
  cartCount,
  darkMode,
  onToggleLanguage,
  onToggleDarkMode,
  onOpenCart,
  onOpenAbout,
  onBack,
  onNavigate,
  onOpenAuthGate,
}) => {
  const isRoot = activeRoute === 'home';
  const isRtl = lang === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const displayTitle = isRtl ? titleAr : titleEn || titleAr;

  return (
    <header className="sticky top-0 z-30 pt-[max(12px,env(safe-area-inset-top))] transition-colors bg-[#280524]/95 backdrop-blur-md border-b border-[#F5B335]/35 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.55)]">
      <div className="w-full h-[56px] px-5 flex items-center justify-between gap-2">
        {isRoot ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="BASIT | باسط"
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <div
                data-no-islamic
                className="w-10 h-10 rounded-full border-2 border-[#F5B335] bg-white shadow-[0_0_14px_rgba(245,179,53,0.45)] flex items-center justify-center overflow-hidden p-0.5 shrink-0"
              >
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT | باسط"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="min-w-0 text-start leading-tight">
                <div className="text-sm font-black tracking-tight text-white truncate">
                  {isRtl ? 'باسط' : 'BASIT'}
                  <span className="mx-1 text-[#F5B335]">|</span>
                  <span className="font-latin text-xs font-extrabold text-[#FFD966]">
                    {isRtl ? 'BASIT' : 'باسط'}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-white/75 truncate">
                  {isRtl ? 'للضيافة والتموين' : 'Hospitality & Catering'}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAbout}
                aria-label="About"
                className="w-9 h-9 rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="Theme"
                className="w-9 h-9 rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center cursor-pointer transition-colors"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={isRtl ? 'السلة والإشعارات' : 'Cart & Notifications'}
                className="relative w-9 h-9 rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/60 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4 text-[#FFD966]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Sub-screen Header */}
            <div className="flex items-center gap-1.5 min-w-0 shrink-0">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={isRtl ? 'العودة' : 'Back'}
                  className="min-h-[38px] min-w-[38px] rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/50 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                >
                  <BackArrow className="w-4.5 h-4.5 text-[#FFD966]" strokeWidth={2.2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="BASIT | باسط"
                className="flex items-center gap-1.5 text-start cursor-pointer shrink-0"
              >
                <span
                  data-no-islamic
                  className="w-9 h-9 rounded-full border-2 border-[#F5B335] shadow-xs flex items-center justify-center overflow-hidden shrink-0 bg-white p-0.5"
                >
                  <img
                    src={BASIT_OFFICIAL_LOGO_PNG}
                    alt="BASIT | باسط"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-full"
                  />
                </span>
              </button>
            </div>

            <div className="min-w-0 flex-1 flex items-center justify-center px-1">
              <h1 className="text-xs min-[360px]:text-[13px] font-black text-white text-center leading-tight line-clamp-2 max-w-full">
                {displayTitle}
              </h1>
            </div>

            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="min-h-[36px] px-2.5 rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/50 text-white flex items-center gap-1 font-black text-[11px] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#FFD966]" />
                <span>{isRtl ? 'EN' : 'ع'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={isRtl ? 'السلة والإشعارات' : 'Cart & Notifications'}
                className="relative min-h-[36px] min-w-[36px] rounded-full bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/60 text-white flex items-center justify-center cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#FFD966]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>

              {onOpenAuthGate && (
                <button
                  type="button"
                  onClick={onOpenAuthGate}
                  aria-label={isRtl ? 'حسابي' : 'Account'}
                  className="sr-only"
                />
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
};
