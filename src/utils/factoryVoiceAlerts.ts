import type { LanguageCode } from '../data/phase1Data';
import {
  playEgyptianNarratorVoice,
  stopEgyptianNarratorVoice,
} from '../services/narratorVoiceService';

export interface FactoryShiftScheduleItem {
  shiftId: 'shift_morning' | 'shift_midday' | 'shift_night';
  nameAr: string;
  nameEn: string;
  deliveryTime: string; // HH:mm
  windowAr: string;
  windowEn: string;
  focusAr: string;
  focusEn: string;
  defaultGateAr: string;
  defaultGateEn: string;
}

export interface FactoryShiftCountdown extends FactoryShiftScheduleItem {
  minutesUntil: number;
  isDueNow: boolean;
  isArrived: boolean;
}

export const FACTORY_DELIVERY_SHIFTS: FactoryShiftScheduleItem[] = [
  {
    shiftId: 'shift_morning',
    nameAr: 'الوردية الصباحية الأولى',
    nameEn: 'First Morning Shift',
    deliveryTime: '06:30',
    windowAr: '06:30 ص — 09:00 ص',
    windowEn: '06:30 AM — 09:00 AM',
    focusAr: 'وجبات إفطار وسندوتشات طازجة + مشروبات ساخنة',
    focusEn: 'Fresh breakfast meals, sandwiches & hot beverages',
    defaultGateAr: 'بوابة استلام المصنع الرئيسية',
    defaultGateEn: 'Main Plant Receiving Gate',
  },
  {
    shiftId: 'shift_midday',
    nameAr: 'وردية الغداء الرئيسية',
    nameEn: 'Main Lunch Shift',
    deliveryTime: '12:30',
    windowAr: '12:30 م — 03:30 م',
    windowEn: '12:30 PM — 03:30 PM',
    focusAr: 'وجبات مصانع حرارية محكمة الغلق مطابقة لمعايير HACCP',
    focusEn: 'Sealed thermal HACCP-certified factory meal boxes',
    defaultGateAr: 'بوابة التوريد الحراري HACCP',
    defaultGateEn: 'Thermal HACCP Dispatch Gate',
  },
  {
    shiftId: 'shift_night',
    nameAr: 'الوردية الليلية',
    nameEn: 'Night Production Shift',
    deliveryTime: '21:30',
    windowAr: '09:30 م — 12:00 ص',
    windowEn: '09:30 PM — 12:00 AM',
    focusAr: 'عبوات جاهزة للتسخين الفوري بالميكرويف مع حفظ حراري',
    focusEn: 'Microwave-ready sealed thermal evening rations',
    defaultGateAr: 'بوابة الوردية المسائية',
    defaultGateEn: 'Night Shift Logistics Gate',
  },
];

const LS_FACTORY_VOICE_ENABLED = 'basit_factory_voice_alerts_enabled_v1';
const LS_FACTORY_CUSTOM_TIMES = 'basit_factory_shift_times_v1';

let dispatchAudioCtx: AudioContext | null = null;

function getDispatchAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!dispatchAudioCtx) {
    try {
      dispatchAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (dispatchAudioCtx.state === 'suspended') {
    void dispatchAudioCtx.resume().catch(() => {});
  }
  return dispatchAudioCtx;
}

export function isFactoryVoiceAlertEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(LS_FACTORY_VOICE_ENABLED);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setFactoryVoiceAlertEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(LS_FACTORY_VOICE_ENABLED, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function readFactoryCustomTimes(): Partial<Record<FactoryShiftScheduleItem['shiftId'], string>> {
  try {
    const raw = window.localStorage.getItem(LS_FACTORY_CUSTOM_TIMES);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeFactoryCustomTimes(
  next: Partial<Record<FactoryShiftScheduleItem['shiftId'], string>>
): void {
  try {
    window.localStorage.setItem(LS_FACTORY_CUSTOM_TIMES, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getResolvedFactoryShifts(): FactoryShiftScheduleItem[] {
  const custom = readFactoryCustomTimes();
  return FACTORY_DELIVERY_SHIFTS.map((shift) => {
    const override = custom[shift.shiftId];
    if (override && /^[0-2][0-9]:[0-5][0-9]$/.test(override)) {
      return {
        ...shift,
        deliveryTime: override,
      };
    }
    return shift;
  });
}

export function computeFactoryShiftCountdowns(
  leadMinutesBefore = 20,
  now = new Date()
): FactoryShiftCountdown[] {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const shifts = getResolvedFactoryShifts();
  return shifts
    .map((shift) => {
      const [hh, mm] = shift.deliveryTime.split(':').map(Number);
      const targetMin = (hh || 0) * 60 + (mm || 0);
      let diff = targetMin - nowMinutes;
      if (diff < -15) diff += 24 * 60;
      const isArrived = diff <= 2 && diff >= -15;
      const isDueNow = diff <= leadMinutesBefore && diff >= -15;
      return {
        ...shift,
        minutesUntil: diff,
        isDueNow,
        isArrived,
      };
    })
    .sort((a, b) => a.minutesUntil - b.minutesUntil);
}

/** Crisp 3-chime broadcast bell signaling an urgent factory meal delivery dispatch */
export function playFactoryDispatchChime(): void {
  const ctx = getDispatchAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [
    { freq: 587.33, offset: 0, dur: 0.16 }, // D5
    { freq: 783.99, offset: 0.14, dur: 0.16 }, // G5
    { freq: 1046.5, offset: 0.28, dur: 0.34 }, // C6
  ];
  notes.forEach(({ freq, offset, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + dur + 0.03);
  });
}

export function stopFactoryVoiceAlert(): void {
  stopEgyptianNarratorVoice();
}

export function buildFactoryVoiceAnnouncementText(params: {
  lang: LanguageCode;
  shiftName: string;
  deliveryTime?: string;
  gateOrFactory?: string;
  mealCount?: string;
  customMessage?: string;
}): string {
  const isRtl = params.lang === 'ar';
  if (params.customMessage && params.customMessage.trim().length > 0) {
    return isRtl
      ? `سيداتنا وسادتنا، إعلان رسمي من منظومة باسط لإعاشة المصانع: ${params.customMessage.trim()}`
      : `Ladies and gentlemen, an official announcement from BASIT Factory Operations: ${params.customMessage.trim()}`;
  }

  if (isRtl) {
    const gatePart = params.gateOrFactory ? ` عبر ${params.gateOrFactory}` : '';
    const countPart = params.mealCount ? `، بإجمالي ${params.mealCount} وجبة ساخنة` : '';
    const timePart = params.deliveryTime ? ` الساعة ${params.deliveryTime}` : '';
    return `سيداتنا وسادتنا، تنبيه رسمي من منظومة باسط لإعاشة المصانع. نحيطكم علماً باقتراب موعد تسليم وجبات ${params.shiftName}${timePart}${gatePart}${countPart}. يرجى التكرم بالتوجه إلى بوابة الاستلام ومراجعة مطابقة التغليف الحراري. شكراً لحسن تعاونكم.`;
  }

  const gatePart = params.gateOrFactory ? ` at ${params.gateOrFactory}` : '';
  const countPart = params.mealCount ? `, ${params.mealCount} hot meals` : '';
  const timePart = params.deliveryTime ? ` at ${params.deliveryTime}` : '';
  return `Ladies and gentlemen, an official notice from BASIT Factory Operations. ${params.shiftName} meal delivery${timePart}${gatePart}${countPart} is arriving shortly. Kindly proceed to the receiving gate to inspect the sealed HACCP thermal packs. Thank you.`;
}

/** Plays airport-style dispatch chime + speaks via the real Egyptian female academic narrator voice */
export function triggerFactoryVoiceAnnouncement(params: {
  lang: LanguageCode;
  message: string;
  forceSpeak?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}): { chimePlayed: boolean; speechStarted: boolean } {
  const enabled = params.forceSpeak || isFactoryVoiceAlertEnabled();
  if (!enabled) {
    return { chimePlayed: false, speechStarted: false };
  }

  playFactoryDispatchChime();

  window.setTimeout(() => {
    void playEgyptianNarratorVoice({
      text: params.message,
      lang: params.lang,
      onStart: params.onStart,
      onEnd: params.onEnd,
    });
  }, 260);

  return { chimePlayed: true, speechStarted: true };
}
