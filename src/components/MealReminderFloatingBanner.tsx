import React, { useEffect, useRef, useState } from 'react';
import {
  AlarmClockPlus,
  ArrowLeft,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import type { FloatingMealBannerItem } from '../services/smartNotificationsService';
import type { ExtendedAppRoute } from './phase1/MobileHeader';

interface MealReminderFloatingBannerProps {
  items: FloatingMealBannerItem[];
  lang: LanguageCode;
  onConfirm: (item: FloatingMealBannerItem) => void;
  onSnooze: (item: FloatingMealBannerItem, minutes: number) => void;
  onDismiss: (item: FloatingMealBannerItem) => void;
  onOpenRoute: (route: ExtendedAppRoute, item: FloatingMealBannerItem) => void;
}

const SNOOZE_OPTIONS = [
  { minutes: 10, labelAr: '10 د', labelEn: '10m' },
  { minutes: 15, labelAr: '15 د', labelEn: '15m' },
  { minutes: 30, labelAr: '30 د', labelEn: '30m' },
  { minutes: 60, labelAr: 'ساعة', labelEn: '1h' },
] as const;

export const MealReminderFloatingBanner: React.FC<MealReminderFloatingBannerProps> = ({
  items,
  lang,
  onConfirm,
  onSnooze,
  onDismiss,
  onOpenRoute,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;
  const activeItem = items[0] || null;
  const [snoozePickerOpen, setSnoozePickerOpen] = useState(false);

  // Touch swipe-up-to-dismiss support
  const touchStartYRef = useRef<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  useEffect(() => {
    setSnoozePickerOpen(false);
    setDragOffsetY(0);
  }, [activeItem?.id]);

  if (!activeItem) return null;

  const title = isRtl ? activeItem.titleAr : activeItem.titleEn;
  const body = isRtl ? activeItem.bodyAr : activeItem.bodyEn;
  const badge = isRtl ? activeItem.badgeAr : activeItem.badgeEn;

  const resolveThumb = (item: FloatingMealBannerItem): string => {
    if (item.sourceType === 'factory_delivery') return REAL_ICON_IMAGES.factory;
    if (item.slotId === 'breakfast' || item.slotId === 'dinner') {
      return REAL_ICON_IMAGES.basitHealthy;
    }
    if (item.sourceType === 'custom_reminder') return REAL_ICON_IMAGES.proCateringBuffet;
    return REAL_ICON_IMAGES.basitMeals;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    if (dy < 0) {
      setDragOffsetY(Math.max(dy, -100));
    }
  };

  const handleTouchEnd = () => {
    if (dragOffsetY <= -48) {
      onDismiss(activeItem);
    }
    touchStartYRef.current = null;
    setDragOffsetY(0);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="alertdialog"
      aria-live="assertive"
      aria-label={title}
      className="fixed top-[calc(env(safe-area-inset-top,0px)+10px)] inset-x-0 mx-auto max-w-[444px] px-3 z-[70] pointer-events-none"
    >
      <div
        key={activeItem.id}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={
          dragOffsetY < 0
            ? {
                transform: `translate3d(0, ${dragOffsetY}px, 0)`,
                opacity: Math.max(0.35, 1 + dragOffsetY / 110),
              }
            : undefined
        }
        className="pointer-events-auto basit-floating-banner-in relative rounded-[24px] bg-[#FFFFFF] border border-[#D000A8]/35 shadow-[0_20px_46px_-12px_rgba(74,0,79,0.32),0_4px_14px_-4px_rgba(208,0,168,0.16)] overflow-hidden text-[#111111]"
      >
        {/* Crisp Magenta-to-Gold Accent Rail */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#4A004F] via-[#D000A8] to-[#F5B335]"
        />

        <div className="p-3.5 space-y-3">
          {/* Header row: Meal thumbnail + Title + Time + Queue Counter + Close */}
          <div className="flex items-start gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 shadow-xs shrink-0 overflow-hidden flex items-center justify-center p-1">
              <img
                src={resolveThumb(activeItem)}
                alt={title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -end-0.5 w-4.5 h-4.5 rounded-full bg-[#D000A8] border-2 border-[#FFFFFF] text-white flex items-center justify-center"
              >
                <BellRing className="w-2.5 h-2.5" />
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[10.5px] font-black text-[#D000A8] truncate">
                    {badge}
                  </span>
                  {activeItem.isSnoozeWakeup && (
                    <span className="text-[10px] font-black text-[#C88C16] whitespace-nowrap">
                      · {isRtl ? 'بعد التأجيل' : 'Snoozed'}
                    </span>
                  )}
                  {items.length > 1 && (
                    <span className="text-[10px] font-black text-[#68005F] tabular-nums whitespace-nowrap">
                      · 1/{items.length}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDismiss(activeItem)}
                  aria-label={isRtl ? 'إغلاق الإشعار' : 'Dismiss reminder'}
                  className="w-7 h-7 rounded-full bg-[#FFFFFF] hover:bg-[#D000A8]/8 text-[#68005F] border border-[#68005F]/15 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenRoute(activeItem.targetRoute, activeItem)}
                className="w-full text-start group cursor-pointer"
              >
                <h3 className="text-[13.5px] font-black text-[#4A004F] leading-snug group-hover:text-[#D000A8] transition-colors">
                  {title}
                </h3>
                <p className="text-[11.5px] font-semibold text-[#111111]/80 leading-relaxed line-clamp-2 mt-0.5">
                  {body}
                </p>
              </button>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#68005F] tabular-nums">
                  <Clock className="w-3 h-3 text-[#C88C16]" />
                  <span>{activeItem.timeLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenRoute(activeItem.targetRoute, activeItem)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-black text-[#D000A8] hover:text-[#68005F] cursor-pointer"
                >
                  <span>{isRtl ? 'فتح الوجبة' : 'Open'}</span>
                  <NavArrow className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Instant Actions: Confirm Now + Snooze */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onConfirm(activeItem)}
              className="min-h-[42px] px-3 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'تأكيد فوري' : 'Confirm Now'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSnoozePickerOpen((prev) => !prev)}
              aria-expanded={snoozePickerOpen}
              className={`min-h-[42px] px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] ${
                snoozePickerOpen
                  ? 'bg-[#68005F] text-white border-[#68005F]'
                  : 'bg-[#FFFFFF] text-[#68005F] border-[#D000A8]/35 hover:border-[#D000A8]'
              }`}
            >
              <AlarmClockPlus className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'تأجيل' : 'Snooze'}</span>
            </button>
          </div>

          {/* Compact Inline Snooze Duration Row */}
          {snoozePickerOpen && (
            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {SNOOZE_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => onSnooze(activeItem, opt.minutes)}
                  className="min-h-[36px] px-2 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/30 hover:bg-[#D000A8] hover:text-white hover:border-[#D000A8] text-[#68005F] text-[11px] font-black tabular-nums cursor-pointer transition-colors active:scale-95"
                >
                  {isRtl ? opt.labelAr : opt.labelEn}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
