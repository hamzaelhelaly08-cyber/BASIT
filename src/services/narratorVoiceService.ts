import type { LanguageCode } from '../data/phase1Data';

export type NarratorVoicePreset =
  | 'Kore'
  | 'Aoede'
  | 'Leda'
  | 'Zephyr'
  | 'Puck'
  | 'Charon'
  | 'Fenrir'
  | 'Orus';

/** Default official Egyptian female Cairo International Airport / flight-attendant style voice */
export const NARRATOR_VOICE_DEFAULT: NarratorVoicePreset = 'Kore';

export const NARRATOR_VOICE_LABELS: Record<
  NarratorVoicePreset,
  { ar: string; en: string }
> = {
  Kore: { ar: 'مذيعة مطار القاهرة (رسمي)', en: 'Cairo Airport Official (Female)' },
  Aoede: { ar: 'مضيفة ضيافة (دافئ)', en: 'Hospitality Host (Warm Female)' },
  Leda: { ar: 'أكاديمية هادئة (أنثى)', en: 'Calm Academic (Female)' },
  Zephyr: { ar: 'مساعدة ودودة', en: 'Friendly Assistant' },
  Puck: { ar: 'شبابي حيوي', en: 'Energetic' },
  Charon: { ar: 'مذيع رزين', en: 'Formal Deep' },
  Fenrir: { ar: 'واثق حازم', en: 'Confident' },
  Orus: { ar: 'هادئ عميق', en: 'Calm Deep' },
};

const MAX_CLIENT_AUDIO_CACHE = 24;
const clientAudioUrlCache = new Map<string, string>();

let activeAudioEl: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;
let playbackToken = 0;

function base64ToWavObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function cacheAudioUrl(key: string, url: string): void {
  if (clientAudioUrlCache.has(key)) return;
  if (clientAudioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
    const oldestKey = clientAudioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = clientAudioUrlCache.get(oldestKey);
      clientAudioUrlCache.delete(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
    }
  }
  clientAudioUrlCache.set(key, url);
}

export function stopEgyptianNarratorVoice(): void {
  playbackToken += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // ignore abort errors
    }
    activeAbortController = null;
  }

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.onplay = null;
    } catch {
      // ignore audio stop errors
    }
    activeAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore speech synthesis errors
    }
  }
}

export interface PlayEgyptianNarratorParams {
  text: string;
  lang?: LanguageCode;
  voice?: NarratorVoicePreset;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

/**
 * Plays text using the real Egyptian female official academic announcer voice
 * (Cairo International Airport / flight-attendant style) served by POST /api/ai-studio/tts.
 */
export async function playEgyptianNarratorVoice(
  params: PlayEgyptianNarratorParams
): Promise<boolean> {
  const cleanText = params.text.trim().slice(0, 600);
  if (!cleanText || typeof window === 'undefined') {
    params.onEnd?.();
    return false;
  }

  stopEgyptianNarratorVoice();
  const myToken = playbackToken;

  const isArabic =
    params.lang === 'ar' ||
    (params.lang !== 'en' && /[\u0600-\u06FF]/.test(cleanText));
  const langKey: 'ar' | 'en' = isArabic ? 'ar' : 'en';
  const voice = params.voice || NARRATOR_VOICE_DEFAULT;
  const cacheKey = `v2|${langKey}|${voice}|${cleanText}`;

  let objectUrl = clientAudioUrlCache.get(cacheKey);

  if (!objectUrl) {
    const controller = new AbortController();
    activeAbortController = controller;
    try {
      const response = await fetch('/api/ai-studio/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          lang: langKey,
          voice,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; audioBase64?: string; mimeType?: string; messageAr?: string; messageEn?: string }
        | null;

      if (myToken !== playbackToken) return false;

      if (!response.ok || !payload?.ok || !payload.audioBase64) {
        const msg =
          (isArabic ? payload?.messageAr : payload?.messageEn) ||
          (isArabic
            ? 'تعذر تشغيل صوت الراوي حالياً، يرجى المحاولة مرة أخرى.'
            : 'Unable to play narrator voice right now.');
        params.onError?.(msg);
        params.onEnd?.();
        return false;
      }

      objectUrl = base64ToWavObjectUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      cacheAudioUrl(cacheKey, objectUrl);
    } catch (err) {
      if (myToken !== playbackToken) return false;
      if (err instanceof DOMException && err.name === 'AbortError') return false;
      params.onError?.(
        isArabic
          ? 'تعذر الاتصال بخدمة الراوي الصوتي حالياً.'
          : 'Unable to reach narrator voice service right now.'
      );
      params.onEnd?.();
      return false;
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  }

  if (myToken !== playbackToken || !objectUrl) return false;

  try {
    const audio = new Audio(objectUrl);
    audio.preload = 'auto';
    audio.volume = 1.0;
    activeAudioEl = audio;

    audio.onplay = () => {
      if (myToken === playbackToken) params.onStart?.();
    };
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (myToken === playbackToken) params.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (myToken === playbackToken) {
        params.onError?.(
          isArabic ? 'تعذر تشغيل الملف الصوتي.' : 'Unable to play audio clip.'
        );
        params.onEnd?.();
      }
    };

    await audio.play();
    return true;
  } catch {
    if (myToken === playbackToken) {
      activeAudioEl = null;
      params.onEnd?.();
    }
    return false;
  }
}
