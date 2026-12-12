import { auth } from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import type {
  BzBranch,
  BzBusinessContract,
  BzCollectionStatus,
  BzDailyReportSummary,
  BzDeliveryZone,
  BzDispute,
  BzDisputeStatus,
  BzGrowCampaign,
  BzGrowServiceOrder,
  BzMenuProduct,
  BzNotification,
  BzOrder,
  BzOrderStatus,
  BzPaymentMethodExpected,
  BzPlatformRevenueEntry,
  BzReportReconciliationStatus,
  BzRestaurant,
  BzRestaurantRole,
  BzRestaurantStaff,
  BzReview,
  BzAuditLog,
  BzVerificationStatus,
} from '../types/basitZero';

export interface BzDiscoveryPayload {
  approvedRestaurants: BzRestaurant[];
  branches: BzBranch[];
  deliveryZones: BzDeliveryZone[];
  products: BzMenuProduct[];
  reviews: BzReview[];
  activeCampaigns: BzGrowCampaign[];
  myRestaurants: BzRestaurant[];
  myCustomerOrders: BzOrder[];
  myDisputes: BzDispute[];
  myNotifications?: BzNotification[];
}

export interface BzPortalPayload {
  restaurant: BzRestaurant;
  callerRole: BzRestaurantRole | 'admin';
  branches: BzBranch[];
  products: BzMenuProduct[];
  zones: BzDeliveryZone[];
  staff: BzRestaurantStaff[];
  orders: BzOrder[];
  disputes: BzDispute[];
  campaigns: BzGrowCampaign[];
  serviceOrders: BzGrowServiceOrder[];
  businessContracts: BzBusinessContract[];
  dailyReport: BzDailyReportSummary;
  aggregations: {
    weeklyDeliveredCount: number;
    weeklyDeliveredSalesEGP: number;
    monthlyDeliveredCount: number;
    monthlyDeliveredSalesEGP: number;
  };
}

export interface BzAdminOverviewPayload {
  restaurants: BzRestaurant[];
  branches: BzBranch[];
  orders: BzOrder[];
  disputes: BzDispute[];
  campaigns: BzGrowCampaign[];
  serviceOrders: BzGrowServiceOrder[];
  businessContracts: BzBusinessContract[];
  revenueEntries: BzPlatformRevenueEntry[];
  reviews: BzReview[];
  auditLogs: BzAuditLog[];
  financialSeparation: {
    directRestaurantGmvEGP: number;
    totalOrderCommissionsEGP: number;
    basitZeroServiceRevenuesEGP: number;
    basitZeroExpensesEGP: number;
    basitZeroNetServicesEGP: number;
  };
}

async function buildHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const user = auth?.currentUser;
    if (user) {
      const token = await user.getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // cookie session continues cleanly
  }
  return headers;
}

export async function fetchBzDiscovery(): Promise<BzDiscoveryPayload> {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean } & Partial<BzDiscoveryPayload>>(
    '/api/basit-zero/discovery',
    { method: 'GET', headers, credentials: 'include' }
  );
  return {
    approvedRestaurants: res.data?.approvedRestaurants || [],
    branches: res.data?.branches || [],
    deliveryZones: res.data?.deliveryZones || [],
    products: res.data?.products || [],
    reviews: res.data?.reviews || [],
    activeCampaigns: res.data?.activeCampaigns || [],
    myRestaurants: res.data?.myRestaurants || [],
    myCustomerOrders: res.data?.myCustomerOrders || [],
    myDisputes: res.data?.myDisputes || [],
    myNotifications: res.data?.myNotifications || [],
  };
}

