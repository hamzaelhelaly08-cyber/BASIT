import type { Express, Request, Response } from 'express';
import type { Server as HttpServer, IncomingMessage } from 'http';
import type { Duplex } from 'stream';
import {
  GoogleGenAI,
  Modality,
  type Decisions,
  type Interactions,
  type LiveServerMessage,
} from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';

const STUDIO_HEADERS = { 'User-Agent': 'aistudio-build' };

let defaultAiClient: GoogleGenAI | null = null;
let decisionsAiClient: GoogleGenAI | null = null;
let audioAiClient: GoogleGenAI | null = null;
let liveAiClient: GoogleGenAI | null = null;

function requireApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    (err as Error & { status?: number }).status = 503;
    throw err;
  }
  return key;
}

function getAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!defaultAiClient) {
    defaultAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: STUDIO_HEADERS },
    });
  }
  return defaultAiClient;
}

function getDecisionsAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!decisionsAiClient) {
    decisionsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: STUDIO_HEADERS },
    });
  }
  return decisionsAiClient;
}

function getAudioAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!audioAiClient) {
    audioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: STUDIO_HEADERS },
    });
  }
  return audioAiClient;
}

function getLiveAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!liveAiClient) {
    liveAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: STUDIO_HEADERS },
    });
  }
  return liveAiClient;
}

function sanitizePublicAiError(raw: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('api_key') || lower.includes('not configured')) {
    return 'خدمة المساعد الذكي غير مهيأة حالياً على الخادم.';
  }
  if (lower.includes('503') || lower.includes('high demand') || lower.includes('unavailable') || lower.includes('429') || lower.includes('quota')) {
    return 'الخادم مشغول مؤقتاً نظراً لارتفاع الطلب، يرجى إعادة المحاولة بعد لحظات.';
  }
  if (lower.includes('timeout') || lower.includes('abort')) {
    return 'انتهت مهلة الاتصال المؤقتة، يرجى إعادة المحاولة.';
  }
  return (raw || 'تعذر تنفيذ الطلب الذكي حالياً.')
    .replace(/gemini-[\w.-]+/gi, 'المساعد الذكي')
    .replace(/GEMINI_API_KEY/gi, 'إعدادات الخادم')
    .replace(/\bGemini\b/gi, 'المساعد الذكي')
    .replace(/\bDecisions API\b/gi, 'محرك التقييم')
    .replace(/\bInteractions API\b/gi, 'محرك المحادثة');
}

function getErrorStatusAndMessage(err: unknown): { status: number; message: string; publicMessage: string } {
  const status =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 502;
  const message = err instanceof Error ? err.message : 'Unexpected AI service error';
  const normalizedStatus = status >= 400 && status < 600 ? status : 502;
  return {
    status: normalizedStatus,
    message,
    publicMessage: sanitizePublicAiError(message),
  };
}

// =========================================================================
// 1. Multi-Turn Streaming Chatbot State & System Presets
// =========================================================================
const ALLOWED_CHAT_MODELS = new Set(['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite']);
const validInteractionIds: string[] = [];
const validInteractionIdSet = new Set<string>();

function rememberInteractionId(id: string | undefined) {
  if (!id) return;
  if (!validInteractionIdSet.has(id)) {
    validInteractionIdSet.add(id);
    validInteractionIds.push(id);
    if (validInteractionIds.length > 1000) {
      const oldest = validInteractionIds.shift();
      if (oldest) validInteractionIdSet.delete(oldest);
    }
  }
}

type ChatPresetId = 'general' | 'catering' | 'basit_zero' | 'export' | 'healthy';

function buildChatSystemInstruction(preset: ChatPresetId, lang: 'ar' | 'en'): string {
  const langRule =
    lang === 'ar'
      ? 'Respond clearly, concisely, and professionally in Arabic (or match the user language when English is explicitly used).'
      : 'Respond clearly, concisely, and professionally in English.';

  const core =
    'You are the BASIT (باسط) Smart Studio AI Assistant for Wataniya Logistics Financial (الشركة الوطنية اللوجستية). ' +
    'Never invent live database numbers or unverified commitments.';

  switch (preset) {
    case 'catering':
      return `${core} ${langRule} Focus on BASIT central kitchens (Al Ain Badr, Hunger Station Nasr City, Bait Al-Eila, Zadi Zayed, Catering Egypt 10th of Ramadan), 8 organized catering menus, HACCP compliance, factory shifts, and B2B RFQs.`;
    case 'basit_zero':
      return `${core} ${langRule} Focus exclusively on BASIT ZERO (باسط زيرو), the 0% commission startup restaurant & home kitchen brand growth program with free onboarding and optional marketing/reporting tools.`;
    case 'export':
      return `${core} ${langRule} Focus on Green Nile Harvest (حصاد النيل الأخضر) agricultural export shipments, commercial invoices, ACID/B/L documents, citrus/strawberries/vegetables export grades, and Incoterms.`;
    case 'healthy':
      return `${core} ${langRule} Focus on BASIT Healthy (باسط هيلثي) macro-balanced meal plans, clinical low-sodium hospital nutrition, and sports fitness meal subscriptions.`;
    default:
      return `${core} ${langRule} Help customers and partners navigate BASIT Hospitality, Central Kitchens, BASIT Meals, BASIT Healthy, BASIT ZERO (0% commission), Green Nile Harvest export, and BASIT Benefits Card.`;
  }
}

// =========================================================================
// 2. Semantic Search & Match Catalog (gemini-embedding-2)
// =========================================================================
interface CatalogSearchEntry {
  id: string;
  route: string;
  categoryAr: string;
  categoryEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  searchDocument: string;
}

