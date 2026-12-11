import { auth } from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import {
  consumeActivationCodeInFirestore,
  deactivateBasetCardInFirestore,
  fetchBasetCardFromFirestore,
  normalizeActivationCodeId,
  saveBasetCardToFirestore,
  verifyActivationCodeInFirestore,
} from './activationCodeFirestoreService';

export interface BasetCardRecord {
  cardId: string;
  subjectKey: string;
  cardNumber: string;
  holderName: string;
  phone: string;
  entityName: string;
  employeeCode: string;
  tier: 'family_benefits';
  discountPct: number;
  status: 'active' | 'inactive';
  qrPayload: string;
  activatedAt: string;
  updatedAt: string;
}

export interface BasetRedemptionRecord {
  redemptionId: string;
  subjectKey: string;
  cardNumber: string;
  destination: 'food_meal_benefits' | 'family_entertainment';
  offerId: string;
  offerTitle: string;
  partnerName: string;
  discountAppliedPct: number;
  notes: string;
  status: 'confirmed' | 'pending_partner';
  createdAt: string;
}

export interface BasetCardStatusResponse {
  ok: boolean;
  activated: boolean;
  status: 'active' | 'inactive';
  card: BasetCardRecord | null;
  redemptions: BasetRedemptionRecord[];
  isAuthenticatedUser?: boolean;
  messageAr?: string;
}

const CARD_TOKEN_STORAGE_KEY = 'baset_family_card_token';
const STATIC_CARD_STORAGE_KEY = 'baset_static_card_record_v1';
const STATIC_REDEMPTIONS_STORAGE_KEY = 'baset_static_redemptions_v1';
const STRICT_OWNER_EMAIL = 'hamzaelhelaly08@gmail.com';

