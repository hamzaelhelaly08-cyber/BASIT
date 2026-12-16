import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  Loader2,
  FileText,
  Compass,
  Bot,
  CheckCircle2,
} from 'lucide-react';
import { SmartVoiceMicButton } from './SmartVoiceMicButton';
import {
  runGeminiVoiceAssistant,
  type GeminiAssistantResponse,
} from '../services/aiAssistantService';
import type { LanguageCode } from '../data/phase1Data';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  action?: GeminiAssistantResponse;
}

interface GeminiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  contextLabel?: string;
  activeDocumentSummary?: string;
  onExecuteAction?: (resp: GeminiAssistantResponse) => void;
  onOpenAiStudio?: () => void;
}

const QUICK_PROMPTS_AR = [
  'اعمل فاتورة تصدير بحري لشركة هامبورج بـ 500 كرتونة فراولة بـ 14 دولار',
  'جهز عرض سعر توريد وجبات لمصنع 400 عامل يومياً',
  'عايز أشوف منتجات حصاد النيل الأخضر للتصدير',
  'إيه خطوات التعاقد مع مطابخ باسط المركزية؟',
];

const QUICK_PROMPTS_EN = [
  'Create a maritime Commercial Invoice for Hamburg Trading for 500 cartons at $14',
  'Draft a catering quotation for 400 factory staff daily',
  'Open Green Nile Harvest agricultural export catalog',
  'How do corporate contracts work with BASIT central kitchens?',
];

