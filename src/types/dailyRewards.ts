export type RewardTierId =
  | 'points_5'
  | 'points_10'
  | 'points_20'
  | 'coupon_limited'
  | 'promo_cashback'
  | 'food_gift'
  | 'card_upgrade_vip';

export type RewardCategory =
  | 'points'
  | 'cashback'
  | 'coupon'
  | 'gift_item'
  | 'card_perk';

export interface RewardPrizeTierConfig {
  tierId: RewardTierId;
  category: RewardCategory;
  titleAr: string;
  titleEn: string;
  shortLabelAr: string;
  shortLabelEn: string;
  descriptionAr: string;
  descriptionEn: string;
  probabilityPct: number;
  enabled: boolean;
  pointsValue: number;
  cashbackEgp: number;
  discountPct: number;
  maxDiscountEgp: number;
  minOrderEgp: number;
  validityDays: number;
  estimatedCostEgp: number;
  giftItemLabelAr?: string;
  giftItemLabelEn?: string;
  badgeColorHex: string;
}

export interface WheelVisualSector {
  sectorIndex: number;
  tierId: RewardTierId;
  category: RewardCategory;
  labelAr: string;
  labelEn: string;
  shortLabelAr: string;
  shortLabelEn: string;
  fillGradientStart: string;
  fillGradientEnd: string;
  accentHex: string;
  enabled: boolean;
}

export interface DailyRewardsConfig {
  enabled: boolean;
  dailyBudgetEgp: number;
  monthlyBudgetEgp: number;
  maxSinglePrizeCostEgp: number;
  cashbackMinOrderEgp: number;
  cashbackMaxOrderSharePct: number;
  autoPauseExpensiveOnBudgetCap: boolean;
  updatedAt: string;
  updatedBy: string;
  prizes: RewardPrizeTierConfig[];
}

export interface RewardCashbackCredit {
  creditId: string;
  spinId: string;
  amountEgp: number;
  remainingEgp: number;
  status: 'active' | 'used' | 'expired' | 'reversed';
  minOrderEgp: number;
  expiresAt: string;
  createdAt: string;
  usedOrderRef?: string;
}

export interface RewardVoucherRecord {
  voucherId: string;
  code: string;
  spinId: string;
  subjectKey: string;
  holderEmail: string;
  tierId: RewardTierId;
  category: 'coupon' | 'gift_item' | 'card_perk';
  titleAr: string;
  titleEn: string;
  giftItemLabelAr?: string;
  giftItemLabelEn?: string;
  discountPct: number;
  maxDiscountEgp: number;
  minOrderEgp: number;
  status: 'active' | 'used' | 'expired' | 'cancelled' | 'reversed';
  expiresAt: string;
  createdAt: string;
  usedAt?: string | null;
  usedOrderRef?: string | null;
}

export interface RewardLedgerEntry {
  entryId: string;
  subjectKey: string;
  spinId?: string;
  orderRef?: string;
  kind:
    | 'points_awarded'
    | 'cashback_awarded'
    | 'voucher_issued'
    | 'benefit_consumed'
    | 'reward_reversed';
  titleAr: string;
  titleEn: string;
  pointsDelta: number;
  cashbackDeltaEgp: number;
  estimatedCostEgp: number;
  cardNumber?: string | null;
  createdAt: string;
}

export interface RewardSpinRecord {
  spinId: string;
  idempotencyKey: string;
  subjectKey: string;
  userEmail: string;
  userName: string;
  dayKey: string;
  monthKey: string;
  tierId: RewardTierId;
  category: RewardCategory;
  targetSectorIndex: number;
  titleAr: string;
  titleEn: string;
  pointsAwarded: number;
  cashbackAwardedEgp: number;
  voucherCode?: string | null;
  estimatedCostEgp: number;
  status: 'pending_open' | 'claimed' | 'reversed';
  createdAt: string;
  claimedAt?: string | null;
  reversedAt?: string | null;
  reversalReason?: string | null;
}

