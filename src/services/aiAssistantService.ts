import type { VoiceParsedFields } from './ownerFinanceService';

export interface GeminiInvoiceActionPayload {
  consigneeName?: string;
  consigneeAddress?: string;
  consigneeVat?: string;
  notifyPartyName?: string;
  blNumber?: string;
  bookingRef?: string;
  acidNumber?: string;
  vesselVoyage?: string;
  portOfLoading?: string;
  portOfDischarge?: string;
  incoterms?: string;
  paymentTerms?: string;
  currency?: string;
  seaFreight?: number;
  marineInsurance?: number;
  itemDescription?: string;
  itemMarks?: string;
  itemHsCode?: string;
  itemSpec?: string;
  itemQty?: number;
  itemUnitPrice?: number;
}

export interface GeminiAssistantResponse {
  ok: boolean;
  transcript: string;
  replyText: string;
  intent: string;
  route?: string;
  docType?: string;
  parsed: VoiceParsedFields;
  invoiceAction?: GeminiInvoiceActionPayload;
}

export async function runGeminiVoiceAssistant(payload: {
  message?: string;
  audioBase64?: string;
  mimeType?: string;
  textTranscript?: string;
  context?: string;
  lang?: 'ar' | 'en';
  history?: { role: 'user' | 'model'; text: string }[];
  activeDocumentSummary?: string;
}): Promise<GeminiAssistantResponse> {
  const res = await fetch('/api/ai/voice-assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<GeminiAssistantResponse> & {
    messageAr?: string;
    messageEn?: string;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(
      data.messageAr || data.messageEn || data.error || 'تعذر الاتصال بمساعد Gemini الذكي.'
    );
  }

  return {
    ok: true,
    transcript: data.transcript || '',
    replyText: data.replyText || '',
    intent: data.intent || 'chat',
    route: data.route || '',
    docType: data.docType || '',
    parsed: data.parsed || {
      transcript: data.transcript || '',
      amountEGP: 0,
      partyName: '',
      purpose: data.transcript || '',
      originLabel: data.transcript || '',
      direction: 'inflow',
      category: 'other',
      urgency: 'normal',
    },
    invoiceAction: data.invoiceAction,
  };
}
