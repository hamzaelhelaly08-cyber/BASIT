import { auth } from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import type {
  AdminRewardsOverviewResponse,
  DailyRewardsConfig,
  OpenGiftResponse,
  PublicDailyRewardsStateResponse,
  SpinWheelResponse,
  ValidateBenefitResponse,
} from '../types/dailyRewards';

async function buildRewardsHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // proceed with cookie session if Firebase user not active
  }
  return headers;
}

export async function fetchDailyRewardsState(): Promise<PublicDailyRewardsStateResponse> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<PublicDailyRewardsStateResponse>(
    '/api/rewards/state',
    {
      headers,
      credentials: 'include',
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error('تعذر تحميل حالة عجلة الجوائز اليومية.');
  }
  return res.data;
}

export async function spinDailyWheel(
  idempotencyKey: string
): Promise<SpinWheelResponse> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<
    SpinWheelResponse & { messageAr?: string }
  >('/api/rewards/spin', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ idempotencyKey }),
  });
  if (!res.ok || !res.data?.ok) {
    throw new Error(
      res.data?.messageAr || 'تعذر تنفيذ اللفة اليومية حالياً.'
    );
  }
  return res.data;
}

export async function openDailyGift(spinId: string): Promise<OpenGiftResponse> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<OpenGiftResponse & { messageAr?: string }>(
    '/api/rewards/open-gift',
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ spinId }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر فتح صندوق الجائزة.');
  }
  return res.data;
}

export async function markRewardNotificationsRead(
  notifId?: string
): Promise<void> {
  const headers = await buildRewardsHeaders();
  await safeFetchJson('/api/rewards/notifications/mark-read', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ notifId }),
  });
}

export async function validateCartRewardBenefit(payload: {
  subtotalEgp: number;
  couponCode?: string;
  applyCashback?: boolean;
}): Promise<ValidateBenefitResponse> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<
    ValidateBenefitResponse & { messageAr?: string }
  >('/api/rewards/validate-benefit', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.data) {
    throw new Error(
      res.data?.messageAr || 'تعذر التحقق من قسيمة أو رصيد المكافآت.'
    );
  }
  return res.data;
}

export async function consumeCartRewardBenefit(payload: {
  orderRef: string;
  subtotalEgp: number;
  couponCode?: string;
  applyCashback?: boolean;
}): Promise<{
  ok: boolean;
  couponDiscountEgp: number;
  cashbackAppliedEgp: number;
  totalDiscountEgp: number;
  finalTotalEgp: number;
}> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<{
    ok: boolean;
    couponDiscountEgp: number;
    cashbackAppliedEgp: number;
    totalDiscountEgp: number;
    finalTotalEgp: number;
    messageAr?: string;
  }>('/api/rewards/consume-benefit', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر خصم المكافأة على الطلب.');
  }
  return res.data;
}

export async function reverseOrderRewardBenefit(
  orderRef: string,
  reason: string
): Promise<void> {
  const headers = await buildRewardsHeaders();
  await safeFetchJson('/api/rewards/reverse-order-benefit', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ orderRef, reason }),
  });
}

export async function fetchAdminRewardsOverview(): Promise<AdminRewardsOverviewResponse> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<
    AdminRewardsOverviewResponse & { messageAr?: string }
  >('/api/rewards/admin/overview', {
    headers,
    credentials: 'include',
  });
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'وصول مقيد بإدارة المالك.');
  }
  return res.data;
}

export async function updateAdminRewardsConfig(
  patch: Partial<DailyRewardsConfig>
): Promise<{ ok: boolean; config: DailyRewardsConfig; messageAr?: string }> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<{
    ok: boolean;
    config: DailyRewardsConfig;
    messageAr?: string;
  }>('/api/rewards/admin/config', {
    method: 'PUT',
    headers,
    credentials: 'include',
    body: JSON.stringify(patch),
  });
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر حفظ إعدادات العجلة.');
  }
  return res.data;
}

export async function updateAdminVoucherStatus(
  voucherId: string,
  status: 'cancelled' | 'reversed'
): Promise<void> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string }>(
    `/api/rewards/admin/vouchers/${encodeURIComponent(voucherId)}/status`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ status }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر تحديث حالة القسيمة.');
  }
}

export async function reverseAdminSpin(
  spinId: string,
  reason: string
): Promise<void> {
  const headers = await buildRewardsHeaders();
  const res = await safeFetchJson<{ ok?: boolean; messageAr?: string }>(
    `/api/rewards/admin/spins/${encodeURIComponent(spinId)}/reverse`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ reason }),
    }
  );
  if (!res.ok || !res.data?.ok) {
    throw new Error(res.data?.messageAr || 'تعذر إلغاء الجائزة.');
  }
}

export async function downloadAdminRewardsReportCsv(): Promise<void> {
  const headers = await buildRewardsHeaders();
  const resp = await fetch('/api/rewards/admin/export?format=csv', {
    headers,
    credentials: 'include',
  });
  if (!resp.ok) {
    throw new Error('تعذر تحميل التقرير.');
  }
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `basit-daily-rewards-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
