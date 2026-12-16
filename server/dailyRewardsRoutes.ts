import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import type {
  AdminRewardsOverviewResponse,
  DailyRewardsConfig,
  DailyRewardsPersistedState,
  DailyRewardsUserState,
  PublicDailyRewardsStateResponse,
  RewardAuditLogEntry,
  RewardCashbackCredit,
  RewardLedgerEntry,
  RewardNotificationItem,
  RewardPrizeTierConfig,
  RewardSpinRecord,
  RewardTierId,
  RewardVoucherRecord,
  WheelVisualSector,
} from '../src/types/dailyRewards';

export interface DailyRewardsCardRecordLike {
  cardId: string;
  subjectKey: string;
  cardNumber: string;
  holderName: string;
  status: 'active' | 'inactive' | 'suspended';
  tier: string;
}

export interface DailyRewardsCallerSession {
  uid: string;
  email: string;
  fullName: string;
  role: string;
  canonicalRole?: string;
}

export interface DailyRewardsRoutesDeps {
  getState: () => DailyRewardsPersistedState;
  saveState: () => void;
  resolveSessionOrFirebaseBearer: (
    req: Request
  ) => Promise<{ session: DailyRewardsCallerSession | null; revoked: boolean }>;
  isStrictOwnerOrAdmin: (session: DailyRewardsCallerSession | null) => boolean;
  getBasetCardBySubject: (subjectKey: string) => DailyRewardsCardRecordLike | null;
}

const DEFAULT_PRIZE_TIERS: RewardPrizeTierConfig[] = [
  {
    tierId: 'points_5',
    category: 'points',
    titleAr: '5 نقاط كارت باسط',
    titleEn: '5 BASIT Card Points',
    shortLabelAr: '5 نقاط',
    shortLabelEn: '5 PTS',
    descriptionAr: 'تُضاف فوراً إلى رصيد نقاط كارت باسط الخاص بحسابك.',
    descriptionEn: 'Instantly credited to your BASIT Benefits Card points balance.',
    probabilityPct: 35,
    enabled: true,
    pointsValue: 5,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 2,
    badgeColorHex: '#FF3BCF',
  },
  {
    tierId: 'points_10',
    category: 'points',
    titleAr: '10 نقاط كارت باسط',
    titleEn: '10 BASIT Card Points',
    shortLabelAr: '10 نقاط',
    shortLabelEn: '10 PTS',
    descriptionAr: '10 نقاط إضافية لتعزيز رصيد مكافآت عضوية باسط.',
    descriptionEn: '10 bonus loyalty points added to your BASIT membership.',
    probabilityPct: 25,
    enabled: true,
    pointsValue: 10,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 4,
    badgeColorHex: '#9B0087',
  },
  {
    tierId: 'points_20',
    category: 'points',
    titleAr: '20 نقطة كارت باسط',
    titleEn: '20 BASIT Card Points',
    shortLabelAr: '20 نقطة',
    shortLabelEn: '20 PTS',
    descriptionAr: 'دفعة نقاط قوية تُضاف مباشرة إلى رصيد حسابك وكارت باسط.',
    descriptionEn: '20 loyalty points added directly to your BASIT Card balance.',
    probabilityPct: 15,
    enabled: true,
    pointsValue: 20,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 8,
    badgeColorHex: '#F5B335',
  },
  {
    tierId: 'coupon_limited',
    category: 'coupon',
    titleAr: 'قسيمة خصم محدودة',
    titleEn: 'Limited Discount Voucher',
    shortLabelAr: 'قسيمة خصم',
    shortLabelEn: 'Voucher',
    descriptionAr: 'قسيمة خصم حصرية لمرة واحدة بحد أدنى للطلب وسقف خصم معتمد.',
    descriptionEn: 'Single-use personal voucher with minimum order & max discount cap.',
    probabilityPct: 10,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 0,
    discountPct: 12,
    maxDiscountEgp: 60,
    minOrderEgp: 300,
    validityDays: 7,
    estimatedCostEgp: 35,
    badgeColorHex: '#FFD966',
  },
  {
    tierId: 'promo_cashback',
    category: 'cashback',
    titleAr: 'كاش باك ترويجي',
    titleEn: 'Promotional Cashback',
    shortLabelAr: 'كاش باك',
    shortLabelEn: 'Cashback',
    descriptionAr: 'رصيد كاش باك ترويجي صالح للخصم على الطلبات المؤهلة فقط دون سحب نقدي.',
    descriptionEn: 'Non-withdrawable promotional order credit with validity window.',
    probabilityPct: 7,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 25,
    discountPct: 0,
    maxDiscountEgp: 25,
    minOrderEgp: 250,
    validityDays: 7,
    estimatedCostEgp: 25,
    badgeColorHex: '#D000A8',
  },
  {
    tierId: 'food_gift',
    category: 'gift_item',
    titleAr: 'هدية غذائية إضافية',
    titleEn: 'Bonus Food Gift',
    shortLabelAr: 'هدية غذائية',
    shortLabelEn: 'Food Gift',
    descriptionAr: 'إضافة غذائية مميزة مجانية تُفعّل تلقائياً عند إتمام طلب مؤهل.',
    descriptionEn: 'Complimentary culinary bonus add-on redeemable with an eligible order.',
    probabilityPct: 5,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 30,
    minOrderEgp: 350,
    validityDays: 10,
    estimatedCostEgp: 28,
    giftItemLabelAr: 'طبق حلوى / ضيافة باسط مجاني مع الطلب',
    giftItemLabelEn: 'Complimentary BASIT Signature Dessert / Side Add-on',
    badgeColorHex: '#FF3BCF',
  },
  {
    tierId: 'card_upgrade_vip',
    category: 'card_perk',
    titleAr: 'ميزة إضافية لكارت باسط',
    titleEn: 'VIP BASIT Card Perk',
    shortLabelAr: 'ميزة VIP',
    shortLabelEn: 'VIP Perk',
    descriptionAr: 'باقة تميز ذهبية: +25 نقطة وقسيمة مزايا VIP محدودة لحامل الحساب.',
    descriptionEn: 'Golden VIP perk: +25 bonus points plus a limited single-use VIP boost voucher.',
    probabilityPct: 3,
    enabled: true,
    pointsValue: 25,
    cashbackEgp: 0,
    discountPct: 15,
    maxDiscountEgp: 75,
    minOrderEgp: 400,
    validityDays: 14,
    estimatedCostEgp: 45,
    giftItemLabelAr: 'أولوية تحضير + خصم VIP مفعّل مع الطلب',
    giftItemLabelEn: 'Priority Prep + VIP Boost Discount',
    badgeColorHex: '#F5B335',
  },
];

export function createInitialDailyRewardsState(): DailyRewardsPersistedState {
  return {
    config: {
      enabled: true,
      dailyBudgetEgp: 1500,
      monthlyBudgetEgp: 25000,
      maxSinglePrizeCostEgp: 150,
      cashbackMinOrderEgp: 250,
      cashbackMaxOrderSharePct: 25,
      autoPauseExpensiveOnBudgetCap: true,
      updatedAt: '2026-11-01T08:00:00.000Z',
      updatedBy: 'system',
      prizes: DEFAULT_PRIZE_TIERS.map((p) => ({ ...p })),
    },
    userStatesBySubject: {},
    spins: [],
    vouchers: [],
    ledger: [],
    notifications: [],
    auditLogs: [],
  };
}