export const GeminiAssistantModal: React.FC<GeminiAssistantModalProps> = ({
  isOpen,
  onClose,
  lang,
  contextLabel = 'basit_main_assistant',
  activeDocumentSummary,
  onExecuteAction,
  onOpenAiStudio,
}) => {
  const isRtl = lang === 'ar';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: isRtl
        ? 'أهلاً بك في مساعد باسط الذكي. اضغط على المايك وتحدث صوتياً أو اكتب طلبك لإنشاء الفواتير التجارية وبوالص الشحن، تعديل البنود، أو التوجيه الفوري لأقسام باسط.'
        : 'Welcome to the BASIT Smart Assistant. Tap the mic to speak or type to draft Commercial Invoices, update items, or navigate across BASIT services.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isOpen]);

  const speakArabicOrEnglish = (text: string) => {
    if (!speakReplies || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 320));
      utterance.lang = isRtl ? 'ar-EG' : 'en-US';
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore speech synthesis restrictions
    }
  };

  const handleAssistantSuccess = (userText: string, resp: GeminiAssistantResponse) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userText,
    };
    const hasAction =
      resp.intent &&
      resp.intent !== 'chat' &&
      (Boolean(resp.route) ||
        Boolean(resp.docType) ||
        Boolean(resp.invoiceAction?.consigneeName) ||
        Boolean(resp.invoiceAction?.itemDescription) ||
        resp.intent === 'create_commercial_invoice' ||
        resp.intent === 'add_invoice_item' ||
        resp.intent === 'update_invoice_fields' ||
        resp.intent === 'open_document' ||
        resp.intent === 'navigate');

    const botMsg: ChatMessage = {
      id: `m-${Date.now() + 1}`,
      role: 'model',
      text: resp.replyText,
      action: hasAction ? resp : undefined,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    speakArabicOrEnglish(resp.replyText);

    if (hasAction && onExecuteAction) {
      onExecuteAction(resp);
    }
  };

  const sendPrompt = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setInput('');
    setLoading(true);
    try {
      const history = messages.slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const resp = await runGeminiVoiceAssistant({
        message: clean,
        context: contextLabel,
        lang,
        history,
        activeDocumentSummary,
      });
      handleAssistantSuccess(clean, resp);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: clean },
        {
          id: `err-${Date.now() + 1}`,
          role: 'model',
          text:
            err instanceof Error
              ? err.message
              : isRtl
                ? 'تعذر الاتصال بالمساعد الذكي حالياً.'
                : 'Unable to reach the smart assistant right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const suggestions = isRtl ? QUICK_PROMPTS_AR : QUICK_PROMPTS_EN;

  return (
    <div className="fixed inset-0 z-50 bg-[#1B0219]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-[430px] h-[86dvh] sm:h-[640px] rounded-t-3xl sm:rounded-3xl bg-[#280524] border-2 border-[#F5B335] shadow-[0_24px_60px_-10px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden text-white"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[linear-gradient(135deg,#4A004F,#750068,#280524)] border-b border-[#F5B335]/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shadow-md shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[#FFD966] leading-snug">
                {isRtl ? 'مساعد باسط الذكي' : 'BASIT Smart Assistant'}
              </h3>
              <p className="text-[10.5px] font-bold text-white/80 leading-snug">
                {isRtl ? 'تفاعل صوتي ونصي مباشر · فواتير · خدمات' : 'Interactive Voice & Text · Invoices · Services'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenAiStudio && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiStudio();
                }}
                className="h-8 px-2.5 rounded-xl bg-[#FFD966] text-[#260422] text-[10.5px] font-black cursor-pointer hover:brightness-105"
              >
                {isRtl ? 'استوديو 3D والصوت' : '3D & Live Studio'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (speakReplies && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setSpeakReplies((v) => !v);
              }}
              aria-label={isRtl ? 'تبديل الرد الصوتي' : 'Toggle voice readout'}
              title={isRtl ? 'قراءة الردود صوتياً' : 'Voice readout'}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                speakReplies
                  ? 'bg-[#F5B335] text-[#260422] border-[#FFD966]'
                  : 'bg-[#38003C] text-white/70 border-[#F5B335]/40'
              }`}
            >
              {speakReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isRtl ? 'إغلاق' : 'Close'}
              className="w-8 h-8 rounded-xl bg-[#38003C] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center cursor-pointer hover:bg-[#4A004F]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Conversation Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#1E031B]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-[linear-gradient(135deg,#D000A8,#750068)] text-white border border-[#F5B335]/50 font-bold'
                    : 'bg-[#350930] text-white border border-[#F5B335]/35 font-medium'
                }`}
              >
                {msg.role === 'model' && (
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-[#FFD966] mb-1">
                    <Bot className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'مساعد باسط الذكي' : 'BASIT Smart Assistant'}</span>
                  </div>
                )}
                <div className="whitespace-pre-line">{msg.text}</div>

                {msg.action && onExecuteAction && (
                  <button
                    type="button"
                    onClick={() => onExecuteAction(msg.action!)}
                    className="mt-2 w-full px-3 py-1.5 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    {msg.action.route ? (
                      <>
                        <Compass className="w-3.5 h-3.5" />
                        <span>{isRtl ? 'تطبيق والانتقال للقسم' : 'Apply & Navigate'}</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isRtl ? 'فتح / تحديث المستند والفاتورة' : 'Open / Apply to Document'}</span>
                      </>
                    )}
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-bold text-[#FFD966] px-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isRtl ? 'المساعد الذكي يجهز الرد...' : 'Assistant is preparing response...'}</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-3 py-2 bg-[#250421] border-t border-[#F5B335]/25 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void sendPrompt(s)}
              className="px-2.5 py-1 rounded-lg bg-[#380A34] hover:bg-[#4A0E44] border border-[#F5B335]/45 text-[10.5px] font-bold text-[#FFD966] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Voice Mic + Text Input Bar */}
        <div className="p-3 bg-[#280524] border-t border-[#F5B335]/40 space-y-2 shrink-0 pb-safe">
          <SmartVoiceMicButton
            context={contextLabel}
            mode="assistant"
            lang={lang}
            labelAr={isRtl ? 'تحدث الآن بالمايك مع المساعد الذكي' : 'Speak with Smart Mic'}
            onParsed={() => {}}
            onAssistantResponse={(resp) => {
              handleAssistantSuccess(resp.transcript || 'أمر صوتي', resp);
            }}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isRtl
                  ? 'اكتب أمرك هنا للمساعد الذكي (فاتورة، عرض سعر، استفسار)...'
                  : 'Ask the smart assistant or request an invoice...'
              }
              className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-[#380A34] text-white border border-[#F5B335]/50 text-xs font-bold placeholder:text-white/55 focus:outline-none focus:border-[#FFD966]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={isRtl ? 'إرسال' : 'Send'}
              className="min-h-[40px] px-3.5 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>{isRtl ? 'إرسال' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