function readStoredCardToken(): string {
  try {
    return localStorage.getItem(CARD_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function saveStoredCardToken(token: string | null | undefined): void {
  if (!token) return;
  try {
    localStorage.setItem(CARD_TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage limits
  }
}

function readStaticCard(): BasetCardRecord | null {
  try {
    const raw = localStorage.getItem(STATIC_CARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BasetCardRecord;
    if (parsed && parsed.status === 'active' && parsed.cardNumber) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStaticBasetCard(card: BasetCardRecord | null): void {
  try {
    if (!card || card.status !== 'active') {
      localStorage.removeItem(STATIC_CARD_STORAGE_KEY);
    } else {
      localStorage.setItem(STATIC_CARD_STORAGE_KEY, JSON.stringify(card));
    }
  } catch {
    // ignore storage limits
  }
}

function readStaticRedemptions(): BasetRedemptionRecord[] {
  try {
    const raw = localStorage.getItem(STATIC_REDEMPTIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BasetRedemptionRecord[]) : [];
  } catch {
    return [];
  }
}

function saveStaticRedemptions(items: BasetRedemptionRecord[]): void {
  try {
    localStorage.setItem(STATIC_REDEMPTIONS_STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // ignore storage limits
  }
}

function generateClientCardSerial(): { cardId: string; cardNumber: string; qrPayload: string } {
  const bytes = new Uint32Array(3);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 100000);
    bytes[1] = Math.floor(Math.random() * 100000);
    bytes[2] = Math.floor(Math.random() * 100000);
  }
  const blockA = String(1000 + (bytes[0] % 9000));
  const blockB = String(1000 + (bytes[1] % 9000));
  const cardNumber = `BASET-FAM-${blockA}-${blockB}`;
  const cardId = `BC-${bytes[2].toString(36).toUpperCase().padStart(6, '0').slice(0, 8)}`;
  return {
    cardId,
    cardNumber,
    qrPayload: `BASET:FAM:${cardNumber}:10PCT:VERIFIED`,
  };
}

async function buildAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const cardToken = readStoredCardToken();
  if (cardToken) {
    headers['X-Baset-Card-Token'] = cardToken;
  }
  try {
    const user = auth?.currentUser;
    if (user) {
      const idToken = await user.getIdToken();
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
    }
  } catch {
    // anonymous or cookie member flow continues cleanly
  }
  return headers;
}

export async function fetchBasetCardStatus(): Promise<BasetCardStatusResponse> {
  const headers = await buildAuthHeaders();
  const res = await safeFetchJson<BasetCardStatusResponse>('/api/baset-card/status', {
    method: 'GET',
    headers,
    credentials: 'include',
  });

  if (res.isJson && res.ok && res.data) {
    if (res.data.activated && res.data.card) {
      saveStaticBasetCard(res.data.card);
      return res.data;
    }
  }

  // Fallback to Firestore (for signed-in users) or verified static-host card cache
  const currentUser = auth?.currentUser;
  if (currentUser?.uid) {
    const fsCard = await fetchBasetCardFromFirestore(currentUser.uid);
    if (fsCard && fsCard.status === 'active') {
      saveStaticBasetCard(fsCard);
      return {
        ok: true,
        activated: true,
        status: 'active',
        card: fsCard,
        redemptions: readStaticRedemptions(),
        isAuthenticatedUser: true,
      };
    }
  }

  const staticCard = readStaticCard();
  if (staticCard && (!res.isJson || !res.ok)) {
    return {
      ok: true,
      activated: true,
      status: 'active',
      card: staticCard,
      redemptions: readStaticRedemptions(),
      isAuthenticatedUser: Boolean(currentUser),
    };
  }

  if (res.isJson && res.ok && res.data) {
    return res.data;
  }

  return {
    ok: false,
    activated: false,
    status: 'inactive',
    card: null,
    redemptions: [],
  };
}

export async function activateBasetCard(payload: {
  holderName: string;
  phone: string;
  entityName: string;
  employeeCode: string;
  acceptedTerms: boolean;
}): Promise<BasetCardStatusResponse> {
  const holderName = String(payload.holderName || '').trim().slice(0, 120);
  const phoneDigits = String(payload.phone || '').trim().replace(/[^\d+]/g, '').slice(0, 30);
  const entityName = String(payload.entityName || '').trim().slice(0, 140) || 'عضوية باسط العائلية';
  const normalizedCode = normalizeActivationCodeId(payload.employeeCode);

  if (holderName.length < 3) {
    throw new Error('يرجى إدخال الاسم الكامل لصاحب الكارت (3 أحرف على الأقل).');
  }
  if (phoneDigits.replace(/\D/g, '').length < 8) {
    throw new Error('يرجى إدخال رقم موبايل صحيح للتفعيل.');
  }
  if (!payload.acceptedTerms) {
    throw new Error('يرجى الموافقة على شروط برنامج مزايا كارت باسط العائلي.');
  }

  const headers = await buildAuthHeaders();
  const res = await safeFetchJson<BasetCardStatusResponse & { cardToken?: string | null }>(
    '/api/baset-card/activate',
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({
        holderName,
        phone: phoneDigits,
        entityName,
        employeeCode: normalizedCode,
        acceptedTerms: payload.acceptedTerms,
      }),
    }
  );

  if (res.data?.cardToken) {
    saveStoredCardToken(res.data.cardToken);
  }

  const currentUser = auth?.currentUser;
  if (res.isJson) {
    if (!res.ok || !res.data) {
      throw new Error(res.data?.messageAr || 'تعذر تفعيل كارت باسط حالياً.');
    }
    if (res.data.card) {
      saveStaticBasetCard(res.data.card);
      if (currentUser?.uid && currentUser.emailVerified) {
        void saveBasetCardToFirestore(currentUser.uid, res.data.card);
      }
    }
    return res.data;
  }

  // Static hosting fallback (e.g. Vercel without Express `/api/*` server):
  // Validate strictly against Owner-issued Firestore activation_codes (or Owner account).
  const isOwnerUser = Boolean(
    currentUser?.emailVerified &&
      currentUser.email?.toLowerCase() === STRICT_OWNER_EMAIL
  );

  let matchedLabel = entityName;
  let matchedCode = normalizedCode;
  if (!isOwnerUser) {
    if (!normalizedCode) {
      throw new Error('صلاحية تفعيل كارت باسط تتم حصراً عبر المالك أو برمز التفعيل الصادر من المالك.');
    }
    const check = await verifyActivationCodeInFirestore(normalizedCode);
    if (!check.valid || !check.record) {
      throw new Error(
        check.reasonAr || 'رمز التفعيل غير صالح أو موقوف من المالك. تواصل مع المالك للحصول على رمز تفعيل معتمد.'
      );
    }
    matchedLabel = check.record.label || entityName;
    matchedCode = check.record.code;
    if (currentUser?.uid && currentUser.emailVerified) {
      await consumeActivationCodeInFirestore(check.record.code, check.record.usedCount + 1);
    }
  } else if (!matchedCode) {
    matchedCode = 'OWNER-APPROVED';
  }

  const nowIso = new Date().toISOString();
  const serial = generateClientCardSerial();
  const card: BasetCardRecord = {
    cardId: serial.cardId,
    subjectKey: currentUser?.uid ? `auth:${currentUser.uid.toLowerCase()}` : `static:${serial.cardId}`,
    cardNumber: serial.cardNumber,
    holderName,
    phone: phoneDigits,
    entityName: entityName || matchedLabel,
    employeeCode: matchedCode,
    tier: 'family_benefits',
    discountPct: 10,
    status: 'active',
    qrPayload: serial.qrPayload,
    activatedAt: nowIso,
    updatedAt: nowIso,
  };

  if (currentUser?.uid && currentUser.emailVerified) {
    await saveBasetCardToFirestore(currentUser.uid, card);
  }
  saveStaticBasetCard(card);

  return {
    ok: true,
    activated: true,
    status: 'active',
    card,
    redemptions: readStaticRedemptions(),
    isAuthenticatedUser: Boolean(currentUser),
    messageAr: 'تم تفعيل كارت باسط العائلي باعتماد المالك بنجاح — خصم 10% مفعّل الآن.',
  };
}

export async function redeemBasetOffer(payload: {
  destination: 'food_meal_benefits' | 'family_entertainment';
  offerId: string;
  offerTitle: string;
  partnerName: string;
  notes?: string;
}): Promise<{
  ok: boolean;
  requiresActivation?: boolean;
  discountAppliedPct?: number;
  redemption?: BasetRedemptionRecord;
  messageAr?: string;
}> {
  const headers = await buildAuthHeaders();
  const res = await safeFetchJson<{
    ok: boolean;
    requiresActivation?: boolean;
    discountAppliedPct?: number;
    redemption?: BasetRedemptionRecord;
    messageAr?: string;
  }>('/api/baset-card/redeem-offer', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  if (res.isJson && res.data) {
    return res.data;
  }

  // Static hosting fallback when Express is unavailable
  const activeCard = readStaticCard();
  if (!activeCard || activeCard.status !== 'active') {
    return {
      ok: false,
      requiresActivation: true,
      messageAr: 'كارت باسط غير مفعّل بعد — فعّل الكارت أولاً لتطبيق خصم 10% المعتمد.',
    };
  }
  const redemption: BasetRedemptionRecord = {
    redemptionId: `RED-${Date.now().toString(36).toUpperCase()}`,
    subjectKey: activeCard.subjectKey,
    cardNumber: activeCard.cardNumber,
    destination: payload.destination,
    offerId: payload.offerId,
    offerTitle: payload.offerTitle,
    partnerName: payload.partnerName,
    discountAppliedPct: activeCard.discountPct,
    notes: payload.notes || '',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  saveStaticRedemptions([redemption, ...readStaticRedemptions()]);
  return {
    ok: true,
    redemption,
    discountAppliedPct: activeCard.discountPct,
    messageAr: `تم تسجيل استفادتك بالعرض (${payload.offerTitle}) بخصم 10% على كارت ${activeCard.cardNumber}.`,
  };
}

export async function deactivateBasetCard(): Promise<BasetCardStatusResponse> {
  const headers = await buildAuthHeaders();
  const res = await safeFetchJson<BasetCardStatusResponse>('/api/baset-card/deactivate', {
    method: 'POST',
    headers,
    credentials: 'include',
  });
  saveStaticBasetCard(null);
  const currentUser = auth?.currentUser;
  if (currentUser?.uid) {
    void deactivateBasetCardInFirestore(currentUser.uid);
  }
  return (
    res.data || {
      ok: true,
      activated: false,
      status: 'inactive',
      card: null,
      redemptions: [],
    }
  );
}
