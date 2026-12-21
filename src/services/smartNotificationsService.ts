import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isTransientFirestoreOrNetworkError,
  OperationType,
} from '../lib/firebase';
import type { ExtendedAppRoute } from '../components/phase1/MobileHeader';
import type { Phase1CartItem } from '../components/Phase1CartDrawer';
import type { Phase1RfqSubmission } from '../components/Phase1ServicesHub';
import type { NotificationDoc, NotificationStatus } from '../types/faydEcosystem';
import { computeFactoryShiftCountdowns } from '../utils/factoryVoiceAlerts';

export type SmartReminderKind =
  | 'meal_slot'
  | 'catering_order'
  | 'factory_shift'
  | 'rfq_followup';

export type SmartReminderStatus = 'active' | 'snoozed' | 'completed';

export interface MealReminderSettings {
  enabled: boolean;
  browserPushEnabled: boolean;
  leadMinutesBefore: number;
  cateringLeadHours: number;
  breakfastEnabled: boolean;
  breakfastTime: string;
  lunchEnabled: boolean;
  lunchTime: string;
  dinnerEnabled: boolean;
  dinnerTime: string;
  factoryVoiceAlertsEnabled: boolean;
  factoryLeadMinutesBefore: number;
}

export interface SmartCateringReminder {
  reminderId: string;
  kind: SmartReminderKind;
  titleAr: string;
  titleEn: string;
  notes: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  repeatDaily: boolean;
  relatedRefId: string;
  targetRoute: ExtendedAppRoute;
  status: SmartReminderStatus;
  createdAt?: string;
  updatedAt?: string;
  source?: 'cloud' | 'local';
}

export interface DailyMealSlotCountdown {
  slotId: 'breakfast' | 'lunch' | 'dinner';
  labelAr: string;
  labelEn: string;
  time: string;
  minutesUntil: number;
  isDueNow: boolean;
  targetRoute: ExtendedAppRoute;
}

export interface SmartAlertItem {
  id: string;
  sourceType: 'meal_slot' | 'custom_reminder' | 'catering_rfq' | 'cart_reminder' | 'firestore_notif' | 'factory_delivery';
  urgency: 'urgent' | 'upcoming' | 'info';
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timeLabelAr: string;
  timeLabelEn: string;
  minutesUntil?: number;
  targetRoute: ExtendedAppRoute;
  reminderId?: string;
  notifId?: string;
  notifStatus?: NotificationStatus;
  kind?: SmartReminderKind;
  isUnread?: boolean;
}

export interface FloatingMealBannerItem {
  id: string;
  sourceType: 'meal_slot' | 'custom_reminder' | 'factory_delivery' | 'test';
  slotId?: 'breakfast' | 'lunch' | 'dinner';
  reminderId?: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timeLabel: string;
  badgeAr: string;
  badgeEn: string;
  targetRoute: ExtendedAppRoute;
  createdAtMs: number;
  isSnoozeWakeup?: boolean;
}

const LS_SETTINGS_KEY = 'basit_meal_reminder_settings_v1';
const LS_REMINDERS_KEY = 'basit_smart_reminders_v1';
const LS_DISMISSED_KEY = 'basit_smart_dismissed_alerts_v1';
const LS_FIRED_KEY = 'basit_smart_fired_alerts_v1';
const LS_SNOOZED_MEALS_KEY = 'basit_smart_snoozed_meals_v1';

export const DEFAULT_MEAL_REMINDER_SETTINGS: MealReminderSettings = {
  enabled: true,
  browserPushEnabled: false,
  leadMinutesBefore: 30,
  cateringLeadHours: 12,
  breakfastEnabled: true,
  breakfastTime: '08:30',
  lunchEnabled: true,
  lunchTime: '13:30',
  dinnerEnabled: true,
  dinnerTime: '19:30',
  factoryVoiceAlertsEnabled: true,
  factoryLeadMinutesBefore: 20,
};