export function hydrateDailyRewardsState(
  raw: unknown
): DailyRewardsPersistedState {
  const base = createInitialDailyRewardsState();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Partial<DailyRewardsPersistedState>;

  const rawConfig = parsed.config;
  const mergedPrizes = base.config.prizes.map((def) => {
    const found = Array.isArray(rawConfig?.prizes)
      ? rawConfig.prizes.find((p) => p?.tierId === def.tierId)
      : undefined;
    if (!found) return def;
    return {
      ...def,
      ...found,
      tierId: def.tierId,
      category: def.category,
      probabilityPct:
        typeof found.probabilityPct === 'number' && found.probabilityPct >= 0
          ? found.probabilityPct
          : def.probabilityPct,
      pointsValue:
        typeof found.pointsValue === 'number' && found.pointsValue >= 0
          ? Math.round(found.pointsValue)
          : def.pointsValue,
      cashbackEgp:
        typeof found.cashbackEgp === 'number' && found.cashbackEgp >= 0
          ? Math.round(found.cashbackEgp)
          : def.cashbackEgp,
      discountPct:
        typeof found.discountPct === 'number' && found.discountPct >= 0
          ? Math.min(60, Math.round(found.discountPct))
          : def.discountPct,
      maxDiscountEgp:
        typeof found.maxDiscountEgp === 'number' && found.maxDiscountEgp >= 0
          ? Math.round(found.maxDiscountEgp)
          : def.maxDiscountEgp,
      minOrderEgp:
        typeof found.minOrderEgp === 'number' && found.minOrderEgp >= 0
          ? Math.round(found.minOrderEgp)
          : def.minOrderEgp,
      validityDays:
        typeof found.validityDays === 'number' && found.validityDays >= 1
          ? Math.round(found.validityDays)
          : def.validityDays,
      estimatedCostEgp:
        typeof found.estimatedCostEgp === 'number' && found.estimatedCostEgp >= 0
          ? Number(found.estimatedCostEgp)
          : def.estimatedCostEgp,
      enabled: typeof found.enabled === 'boolean' ? found.enabled : def.enabled,
    };
  });

  return {
    config: {
      enabled:
        typeof rawConfig?.enabled === 'boolean'
          ? rawConfig.enabled
          : base.config.enabled,
      dailyBudgetEgp:
        typeof rawConfig?.dailyBudgetEgp === 'number' && rawConfig.dailyBudgetEgp >= 0
          ? rawConfig.dailyBudgetEgp
          : base.config.dailyBudgetEgp,
      monthlyBudgetEgp:
        typeof rawConfig?.monthlyBudgetEgp === 'number' &&
        rawConfig.monthlyBudgetEgp >= 0
          ? rawConfig.monthlyBudgetEgp
          : base.config.monthlyBudgetEgp,
      maxSinglePrizeCostEgp:
        typeof rawConfig?.maxSinglePrizeCostEgp === 'number' &&
        rawConfig.maxSinglePrizeCostEgp >= 0
          ? rawConfig.maxSinglePrizeCostEgp
          : base.config.maxSinglePrizeCostEgp,
      cashbackMinOrderEgp:
        typeof rawConfig?.cashbackMinOrderEgp === 'number' &&
        rawConfig.cashbackMinOrderEgp >= 0
          ? rawConfig.cashbackMinOrderEgp
          : base.config.cashbackMinOrderEgp,
      cashbackMaxOrderSharePct:
        typeof rawConfig?.cashbackMaxOrderSharePct === 'number' &&
        rawConfig.cashbackMaxOrderSharePct >= 1
          ? Math.min(50, rawConfig.cashbackMaxOrderSharePct)
          : base.config.cashbackMaxOrderSharePct,
      autoPauseExpensiveOnBudgetCap:
        typeof rawConfig?.autoPauseExpensiveOnBudgetCap === 'boolean'
          ? rawConfig.autoPauseExpensiveOnBudgetCap
          : base.config.autoPauseExpensiveOnBudgetCap,
      updatedAt: rawConfig?.updatedAt || base.config.updatedAt,
      updatedBy: rawConfig?.updatedBy || base.config.updatedBy,
      prizes: mergedPrizes,
    },
    userStatesBySubject:
      parsed.userStatesBySubject && typeof parsed.userStatesBySubject === 'object'
        ? parsed.userStatesBySubject
        : {},
    spins: Array.isArray(parsed.spins) ? parsed.spins : [],
    vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
    ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
  };
}

function getEgyptDateInfo(now = new Date()): {
  dayKey: string;
  monthKey: string;
  nextMidnightIso: string;
} {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dayKey = fmt.format(now); // YYYY-MM-DD in Cairo
  const monthKey = dayKey.slice(0, 7);

  // Determine exact UTC timestamp for next Cairo midnight by stepping minute-wise only near boundary
  // Use current Cairo HH:MM:SS to jump near midnight, then verify with Intl.DateTimeFormat
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const hh = Number(parts.find((p) => p.type === 'hour')?.value || '0');
  const mm = Number(parts.find((p) => p.type === 'minute')?.value || '0');
  const ss = Number(parts.find((p) => p.type === 'second')?.value || '0');
  const elapsedSec = hh * 3600 + mm * 60 + ss;
  const approxRemainingMs = Math.max(1000, (86400 - elapsedSec) * 1000);
  // Adjust +/- 1h if DST edge occurs
  let candidateMs = now.getTime() + approxRemainingMs;
  if (fmt.format(new Date(candidateMs)) === dayKey) {
    candidateMs += 3600 * 1000;
  } else if (fmt.format(new Date(candidateMs - 3600 * 1000)) !== dayKey) {
    candidateMs -= 3600 * 1000;
  }

  return {
    dayKey,
    monthKey,
    nextMidnightIso: new Date(candidateMs).toISOString(),
  };
}

const WHEEL_SECTOR_LAYOUT: Array<{
  sectorIndex: number;
  tierId: RewardTierId;
  fillGradientStart: string;
  fillGradientEnd: string;
  accentHex: string;
}> = [
  {
    sectorIndex: 0,
    tierId: 'points_5',
    fillGradientStart: '#FF3BCF',
    fillGradientEnd: '#B5008E',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 1,
    tierId: 'points_10',
    fillGradientStart: '#6F007A',
    fillGradientEnd: '#38003C',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 2,
    tierId: 'coupon_limited',
    fillGradientStart: '#FFD966',
    fillGradientEnd: '#C88C16',
    accentHex: '#38003C',
  },
  {
    sectorIndex: 3,
    tierId: 'promo_cashback',
    fillGradientStart: '#D000A8',
    fillGradientEnd: '#750068',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 4,
    tierId: 'points_5',
    fillGradientStart: '#5E0064',
    fillGradientEnd: '#2A002E',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 5,
    tierId: 'points_20',
    fillGradientStart: '#FF3BCF',
    fillGradientEnd: '#9E007D',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 6,
    tierId: 'food_gift',
    fillGradientStart: '#750068',
    fillGradientEnd: '#3B003F',
    accentHex: '#FFD966',
  },
  {
    sectorIndex: 7,
    tierId: 'card_upgrade_vip',
    fillGradientStart: '#F5B335',
    fillGradientEnd: '#B57409',
    accentHex: '#250027',
  },
];

export function buildWheelVisualSectors(
  config: DailyRewardsConfig
): WheelVisualSector[] {
  return WHEEL_SECTOR_LAYOUT.map((slot) => {
    const tier = config.prizes.find((p) => p.tierId === slot.tierId);
    return {
      sectorIndex: slot.sectorIndex,
      tierId: slot.tierId,
      category: tier?.category || 'points',
      labelAr: tier?.titleAr || slot.tierId,
      labelEn: tier?.titleEn || slot.tierId,
      shortLabelAr: tier?.shortLabelAr || slot.tierId,
      shortLabelEn: tier?.shortLabelEn || slot.tierId,
      fillGradientStart: slot.fillGradientStart,
      fillGradientEnd: slot.fillGradientEnd,
      accentHex: slot.accentHex,
      enabled: tier ? tier.enabled : true,
    };
  });
}

export function selectWeightedPrizeTier(
  eligiblePrizes: RewardPrizeTierConfig[]
): RewardPrizeTierConfig | null {
  const weighted = eligiblePrizes.filter((p) => p.enabled && p.probabilityPct > 0);
  if (weighted.length === 0) return null;

  const scale = 100;
  const totalUnits = weighted.reduce(
    (sum, p) => sum + Math.max(1, Math.round(p.probabilityPct * scale)),
    0
  );
  if (totalUnits <= 0) return weighted[0];

  const draw = crypto.randomInt(0, totalUnits);
  let cumulative = 0;
  for (const prize of weighted) {
    cumulative += Math.max(1, Math.round(prize.probabilityPct * scale));
    if (draw < cumulative) {
      return prize;
    }
  }
  return weighted[weighted.length - 1];
}

function pickSectorIndexForTier(tierId: RewardTierId): number {
  const matching = WHEEL_SECTOR_LAYOUT.filter((s) => s.tierId === tierId);
  if (matching.length === 0) return 0;
  if (matching.length === 1) return matching[0].sectorIndex;
  return matching[crypto.randomInt(0, matching.length)].sectorIndex;
}

function getOrCreateUserState(
  state: DailyRewardsPersistedState,
  subjectKey: string
): DailyRewardsUserState {
  const existing = state.userStatesBySubject[subjectKey];
  if (existing) {
    if (!Array.isArray(existing.cashbackCredits)) {
      existing.cashbackCredits = [];
    }
    return existing;
  }
  const created: DailyRewardsUserState = {
    subjectKey,
    pointsBalance: 0,
    lastSpinDayKey: null,
    lastSpinAt: null,
    cashbackCredits: [],
  };
  state.userStatesBySubject[subjectKey] = created;
  return created;
}

