import React, { useMemo, useState } from 'react';
import {
  Clock,
  ShieldCheck,
  FileText,
  ShoppingCart,
  Volume2,
  VolumeX,
  Radio,
  Square,
} from 'lucide-react';
import {
  EIGHT_CATERING_MENUS,
  type CentralKitchenId,
  type LanguageCode,
  type OrganizedCateringMenu,
} from '../../data/phase1Data';
import { CATERING_MEAL_PACKAGES } from '../../data/freshWorldData';
import factoryHeroImg from '../../assets/images/sector_factory_system_1795835811281.jpg';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';
import type { Phase1CartItem } from '../Phase1CartDrawer';
import {
  buildFactoryVoiceAnnouncementText,
  computeFactoryShiftCountdowns,
  readFactoryCustomTimes,
  stopFactoryVoiceAlert,
  triggerFactoryVoiceAnnouncement,
  writeFactoryCustomTimes,
  type FactoryShiftScheduleItem,
} from '../../utils/factoryVoiceAlerts';
import {
  formatCountdownAr,
  formatCountdownEn,
} from '../../services/smartNotificationsService';

export type FactoryTab = 'lines' | 'shifts';

export interface FactoryVoiceAlertPayload {
  shiftNameAr: string;
  shiftNameEn: string;
  deliveryTime: string;
  gateOrFactory?: string;
  mealCount?: string;
  customMessage?: string;
  persistReminder?: boolean;
}

interface FactorySystemSectorViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  activeTab?: FactoryTab;
  onTabChange?: (tab: FactoryTab) => void;
  onSelectKitchen: (id: CentralKitchenId) => void;
  onSelectMenu: (menu: OrganizedCateringMenu) => void;
  onRequestFactoryQuote: () => void;
  onOpenOperationsOrder?: () => void;
  onAddToCart: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  factoryVoiceEnabled?: boolean;
  factoryLeadMinutesBefore?: number;
  onToggleFactoryVoice?: (enabled: boolean) => Promise<void> | void;
  onSendFactoryVoiceAlert?: (payload: FactoryVoiceAlertPayload) => Promise<void> | void;
}

const KITCHEN_PREP_VIDEO_SRC =
  '/assets/aistudio/AQP2g7nlqo40Rcg_zgkI0HECnJRJ5tE02FKgJ3Xjdl4iP4WHSnL-1KYEGG8GLMJE0CdcgTHV6AmlpWhuoAcV3U7wNghVijE7oltyhaM9zFDpzQ_88bd9bb9.mp4';