function clampTimeHHMM(raw: string | undefined, fallback: string): string {
  const clean = String(raw || '').trim();
  if (/^[0-2][0-9]:[0-5][0-9]$/.test(clean)) {
    const [hh, mm] = clean.split(':').map(Number);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) return clean;
  }
  return fallback;
}

function clampDateYYYYMMDD(raw: string | undefined, fallback: string): string {
  const clean = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  return fallback;
}

export function getTodayDateStr(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTomorrowDateStr(now = new Date()): string {
  const next = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return getTodayDateStr(next);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeId(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned.length >= 3 ? cleaned : `rem_${Date.now()}`;
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    try {
      return (val as Timestamp).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  return new Date().toISOString();
}

export function sanitizeMealReminderSettings(
  raw: Partial<MealReminderSettings> | null | undefined
): MealReminderSettings {
  return {
    enabled: raw?.enabled ?? DEFAULT_MEAL_REMINDER_SETTINGS.enabled,
    browserPushEnabled:
      raw?.browserPushEnabled ?? DEFAULT_MEAL_REMINDER_SETTINGS.browserPushEnabled,
    leadMinutesBefore: clampInt(
      raw?.leadMinutesBefore,
      5,
      180,
      DEFAULT_MEAL_REMINDER_SETTINGS.leadMinutesBefore
    ),
    cateringLeadHours: clampInt(
      raw?.cateringLeadHours,
      1,
      72,
      DEFAULT_MEAL_REMINDER_SETTINGS.cateringLeadHours
    ),
    breakfastEnabled:
      raw?.breakfastEnabled ?? DEFAULT_MEAL_REMINDER_SETTINGS.breakfastEnabled,
    breakfastTime: clampTimeHHMM(
      raw?.breakfastTime,
      DEFAULT_MEAL_REMINDER_SETTINGS.breakfastTime
    ),
    lunchEnabled: raw?.lunchEnabled ?? DEFAULT_MEAL_REMINDER_SETTINGS.lunchEnabled,
    lunchTime: clampTimeHHMM(raw?.lunchTime, DEFAULT_MEAL_REMINDER_SETTINGS.lunchTime),
    dinnerEnabled: raw?.dinnerEnabled ?? DEFAULT_MEAL_REMINDER_SETTINGS.dinnerEnabled,
    dinnerTime: clampTimeHHMM(raw?.dinnerTime, DEFAULT_MEAL_REMINDER_SETTINGS.dinnerTime),
    factoryVoiceAlertsEnabled:
      raw?.factoryVoiceAlertsEnabled ??
      DEFAULT_MEAL_REMINDER_SETTINGS.factoryVoiceAlertsEnabled,
    factoryLeadMinutesBefore: clampInt(
      raw?.factoryLeadMinutesBefore,
      5,
      120,
      DEFAULT_MEAL_REMINDER_SETTINGS.factoryLeadMinutesBefore
    ),
  };
}

export function readLocalReminderSettings(): MealReminderSettings {
  try {
    const raw = window.localStorage.getItem(LS_SETTINGS_KEY);
    if (!raw) return DEFAULT_MEAL_REMINDER_SETTINGS;
    return sanitizeMealReminderSettings(JSON.parse(raw) as Partial<MealReminderSettings>);
  } catch {
    return DEFAULT_MEAL_REMINDER_SETTINGS;
  }
}

export function writeLocalReminderSettings(settings: MealReminderSettings): void {
  try {
    window.localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function readLocalSmartReminders(): SmartCateringReminder[] {
  try {
    const raw = window.localStorage.getItem(LS_REMINDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SmartCateringReminder[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalSmartReminders(list: SmartCateringReminder[]): void {
  try {
    window.localStorage.setItem(LS_REMINDERS_KEY, JSON.stringify(list.slice(0, 60)));
  } catch {
    // ignore storage errors
  }
}

export function readDismissedSmartAlertIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LS_DISMISSED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function writeDismissedSmartAlertIds(ids: string[]): void {
  try {
    window.localStorage.setItem(LS_DISMISSED_KEY, JSON.stringify(ids.slice(-150)));
  } catch {
    // ignore
  }
}

export function hasFiredAlertKey(key: string): boolean {
  try {
    const raw = window.localStorage.getItem(LS_FIRED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    return Boolean(map && map[key]);
  } catch {
    return false;
  }
}

export function markAlertKeyFired(key: string): void {
  try {
    const raw = window.localStorage.getItem(LS_FIRED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const entries = Object.entries(map).slice(-120);
    const next = Object.fromEntries(entries);
    next[key] = Date.now();
    window.localStorage.setItem(LS_FIRED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function readSnoozedMealAlerts(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(LS_SNOOZED_MEALS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const pruned: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > cutoff) {
        pruned[k] = v;
      }
    }
    return pruned;
  } catch {
    return {};
  }
}

export function writeSnoozedMealAlerts(map: Record<string, number>): void {
  try {
    window.localStorage.setItem(LS_SNOOZED_MEALS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function snoozeMealAlertMap(
  current: Record<string, number>,
  alertId: string,
  minutes: number
): Record<string, number> {
  const safeMins = clampInt(minutes, 1, 240, 15);
  const next: Record<string, number> = {
    ...current,
    [alertId]: Date.now() + safeMins * 60 * 1000,
  };
  writeSnoozedMealAlerts(next);
  return next;
}

export function clearSnoozedMealAlertMap(
  current: Record<string, number>,
  alertId: string
): Record<string, number> {
  if (!(alertId in current)) return current;
  const next = { ...current };
  delete next[alertId];
  writeSnoozedMealAlerts(next);
  return next;
}

export async function loadMealReminderSettings(): Promise<MealReminderSettings> {
  const localSettings = readLocalReminderSettings();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return localSettings;
  }
  const path = `meal_reminder_settings/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'meal_reminder_settings', user.uid));
    if (!snap.exists()) {
      return localSettings;
    }
    const sanitized = sanitizeMealReminderSettings(snap.data() as Partial<MealReminderSettings>);
    writeLocalReminderSettings(sanitized);
    return sanitized;
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return localSettings;
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch {
      return localSettings;
    }
  }
}

export async function saveMealReminderSettings(
  next: MealReminderSettings
): Promise<{ settings: MealReminderSettings; syncedToCloud: boolean }> {
  const sanitized = sanitizeMealReminderSettings(next);
  writeLocalReminderSettings(sanitized);

  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return { settings: sanitized, syncedToCloud: false };
  }

  const path = `meal_reminder_settings/${user.uid}`;
  try {
    await setDoc(doc(db, 'meal_reminder_settings', user.uid), {
      uid: user.uid,
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
    return { settings: sanitized, syncedToCloud: true };
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) {
      return { settings: sanitized, syncedToCloud: false };
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadSmartReminders(): Promise<SmartCateringReminder[]> {
  const local = readLocalSmartReminders();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return local;
  }

  try {
    const q = query(
      collection(db, 'smart_reminders'),
      where('uid', '==', user.uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const cloudList: SmartCateringReminder[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        reminderId: String(data.reminderId || d.id),
        kind: (data.kind as SmartReminderKind) || 'catering_order',
        titleAr: String(data.titleAr || ''),
        titleEn: String(data.titleEn || ''),
        notes: String(data.notes || ''),
        scheduledDate: String(data.scheduledDate || getTodayDateStr()),
        scheduledTime: String(data.scheduledTime || '12:00'),
        repeatDaily: Boolean(data.repeatDaily),
        relatedRefId: String(data.relatedRefId || ''),
        targetRoute: (data.targetRoute as ExtendedAppRoute) || 'orders',
        status: (data.status as SmartReminderStatus) || 'active',
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
        source: 'cloud',
      };
    });

    const cloudIds = new Set(cloudList.map((r) => r.reminderId));
    const merged = [
      ...cloudList,
      ...local.filter((r) => !cloudIds.has(r.reminderId) && r.source !== 'cloud'),
    ];
    writeLocalSmartReminders(merged);
    return merged;
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return local;
    try {
      handleFirestoreError(error, OperationType.LIST, 'smart_reminders');
    } catch {
      return local;
    }
  }
}

export async function createSmartReminder(input: {
  kind: SmartReminderKind;
  titleAr: string;
  titleEn?: string;
  notes?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  repeatDaily?: boolean;
  relatedRefId?: string;
  targetRoute?: ExtendedAppRoute;
}): Promise<{ reminder: SmartCateringReminder; syncedToCloud: boolean }> {
  const today = getTodayDateStr();
  const titleAr = String(input.titleAr || '').trim().slice(0, 140);
  const titleEn = String(input.titleEn || input.titleAr || '').trim().slice(0, 140);
  if (titleAr.length < 2) {
    throw new Error('Title must be at least 2 characters');
  }

  const reminderId = sanitizeId(
    `rem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  );
  const scheduledDate = clampDateYYYYMMDD(input.scheduledDate, today);
  const scheduledTime = clampTimeHHMM(input.scheduledTime, '12:00');
  const notes = String(input.notes || '').trim().slice(0, 400);
  const relatedRefId = String(input.relatedRefId || '').trim().slice(0, 128);
  const targetRoute: ExtendedAppRoute = input.targetRoute || 'orders';

  const nowIso = new Date().toISOString();
  const baseReminder: SmartCateringReminder = {
    reminderId,
    kind: input.kind,
    titleAr,
    titleEn: titleEn.length >= 2 ? titleEn : titleAr,
    notes,
    scheduledDate,
    scheduledTime,
    repeatDaily: Boolean(input.repeatDaily),
    relatedRefId,
    targetRoute,
    status: 'active',
    createdAt: nowIso,
    updatedAt: nowIso,
    source: 'local',
  };

  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    const updated = [baseReminder, ...readLocalSmartReminders()];
    writeLocalSmartReminders(updated);
    return { reminder: baseReminder, syncedToCloud: false };
  }

  const docPath = `smart_reminders/${reminderId}`;
  try {
    await setDoc(doc(db, 'smart_reminders', reminderId), {
      reminderId,
      uid: user.uid,
      kind: baseReminder.kind,
      titleAr: baseReminder.titleAr,
      titleEn: baseReminder.titleEn,
      notes: baseReminder.notes,
      scheduledDate: baseReminder.scheduledDate,
      scheduledTime: baseReminder.scheduledTime,
      repeatDaily: baseReminder.repeatDaily,
      relatedRefId: baseReminder.relatedRefId,
      targetRoute: baseReminder.targetRoute,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const cloudReminder: SmartCateringReminder = { ...baseReminder, source: 'cloud' };
    const updated = [cloudReminder, ...readLocalSmartReminders()];
    writeLocalSmartReminders(updated);
    return { reminder: cloudReminder, syncedToCloud: true };
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) {
      const updated = [baseReminder, ...readLocalSmartReminders()];
      writeLocalSmartReminders(updated);
      return { reminder: baseReminder, syncedToCloud: false };
    }
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateSmartReminderStatus(
  reminderId: string,
  status: SmartReminderStatus,
  nextScheduledTime?: string
): Promise<SmartCateringReminder[]> {
  const safeId = sanitizeId(reminderId);
  const currentList = readLocalSmartReminders();
  const nextList = currentList.map((r) => {
    if (r.reminderId !== safeId) return r;
    return {
      ...r,
      status,
      scheduledTime: nextScheduledTime
        ? clampTimeHHMM(nextScheduledTime, r.scheduledTime)
        : r.scheduledTime,
      updatedAt: new Date().toISOString(),
    };
  });
  writeLocalSmartReminders(nextList);

  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return nextList;
  }

  const target = nextList.find((r) => r.reminderId === safeId);
  if (!target || target.source !== 'cloud') {
    return nextList;
  }

  const docPath = `smart_reminders/${safeId}`;
  try {
    await updateDoc(doc(db, 'smart_reminders', safeId), {
      status,
      ...(nextScheduledTime ? { scheduledTime: target.scheduledTime } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (!isTransientFirestoreOrNetworkError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }
  return nextList;
}

export async function deleteSmartReminder(
  reminderId: string
): Promise<SmartCateringReminder[]> {
  const safeId = sanitizeId(reminderId);
  const currentList = readLocalSmartReminders();
  const target = currentList.find((r) => r.reminderId === safeId);
  const nextList = currentList.filter((r) => r.reminderId !== safeId);
  writeLocalSmartReminders(nextList);

  const user = auth.currentUser;
  if (!user || !user.emailVerified || target?.source !== 'cloud') {
    return nextList;
  }

  const docPath = `smart_reminders/${safeId}`;
  try {
    await deleteDoc(doc(db, 'smart_reminders', safeId));
  } catch (error) {
    if (!isTransientFirestoreOrNetworkError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
  return nextList;
}

export async function loadUserFirestoreNotifications(): Promise<NotificationDoc[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', user.uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as NotificationDoc)
      .sort((a, b) => {
        const ta = toIso(a.createdAt);
        const tb = toIso(b.createdAt);
        return tb.localeCompare(ta);
      });
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return [];
    try {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    } catch {
      return [];
    }
  }
}

export async function markFirestoreNotificationStatus(
  notifId: string,
  status: NotificationStatus
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const safeId = sanitizeId(notifId);
  const docPath = `notifications/${safeId}`;
  try {
    await updateDoc(doc(db, 'notifications', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (!isTransientFirestoreOrNetworkError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }
}

function parseMinutesFromHHMM(hhmm: string): number {
  const [hh, mm] = clampTimeHHMM(hhmm, '12:00').split(':').map(Number);
  return hh * 60 + mm;
}

export function addMinutesToHHMM(hhmm: string, deltaMinutes: number): string {
  const total = (parseMinutesFromHHMM(hhmm) + deltaMinutes + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatCountdownAr(minutesUntil: number): string {
  if (minutesUntil <= 0 && minutesUntil >= -15) return 'حان الموعد الآن';
  if (minutesUntil < 60) return `خلال ${Math.max(1, Math.round(minutesUntil))} دقيقة`;
  const hrs = Math.floor(minutesUntil / 60);
  const mins = Math.round(minutesUntil % 60);
  if (mins === 0) return hrs === 1 ? 'خلال ساعة واحدة' : `خلال ${hrs} ساعات`;
  return `خلال ${hrs} س و ${mins} د`;
}

export function formatCountdownEn(minutesUntil: number): string {
  if (minutesUntil <= 0 && minutesUntil >= -15) return 'Due right now';
  if (minutesUntil < 60) return `In ${Math.max(1, Math.round(minutesUntil))} min`;
  const hrs = Math.floor(minutesUntil / 60);
  const mins = Math.round(minutesUntil % 60);
  if (mins === 0) return hrs === 1 ? 'In 1 hour' : `In ${hrs} hours`;
  return `In ${hrs}h ${mins}m`;
}

export function computeDailyMealSlots(
  settings: MealReminderSettings,
  now = new Date()
): DailyMealSlotCountdown[] {
  if (!settings.enabled) return [];

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const candidates: {
    slotId: 'breakfast' | 'lunch' | 'dinner';
    enabled: boolean;
    time: string;
    labelAr: string;
    labelEn: string;
    targetRoute: ExtendedAppRoute;
  }[] = [
    {
      slotId: 'breakfast',
      enabled: settings.breakfastEnabled,
      time: settings.breakfastTime,
      labelAr: 'تذكير وجبة الإفطار اليومية',
      labelEn: 'Daily Breakfast Meal Reminder',
      targetRoute: 'healthy',
    },
    {
      slotId: 'lunch',
      enabled: settings.lunchEnabled,
      time: settings.lunchTime,
      labelAr: 'تذكير وجبة الغداء / الإعاشة',
      labelEn: 'Daily Lunch & Catering Meal',
      targetRoute: 'menus',
    },
    {
      slotId: 'dinner',
      enabled: settings.dinnerEnabled,
      time: settings.dinnerTime,
      labelAr: 'تذكير وجبة العشاء المتوازنة',
      labelEn: 'Daily Balanced Dinner Reminder',
      targetRoute: 'healthy',
    },
  ];

  return candidates
    .filter((c) => c.enabled)
    .map((c) => {
      const targetMinutes = parseMinutesFromHHMM(c.time);
      let diff = targetMinutes - nowMinutes;
      if (diff < -15) {
        diff += 24 * 60;
      }
      const isDueNow = diff <= settings.leadMinutesBefore && diff >= -15;
      return {
        slotId: c.slotId,
        labelAr: c.labelAr,
        labelEn: c.labelEn,
        time: c.time,
        minutesUntil: diff,
        isDueNow,
        targetRoute: c.targetRoute,
      };
    })
    .sort((a, b) => a.minutesUntil - b.minutesUntil);
}

export function computeMinutesUntilReminder(
  reminder: SmartCateringReminder,
  now = new Date()
): number {
  if (reminder.repeatDaily) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const remMin = parseMinutesFromHHMM(reminder.scheduledTime);
    let diff = remMin - nowMin;
    if (diff < -15) diff += 24 * 60;
    return diff;
  }

  const target = new Date(`${reminder.scheduledDate}T${reminder.scheduledTime}:00`);
  if (Number.isNaN(target.getTime())) return 9999;
  return Math.round((target.getTime() - now.getTime()) / 60000);
}

export function buildSmartAlertsFeed(params: {
  settings: MealReminderSettings;
  customReminders: SmartCateringReminder[];
  rfqSubmissions: Phase1RfqSubmission[];
  cartItems: Phase1CartItem[];
  bzCartCount: number;
  firestoreNotifications: NotificationDoc[];
  dismissedIds: string[];
  now?: Date;
}): SmartAlertItem[] {
  const now = params.now || new Date();
  const dismissed = new Set(params.dismissedIds);
  const items: SmartAlertItem[] = [];

  // 1. Live Daily Meal Reminders
  const mealSlots = computeDailyMealSlots(params.settings, now);
  for (const slot of mealSlots) {
    const alertId = `meal_${slot.slotId}_${getTodayDateStr(now)}`;
    if (dismissed.has(alertId)) continue;
    items.push({
      id: alertId,
      sourceType: 'meal_slot',
      urgency: slot.isDueNow ? 'urgent' : 'upcoming',
      titleAr: slot.labelAr,
      titleEn: slot.labelEn,
      bodyAr: slot.isDueNow
        ? `اقترب موعد الوجبة (${slot.time}) — اطلب وجبتك الآن أو راجع خطتك الغذائية في باسط.`
        : `الموعد المجدول الساعة ${slot.time} (تنبيه قبل الموعد بـ ${params.settings.leadMinutesBefore} دقيقة).`,
      bodyEn: slot.isDueNow
        ? `Meal window (${slot.time}) is here — confirm your meal or open your nutrition plan.`
        : `Scheduled daily at ${slot.time} (alerts ${params.settings.leadMinutesBefore}m prior).`,
      timeLabelAr: formatCountdownAr(slot.minutesUntil),
      timeLabelEn: formatCountdownEn(slot.minutesUntil),
      minutesUntil: slot.minutesUntil,
      targetRoute: slot.targetRoute,
      isUnread: slot.isDueNow,
    });
  }

  // 1b. Factory Shift Meal Delivery Voice Alerts
  if (params.settings.factoryVoiceAlertsEnabled) {
    const factoryShifts = computeFactoryShiftCountdowns(
      params.settings.factoryLeadMinutesBefore,
      now
    );
    for (const shift of factoryShifts) {
      const alertId = `factory_${shift.shiftId}_${getTodayDateStr(now)}`;
      if (dismissed.has(alertId)) continue;
      items.push({
        id: alertId,
        sourceType: 'factory_delivery',
        urgency: shift.isDueNow ? 'urgent' : 'upcoming',
        titleAr: `تسليم وجبات المصانع: ${shift.nameAr}`,
        titleEn: `Factory Meal Delivery: ${shift.nameEn}`,
        bodyAr: shift.isDueNow
          ? `اقترب موعد تسليم ${shift.nameAr} (${shift.deliveryTime}) — ${shift.focusAr} (تنبيه صوتي فوري جاهز).`
          : `موعد التسليم المجدول الساعة ${shift.deliveryTime} · ${shift.defaultGateAr} (تنبيه صوتي قبل ${params.settings.factoryLeadMinutesBefore} دقيقة).`,
        bodyEn: shift.isDueNow
          ? `${shift.nameEn} delivery window (${shift.deliveryTime}) is due — instant voice alert ready.`
          : `Scheduled delivery at ${shift.deliveryTime} · ${shift.defaultGateEn} (${params.settings.factoryLeadMinutesBefore}m pre-alert).`,
        timeLabelAr: formatCountdownAr(shift.minutesUntil),
        timeLabelEn: formatCountdownEn(shift.minutesUntil),
        minutesUntil: shift.minutesUntil,
        targetRoute: 'factory',
        kind: 'factory_shift',
        isUnread: shift.isDueNow,
      });
    }
  }

  // 2. Custom Scheduled Catering / Delivery / Shift Reminders
  for (const rem of params.customReminders) {
    if (rem.status === 'completed') continue;
    if (dismissed.has(rem.reminderId)) continue;
    const mins = computeMinutesUntilReminder(rem, now);
    const leadWindow =
      rem.kind === 'catering_order' || rem.kind === 'factory_shift'
        ? params.settings.cateringLeadHours * 60
        : params.settings.leadMinutesBefore;
    const isDue = mins <= leadWindow && mins >= -120;

    items.push({
      id: rem.reminderId,
      sourceType: 'custom_reminder',
      urgency: isDue ? 'urgent' : 'upcoming',
      titleAr: rem.titleAr,
      titleEn: rem.titleEn,
      bodyAr:
        rem.notes ||
        `موعد مجدول: ${rem.repeatDaily ? 'يومياً' : rem.scheduledDate} الساعة ${rem.scheduledTime}`,
      bodyEn:
        rem.notes ||
        `Scheduled: ${rem.repeatDaily ? 'Daily' : rem.scheduledDate} at ${rem.scheduledTime}`,
      timeLabelAr: mins >= -120 ? formatCountdownAr(mins) : `${rem.scheduledDate} · ${rem.scheduledTime}`,
      timeLabelEn: mins >= -120 ? formatCountdownEn(mins) : `${rem.scheduledDate} · ${rem.scheduledTime}`,
      minutesUntil: mins,
      targetRoute: rem.targetRoute,
      reminderId: rem.reminderId,
      kind: rem.kind,
      isUnread: isDue,
    });
  }

  // 3. Upcoming Catering Requests / RFQs from user orders
  for (const rfq of params.rfqSubmissions.slice(0, 6)) {
    const alertId = `rfq_${rfq.id}`;
    if (dismissed.has(alertId)) continue;
    const isEmergency = rfq.id.startsWith('EMG-') || rfq.serviceCategory.includes('طوارئ');
    const isApproved = rfq.status === 'تم الاعتماد';
    items.push({
      id: alertId,
      sourceType: 'catering_rfq',
      urgency: isEmergency ? 'urgent' : isApproved ? 'upcoming' : 'info',
      titleAr: isApproved
        ? `تجهيز طلب الإعاشة المعتمد (${rfq.organizationOrKitchenName})`
        : isEmergency
          ? `متابعة بلاغ الطوارئ العاجل (${rfq.organizationOrKitchenName})`
          : `طلب إعاشة قيد المتابعة (${rfq.organizationOrKitchenName})`,
      titleEn: isApproved
        ? `Approved Catering Order (${rfq.organizationOrKitchenName})`
        : `Catering Request Update (${rfq.organizationOrKitchenName})`,
      bodyAr:
        rfq.reviewNote ||
        `${rfq.serviceCategory} · ${rfq.targetKitchen} · الحالة: ${rfq.status}`,
      bodyEn: `${rfq.serviceCategory} · Status: ${rfq.status}`,
      timeLabelAr: rfq.status,
      timeLabelEn: rfq.status,
      targetRoute: 'orders',
      isUnread: isEmergency || isApproved || rfq.status === 'بانتظار اعتماد السعر',
    });
  }

  // 4. Unfinished Meal Cart Reminder
  const totalCartUnits = params.cartItems.reduce((sum, i) => sum + i.quantity, 0);
  if ((totalCartUnits > 0 || params.bzCartCount > 0) && !dismissed.has('smart_cart_pending')) {
    items.push({
      id: 'smart_cart_pending',
      sourceType: 'cart_reminder',
      urgency: 'upcoming',
      titleAr: 'لديك وجبات جاهزة في السلة بانتظار التأكيد',
      titleEn: 'Meals waiting in your cart for confirmation',
      bodyAr:
        totalCartUnits > 0
          ? `تضم السلة ${totalCartUnits} وجبة يمكنك تحويلها الآن لطلب تسعير أو توريد إعاشة.`
          : `لديك ${params.bzCartCount} أصناف في سلة باسط زيرو بانتظار الإرسال.`,
      bodyEn: `You have ${totalCartUnits || params.bzCartCount} items ready to submit.`,
      timeLabelAr: 'جاهز للإرسال',
      timeLabelEn: 'Ready now',
      targetRoute: totalCartUnits > 0 ? 'orders' : 'basit_zero',
      isUnread: true,
    });
  }

  // 5. Real-Time Firestore Scoped Notifications
  for (const fn of params.firestoreNotifications) {
    if (dismissed.has(fn.notifId)) continue;
    const mappedRoute: ExtendedAppRoute =
      fn.targetSection === 'orders'
        ? 'orders'
        : fn.targetSection === 'basit_zero'
          ? 'basit_zero'
          : fn.targetSection === 'central_kitchens'
            ? 'central_kitchens'
            : 'home';
    items.push({
      id: fn.notifId,
      sourceType: 'firestore_notif',
      urgency: fn.status === 'new' ? 'urgent' : 'info',
      titleAr: fn.titleAr,
      titleEn: fn.titleEn,
      bodyAr: fn.bodyAr,
      bodyEn: fn.bodyEn,
      timeLabelAr:
        fn.status === 'new' ? 'جديد' : fn.status === 'read' ? 'مقروء' : 'معالج',
      timeLabelEn:
        fn.status === 'new' ? 'New' : fn.status === 'read' ? 'Read' : 'Processed',
      targetRoute: mappedRoute,
      notifId: fn.notifId,
      notifStatus: fn.status,
      isUnread: fn.status === 'new',
    });
  }

  const weight = { urgent: 0, upcoming: 1, info: 2 } as const;
  return items.sort((a, b) => {
    const wDiff = weight[a.urgency] - weight[b.urgency];
    if (wDiff !== 0) return wDiff;
    return (a.minutesUntil ?? 9999) - (b.minutesUntil ?? 9999);
  });
}

export function getBrowserPushPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestBrowserPushPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (window.Notification.permission === 'granted') return 'granted';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function dispatchBrowserNotification(title: string, body: string): boolean {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    window.Notification.permission !== 'granted'
  ) {
    return false;
  }
  try {
    new window.Notification(title, {
      body,
      icon: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}
