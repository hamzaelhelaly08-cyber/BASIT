import { safeFetchJson } from '../lib/safeFetch';
import {
  normalizeActivationCodeId,
  verifyActivationCodeInFirestore,
} from './activationCodeFirestoreService';
import {
  EXCLUSIVE_PROMO_COMPANY_AR,
  EXCLUSIVE_PROMO_DISCOUNT_PCT,
  EXCLUSIVE_PROMO_PRODUCTS,
  computeDiscountedPrice,
} from '../data/exclusivePromoData';

export interface ExclusivePromoOrderItem {
  productId: string;
  titleAr: string;
  quantity: number;
  unitOriginalEgp: number;
  unitDiscountedEgp: number;
  lineTotalEgp: number;
}

export interface ExclusivePromoOrderConfirmation {
  orderId: string;
  customerName: string;
  phone: string;
  entityName: string;
  employeeCode: string;
  deliveryAddress: string;
  notes: string;
  items: ExclusivePromoOrderItem[];
  totalQuantity: number;
  subtotalOriginalEgp: number;
  discountSavedEgp: number;
  netTotalEgp: number;
  createdAt: string;
  persistedToServer: boolean;
}

const PROMO_ORDERS_STORAGE_KEY = 'basit_exclusive_promo_orders_v1';

export function readStoredExclusivePromoOrders(): ExclusivePromoOrderConfirmation[] {
  try {
    const raw = localStorage.getItem(PROMO_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExclusivePromoOrderConfirmation[]) : [];
  } catch {
    return [];
  }
}

function saveExclusivePromoOrder(order: ExclusivePromoOrderConfirmation): void {
  try {
    const prev = readStoredExclusivePromoOrders();
    localStorage.setItem(PROMO_ORDERS_STORAGE_KEY, JSON.stringify([order, ...prev].slice(0, 20)));
  } catch {
    // ignore storage quota errors
  }
}

export async function verifyPromoEmployeeCode(rawCode: string): Promise<{
  ok: boolean;
  code?: string;
  label?: string;
  messageAr?: string;
}> {
  const cleaned = normalizeActivationCodeId(rawCode);
  if (cleaned.length < 4) {
    return {
      ok: false,
      messageAr: 'يرجى إدخال رمز العامل أو المتعاقد الصحيح (4 أحرف على الأقل).',
    };
  }

  // Try backend endpoint first
  const res = await safeFetchJson<{
    ok?: boolean;
    messageAr?: string;
    user?: { employeeCode?: string; tenantName?: string };
    card?: { employeeCode?: string; entityName?: string } | null;
  }>('/api/auth/activate-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ code: cleaned }),
  });

  if (res.isJson && res.ok && res.data?.ok) {
    return {
      ok: true,
      code: res.data.user?.employeeCode || res.data.card?.employeeCode || cleaned,
      label:
        res.data.card?.entityName ||
        res.data.user?.tenantName ||
        EXCLUSIVE_PROMO_COMPANY_AR,
      messageAr: 'تم التحقق من رمز العامل/المتعاقد بنجاح — خصم 10% مفعّل الآن.',
    };
  }

  // Fallback to Firestore activation_codes check when running on static host
  if (!res.isJson) {
    const fsCheck = await verifyActivationCodeInFirestore(cleaned);
    if (fsCheck.valid && fsCheck.record) {
      return {
        ok: true,
        code: fsCheck.record.code,
        label: fsCheck.record.label || EXCLUSIVE_PROMO_COMPANY_AR,
        messageAr: 'تم التحقق من رمز الأهلية بنجاح — يمكنك إتمام الحجز الآن.',
      };
    }
    return {
      ok: false,
      messageAr:
        fsCheck.reasonAr ||
        'رمز العامل/المتعاقد غير صالح أو موقوف. يرجى مراجعة إدارة الشركة الوطنية اللوجستية.',
    };
  }

  return {
    ok: false,
    messageAr:
      res.data?.messageAr ||
      'رمز التفعيل غير صالح أو غير معتمد للعاملين والمتعاقدين.',
  };
}

