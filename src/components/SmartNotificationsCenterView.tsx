import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Radio,
  X,
  ArrowLeft,
  ArrowRight,
  AlarmClockPlus,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import type { ExtendedAppRoute } from './phase1/MobileHeader';
import type { FactoryVoiceAlertPayload } from './phase1/FactorySystemSectorView';
import type { NotificationStatus } from '../types/faydEcosystem';
import {
  computeDailyMealSlots,
  computeMinutesUntilReminder,
  formatCountdownAr,
  formatCountdownEn,
  getTodayDateStr,
  getTomorrowDateStr,
  type MealReminderSettings,
  type SmartAlertItem,
  type SmartCateringReminder,
  type SmartReminderKind,
} from '../services/smartNotificationsService';
import {
  computeFactoryShiftCountdowns,
  triggerFactoryVoiceAnnouncement,
} from '../utils/factoryVoiceAlerts';

export interface SmartNotificationsCenterViewProps {
  lang: LanguageCode;
  isAuthenticated: boolean;
  settings: MealReminderSettings;
  customReminders: SmartCateringReminder[];
  alerts: SmartAlertItem[];
  browserPushState: NotificationPermission | 'unsupported';
  onSaveSettings: (next: MealReminderSettings) => Promise<void>;
  onCreateReminder: (input: {
    kind: SmartReminderKind;
    titleAr: string;
    titleEn?: string;
    notes?: string;
    scheduledDate?: string;
    scheduledTime?: string;
    repeatDaily?: boolean;
    targetRoute?: ExtendedAppRoute;
  }) => Promise<void>;
  onSnoozeReminder: (reminderId: string, minutes?: number) => Promise<void>;
  onCompleteReminder: (reminderId: string) => Promise<void>;
  onDeleteReminder: (reminderId: string) => Promise<void>;
  onDismissAlert: (alertId: string) => void;
  onMarkFirestoreNotifStatus: (notifId: string, status: NotificationStatus) => Promise<void>;
  onEnableBrowserPush: () => Promise<void>;
  onTestSmartAlert: () => void;
  onSendFactoryVoiceAlert?: (payload: FactoryVoiceAlertPayload) => Promise<void>;
  onToggleFactoryVoice?: (enabled: boolean) => Promise<void>;
  onNavigate: (route: ExtendedAppRoute) => void;
  onOpenAuthGate: () => void;
  onBackHome: () => void;
}

type CenterTab = 'alerts' | 'schedule' | 'catering';