const BASIT_SEMANTIC_CATALOG: CatalogSearchEntry[] = [
  {
    id: 'svc-menus',
    route: 'menus',
    categoryAr: 'الضيافة والمنيوهات',
    categoryEn: 'Hospitality & Menus',
    titleAr: 'الضيافة والمؤتمرات والمنيوهات المنظمة',
    titleEn: 'VIP Hospitality, Conferences & Catering Menus',
    summaryAr: '8 منيوهات معتمدة: العمالة، المؤتمرات، الاجتماعات، الأفراح، الخير، المستشفيات، الهيلثي، والأوبن بوفيه 5 نجوم.',
    summaryEn: '8 curated catering menus: staff, conferences, boardrooms, events, relief, hospitals, healthy, and 5-star open buffets.',
    searchDocument:
      'Hospitality, conferences, VIP open buffet catering menus, weddings, boardroom executive coffee breaks, 5-star banquets. الضيافة والمؤتمرات بوفيهات مفتوحة أفراح واجتماعات ومنيوهات باسط.',
  },
  {
    id: 'svc-kitchens',
    route: 'central_kitchens',
    categoryAr: 'المطابخ المركزية',
    categoryEn: 'Central Kitchens',
    titleAr: 'شبكة المطابخ المركزية المعتمدة (HACCP)',
    titleEn: 'HACCP Certified Central Kitchens Network',
    summaryAr: '5 مطابخ مركزية في بدر، مدينة نصر، الشيخ زايد، والعاشر من رمضان لتوريد الوجبات اليومية وانضمام الشركاء.',
    summaryEn: '5 central kitchens across Badr, Nasr City, Sheikh Zayed, and 10th of Ramadan for industrial meal supply.',
    searchDocument:
      'Central kitchens network Al Ain Badr, Hunger Station Nasr City, Bait Al-Eila, Zadi Sheikh Zayed, Catering Egypt 10th of Ramadan, HACCP food safety kitchen partner. المطابخ المركزية شيف توريد وجبات.',
  },
  {
    id: 'svc-healthy',
    route: 'healthy',
    categoryAr: 'باسط هيلثي',
    categoryEn: 'BASIT Healthy',
    titleAr: 'برامج التغذية الصحية والمستشفيات',
    titleEn: 'BASIT Healthy & Clinical Meal Programs',
    summaryAr: 'وجبات محسوبة السعرات للياقة البدنية، صالات الجيم، والتغذية العلاجية منخفضة الصوديوم للمستشفيات.',
    summaryEn: 'Calorie-counted fitness meals, gym meal plans, and low-sodium clinical nutrition for hospitals.',
    searchDocument:
      'BASIT Healthy, diet fitness gym workout high protein keto low sodium hospital patient clinical meal plans. باسط هيلثي دايت رشاقة جيم تغذية صحية ومستشفيات.',
  },
  {
    id: 'svc-basit-zero',
    route: 'basit_zero',
    categoryAr: 'نمو المطاعم',
    categoryEn: 'Startup Growth',
    titleAr: 'باسط زيرو — برنامج نمو المطاعم الناشئة (0% عمولة)',
    titleEn: 'BASIT ZERO — Startup Restaurant Growth Program',
    summaryAr: 'برنامج مستقل لنمو المطاعم الجديدة والمطابخ المنزلية بعمولة 0% على الطلبات، انضمام مجاني، وتقارير يومية.',
    summaryEn: 'Startup restaurant & home kitchen brand growth program featuring 0% commission on orders and free onboarding.',
    searchDocument:
      'BASIT ZERO startup restaurant growth program, home kitchens, food brand expansion, 0% commission, free onboarding, analytics. باسط زيرو مطاعم ناشئة مطابخ منزلية عمولة صفر نمو.',
  },
  {
    id: 'svc-gnh-export',
    route: 'gnh_export',
    categoryAr: 'التصدير الدولي',
    categoryEn: 'Agricultural Export',
    titleAr: 'حصاد النيل الأخضر للتصدير الزراعي',
    titleEn: 'Green Nile Harvest Agricultural Export Hub',
    summaryAr: 'تصدير الموالح والفراولة والخضروات المصرية الفاخرة للأسواق الأوروبية والخليجية مع تجهيز بوالص الشحن والفواتير.',
    summaryEn: 'Exporting premium Egyptian citrus, strawberries, and fresh produce globally with B/L and commercial invoice workflows.',
    searchDocument:
      'Green Nile Harvest export, strawberries, navel oranges, citrus, fresh produce, maritime container shipping, CIF FOB commercial invoice ACID B/L. حصاد النيل الأخضر تصدير موالح فراولة خضروات شحن بحري.',
  },
  {
    id: 'svc-baset-meals',
    route: 'baset_meals',
    categoryAr: 'الوجبات والإغاثة',
    categoryEn: 'Daily Meals & Relief',
    titleAr: 'وجبات باسط اليومية وأعمال الخير والإغاثة',
    titleEn: 'BASIT Daily Meal Boxes, Charity & Emergency Relief',
    summaryAr: 'علب وجبات ميكروويف جاهزة، مبادرات الإطعام الخيري، كفارات اليمين، وتدخل الطوارئ 24/7 بجميع المحافظات.',
    summaryEn: 'Fresh microwave-ready boxes, verified charity feeding, Kaffarat Al-Yamin, and 24/7 emergency relief dispatch.',
    searchDocument:
      'BASIT meals microwave ready box daily lunch charity feeding kaffarah emergency disaster 24/7 relief. وجبات باسط جاهزة للتسخين ميكروويف اطعام خير كفارات طوارئ اغاثة.',
  },
  {
    id: 'svc-factory',
    route: 'factory',
    categoryAr: 'المصانع والورديات',
    categoryEn: 'Industrial Shifts',
    titleAr: 'نظام إعاشة المصانع والورديات الصناعية',
    titleEn: 'Factory Catering Shifts & Industrial Portals',
    summaryAr: 'تنظيم ورديات المصانع الثلاث بالتغليف الحراري في العاشر وبدر وأكتوبر، وإدارة بدلات وجبات الموظفين.',
    summaryEn: '3-shift thermal meal operations for industrial zones plus employee meal allowance management.',
    searchDocument:
      'Factory catering 3 shifts thermal food boxes industrial zones employee payroll meal allowance. نظام المصانع ورديات عمال تغليف حراري مصانع مدينة بدر والعاشر.',
  },
  {
    id: 'svc-business',
    route: 'business',
    categoryAr: 'تعاقد الشركات',
    categoryEn: 'B2B Contracting',
    titleAr: 'تعاقدات الشركات وطلبات عروض الأسعار (RFQ)',
    titleEn: 'Corporate Client Contracting & Official RFQs',
    summaryAr: 'نموذج طلب تسعير رسمي للشركات، المدارس، وحقول البترول والمواقع النائية مع متابعة حالة الاعتماد.',
    summaryEn: 'Formal B2B contract proposals and quotation intake for corporates, schools, and remote oil rig camps.',
    searchDocument:
      'Corporate client B2B contract RFQ request quotation oil rigs remote sites schools companies pricing proposal. تعاقد شركات عرض سعر بريمة بترول مدارس مقرات.',
  },
  {
    id: 'svc-card',
    route: 'card',
    categoryAr: 'المزايا والولاء',
    categoryEn: 'Benefits & Loyalty',
    titleAr: 'كارت باسط للمزايا والترفيه العائلي',
    titleEn: 'BASIT Benefits Card & Family Entertainment',
    summaryAr: 'بطاقة مزايا وخصومات للعاملين والعائلات في المطاعم، اللحوم الموسمية، النوادي، السيرك، والرحلات.',
    summaryEn: 'Employee loyalty card unlocking discounts across partner restaurants, seasonal meat boxes, clubs, and resorts.',
    searchDocument:
      'BASIT Card loyalty benefits employee discounts family entertainment circus clubs resorts seasonal food meat packages. كارت باسط مزايا خصومات ترفيه عائلي.',
  },
];

