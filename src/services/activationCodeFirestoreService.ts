import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isTransientFirestoreOrNetworkError,
  OperationType,
} from '../lib/firebase';
import type { BasetCardRecord } from './basetBenefitsService';

export interface FirestoreActivationCodeRecord {
  codeId: string;
  code: string;
  label: string;
  assignedRole: 'customer' | 'basit_admin';
  grantBasitCard: boolean;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

const ACTIVATION_CODES_COL = 'activation_codes';
const BASET_CARDS_COL = 'baset_cards';

function toIsoString(val: unknown): string {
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

export function normalizeActivationCodeId(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 64);
}

export function generateClientActivationCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pickBlock = (len: number) => {
    const bytes = new Uint8Array(len);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < len; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  };
  return `BST-${pickBlock(4)}-${pickBlock(4)}`;
}

export async function listOwnerActivationCodesFromFirestore(): Promise<FirestoreActivationCodeRecord[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, ACTIVATION_CODES_COL),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        codeId: String(data.codeId || d.id),
        code: String(data.code || d.id),
        label: String(data.label || 'عضوية باسط'),
        assignedRole: data.assignedRole === 'basit_admin' ? 'basit_admin' : 'customer',
        grantBasitCard: data.grantBasitCard !== false,
        maxUses: Number(data.maxUses || 1),
        usedCount: Number(data.usedCount || 0),
        active: data.active !== false,
        expiresAt: String(data.expiresAt || ''),
        createdByUid: String(data.createdByUid || ''),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) {
      return [];
    }
    try {
      handleFirestoreError(err, OperationType.LIST, ACTIVATION_CODES_COL);
    } catch {
      return [];
    }
  }
}

