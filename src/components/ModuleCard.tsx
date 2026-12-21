import React from 'react';
import { Lock, ArrowUpRight } from 'lucide-react';
import { AdminModule, UserRole } from '../types/dashboard';
import { resolveRealisticIcon } from '../data/realisticIcons';

interface ModuleCardProps {
  module: AdminModule;
  currentUserRole: UserRole;
  isRtl: boolean;
  onOpenModule: (module: AdminModule) => void;
  onAccessDenied: (module: AdminModule) => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  module,
  currentUserRole,
  isRtl,
  onOpenModule,
  onAccessDenied,
}) => {
  const iconMedia = resolveRealisticIcon(module.iconName);
  const isAuthorized = module.allowedRoles.includes(currentUserRole);

  const handleClick = () => {
    if (isAuthorized) {
      onOpenModule(module);
    } else {
      onAccessDenied(module);
    }
  };

  const getStatusBadgeStyle = (variant: string) => {
    switch (variant) {
      case 'success':
        return 'text-emerald-800 bg-emerald-50 border-emerald-300';
      case 'warning':
        return 'text-amber-900 bg-amber-50 border-amber-300';
      case 'info':
        return 'text-[#68005F] bg-[#FFFFFF] border-[#D000A8]/25';
      case 'neutral':
      default:
        return 'text-[#111111] bg-[#FFFFFF] border-[#D000A8]/20';
    }
  };

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick();
        }
      }}
      className={`group relative flex flex-col justify-between rounded-2xl p-5 transition-all duration-200 text-start cursor-pointer border select-none ${
        isAuthorized
          ? 'bg-white border-[#D000A8]/20 shadow-xs hover:border-[#68005F] hover:shadow-lg hover:shadow-[#D000A8]/15 hover:-translate-y-1'
          : 'bg-[#FFFFFF] border-[#D000A8]/15 opacity-85 hover:opacity-100 hover:border-[#68005F]/50'
      }`}
    >
      {/* Top Header Row of Card */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          
          {/* Realistic Frameless Module Image */}
          <div className="relative">
            <div
              className={`w-13 h-13 rounded-2xl overflow-hidden flex items-center justify-center transition-all duration-200 ${
                isAuthorized
                  ? 'group-hover:scale-105'
                  : 'opacity-80'
              }`}
            >
              <img
                src={iconMedia.src}
                alt={isRtl ? module.titleAr : module.titleEn}
                loading="lazy"
                className={`w-full h-full ${iconMedia.contain ? 'object-contain' : 'object-cover rounded-2xl'}`}
              />
            </div>
            {!isAuthorized && (
              <div 
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-[#68005F] border border-[#D000A8]/35 flex items-center justify-center shadow-xs"
                title={isRtl ? 'محمي بصلاحيات الوصول' : 'Access Restricted'}
              >
                <Lock className="w-2.5 h-2.5" />
              </div>
            )}
          </div>

          {/* Module Index & Status indicator */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5 text-xs text-[#4A4A4A] font-mono tabular-nums">
              <span>#{String(module.number).padStart(2, '0')}</span>
            </div>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeStyle(
                module.statusBadge.variant
              )}`}
            >
              {isRtl ? module.statusBadge.textAr : module.statusBadge.textEn}
            </span>
          </div>
        </div>

        {/* Card Titles and Categorization */}
        <div className="space-y-1 mb-3">
          <div className="text-[11px] font-bold text-[#9B0087] uppercase tracking-wide">
            {isRtl ? module.categoryNameAr : module.categoryNameEn}
          </div>
          <h2 className="text-base font-bold text-[#68005F] group-hover:text-[#9B0087] transition-colors line-clamp-1">
            {isRtl ? module.titleAr : module.titleEn}
          </h2>
          <p className="text-xs text-[#111111] line-clamp-2 leading-relaxed">
            {isRtl ? module.descriptionAr : module.descriptionEn}
          </p>
        </div>
      </div>

      {/* Card Bottom Area: Primary KPIs & Action trigger */}
      <div className="mt-4 pt-3 border-t border-[#D000A8]/12">
        
        {/* KPI metrics row */}
        <div className="flex items-center justify-between mb-3 text-xs">
          <div>
            <div className="text-sm font-extrabold text-[#68005F] tabular-nums">
              {module.kpiPrimary.value}
            </div>
            <div className="text-[10px] text-[#111111] font-medium">
              {isRtl ? module.kpiPrimary.labelAr : module.kpiPrimary.labelEn}
            </div>
          </div>

          {module.kpiSecondary && (
            <div className="text-end">
              <div className="text-sm font-extrabold text-[#111111] tabular-nums">
                {module.kpiSecondary.value}
              </div>
              <div className="text-[10px] text-[#4A4A4A] font-medium">
                {isRtl ? module.kpiSecondary.labelAr : module.kpiSecondary.labelEn}
              </div>
            </div>
          )}
        </div>

        {/* Action Button Strip */}
        <div className="flex items-center justify-between text-xs font-semibold">
          {isAuthorized ? (
            <span className="text-[#68005F] group-hover:text-[#9B0087] flex items-center gap-1 transition-colors">
              <span>{isRtl ? module.quickActionAr : module.quickActionEn}</span>
              <ArrowUpRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isRtl ? 'rotate-[-90deg]' : ''}`} />
            </span>
          ) : (
            <span className="text-[#4A4A4A] flex items-center gap-1 text-[11px]">
              <Lock className="w-3 h-3 text-[#68005F]" />
              <span>{isRtl ? 'يتطلب تصريح إداري' : 'Role restricted'}</span>
            </span>
          )}

          <span className="text-[10px] font-mono text-[#4A4A4A]">
            {isAuthorized ? (isRtl ? 'مصرح به' : 'Authorized') : (isRtl ? 'مقيد' : 'Locked')}
          </span>
        </div>
      </div>
    </div>
  );
};