export async function submitExclusivePromoOrder(payload: {
  customerName: string;
  phone: string;
  email?: string;
  entityName: string;
  employeeCode: string;
  deliveryAddress: string;
  notes?: string;
  quantities: Record<string, number>;
}): Promise<ExclusivePromoOrderConfirmation> {
  const customerName = String(payload.customerName || '').trim();
  const phone = String(payload.phone || '').trim();
  const entityName = String(payload.entityName || '').trim() || EXCLUSIVE_PROMO_COMPANY_AR;
  const employeeCode = String(payload.employeeCode || '').trim() || 'CONTRACTOR-ELIGIBLE';
  const deliveryAddress = String(payload.deliveryAddress || '').trim();
  const notes = String(payload.notes || '').trim();

  if (customerName.length < 2) {
    throw new Error('يرجى إدخال الاسم الكامل للموظف أو المتعاقد.');
  }
  if (phone.replace(/\D/g, '').length < 8) {
    throw new Error('يرجى إدخال رقم موبايل صحيح للتواصل والتسليم.');
  }

  const items: ExclusivePromoOrderItem[] = [];
  for (const product of EXCLUSIVE_PROMO_PRODUCTS) {
    const qty = Math.max(0, Math.floor(Number(payload.quantities[product.id] || 0)));
    if (qty > 0) {
      const unitDiscounted = computeDiscountedPrice(
        product.originalPriceEgp,
        EXCLUSIVE_PROMO_DISCOUNT_PCT
      );
      items.push({
        productId: product.id,
        titleAr: product.titleAr,
        quantity: qty,
        unitOriginalEgp: product.originalPriceEgp,
        unitDiscountedEgp: unitDiscounted,
        lineTotalEgp: unitDiscounted * qty,
      });
    }
  }

  if (items.length === 0) {
    throw new Error('يرجى اختيار منتج واحد على الأقل لتأكيد الحجز (بدون حد أدنى للكمية).');
  }

  const totalQuantity = items.reduce((s, x) => s + x.quantity, 0);
  const subtotalOriginalEgp = items.reduce((s, x) => s + x.unitOriginalEgp * x.quantity, 0);
  const netTotalEgp = items.reduce((s, x) => s + x.lineTotalEgp, 0);
  const discountSavedEgp = subtotalOriginalEgp - netTotalEgp;

  const summaryLines = items
    .map((x) => `${x.titleAr} × ${x.quantity} = ${x.lineTotalEgp} ج.م`)
    .join(' | ');

  const fullNotes = [
    `عرض العاملين والمتعاقدين (خصم 10% بدون حد أدنى)`,
    `الكود/الصفة: ${employeeCode}`,
    `الطلب: ${summaryLines}`,
    `الصافي بعد خصم 10%: ${netTotalEgp} ج.م (توفير ${discountSavedEgp} ج.م)`,
    deliveryAddress ? `عنوان التسليم: ${deliveryAddress}` : '',
    notes ? `ملاحظات: ${notes}` : '',
  ]
    .filter(Boolean)
    .join(' — ')
    .slice(0, 590);

  const clientRes = await safeFetchJson<{
    ok?: boolean;
    request?: { id?: string };
    messageAr?: string;
  }>('/api/client-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      type: 'quotation',
      organizationOrKitchenName: entityName,
      contactName: customerName,
      country: 'EG',
      dialCode: '+20',
      phone,
      email: payload.email || '',
      serviceCategory: 'العرض الترويجي الحصري — العاملين والمتعاقدين (خصم 10%)',
      targetKitchen: 'قطاع الحاصلات الزراعية والتعبئة',
      estimatedMealsPerDay: `${totalQuantity} عبوة`,
      notes: fullNotes,
    }),
  });

  const orderId =
    clientRes.isJson && clientRes.ok && clientRes.data?.request?.id
      ? clientRes.data.request.id
      : `PRM-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const confirmation: ExclusivePromoOrderConfirmation = {
    orderId,
    customerName,
    phone,
    entityName,
    employeeCode,
    deliveryAddress,
    notes,
    items,
    totalQuantity,
    subtotalOriginalEgp,
    discountSavedEgp,
    netTotalEgp,
    createdAt: new Date().toISOString(),
    persistedToServer: Boolean(clientRes.isJson && clientRes.ok),
  };

  saveExclusivePromoOrder(confirmation);
  return confirmation;
}
