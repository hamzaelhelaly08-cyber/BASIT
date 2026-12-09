import React from 'react';
import { ArrowLeft, ArrowRight, ClipboardList, Globe, Info, Moon, Sun } from 'lucide-react';
import type { AppRoute } from '../../data/phase1Sectors';
import type { LanguageCode } from '../../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from '../BasitBrandMark';

export type ExtendedAppRoute =
  | AppRoute
  | 'al_ain'
  | 'auth_gate'
  | 'gnh_export'
  | 'basit_zero';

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
}) => {
  const isRoot = activeRoute === 'home';
  const isRtl = lang === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const displayTitle = isRtl ? titleAr : titleEn || titleAr;

  return (
    <header
      className={`sticky top-0 z-30 pt-safe transition-colors ${
        isRoot
          ? 'bg-[#E91E79] text-white'
          : 'bg-[rgba(255,255,255,0.98)] dark:bg-[rgba(31,31,36,0.98)] backdrop-blur-md text-[#1F1F24] dark:text-[#F9F9FB] border-b border-[#ECECF2] dark:border-[#3B243A]'
      }`}
    >
      <div className={`w-full ${isRoot ? 'h-[48px]' : 'h-[54px]'} px-2.5 flex items-center justify-between gap-1`}>
        {/* Zone 1: Back button + Official BASIT Logo */}
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          {!isRoot && onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={isRtl ? 'العودة' : 'Back'}
              className="min-h-[44px] min-w-[40px] min-[360px]:min-w-[44px] rounded-xl flex items-center justify-center text-[#E91E79] hover:bg-[#E91E79]/10 transition-colors cursor-pointer shrink-0"
            >
              <BackArrow className="w-5 h-5" strokeWidth={2.2} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="BASIT | باسط"
            className="min-h-[44px] flex items-center gap-2 text-start cursor-pointer shrink-0 px-0.5"
          >
            <span className="w-9 h-9 rounded-xl border border-white/80 shadow-sm flex items-center justify-center overflow-hidden shrink-0 bg-white">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT | باسط — الشعار الرسمي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </span>
            {isRoot && (
              <span className="text-sm font-black tracking-tight leading-none whitespace-nowrap text-white">
                BASIT <span className="text-white/95">| باسط</span>
              </span>
            )}
          </button>
        </div>

        {/* Zone 2: Concise Screen Title on sub-screens */}
        <div className="min-w-0 flex-1 flex items-center justify-center px-1">
          {!isRoot && (
            <h1 className="text-xs min-[360px]:text-[13px] font-black text-[#1F1F24] dark:text-[#F9F9FB] text-center leading-tight truncate max-w-full">
              {displayTitle}
            </h1>
          )}
        </div>

        {/* Zone 3: Language Switcher, About, Cart & Theme Toggle */}
        <div className="flex items-center justify-end gap-0.5 shrink-0">
          <button
            type="button"
            id="basit-header-lang-btn"
            onClick={onToggleLanguage}
            aria-label={isRtl ? 'Switch to English' : 'التبديل للعربية'}
            title={isRtl ? 'EN' : 'AR'}
            className={`min-h-[44px] min-w-[38px] min-[360px]:min-w-[44px] px-1.5 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              isRoot
                ? 'text-white hover:bg-white/15'
                : 'text-[#5C5C66] dark:text-[#F9F9FB] hover:bg-[#E91E79]/10'
            }`}
          >
            <Globe className={`w-4 h-4 shrink-0 ${isRoot ? 'text-white' : 'text-[#E91E79]'}`} strokeWidth={2} />
            <span className="text-[11px] font-black leading-none">{isRtl ? 'EN' : 'ع'}</span>
          </button>

          <button
            type="button"
            id="basit-header-about-btn"
            onClick={onOpenAbout}
            aria-label={isRtl ? 'عن BASIT' : 'About BASIT'}
            title={isRtl ? 'عن BASIT' : 'About BASIT'}
            className={`min-h-[44px] min-w-[38px] min-[360px]:min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isRoot ? 'text-white hover:bg-white/15' : 'text-[#E91E79] hover:bg-[#E91E79]/10'
            }`}
          >
            <Info className="w-[19px] h-[19px]" strokeWidth={2} />
          </button>

          <button
            type="button"
            id="basit-header-cart-btn"
            onClick={onOpenCart}
            aria-label={isRtl ? 'قائمة التوريد وعرض السعر' : 'Supply Quote List'}
            className={`relative min-h-[44px] min-w-[38px] min-[360px]:min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isRoot ? 'text-white hover:bg-white/15' : 'text-[#E91E79] hover:bg-[#E91E79]/10'
            }`}
          >
            <ClipboardList className="w-[19px] h-[19px]" strokeWidth={2} />
            {cartCount > 0 && (
              <span className="absolute top-1.5 end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#52B714] text-white text-[10px] font-black flex items-center justify-center tabular-nums shadow-xs border border-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
            className={`min-h-[44px] min-w-[38px] min-[360px]:min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isRoot ? 'text-white hover:bg-white/15' : 'text-[#5C5C66] dark:text-[#F9F9FB] hover:bg-[#E91E79]/10'
            }`}
          >
            {darkMode ? (
              <Sun className={`w-[19px] h-[19px] ${isRoot ? 'text-white' : 'text-[#FF9E7D]'}`} strokeWidth={2} />
            ) : (
              <Moon className={`w-[19px] h-[19px] ${isRoot ? 'text-white' : 'text-[#E91E79]'}`} strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