export const SmartNotificationsCenterView: React.FC<SmartNotificationsCenterViewProps> = ({
  lang,
  isAuthenticated,
  settings,
  customReminders,
  alerts,
  browserPushState,
  onSaveSettings,
  onCreateReminder,
  onSnoozeReminder,
  onCompleteReminder,
  onDeleteReminder,
  onDismissAlert,
  onMarkFirestoreNotifStatus,
  onEnableBrowserPush,
  onTestSmartAlert,
  onSendFactoryVoiceAlert,
  onToggleFactoryVoice,
  onNavigate,
  onOpenAuthGate,
  onBackHome,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<CenterTab>('alerts');
  const [draftSettings, setDraftSettings] = useState<MealReminderSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Create custom catering reminder state
  const [remKind, setRemKind] = useState<SmartReminderKind>('catering_order');
  const [remTitle, setRemTitle] = useState('');
  const [remNotes, setRemNotes] = useState('');
  const [remDate, setRemDate] = useState(() => getTomorrowDateStr());
  const [remTime, setRemTime] = useState('12:00');
  const [remRepeatDaily, setRemRepeatDaily] = useState(false);
  const [remTargetRoute, setRemTargetRoute] = useState<ExtendedAppRoute>('orders');
  const [creatingReminder, setCreatingReminder] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const liveMealSlots = useMemo(
    () => computeDailyMealSlots(draftSettings, new Date()),
    [draftSettings]
  );

  const factoryShifts = useMemo(
    () => computeFactoryShiftCountdowns(draftSettings.factoryLeadMinutesBefore, new Date()),
    [draftSettings.factoryLeadMinutesBefore]
  );

  const urgentCount = useMemo(
    () => alerts.filter((a) => a.urgency === 'urgent').length,
    [alerts]
  );

  const activeCustomCount = useMemo(
    () => customReminders.filter((r) => r.status !== 'completed').length,
    [customReminders]
  );

  const handlePersistSettings = async () => {
    setSavingSettings(true);
    try {
      await onSaveSettings(draftSettings);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (remTitle.trim().length < 2) return;
    setCreatingReminder(true);
    try {
      await onCreateReminder({
        kind: remKind,
        titleAr: remTitle.trim(),
        titleEn: remTitle.trim(),
        notes: remNotes.trim(),
        scheduledDate: remDate || getTodayDateStr(),
        scheduledTime: remTime || '12:00',
        repeatDaily: remRepeatDaily,
        targetRoute: remTargetRoute,
      });
      setRemTitle('');
      setRemNotes('');
      setRemRepeatDaily(false);
    } finally {
      setCreatingReminder(false);
    }
  };

  const applyPreset = (preset: {
    kind: SmartReminderKind;
    titleAr: string;
    titleEn: string;
    notesAr: string;
    notesEn: string;
    time: string;
    repeatDaily: boolean;
    targetRoute: ExtendedAppRoute;
  }) => {
    setRemKind(preset.kind);
    setRemTitle(isRtl ? preset.titleAr : preset.titleEn);
    setRemNotes(isRtl ? preset.notesAr : preset.notesEn);
    setRemTime(preset.time);
    setRemRepeatDaily(preset.repeatDaily);
    setRemTargetRoute(preset.targetRoute);
  };

  const resolveAlertImage = (alert: SmartAlertItem): string => {
    if (alert.sourceType === 'meal_slot') return REAL_ICON_IMAGES.basitMeals;
    if (alert.sourceType === 'factory_delivery') return REAL_ICON_IMAGES.factory;
    if (alert.sourceType === 'cart_reminder') return REAL_ICON_IMAGES.basitHealthy;
    if (alert.sourceType === 'catering_rfq') return REAL_ICON_IMAGES.corporateContract;
    if (alert.sourceType === 'custom_reminder') {
      return alert.kind === 'factory_shift'
        ? REAL_ICON_IMAGES.deliveryVan
        : REAL_ICON_IMAGES.proCateringBuffet;
    }
    return REAL_ICON_IMAGES.rewardsGift;
  };

  return (
    <div className="space-y-6 pb-8 text-[#111111]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* BENTO HERO HEADER + FACTORY INSTANT VOICE SPOTLIGHT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 basit-bento-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-black text-[#D000A8]">
                {isRtl ? 'تنبيهات مجدولة وصوتية تلقائياً' : 'Automated Voice & Meal Alerts'}
              </div>
              <h2 className="text-lg font-black text-[#68005F] leading-snug">
                {isRtl ? 'نظام الإشعارات والتذكيرات الذكي' : 'Smart Notifications & Reminders'}
              </h2>
            </div>
            <img
              src={REAL_ICON_IMAGES.rewardsGift}
              alt={isRtl ? 'الإشعارات الذكية' : 'Smart Notifications'}
              referrerPolicy="no-referrer"
              className="w-13 h-13 object-contain shrink-0"
            />
          </div>

          {/* Summary Bento Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[#FFFFFF] p-3">
              <div className="text-lg font-black text-[#68005F] tabular-nums">{alerts.length}</div>
              <div className="text-[11px] font-bold text-[#111111] leading-snug">
                {isRtl ? 'تنبيهات نشطة' : 'Active Alerts'}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFFFFF] p-3">
              <div className="text-lg font-black text-[#D000A8] tabular-nums">{urgentCount}</div>
              <div className="text-[11px] font-bold text-[#111111] leading-snug">
                {isRtl ? 'مواعيد قريبة الآن' : 'Due Soon'}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFFFFF] p-3">
              <div className="text-lg font-black text-[#68005F] tabular-nums">
                {activeCustomCount}
              </div>
              <div className="text-[11px] font-bold text-[#111111] leading-snug">
                {isRtl ? 'طلبات مجدولة' : 'Scheduled Orders'}
              </div>
            </div>
          </div>

          {/* Push Permission + Quick Voice Test */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <BellRing className="w-4 h-4 text-[#D000A8] shrink-0" />
              <span className="text-[11.5px] font-bold text-[#111111]">
                {browserPushState === 'granted'
                  ? isRtl
                    ? 'إشعارات المتصفح الفورية مفعّلة'
                    : 'Browser push alerts enabled'
                  : browserPushState === 'denied'
                    ? isRtl
                      ? 'تعمل التنبيهات الصوتية وداخل التطبيق مباشرة'
                      : 'Voice & in-app alerts active'
                    : isRtl
                      ? 'فعّل إشعارات المتصفح للتنبيه قبل الوجبات'
                      : 'Enable browser alerts before meals'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {browserPushState !== 'granted' && browserPushState !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void onEnableBrowserPush()}
                  className="min-h-[38px] px-3.5 rounded-full basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer"
                >
                  {isRtl ? 'تفعيل الإشعارات' : 'Enable Push'}
                </button>
              )}
              <button
                type="button"
                onClick={onTestSmartAlert}
                className="min-h-[38px] px-3.5 rounded-full bg-[#FFFFFF] text-[#68005F] text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#D000A8]" />
                <span>{isRtl ? 'تجربة تنبيه صوتي' : 'Test Voice Alert'}</span>
              </button>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="rounded-2xl bg-[#FFFFFF] px-4 py-3 flex items-center justify-between gap-2.5">
              <span className="text-[11px] font-bold text-[#111111] leading-snug">
                {isRtl
                  ? 'تُحفظ تذكيراتك محلياً الآن — سجّل الدخول لمزامنتها عبر الأجهزة.'
                  : 'Saved locally now — sign in to sync reminders across devices.'}
              </span>
              <button
                type="button"
                onClick={onOpenAuthGate}
                className="px-3 py-1.5 rounded-full bg-white text-[#68005F] text-[11px] font-black shrink-0 cursor-pointer shadow-xs"
              >
                {isRtl ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            </div>
          )}
        </section>

        {/* FACTORY VOICE DELIVERY DISPATCH BENTO SPOTLIGHT */}
        <section className="lg:col-span-5 rounded-[28px] bg-gradient-to-br from-[#38003C] via-[#68005F] to-[#9B0087] p-5 text-white shadow-[0_18px_38px_-14px_rgba(74,0,79,0.42)] flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-[10.5px] font-black text-[#FFD966] flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span>{isRtl ? 'إعاشة المصانع الفورية' : 'Factory Shift Voice Dispatch'}</span>
              </div>
              <h3 className="text-base font-black text-white leading-snug">
                {isRtl ? 'التنبيهات الصوتية لمواعيد تسليم المصانع' : 'Factory Delivery Voice Alerts'}
              </h3>
              <p className="text-[11px] font-medium text-white/85">
                {isRtl
                  ? 'إرسال فوري أو تلقائي قبل كل وردية بـ ' + `${settings.factoryLeadMinutesBefore} دقيقة`
                  : `Auto & 1-tap spoken alerts ${settings.factoryLeadMinutesBefore}m prior`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onToggleFactoryVoice?.(!settings.factoryVoiceAlertsEnabled)}
              aria-label={isRtl ? 'تبديل الصوت' : 'Toggle voice'}
              className={`min-h-[38px] px-3 rounded-full text-[11px] font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                settings.factoryVoiceAlertsEnabled
                  ? 'bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C]'
                  : 'bg-white/15 text-white'
              }`}
            >
              {settings.factoryVoiceAlertsEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{settings.factoryVoiceAlertsEnabled ? (isRtl ? 'مفعّل' : 'ON') : isRtl ? 'صامت' : 'Muted'}</span>
            </button>
          </div>

          {/* Quick 1-Tap Instant Shift Voice Broadcast Buttons */}
          <div className="space-y-2">
            {factoryShifts.map((shift) => (
              <button
                key={shift.shiftId}
                type="button"
                onClick={() =>
                  void onSendFactoryVoiceAlert?.({
                    shiftNameAr: shift.nameAr,
                    shiftNameEn: shift.nameEn,
                    deliveryTime: shift.deliveryTime,
                    gateOrFactory: isRtl ? shift.defaultGateAr : shift.defaultGateEn,
                  })
                }
                className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl bg-white/12 hover:bg-white/20 backdrop-blur-sm flex items-center justify-between gap-2 text-start cursor-pointer transition-all"
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-white truncate">
                    {isRtl ? shift.nameAr : shift.nameEn}
                  </div>
                  <div className="text-[10px] font-bold text-[#FFD966] tabular-nums">
                    {shift.deliveryTime} · {isRtl ? formatCountdownAr(shift.minutesUntil) : formatCountdownEn(shift.minutesUntil)}
                  </div>
                </div>
                <span className="shrink-0 w-8 h-8 rounded-full bg-white text-[#68005F] flex items-center justify-center shadow-xs">
                  <Volume2 className="w-4 h-4" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* EDGE-TO-EDGE BENTO SECTION SWITCHER */}
      <div
        role="tablist"
        aria-label={isRtl ? 'أقسام نظام الإشعارات' : 'Notifications sections'}
        className="basit-bento-card grid grid-cols-3 gap-2 p-2"
      >
        {(
          [
            { id: 'alerts', labelAr: 'التنبيهات القادمة', labelEn: 'Upcoming' },
            { id: 'schedule', labelAr: 'الوجبات والمصانع', labelEn: 'Daily & Factory' },
            { id: 'catering', labelAr: 'جدولة إعاشة', labelEn: 'Schedule Order' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-2.5 rounded-2xl text-xs font-black cursor-pointer transition-all text-center ${
                active
                  ? 'basit-glass-btn-primary text-white shadow-xs'
                  : 'bg-[#FFFFFF] text-[#111111] hover:text-[#68005F]'
              }`}
            >
              {isRtl ? tab.labelAr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* TAB 1: UPCOMING ALERTS FEED (BENTO GRID) */}
      {activeTab === 'alerts' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.length === 0 ? (
            <div className="md:col-span-2 basit-bento-card p-8 text-center space-y-3">
              <img
                src={REAL_ICON_IMAGES.basitMeals}
                alt="BASIT"
                className="w-16 h-16 object-contain mx-auto"
              />
              <div className="text-base font-black text-[#68005F]">
                {isRtl ? 'لا توجد تنبيهات نشطة حالياً' : 'No active alerts right now'}
              </div>
              <p className="text-xs font-bold text-[#111111]/80">
                {isRtl
                  ? 'فعّل جدول الوجبات اليومية أو أضف موعداً لطلب إعاشة قادم.'
                  : 'Enable your daily meal schedule or add an upcoming catering reminder.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('schedule')}
                  className="min-h-[42px] px-5 rounded-full basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                >
                  {isRtl ? 'ضبط الوجبات اليومية' : 'Daily Meal Times'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('catering')}
                  className="min-h-[42px] px-5 rounded-full bg-[#FFFFFF] text-[#68005F] text-xs font-black cursor-pointer"
                >
                  {isRtl ? 'جدولة طلب إعاشة' : 'Schedule Order'}
                </button>
              </div>
            </div>
          ) : (
            alerts.map((alert) => {
              const isUrgent = alert.urgency === 'urgent';
              return (
                <article
                  key={alert.id}
                  className="basit-bento-card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={resolveAlertImage(alert)}
                      alt={isRtl ? alert.titleAr : alert.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-contain shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black inline-flex items-center gap-1 ${
                            isUrgent
                              ? 'bg-[#D000A8]/12 text-[#9B0087]'
                              : 'bg-[#FFFFFF] text-[#68005F]'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{isRtl ? alert.timeLabelAr : alert.timeLabelEn}</span>
                        </span>

                        {alert.sourceType !== 'custom_reminder' && (
                          <button
                            type="button"
                            onClick={() => onDismissAlert(alert.id)}
                            aria-label={isRtl ? 'إخفاء التنبيه' : 'Dismiss'}
                            className="w-7 h-7 rounded-full bg-[#FFFFFF] text-[#4A4A4A] hover:text-[#111111] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <h3 className="text-sm font-black text-[#68005F] leading-snug">
                        {isRtl ? alert.titleAr : alert.titleEn}
                      </h3>
                      <p className="text-xs font-semibold text-[#111111]/85 leading-relaxed">
                        {isRtl ? alert.bodyAr : alert.bodyEn}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        triggerFactoryVoiceAnnouncement({
                          lang,
                          message: isRtl
                            ? `${alert.titleAr}. ${alert.bodyAr}`
                            : `${alert.titleEn}. ${alert.bodyEn}`,
                          forceSpeak: true,
                        })
                      }
                      aria-label={isRtl ? 'تشغيل التنبيه صوتياً' : 'Play voice alert'}
                      className="min-h-[36px] px-3 rounded-full bg-[#FFFFFF] text-[#68005F] text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#D000A8]" />
                      <span>{isRtl ? 'قراءة صوتية' : 'Speak'}</span>
                    </button>

                    {alert.sourceType === 'custom_reminder' && alert.reminderId && (
                      <>
                        <button
                          type="button"
                          onClick={() => void onSnoozeReminder(alert.reminderId!, 30)}
                          className="min-h-[36px] px-3 rounded-full bg-[#FFFFFF] text-[#111111] text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <AlarmClockPlus className="w-3.5 h-3.5 text-[#D000A8]" />
                          <span>{isRtl ? 'تأجيل 30د' : 'Snooze 30m'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onCompleteReminder(alert.reminderId!)}
                          className="min-h-[36px] px-3 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isRtl ? 'تم التنفيذ' : 'Complete'}</span>
                        </button>
                      </>
                    )}

                    {alert.sourceType === 'firestore_notif' &&
                      alert.notifId &&
                      alert.notifStatus !== 'processed' && (
                        <button
                          type="button"
                          onClick={() =>
                            void onMarkFirestoreNotifStatus(
                              alert.notifId!,
                              alert.notifStatus === 'new' ? 'read' : 'processed'
                            )
                          }
                          className="min-h-[36px] px-3 rounded-full bg-[#FFFFFF] text-[#68005F] text-[11px] font-black cursor-pointer"
                        >
                          {alert.notifStatus === 'new'
                            ? isRtl
                              ? 'تحديد كمقروء'
                              : 'Mark Read'
                            : isRtl
                              ? 'تمت المعالجة'
                              : 'Mark Processed'}
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => onNavigate(alert.targetRoute)}
                      className="min-h-[36px] px-4 rounded-full basit-glass-btn-primary text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isRtl ? 'الانتقال للقسم' : 'Open Section'}</span>
                      <NavArrow className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: DAILY MEAL & FACTORY DELIVERY SCHEDULE SETTINGS */}
      {activeTab === 'schedule' && (
        <section className="basit-bento-card p-5 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={REAL_ICON_IMAGES.basitHealthy}
                alt={isRtl ? 'مواعيد الوجبات' : 'Meal Times'}
                className="w-11 h-11 object-contain shrink-0"
              />
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black text-[#68005F]">
                  {isRtl ? 'تذكيرات الوجبات اليومية والمصانع' : 'Daily Meals & Factory Voice Alerts'}
                </h3>
                <p className="text-[11px] font-bold text-[#111111]/80">
                  {isRtl
                    ? 'حدد مواعيد وجباتك ليصلك تنبيه ذكي قبل كل وجبة'
                    : 'Set your daily meal times for automatic pre-meal alerts'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={draftSettings.enabled}
              onClick={() =>
                setDraftSettings((prev) => ({ ...prev, enabled: !prev.enabled }))
              }
              className={`px-4 py-2 rounded-full text-xs font-black cursor-pointer transition-colors shrink-0 ${
                draftSettings.enabled
                  ? 'basit-glass-btn-primary text-white'
                  : 'bg-[#FFFFFF] text-[#111111]'
              }`}
            >
              {draftSettings.enabled
                ? isRtl
                  ? 'مفعّل'
                  : 'Enabled'
                : isRtl
                  ? 'متوقف'
                  : 'Paused'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lead Minutes Before Meals */}
            <div className="rounded-2xl bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="text-xs font-black text-[#68005F]">
                {isRtl ? 'التنبيه قبل موعد الوجبة بـ:' : 'Remind me before meal by:'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[15, 30, 60].map((mins) => {
                  const active = draftSettings.leadMinutesBefore === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() =>
                        setDraftSettings((prev) => ({ ...prev, leadMinutesBefore: mins }))
                      }
                      className={`min-h-[40px] rounded-xl text-xs font-black cursor-pointer transition-all ${
                        active
                          ? 'basit-glass-btn-primary text-white'
                          : 'bg-white text-[#111111] shadow-xs'
                      }`}
                    >
                      {isRtl ? `${mins} دقيقة` : `${mins} min`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Factory Delivery Voice Pre-Alert Lead */}
            <div className="rounded-2xl bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#68005F]">
                  {isRtl
                    ? 'تنبيه صوتي تلقائي قبل تسليم وجبات المصانع:'
                    : 'Factory delivery spoken voice lead:'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      factoryVoiceAlertsEnabled: !prev.factoryVoiceAlertsEnabled,
                    }))
                  }
                  className={`px-3 py-1 rounded-full text-[10.5px] font-black cursor-pointer ${
                    draftSettings.factoryVoiceAlertsEnabled
                      ? 'bg-[#68005F] text-white'
                      : 'bg-white text-[#111111]'
                  }`}
                >
                  {draftSettings.factoryVoiceAlertsEnabled
                    ? isRtl
                      ? 'نشط'
                      : 'ON'
                    : isRtl
                      ? 'إيقاف'
                      : 'OFF'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[10, 20, 45].map((mins) => {
                  const active = draftSettings.factoryLeadMinutesBefore === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          factoryLeadMinutesBefore: mins,
                        }))
                      }
                      className={`min-h-[40px] rounded-xl text-xs font-black cursor-pointer transition-all ${
                        active
                          ? 'basit-glass-btn-primary text-white'
                          : 'bg-white text-[#111111] shadow-xs'
                      }`}
                    >
                      {isRtl ? `${mins} دقيقة` : `${mins} min`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Breakfast, Lunch, Dinner Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'breakfast',
                  titleAr: 'وجبة الإفطار الصباحي',
                  titleEn: 'Daily Breakfast',
                  enabledKey: 'breakfastEnabled',
                  timeKey: 'breakfastTime',
                },
                {
                  id: 'lunch',
                  titleAr: 'وجبة الغداء / الإعاشة الرئيسية',
                  titleEn: 'Main Lunch & Catering',
                  enabledKey: 'lunchEnabled',
                  timeKey: 'lunchTime',
                },
                {
                  id: 'dinner',
                  titleAr: 'وجبة العشاء المتوازنة',
                  titleEn: 'Balanced Dinner',
                  enabledKey: 'dinnerEnabled',
                  timeKey: 'dinnerTime',
                },
              ] as const
            ).map((slot) => {
              const isSlotOn = draftSettings[slot.enabledKey];
              const slotTime = draftSettings[slot.timeKey];
              const liveMatch = liveMealSlots.find((m) => m.slotId === slot.id);
              return (
                <div
                  key={slot.id}
                  className="rounded-2xl bg-[#FFFFFF] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <UtensilsCrossed className="w-4 h-4 text-[#D000A8] shrink-0" />
                      <span className="text-xs font-black text-[#111111]">
                        {isRtl ? slot.titleAr : slot.titleEn}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-[#68005F]">
                      {isSlotOn && liveMatch
                        ? isRtl
                          ? formatCountdownAr(liveMatch.minutesUntil)
                          : formatCountdownEn(liveMatch.minutesUntil)
                        : isRtl
                          ? 'موقوف حالياً'
                          : 'Currently paused'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={slotTime}
                      aria-label={isRtl ? slot.titleAr : slot.titleEn}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          [slot.timeKey]: e.target.value || slotTime,
                        }))
                      }
                      className="flex-1 h-10 px-2.5 rounded-xl bg-white text-xs font-black text-[#111111] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          [slot.enabledKey]: !prev[slot.enabledKey],
                        }))
                      }
                      className={`h-10 px-3.5 rounded-xl text-[11px] font-black cursor-pointer ${
                        isSlotOn
                          ? 'bg-[#68005F] text-white'
                          : 'bg-white text-[#111111]'
                      }`}
                    >
                      {isSlotOn ? (isRtl ? 'نشط' : 'ON') : isRtl ? 'إيقاف' : 'OFF'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Catering Pre-Alert Lead Hours */}
          <div className="rounded-2xl bg-[#FFFFFF] p-4 space-y-2.5">
            <div className="text-xs font-black text-[#68005F]">
              {isRtl
                ? 'مهلة التنبيه المسبق لطلبات الإعاشة والتعاقدات:'
                : 'Catering pre-order alert window:'}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[2, 6, 12, 24].map((hrs) => {
                const active = draftSettings.cateringLeadHours === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() =>
                      setDraftSettings((prev) => ({ ...prev, cateringLeadHours: hrs }))
                    }
                    className={`min-h-[40px] rounded-xl text-xs font-black cursor-pointer ${
                      active
                        ? 'basit-glass-btn-primary text-white'
                        : 'bg-white text-[#111111] shadow-xs'
                    }`}
                  >
                    {isRtl ? `${hrs} ساعة` : `${hrs}h`}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={savingSettings}
            onClick={() => void handlePersistSettings()}
            className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {savingSettings
                ? isRtl
                  ? 'جارٍ الحفظ...'
                  : 'Saving...'
                : isRtl
                  ? 'حفظ مواعيد التذكيرات والتنبيهات الصوتية'
                  : 'Save Meal & Voice Schedules'}
            </span>
          </button>
        </section>
      )}

      {/* TAB 3: SCHEDULE CUSTOM CATERING / SHIFT REMINDERS */}
      {activeTab === 'catering' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 basit-bento-card p-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={REAL_ICON_IMAGES.deliveryVan}
                alt={isRtl ? 'جدولة طلب إعاشة' : 'Schedule Catering'}
                className="w-12 h-12 object-contain shrink-0"
              />
              <div>
                <h3 className="text-sm sm:text-base font-black text-[#68005F]">
                  {isRtl ? 'جدولة تذكير لطلب إعاشة أو وردية مصنع' : 'Schedule Upcoming Catering / Factory Reminder'}
                </h3>
                <p className="text-[11px] font-bold text-[#111111]/80">
                  {isRtl
                    ? 'اختر نموذجاً سريعاً أو أضف موعد استلام وتوريد مخصص'
                    : 'Use a quick template or add a custom catering delivery alert'}
                </p>
              </div>
            </div>

            {/* Edge-to-Edge Horizontal Preset Carousel */}
            <div className="-mx-5 px-5 flex gap-2.5 overflow-x-auto pb-1 scrollbar-none touch-pan-x">
              {(
                [
                  {
                    kind: 'factory_shift',
                    titleAr: 'توريد وجبات وردية المصنع',
                    titleEn: 'Factory Shift Meal Supply',
                    notesAr: 'مراجعة عدد الوجبات قبل تجهيز المطبخ المركزي',
                    notesEn: 'Confirm headcount before central kitchen dispatch',
                    time: '11:30',
                    repeatDaily: true,
                    targetRoute: 'factory',
                  },
                  {
                    kind: 'catering_order',
                    titleAr: 'موعد استلام طلب الإعاشة',
                    titleEn: 'Catering Order Dispatch',
                    notesAr: 'التأكد من جاهزية التوصيل والحفاظ على السخونة HACCP',
                    notesEn: 'Verify HACCP thermal containers & delivery schedule',
                    time: '13:00',
                    repeatDaily: false,
                    targetRoute: 'orders',
                  },
                  {
                    kind: 'rfq_followup',
                    titleAr: 'متابعة عرض سعر التعاقد',
                    titleEn: 'Contract Quote Follow-up',
                    notesAr: 'مراجعة عرض السعر واعتماد منيو الوجبات',
                    notesEn: 'Review quotation & confirm meal menu tiers',
                    time: '10:30',
                    repeatDaily: false,
                    targetRoute: 'business',
                  },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.titleEn}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-[40px] px-3.5 py-2 rounded-full bg-[#FFFFFF] text-[#68005F] text-xs font-black whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#FAF9F6]/80"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D000A8]" />
                  <span>{isRtl ? preset.titleAr : preset.titleEn}</span>
                </button>
              ))}
            </div>

            <form onSubmit={(e) => void handleCreateSubmit(e)} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#68005F] mb-1">
                  {isRtl ? 'عنوان التذكير' : 'Reminder Title'}
                </label>
                <input
                  type="text"
                  required
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder={
                    isRtl
                      ? 'مثال: استلام 200 وجبة غداء لمصنع النيل'
                      : 'e.g. Receive 200 lunch boxes for Nile Plant'
                  }
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-[#68005F] mb-1">
                    {isRtl ? 'النوع' : 'Category'}
                  </label>
                  <select
                    value={remKind}
                    onChange={(e) => setRemKind(e.target.value as SmartReminderKind)}
                    className="w-full h-11 px-3 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] focus:outline-none"
                  >
                    <option value="catering_order">
                      {isRtl ? 'طلب إعاشة قادم' : 'Catering Order'}
                    </option>
                    <option value="factory_shift">
                      {isRtl ? 'وردية مصنع / شركة' : 'Factory Shift'}
                    </option>
                    <option value="meal_slot">{isRtl ? 'موعد وجبة' : 'Meal Slot'}</option>
                    <option value="rfq_followup">
                      {isRtl ? 'متابعة تعاقد' : 'RFQ Follow-up'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#68005F] mb-1">
                    {isRtl ? 'القسم المرتبط' : 'Target Section'}
                  </label>
                  <select
                    value={remTargetRoute}
                    onChange={(e) => setRemTargetRoute(e.target.value as ExtendedAppRoute)}
                    className="w-full h-11 px-3 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] focus:outline-none"
                  >
                    <option value="orders">{isRtl ? 'طلباتي' : 'My Orders'}</option>
                    <option value="factory">{isRtl ? 'نظام المصانع' : 'Factory System'}</option>
                    <option value="menus">{isRtl ? 'المنيوهات' : 'Menus'}</option>
                    <option value="healthy">{isRtl ? 'باسط هيلثي' : 'Healthy Plans'}</option>
                    <option value="central_kitchens">
                      {isRtl ? 'المطابخ المركزية' : 'Central Kitchens'}
                    </option>
                    <option value="business">{isRtl ? 'التعاقدات' : 'Contracting'}</option>
                    <option value="baset_meals">{isRtl ? 'وجبات باسط' : 'BASIT Meals'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-[#68005F] mb-1">
                    {isRtl ? 'التاريخ' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={remDate}
                    onChange={(e) => setRemDate(e.target.value)}
                    disabled={remRepeatDaily}
                    className="w-full h-11 px-3 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] disabled:opacity-50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-[#68005F] mb-1">
                    {isRtl ? 'الساعة' : 'Time'}
                  </label>
                  <input
                    type="time"
                    value={remTime}
                    onChange={(e) => setRemTime(e.target.value)}
                    className="w-full h-11 px-3 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#68005F] mb-1">
                  {isRtl ? 'ملاحظات إضافية (اختياري)' : 'Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={remNotes}
                  onChange={(e) => setRemNotes(e.target.value)}
                  placeholder={
                    isRtl ? 'اسم المطبخ المركزي أو تفاصيل التوصيل...' : 'Kitchen or delivery notes...'
                  }
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FFFFFF] text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#D000A8]/35"
                />
              </div>

              <label className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFFFF] px-4 py-3 cursor-pointer">
                <div className="flex items-center gap-2 text-xs font-black text-[#111111]">
                  <Repeat className="w-4 h-4 text-[#D000A8]" />
                  <span>{isRtl ? 'تكرار التذكير يومياً بنفس الساعة' : 'Repeat daily at this time'}</span>
                </div>
                <input
                  type="checkbox"
                  checked={remRepeatDaily}
                  onChange={(e) => setRemRepeatDaily(e.target.checked)}
                  className="w-4 h-4 accent-[#D000A8]"
                />
              </label>

              <button
                type="submit"
                disabled={creatingReminder || remTitle.trim().length < 2}
                className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {creatingReminder
                    ? isRtl
                      ? 'جارٍ الجدولة...'
                      : 'Scheduling...'
                    : isRtl
                      ? 'إضافة وجدولة التذكير'
                      : 'Schedule Smart Reminder'}
                </span>
              </button>
            </form>
          </section>

          {/* Scheduled Custom Reminders List */}
          <section className="lg:col-span-5 basit-bento-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#68005F] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#D000A8]" />
                <span>{isRtl ? 'التذكيرات المجدولة المحفوظة' : 'Saved Scheduled Reminders'}</span>
              </h3>
              <span className="text-xs font-black text-[#111111] tabular-nums">
                {customReminders.length}
              </span>
            </div>

            {customReminders.length === 0 ? (
              <p className="text-xs font-bold text-[#4A4A4A] text-center py-6">
                {isRtl
                  ? 'لم تقم بجدولة طلبات إعاشة مخصصة بعد.'
                  : 'No custom catering reminders scheduled yet.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {customReminders.map((rem) => {
                  const mins = computeMinutesUntilReminder(rem, new Date());
                  const done = rem.status === 'completed';
                  return (
                    <div
                      key={rem.reminderId}
                      className={`rounded-2xl p-3.5 space-y-2.5 bg-[#FFFFFF] ${
                        done ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="text-xs font-black text-[#111111]">
                            {isRtl ? rem.titleAr : rem.titleEn}
                          </div>
                          <div className="text-[11px] font-bold text-[#68005F]">
                            {rem.repeatDaily
                              ? isRtl
                                ? `يومياً · ${rem.scheduledTime}`
                                : `Daily · ${rem.scheduledTime}`
                              : `${rem.scheduledDate} · ${rem.scheduledTime}`}
                            {!done && mins >= -120 && (
                              <span className="mx-1.5 text-[#D000A8]">
                                ({isRtl ? formatCountdownAr(mins) : formatCountdownEn(mins)})
                              </span>
                            )}
                          </div>
                          {rem.notes && (
                            <p className="text-[11px] font-semibold text-[#4A4A4A]">
                              {rem.notes}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void onDeleteReminder(rem.reminderId)}
                          aria-label={isRtl ? 'حذف التذكير' : 'Delete reminder'}
                          className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {!done && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              triggerFactoryVoiceAnnouncement({
                                lang,
                                message: isRtl
                                  ? `${rem.titleAr}. ${rem.notes || ''}`
                                  : `${rem.titleEn}. ${rem.notes || ''}`,
                                forceSpeak: true,
                              })
                            }
                            aria-label={isRtl ? 'قراءة صوتية' : 'Speak'}
                            className="px-2.5 py-1 rounded-full bg-white text-[#68005F] text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer shadow-xs"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>{isRtl ? 'صوت' : 'Speak'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onSnoozeReminder(rem.reminderId, 30)}
                            className="px-3 py-1 rounded-full bg-white text-[#111111] text-[10.5px] font-black cursor-pointer shadow-xs"
                          >
                            {isRtl ? 'تأجيل +30د' : 'Snooze +30m'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onCompleteReminder(rem.reminderId)}
                            className="px-3 py-1 rounded-full bg-white text-emerald-700 text-[10.5px] font-black cursor-pointer shadow-xs"
                          >
                            {isRtl ? 'مكتمل' : 'Done'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Return Home Footer Button */}
      <button
        type="button"
        onClick={onBackHome}
        className="w-full min-h-[46px] rounded-full basit-bento-card text-[#68005F] text-xs font-black cursor-pointer"
      >
        {isRtl ? 'العودة إلى الرئيسية' : 'Back to Home'}
      </button>
    </div>
  );
};
