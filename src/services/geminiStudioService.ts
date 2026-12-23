export type StudioChatModelId = 'gemini-helium' | 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
export type StudioChatPresetId = 'general' | 'catering' | 'basit_zero' | 'export' | 'healthy';
export type StudioDecisionPresetId = 'catering_rfq' | 'basit_zero_onboarding' | 'export_shipment';

export interface StudioChatHistoryEntry {
  role: 'user' | 'model';
  text: string;
}

export interface StudioSemanticMatch {
  id: string;
  route: string;
  categoryAr: string;
  categoryEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  similarity: number;
}

export interface StudioDecisionAnswers {
  [key: string]: {
    type?: 'noul' | 'choice' | 'score';
    confidence?: number;
    noul?: number;
    choice?: string;
    probabilities?: Record<string, number>;
    score?: number;
    legend?: Record<string, string>;
  };
}

export async function streamStudioChat(
  params: {
    message: string;
    model: StudioChatModelId;
    preset: StudioChatPresetId;
    lang: 'ar' | 'en';
    previousInteractionId?: string;
    history: StudioChatHistoryEntry[];
  },
  callbacks: {
    onDelta: (chunk: string) => void;
    onMeta?: (interactionId?: string) => void;
    signal?: AbortSignal;
  }
): Promise<{ interactionId?: string; fullText: string }> {
  const res = await fetch('/api/ai-studio/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    signal: callbacks.signal,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as {
      messageAr?: string;
      messageEn?: string;
      error?: string;
    };
    throw new Error(
      errJson.messageAr || errJson.messageEn || errJson.error || `HTTP ${res.status}`
    );
  }

  if (!res.body) {
    throw new Error('Streaming response body is unavailable');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let interactionId = params.previousInteractionId;

  const processBlock = (rawBlock: string) => {
    const lines = rawBlock.split('\n');
    let eventName = 'message';
    let dataStr = '';
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataStr += (dataStr ? '\n' : '') + line.slice(5).trim();
      }
    }
    if (!dataStr) return;
    let payload: Record<string, unknown> = {};
    try {
      payload = JSON.parse(dataStr) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === 'meta') {
      if (typeof payload.interactionId === 'string') {
        interactionId = payload.interactionId;
        callbacks.onMeta?.(interactionId);
      }
    } else if (eventName === 'delta') {
      if (typeof payload.text === 'string' && payload.text.length > 0) {
        fullText += payload.text;
        callbacks.onDelta(payload.text);
      }
    } else if (eventName === 'done') {
      if (typeof payload.interactionId === 'string') {
        interactionId = payload.interactionId;
        callbacks.onMeta?.(interactionId);
      }
    } else if (eventName === 'error') {
      const msg = typeof payload.message === 'string' ? payload.message : 'Stream error';
      throw new Error(msg);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let sepIdx = buffer.indexOf('\n\n');
    while (sepIdx !== -1) {
      const block = buffer.slice(0, sepIdx).trim();
      buffer = buffer.slice(sepIdx + 2);
      if (block) processBlock(block);
      sepIdx = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    processBlock(buffer.trim());
  }

  return { interactionId, fullText };
}

export async function evaluateDecisionRequest(payload: {
  text: string;
  preset: StudioDecisionPresetId;
}): Promise<{
  model: string;
  preset: StudioDecisionPresetId;
  answers: StudioDecisionAnswers;
}> {
  const res = await fetch('/api/ai-studio/decide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    model?: string;
    preset?: StudioDecisionPresetId;
    answers?: StudioDecisionAnswers;
    messageAr?: string;
    messageEn?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.messageAr || data.messageEn || 'تعذر تشغيل التقييم الذكي');
  }
  return {
    model: data.model || 'gemini-decision-1',
    preset: data.preset || payload.preset,
    answers: data.answers || {},
  };
}

export async function runSemanticSearch(payload: {
  query?: string;
  imageBase64?: string;
  mimeType?: string;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<{ model: string; results: StudioSemanticMatch[] }> {
  const res = await fetch('/api/ai-studio/semantic-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    model?: string;
    results?: StudioSemanticMatch[];
    messageAr?: string;
    messageEn?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.messageAr || data.messageEn || 'تعذر إجراء البحث الدلالي');
  }
  return {
    model: data.model || 'gemini-embedding-2',
    results: Array.isArray(data.results) ? data.results : [],
  };
}

export async function transcribeAudioClip(payload: {
  audioBase64: string;
  mimeType: string;
  lang: 'ar' | 'en';
  mode: 'verbatim' | 'summary';
}): Promise<{ model: string; transcript: string }> {
  const res = await fetch('/api/ai-studio/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    model?: string;
    transcript?: string;
    messageAr?: string;
    messageEn?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.messageAr || data.messageEn || 'تعذر تفريغ الملف الصوتي');
  }
  return {
    model: data.model || 'gemini-3.5-transcribe',
    transcript: data.transcript || '',
  };
}

// =========================================================================
// Browser PCM Helpers for Gemini Live API (16kHz in / 24kHz out)
// =========================================================================
export function float32ToPcm16Base64(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function pcm16Base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export function getLiveWebSocketUrl(path: '/ws/live-voice' | '/ws/live-transcribe', params: Record<string, string>): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const qs = new URLSearchParams(params).toString();
  return `${proto}//${window.location.host}${path}${qs ? `?${qs}` : ''}`;
}
