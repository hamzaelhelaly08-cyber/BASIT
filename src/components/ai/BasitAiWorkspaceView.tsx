import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Box,
  CheckCircle2,
  Copy,
  FileAudio,
  ImagePlus,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Radio,
  RotateCcw,
  Scale,
  Search,
  Send,
  Sparkles,
  Square,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../../data/phase1Data';
import {
  evaluateDecisionRequest,
  float32ToPcm16Base64,
  getLiveWebSocketUrl,
  pcm16Base64ToFloat32,
  runSemanticSearch,
  streamStudioChat,
  transcribeAudioClip,
  type StudioChatModelId,
  type StudioChatPresetId,
  type StudioDecisionAnswers,
  type StudioDecisionPresetId,
  type StudioSemanticMatch,
} from '../../services/geminiStudioService';
import { NARRATOR_VOICE_LABELS } from '../../services/narratorVoiceService';
import { Basit3DShowcaseView } from './Basit3DShowcaseView';

export type AiStudioTabId = 'chat' | 'voice' | 'transcribe' | 'search' | 'decide' | '3d';

interface BasitAiWorkspaceViewProps {
  lang: LanguageCode;
  initialTab?: AiStudioTabId;
  onNavigateSection: (route: string) => void;
  onShowToast?: (msg: string) => void;
}

interface ThreadMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
}

const CHAT_PRESETS: { id: StudioChatPresetId; ar: string; en: string }[] = [
  { id: 'general', ar: 'عام', en: 'General' },
  { id: 'catering', ar: 'التموين والمطابخ', en: 'Catering' },
  { id: 'basit_zero', ar: 'باسط زيرو 0%', en: 'BASIT ZERO' },
  { id: 'export', ar: 'التصدير الزراعي', en: 'Export' },
  { id: 'healthy', ar: 'باسط هيلثي', en: 'Healthy' },
];

const LIVE_VOICES = ['Kore', 'Aoede', 'Leda', 'Zephyr', 'Puck', 'Charon', 'Fenrir', 'Orus'] as const;

const DECISION_SAMPLES: Record<StudioDecisionPresetId, { ar: string; en: string }> = {
  catering_rfq: {
    ar: 'نحتاج توريد 450 وجبة غداء ساخنة يومياً لمصنع بالعاشر من رمضان بدءاً من صباح الغد بتغليف حراري.',
    en: 'We need urgent daily thermal meal supply for 450 factory workers in 10th of Ramadan starting tomorrow morning.',
  },
  basit_zero_onboarding: {
    ar: 'مطبخ منزلي متخصص في البرجر والأطباق السريعة بمدينة نصر، لدينا قائمة من 12 صنف وتغليف جاهز ونرغب بالانضمام بعمولة 0%.',
    en: 'New burger cloud kitchen in Nasr City with 12 SKUs and delivery packaging ready to launch at 0% commission.',
  },
  export_shipment: {
    ar: 'طلب توريد 20 طن برتقال نافل درجة أولى مبرد CIF إلى ميناء روتردام الشهر القادم مع شهادة فحص الجودة.',
    en: 'Requesting 20MT Grade-A Navel Oranges CIF Rotterdam Port next month with phytosanitary certification.',
  },
};

const DECISION_QUESTION_LABELS: Record<
  string,
  { ar: string; en: string; yesAr?: string; yesEn?: string; noAr?: string; noEn?: string }
> = {
  is_urgent_dispatch: {
    ar: 'أولوية التنفيذ والطوارئ',
    en: 'Dispatch Priority & Urgency',
    yesAr: 'عاجل · تنفيذ فوري',
    yesEn: 'Urgent Dispatch',
    noAr: 'عادي · مجدول',
    noEn: 'Standard Schedule',
  },
  service_sector: {
    ar: 'تصنيف القطاع التشغيلي',
    en: 'Operational Sector Match',
  },
  rfq_clarity_score: {
    ar: 'درجة وضوح وجاهزية الطلب',
    en: 'Request Clarity & Readiness Score',
  },
  is_complete_brand: {
    ar: 'اكتمال بيانات المشروع للانضمام',
    en: 'Onboarding Profile Completeness',
    yesAr: 'بيانات مكتملة',
    yesEn: 'Complete Profile',
    noAr: 'بيانات ناقصة',
    noEn: 'Needs Details',
  },
  business_type: {
    ar: 'نموذج نشاط المطعم / المطبخ',
    en: 'Kitchen / Restaurant Business Model',
  },
  growth_readiness: {
    ar: 'جاهزية الانطلاق عبر باسط زيرو 0%',
    en: 'BASIT ZERO Launch Readiness',
  },
  is_viable_export: {
    ar: 'وضوح وقابلية تنفيذ طلب التصدير',
    en: 'Export Request Actionability',
    yesAr: 'طلب تصدير قابل للتنفيذ',
    yesEn: 'Viable Export Intent',
    noAr: 'يتطلب تفاصيل إضافية',
    noEn: 'Needs Trade Specs',
  },
  shipment_category: {
    ar: 'فئة المحاصيل والشحنة المطلوبة',
    en: 'Export Crop Category',
  },
  documentation_completeness: {
    ar: 'اكتمال مواصفات ومستندات التصدير',
    en: 'Trade Spec & Document Completeness',
  },
};

const DECISION_OPTION_LABELS: Record<string, { ar: string; en: string }> = {
  charity_relief: { ar: 'أعمال الخير والإغاثة', en: 'Charity & Relief' },
  corporate_events: { ar: 'الضيافة والمؤتمرات', en: 'Corporate & Events' },
  factory_shifts: { ar: 'المصانع والورديات', en: 'Factory Shifts' },
  healthy_clinical: { ar: 'التغذية الصحية والمستشفيات', en: 'Healthy & Clinical' },
  cloud_kitchen: { ar: 'مطبخ سحابي للتوصيل', en: 'Cloud Kitchen' },
  home_kitchen: { ar: 'مطبخ منزلي منتج', en: 'Home Kitchen' },
  new_restaurant: { ar: 'مطعم جديد ناشئ', en: 'Startup Restaurant' },
  citrus_fresh: { ar: 'موالح طازجة (برتقال/ليمون)', en: 'Fresh Citrus' },
  strawberries_berries: { ar: 'فراولة وتوتيات', en: 'Strawberries & Berries' },
  vegetables_frozen: { ar: 'خضروات طازجة ومجمدة', en: 'Fresh & Frozen Vegetables' },
  other: { ar: 'قطاع عام / متعدد', en: 'General / Other' },
};

const SCORE_LEVEL_LABELS: { ar: string; en: string }[] = [
  { ar: 'ضعيف', en: 'Very Low' },
  { ar: 'محدود', en: 'Basic' },
  { ar: 'متوسط', en: 'Moderate' },
  { ar: 'جيد', en: 'Clear' },
  { ar: 'مكتمل', en: 'Ready' },
];

