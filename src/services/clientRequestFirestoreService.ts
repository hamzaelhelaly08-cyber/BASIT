import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  getAccessToken,
  handleFirestoreError,
  isTransientFirestoreOrNetworkError,
  OperationType,
} from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import type { CountryCode } from '../data/phase1Data';
import type { Phase1RfqSubmission } from '../components/Phase1ServicesHub';

const CLIENT_REQUESTS_COL = 'client_requests';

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

function normalizeCountryCode(raw: unknown): CountryCode {
  if (raw === 'QA' || raw === 'OM' || raw === 'GB') return raw;
  return 'EG';
}

function normalizeRequestId(raw: string): string {
  const clean = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 64);
  if (clean.length >= 3) return clean;
  return `QT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
}

function mapDocToClientRequest(id: string, data: Record<string, unknown>): Phase1RfqSubmission {
  const createdIso = toIsoString(data.createdAt);
  const updatedIso = toIsoString(data.updatedAt || data.createdAt);
  const validStatus: Phase1RfqSubmission['status'] =
    data.status === 'قيد المراجعة' ||
    data.status === 'بانتظار اعتماد السعر' ||
    data.status === 'تم الاعتماد' ||
    data.status === 'مرفوض'
      ? data.status
      : 'جديد';

  return {
    id: String(data.requestId || id),
    type: data.type === 'join_kitchen' ? 'join_kitchen' : 'quotation',
    organizationOrKitchenName: String(data.organizationOrKitchenName || ''),
    contactName: String(data.contactName || ''),
    country: normalizeCountryCode(data.country),
    dialCode: String(data.dialCode || '+20'),
    phone: String(data.phone || ''),
    email: String(data.email || ''),
    serviceCategory: String(data.serviceCategory || 'إعاشة شركات ومصانع'),
    targetKitchen: String(data.targetKitchen || 'تحديد تلقائي حسب النطاق'),
    estimatedMealsPerDay: String(data.estimatedMealsPerDay || ''),
    notes: String(data.notes || ''),
    status: validStatus,
    reviewNote: String(data.reviewNote || ''),
    createdAt: createdIso.replace('T', ' ').slice(0, 16),
    updatedAt: updatedIso,
  };
}

export async function saveClientRequestToFirestore(
  req: Phase1RfqSubmission
): Promise<{ saved: boolean; request?: Phase1RfqSubmission; requiresAuth?: boolean }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return { saved: false, requiresAuth: true };
  }

  const requestId = normalizeRequestId(req.id);
  const docPath = `${CLIENT_REQUESTS_COL}/${requestId}`;
  const isEmergency = requestId.startsWith('EMG-') || req.serviceCategory.includes('طوارئ');

  const safeOrg = String(req.organizationOrKitchenName || '').trim().slice(0, 140);
  const safeContact = String(req.contactName || '').trim().slice(0, 120);
  const safePhone = String(req.phone || '').trim().slice(0, 32);
  if (safeOrg.length < 2 || safeContact.length < 2 || safePhone.length < 6) {
    return { saved: false };
  }

  const cartSummary =
    Array.isArray(req.cartSnapshot) && req.cartSnapshot.length > 0
      ? req.cartSnapshot
          .map((c) => `${c.nameAr} (x${c.quantity})`)
          .join(' · ')
          .slice(0, 1000)
      : '';

  const reviewNote =
    String(req.reviewNote || '').trim().slice(0, 400) ||
    (isEmergency
      ? 'بلاغ طوارئ إعاشة مستعجل — جارٍ التوجيه الفوري لأقرب مطبخ مركزي معتمد بالجمهورية.'
      : 'تم استلام الطلب بنجاح وجارٍ الجدولة للمراجعة الإدارية.');

  const docPayload: Record<string, unknown> = {
    requestId,
    submittedByUid: user.uid,
    submittedByEmail: String(user.email || '').trim().toLowerCase().slice(0, 160),
    type: req.type === 'join_kitchen' ? 'join_kitchen' : 'quotation',
    organizationOrKitchenName: safeOrg,
    contactName: safeContact,
    country: normalizeCountryCode(req.country),
    dialCode: (String(req.dialCode || '+20').trim() || '+20').slice(0, 8),
    phone: safePhone,
    email: String(req.email || user.email || '').trim().toLowerCase().slice(0, 160),
    serviceCategory: (String(req.serviceCategory || '').trim() || 'إعاشة شركات ومصانع').slice(0, 140),
    targetKitchen: (String(req.targetKitchen || '').trim() || 'تحديد تلقائي حسب النطاق').slice(0, 140),
    estimatedMealsPerDay: String(req.estimatedMealsPerDay || '').trim().slice(0, 60),
    notes: String(req.notes || '').trim().slice(0, 600),
    status: 'جديد',
    reviewNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cartSummary) {
    docPayload.cartSummary = cartSummary;
  }

  try {
    await setDoc(doc(db, CLIENT_REQUESTS_COL, requestId), docPayload);
    const nowIso = new Date().toISOString();
    return {
      saved: true,
      request: {
        ...req,
        id: requestId,
        status: 'جديد',
        reviewNote,
        createdAt: nowIso.replace('T', ' ').slice(0, 16),
        updatedAt: nowIso,
      },
    };
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) {
      return { saved: false };
    }
    try {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } catch {
      return { saved: false };
    }
  }
}

export interface HybridSubmitClientRequestResult {
  ok: boolean;
  request?: Phase1RfqSubmission;
  savedToServer: boolean;
  savedToCloud: boolean;
  needsSignIn?: boolean;
  errorMessageAr?: string;
}

/**
 * Dual-writes client contracting / quotation / join requests to:
 * 1) Express `/api/client-requests` when backend server is active
 * 2) Cloud Firestore `client_requests` when a verified Firebase user is signed in
 */
export async function submitClientRequestHybrid(
  req: Omit<Phase1RfqSubmission, 'status' | 'createdAt'> & {
    status?: Phase1RfqSubmission['status'];
    createdAt?: string;
  }
): Promise<HybridSubmitClientRequestResult> {
  const normalizedReq: Phase1RfqSubmission = {
    ...req,
    id: normalizeRequestId(req.id),
    status: 'جديد',
    createdAt: req.createdAt || new Date().toISOString().replace('T', ' ').slice(0, 16),
  };

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const idToken = await getAccessToken().catch(() => null);
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }

  const serverPromise = safeFetchJson<{
    ok?: boolean;
    request?: Phase1RfqSubmission;
    messageAr?: string;
  }>('/api/client-requests', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(normalizedReq),
  });

  const serverRes = await serverPromise;
  const canonicalRequest: Phase1RfqSubmission =
    serverRes.ok && serverRes.data?.ok && serverRes.data.request
      ? {
          ...serverRes.data.request,
          cartSnapshot: normalizedReq.cartSnapshot,
        }
      : normalizedReq;

  const fsRes = await saveClientRequestToFirestore(canonicalRequest);

  if (serverRes.ok && serverRes.data?.ok && serverRes.data.request) {
    return {
      ok: true,
      request: canonicalRequest,
      savedToServer: true,
      savedToCloud: fsRes.saved,
    };
  }

  if (fsRes.saved && fsRes.request) {
    return {
      ok: true,
      request: {
        ...fsRes.request,
        cartSnapshot: normalizedReq.cartSnapshot,
      },
      savedToServer: false,
      savedToCloud: true,
    };
  }

  if (serverRes.isJson && serverRes.data?.messageAr) {
    return {
      ok: false,
      savedToServer: false,
      savedToCloud: false,
      errorMessageAr: serverRes.data.messageAr,
    };
  }

  if (!auth.currentUser) {
    return {
      ok: false,
      savedToServer: false,
      savedToCloud: false,
      needsSignIn: true,
      errorMessageAr:
        'تعذر الوصول لخادم الطلبات المباشر على هذا الرابط. يرجى تسجيل الدخول بحساب Google أو بريدك لإرسال الطلب وحفظه سحابياً لوصوله فوراً لإدارة المالك.',
    };
  }

  if (!auth.currentUser.emailVerified) {
    return {
      ok: false,
      savedToServer: false,
      savedToCloud: false,
      needsSignIn: true,
      errorMessageAr:
        'يرجى تأكيد البريد الإلكتروني لحسابك أولاً (أو الدخول بحساب Google) ليتم حفظ الطلب سحابياً وإرساله للإدارة.',
    };
  }

  return {
    ok: false,
    savedToServer: false,
    savedToCloud: false,
    errorMessageAr:
      'تعذر إرسال الطلب حالياً. تحقق من اتصال الإنترنت وأعد المحاولة.',
  };
}

export async function listOwnerClientRequestsFromFirestore(): Promise<Phase1RfqSubmission[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  try {
    const q = query(
      collection(db, CLIENT_REQUESTS_COL),
      orderBy('createdAt', 'desc'),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToClientRequest(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return [];
    try {
      handleFirestoreError(error, OperationType.LIST, CLIENT_REQUESTS_COL);
    } catch {
      return [];
    }
  }
}

export async function listMyClientRequestsFromFirestore(): Promise<Phase1RfqSubmission[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  try {
    const q = query(
      collection(db, CLIENT_REQUESTS_COL),
      where('submittedByUid', '==', user.uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToClientRequest(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return [];
    try {
      handleFirestoreError(error, OperationType.LIST, CLIENT_REQUESTS_COL);
    } catch {
      return [];
    }
  }
}

export async function updateClientRequestStatusInFirestore(
  requestId: string,
  status: Phase1RfqSubmission['status'],
  reviewNote: string
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  const normalizedId = normalizeRequestId(requestId);
  const docPath = `${CLIENT_REQUESTS_COL}/${normalizedId}`;
  try {
    const ref = doc(db, CLIENT_REQUESTS_COL, normalizedId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    await updateDoc(ref, {
      status,
      reviewNote: String(reviewNote || '').trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    if (isTransientFirestoreOrNetworkError(error)) return false;
    try {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    } catch {
      return false;
    }
  }
}