let catalogEmbeddingPromise: Promise<Map<string, number[]>> | null = null;
const catalogEmbeddingsMap = new Map<string, number[]>();

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

async function ensureCatalogEmbeddings(): Promise<Map<string, number[]>> {
  if (catalogEmbeddingsMap.size === BASIT_SEMANTIC_CATALOG.length) {
    return catalogEmbeddingsMap;
  }
  if (!catalogEmbeddingPromise) {
    catalogEmbeddingPromise = (async () => {
      const ai = getAi();
      const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: BASIT_SEMANTIC_CATALOG.map((item) => item.searchDocument),
      });
      const embeddings = response.embeddings || [];
      BASIT_SEMANTIC_CATALOG.forEach((item, idx) => {
        const vec = embeddings[idx]?.values;
        if (Array.isArray(vec) && vec.length > 0) {
          catalogEmbeddingsMap.set(item.id, vec);
        }
      });
      return catalogEmbeddingsMap;
    })().catch((err) => {
      catalogEmbeddingPromise = null;
      throw err;
    });
  }
  return catalogEmbeddingPromise;
}

// =========================================================================
// 3. Decisions API Evaluator (gemini-decision-1 on v1beta)
// =========================================================================
type DecisionPresetId = 'catering_rfq' | 'basit_zero_onboarding' | 'export_shipment';

function buildDecisionQuestions(preset: DecisionPresetId): Record<string, Decisions.Question> {
  if (preset === 'basit_zero_onboarding') {
    return {
      is_complete_brand: {
        type: 'noul',
        instructions:
          'Does this BASIT ZERO onboarding request include sufficient business context (brand/kitchen identity, location/menu type, or target launch scope) to evaluate?',
        criteria: {
          true_description: 'Includes specific business/kitchen identity, cuisine or product type, and city or launch readiness.',
          false_description: 'Missing essential business details or too vague to evaluate.',
        },
      },
      business_type: {
        type: 'choice',
        instructions: 'Classify the applicant food business model.',
        criteria: {
          cloud_kitchen: 'Delivery-only cloud kitchen or dark kitchen',
          home_kitchen: 'Home-based food entrepreneur or small artisan kitchen',
          new_restaurant: 'Newly launched dine-in or quick-service restaurant',
          other: 'Other or unspecified food venture',
        },
      },
      growth_readiness: {
        type: 'score',
        instructions: 'Score the readiness of this startup restaurant for immediate BASIT ZERO onboarding.',
        criteria: [
          'Very vague note with missing kitchen type, city, and menu details.',
          'Basic idea stated but missing operational readiness or menu details.',
          'Moderate clarity — core concept known, needs minor follow-up on capacity or location.',
          'Strong startup application with clear cuisine, target customers, and launch location.',
          'Launch-ready startup brand with menu line, location, hygiene readiness, and volume goals.',
        ],
      },
    };
  }

  if (preset === 'export_shipment') {
    return {
      is_viable_export: {
        type: 'noul',
        instructions:
          'Does this Green Nile Harvest inquiry provide concrete export intent (product, destination, or shipment volume)?',
        criteria: {
          true_description: 'Specifies agricultural product, destination market/port, or container/tonnage volume.',
          false_description: 'Lacks actionable export product or destination details.',
        },
      },
      shipment_category: {
        type: 'choice',
        instructions: 'Select the primary export product category requested.',
        criteria: {
          citrus_fresh: 'Oranges, mandarins, lemons, and fresh citrus',
          other: 'Other agricultural produce or mixed container',
          strawberries_berries: 'Fresh or frozen strawberries and berries',
          vegetables_frozen: 'Potatoes, onions, artichokes, or IQF vegetables',
        },
      },
      documentation_completeness: {
        type: 'score',
        instructions:
          'Score how complete the trade specifications (product, tonnage/cartons, Incoterms, destination port) are.',
        criteria: [
          'Single word or greeting with no product or shipping specs.',
          'Product named without quantity, port, or Incoterms.',
          'Product and rough quantity stated; destination or Incoterms pending.',
          'Clear product, tonnage/cartons, and target destination market.',
          'Complete proforma trade specs including product grade, volume, port, and Incoterms.',
        ],
      },
    };
  }

  return {
    is_urgent_dispatch: {
      type: 'noul',
      instructions:
        'Does this catering or meal supply request indicate time-critical urgency (same-day, 24h emergency, relief, or immediate shift start)?',
      criteria: {
        true_description: 'Explicitly requests same-day, tomorrow, 24h emergency, disaster relief, or immediate shift start.',
        false_description: 'Standard scheduled inquiry or future planning without immediate urgency.',
      },
    },
    service_sector: {
      type: 'choice',
      instructions: 'Classify the request into the best matching BASIT operational sector.',
      criteria: {
        charity_relief: 'Charity meals, Kaffarat, or 24/7 emergency relief',
        corporate_events: 'Conferences, VIP buffets, meetings, or weddings',
        factory_shifts: 'Industrial plant shifts, oil rigs, or workforce meals',
        healthy_clinical: 'Hospital nutrition, gym/fitness, or calorie-counted meals',
        other: 'General catering inquiry or uncategorized request',
      },
    },
    rfq_clarity_score: {
      type: 'score',
      instructions:
        'Evaluate how actionable and complete this catering RFQ is for dispatching a central kitchen quote.',
      criteria: [
        'Minimal greeting or unclear request lacking headcount, location, and meal type.',
        'Mentions catering need only; lacks headcount, location, and schedule.',
        'Covers core meal type and approximate scale; needs city or delivery frequency.',
        'Clear sector, approximate meal count, and city or schedule.',
        'Fully actionable brief with headcount, menu/diet preference, city, and timeline.',
      ],
    },
  };
}