function pickSupportedStudioAudioMime(): string | undefined {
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
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // ignore unsupported codec check
    }
  }
  return undefined;
}

export const BasitAiWorkspaceView: React.FC<BasitAiWorkspaceViewProps> = ({
  lang,
  initialTab = 'chat',
  onNavigateSection,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const [activeTab, setActiveTab] = useState<AiStudioTabId>(initialTab);

  // =========================================================================
  // TAB 1: Streaming Chatbot
  // =========================================================================
  const [chatModel, setChatModel] = useState<StudioChatModelId>('gemini-helium');
  const [chatPreset, setChatPreset] = useState<StudioChatPresetId>('general');
  const [chatInput, setChatInput] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [chatStreaming, setChatStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [previousInteractionId, setPreviousInteractionId] = useState<string | undefined>(undefined);
  const [chatMessages, setChatMessages] = useState<ThreadMessage[]>([
    {
      id: 'init-welcome',
      role: 'model',
      text: isRtl
        ? 'مرحباً بك في استوديو باسط الذكي. اختر وضع الإجابة والمسار واضغط إرسال لبدء محادثة تفاعلية فورية.'
        : 'Welcome to the BASIT Smart Studio. Pick a response speed and topic preset below to begin a live conversation.',
    },
  ]);
  const chatFeedRef = useRef<HTMLDivElement | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    chatFeedRef.current?.scrollTo({
      top: chatFeedRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [chatMessages]);

  const handleSendChat = async (rawText?: string) => {
    const clean = (rawText ?? chatInput).trim();
    if (!clean || chatStreaming) return;

    setChatInput('');
    setChatError(null);
    setLastFailedPrompt(null);
    const userMsg: ThreadMessage = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const botId = `m-${Date.now() + 1}`;
    const placeholderBot: ThreadMessage = { id: botId, role: 'model', text: '' };
    const historySnapshot = chatMessages
      .filter((m) => m.id !== 'init-welcome' && m.text.trim().length > 0)
      .map((m) => ({ role: m.role, text: m.text }));

    setChatMessages((prev) => [...prev, userMsg, placeholderBot]);
    setChatStreaming(true);

    const controller = new AbortController();
    chatAbortRef.current = controller;

    try {
      const result = await streamStudioChat(
        {
          message: clean,
          model: chatModel,
          preset: chatPreset,
          lang,
          previousInteractionId,
          history: historySnapshot,
        },
        {
          signal: controller.signal,
          onMeta: (id) => {
            if (id) setPreviousInteractionId(id);
          },
          onDelta: (chunk) => {
            setChatMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, text: m.text + chunk } : m))
            );
          },
        }
      );
      if (result.interactionId) {
        setPreviousInteractionId(result.interactionId);
      }
      if (!result.fullText.trim()) {
        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  text: isRtl ? 'لم يصل رد نصي لهذه الرسالة، يمكنك إعادة المحاولة.' : 'No response returned for this turn. Please retry.',
                }
              : m
          )
        );
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : (isRtl ? 'تعذر إتمام المحادثة حالياً.' : 'Unable to complete chat right now.');
      setChatError(msg);
      setLastFailedPrompt(clean);
      setChatMessages((prev) => prev.filter((m) => m.id !== botId));
    } finally {
      setChatStreaming(false);
      chatAbortRef.current = null;
    }
  };

  // =========================================================================
  // TAB 2: Live Bidirectional Voice (gemini-4-live)
  // =========================================================================
  const [liveVoiceName, setLiveVoiceName] = useState<(typeof LIVE_VOICES)[number]>('Kore');
  const [voiceConnected, setVoiceConnected] = useState(false);
  const [voiceConnecting, setVoiceConnecting] = useState(false);
  const [voiceStatusMsg, setVoiceStatusMsg] = useState<string>('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceCaptions, setVoiceCaptions] = useState<{ id: string; speaker: 'user' | 'model'; text: string }[]>([]);
  const [voiceQuickText, setVoiceQuickText] = useState('');

  const voiceWsRef = useRef<WebSocket | null>(null);
  const voiceMicCtxRef = useRef<AudioContext | null>(null);
  const voicePlayCtxRef = useRef<AudioContext | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopLiveVoice = () => {
    try {
      voiceWsRef.current?.send(JSON.stringify({ type: 'audio_end' }));
      voiceWsRef.current?.close();
    } catch {
      // ignore
    }
    voiceWsRef.current = null;

    if (voiceProcessorRef.current) {
      try {
        voiceProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      voiceProcessorRef.current = null;
    }
    if (voiceStreamRef.current) {
      voiceStreamRef.current.getTracks().forEach((t) => t.stop());
      voiceStreamRef.current = null;
    }
    if (voiceMicCtxRef.current) {
      void voiceMicCtxRef.current.close().catch(() => {});
      voiceMicCtxRef.current = null;
    }
    activeAudioSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
    activeAudioSourcesRef.current.clear();
    nextPlayTimeRef.current = 0;

    if (voicePlayCtxRef.current) {
      void voicePlayCtxRef.current.close().catch(() => {});
      voicePlayCtxRef.current = null;
    }

    setVoiceConnected(false);
    setVoiceConnecting(false);
  };

  const appendVoiceCaption = (speaker: 'user' | 'model', chunk: string) => {
    setVoiceCaptions((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        return [...prev.slice(0, -1), { ...last, text: `${last.text}${chunk}` }];
      }
      return [...prev.slice(-18), { id: `${Date.now()}-${Math.random()}`, speaker, text: chunk }];
    });
  };

  const schedulePcm24kPlayback = (base64Pcm: string) => {
    const ctx = voicePlayCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const samples = pcm16Base64ToFloat32(base64Pcm);
    if (samples.length === 0) return;

    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(new Float32Array(samples), 0);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, nextPlayTimeRef.current);
    src.start(startAt);
    nextPlayTimeRef.current = startAt + buffer.duration;

    activeAudioSourcesRef.current.add(src);
    src.onended = () => {
      activeAudioSourcesRef.current.delete(src);
    };
  };

  const startLiveVoice = async () => {
    if (voiceConnected || voiceConnecting) return;
    setVoiceError(null);
    setVoiceConnecting(true);
    setVoiceStatusMsg(isRtl ? 'جارٍ تشغيل المايك والاتصال المباشر...' : 'Connecting microphone & live voice assistant...');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
        },
      });
      voiceStreamRef.current = stream;

      const micCtx = new AudioContext({ sampleRate: 16000 });
      voiceMicCtxRef.current = micCtx;
      const playCtx = new AudioContext({ sampleRate: 24000 });
      voicePlayCtxRef.current = playCtx;
      nextPlayTimeRef.current = playCtx.currentTime;

      const wsUrl = getLiveWebSocketUrl('/ws/live-voice', {
        lang,
        voice: liveVoiceName,
      });
      const ws = new WebSocket(wsUrl);
      voiceWsRef.current = ws;

      ws.onopen = () => {
        setVoiceStatusMsg(isRtl ? 'متصل — جاري تهيئة جلسة الصوت...' : 'Socket open — initializing live voice...');
      };

      ws.onmessage = (ev) => {
        let msg: Record<string, unknown> = {};
        try {
          msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
        } catch {
          return;
        }
        if (msg.type === 'ready') {
          setVoiceConnecting(false);
          setVoiceConnected(true);
          setVoiceStatusMsg(
            isRtl
              ? `متصل الآن بصوت ${NARRATOR_VOICE_LABELS[liveVoiceName].ar} — تحدثي أو تحدث مباشرة`
              : `Connected (${NARRATOR_VOICE_LABELS[liveVoiceName].en}) — Speak now`
          );

          const source = micCtx.createMediaStreamSource(stream);
          const processor = micCtx.createScriptProcessor(4096, 1, 1);
          voiceProcessorRef.current = processor;
          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBase64 = float32ToPcm16Base64(inputData);
            ws.send(
              JSON.stringify({
                type: 'audio',
                data: pcmBase64,
                mimeType: `audio/pcm;rate=${micCtx.sampleRate || 16000}`,
              })
            );
          };
          source.connect(processor);
          processor.connect(micCtx.destination);
        } else if (msg.type === 'audio' && typeof msg.data === 'string') {
          schedulePcm24kPlayback(msg.data);
        } else if (msg.type === 'interrupted') {
          activeAudioSourcesRef.current.forEach((s) => {
            try {
              s.stop();
            } catch {
              // ignore
            }
          });
          activeAudioSourcesRef.current.clear();
          nextPlayTimeRef.current = playCtx.currentTime;
        } else if (msg.type === 'input_transcript' && typeof msg.text === 'string') {
          appendVoiceCaption('user', msg.text);
        } else if (msg.type === 'output_transcript' && typeof msg.text === 'string') {
          appendVoiceCaption('model', msg.text);
        } else if (msg.type === 'text' && typeof msg.text === 'string') {
          appendVoiceCaption('model', msg.text);
        } else if (msg.type === 'error' && typeof msg.message === 'string') {
          setVoiceError(msg.message);
          stopLiveVoice();
        } else if (msg.type === 'closed') {
          stopLiveVoice();
        }
      };

      ws.onerror = () => {
        setVoiceError(isRtl ? 'تعذر الاتصال بخدمة الصوت المباشر.' : 'Live voice WebSocket error.');
        stopLiveVoice();
      };

      ws.onclose = () => {
        stopLiveVoice();
      };
    } catch (err) {
      setVoiceError(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'تعذر الوصول إلى الميكروفون.'
            : 'Microphone permission denied.'
      );
      stopLiveVoice();
    }
  };

  // =========================================================================
  // TAB 3: Transcribe Audio (Live Streaming + File / Recorded Clip)
  // =========================================================================
  const [liveTransActive, setLiveTransActive] = useState(false);
  const [liveTransText, setLiveTransText] = useState('');
  const [liveInterimText, setLiveInterimText] = useState('');
  const [transError, setTransError] = useState<string | null>(null);
  const [fileTransLoading, setFileTransLoading] = useState(false);
  const [fileTransMode, setFileTransMode] = useState<'verbatim' | 'summary'>('verbatim');
  const [fileTransResult, setFileTransResult] = useState('');
  const [isRecordingClip, setIsRecordingClip] = useState(false);

  const transWsRef = useRef<WebSocket | null>(null);
  const transMicCtxRef = useRef<AudioContext | null>(null);
  const transStreamRef = useRef<MediaStream | null>(null);
  const transProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const clipRecorderRef = useRef<MediaRecorder | null>(null);
  const clipStreamRef = useRef<MediaStream | null>(null);

  const stopLiveTranscribe = () => {
    try {
      transWsRef.current?.send(JSON.stringify({ type: 'audio_end' }));
      transWsRef.current?.close();
    } catch {
      // ignore
    }
    transWsRef.current = null;
    if (transProcessorRef.current) {
      try {
        transProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      transProcessorRef.current = null;
    }
    if (transStreamRef.current) {
      transStreamRef.current.getTracks().forEach((t) => t.stop());
      transStreamRef.current = null;
    }
    if (transMicCtxRef.current) {
      void transMicCtxRef.current.close().catch(() => {});
      transMicCtxRef.current = null;
    }
    setLiveTransActive(false);
    setLiveInterimText('');
  };

  const startLiveTranscribe = async () => {
    if (liveTransActive) return;
    setTransError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
      transStreamRef.current = stream;
      const micCtx = new AudioContext({ sampleRate: 16000 });
      transMicCtxRef.current = micCtx;

      const ws = new WebSocket(getLiveWebSocketUrl('/ws/live-transcribe', { lang }));
      transWsRef.current = ws;

      ws.onmessage = (ev) => {
        let msg: Record<string, unknown> = {};
        try {
          msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
        } catch {
          return;
        }
        if (msg.type === 'ready') {
          setLiveTransActive(true);
          const source = micCtx.createMediaStreamSource(stream);
          const processor = micCtx.createScriptProcessor(4096, 1, 1);
          transProcessorRef.current = processor;
          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const pcmBase64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0));
            ws.send(
              JSON.stringify({
                type: 'audio',
                data: pcmBase64,
                mimeType: `audio/pcm;rate=${micCtx.sampleRate || 16000}`,
              })
            );
          };
          source.connect(processor);
          processor.connect(micCtx.destination);
        } else if (msg.type === 'interim_transcript' && typeof msg.text === 'string') {
          setLiveInterimText(msg.text);
        } else if (msg.type === 'transcript' && typeof msg.text === 'string') {
          setLiveInterimText('');
          setLiveTransText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${msg.text}`);
        } else if (msg.type === 'error' && typeof msg.message === 'string') {
          setTransError(msg.message);
          stopLiveTranscribe();
        } else if (msg.type === 'closed') {
          stopLiveTranscribe();
        }
      };

      ws.onerror = () => {
        setTransError(isRtl ? 'تعذر بدء البث الصوتي للتفريغ.' : 'Live transcription connection failed.');
        stopLiveTranscribe();
      };
      ws.onclose = () => stopLiveTranscribe();
    } catch (err) {
      setTransError(err instanceof Error ? err.message : 'Mic access error');
      stopLiveTranscribe();
    }
  };

  const handleAudioFileUpload = (file: File | undefined) => {
    if (!file) return;
    setTransError(null);
    setFileTransLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const resultStr = typeof reader.result === 'string' ? reader.result : '';
        if (!resultStr) {
          throw new Error(isRtl ? 'الملف الصوتي المرفوع فارغ أو تالف.' : 'Audio file appears empty.');
        }
        const resp = await transcribeAudioClip({
          audioBase64: resultStr,
          mimeType: file.type || 'audio/webm',
          lang,
          mode: fileTransMode,
        });
        setFileTransResult(resp.transcript);
        onShowToast?.(isRtl ? 'تم تفريغ الصوت بنجاح.' : 'Audio transcribed successfully.');
      } catch (err) {
        setTransError(err instanceof Error ? err.message : (isRtl ? 'تعذر تفريغ الملف الصوتي.' : 'Transcription error'));
      } finally {
        setFileTransLoading(false);
      }
    };
    reader.onerror = () => {
      setFileTransLoading(false);
      setTransError(isRtl ? 'تعذر قراءة الملف الصوتي من الجهاز.' : 'Unable to read audio file.');
    };
    reader.readAsDataURL(file);
  };

  const toggleRecordClip = async () => {
    if (isRecordingClip) {
      clipRecorderRef.current?.stop();
      setIsRecordingClip(false);
      return;
    }
    setTransError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setTransError(
        isRtl
          ? 'التسجيل المباشر غير مدعوم في هذا الإطار — يمكنك رفع ملف صوتي جاهز.'
          : 'Audio recording is unavailable here — please upload an audio file instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      clipStreamRef.current = stream;
      const preferredMime = pickSupportedStudioAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      const effectiveMime = (recorder.mimeType || preferredMime || 'audio/webm').split(';')[0].trim();
      clipRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clipStreamRef.current = null;
        const blob = new Blob(chunks, { type: effectiveMime });
        if (blob.size < 160) {
          setTransError(
            isRtl
              ? 'التسجيل قصير جداً، تحدث لمدة ثانيتين على الأقل ثم أعد المحاولة.'
              : 'Recording too short, please speak for at least 2 seconds.'
          );
          return;
        }
        const file = new File([blob], 'recording.webm', { type: effectiveMime });
        handleAudioFileUpload(file);
      };
      recorder.start(250);
      setIsRecordingClip(true);
    } catch (err) {
      setTransError(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'تعذر الوصول للميكروفون، تأكد من السماح للإذن أو ارفع ملفاً صوتياً.'
            : 'Microphone permission denied. Please allow mic access or upload an audio file.'
      );
    }
  };

  // =========================================================================
  // TAB 4: Semantic & Multimodal Search (gemini-embedding-2)
  // =========================================================================
  const [searchQuery, setSearchQuery] = useState('');
  const [searchImagePreview, setSearchImagePreview] = useState<string | null>(null);
  const [searchImageMime, setSearchImageMime] = useState<string>('image/jpeg');
  const [searchAudioBase64, setSearchAudioBase64] = useState<string | null>(null);
  const [searchAudioMime, setSearchAudioMime] = useState<string>('audio/webm');
  const [searchAudioName, setSearchAudioName] = useState<string>('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<StudioSemanticMatch[]>([]);

  const handleRunSemanticSearch = async () => {
    if ((!searchQuery.trim() && !searchImagePreview && !searchAudioBase64) || searchLoading) return;
    setSearchLoading(true);
    setSearchError(null);
    try {
      const res = await runSemanticSearch({
        query: searchQuery.trim() || undefined,
        imageBase64: searchImagePreview || undefined,
        mimeType: searchImageMime,
        audioBase64: searchAudioBase64 || undefined,
        audioMimeType: searchAudioMime,
      });
      setSearchResults(res.results);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Semantic search failed');
    } finally {
      setSearchLoading(false);
    }
  };

  // =========================================================================
  // TAB 5: Calibrated Sort, Score & Decide (gemini-decision-1)
  // =========================================================================
  const [decidePreset, setDecidePreset] = useState<StudioDecisionPresetId>('catering_rfq');
  const [decideInput, setDecideInput] = useState(DECISION_SAMPLES.catering_rfq.ar);
  const [decideLoading, setDecideLoading] = useState(false);
  const [decideError, setDecideError] = useState<string | null>(null);
  const [decideAnswers, setDecideAnswers] = useState<StudioDecisionAnswers | null>(null);

  const handleRunDecision = async () => {
    if (!decideInput.trim() || decideLoading) return;
    setDecideLoading(true);
    setDecideError(null);
    try {
      const res = await evaluateDecisionRequest({
        text: decideInput.trim(),
        preset: decidePreset,
      });
      setDecideAnswers(res.answers);
    } catch (err) {
      setDecideError(err instanceof Error ? err.message : 'Decision evaluation failed');
    } finally {
      setDecideLoading(false);
    }
  };

  // Cleanup live sockets/audio if component unmounts
  useEffect(() => {
    return () => {
      chatAbortRef.current?.abort();
      stopLiveVoice();
      stopLiveTranscribe();
      if (clipStreamRef.current) {
        clipStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const tabs: { id: AiStudioTabId; labelAr: string; labelEn: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'chat', labelAr: 'المحادثة', labelEn: 'Chatbot', icon: MessageSquare },
    { id: 'voice', labelAr: 'صوت مباشر', labelEn: 'Live Voice', icon: Radio },
    { id: 'transcribe', labelAr: 'تفريغ الصوت', labelEn: 'Transcribe', icon: FileAudio },
    { id: 'search', labelAr: 'بحث دلالي', labelEn: 'Smart Search', icon: Search },
    { id: 'decide', labelAr: 'فرز وتقييم', labelEn: 'Decide', icon: Scale },
    { id: '3d', labelAr: 'مجسمات 3D', labelEn: '3D Studio', icon: Box },
  ];

  return (
    <div className="space-y-3.5 pb-6 text-[#111111]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Hero Banner */}
      <section className="rounded-2xl bg-white border border-[#D000A8]/22 p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-black text-[#68005F] leading-snug">
                {isRtl ? 'استوديو باسط للذكاء والـ 3D' : 'BASIT Smart AI & 3D Studio'}
              </h2>
              <p className="text-[10.5px] font-bold text-[#111111] leading-snug">
                {isRtl
                  ? 'محادثة متصلة · صوت حي · تفريغ · بحث دلالي · تقييم ذكي · 3D'
                  : 'Streaming Chat · Live Voice · Transcribe · Semantic Match · Scoring · 3D'}
              </p>
            </div>
          </div>
        </div>

        {/* 6 Capability Navigation Tabs */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all text-center leading-tight ${
                  active
                    ? 'basit-glass-btn-primary text-white shadow-sm'
                    : 'bg-[#FFFFFF] border border-[#D000A8]/20 text-[#111111] hover:border-[#68005F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="leading-snug">{isRtl ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =============================================================== */}
      {/* TAB 1: STREAMING CHATBOT                                        */}
      {/* =============================================================== */}
      {activeTab === 'chat' && (
        <section className="rounded-2xl bg-white border border-[#D000A8]/22 overflow-hidden shadow-sm flex flex-col">
          {/* Controls bar */}
          <div className="p-3 bg-[#FFFFFF] border-b border-[#D000A8]/15 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setChatModel('gemini-3.5-flash-lite')}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-black cursor-pointer transition-colors ${
                    chatModel === 'gemini-3.5-flash-lite'
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-white text-[#111111] border border-[#D000A8]/20'
                  }`}
                >
                  {isRtl ? 'رد فوري سريع' : 'Fast Instant'}
                </button>
                <button
                  type="button"
                  onClick={() => setChatModel('gemini-helium')}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-black cursor-pointer transition-colors ${
                    chatModel === 'gemini-helium'
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-white text-[#111111] border border-[#D000A8]/20'
                  }`}
                >
                  {isRtl ? 'عام ومتوازن' : 'General Smart'}
                </button>
                <button
                  type="button"
                  onClick={() => setChatModel('gemini-4-hydrogen')}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-black cursor-pointer transition-colors ${
                    chatModel === 'gemini-4-hydrogen'
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-white text-[#111111] border border-[#D000A8]/20'
                  }`}
                >
                  {isRtl ? 'تحليل متعمق' : 'Deep Analysis'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreviousInteractionId(undefined);
                  setChatError(null);
                  setLastFailedPrompt(null);
                  setChatMessages([
                    {
                      id: `reset-${Date.now()}`,
                      role: 'model',
                      text: isRtl
                        ? 'تم بدء جلسة محادثة جديدة.'
                        : 'Started a fresh conversation thread.',
                    },
                  ]);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isRtl ? 'محادثة جديدة' : 'New Chat'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {CHAT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setChatPreset(p.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                    chatPreset === p.id
                      ? 'bg-[#68005F] text-white border border-[#68005F]'
                      : 'bg-white text-[#111111] border border-[#D000A8]/20'
                  }`}
                >
                  {isRtl ? p.ar : p.en}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div ref={chatFeedRef} className="h-[320px] overflow-y-auto p-3.5 space-y-2.5 bg-[#FFFFFF]">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'basit-glass-btn-primary text-white font-bold'
                      : 'bg-white border border-[#D000A8]/20 text-[#111111] font-medium'
                  }`}
                >
                  {msg.role === 'model' && (
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-[#68005F] mb-1">
                      <Bot className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'مساعد باسط الذكي' : 'BASIT Smart Assistant'}</span>
                    </div>
                  )}
                  {msg.text || (chatStreaming ? (isRtl ? 'جارٍ صياغة الرد...' : 'Drafting response...') : '')}
                </div>
              </div>
            ))}
            {chatError && (
              <div className="rounded-xl bg-rose-50 border border-rose-300 px-3 py-2.5 text-xs font-bold text-rose-800 flex items-center justify-between gap-2">
                <span className="min-w-0 leading-snug">{chatError}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void handleSendChat(lastFailedPrompt)}
                    className="px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white text-[10.5px] font-black shrink-0 cursor-pointer"
                  >
                    {isRtl ? 'إعادة المحاولة' : 'Retry'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendChat();
            }}
            className="p-3 bg-white border-t border-[#D000A8]/15 flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                isRtl
                  ? 'اسأل عن التموين، باسط زيرو، التصدير أو البرامج...'
                  : 'Ask about catering, BASIT ZERO, export, or plans...'
              }
              className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none focus:border-[#68005F]"
            />
            <button
              type="submit"
              disabled={chatStreaming || !chatInput.trim()}
              className="min-h-[42px] px-3.5 rounded-xl basit-glass-btn-primary text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {chatStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isRtl ? 'إرسال' : 'Send'}</span>
            </button>
          </form>
        </section>
      )}

      {/* =============================================================== */}
      {/* TAB 2: LIVE BIDIRECTIONAL VOICE (gemini-4-live)                 */}
      {/* =============================================================== */}
      {activeTab === 'voice' && (
        <section className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-[#68005F]">
                {isRtl ? 'محادثة صوتية ثنائية الاتجاه مباشرة' : 'Real-Time Two-Way Live Voice'}
              </h3>
              <p className="text-[10.5px] text-[#111111]">
                {isRtl
                  ? 'صوت فوري عالي الوضوح مع استجابة ومقاطعة طبيعية عبر مساعد باسط الصوتي'
                  : 'Low-latency bidirectional voice streaming powered by BASIT Live Voice'}
              </p>
            </div>
            <Volume2 className="w-5 h-5 text-[#68005F] shrink-0" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[10.5px] font-black text-[#111111]">
              {isRtl ? 'اختر نبرة الصوت:' : 'Select Voice Preset:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LIVE_VOICES.map((v) => (
                <button
                  key={v}
                  type="button"
                  disabled={voiceConnected || voiceConnecting}
                  onClick={() => setLiveVoiceName(v)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black cursor-pointer disabled:opacity-60 ${
                    liveVoiceName === v
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-[#FFFFFF] text-[#111111] border border-[#D000A8]/20'
                  }`}
                >
                  {isRtl ? NARRATOR_VOICE_LABELS[v].ar : NARRATOR_VOICE_LABELS[v].en}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={voiceConnected ? stopLiveVoice : () => void startLiveVoice()}
            disabled={voiceConnecting}
            className={`w-full min-h-[48px] rounded-2xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm ${
              voiceConnected
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'basit-glass-btn-primary text-white'
            }`}
          >
            {voiceConnecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isRtl ? 'جارٍ الربط المباشر...' : 'Connecting Live Audio...'}</span>
              </>
            ) : voiceConnected ? (
              <>
                <MicOff className="w-4 h-4" />
                <span>{isRtl ? 'إنهاء المكالمة الصوتية' : 'End Live Voice Call'}</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>{isRtl ? 'ابدأ التحدث المباشر الآن' : 'Start Live Voice Session'}</span>
              </>
            )}
          </button>

          {voiceStatusMsg && (
            <div className="text-[11px] font-bold text-[#68005F] bg-[#FFFFFF] border border-[#D000A8]/25 rounded-xl px-3 py-2">
              {voiceStatusMsg}
            </div>
          )}

          {voiceError && (
            <div className="text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-300 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <span className="min-w-0 leading-snug">{voiceError}</span>
              <button
                type="button"
                onClick={() => void startLiveVoice()}
                className="px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white text-[10px] font-black shrink-0 cursor-pointer"
              >
                {isRtl ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          )}

          {voiceConnected && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = voiceQuickText.trim();
                if (!clean || !voiceWsRef.current) return;
                voiceWsRef.current.send(JSON.stringify({ type: 'text', text: clean }));
                appendVoiceCaption('user', clean);
                setVoiceQuickText('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={voiceQuickText}
                onChange={(e) => setVoiceQuickText(e.target.value)}
                placeholder={isRtl ? 'أرسل سطر نصي أثناء المكالمة...' : 'Send a text turn during call...'}
                className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs text-[#111111]"
              />
              <button
                type="submit"
                className="min-h-[38px] px-3 rounded-xl basit-glass-btn-primary text-white font-black text-xs cursor-pointer"
              >
                {isRtl ? 'إرسال' : 'Send'}
              </button>
            </form>
          )}

          <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-3 min-h-[140px] max-h-[240px] overflow-y-auto space-y-2">
            {voiceCaptions.length === 0 ? (
              <p className="text-[11px] text-[#4A4A4A] text-center py-6">
                {isRtl
                  ? 'ستظهر ترجمة ونص الحوار الصوتي هنا فور التحدث.'
                  : 'Live voice transcripts will appear here as you speak.'}
              </p>
            ) : (
              voiceCaptions.map((cap) => (
                <div
                  key={cap.id}
                  className={`rounded-xl px-3 py-2 text-xs border ${
                    cap.speaker === 'user'
                      ? 'bg-white border-[#D000A8]/22 text-[#111111] font-bold'
                      : 'bg-white border-[#68005F]/30 text-[#68005F] font-medium'
                  }`}
                >
                  <span className="text-[10px] font-black opacity-80 block mb-0.5">
                    {cap.speaker === 'user' ? (isRtl ? 'أنت' : 'You') : 'BASIT Voice'}
                  </span>
                  {cap.text}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* =============================================================== */}
      {/* TAB 3: TRANSCRIBE AUDIO (LIVE + UPLOAD / CLIP)                  */}
      {/* =============================================================== */}
      {activeTab === 'transcribe' && (
        <section className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-4 shadow-sm">
          {/* Sub-section A: Live Streaming Transcription */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#68005F]">
                {isRtl ? '1) تفريغ صوتي فوري من المايك' : '1) Live Microphone Transcription'}
              </h3>
              <span className="text-[10px] font-bold text-[#68005F] shrink-0">
                {isRtl ? 'تفريغ فوري' : 'Real-Time'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={liveTransActive ? stopLiveTranscribe : () => void startLiveTranscribe()}
                className={`flex-1 min-h-[42px] rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer ${
                  liveTransActive
                    ? 'bg-rose-600 text-white'
                    : 'basit-glass-btn-primary text-white'
                }`}
              >
                {liveTransActive ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-4 h-4" />}
                <span>
                  {liveTransActive
                    ? isRtl
                      ? 'إيقاف البث'
                      : 'Stop Live Mic'
                    : isRtl
                      ? 'بدء الإملاء والتفريغ الحي'
                      : 'Start Live Transcription'}
                </span>
              </button>

              {liveTransText && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(liveTransText);
                    onShowToast?.(isRtl ? 'تم نسخ النص المفرّغ.' : 'Transcript copied.');
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-3 min-h-[90px] max-h-[160px] overflow-y-auto text-xs leading-relaxed text-[#111111]">
              {liveTransText || liveInterimText ? (
                <>
                  <span>{liveTransText}</span>
                  {liveInterimText && (
                    <span className="text-[#68005F]/65 italic">
                      {liveTransText ? ' ' : ''}
                      {liveInterimText}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[#4A4A4A]">
                  {isRtl ? 'ابدأ الإملاء ليتم تفريغ كلماتك لحظياً...' : 'Start live mic to stream real-time transcription...'}
                </span>
              )}
            </div>
          </div>

          <hr className="border-[#D000A8]/15" />

          {/* Sub-section B: Recorded Clip or Audio File Upload */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#68005F]">
                {isRtl ? '2) تفريغ ملف صوتي أو مقطع مسجل' : '2) Audio File or Clip Transcription'}
              </h3>
              <span className="text-[10px] font-bold text-[#68005F] shrink-0">
                {isRtl ? 'ملفات ومقاطع' : 'Files & Clips'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFileTransMode('verbatim')}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black cursor-pointer ${
                  fileTransMode === 'verbatim'
                    ? 'basit-glass-btn-primary text-white'
                    : 'bg-[#FFFFFF] text-[#111111] border border-[#D000A8]/20'
                }`}
              >
                {isRtl ? 'تفريغ حرفي' : 'Verbatim'}
              </button>
              <button
                type="button"
                onClick={() => setFileTransMode('summary')}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black cursor-pointer ${
                  fileTransMode === 'summary'
                    ? 'basit-glass-btn-primary text-white'
                    : 'bg-[#FFFFFF] text-[#111111] border border-[#D000A8]/20'
                }`}
              >
                {isRtl ? 'تفريغ + ملخص بنود' : 'Verbatim + Summary'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] hover:border-[#68005F] border border-[#D000A8]/25 text-[#111111] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer text-center leading-tight">
                <Upload className="w-4 h-4 text-[#68005F] shrink-0" />
                <span>{isRtl ? 'رفع ملف صوتي' : 'Upload Audio'}</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const chosen = e.target.files?.[0];
                    e.currentTarget.value = '';
                    handleAudioFileUpload(chosen);
                  }}
                />
              </label>

              <button
                type="button"
                onClick={() => void toggleRecordClip()}
                className={`min-h-[42px] px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer text-center leading-tight ${
                  isRecordingClip
                    ? 'bg-rose-600 text-white'
                    : 'basit-glass-btn-primary text-white shadow-sm'
                }`}
              >
                {isRecordingClip ? <Square className="w-3.5 h-3.5 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                <span>
                  {isRecordingClip
                    ? isRtl
                      ? 'إيقاف وتفريغ'
                      : 'Stop & Transcribe'
                    : isRtl
                      ? 'سجّل مقطع صوتي'
                      : 'Record Clip'}
                </span>
              </button>
            </div>

            {fileTransLoading && (
              <div className="flex items-center gap-2 text-xs font-bold text-[#68005F]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isRtl ? 'جارٍ معالجة وتفريغ الملف الصوتي...' : 'Transcribing audio file...'}</span>
              </div>
            )}

            {transError && (
              <div className="rounded-xl bg-rose-50 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-800 flex items-center justify-between gap-2">
                <span className="min-w-0 leading-snug">{transError}</span>
                <button
                  type="button"
                  onClick={() => setTransError(null)}
                  className="px-2 py-1 rounded-lg basit-glass-btn-primary text-white text-[10px] font-black shrink-0 cursor-pointer"
                >
                  {isRtl ? 'إغلاق' : 'Dismiss'}
                </button>
              </div>
            )}

            {fileTransResult && (
              <div className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/22 p-3 space-y-2">
                <div className="flex items-center justify-between text-[10.5px] font-black text-[#68005F]">
                  <span>{isRtl ? 'نتيجة التفريغ:' : 'Transcription Output:'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(fileTransResult);
                      onShowToast?.(isRtl ? 'تم النسخ للحافظة.' : 'Copied to clipboard.');
                    }}
                    className="flex items-center gap-1 text-[#68005F] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs leading-relaxed whitespace-pre-line text-[#111111]">{fileTransResult}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =============================================================== */}
      {/* TAB 4: SMART SEARCH & MATCH (gemini-embedding-2)                */}
      {/* =============================================================== */}
      {activeTab === 'search' && (
        <section className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-3.5 shadow-sm">
          <div>
            <h3 className="text-xs font-black text-[#68005F]">
              {isRtl ? 'البحث الدلالي ومتعدد الوسائط' : 'Smart Semantic & Image Match'}
            </h3>
            <p className="text-[10.5px] text-[#111111] leading-snug">
              {isRtl
                ? 'ابحث بالمعنى أو ارفع صورة أو مقطعاً صوتياً للعثور على أقرب خدمة أو قطاع في باسط'
                : 'Search by intent, image, or audio clip to find matching BASIT sectors'}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleRunSemanticSearch();
                }}
                placeholder={
                  isRtl
                    ? 'مثال: عايز افتح مطبخ منزلي أو تصدير برتقال لأوروبا...'
                    : 'e.g., open a home kitchen or ship oranges to Europe...'
                }
                className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none focus:border-[#68005F]"
              />
              <label
                title={isRtl ? 'إرفاق صورة للبحث' : 'Attach image'}
                className="w-[42px] h-[42px] rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer shrink-0 hover:border-[#68005F]"
              >
                <ImagePlus className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.currentTarget.value = '';
                    if (!f) return;
                    setSearchImageMime(f.type || 'image/jpeg');
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setSearchImagePreview(reader.result);
                    };
                    reader.onerror = () => {
                      setSearchError(isRtl ? 'تعذر قراءة الصورة المرفقة.' : 'Unable to read attached image.');
                    };
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
              <label
                title={isRtl ? 'إرفاق مقطع صوتي للبحث' : 'Attach audio clip'}
                className="w-[42px] h-[42px] rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer shrink-0 hover:border-[#68005F]"
              >
                <FileAudio className="w-4 h-4" />
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.currentTarget.value = '';
                    if (!f) return;
                    setSearchAudioMime(f.type || 'audio/webm');
                    setSearchAudioName(f.name);
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setSearchAudioBase64(reader.result);
                    };
                    reader.onerror = () => {
                      setSearchError(isRtl ? 'تعذر قراءة الملف الصوتي المرفق.' : 'Unable to read attached audio clip.');
                    };
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            </div>

            {searchImagePreview && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 p-2">
                <div className="flex items-center gap-2">
                  <img
                    src={searchImagePreview}
                    alt="Query attachment"
                    className="w-10 h-10 rounded-lg object-cover border border-[#D000A8]/25"
                  />
                  <span className="text-[11px] font-bold text-[#111111]">
                    {isRtl ? 'صورة مرفقة للبحث البصري' : 'Attached visual search image'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSearchImagePreview(null)}
                  className="w-7 h-7 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {searchAudioBase64 && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 p-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#68005F]/8 text-[#68005F] flex items-center justify-center shrink-0">
                    <FileAudio className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-bold text-[#111111] truncate">
                    {searchAudioName || (isRtl ? 'مقطع صوتي مرفق للبحث' : 'Attached audio query')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchAudioBase64(null);
                    setSearchAudioName('');
                  }}
                  className="w-7 h-7 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleRunSemanticSearch()}
              disabled={searchLoading || (!searchQuery.trim() && !searchImagePreview && !searchAudioBase64)}
              className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {searchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{isRtl ? 'مطابقة بالذكاء الدلالي' : 'Run Semantic Match'}</span>
            </button>
          </div>

          {searchError && (
            <div className="rounded-xl bg-rose-50 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-800 flex items-center justify-between gap-2">
              <span className="min-w-0 leading-snug">{searchError}</span>
              <button
                type="button"
                onClick={() => void handleRunSemanticSearch()}
                className="px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white text-[10px] font-black shrink-0 cursor-pointer"
              >
                {isRtl ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-[320px] overflow-y-auto">
              {searchResults.slice(0, 5).map((item, idx) => {
                const pct = Math.max(0, Math.min(100, Math.round(item.similarity * 100)));
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 p-3 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-black text-[#68005F]">
                          #{idx + 1} · {isRtl ? item.categoryAr : item.categoryEn}
                        </span>
                        <h4 className="text-xs font-black text-[#111111] leading-snug">
                          {isRtl ? item.titleAr : item.titleEn}
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-[#D000A8]/25 text-[10px] font-black text-[#68005F] tabular-nums shrink-0">
                        {isRtl ? `تطابق ${pct}%` : `${pct}% match`}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#111111] leading-relaxed">
                      {isRtl ? item.summaryAr : item.summaryEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigateSection(item.route)}
                      className="px-3 py-1.5 rounded-lg basit-glass-btn-primary text-white text-[10.5px] font-black cursor-pointer"
                    >
                      {isRtl ? 'فتح هذا القسم مباشرة' : 'Open Section'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* =============================================================== */}
      {/* TAB 5: SORT, SCORE & DECIDE                                     */}
      {/* =============================================================== */}
      {activeTab === 'decide' && (
        <section className="rounded-2xl bg-white border border-[#D000A8]/22 p-4 space-y-3.5 shadow-sm">
          <div>
            <h3 className="text-xs font-black text-[#68005F]">
              {isRtl ? 'مؤشر تحليل وتصنيف الطلبات الذكي' : 'Smart Request Evaluation & Scoring'}
            </h3>
            <p className="text-[10.5px] text-[#111111] leading-snug">
              {isRtl
                ? 'تصنيف تلقائي للقطاع وقياس درجة وضوح الطلب وأولوية التنفيذ'
                : 'Automatic sector classification, request clarity score & dispatch priority'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'catering_rfq', ar: 'طلب إعاشة/RFQ', en: 'Catering RFQ' },
                { id: 'basit_zero_onboarding', ar: 'انضمام زيرو 0%', en: 'BASIT ZERO' },
                { id: 'export_shipment', ar: 'شحنة تصدير', en: 'Export Order' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDecidePreset(opt.id);
                  setDecideInput(isRtl ? DECISION_SAMPLES[opt.id].ar : DECISION_SAMPLES[opt.id].en);
                  setDecideAnswers(null);
                }}
                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black cursor-pointer ${
                  decidePreset === opt.id
                    ? 'basit-glass-btn-primary text-white'
                    : 'bg-[#FFFFFF] text-[#111111] border border-[#D000A8]/20'
                }`}
              >
                {isRtl ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={decideInput}
            onChange={(e) => setDecideInput(e.target.value)}
            placeholder={isRtl ? 'اكتب تفاصيل الطلب هنا لتقييمه...' : 'Paste request details to score & classify...'}
            className="w-full rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 p-3 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none focus:border-[#68005F]"
          />

          <button
            type="button"
            onClick={() => void handleRunDecision()}
            disabled={decideLoading || !decideInput.trim()}
            className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {decideLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scale className="w-4 h-4" />}
            <span>{isRtl ? 'تشغيل الفرز والتقييم الفوري' : 'Evaluate & Score Request'}</span>
          </button>

          {decideError && (
            <div className="rounded-xl bg-rose-50 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-800 flex items-center justify-between gap-2">
              <span className="min-w-0 leading-snug">{decideError}</span>
              <button
                type="button"
                onClick={() => void handleRunDecision()}
                className="px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white text-[10px] font-black shrink-0 cursor-pointer"
              >
                {isRtl ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          )}

          {decideAnswers && (
            <div className="space-y-2.5">
              {Object.entries(decideAnswers).map(([key, ans]) => {
                const qMeta = DECISION_QUESTION_LABELS[key];
                const questionTitle = qMeta
                  ? isRtl
                    ? qMeta.ar
                    : qMeta.en
                  : isRtl
                    ? 'مؤشر التحليل'
                    : 'Evaluation Metric';

                const choiceEntries =
                  ans.type === 'choice' && ans.probabilities
                    ? Object.entries(ans.probabilities).sort((a, b) => b[1] - a[1])
                    : [];
                const scoreEntries =
                  ans.type === 'score' && ans.probabilities
                    ? Object.entries(ans.probabilities).sort((a, b) => Number(a[0]) - Number(b[0]))
                    : [];
                const noulProb = typeof ans.noul === 'number' ? ans.noul : 0;
                const noulPassed = noulProb >= 0.6;
                const scoreMaxIndex = Math.max(1, scoreEntries.length - 1);
                const rawScore = Number(ans.score || 0);
                const normalizedScoreFive = ((rawScore / scoreMaxIndex) * 4 + 1).toFixed(1);
                const roundedIdx = Math.max(0, Math.min(4, Math.round((rawScore / scoreMaxIndex) * 4)));
                const scoreMeaning = SCORE_LEVEL_LABELS[roundedIdx];

                const topChoiceMeta = ans.choice ? DECISION_OPTION_LABELS[ans.choice] : undefined;
                const topChoiceLabel = topChoiceMeta
                  ? isRtl
                    ? topChoiceMeta.ar
                    : topChoiceMeta.en
                  : isRtl
                    ? 'قطاع عام'
                    : 'General';

                return (
                  <div key={key} className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11.5px] font-black text-[#68005F] leading-snug">
                        {questionTitle}
                      </span>
                      {ans.type === 'noul' && (
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[10.5px] font-black shrink-0 ${
                            noulPassed
                              ? 'basit-glass-btn-primary text-white'
                              : 'bg-white text-[#111111] border border-[#D000A8]/20'
                          }`}
                        >
                          {noulPassed
                            ? isRtl
                              ? qMeta?.yesAr || 'أولوية عالية'
                              : qMeta?.yesEn || 'High Priority'
                            : isRtl
                              ? qMeta?.noAr || 'توقيت قياسي'
                              : qMeta?.noEn || 'Standard'}{' '}
                          · {Math.round(noulProb * 100)}%
                        </span>
                      )}
                      {ans.type === 'choice' && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-white border border-[#D000A8]/25 text-[10.5px] font-black text-[#68005F] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>{topChoiceLabel}</span>
                        </span>
                      )}
                      {ans.type === 'score' && (
                        <span className="px-2.5 py-0.5 rounded-lg basit-glass-btn-primary text-white text-[11px] font-black tabular-nums shrink-0">
                          {normalizedScoreFive} / 5 · {isRtl ? scoreMeaning.ar : scoreMeaning.en}
                        </span>
                      )}
                    </div>

                    {ans.type === 'choice' && choiceEntries.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {choiceEntries.slice(0, 4).map(([optKey, prob]) => {
                          const pct = Math.round((prob || 0) * 100);
                          const optMeta = DECISION_OPTION_LABELS[optKey];
                          const optLabel = optMeta
                            ? isRtl
                              ? optMeta.ar
                              : optMeta.en
                            : isRtl
                              ? 'تصنيف عام'
                              : 'General';
                          return (
                            <div key={optKey} className="flex items-center gap-2 text-[10.5px]">
                              <span className="min-w-[116px] max-w-[150px] text-[#111111] font-bold leading-snug">
                                {optLabel}
                              </span>
                              <div className="flex-1 h-1.5 rounded-full bg-black/10 overflow-hidden">
                                <div className="h-full bg-[#68005F]" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-9 text-end tabular-nums text-[#68005F] font-bold">{pct}%</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {ans.type === 'score' && scoreEntries.length > 0 && (
                      <div className="grid grid-cols-5 gap-1 pt-1">
                        {scoreEntries.map(([lvl, prob]) => {
                          const lvlNum = Number(lvl);
                          const humanLvlIdx = Math.max(0, Math.min(4, lvlNum));
                          const lvlMeta = SCORE_LEVEL_LABELS[humanLvlIdx] || { ar: `${lvlNum + 1}`, en: `${lvlNum + 1}` };
                          const isClosest = Math.round(rawScore) === lvlNum;
                          return (
                            <div
                              key={lvl}
                              className={`rounded-lg p-1.5 text-center text-[9.5px] border leading-tight ${
                                isClosest
                                  ? 'bg-white border-[#68005F] text-[#68005F] font-black'
                                  : 'bg-white border-[#D000A8]/15 text-[#4A4A4A]'
                              }`}
                            >
                              <div>{isRtl ? lvlMeta.ar : lvlMeta.en}</div>
                              <div className="tabular-nums mt-0.5">{Math.round((prob || 0) * 100)}%</div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* =============================================================== */}
      {/* TAB 6: INTERACTIVE 3D STUDIO (Three.js)                         */}
      {/* =============================================================== */}
      {activeTab === '3d' && <Basit3DShowcaseView isRtl={isRtl} />}
    </div>
  );
};