export interface RewardNotificationItem {
  notifId: string;
  subjectKey: string;
  kind:
    | 'spin_available'
    | 'prize_won'
    | 'points_added'
    | 'cashback_added'
    | 'voucher_expiring';
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  read: boolean;
  createdAt: string;
}

export interface RewardAuditLogEntry {
  auditId: string;
  actorEmail: string;
  actionAr: string;
  actionEn: string;
  detailsAr: string;
  createdAt: string;
}

export interface DailyRewardsUserState {
  subjectKey: string;
  pointsBalance: number;
  lastSpinDayKey: string | null;
  lastSpinAt: string | null;
  cashbackCredits: RewardCashbackCredit[];
}

export interface DailyRewardsPersistedState {
  config: DailyRewardsConfig;
  userStatesBySubject: Record<string, DailyRewardsUserState>;
  spins: RewardSpinRecord[];
  vouchers: RewardVoucherRecord[];
  ledger: RewardLedgerEntry[];
  notifications: RewardNotificationItem[];
  auditLogs: RewardAuditLogEntry[];
}

export interface PublicDailyRewardsStateResponse {
  ok: boolean;
  authenticated: boolean;
  isOwnerAdmin: boolean;
  wheelEnabled: boolean;
  canSpinToday: boolean;
  alreadySpunToday: boolean;
  budgetPaused: boolean;
  blockedReasonAr: string | null;
  blockedReasonEn: string | null;
  todayKey: string;
  nextSpinAt: string;
  pendingSpin: {
    spinId: string;
    targetSectorIndex: number;
    createdAt: string;
  } | null;
  sectors: WheelVisualSector[];
  prizeCatalog: RewardPrizeTierConfig[];
  userSummary: {
    pointsBalance: number;
    activeCashbackEgp: number;
    cashbackMinOrderEgp: number;
    cashbackMaxOrderSharePct: number;
    cashbackNextExpiry: string | null;
    linkedCardNumber: string | null;
    linkedCardActive: boolean;
    vouchers: RewardVoucherRecord[];
    recentSpins: RewardSpinRecord[];
    ledger: RewardLedgerEntry[];
    notifications: RewardNotificationItem[];
    unreadNotificationsCount: number;
  };
}

export interface SpinWheelResponse {
  ok: boolean;
  spinId: string;
  targetSectorIndex: number;
  status: 'pending_open' | 'claimed';
  alreadySpunToday?: boolean;
  messageAr?: string;
}

export interface OpenGiftResponse {
  ok: boolean;
  alreadyClaimed?: boolean;
  spin: RewardSpinRecord;
  voucher: RewardVoucherRecord | null;
  pointsBalance: number;
  activeCashbackEgp: number;
  linkedCardNumber: string | null;
  congratsAr: string;
  congratsEn: string;
  notification: RewardNotificationItem | null;
}

export interface ValidateBenefitResponse {
  ok: boolean;
  valid: boolean;
  couponValid: boolean;
  couponDiscountEgp: number;
  couponCodeApplied: string | null;
  couponTitleAr?: string;
  couponErrorAr?: string | null;
  cashbackAppliedEgp: number;
  cashbackAvailableEgp: number;
  cashbackErrorAr?: string | null;
  totalDiscountEgp: number;
  finalTotalEgp: number;
  giftItemLabelAr?: string | null;
}

export interface AdminRewardsOverviewResponse {
  ok: boolean;
  config: DailyRewardsConfig;
  metrics: {
    totalSpinsAllTime: number;
    todaySpinsCount: number;
    monthSpinsCount: number;
    dailyCostEgp: number;
    dailyBudgetEgp: number;
    monthlyCostEgp: number;
    monthlyBudgetEgp: number;
    activeVouchersCount: number;
    usedVouchersCount: number;
    expiredVouchersCount: number;
    reversedCount: number;
    totalPointsIssued: number;
    totalCashbackIssuedEgp: number;
  };
  tierDistribution: Array<{
    tierId: RewardTierId;
    titleAr: string;
    count: number;
    totalCostEgp: number;
  }>;
  recentSpins: RewardSpinRecord[];
  vouchers: RewardVoucherRecord[];
  auditLogs: RewardAuditLogEntry[];
}