export async function registerBzRestaurant(payload: {
  nameAr: string;
  nameEn?: string;
  ownerName: string;
  contactPhone: string;
  email: string;
  cuisineCategory: string;
  city: string;
  addressAr: string;
  hoursText: string;
  licenseRef: string;
  coverImageUrl?: string;
  branchNameAr?: string;
  branchCity?: string;
  branchAddress?: string;
  branchPhone?: string;
  initialZones?: Array<{ zoneNameAr: string; feeEGP: number; minOrderEGP: number; etaMinutes: number }>;
  initialProducts?: Array<{ categoryNameAr: string; nameAr: string; descriptionAr?: string; imageUrl?: string; priceEGP: number }>;
}) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; restaurant?: BzRestaurant; messageAr?: string }>(
    '/api/basit-zero/restaurants/register',
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok || !res.data.restaurant) {
    throw new Error(res.data?.messageAr || 'تعذر تسجيل المطعم.');
  }
  return res.data;
}

export async function reviewBzRestaurant(
  restaurantId: string,
  status: BzVerificationStatus,
  reviewNote: string
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; restaurant?: BzRestaurant; messageAr?: string }>(
    `/api/basit-zero/admin/restaurants/${encodeURIComponent(restaurantId)}/review`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify({ status, reviewNote }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث حالة الاعتماد.');
  }
  return res.data;
}

export async function fetchBzRestaurantPortal(
  restaurantId: string,
  reportDate?: string
): Promise<BzPortalPayload> {
  const headers = await buildHeaders();
  const q = reportDate ? `?date=${encodeURIComponent(reportDate)}` : '';
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string } & Partial<BzPortalPayload>>(
    `/api/basit-zero/portal/${encodeURIComponent(restaurantId)}${q}`,
    { method: 'GET', headers, credentials: 'include' }
  );
  if (!res.ok || !res.data?.ok || !res.data.restaurant) {
    throw new Error(res.data?.messageAr || 'تعذر تحميل بيانات بوابة المطعم.');
  }
  return res.data as BzPortalPayload;
}

export async function addBzBranch(
  restaurantId: string,
  payload: {
    nameAr: string;
    city: string;
    addressAr: string;
    phone: string;
    hoursText: string;
    deliveryFeeEGP: number;
    minOrderEGP: number;
    etaMinutes: number;
    zones: string[];
  }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; branch?: BzBranch; messageAr?: string }>(
    `/api/basit-zero/portal/${encodeURIComponent(restaurantId)}/branches`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر إضافة الفرع.');
  }
  return res.data;
}

export async function toggleBzBranchOpen(branchId: string, isOpen: boolean) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; branch?: BzBranch; messageAr?: string }>(
    `/api/basit-zero/portal/branches/${encodeURIComponent(branchId)}/toggle`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify({ isOpen }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث حالة الفرع.');
  }
  return res.data;
}

export async function addBzStaffMember(
  restaurantId: string,
  payload: { email: string; displayName: string; role: BzRestaurantRole; branchId?: string }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; member?: BzRestaurantStaff; messageAr?: string }>(
    `/api/basit-zero/portal/${encodeURIComponent(restaurantId)}/staff`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر إضافة الموظف.');
  }
  return res.data;
}

export async function upsertBzMenuProduct(
  restaurantId: string,
  payload: {
    productId?: string;
    branchId: string;
    categoryNameAr: string;
    nameAr: string;
    descriptionAr?: string;
    imageUrl?: string;
    priceEGP: number;
    stockQty?: number;
    isAvailable?: boolean;
    options?: string[];
    prepMinutes?: number;
  }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; product?: BzMenuProduct; messageAr?: string }>(
    `/api/basit-zero/portal/${encodeURIComponent(restaurantId)}/products`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر حفظ صنف المنيو.');
  }
  return res.data;
}

export async function placeBzOrder(payload: {
  idempotencyKey: string;
  restaurantId: string;
  branchId: string;
  deliveryZone: string;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  paymentMethodExpected: BzPaymentMethodExpected;
  items: Array<{ productId: string; quantity: number; selectedOptions?: string[] }>;
}) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{
    ok?: boolean;
    order?: BzOrder;
    idempotentReplay?: boolean;
    messageAr?: string;
  }>('/api/basit-zero/orders', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.data?.ok || !res.data.order) {
    throw new Error(res.data?.messageAr || 'تعذر إرسال الطلب.');
  }
  return res.data;
}

