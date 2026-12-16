import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Loader2, Sparkles, Send, Keyboard } from 'lucide-react';
import { transcribeFinanceVoice, type VoiceParsedFields } from '../services/ownerFinanceService';
import {
  runGeminiVoiceAssistant,
  type GeminiAssistantResponse,
} from '../services/aiAssistantService';

interface SmartVoiceMicButtonProps {
  context: string;
  fmToken?: string | null;
  mode?: 'finance' | 'assistant';
  lang?: 'ar' | 'en';
  onParsed: (fields: VoiceParsedFields) => void;
  onAssistantResponse?: (resp: GeminiAssistantResponse) => void;
  onError?: (msg: string) => void;
  compact?: boolean;
  labelAr?: string;
}

function pickSupportedAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    } catch {
      // ignore invalid codec check
    }
  }
  return undefined;
}

export const SmartVoiceMicButton: React.FC<SmartVoiceMicButtonProps> = ({
  context,
  fmToken = null,
  mode = 'finance',
  lang = 'ar',
  onParsed,
  onAssistantResponse,
  onError,
  compact = false,
  labelAr = 'المايك الاحترافي (إدخال صوتي ذكي)',
}) => {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [lastTranscript, setLastTranscript] = useState('');
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [fallbackDraft, setFallbackDraft] = useState('');
  const [statusHint, setStatusHint] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<{ stop?: () => void } | null>(null);

  useEffect(() => {
    if (!recording) {
      setRecordingSeconds(0);
      return;
    }
    const id = window.setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev >= 45 && mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (recognitionRef.current?.stop) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = typeof reader.result === 'string' ? reader.result : '';
        resolve(res);
      };
      reader.onerror = () => reject(new Error('تعذر قراءة الملف الصوتي'));
      reader.readAsDataURL(blob);
    });

  const dispatchToGemini = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    textTranscript?: string;
  }) => {
    setProcessing(true);
    setStatusHint('');
    try {
      if (mode === 'assistant') {
        const resp = await runGeminiVoiceAssistant({
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          textTranscript: payload.textTranscript,
          context,
          lang,
        });
        setLastTranscript(resp.transcript || payload.textTranscript || '');
        onParsed(resp.parsed);
        onAssistantResponse?.(resp);
        return;
      }

      try {
        const result = await transcribeFinanceVoice({
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          textTranscript: payload.textTranscript,
          context,
          fmToken,
        });
        setLastTranscript(result.transcript);
        onParsed(result.parsed);
      } catch (finErr) {
        const msg = finErr instanceof Error ? finErr.message : '';
        if (msg.includes('401') || msg.includes('متاح فقط للمالك')) {
          const resp = await runGeminiVoiceAssistant({
            audioBase64: payload.audioBase64,
            mimeType: payload.mimeType,
            textTranscript: payload.textTranscript,
            context,
            lang,
          });
          setLastTranscript(resp.transcript || payload.textTranscript || '');
          onParsed(resp.parsed);
          onAssistantResponse?.(resp);
        } else {
          throw finErr;
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'تعذر معالجة الصوت بالذكاء الاصطناعي.';
      setStatusHint(errMsg);
      onError?.(errMsg);
    } finally {
      setProcessing(false);
    }
  };

  const handleSpeechRecognitionFallback = (permissionReason?: string) => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: (ev: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: (ev: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setShowTextFallback(true);
      const hint =
        permissionReason ||
        'إذن الميكروفون محجوب داخل نافذة المعاينة — يمكنك الإملاء الصوتي عبر لوحة المفاتيح أو كتابة الأمر مباشرة بالأسفل.';
      setStatusHint(hint);
      onError?.(hint);
      return;
    }

    try {
      const recognition = new SR();
      recognitionRef.current = recognition;
      recognition.lang = lang === 'en' ? 'en-US' : 'ar-EG';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setRecording(true);
      setStatusHint('جاري الاستماع عبر التعرف الصوتي...');

      recognition.onresult = async (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim() || '';
        setRecording(false);
        if (!spoken) return;
        await dispatchToGemini({ textTranscript: spoken });
      };

      recognition.onerror = () => {
        setRecording(false);
        setShowTextFallback(true);
        const hint =
          'تعذر الوصول للميكروفون من المتصفح. يمكنك استخدام زر المايك في لوحة المفاتيح أو كتابة الأمر هنا مباشرة للمساعد الذكي.';
        setStatusHint(hint);
        onError?.(hint);
      };

      recognition.onend = () => {
        setRecording(false);
      };

      recognition.start();
    } catch {
      setRecording(false);
      setShowTextFallback(true);
      setStatusHint('اكتب أمرك الصوتي هنا أو استخدم إملاء لوحة المفاتيح ليقوم المساعد الذكي بتنفيذه فوراً.');
    }
  };

  const toggleRecording = async () => {
    if (processing) return;

    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        return;
      }
      if (recognitionRef.current?.stop) {
        recognitionRef.current.stop();
        setRecording(false);
        return;
      }
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      handleSpeechRecognitionFallback();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = pickSupportedAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const effectiveMime = (recorder.mimeType || preferredMime || 'audio/webm').split(';')[0].trim();
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        setRecording(false);
        stopTracks();
        const blob = new Blob(chunksRef.current, { type: effectiveMime });
        chunksRef.current = [];
        if (blob.size < 160) {
          const msg = 'التسجيل قصير جداً، اضغط وتحدث لمدة ثانيتين على الأقل ثم أوقف التسجيل.';
          setStatusHint(msg);
          onError?.(msg);
          return;
        }
        try {
          const base64DataUrl = await blobToBase64(blob);
          await dispatchToGemini({
            audioBase64: base64DataUrl,
            mimeType: effectiveMime,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'تعذر قراءة التسجيل الصوتي.';
          setStatusHint(msg);
          onError?.(msg);
        }
      };

      recorder.start(250);
      setRecording(true);
      setStatusHint('جاري التسجيل... تحدث الآن ثم اضغط لإيقاف وإرسال الصوت للمساعد الذكي.');
    } catch {
      stopTracks();
      handleSpeechRecognitionFallback(
        'تم منع المايك من إعدادات المتصفح/الإطار، تم تفعيل الإدخال النصي وإملاء لوحة المفاتيح كبديل فوري.'
      );
    }
  };

  const handleSubmitFallbackText = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = fallbackDraft.trim();
    if (!cleaned || processing) return;
    setFallbackDraft('');
    await dispatchToGemini({ textTranscript: cleaned });
  };

  const mm = String(Math.floor(recordingSeconds / 60)).padStart(2, '0');
  const ss = String(recordingSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-1.5 min-w-0">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleRecording}
          disabled={processing}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs ${
            recording
              ? 'bg-rose-600 text-white animate-pulse border-2 border-[#FFD966]'
              : 'bg-gradient-to-r from-[#D41872] to-[#4F0C36] text-white border border-[#E5B869]/70 hover:brightness-110'
          } ${compact ? 'w-auto' : 'flex-1'} disabled:opacity-60`}
        >
          {processing ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : recording ? (
            <Square className="w-3.5 h-3.5 shrink-0 fill-current" />
          ) : (
            <Mic className="w-4 h-4 shrink-0" />
          )}
          <span className="leading-snug text-center">
            {processing
              ? 'جاري التحليل الذكي...'
              : recording
                ? `إيقاف وإرسال (${mm}:${ss})`
                : labelAr}
          </span>
        </button>

        {!compact && (
          <button
            type="button"
            onClick={() => setShowTextFallback((v) => !v)}
            title="إملاء / أمر كتابي سريع للمساعد الذكي"
            aria-label="إملاء أو أمر كتابي سريع للمساعد الذكي"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer hover:bg-[#4A004F] shrink-0"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        )}
      </div>

      {showTextFallback && (
        <form onSubmit={handleSubmitFallbackText} className="flex items-center gap-1.5 pt-0.5">
          <input
            type="text"
            value={fallbackDraft}
            onChange={(e) => setFallbackDraft(e.target.value)}
            placeholder="اكتب أو أملِ عبر المايك: أضف 300 كرتونة..."
            className="flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg bg-[#250027] text-white border border-[#F5B335]/55 text-[11px] font-bold placeholder:text-white/50 focus:outline-none focus:border-[#FFD966]"
          />
          <button
            type="submit"
            disabled={processing || !fallbackDraft.trim()}
            className="min-h-[34px] px-2.5 rounded-lg bg-[#F5B335] text-[#250027] text-[11px] font-black flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Send className="w-3 h-3" />
            <span>تنفيذ</span>
          </button>
        </form>
      )}

      {statusHint && !lastTranscript && (
        <div className="px-2.5 py-1 rounded-lg bg-[#38003C] border border-[#F5B335]/40 text-[10px] font-bold text-[#FFD966] leading-snug">
          {statusHint}
        </div>
      )}

      {lastTranscript && (
        <div className="px-2.5 py-1.5 rounded-lg bg-[#38003C] border border-[#F5B335]/50 text-[10px] font-bold text-[#FFD966] flex items-start gap-1.5 break-words">
          <Sparkles className="w-3.5 h-3.5 text-[#FF3BCF] shrink-0 mt-0.5" />
          <span className="min-w-0">الأمر المُلتقط: «{lastTranscript}»</span>
        </div>
      )}
    </div>
  );
};