// =========================================================================
// Express Routes Mount
// =========================================================================
export function mountGeminiStudioRoutes(app: Express): void {
  // 1. Multi-Turn Streaming Chatbot (gemini-4-hydrogen & gemini-3.5-flash-lite ONLY)
  app.post('/api/ai-studio/chat', async (req: Request, res: Response) => {
    try {
      const ai = getAi();
      const body = (req.body || {}) as {
        message?: unknown;
        model?: unknown;
        preset?: unknown;
        lang?: unknown;
        previousInteractionId?: unknown;
        history?: unknown;
      };

      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ ok: false, messageAr: 'الرسالة مطلوبة.', messageEn: 'Message is required.' });
        return;
      }
      if (message.length > 6000) {
        res.status(400).json({ ok: false, messageAr: 'الرسالة تتجاوز الحد الأقصى.', messageEn: 'Message too long.' });
        return;
      }

      const requestedModel = typeof body.model === 'string' ? body.model.trim() : 'gemini-helium';
      if (!ALLOWED_CHAT_MODELS.has(requestedModel)) {
        res.status(400).json({
          ok: false,
          messageAr: 'وضع المحادثة المحدد غير مدعوم، يرجى اختيار الوضع السريع أو العام أو المتعمق.',
          messageEn: 'Selected chat mode is not supported. Choose Fast, General, or Deep mode.',
        });
        return;
      }

      const lang: 'ar' | 'en' = body.lang === 'en' ? 'en' : 'ar';
      const presetRaw = typeof body.preset === 'string' ? body.preset : 'general';
      const preset: ChatPresetId =
        presetRaw === 'catering' || presetRaw === 'basit_zero' || presetRaw === 'export' || presetRaw === 'healthy'
          ? presetRaw
          : 'general';

      const prevId =
        typeof body.previousInteractionId === 'string' && validInteractionIdSet.has(body.previousInteractionId.trim())
          ? body.previousInteractionId.trim()
          : undefined;

      const rawHistory = Array.isArray(body.history) ? body.history.slice(-14) : [];
      const historySteps: Interactions.Step[] = [];
      for (const item of rawHistory) {
        if (!item || typeof item !== 'object') continue;
        const role = (item as { role?: unknown }).role;
        const text = (item as { text?: unknown }).text;
        if (typeof text === 'string' && text.trim()) {
          if (role === 'user') {
            historySteps.push({
              type: 'user_input',
              content: [{ type: 'text', text: text.trim().slice(0, 4000) }],
            });
          } else if (role === 'model') {
            historySteps.push({
              type: 'model_output',
              content: [{ type: 'text', text: text.trim().slice(0, 4000) }],
            });
          }
        }
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      let clientClosed = false;
      res.on('close', () => {
        if (!res.writableFinished) {
          clientClosed = true;
        }
      });

      const writeSse = (event: string, data: Record<string, unknown>) => {
        if (clientClosed || res.writableEnded) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      const systemInstruction = buildChatSystemInstruction(preset, lang);
      const interactionInput: string | Interactions.Step[] = prevId
        ? message
        : historySteps.length > 0
          ? [...historySteps, { type: 'user_input', content: [{ type: 'text', text: message }] }]
          : message;

      const streamModelResponse = async (activeModel: string, usePrevId?: string) => {
        const inputPayload: string | Interactions.Step[] = usePrevId
          ? message
          : historySteps.length > 0
            ? [...historySteps, { type: 'user_input', content: [{ type: 'text', text: message }] }]
            : message;
        const stream = await ai.interactions.create({
          model: activeModel,
          input: inputPayload,
          system_instruction: systemInstruction,
          ...(activeModel === 'gemini-4-hydrogen' || activeModel === 'gemini-helium'
            ? { generation_config: { thinking_level: 'low' } }
            : {}),
          ...(usePrevId ? { previous_interaction_id: usePrevId } : {}),
          stream: true,
          store: true,
        });

        let streamedInteractionId: string | undefined;
        let receivedTextDelta = false;
        for await (const event of stream) {
          if (clientClosed) break;
          if (
            (event.event_type === 'interaction.created' || event.event_type === 'interaction.completed') &&
            event.interaction?.id
          ) {
            streamedInteractionId = event.interaction.id;
            rememberInteractionId(streamedInteractionId);
            writeSse('meta', { interactionId: streamedInteractionId });
          } else if (event.event_type === 'step.delta' && event.delta.type === 'text') {
            if (typeof event.delta.text === 'string' && event.delta.text.length > 0) {
              receivedTextDelta = true;
              writeSse('delta', { text: event.delta.text });
            }
          }
        }
        return { interactionId: streamedInteractionId, receivedTextDelta };
      };

      let finalInteractionId: string | undefined;
      try {
        const primary = await streamModelResponse(requestedModel, prevId);
        finalInteractionId = primary.interactionId;
      } catch (primaryErr: unknown) {
        const rawMsg = primaryErr instanceof Error ? primaryErr.message : '';
        const statusCode =
          typeof primaryErr === 'object' &&
          primaryErr !== null &&
          'status' in primaryErr &&
          typeof (primaryErr as { status?: unknown }).status === 'number'
            ? (primaryErr as { status: number }).status
            : 0;
        const canFallbackToFast =
          (requestedModel === 'gemini-4-hydrogen' || requestedModel === 'gemini-helium') &&
          !clientClosed &&
          (statusCode === 503 ||
            statusCode === 429 ||
            statusCode === 504 ||
            /503|429|unavailable|high demand|timeout|overloaded/i.test(rawMsg));

        if (!canFallbackToFast) {
          throw primaryErr;
        }
        console.warn('[api/ai-studio/chat] balanced mode busy, falling back to fast mode:', rawMsg);
        const fallbackRes = await streamModelResponse('gemini-3.5-flash-lite', undefined);
        finalInteractionId = fallbackRes.interactionId;
      }

      if (!clientClosed && !res.writableEnded) {
        writeSse('done', { interactionId: finalInteractionId });
        res.end();
      }
    } catch (err: unknown) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[api/ai-studio/chat] error:', status, message);
      if (!res.headersSent) {
        res.status(status).json({
          ok: false,
          messageAr: publicMessage,
          messageEn: 'Unable to complete chat response right now. Please try again.',
        });
      } else if (!res.writableEnded) {
        res.write(`event: error\ndata: ${JSON.stringify({ message: publicMessage })}\n\n`);
        res.end();
      }
    }
  });

  // 2. Calibrated Sort, Score & Decide (gemini-decision-1 via v1beta)
  app.post('/api/ai-studio/decide', async (req: Request, res: Response) => {
    try {
      const decisionsAi = getDecisionsAi();
      const body = (req.body || {}) as { text?: unknown; preset?: unknown };
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      if (!text) {
        res.status(400).json({ ok: false, messageAr: 'أدخل نص الطلب للتقييم.', messageEn: 'Input text is required.' });
        return;
      }
      if (text.length > 6000) {
        res.status(400).json({ ok: false, messageAr: 'النص يتجاوز الحد المسموح.', messageEn: 'Text too long.' });
        return;
      }

      const presetRaw = typeof body.preset === 'string' ? body.preset : 'catering_rfq';
      const preset: DecisionPresetId =
        presetRaw === 'basit_zero_onboarding' || presetRaw === 'export_shipment'
          ? presetRaw
          : 'catering_rfq';

      const questions = buildDecisionQuestions(preset);
      const response = await decisionsAi.decisions.create({
        model: 'gemini-decision-1',
        input: text,
        questions,
      });

      res.json({
        ok: true,
        preset,
        answers: response.answers || {},
        promptFeedback: response.prompt_feedback || null,
        usage: response.usage || null,
      });
    } catch (err: unknown) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[api/ai-studio/decide] error:', status, message);
      res.status(status).json({
        ok: false,
        messageAr: `تعذر تشغيل محرك التقييم والفرز الذكي: ${publicMessage}`,
        messageEn: 'Unable to complete request evaluation right now. Please try again.',
      });
    }
  });

  // 3. Semantic & Multimodal Search & Match (gemini-embedding-2)
  app.post('/api/ai-studio/semantic-search', async (req: Request, res: Response) => {
    try {
      const ai = getAi();
      const body = (req.body || {}) as {
        query?: unknown;
        imageBase64?: unknown;
        mimeType?: unknown;
        audioBase64?: unknown;
        audioMimeType?: unknown;
      };

      const query = typeof body.query === 'string' ? body.query.trim() : '';
      const imageBase64Raw = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType =
        typeof body.mimeType === 'string' && body.mimeType.startsWith('image/')
          ? body.mimeType.trim()
          : 'image/jpeg';
      const audioBase64Raw = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const audioMimeType =
        typeof body.audioMimeType === 'string' && body.audioMimeType.startsWith('audio/')
          ? body.audioMimeType.split(';')[0].trim()
          : 'audio/webm';

      if (!query && !imageBase64Raw && !audioBase64Raw) {
        res.status(400).json({
          ok: false,
          messageAr: 'يرجى كتابة عبارة بحث أو إرفاق صورة أو مقطع صوتي للبحث الدلالي.',
          messageEn: 'Provide a search query, image, or audio clip.',
        });
        return;
      }

      const cleanImageBase64 = imageBase64Raw.replace(/^data:[^;]+;base64,/, '');
      if (cleanImageBase64.length > 6 * 1024 * 1024) {
        res.status(413).json({ ok: false, messageAr: 'حجم الصورة كبير جداً.', messageEn: 'Image payload too large.' });
        return;
      }

      const cleanAudioBase64 = audioBase64Raw.replace(/^data:[^;]+;base64,/, '');
      if (cleanAudioBase64.length > 10 * 1024 * 1024) {
        res.status(413).json({ ok: false, messageAr: 'حجم الملف الصوتي كبير جداً.', messageEn: 'Audio payload too large.' });
        return;
      }

      const queryParts: Array<string | { inlineData: { mimeType: string; data: string } }> = [];
      if (query) queryParts.push(query);
      if (cleanImageBase64) {
        queryParts.push({
          inlineData: {
            mimeType,
            data: cleanImageBase64,
          },
        });
      }
      if (cleanAudioBase64) {
        queryParts.push({
          inlineData: {
            mimeType: audioMimeType,
            data: cleanAudioBase64,
          },
        });
      }

      const [catalogVectors, queryEmbedRes] = await Promise.all([
        ensureCatalogEmbeddings(),
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: queryParts.length === 1 && typeof queryParts[0] === 'string' ? queryParts[0] : queryParts,
        }),
      ]);

      const queryVector = queryEmbedRes.embeddings?.[0]?.values;
      if (!Array.isArray(queryVector) || queryVector.length === 0) {
        throw new Error('Semantic embedding vector was empty');
      }

      const ranked = BASIT_SEMANTIC_CATALOG.map((item) => {
        const docVec = catalogVectors.get(item.id) || [];
        const score = cosineSimilarity(queryVector, docVec);
        return {
          id: item.id,
          route: item.route,
          categoryAr: item.categoryAr,
          categoryEn: item.categoryEn,
          titleAr: item.titleAr,
          titleEn: item.titleEn,
          summaryAr: item.summaryAr,
          summaryEn: item.summaryEn,
          similarity: Number(score.toFixed(4)),
        };
      }).sort((a, b) => b.similarity - a.similarity);

      res.json({
        ok: true,
        model: 'gemini-embedding-2',
        results: ranked,
      });
    } catch (err: unknown) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[api/ai-studio/semantic-search] error:', status, message);
      res.status(status).json({
        ok: false,
        messageAr: `تعذر إجراء البحث الدلالي: ${publicMessage}`,
        messageEn: 'Unable to run semantic search right now. Please try again.',
      });
    }
  });

  // 4. Audio Transcription Endpoint (gemini-3.5-transcribe on v1beta)
  app.post('/api/ai-studio/transcribe', async (req: Request, res: Response) => {
    try {
      const audioAi = getAudioAi();
      const body = (req.body || {}) as {
        audioBase64?: unknown;
        mimeType?: unknown;
        lang?: unknown;
        mode?: unknown;
      };

      const audioBase64Raw = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      if (!audioBase64Raw) {
        res.status(400).json({ ok: false, messageAr: 'الملف الصوتي مطلوب.', messageEn: 'Audio data is required.' });
        return;
      }
      const cleanBase64 = audioBase64Raw.replace(/^data:[^;]+;base64,/, '');
      if (cleanBase64.length > 18 * 1024 * 1024) {
        res.status(413).json({
          ok: false,
          messageAr: 'الملف الصوتي يتجاوز الحد الأقصى المسموح.',
          messageEn: 'Audio payload exceeds limit.',
        });
        return;
      }

      const mimeType =
        typeof body.mimeType === 'string' && body.mimeType.startsWith('audio/')
          ? body.mimeType.split(';')[0].trim()
          : 'audio/webm';
      const lang = body.lang === 'en' ? 'en' : 'ar';
      const mode = body.mode === 'summary' ? 'summary' : 'verbatim';

      const promptText =
        mode === 'summary'
          ? lang === 'ar'
            ? 'فرّغ التسجيل الصوتي بدقة ثم قدّم ملخصاً منظماً لأهم الطلبات أو البنود المذكورة بالعربية.'
            : 'Transcribe this audio accurately and include a concise bulleted summary of key requests.'
          : lang === 'ar'
            ? 'فرّغ الكلام المنطوق في هذا التسجيل الصوتي حرفياً بدقة مع الحفاظ على أسماء الشركات والأرقام وعلامات الترقيم.'
            : 'Provide an accurate, verbatim transcription with punctuation preserving all numbers and entity names.';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        store: false,
        input: [
          { type: 'text', text: promptText },
          { type: 'audio', data: cleanBase64, mime_type: mimeType },
        ],
      });

      let transcript = typeof interaction.output_text === 'string' ? interaction.output_text.trim() : '';
      if (!transcript) {
        const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
        const transcriptParts: string[] = [];
        for (const step of steps) {
          if (step.type === 'model_output' && Array.isArray(step.content)) {
            for (const item of step.content) {
              if (item && typeof item === 'object' && item.type === 'text' && typeof item.text === 'string') {
                transcriptParts.push(item.text);
              }
            }
          }
        }
        transcript = transcriptParts.join('\n').trim();
      }

      res.json({
        ok: true,
        model: 'gemini-3.5-transcribe',
        transcript,
      });
    } catch (err: unknown) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[api/ai-studio/transcribe] error:', status, message);
      res.status(status).json({
        ok: false,
        messageAr: `تعذر تفريغ الملف الصوتي: ${publicMessage}`,
        messageEn: 'Unable to transcribe audio right now. Please try again.',
      });
    }
  });

  // -------------------------------------------------------------------------
  // 8. Egyptian Female Academic Official Narrator TTS (gemini-3.8-flash-lite-tts)
  // -------------------------------------------------------------------------
  const ttsCache = new Map<string, { audioBase64: string; mimeType: string; createdAt: number }>();
  const TTS_CACHE_MAX = 40;
  const TTS_CACHE_TTL_MS = 30 * 60 * 1000;

  app.post('/api/ai-studio/tts', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        text?: string;
        lang?: 'ar' | 'en';
        voice?: string;
      };
      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({
          ok: false,
          messageAr: 'يرجى إرسال نص للقراءة الصوتية.',
          messageEn: 'Please provide text for speech synthesis.',
        });
        return;
      }

      const rawNormalized = rawText.slice(0, 600);
      const text = rawNormalized.replace(
        /(?<![\u0621-\u064A])([وفبلك]?)(باسط)(?![\u0621-\u064A\u064B-\u065F])/g,
        '$1بَاسِّطْ'
      );
      const isArabic =
        body?.lang === 'ar' ||
        (body?.lang !== 'en' && /[\u0600-\u06FF]/.test(text));
      const language = isArabic ? 'ar-EG' : 'en-US';
      const requestedVoice = typeof body?.voice === 'string' ? body.voice.trim() : 'Kore';
      const voice = ALLOWED_LIVE_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

      const cacheKey = `v2|${language}|${voice}|${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached && Date.now() - cached.createdAt < TTS_CACHE_TTL_MS) {
        res.json({
          ok: true,
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          voice,
          language,
          cached: true,
        });
        return;
      }

      const pronunciationRule =
        'CRITICAL BRAND PRONUNCIATION: Always pronounce the Arabic brand name "بَاسِّطْ" (and English "BASIT") accurately as "BAAS-sit" (IPA: /ˈbæːs.sɪtˤ/ or /ˈbaːs.sɪtˤ/): start with بَا, followed by a light, doubled/stressed Seen سِّ with clear shadda and short kasra, ending cleanly on final طْ with NO trailing vowel or "ta marbuta". NEVER pronounce it as "باصطة", "باسطة", "basta", or "pasta", and NEVER replace the light س with a heavy ص.';

      const style = isArabic
        ? `Authentic Egyptian female voice, calm, dignified, warm and crystal-clear formal academic Egyptian Arabic delivery, exactly like an official airline flight attendant or Cairo International Airport public information announcer. Measured steady pace, refined Egyptian articulation, polite authoritative hospitality tone, natural breathing, crisp pauses at punctuation, zero robotic inflection. ${pronunciationRule}`
        : `Poised, warm Egyptian female international airline flight attendant and Cairo International Airport information announcer voice. Clear formal academic pronunciation, calm steady pace, refined polite hospitality authority, natural cadence. ${pronunciationRule}`;

      const audioAi = getAudioAi();
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          ok: false,
          messageAr: 'تعذر توليد الصوت حالياً، يرجى المحاولة مرة أخرى.',
          messageEn: 'Unable to synthesize audio right now. Please try again.',
        });
        return;
      }

      const mimeType = audio.mime_type || 'audio/wav';
      if (ttsCache.size >= TTS_CACHE_MAX) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, {
        audioBase64: audio.data,
        mimeType,
        createdAt: Date.now(),
      });

      res.json({
        ok: true,
        audioBase64: audio.data,
        mimeType,
        voice,
        language,
        cached: false,
      });
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[api/ai-studio/tts] error:', status, message);
      res.status(status).json({
        ok: false,
        messageAr: `تعذر تشغيل الراوي الصوتي: ${publicMessage}`,
        messageEn: 'Unable to synthesize narrator voice right now. Please try again.',
      });
    }
  });
}

// =========================================================================
// WebSocket Live Voice (gemini-4-live) & Live Transcription (gemini-3.5-transcribe-live)
// =========================================================================
const ALLOWED_LIVE_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Aoede', 'Leda', 'Orus', 'Zephyr']);

function sendWsJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function attachGeminiLiveWebSockets(server: HttpServer): void {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    const reqUrl = new URL(request.url || '/', 'http://localhost');
    if (reqUrl.pathname !== '/ws/live-voice' && reqUrl.pathname !== '/ws/live-transcribe') {
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  });

  wss.on('connection', async (clientWs: WebSocket, request: IncomingMessage) => {
    const reqUrl = new URL(request.url || '/', 'http://localhost');
    const isVoiceMode = reqUrl.pathname === '/ws/live-voice';
    const lang = reqUrl.searchParams.get('lang') === 'en' ? 'en' : 'ar';
    const requestedVoice = reqUrl.searchParams.get('voice') || 'Kore';
    const voiceName = ALLOWED_LIVE_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

    let session: Awaited<ReturnType<ReturnType<typeof getLiveAi>['live']['connect']>> | null = null;
    let closed = false;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      try {
        session?.close();
      } catch {
        // ignore close race
      }
      session = null;
    };

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);

    try {
      const liveAi = getLiveAi();

      if (isVoiceMode) {
        const systemText =
          lang === 'ar'
            ? 'أنتِ المذيعة والمرشدة الصوتية الرسمية لمنصة بَاسِّطْ (BASIT) للإعاشة والضيافة ونمو المطاعم وتصدير حصاد النيل الأخضر. تحدثي بصوت أنثوي مصري حقيقي دافئ ووقور وبأسلوب أكاديمي رسمي راقٍ يشبه مذيعات الاستعلامات والمضيفات في مطار القاهرة الدولي: نطق عربي سليم بروح مصرية مهذبة، إيقاع هادئ ومتزن، ترحيب لبق، وإجابات موجزة وواضحة. قاعدة نطق إلزامية لاسم العلامة: انطقي دائماً كلمة «بَاسِّطْ» بسين خفيفة مشددة ومكسورة (سِّ) مع شدة واضحة على السين وتسكين حرف الطاء في النهاية (BAAS-sit)، وإياكِ نطقها «باصطة» أو بصاد مفخمة أو إضافة تاء مربوطة/ألف في الآخر.'
            : 'You are the official Egyptian female voice host and announcer for BASIT (بَاسِّطْ) Hospitality, Central Kitchens, BASIT ZERO startup growth, and Green Nile Harvest export. Speak in a poised, warm, formal academic Egyptian hospitality style like a Cairo International Airport information announcer or senior flight attendant: calm, articulate, courteous, and concise. CRITICAL PRONUNCIATION: Always pronounce the brand name "BASIT" / "بَاسِّطْ" as "BAAS-sit" (light doubled /s/ with strong shadda on Seen سِّ and short /i/, ending cleanly on final /t/ طْ with no trailing vowel). Never say "basta", "pasta", or "باصطة".';

        session = await liveAi.live.connect({
          model: 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
            systemInstruction: {
              parts: [{ text: systemText }],
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
          callbacks: {
            onopen: () => {
              sendWsJson(clientWs, {
                type: 'ready',
                mode: 'voice',
                voice: voiceName,
              });
            },
            onmessage: (msg: LiveServerMessage) => {
              const sc = msg.serverContent;
              if (!sc) return;

              if (sc.interrupted) {
                sendWsJson(clientWs, { type: 'interrupted' });
              }
              if (sc.inputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: 'input_transcript',
                  text: sc.inputTranscription.text,
                });
              }
              if (sc.outputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: 'output_transcript',
                  text: sc.outputTranscription.text,
                });
              }
              const parts = sc.modelTurn?.parts || [];
              for (const part of parts) {
                if (part.inlineData?.data && part.inlineData?.mimeType?.startsWith('audio/')) {
                  sendWsJson(clientWs, {
                    type: 'audio',
                    data: part.inlineData.data,
                    mimeType: part.inlineData.mimeType,
                  });
                } else if (part.text) {
                  sendWsJson(clientWs, {
                    type: 'text',
                    text: part.text,
                  });
                }
              }
              if (sc.turnComplete) {
                sendWsJson(clientWs, { type: 'turn_complete' });
              }
            },
            onerror: (err: unknown) => {
              const raw = err instanceof Error ? err.message : 'Live voice session error';
              console.error('[ws/live-voice] session error:', raw);
              sendWsJson(clientWs, { type: 'error', message: sanitizePublicAiError(raw) });
            },
            onclose: () => {
              sendWsJson(clientWs, { type: 'closed' });
              cleanup();
            },
          },
        });
      } else {
        session = await liveAi.live.connect({
          model: 'gemini-3.5-transcribe-live',
          config: {
            responseModalities: [Modality.TEXT],
            inputAudioTranscription: {},
            systemInstruction: {
              parts: [
                {
                  text:
                    lang === 'ar'
                      ? 'قم بتفريغ الصوت العربي والإنجليزي الوارد بدقة عالية فوراً وبنص واضح.'
                      : 'Transcribe incoming Arabic and English speech accurately in real time.',
                },
              ],
            },
          },
          callbacks: {
            onopen: () => {
              sendWsJson(clientWs, {
                type: 'ready',
                mode: 'transcribe',
              });
            },
            onmessage: (msg: LiveServerMessage) => {
              const sc = msg.serverContent;
              if (!sc) return;

              if (sc.interimInputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: 'interim_transcript',
                  text: sc.interimInputTranscription.text,
                });
              }
              if (sc.inputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: 'transcript',
                  text: sc.inputTranscription.text,
                });
              }
              const parts = sc.modelTurn?.parts || [];
              for (const part of parts) {
                if (part.text) {
                  sendWsJson(clientWs, {
                    type: 'transcript',
                    text: part.text,
                  });
                }
              }
              if (sc.turnComplete) {
                sendWsJson(clientWs, { type: 'turn_complete' });
              }
            },
            onerror: (err: unknown) => {
              const raw = err instanceof Error ? err.message : 'Live transcription error';
              console.error('[ws/live-transcribe] session error:', raw);
              sendWsJson(clientWs, { type: 'error', message: sanitizePublicAiError(raw) });
            },
            onclose: () => {
              sendWsJson(clientWs, { type: 'closed' });
              cleanup();
            },
          },
        });
      }

      clientWs.on('message', (rawData, isBinary) => {
        if (!session || closed) return;
        try {
          if (isBinary && Buffer.isBuffer(rawData)) {
            session.sendRealtimeInput({
              audio: {
                data: rawData.toString('base64'),
                mimeType: 'audio/pcm;rate=16000',
              },
            });
            return;
          }
          const parsed = JSON.parse(rawData.toString('utf8')) as {
            type?: string;
            data?: string;
            mimeType?: string;
            text?: string;
          };
          if (parsed.type === 'audio' && typeof parsed.data === 'string' && parsed.data.length > 0) {
            session.sendRealtimeInput({
              audio: {
                data: parsed.data,
                mimeType: parsed.mimeType || 'audio/pcm;rate=16000',
              },
            });
          } else if (parsed.type === 'audio_end') {
            session.sendRealtimeInput({ audioStreamEnd: true });
          } else if (parsed.type === 'text' && typeof parsed.text === 'string' && parsed.text.trim()) {
            session.sendClientContent({
              turns: [{ role: 'user', parts: [{ text: parsed.text.trim() }] }],
              turnComplete: true,
            });
          }
        } catch (err) {
          console.error('[ws/live] forward error:', err);
        }
      });
    } catch (err: unknown) {
      const { message, publicMessage } = getErrorStatusAndMessage(err);
      console.error('[ws/live] setup error:', message);
      sendWsJson(clientWs, { type: 'error', message: publicMessage });
      clientWs.close();
    }
  });
}