export async function updateBzOrderStatus(
  orderId: string,
  payload: {
    status: BzOrderStatus;
    reason?: string;
    prepEtaMinutes?: number;
    collectionStatus?: BzCollectionStatus;
    recordedPaymentMethod?: 'none' | 'cash' | 'electronic';
    externalProofRef?: string;
    restaurantNotes?: string;
  }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; order?: BzOrder; messageAr?: string }>(
    `/api/basit-zero/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok || !res.data.order) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث حالة الطلب.');
  }
  return res.data;
}

export async function submitBzOrderReview(
  orderId: string,
  payload: { rating: number; comment: string; isComplaint?: boolean }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; review?: BzReview; messageAr?: string }>(
    `/api/basit-zero/orders/${encodeURIComponent(orderId)}/review`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر إرسال التقييم.');
  }
  return res.data;
}

export async function updateBzReportStatus(
  restaurantId: string,
  reportDate: string,
  status: BzReportReconciliationStatus
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string }>(
    `/api/basit-zero/portal/${encodeURIComponent(restaurantId)}/reports/status`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify({ reportDate, status }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث حالة التقرير.');
  }
  return res.data;
}

export async function openBzDispute(payload: {
  orderId: string;
  reason: string;
  details: string;
  evidenceRef?: string;
}) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; dispute?: BzDispute; messageAr?: string }>(
    '/api/basit-zero/disputes',
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok || !res.data?.ok || !res.data.dispute) {
    throw new Error(res.data?.messageAr || 'تعذر فتح النزاع.');
  }
  return res.data;
}

export async function resolveBzDispute(
  disputeId: string,
  status: BzDisputeStatus,
  resolutionNote: string
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; dispute?: BzDispute; messageAr?: string }>(
    `/api/basit-zero/admin/disputes/${encodeURIComponent(disputeId)}/resolve`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify({ status, resolutionNote }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر حسم النزاع.');
  }
  return res.data;
}

export async function subscribeBzGrowService(payload: {
  restaurantId: string;
  kind: 'campaign' | 'service' | 'business_contract';
  serviceType?: 'discovery' | 'spotlight' | 'boost' | 'campaigns';
  serviceCategory?: 'media' | 'insights' | 'loyalty' | 'pro' | 'subscription';
  titleAr: string;
  packageLabel: string;
  durationDays: number;
  priceEGP: number;
  consentAccepted: boolean;
  entityClientName?: string;
  monthlyMealsTarget?: number;
}) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{
    ok?: boolean;
    invoiceNumber?: string;
    messageAr?: string;
  }>('/api/basit-zero/grow/subscribe', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تنفيذ طلب الخدمة.');
  }
  return res.data;
}

export async function fetchBzAdminOverview(): Promise<BzAdminOverviewPayload> {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string } & Partial<BzAdminOverviewPayload>>(
    '/api/basit-zero/admin/overview',
    { method: 'GET', headers, credentials: 'include' }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحميل لوحة حوكمة BASIT ZERO.');
  }
  return res.data as BzAdminOverviewPayload;
}

export async function decideBzAdminGrow(
  kind: 'campaign' | 'service' | 'business_contract' | 'expense',
  targetId: string,
  status: string,
  expensePayload?: { restaurantId: string; descriptionAr: string; amountEGP: number }
) {
  const headers = await buildHeaders();
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string }>(
    `/api/basit-zero/admin/grow/${encodeURIComponent(kind)}/${encodeURIComponent(targetId)}`,
    {
      method: 'PATCH',
      headers,
      credentials: 'include',
      body: JSON.stringify({ status, expensePayload }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث السجل.');
  }
  return res.data;
}
export async function syncCateringOrderToInvoice(orderPayload: Record<string, unknown>) {
  const endpointUrl = "https://mock.apidog.com/m1/1430332-1445884-default/api/create-invoice";
  const response = await safeFetchJson(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderPayload),
  });
  return response;
}