export const FactorySystemSectorView: React.FC<FactorySystemSectorViewProps> = ({
  lang,
  currencyLabel,
  activeTab: controlledTab,
  onTabChange,
  onSelectMenu,
  onRequestFactoryQuote,
  onOpenOperationsOrder,
  onAddToCart,
  factoryVoiceEnabled = true,
  factoryLeadMinutesBefore = 20,
  onToggleFactoryVoice,
  onSendFactoryVoiceAlert,
}) => {
  const isRtl = lang === 'ar';
  const [internalTab, setInternalTab] = useState<FactoryTab>('lines');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: FactoryTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const [customShiftTimes, setCustomShiftTimes] = useState<
    Partial<Record<FactoryShiftScheduleItem['shiftId'], string>>
  >(() => readFactoryCustomTimes());
  const [selectedShiftId, setSelectedShiftId] =
    useState<FactoryShiftScheduleItem['shiftId']>('shift_midday');
  const [plantGateInput, setPlantGateInput] = useState('');
  const [mealCountInput, setMealCountInput] = useState('');
  const [customVoiceNote, setCustomVoiceNote] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const shiftCountdowns = useMemo(
    () => computeFactoryShiftCountdowns(factoryLeadMinutesBefore, new Date()),
    [factoryLeadMinutesBefore, customShiftTimes]
  );

  const workersMenu = useMemo(
    () =>
      EIGHT_CATERING_MENUS.find((m) => m.id === 'menu_workers') ||
      EIGHT_CATERING_MENUS[0],
    []
  );

  const factoryMealPacks = useMemo(
    () => CATERING_MEAL_PACKAGES.filter((p) => p.segment === 'factory'),
    []
  );

  const dispatchVoicePayload = async (payload: FactoryVoiceAlertPayload) => {
    setIsSpeaking(true);
    if (onSendFactoryVoiceAlert) {
      await onSendFactoryVoiceAlert(payload);
      window.setTimeout(() => setIsSpeaking(false), 4500);
      return;
    }
    const text = buildFactoryVoiceAnnouncementText({
      lang,
      shiftName: isRtl ? payload.shiftNameAr : payload.shiftNameEn,
      deliveryTime: payload.deliveryTime,
      gateOrFactory: payload.gateOrFactory,
      mealCount: payload.mealCount,
      customMessage: payload.customMessage,
    });
    triggerFactoryVoiceAnnouncement({
      lang,
      message: text,
      forceSpeak: true,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleUpdateShiftTime = (
    shiftId: FactoryShiftScheduleItem['shiftId'],
    newTime: string
  ) => {
    if (!newTime) return;
    const next = { ...customShiftTimes, [shiftId]: newTime };
    setCustomShiftTimes(next);
    writeFactoryCustomTimes(next);
  };

  const selectedShift =
    shiftCountdowns.find((s) => s.shiftId === selectedShiftId) || shiftCountdowns[0];

  return (
    <div className="space-y-6 pb-8">
      {/* BENTO TOP STAGE: Factory Hero (7 cols) + Live Central Kitchen Video (5 cols) on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section data-no-islamic className="lg:col-span-7 basit-bento-card flex flex-col">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#38003C] relative">
            <img
              src={factoryHeroImg}
              alt={isRtl ? 'نظام المصانع والإعاشة الصناعية' : 'Factory System'}
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFD966]">
                <span className="font-latin tracking-wide">FACTORY SYSTEM</span>
                <span aria-hidden="true">·</span>
                <span>{isRtl ? 'تغذية خطوط الإنتاج' : 'Industrial Catering'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black leading-tight text-white">
                {isRtl ? 'نظام المصانع والورديات' : 'Factory Shifts System'}
              </h2>
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-white flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRequestFactoryQuote}
              className="min-h-[44px] px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <FileText className="w-4 h-4 text-white" />
              <span>{isRtl ? 'طلب تعاقد مصنع / شركة' : 'Request Factory Contract'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMenu(workersMenu)}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#FAF9F6]/80 text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isRtl ? 'استعراض منيو العمالة' : 'View Workforce Menu'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('shifts');
                if (selectedShift) {
                  void dispatchVoicePayload({
                    shiftNameAr: selectedShift.nameAr,
                    shiftNameEn: selectedShift.nameEn,
                    deliveryTime: selectedShift.deliveryTime,
                    gateOrFactory: isRtl ? selectedShift.defaultGateAr : selectedShift.defaultGateEn,
                  });
                }
              }}
              className="min-h-[44px] px-4 py-2 rounded-full bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C] text-xs font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>{isRtl ? 'تنبيه صوتي فوري للوردية' : 'Instant Voice Dispatch'}</span>
            </button>
            {onOpenOperationsOrder && (
              <button
                type="button"
                onClick={onOpenOperationsOrder}
                className="min-h-[44px] px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>{isRtl ? 'أمر التشغيل النهائي' : 'Final Operating Order'}</span>
              </button>
            )}
          </div>
        </section>

        {/* Live Central Kitchen Preparation Video Intro */}
        <section data-no-islamic className="lg:col-span-5 rounded-[26px] overflow-hidden bg-black shadow-[0_18px_38px_-14px_rgba(74,0,79,0.28)] relative aspect-[16/9] lg:aspect-auto lg:min-h-[280px]">
          <video
            src={KITCHEN_PREP_VIDEO_SRC}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            poster={factoryHeroImg}
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute top-3.5 start-3.5 z-10">
            <div className="px-3 py-1 rounded-full bg-white/95 text-[#68005F] text-[10.5px] font-black inline-flex items-center gap-1 shadow-sm">
              <span>{isRtl ? 'تجهيز وتوريد الوجبات — المطبخ المركزي' : 'Central Kitchen Meal Prep'}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="basit-bento-card grid grid-cols-2 gap-2 p-2">
        {(
          [
            { id: 'lines', label: isRtl ? 'الوجبات' : 'Meal Packs' },
            { id: 'shifts', label: isRtl ? 'الورديات والتنبيهات الصوتية' : 'Shifts & Voice Alerts' },
          ] as { id: FactoryTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[46px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer text-center leading-tight ${
              activeTab === tab.id
                ? 'basit-glass-btn-primary text-white shadow-xs'
                : 'bg-[#FFFFFF] text-[#111111] hover:text-[#68005F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Meal Packs & Workforce Menu */}
      {activeTab === 'lines' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {factoryMealPacks.map((pack) => (
              <div
                key={pack.id}
                className="basit-bento-card flex flex-col justify-between"
              >
                <div className="aspect-[16/10] bg-[#FFFFFF] overflow-hidden">
                  <img
                    src={pack.imageUrl}
                    alt={isRtl ? pack.nameAr : pack.nameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-[#9B0087]">
                      {isRtl ? pack.unitAr : pack.unitEn}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-[#68005F]">
                      {isRtl ? pack.nameAr : pack.nameEn}
                    </h3>
                    <p className="text-xs text-[#111111]/85 leading-relaxed">
                      {isRtl ? pack.subtitleAr : pack.subtitleEn}
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-between gap-3">
                    <span className="text-base font-black text-[#68005F] tabular-nums">
                      {pack.priceEgp} {currencyLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAddToCart({
                          id: pack.id,
                          nameAr: pack.nameAr,
                          nameEn: pack.nameEn,
                          kitchenNameAr: 'نظام المصانع · باسط',
                          kitchenNameEn: 'BASIT Factory System',
                          approvedPrice: pack.priceEgp,
                          imageUrl: pack.imageUrl,
                        })
                      }
                      className="min-h-[44px] px-4 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4 text-white" />
                      <span>{isRtl ? 'إضافة للسلة' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="basit-bento-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-[#68005F] flex items-center gap-2.5">
                <img
                  src={REAL_ICON_IMAGES.basitMeals}
                  alt={workersMenu.titleAr}
                  className="w-6 h-6 object-contain shrink-0"
                />
                <span>{workersMenu.titleAr}</span>
              </h3>
              <span className="text-[11px] font-bold text-[#4A4A4A]">
                {workersMenu.clientTierNoteAr}
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-semibold text-[#111111]">
              {workersMenu.sampleDishesAr.map((dish) => (
                <li key={dish} className="p-3 rounded-2xl bg-[#FFFFFF] flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#68005F] shrink-0" />
                  <span>{dish}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Factory Shift Schedule + Instant Voice Delivery Alerts Hub */}
      {activeTab === 'shifts' && (
        <div className="space-y-5">
          {/* Voice Alert Header & Live Toggle Bento Card */}
          <section className="rounded-[28px] bg-gradient-to-br from-[#38003C] via-[#68005F] to-[#9B0087] p-5 text-white shadow-[0_18px_38px_-14px_rgba(74,0,79,0.42)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5 text-[#FFD966]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black text-white">
                    {isRtl
                      ? 'التنبيهات الصوتية الفورية لمواعيد تسليم وجبات المصانع'
                      : 'Instant Factory Meal Delivery Voice Alerts'}
                  </h3>
                  <p className="text-[11px] font-semibold text-white/85">
                    {isRtl
                      ? `تنبيه صوتي تلقائي بالعربية قبل كل وردية بـ ${factoryLeadMinutesBefore} دقيقة أو بث فوري للبوابة`
                      : `Automated spoken delivery dispatch ${factoryLeadMinutesBefore}m prior or instant gate broadcast`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={() => {
                      stopFactoryVoiceAlert();
                      setIsSpeaking(false);
                    }}
                    className="min-h-[38px] px-3 rounded-full bg-rose-600 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-white" />
                    <span>{isRtl ? 'إيقاف الصوت' : 'Stop'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onToggleFactoryVoice?.(!factoryVoiceEnabled)}
                  className={`min-h-[40px] px-3.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    factoryVoiceEnabled
                      ? 'bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C]'
                      : 'bg-white/15 text-white'
                  }`}
                >
                  {factoryVoiceEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <span>
                    {factoryVoiceEnabled
                      ? isRtl
                        ? 'التنبيه الصوتي مفعّل'
                        : 'Voice Active'
                      : isRtl
                        ? 'التنبيه الصوتي متوقف'
                        : 'Voice Muted'}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Horizontal Carousel / 3-Col Bento Grid of Shifts with Instant Broadcast */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-sm sm:text-base font-black text-[#68005F] flex items-center gap-2">
                <img
                  src={REAL_ICON_IMAGES.deliveryVan}
                  alt={isRtl ? 'مواعيد تسليم الورديات' : 'Shift Delivery Schedule'}
                  className="w-6 h-6 object-contain shrink-0"
                />
                <span>{isRtl ? 'مواعيد تسليم وجبات الورديات والتنبيه الفوري' : 'Shift Meal Delivery Slots'}</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {shiftCountdowns.map((shift) => (
                <div
                  key={shift.shiftId}
                  className="basit-bento-card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-black tabular-nums ${
                          shift.isDueNow
                            ? 'bg-[#D000A8]/12 text-[#9B0087]'
                            : 'bg-[#FFFFFF] text-[#68005F]'
                        }`}
                      >
                        {isRtl
                          ? formatCountdownAr(shift.minutesUntil)
                          : formatCountdownEn(shift.minutesUntil)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-black text-[#68005F] tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{shift.deliveryTime}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-[#68005F]">
                      {isRtl ? shift.nameAr : shift.nameEn}
                    </h4>
                    <p className="text-xs text-[#111111]/85 leading-relaxed">
                      {isRtl ? shift.focusAr : shift.focusEn}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFFFF] px-3 py-2">
                      <label className="text-[11px] font-bold text-[#68005F]">
                        {isRtl ? 'تعديل ساعة التسليم' : 'Delivery Time'}
                      </label>
                      <input
                        type="time"
                        value={shift.deliveryTime}
                        onChange={(e) => handleUpdateShiftTime(shift.shiftId, e.target.value)}
                        aria-label={isRtl ? shift.nameAr : shift.nameEn}
                        className="h-8 px-2 rounded-xl bg-white text-xs font-black text-[#111111] focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void dispatchVoicePayload({
                          shiftNameAr: shift.nameAr,
                          shiftNameEn: shift.nameEn,
                          deliveryTime: shift.deliveryTime,
                          gateOrFactory: isRtl ? shift.defaultGateAr : shift.defaultGateEn,
                        })
                      }
                      className="w-full min-h-[42px] px-4 rounded-full basit-glass-btn-primary text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Volume2 className="w-4 h-4 text-white" />
                      <span>{isRtl ? 'إرسال تنبيه صوتي فوري' : 'Send Instant Voice Alert'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Custom Plant Gate Instant Voice Alert Composer */}
          <section className="basit-bento-card p-5 space-y-4">
            <div className="space-y-0.5">
              <h3 className="text-sm sm:text-base font-black text-[#68005F]">
                {isRtl
                  ? 'إرسال تنبيه صوتي مخصص لبوابة المصنع'
                  : 'Custom Plant Gate Voice Broadcast'}
              </h3>
              <p className="text-xs text-[#111111]/80">
                {isRtl
                  ? 'حدد الوردية أو البوابة وعدد الوجبات لإصدار نداء صوتي فوري وجدولته في مركز الإشعارات.'
                  : 'Select shift, plant gate, and meal count to broadcast a voice announcement now.'}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedShift) return;
                void dispatchVoicePayload({
                  shiftNameAr: selectedShift.nameAr,
                  shiftNameEn: selectedShift.nameEn,
                  deliveryTime: selectedShift.deliveryTime,
                  gateOrFactory: plantGateInput.trim() || undefined,
                  mealCount: mealCountInput.trim() || undefined,
                  customMessage: customVoiceNote.trim() || undefined,
                  persistReminder: true,
                });
                setCustomVoiceNote('');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <select
                value={selectedShiftId}
                onChange={(e) =>
                  setSelectedShiftId(e.target.value as FactoryShiftScheduleItem['shiftId'])
                }
                aria-label={isRtl ? 'الوردية' : 'Shift'}
                className="min-h-[44px] px-3 rounded-2xl bg-[#FFFFFF] text-xs font-black text-[#111111] focus:outline-none"
              >
                {shiftCountdowns.map((s) => (
                  <option key={s.shiftId} value={s.shiftId}>
                    {isRtl ? `${s.nameAr} (${s.deliveryTime})` : `${s.nameEn} (${s.deliveryTime})`}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={plantGateInput}
                onChange={(e) => setPlantGateInput(e.target.value)}
                placeholder={isRtl ? 'اسم المصنع / بوابة الاستلام' : 'Plant / Receiving Gate'}
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] placeholder:text-[#737373] focus:outline-none"
              />

              <input
                type="text"
                value={mealCountInput}
                onChange={(e) => setMealCountInput(e.target.value)}
                placeholder={isRtl ? 'عدد الوجبات (مثال: 350)' : 'Meal count (e.g. 350)'}
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] placeholder:text-[#737373] focus:outline-none"
              />

              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-full basit-glass-btn-primary text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Radio className="w-4 h-4 text-[#FFD966]" />
                <span>{isRtl ? 'بث تنبيه صوتي فوري' : 'Broadcast Voice Alert'}</span>
              </button>

              <input
                type="text"
                value={customVoiceNote}
                onChange={(e) => setCustomVoiceNote(e.target.value)}
                placeholder={
                  isRtl
                    ? 'رسالة صوتية إضافية اختيارية (مثال: سيارة التوريد وصلت بوابة 3)...'
                    : 'Optional custom spoken note (e.g. Delivery truck arrived at Gate 3)...'
                }
                className="sm:col-span-2 lg:col-span-4 min-h-[44px] px-3.5 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] placeholder:text-[#737373] focus:outline-none"
              />
            </form>
          </section>
        </div>
      )}
    </div>
  );
};