export async function upsertActivationCodeToFirestore(params: {
  code: string;
  label: string;
  assignedRole?: 'customer' | 'basit_admin';
  grantBasitCard?: boolean;
  maxUses: number;
  expiresAt?: string | null;
}): Promise<FirestoreActivationCodeRecord | null> {
  const uid = auth.currentUser?.uid;
  const normalizedCode = normalizeActivationCodeId(params.code);
  if (!uid || normalizedCode.length < 4) return null;

  const docPath = `${ACTIVATION_CODES_COL}/${normalizedCode}`;
  const safeLabel = String(params.label || '').trim().slice(0, 140) || 'عضوية مفعلة برمز باسط';
  const safeMax = Math.min(5000, Math.max(1, Math.floor(Number(params.maxUses) || 1)));
  const safeExpires = params.expiresAt ? String(params.expiresAt).slice(0, 40) : '';
  const assignedRole = params.assignedRole === 'basit_admin' ? 'basit_admin' : 'customer';

  try {
    await setDoc(doc(db, ACTIVATION_CODES_COL, normalizedCode), {
      codeId: normalizedCode,
      code: normalizedCode,
      label: safeLabel.length >= 2 ? safeLabel : 'عضوية باسط',
      assignedRole,
      grantBasitCard: params.grantBasitCard !== false,
      maxUses: safeMax,
      usedCount: 0,
      active: true,
      expiresAt: safeExpires,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const nowIso = new Date().toISOString();
    return {
      codeId: normalizedCode,
      code: normalizedCode,
      label: safeLabel,
      assignedRole,
      grantBasitCard: params.grantBasitCard !== false,
      maxUses: safeMax,
      usedCount: 0,
      active: true,
      expiresAt: safeExpires,
      createdByUid: uid,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) return null;
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function toggleActivationCodeInFirestore(
  code: string,
  active: boolean
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  const normalizedCode = normalizeActivationCodeId(code);
  if (!uid || normalizedCode.length < 4) return false;
  const docPath = `${ACTIVATION_CODES_COL}/${normalizedCode}`;
  try {
    await updateDoc(doc(db, ACTIVATION_CODES_COL, normalizedCode), {
      active,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) return false;
    try {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    } catch {
      return false;
    }
  }
}

export async function deleteActivationCodeInFirestore(code: string): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  const normalizedCode = normalizeActivationCodeId(code);
  if (!uid || normalizedCode.length < 4) return false;
  const docPath = `${ACTIVATION_CODES_COL}/${normalizedCode}`;
  try {
    await deleteDoc(doc(db, ACTIVATION_CODES_COL, normalizedCode));
    return true;
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) return false;
    try {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    } catch {
      return false;
    }
  }
}

export interface ActivationCodeCheckResult {
  valid: boolean;
  record: FirestoreActivationCodeRecord | null;
  reasonAr?: string;
}

export async function verifyActivationCodeInFirestore(
  rawCode: string
): Promise<ActivationCodeCheckResult> {
  const normalizedCode = normalizeActivationCodeId(rawCode);
  if (normalizedCode.length < 4) {
    return {
      valid: false,
      record: null,
      reasonAr: 'يرجى إدخال رمز تفعيل صحيح.',
    };
  }
  const docPath = `${ACTIVATION_CODES_COL}/${normalizedCode}`;
  try {
    const snap = await getDoc(doc(db, ACTIVATION_CODES_COL, normalizedCode));
    if (!snap.exists()) {
      return {
        valid: false,
        record: null,
        reasonAr: 'رمز التفعيل غير صالح أو غير موجود. تأكد من الرمز مع المالك.',
      };
    }
    const data = snap.data() as Record<string, unknown>;
    const record: FirestoreActivationCodeRecord = {
      codeId: String(data.codeId || normalizedCode),
      code: String(data.code || normalizedCode),
      label: String(data.label || 'عضوية باسط'),
      assignedRole: data.assignedRole === 'basit_admin' ? 'basit_admin' : 'customer',
      grantBasitCard: data.grantBasitCard !== false,
      maxUses: Number(data.maxUses || 1),
      usedCount: Number(data.usedCount || 0),
      active: data.active !== false,
      expiresAt: String(data.expiresAt || ''),
      createdByUid: String(data.createdByUid || ''),
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
    if (!record.active || !record.grantBasitCard) {
      return {
        valid: false,
        record,
        reasonAr: 'تم إيقاف هذا الرمز من قبل مالك المنصة.',
      };
    }
    if (record.expiresAt && Date.now() > Date.parse(record.expiresAt)) {
      return {
        valid: false,
        record,
        reasonAr: 'انتهت صلاحية رمز التفعيل. يرجى طلب رمز جديد من المالك.',
      };
    }
    if (record.usedCount >= record.maxUses) {
      return {
        valid: false,
        record,
        reasonAr: 'تم استنفاد الحد الأقصى لاستخدام رمز التفعيل. يرجى طلب رمز جديد من المالك.',
      };
    }
    return { valid: true, record };
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) {
      return {
        valid: false,
        record: null,
        reasonAr: 'تعذر التحقق من رمز التفعيل حالياً. تحقق من الاتصال وأعد المحاولة.',
      };
    }
    try {
      handleFirestoreError(err, OperationType.GET, docPath);
    } catch {
      return {
        valid: false,
        record: null,
        reasonAr: 'رمز التفعيل غير صالح أو موقوف من المالك.',
      };
    }
  }
}

export async function consumeActivationCodeInFirestore(
  code: string,
  nextUsedCount: number
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const normalizedCode = normalizeActivationCodeId(code);
  if (normalizedCode.length < 4) return;
  try {
    await updateDoc(doc(db, ACTIVATION_CODES_COL, normalizedCode), {
      usedCount: nextUsedCount,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // non-fatal if already updated or rate-restricted
  }
}

export async function fetchBasetCardFromFirestore(uid: string): Promise<BasetCardRecord | null> {
  if (!uid || !auth.currentUser) return null;
  const docPath = `${BASET_CARDS_COL}/${uid}`;
  try {
    const snap = await getDoc(doc(db, BASET_CARDS_COL, uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    if (data.status !== 'active') return null;
    return {
      cardId: String(data.cardId || ''),
      subjectKey: `auth:${uid.toLowerCase()}`,
      cardNumber: String(data.cardNumber || ''),
      holderName: String(data.holderName || ''),
      phone: String(data.phone || ''),
      entityName: String(data.entityName || 'عضوية باسط العائلية'),
      employeeCode: String(data.employeeCode || ''),
      tier: 'family_benefits',
      discountPct: Number(data.discountPct || 10),
      status: 'active',
      qrPayload: String(data.qrPayload || ''),
      activatedAt: toIsoString(data.activatedAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) return null;
    try {
      handleFirestoreError(err, OperationType.GET, docPath);
    } catch {
      return null;
    }
  }
}

export async function saveBasetCardToFirestore(
  uid: string,
  card: BasetCardRecord
): Promise<boolean> {
  const user = auth.currentUser;
  if (!uid || !user || !user.emailVerified) return false;
  const docPath = `${BASET_CARDS_COL}/${uid}`;
  try {
    const ref = doc(db, BASET_CARDS_COL, uid);
    const existing = await getDoc(ref).catch(() => null);
    if (existing && existing.exists()) {
      await updateDoc(ref, {
        holderName: card.holderName.slice(0, 120),
        phone: card.phone.slice(0, 32),
        entityName: card.entityName.slice(0, 140),
        employeeCode: normalizeActivationCodeId(card.employeeCode) || card.employeeCode.slice(0, 64),
        status: card.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        cardId: card.cardId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `BC-${Date.now().toString(36).toUpperCase()}`,
        cardNumber: card.cardNumber.slice(0, 64),
        holderName: card.holderName.slice(0, 120),
        phone: card.phone.slice(0, 32),
        entityName: card.entityName.slice(0, 140),
        employeeCode: normalizeActivationCodeId(card.employeeCode) || card.employeeCode.slice(0, 64),
        tier: 'family_benefits',
        discountPct: 10,
        status: card.status,
        qrPayload: card.qrPayload.slice(0, 200),
        activatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (err) {
    if (isTransientFirestoreOrNetworkError(err)) return false;
    try {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    } catch {
      return false;
    }
  }
}

export async function deactivateBasetCardInFirestore(uid: string): Promise<void> {
  const user = auth.currentUser;
  if (!uid || !user || !user.emailVerified) return;
  try {
    await updateDoc(doc(db, BASET_CARDS_COL, uid), {
      status: 'inactive',
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore if doc does not exist
  }
}