function computeBudgetUsage(
  state: DailyRewardsPersistedState,
  dayKey: string,
  monthKey: string
): { dailyCostEgp: number; monthlyCostEgp: number; todaySpins: number; monthSpins: number } {
  let dailyCostEgp = 0;
  let monthlyCostEgp = 0;
  let todaySpins = 0;
  let monthSpins = 0;

  for (const spin of state.spins) {
    if (spin.status === 'reversed') continue;
    if (spin.dayKey === dayKey) {
      dailyCostEgp += spin.estimatedCostEgp || 0;
      todaySpins += 1;
    }
    if (spin.monthKey === monthKey) {
      monthlyCostEgp += spin.estimatedCostEgp || 0;
      monthSpins += 1;
    }
  }

  return {
    dailyCostEgp: Math.round(dailyCostEgp * 100) / 100,
    monthlyCostEgp: Math.round(monthlyCostEgp * 100) / 100,
    todaySpins,
    monthSpins,
  };
}

function getActiveCashbackTotal(userState: DailyRewardsUserState): {
  totalEgp: number;
  nextExpiry: string | null;
} {
  let total = 0;
  let earliestExpiryMs: number | null = null;
  for (const credit of userState.cashbackCredits) {
    if (credit.status === 'active' && credit.remainingEgp > 0) {
      total += credit.remainingEgp;
      const expMs = Date.parse(credit.expiresAt);
      if (Number.isFinite(expMs)) {
        earliestExpiryMs =
          earliestExpiryMs === null ? expMs : Math.min(earliestExpiryMs, expMs);
      }
    }
  }
  return {
    totalEgp: Math.round(total * 100) / 100,
    nextExpiry: earliestExpiryMs ? new Date(earliestExpiryMs).toISOString() : null,
  };
}

function addNotification(
  state: DailyRewardsPersistedState,
  notif: Omit<RewardNotificationItem, 'notifId' | 'createdAt' | 'read'>
): RewardNotificationItem {
  const item: RewardNotificationItem = {
    notifId: `RWN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    ...notif,
    read: false,
    createdAt: new Date().toISOString(),
  };
  state.notifications.unshift(item);
  if (state.notifications.length > 1000) {
    state.notifications = state.notifications.slice(0, 1000);
  }
  return item;
}

function maintainExpiriesAndAlerts(
  state: DailyRewardsPersistedState,
  subjectKey?: string
): boolean {
  let dirty = false;
  const nowMs = Date.now();
  const soonThresholdMs = nowMs + 48 * 60 * 60 * 1000;

  for (const v of state.vouchers) {
    const expMs = Date.parse(v.expiresAt);
    if (v.status === 'active' && Number.isFinite(expMs)) {
      if (expMs <= nowMs) {
        v.status = 'expired';
        dirty = true;
      } else if (
        subjectKey &&
        v.subjectKey === subjectKey &&
        expMs <= soonThresholdMs
      ) {
        const alreadyAlerted = state.notifications.some(
          (n) =>
            n.subjectKey === subjectKey &&
            n.kind === 'voucher_expiring' &&
            n.bodyAr.includes(v.code)
        );
        if (!alreadyAlerted) {
          addNotification(state, {
            subjectKey,
            kind: 'voucher_expiring',
            titleAr: 'تنبيه: قسيمة مكافأة تقترب من الانتهاء',
            titleEn: 'Reminder: Reward Voucher Expiring Soon',
            bodyAr: `قسيمة «${v.titleAr}» (${v.code}) تنتهي خلال أقل من 48 ساعة — استفد منها في سلة الطلبات الآن.`,
            bodyEn: `Your voucher "${v.titleEn}" (${v.code}) expires within 48 hours.`,
          });
          dirty = true;
        }
      }
    }
  }

  for (const userState of Object.values(state.userStatesBySubject)) {
    for (const credit of userState.cashbackCredits || []) {
      const expMs = Date.parse(credit.expiresAt);
      if (credit.status === 'active' && Number.isFinite(expMs) && expMs <= nowMs) {
        credit.status = 'expired';
        dirty = true;
      }
    }
  }

  return dirty;
}

function appendAudit(
  state: DailyRewardsPersistedState,
  actorEmail: string,
  actionAr: string,
  actionEn: string,
  detailsAr: string
): void {
  const entry: RewardAuditLogEntry = {
    auditId: `RWA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    actorEmail,
    actionAr,
    actionEn,
    detailsAr,
    createdAt: new Date().toISOString(),
  };
  state.auditLogs.unshift(entry);
  if (state.auditLogs.length > 400) {
    state.auditLogs = state.auditLogs.slice(0, 400);
  }
}

