import React from 'react';
import { 
  Home, 
  ArrowLeft, 
  ArrowRight, 
  LogOut, 
  User, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Globe, 
  Lock,
  Download
} from 'lucide-react';
import { RoleProfile } from '../types/dashboard';
import { UserAccount } from '../lib/auth';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface InternalNavigationBarProps {
  currentRole: RoleProfile;
  activeAccount: UserAccount | null;
  onGoHome: () => void;
  onGoBack: () => void;
  onLogout: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isRtl: boolean;
  onToggleLang: () => void;
  currentViewTitleAr: string;
  currentViewTitleEn: string;
  canGoBack?: boolean;
}

export const InternalNavigationBar: React.FC<InternalNavigationBarProps> = ({
  currentRole,
  activeAccount,
  onGoHome,
  onGoBack,
  onLogout,
  isDark,
  onToggleTheme,
  isRtl,
  onToggleLang,
  currentViewTitleAr,
  currentViewTitleEn,
  canGoBack = true
}) => {
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="bg-white/95 backdrop-blur-md border border-[#D000A8]/22 text-[#111111] px-4 sm:px-6 py-3 rounded-2xl shadow-sm mb-6 flex flex-wrap items-center justify-between gap-3 select-none">
      {/* 3 Main Required Action Buttons: Home, Back, Logout */}
      <div className="flex items-center gap-2">
        {/* 1. HOME BUTTON */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl basit-glass-btn-primary text-white font-black text-xs shadow-sm transition-all cursor-pointer transform hover:-translate-y-0.5"
          title={isRtl ? 'الرئيسية — العودة للواجهة الرئيسية لدورك' : 'Home — Return to role dashboard'}
        >
          <Home className="w-4 h-4" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        {/* 2. BACK BUTTON */}
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D000A8]/25 bg-white hover:border-[#68005F] text-[#111111] font-bold text-xs transition-all cursor-pointer ${
            !canGoBack ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5'
          }`}
          title={isRtl ? 'الرجوع للصفحة السابقة' : 'Back to previous page'}
        >
          <BackIcon className="w-4 h-4 text-[#68005F]" />
          <span>{isRtl ? 'الرجوع' : 'Back'}</span>
        </button>

        {/* 3. LOGOUT BUTTON */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-all cursor-pointer"
          title={isRtl ? 'إنهاء الجلسة وتسجيل الخروج' : 'Logout & terminate session'}
        >
          <LogOut className="w-4 h-4" />
          <span>{isRtl ? 'تسجيل الخروج' : 'Logout'}</span>
        </button>
      </div>

      {/* Middle: Active View Breadcrumb Indicator */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 text-xs">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-[#4A4A4A]">{isRtl ? 'الموقع الحالي:' : 'Current View:'}</span>
        <span className="font-bold text-[#68005F]">{isRtl ? currentViewTitleAr : currentViewTitleEn}</span>
      </div>

      {/* Right Zone: User Profile Badge, Install PWA, Theme & Lang */}
      <div className="flex items-center gap-2">
        {/* User Identity Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 text-xs">
          <div className="w-6 h-6 rounded-full basit-icon-frame-3d bg-white text-[#68005F] font-black text-[10px] flex items-center justify-center shrink-0">
            {activeAccount?.avatarText || currentRole.avatarText}
          </div>
          <div className="text-right leading-tight">
            <span className="font-bold text-[#111111] block text-[11px] truncate max-w-[130px]">
              {activeAccount?.fullNameAr || currentRole.nameAr}
            </span>
            <span className="text-[10px] text-[#68005F] font-semibold truncate max-w-[130px] block">
              {activeAccount?.jobTitleAr || currentRole.titleAr.split('(')[0]}
            </span>
          </div>
        </div>

        {/* PWA Install Button */}
        <PWAInstallButton isRtl={isRtl} />

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-xl bg-white border border-[#D000A8]/22 text-[#68005F] transition-colors cursor-pointer"
          title={isDark ? (isRtl ? 'الوضع الفاتح' : 'Light Mode') : (isRtl ? 'الوضع الداكن' : 'Dark Mode')}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Language Toggle */}
        <button
          onClick={onToggleLang}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D000A8]/22 text-[#111111] font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
          title={isRtl ? 'Switch to English' : 'التحويل إلى العربية'}
        >
          <Globe className="w-3.5 h-3.5 text-[#68005F]" />
          <span>{isRtl ? 'EN' : 'عربي'}</span>
        </button>
      </div>
    </div>
  );
};
