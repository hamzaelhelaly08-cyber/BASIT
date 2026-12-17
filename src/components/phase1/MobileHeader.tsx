import React from 'react';
import { ArrowLeft, ArrowRight, Globe, Info, Bell, ShoppingCart } from 'lucide-react';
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
  | 'daily_rewards'
  | 'notifications';

interface MobileHeaderProps {
  activeRoute: ExtendedAppRoute;
  titleAr: string;
  titleEn?: string;
  lang: LanguageCode;
  cartCount: number;
  unreadAlertsCount?: number;
  darkMode: boolean;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onOpenCart: () => void;
  onOpenNotifications?: () => void;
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
  unreadAlertsCount = 0,
  onToggleLanguage,
  onOpenCart,
  onOpenNotifications,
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
    <header className="sticky top-0 z-30 pt-[max(10px,env(safe-area-inset-top))] transition-colors bg-white/95 backdrop-blur-md border-b border-[#D000A8]/18 shadow-[0_6px_18px_-10px_rgba(74,0,79,0.14)]">
      <div className="w-full h-[52px] px-4 flex items-center justify-between gap-2">
        {isRoot ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="BASIT | باسط"
              className="flex items-center gap-2 min-w-0 cursor-pointer"
            >
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT | باسط"
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div className="min-w-0 text-start leading-tight">
                <div className="text-sm font-black tracking-tight text-[#68005F] truncate">
                  {isRtl ? 'باسط' : 'BASIT'}
                  <span className="mx-1 text-[#C88C16]">|</span>
                  <span className="font-latin text-xs font-extrabold text-[#111111]">
                    {isRtl ? 'BASIT' : 'باسط'}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-[#111111] truncate">
                  {isRtl ? 'للضيافة والتموين' : 'Hospitality & Catering'}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAbout}
                aria-label="About"
                className="w-9 h-9 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                <Info className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => (onOpenNotifications ? onOpenNotifications() : onNavigate('notifications'))}
                aria-label={isRtl ? 'الإشعارات والتذكيرات' : 'Smart Notifications'}
                className="relative w-9 h-9 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                <Bell className="w-4 h-4" />
                {unreadAlertsCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={isRtl ? 'سلة الطلبات' : 'Cart'}
                className="relative w-9 h-9 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                <ShoppingCart className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#68005F] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5 min-w-0 shrink-0">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={isRtl ? 'العودة' : 'Back'}
                  className="min-h-[38px] min-w-[38px] rounded-xl basit-icon-frame-3d flex items-center justify-center text-[#68005F] transition-transform cursor-pointer shrink-0 active:scale-95"
                >
                  <BackArrow className="w-4.5 h-4.5" strokeWidth={2.2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="BASIT | باسط"
                className="flex items-center gap-1.5 text-start cursor-pointer shrink-0"
              >
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT | باسط"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 object-contain shrink-0"
                />
              </button>
            </div>

            <div className="min-w-0 flex-1 flex items-center justify-center px-1">
              <h1 className="text-xs min-[360px]:text-[13px] font-black text-[#68005F] text-center leading-tight line-clamp-2 max-w-full">
                {displayTitle}
              </h1>
            </div>

            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="min-h-[36px] px-2 rounded-xl basit-icon-frame-3d text-[#111111] flex items-center gap-1 font-black text-[11px] cursor-pointer active:scale-95"
              >
                <Globe className="w-3.5 h-3.5 text-[#D000A8]" />
                <span>{isRtl ? 'EN' : 'ع'}</span>
              </button>

              <button
                type="button"
                onClick={() => (onOpenNotifications ? onOpenNotifications() : onNavigate('notifications'))}
                aria-label={isRtl ? 'الإشعارات والتذكيرات' : 'Smart Notifications'}
                className="relative min-h-[36px] min-w-[36px] rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center cursor-pointer active:scale-95"
              >
                <Bell className="w-4 h-4" />
                {unreadAlertsCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>

              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={isRtl ? 'سلة الطلبات' : 'Cart'}
                  className="relative min-h-[36px] min-w-[36px] rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#68005F] border border-[#FFD966] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                </button>
              )}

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