export function mountDailyRewardsRoutes(
  app: Express,
  deps: DailyRewardsRoutesDeps
): void {
  const inFlightSubjectLocks = new Set<string>();

  async function resolveVerifiedUser(req: Request): Promise<{
    session: DailyRewardsCallerSession | null;
    subjectKey: string | null;
    isOwnerAdmin: boolean;
  }> {
    const { session, revoked } = await deps.resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) {
      return { session: null, subjectKey: null, isOwnerAdmin: false };
    }
    const uidOrEmail = (session.uid || session.email || '').trim().toLowerCase();
    if (!uidOrEmail) {
      return { session: null, subjectKey: null, isOwnerAdmin: false };
    }
    return {
      session,
      subjectKey: `auth:${uidOrEmail}`,
      isOwnerAdmin: deps.isStrictOwnerOrAdmin(session),
    };
  }

  // 1) Public + Authenticated Wheel & User Rewards State
  app.get('/api/rewards/state', async (req: Request, res: Response) => {
    const state = deps.getState();
    const { dayKey, monthKey, nextMidnightIso } = getEgyptDateInfo();
    const caller = await resolveVerifiedUser(req);

    let dirty = maintainExpiriesAndAlerts(state, caller.subjectKey || undefined);

    const budget = computeBudgetUsage(state, dayKey, monthKey);
    const budgetExhausted =
      budget.dailyCostEgp >= state.config.dailyBudgetEgp ||
      budget.monthlyCostEgp >= state.config.monthlyBudgetEgp;

    const sectors = buildWheelVisualSectors(state.config);

    if (!caller.subjectKey || !caller.session) {
      if (dirty) deps.saveState();
      const payload: PublicDailyRewardsStateResponse = {
        ok: true,
        authenticated: false,
        isOwnerAdmin: false,
        wheelEnabled: state.config.enabled,
        canSpinToday: false,
        alreadySpunToday: false,
        budgetPaused: budgetExhausted,
        blockedReasonAr: !state.config.enabled
          ? 'العجلة متوقفة مؤقتاً للصيانة من الإدارة.'
          : 'سجّل الدخول بحسابك المعتمد في باسط للمشاركة في لفة اليوم المجانية.',
        blockedReasonEn: !state.config.enabled
          ? 'The rewards wheel is temporarily paused.'
          : 'Sign in with your verified BASIT account to spin today.',
        todayKey: dayKey,
        nextSpinAt: nextMidnightIso,
        pendingSpin: null,
        sectors,
        prizeCatalog: state.config.prizes,
        userSummary: {
          pointsBalance: 0,
          activeCashbackEgp: 0,
          cashbackMinOrderEgp: state.config.cashbackMinOrderEgp,
          cashbackMaxOrderSharePct: state.config.cashbackMaxOrderSharePct,
          cashbackNextExpiry: null,
          linkedCardNumber: null,
          linkedCardActive: false,
          vouchers: [],
          recentSpins: [],
          ledger: [],
          notifications: [],
          unreadNotificationsCount: 0,
        },
      };
      res.json(payload);
      return;
    }

    const userState = getOrCreateUserState(state, caller.subjectKey);
    const todaySpin = state.spins.find(
      (s) =>
        s.subjectKey === caller.subjectKey &&
        s.dayKey === dayKey &&
        s.status !== 'reversed'
    );
    const pendingSpin =
      todaySpin && todaySpin.status === 'pending_open'
        ? {
            spinId: todaySpin.spinId,
            targetSectorIndex: todaySpin.targetSectorIndex,
            createdAt: todaySpin.createdAt,
          }
        : null;

    const alreadySpunToday = Boolean(todaySpin);
    const canSpinToday =
      state.config.enabled && !budgetExhausted && !alreadySpunToday;

    // Emit daily spin available notification once per day
    if (canSpinToday) {
      const hasTodayAvailNotif = state.notifications.some(
        (n) =>
          n.subjectKey === caller.subjectKey &&
          n.kind === 'spin_available' &&
          n.createdAt.startsWith(dayKey.slice(0, 4)) &&
          getEgyptDateInfo(new Date(n.createdAt)).dayKey === dayKey
      );
      if (!hasTodayAvailNotif) {
        addNotification(state, {
          subjectKey: caller.subjectKey,
          kind: 'spin_available',
          titleAr: 'لفتك اليومية المجانية متاحة الآن!',
          titleEn: 'Your Daily Free Spin is Ready!',
          bodyAr: 'لف عجلة جوائز باسط اليومية واكتشف جائزتك المضمونة في صندوق الهدايا.',
          bodyEn: 'Spin the BASIT Daily Rewards Wheel and open your gift box today.',
        });
        dirty = true;
      }
    }

    if (dirty) deps.saveState();

    const cashbackInfo = getActiveCashbackTotal(userState);
    const card = deps.getBasetCardBySubject(caller.subjectKey);
    const vouchers = state.vouchers
      .filter((v) => v.subjectKey === caller.subjectKey)
      .slice(0, 30);
    const recentSpins = state.spins
      .filter((s) => s.subjectKey === caller.subjectKey)
      .slice(0, 20);
    const ledger = state.ledger
      .filter((l) => l.subjectKey === caller.subjectKey)
      .slice(0, 30);
    const notifications = state.notifications
      .filter((n) => n.subjectKey === caller.subjectKey)
      .slice(0, 25);

    let blockedReasonAr: string | null = null;
    let blockedReasonEn: string | null = null;
    if (!state.config.enabled) {
      blockedReasonAr = 'العجلة متوقفة مؤقتاً من إدارة المنصة.';
      blockedReasonEn = 'The rewards wheel is currently paused.';
    } else if (budgetExhausted && !alreadySpunToday) {
      blockedReasonAr = 'تم استيفاء ميزانية الجوائز اليومية — عد غداً للفة جديدة.';
      blockedReasonEn = 'Daily rewards budget reached — come back tomorrow.';
    } else if (pendingSpin) {
      blockedReasonAr = 'لديك هدية بانتظار الفتح من لفة اليوم — اضغط عليها الآن!';
      blockedReasonEn = 'You have an unopened gift box from today’s spin — tap to reveal!';
    } else if (alreadySpunToday) {
      blockedReasonAr = 'استخدمت لفتك اليومية بنجاح — تتجدد اللفة المجانية عند منتصف الليل.';
      blockedReasonEn = 'You used today’s free spin — next spin unlocks at midnight.';
    }

    const payload: PublicDailyRewardsStateResponse = {
      ok: true,
      authenticated: true,
      isOwnerAdmin: caller.isOwnerAdmin,
      wheelEnabled: state.config.enabled,
      canSpinToday,
      alreadySpunToday,
      budgetPaused: budgetExhausted,
      blockedReasonAr,
      blockedReasonEn,
      todayKey: dayKey,
      nextSpinAt: nextMidnightIso,
      pendingSpin,
      sectors,
      prizeCatalog: state.config.prizes,
      userSummary: {
        pointsBalance: userState.pointsBalance,
        activeCashbackEgp: cashbackInfo.totalEgp,
        cashbackMinOrderEgp: state.config.cashbackMinOrderEgp,
        cashbackMaxOrderSharePct: state.config.cashbackMaxOrderSharePct,
        cashbackNextExpiry: cashbackInfo.nextExpiry,
        linkedCardNumber: card && card.status === 'active' ? card.cardNumber : null,
        linkedCardActive: Boolean(card && card.status === 'active'),
        vouchers,
        recentSpins,
        ledger,
        notifications,
        unreadNotificationsCount: notifications.filter((n) => !n.read).length,
      },
    };
    res.json(payload);
  });

  // 2) Server-Authoritative Spin (Atomic Daily Lock + Budget Check + Idempotency)
  app.post('/api/rewards/spin', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({
        ok: false,
        requiresAuth: true,
        messageAr: 'يرجى تسجيل الدخول بحسابك أولاً للمشاركة في عجلة جوائز باسط.',
      });
      return;
    }

    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({
        ok: false,
        messageAr: 'جاري معالجة لفتك الحالية — انتظر لحظة.',
      });
      return;
    }

    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      const body = (req.body || {}) as { idempotencyKey?: string };
      const idempotencyKey =
        String(body.idempotencyKey || '')
          .trim()
          .slice(0, 96) || `spin-${Date.now()}`;

      // Idempotency replay check
      const existingByKey = state.spins.find(
        (s) =>
          s.subjectKey === caller.subjectKey &&
          s.idempotencyKey === idempotencyKey
      );
      if (existingByKey) {
        res.json({
          ok: true,
          spinId: existingByKey.spinId,
          targetSectorIndex: existingByKey.targetSectorIndex,
          status: existingByKey.status === 'claimed' ? 'claimed' : 'pending_open',
        });
        return;
      }

      if (!state.config.enabled) {
        res.status(403).json({
          ok: false,
          messageAr: 'عجلة الجوائز متوقفة مؤقتاً من الإدارة.',
        });
        return;
      }

      const { dayKey, monthKey, nextMidnightIso } = getEgyptDateInfo();
      const userState = getOrCreateUserState(state, caller.subjectKey);

      const alreadyToday = state.spins.find(
        (s) =>
          s.subjectKey === caller.subjectKey &&
          s.dayKey === dayKey &&
          s.status !== 'reversed'
      );
      if (alreadyToday || userState.lastSpinDayKey === dayKey) {
        res.status(409).json({
          ok: false,
          alreadySpunToday: true,
          nextSpinAt: nextMidnightIso,
          pendingSpin:
            alreadyToday && alreadyToday.status === 'pending_open'
              ? {
                  spinId: alreadyToday.spinId,
                  targetSectorIndex: alreadyToday.targetSectorIndex,
                  createdAt: alreadyToday.createdAt,
                }
              : null,
          messageAr: 'يمكنك لف العجلة مرة واحدة فقط يومياً — عد غداً للفة جديدة!',
        });
        return;
      }

      const budget = computeBudgetUsage(state, dayKey, monthKey);
      const dailyRemaining = state.config.dailyBudgetEgp - budget.dailyCostEgp;
      const monthlyRemaining = state.config.monthlyBudgetEgp - budget.monthlyCostEgp;

      if (dailyRemaining <= 0 || monthlyRemaining <= 0) {
        res.status(409).json({
          ok: false,
          budgetExhausted: true,
          nextSpinAt: nextMidnightIso,
          messageAr: 'تم استيفاء ميزانية الجوائز اليومية بنجاح — تتجدد الفرص غداً.',
        });
        return;
      }

      // Profit protection filtering: keep only enabled tiers within single-prize & remaining budget caps
      let eligible = state.config.prizes.filter((p) => {
        if (!p.enabled || p.probabilityPct <= 0) return false;
        if (p.estimatedCostEgp > state.config.maxSinglePrizeCostEgp) return false;
        if (state.config.autoPauseExpensiveOnBudgetCap) {
          if (p.estimatedCostEgp > dailyRemaining || p.estimatedCostEgp > monthlyRemaining) {
            return false;
          }
        }
        return true;
      });

      if (eligible.length === 0) {
        // Fallback strictly to lowest-cost enabled points prize if within budget, else block
        const fallback = state.config.prizes
          .filter(
            (p) =>
              p.enabled &&
              p.category === 'points' &&
              p.estimatedCostEgp <= dailyRemaining &&
              p.estimatedCostEgp <= monthlyRemaining
          )
          .sort((a, b) => a.estimatedCostEgp - b.estimatedCostEgp)[0];
        if (!fallback) {
          res.status(409).json({
            ok: false,
            budgetExhausted: true,
            nextSpinAt: nextMidnightIso,
            messageAr: 'وصلت الميزانية الترويجية للحد الأقصى اليوم — عد غداً.',
          });
          return;
        }
        eligible = [fallback];
      }

      const chosenTier = selectWeightedPrizeTier(eligible);
      if (!chosenTier) {
        res.status(503).json({
          ok: false,
          messageAr: 'لا توجد جوائز نشطة متاحة حالياً.',
        });
        return;
      }

      const targetSectorIndex = pickSectorIndexForTier(chosenTier.tierId);
      const nowIso = new Date().toISOString();
      const spinId = `SPIN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const spinRecord: RewardSpinRecord = {
        spinId,
        idempotencyKey,
        subjectKey: caller.subjectKey,
        userEmail: caller.session.email,
        userName: caller.session.fullName || caller.session.email,
        dayKey,
        monthKey,
        tierId: chosenTier.tierId,
        category: chosenTier.category,
        targetSectorIndex,
        titleAr: chosenTier.titleAr,
        titleEn: chosenTier.titleEn,
        pointsAwarded: 0,
        cashbackAwardedEgp: 0,
        voucherCode: null,
        estimatedCostEgp: chosenTier.estimatedCostEgp,
        status: 'pending_open',
        createdAt: nowIso,
        claimedAt: null,
      };

      userState.lastSpinDayKey = dayKey;
      userState.lastSpinAt = nowIso;
      state.spins.unshift(spinRecord);
      if (state.spins.length > 2000) {
        state.spins = state.spins.slice(0, 2000);
      }
      deps.saveState();

      res.json({
        ok: true,
        spinId: spinRecord.spinId,
        targetSectorIndex: spinRecord.targetSectorIndex,
        status: 'pending_open',
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });

  // 3) Atomic Open Gift & Reward Settlement (Idempotent — never double credits)
  app.post('/api/rewards/open-gift', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({
        ok: false,
        requiresAuth: true,
        messageAr: 'يرجى تسجيل الدخول لفتح صندوق الجائزة.',
      });
      return;
    }

    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({ ok: false, messageAr: 'جاري تسليم جائزتك...' });
      return;
    }

    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      const body = (req.body || {}) as { spinId?: string };
      const spinId = String(body.spinId || '').trim();
      if (!spinId) {
        res.status(400).json({ ok: false, messageAr: 'معرف اللفة مطلوب.' });
        return;
      }

      const spin = state.spins.find((s) => s.spinId === spinId);
      if (!spin || spin.subjectKey !== caller.subjectKey) {
        res.status(404).json({ ok: false, messageAr: 'لم يتم العثور على هذه الجائزة لحسابك.' });
        return;
      }

      const userState = getOrCreateUserState(state, caller.subjectKey);
      const card = deps.getBasetCardBySubject(caller.subjectKey);
      const linkedCardNumber = card && card.status === 'active' ? card.cardNumber : null;

      // Idempotent replay if gift already opened
      if (spin.status === 'claimed') {
        const existingVoucher = spin.voucherCode
          ? state.vouchers.find((v) => v.code === spin.voucherCode) || null
          : null;
        const cashbackInfo = getActiveCashbackTotal(userState);
        res.json({
          ok: true,
          alreadyClaimed: true,
          spin,
          voucher: existingVoucher,
          pointsBalance: userState.pointsBalance,
          activeCashbackEgp: cashbackInfo.totalEgp,
          linkedCardNumber,
          congratsAr: `مبروك! حصلت على ${spin.titleAr}.`,
          congratsEn: `Congratulations! You won ${spin.titleEn}.`,
          notification: null,
        });
        return;
      }

      if (spin.status === 'reversed') {
        res.status(409).json({ ok: false, messageAr: 'تم إلغاء هذه المكافأة.' });
        return;
      }

      const tierConfig =
        state.config.prizes.find((p) => p.tierId === spin.tierId) ||
        DEFAULT_PRIZE_TIERS.find((p) => p.tierId === spin.tierId)!;

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const expiresIso = new Date(
        nowMs + Math.max(1, tierConfig.validityDays) * 24 * 60 * 60 * 1000
      ).toISOString();

      let issuedVoucher: RewardVoucherRecord | null = null;
      let congratsAr = `مبروك! ربحت ${tierConfig.titleAr}`;
      let congratsEn = `Congratulations! You won ${tierConfig.titleEn}`;
      let notifKind: RewardNotificationItem['kind'] = 'prize_won';
      let notifBodyAr = tierConfig.descriptionAr;
      let notifBodyEn = tierConfig.descriptionEn;

      if (tierConfig.category === 'points') {
        const pts = Math.max(1, tierConfig.pointsValue);
        userState.pointsBalance += pts;
        spin.pointsAwarded = pts;
        notifKind = 'points_added';
        congratsAr = `مبروك! أُضيفت ${pts} نقطة إلى رصيد كارت باسط الخاص بك.`;
        congratsEn = `Congrats! ${pts} BASIT Card points were added to your balance.`;
        notifBodyAr = `تمت إضافة ${pts} نقطة إلى رصيدك${linkedCardNumber ? ` (${linkedCardNumber})` : ''}. إجمالي نقاط العجلة الآن: ${userState.pointsBalance} نقطة.`;
        notifBodyEn = `${pts} points added to your BASIT account. Total reward points: ${userState.pointsBalance}.`;

        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: 'points_awarded',
          titleAr: `إضافة ${pts} نقطة كارت باسط من العجلة اليومية`,
          titleEn: `Added ${pts} BASIT Card Points from Daily Wheel`,
          pointsDelta: pts,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso,
        });
      } else if (tierConfig.category === 'cashback') {
        const amt = Math.max(5, tierConfig.cashbackEgp);
        const credit: RewardCashbackCredit = {
          creditId: `RWC-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          spinId: spin.spinId,
          amountEgp: amt,
          remainingEgp: amt,
          status: 'active',
          minOrderEgp: tierConfig.minOrderEgp || state.config.cashbackMinOrderEgp,
          expiresAt: expiresIso,
          createdAt: nowIso,
        };
        userState.cashbackCredits.unshift(credit);
        spin.cashbackAwardedEgp = amt;
        notifKind = 'cashback_added';
        congratsAr = `مبروك! حصلت على كاش باك ترويجي بقيمة ${amt} ج.م صالح على الطلبات فوق ${credit.minOrderEgp} ج.م.`;
        congratsEn = `Congrats! ${amt} EGP promotional cashback added (orders >= ${credit.minOrderEgp} EGP).`;
        notifBodyAr = `تمت إضافة ${amt} ج.م رصيد كاش باك ترويجي غير قابل للسحب، صالح لمدة ${tierConfig.validityDays} أيام على الطلبات المؤهلة.`;
        notifBodyEn = `${amt} EGP non-withdrawable promo cashback added, valid for ${tierConfig.validityDays} days on eligible orders.`;

        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: 'cashback_awarded',
          titleAr: `كاش باك ترويجي بقيمة ${amt} ج.م (صالح ${tierConfig.validityDays} أيام)`,
          titleEn: `Promotional Cashback ${amt} EGP`,
          pointsDelta: 0,
          cashbackDeltaEgp: amt,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso,
        });
      } else {
        // Coupon, Food Gift, or VIP Card Perk
        const prefix =
          tierConfig.category === 'coupon'
            ? 'BASIT-RW'
            : tierConfig.category === 'gift_item'
              ? 'BASIT-GIFT'
              : 'BASIT-VIP';
        const code = `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        issuedVoucher = {
          voucherId: `RWV-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          code,
          spinId: spin.spinId,
          subjectKey: caller.subjectKey,
          holderEmail: caller.session.email,
          tierId: tierConfig.tierId,
          category: tierConfig.category,
          titleAr: tierConfig.titleAr,
          titleEn: tierConfig.titleEn,
          giftItemLabelAr: tierConfig.giftItemLabelAr,
          giftItemLabelEn: tierConfig.giftItemLabelEn,
          discountPct: tierConfig.discountPct,
          maxDiscountEgp: tierConfig.maxDiscountEgp,
          minOrderEgp: tierConfig.minOrderEgp,
          status: 'active',
          expiresAt: expiresIso,
          createdAt: nowIso,
          usedAt: null,
          usedOrderRef: null,
        };
        state.vouchers.unshift(issuedVoucher);
        spin.voucherCode = code;

        let bonusPts = 0;
        if (tierConfig.category === 'card_perk' && tierConfig.pointsValue > 0) {
          bonusPts = tierConfig.pointsValue;
          userState.pointsBalance += bonusPts;
          spin.pointsAwarded = bonusPts;
        }

        congratsAr =
          tierConfig.category === 'coupon'
            ? `مبروك! ربحت قسيمة خصم ${tierConfig.discountPct}% (بحد أقصى ${tierConfig.maxDiscountEgp} ج.م) — الكود: ${code}`
            : tierConfig.category === 'gift_item'
              ? `مبروك! ربحت هدية غذائية إضافية مجانية مع طلبك القادم — الكود: ${code}`
              : `مبروك! حصلت على ميزة VIP لكارت باسط (+${bonusPts} نقطة وقسيمة خصم ${tierConfig.discountPct}% بكود ${code})`;
        congratsEn = `Congrats! You won ${tierConfig.titleEn} — Code: ${code}`;
        notifBodyAr = `${congratsAr}. صالح لمدة ${tierConfig.validityDays} أيام على الطلبات فوق ${tierConfig.minOrderEgp} ج.م.`;
        notifBodyEn = `${congratsEn}. Valid ${tierConfig.validityDays} days on orders >= ${tierConfig.minOrderEgp} EGP.`;

        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: 'voucher_issued',
          titleAr: `إصدار ${tierConfig.titleAr} (${code})${bonusPts ? ` + ${bonusPts} نقطة` : ''}`,
          titleEn: `Issued ${tierConfig.titleEn} (${code})`,
          pointsDelta: bonusPts,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso,
        });
      }

      spin.status = 'claimed';
      spin.claimedAt = nowIso;

      const createdNotif = addNotification(state, {
        subjectKey: caller.subjectKey,
        kind: notifKind,
        titleAr: `فوز في عجلة الجوائز: ${tierConfig.titleAr}`,
        titleEn: `Daily Wheel Win: ${tierConfig.titleEn}`,
        bodyAr: notifBodyAr,
        bodyEn: notifBodyEn,
      });

      if (state.vouchers.length > 2000) state.vouchers = state.vouchers.slice(0, 2000);
      if (state.ledger.length > 3000) state.ledger = state.ledger.slice(0, 3000);
      deps.saveState();

      const cashbackInfo = getActiveCashbackTotal(userState);

      res.json({
        ok: true,
        alreadyClaimed: false,
        spin,
        voucher: issuedVoucher,
        pointsBalance: userState.pointsBalance,
        activeCashbackEgp: cashbackInfo.totalEgp,
        linkedCardNumber,
        congratsAr,
        congratsEn,
        notification: createdNotif,
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });

  // 4) Mark user notifications as read
  app.post('/api/rewards/notifications/mark-read', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const body = (req.body || {}) as { notifId?: string };
    let changed = false;
    for (const n of state.notifications) {
      if (
        n.subjectKey === caller.subjectKey &&
        (!body.notifId || n.notifId === body.notifId) &&
        !n.read
      ) {
        n.read = true;
        changed = true;
      }
    }
    if (changed) deps.saveState();
    res.json({ ok: true });
  });

  // 5) Validate voucher / promotional cashback on checkout/cart without consuming yet
  app.post('/api/rewards/validate-benefit', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({
        ok: false,
        valid: false,
        messageAr: 'يرجى تسجيل الدخول لاستخدام قسائم ورصيد مكافآت باسط.',
      });
      return;
    }

    const state = deps.getState();
    if (maintainExpiriesAndAlerts(state, caller.subjectKey)) {
      deps.saveState();
    }

    const body = (req.body || {}) as {
      subtotalEgp?: number;
      couponCode?: string;
      applyCashback?: boolean;
    };

    const subtotalEgp = Math.max(0, Number(body.subtotalEgp) || 0);
    const code = String(body.couponCode || '').trim().toUpperCase();
    const applyCashback = Boolean(body.applyCashback);
    const userState = getOrCreateUserState(state, caller.subjectKey);
    const cashbackInfo = getActiveCashbackTotal(userState);

    let couponValid = false;
    let couponDiscountEgp = 0;
    let couponCodeApplied: string | null = null;
    let couponTitleAr: string | undefined;
    let couponErrorAr: string | null = null;
    let giftItemLabelAr: string | null = null;

    if (code) {
      const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
      if (!voucher) {
        couponErrorAr = 'كود القسيمة غير موجود في سجل المكافآت.';
      } else if (voucher.subjectKey !== caller.subjectKey) {
        couponErrorAr = 'هذه القسيمة مخصصة لحساب فائز آخر ولا يمكن نقلها.';
      } else if (voucher.status === 'used') {
        couponErrorAr = 'تم استخدام هذه القسيمة بالفعل — صلاحية الاستخدام مرة واحدة فقط.';
      } else if (voucher.status === 'cancelled' || voucher.status === 'reversed') {
        couponErrorAr = 'تم إلغاء هذه القسيمة من الإدارة أو بسبب استرداد طلب.';
      } else if (voucher.status === 'expired' || Date.parse(voucher.expiresAt) <= Date.now()) {
        voucher.status = 'expired';
        deps.saveState();
        couponErrorAr = 'انتهت صلاحية هذه القسيمة.';
      } else if (subtotalEgp < voucher.minOrderEgp) {
        couponErrorAr = `الحد الأدنى لتطبيق هذه القسيمة هو ${voucher.minOrderEgp} ج.م.`;
      } else {
        couponValid = true;
        couponCodeApplied = voucher.code;
        couponTitleAr = voucher.titleAr;
        if (voucher.discountPct > 0) {
          const pctDiscount = Math.round((subtotalEgp * voucher.discountPct) / 100);
          couponDiscountEgp = Math.min(voucher.maxDiscountEgp || pctDiscount, pctDiscount);
        }
        if (voucher.giftItemLabelAr) {
          giftItemLabelAr = voucher.giftItemLabelAr;
        }
      }
    }

    let cashbackAppliedEgp = 0;
    let cashbackErrorAr: string | null = null;
    if (applyCashback) {
      if (cashbackInfo.totalEgp <= 0) {
        cashbackErrorAr = 'لا يوجد رصيد كاش باك ترويجي نشط في حسابك حالياً.';
      } else if (subtotalEgp < state.config.cashbackMinOrderEgp) {
        cashbackErrorAr = `الحد الأدنى لاستخدام الكاش باك الترويجي هو ${state.config.cashbackMinOrderEgp} ج.م.`;
      } else {
        const afterCoupon = Math.max(0, subtotalEgp - couponDiscountEgp);
        const maxByShare = Math.floor(
          (subtotalEgp * state.config.cashbackMaxOrderSharePct) / 100
        );
        cashbackAppliedEgp = Math.max(
          0,
          Math.min(cashbackInfo.totalEgp, afterCoupon, maxByShare)
        );
      }
    }

    const totalDiscountEgp = Math.min(subtotalEgp, couponDiscountEgp + cashbackAppliedEgp);
    const finalTotalEgp = Math.max(0, subtotalEgp - totalDiscountEgp);

    res.json({
      ok: true,
      valid: (!code || couponValid) && (!applyCashback || cashbackAppliedEgp > 0),
      couponValid,
      couponDiscountEgp,
      couponCodeApplied,
      couponTitleAr,
      couponErrorAr,
      cashbackAppliedEgp,
      cashbackAvailableEgp: cashbackInfo.totalEgp,
      cashbackErrorAr,
      totalDiscountEgp,
      finalTotalEgp,
      giftItemLabelAr,
    });
  });

  // 6) Atomically Consume Validated Voucher / Promo Cashback upon Order Creation/Checkout
  app.post('/api/rewards/consume-benefit', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({ ok: false, messageAr: 'يتطلب تسجيل الدخول.' });
      return;
    }

    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({ ok: false, messageAr: 'الطلب قيد التنفيذ.' });
      return;
    }

    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      maintainExpiriesAndAlerts(state, caller.subjectKey);

      const body = (req.body || {}) as {
        orderRef?: string;
        subtotalEgp?: number;
        couponCode?: string;
        applyCashback?: boolean;
      };
      const orderRef =
        String(body.orderRef || '').trim().slice(0, 80) ||
        `ORD-${Date.now().toString(36).toUpperCase()}`;
      const subtotalEgp = Math.max(0, Number(body.subtotalEgp) || 0);
      const code = String(body.couponCode || '').trim().toUpperCase();
      const applyCashback = Boolean(body.applyCashback);
      const userState = getOrCreateUserState(state, caller.subjectKey);
      const nowIso = new Date().toISOString();

      let couponDiscountEgp = 0;
      let consumedVoucher: RewardVoucherRecord | null = null;

      if (code) {
        const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
        if (
          !voucher ||
          voucher.subjectKey !== caller.subjectKey ||
          voucher.status !== 'active' ||
          Date.parse(voucher.expiresAt) <= Date.now() ||
          subtotalEgp < voucher.minOrderEgp
        ) {
          res.status(400).json({
            ok: false,
            messageAr: 'تعذر تطبيق القسيمة — تحقق من الصلاحية والحد الأدنى للطلب.',
          });
          return;
        }
        if (voucher.discountPct > 0) {
          const pctDiscount = Math.round((subtotalEgp * voucher.discountPct) / 100);
          couponDiscountEgp = Math.min(voucher.maxDiscountEgp || pctDiscount, pctDiscount);
        }
        voucher.status = 'used';
        voucher.usedAt = nowIso;
        voucher.usedOrderRef = orderRef;
        consumedVoucher = voucher;
      }

      let cashbackAppliedEgp = 0;
      if (applyCashback) {
        const cashbackInfo = getActiveCashbackTotal(userState);
        if (
          cashbackInfo.totalEgp > 0 &&
          subtotalEgp >= state.config.cashbackMinOrderEgp
        ) {
          const afterCoupon = Math.max(0, subtotalEgp - couponDiscountEgp);
          const maxByShare = Math.floor(
            (subtotalEgp * state.config.cashbackMaxOrderSharePct) / 100
          );
          let toDeduct = Math.max(
            0,
            Math.min(cashbackInfo.totalEgp, afterCoupon, maxByShare)
          );
          cashbackAppliedEgp = toDeduct;

          for (const credit of userState.cashbackCredits) {
            if (toDeduct <= 0) break;
            if (credit.status !== 'active' || credit.remainingEgp <= 0) continue;
            const take = Math.min(credit.remainingEgp, toDeduct);
            credit.remainingEgp = Math.round((credit.remainingEgp - take) * 100) / 100;
            credit.usedOrderRef = orderRef;
            if (credit.remainingEgp <= 0) {
              credit.status = 'used';
            }
            toDeduct = Math.round((toDeduct - take) * 100) / 100;
          }
        }
      }

      if (consumedVoucher || cashbackAppliedEgp > 0) {
        state.ledger.unshift({
          entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          subjectKey: caller.subjectKey,
          orderRef,
          kind: 'benefit_consumed',
          titleAr: `استخدام مكافآت باسط في الطلب ${orderRef}`,
          titleEn: `Redeemed BASIT rewards on order ${orderRef}`,
          pointsDelta: 0,
          cashbackDeltaEgp: -cashbackAppliedEgp,
          estimatedCostEgp: couponDiscountEgp + cashbackAppliedEgp,
          createdAt: nowIso,
        });
        deps.saveState();
      }

      res.json({
        ok: true,
        orderRef,
        couponDiscountEgp,
        cashbackAppliedEgp,
        totalDiscountEgp: couponDiscountEgp + cashbackAppliedEgp,
        finalTotalEgp: Math.max(0, subtotalEgp - couponDiscountEgp - cashbackAppliedEgp),
        consumedVoucher,
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });

  // 7) Order Cancellation / Refund Guard (No rewards on cancelled/refunded orders)
  app.post('/api/rewards/reverse-order-benefit', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({ ok: false });
      return;
    }

    const state = deps.getState();
    const body = (req.body || {}) as {
      orderRef?: string;
      reason?: string;
    };
    const orderRef = String(body.orderRef || '').trim();
    if (!orderRef) {
      res.status(400).json({ ok: false, messageAr: 'رقم الطلب مطلوب.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let reversedCount = 0;

    // Void any vouchers tied to a cancelled order & prevent reuse
    for (const v of state.vouchers) {
      if (
        v.usedOrderRef === orderRef &&
        (caller.isOwnerAdmin || v.subjectKey === caller.subjectKey) &&
        v.status !== 'reversed'
      ) {
        v.status = 'reversed';
        reversedCount += 1;
        state.ledger.unshift({
          entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
          subjectKey: v.subjectKey,
          orderRef,
          kind: 'reward_reversed',
          titleAr: `إلغاء أثر القسيمة ${v.code} بسبب إلغاء/استرداد الطلب ${orderRef}`,
          titleEn: `Voucher ${v.code} reversed on cancelled order ${orderRef}`,
          pointsDelta: 0,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: 0,
          createdAt: nowIso,
        });
      }
    }

    // Cancel any promotional cashback tied to that cancelled order
    for (const uState of Object.values(state.userStatesBySubject)) {
      if (!caller.isOwnerAdmin && uState.subjectKey !== caller.subjectKey) continue;
      for (const c of uState.cashbackCredits || []) {
        if (c.usedOrderRef === orderRef && c.status !== 'reversed') {
          c.status = 'reversed';
          c.remainingEgp = 0;
          reversedCount += 1;
        }
      }
    }

    if (reversedCount > 0) {
      appendAudit(
        state,
        caller.session.email,
        'حماية الأرباح: إبطال مكافآت طلب ملغى/مسترد',
        'Reversed rewards on cancelled/refunded order',
        `الطلب ${orderRef} — السبب: ${String(body.reason || 'إلغاء/استرداد').slice(0, 120)}`
      );
      deps.saveState();
    }

    res.json({
      ok: true,
      orderRef,
      reversedCount,
      messageAr:
        reversedCount > 0
          ? 'تم إبطال مكافآت الطلب الملغى/المسترد وحماية الهامش بنجاح.'
          : 'لا توجد مكافآت نشطة مرتبطة بهذا الطلب.',
    });
  });

  // ============================================================================
  // OWNER / ADMIN MANAGEMENT ENDPOINTS (STRICT OWNER RBAC)
  // ============================================================================

  app.get('/api/rewards/admin/overview', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin) {
      res.status(403).json({ ok: false, messageAr: 'وصول مقيد بإدارة المالك فقط.' });
      return;
    }

    const state = deps.getState();
    if (maintainExpiriesAndAlerts(state)) {
      deps.saveState();
    }

    const { dayKey, monthKey } = getEgyptDateInfo();
    const budget = computeBudgetUsage(state, dayKey, monthKey);

    let totalPointsIssued = 0;
    let totalCashbackIssuedEgp = 0;
    let reversedCount = 0;
    const distMap = new Map<
      RewardTierId,
      { tierId: RewardTierId; titleAr: string; count: number; totalCostEgp: number }
    >();

    for (const tier of state.config.prizes) {
      distMap.set(tier.tierId, {
        tierId: tier.tierId,
        titleAr: tier.titleAr,
        count: 0,
        totalCostEgp: 0,
      });
    }

    for (const spin of state.spins) {
      if (spin.status === 'reversed') {
        reversedCount += 1;
        continue;
      }
      totalPointsIssued += spin.pointsAwarded || 0;
      totalCashbackIssuedEgp += spin.cashbackAwardedEgp || 0;
      const bucket = distMap.get(spin.tierId);
      if (bucket) {
        bucket.count += 1;
        bucket.totalCostEgp = Math.round((bucket.totalCostEgp + (spin.estimatedCostEgp || 0)) * 100) / 100;
      }
    }

    const payload: AdminRewardsOverviewResponse = {
      ok: true,
      config: state.config,
      metrics: {
        totalSpinsAllTime: state.spins.filter((s) => s.status !== 'reversed').length,
        todaySpinsCount: budget.todaySpins,
        monthSpinsCount: budget.monthSpins,
        dailyCostEgp: budget.dailyCostEgp,
        dailyBudgetEgp: state.config.dailyBudgetEgp,
        monthlyCostEgp: budget.monthlyCostEgp,
        monthlyBudgetEgp: state.config.monthlyBudgetEgp,
        activeVouchersCount: state.vouchers.filter((v) => v.status === 'active').length,
        usedVouchersCount: state.vouchers.filter((v) => v.status === 'used').length,
        expiredVouchersCount: state.vouchers.filter((v) => v.status === 'expired').length,
        reversedCount,
        totalPointsIssued,
        totalCashbackIssuedEgp,
      },
      tierDistribution: Array.from(distMap.values()),
      recentSpins: state.spins.slice(0, 60),
      vouchers: state.vouchers.slice(0, 80),
      auditLogs: state.auditLogs.slice(0, 60),
    };
    res.json(payload);
  });

  app.put('/api/rewards/admin/config', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false, messageAr: 'صلاحية تعديل إعدادات المكافآت للمالك فقط.' });
      return;
    }

    const state = deps.getState();
    const body = (req.body || {}) as Partial<DailyRewardsConfig>;

    const nextPrizes: RewardPrizeTierConfig[] = state.config.prizes.map((existing) => {
      const patch = Array.isArray(body.prizes)
        ? body.prizes.find((p) => p.tierId === existing.tierId)
        : undefined;
      if (!patch) return existing;
      return {
        ...existing,
        enabled: typeof patch.enabled === 'boolean' ? patch.enabled : existing.enabled,
        probabilityPct:
          typeof patch.probabilityPct === 'number' && patch.probabilityPct >= 0
            ? Math.round(patch.probabilityPct * 100) / 100
            : existing.probabilityPct,
        pointsValue:
          typeof patch.pointsValue === 'number' && patch.pointsValue >= 0
            ? Math.round(patch.pointsValue)
            : existing.pointsValue,
        cashbackEgp:
          typeof patch.cashbackEgp === 'number' && patch.cashbackEgp >= 0
            ? Math.round(patch.cashbackEgp)
            : existing.cashbackEgp,
        discountPct:
          typeof patch.discountPct === 'number' && patch.discountPct >= 0
            ? Math.min(60, Math.round(patch.discountPct))
            : existing.discountPct,
        maxDiscountEgp:
          typeof patch.maxDiscountEgp === 'number' && patch.maxDiscountEgp >= 0
            ? Math.round(patch.maxDiscountEgp)
            : existing.maxDiscountEgp,
        minOrderEgp:
          typeof patch.minOrderEgp === 'number' && patch.minOrderEgp >= 0
            ? Math.round(patch.minOrderEgp)
            : existing.minOrderEgp,
        validityDays:
          typeof patch.validityDays === 'number' && patch.validityDays >= 1
            ? Math.round(patch.validityDays)
            : existing.validityDays,
        estimatedCostEgp:
          typeof patch.estimatedCostEgp === 'number' && patch.estimatedCostEgp >= 0
            ? Math.round(patch.estimatedCostEgp * 100) / 100
            : existing.estimatedCostEgp,
      };
    });

    const activeProbabilitySum = nextPrizes
      .filter((p) => p.enabled)
      .reduce((sum, p) => sum + p.probabilityPct, 0);

    if (Math.abs(activeProbabilitySum - 100) > 0.05) {
      res.status(400).json({
        ok: false,
        messageAr: `مجموع احتمالات الجوائز النشطة يجب أن يساوي 100% (المجموع الحالي: ${Math.round(activeProbabilitySum * 100) / 100}%).`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    state.config = {
      enabled:
        typeof body.enabled === 'boolean' ? body.enabled : state.config.enabled,
      dailyBudgetEgp:
        typeof body.dailyBudgetEgp === 'number' && body.dailyBudgetEgp >= 0
          ? Math.round(body.dailyBudgetEgp)
          : state.config.dailyBudgetEgp,
      monthlyBudgetEgp:
        typeof body.monthlyBudgetEgp === 'number' && body.monthlyBudgetEgp >= 0
          ? Math.round(body.monthlyBudgetEgp)
          : state.config.monthlyBudgetEgp,
      maxSinglePrizeCostEgp:
        typeof body.maxSinglePrizeCostEgp === 'number' &&
        body.maxSinglePrizeCostEgp >= 0
          ? Math.round(body.maxSinglePrizeCostEgp)
          : state.config.maxSinglePrizeCostEgp,
      cashbackMinOrderEgp:
        typeof body.cashbackMinOrderEgp === 'number' && body.cashbackMinOrderEgp >= 0
          ? Math.round(body.cashbackMinOrderEgp)
          : state.config.cashbackMinOrderEgp,
      cashbackMaxOrderSharePct:
        typeof body.cashbackMaxOrderSharePct === 'number' &&
        body.cashbackMaxOrderSharePct >= 1
          ? Math.min(50, Math.round(body.cashbackMaxOrderSharePct))
          : state.config.cashbackMaxOrderSharePct,
      autoPauseExpensiveOnBudgetCap:
        typeof body.autoPauseExpensiveOnBudgetCap === 'boolean'
          ? body.autoPauseExpensiveOnBudgetCap
          : state.config.autoPauseExpensiveOnBudgetCap,
      updatedAt: nowIso,
      updatedBy: caller.session.email,
      prizes: nextPrizes,
    };

    appendAudit(
      state,
      caller.session.email,
      'تحديث إعدادات ونسب عجلة الجوائز اليومية',
      'Updated Daily Rewards config & probabilities',
      `حالة العجلة: ${state.config.enabled ? 'مفعلة' : 'متوقفة'} · حد يومي: ${state.config.dailyBudgetEgp} ج.م · حد شهري: ${state.config.monthlyBudgetEgp} ج.م`
    );
    deps.saveState();

    res.json({
      ok: true,
      config: state.config,
      messageAr: 'تم حفظ إعدادات عجلة الجوائز ونسب الاحتمالات وتوثيقها في سجل التدقيق.',
    });
  });

  app.post('/api/rewards/admin/vouchers/:voucherId/status', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false });
      return;
    }

    const state = deps.getState();
    const { voucherId } = req.params;
    const body = (req.body || {}) as { status?: 'cancelled' | 'reversed' };
    const voucher = state.vouchers.find((v) => v.voucherId === voucherId);
    if (!voucher) {
      res.status(404).json({ ok: false, messageAr: 'القسيمة غير موجودة.' });
      return;
    }

    const nextStatus = body.status === 'reversed' ? 'reversed' : 'cancelled';
    voucher.status = nextStatus;

    appendAudit(
      state,
      caller.session.email,
      `تحديث حالة قسيمة مكافأة (${voucher.code}) إلى ${nextStatus}`,
      `Updated voucher ${voucher.code} status to ${nextStatus}`,
      `حساب المستفيد: ${voucher.holderEmail}`
    );
    deps.saveState();

    res.json({ ok: true, voucher });
  });

  app.post('/api/rewards/admin/spins/:spinId/reverse', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false });
      return;
    }

    const state = deps.getState();
    const { spinId } = req.params;
    const body = (req.body || {}) as { reason?: string };
    const spin = state.spins.find((s) => s.spinId === spinId);
    if (!spin) {
      res.status(404).json({ ok: false, messageAr: 'اللفة غير موجودة.' });
      return;
    }
    if (spin.status === 'reversed') {
      res.json({ ok: true, spin, messageAr: 'تم إلغاء هذه الجائزة مسبقاً.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const userState = getOrCreateUserState(state, spin.subjectKey);

    if (spin.pointsAwarded > 0) {
      userState.pointsBalance = Math.max(0, userState.pointsBalance - spin.pointsAwarded);
    }
    for (const credit of userState.cashbackCredits) {
      if (credit.spinId === spin.spinId) {
        credit.status = 'reversed';
        credit.remainingEgp = 0;
      }
    }
    if (spin.voucherCode) {
      const v = state.vouchers.find((item) => item.code === spin.voucherCode);
      if (v) v.status = 'reversed';
    }

    spin.status = 'reversed';
    spin.reversedAt = nowIso;
    spin.reversalReason = String(body.reason || 'طلب ملغى / مراجعة إدارة').slice(0, 160);

    state.ledger.unshift({
      entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      subjectKey: spin.subjectKey,
      spinId: spin.spinId,
      kind: 'reward_reversed',
      titleAr: `عكس/إلغاء جائزة اللفة ${spin.spinId}`,
      titleEn: `Reversed spin reward ${spin.spinId}`,
      pointsDelta: -spin.pointsAwarded,
      cashbackDeltaEgp: -spin.cashbackAwardedEgp,
      estimatedCostEgp: -spin.estimatedCostEgp,
      createdAt: nowIso,
    });

    appendAudit(
      state,
      caller.session.email,
      `إلغاء وعكس مكافأة اللفة (${spin.spinId})`,
      `Reversed spin reward ${spin.spinId}`,
      `المستخدم: ${spin.userEmail} · السبب: ${spin.reversalReason}`
    );
    deps.saveState();

    res.json({ ok: true, spin, messageAr: 'تم عكس المكافأة وتحديث الأرصدة.' });
  });

  app.get('/api/rewards/admin/export', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin) {
      res.status(403).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const { dayKey, monthKey } = getEgyptDateInfo();
    const budget = computeBudgetUsage(state, dayKey, monthKey);
    const format = String(req.query.format || 'csv').toLowerCase();

    if (format === 'json') {
      res.json({
        ok: true,
        exportedAt: new Date().toISOString(),
        summary: budget,
        config: state.config,
        spins: state.spins,
        vouchers: state.vouchers,
        auditLogs: state.auditLogs,
      });
      return;
    }

    const escapeCsv = (val: unknown) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows: string[][] = [
      ['تقرير استخدام عجلة جوائز باسط اليومية'],
      ['تاريخ التصدير', new Date().toISOString()],
      ['تكلفة اليوم (ج.م)', String(budget.dailyCostEgp), 'الحد اليومي', String(state.config.dailyBudgetEgp)],
      ['تكلفة الشهر (ج.م)', String(budget.monthlyCostEgp), 'الحد الشهري', String(state.config.monthlyBudgetEgp)],
      [],
      ['Spin ID', 'تاريخ اليوم', 'المستخدم', 'الجائزة', 'النقاط', 'الكاش باك (ج.م)', 'الكود', 'التكلفة التقديرية (ج.م)', 'الحالة', 'وقت الإنشاء'],
      ...state.spins.map((s) => [
        s.spinId,
        s.dayKey,
        s.userEmail,
        s.titleAr,
        String(s.pointsAwarded),
        String(s.cashbackAwardedEgp),
        s.voucherCode || '-',
        String(s.estimatedCostEgp),
        s.status,
        s.createdAt,
      ]),
    ];

    const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="basit-daily-rewards-report-${dayKey}.csv"`
    );
    res.send(csv);
  });
}
