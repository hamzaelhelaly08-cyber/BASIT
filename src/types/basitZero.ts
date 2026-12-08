export type BzVerificationStatus =
  | 'pending_review'
  | 'in_review'
  | 'needs_info'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type BzRestaurantRole =
  | 'restaurant_owner'
  | 'branch_manager'
  | 'staff'
  | 'viewer';

export type BzOrderStatus =
  | 'new'
  | 'accepted'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled_by_customer'
  | 'cancelled_by_restaurant'
  | 'rejected'
  | 'disputed';

export type BzPaymentMethodExpected = 'cash' | 'electronic';

export type BzCollectionStatus =
  | 'unrecorded'
  | 'pending_verification'
  | 'collected_cash'
  | 'collected_electronic'
  | 'disputed';

export type BzProofVerifiedStatus =
  | 'none'
  | 'restaurant_declared'
  | 'external_verified';

export type BzReportReconciliationStatus =
  | 'open_for_review'
  | 'reconciled_confirmed'
  | 'disputed'
  | 'under_review'
  | 'resolved';

export type BzDisputeStatus =
  | 'open'
  | 'under_review'
  | 'resolved_restaurant'
  | 'resolved_customer'
  | 'closed';

export type BzGrowServiceType =
  | 'discovery'
  | 'spotlight'
  | 'media'
  | 'insights'
  | 'loyalty'
  | 'boost'
  | 'campaigns'
  | 'business';

export interface BzOrderLineItem {
  productId: string;
  nameAr: string;
  unitPriceEGP: number;
  quantity: number;
  selectedOptions?: string[];
  lineTotalEGP: number;
}

export interface BzOrderStatusEvent {
  status: BzOrderStatus;
  actorUid: string;
  actorName: string;
  note: string;
  timestamp: string;
}

export interface BzRestaurant {
  restaurantId: string;
  nameAr: string;
  nameEn?: string;
  ownerUid: string;
  ownerName: string;
  contactPhone: string;
  email: string;
  cuisineCategory: string;
  city: string;
  addressAr: string;
  hoursText: string;
  licenseRef: string;
  coverImageUrl: string;
  verificationStatus: BzVerificationStatus;
  reviewNote: string;
  isAcceptingOrders: boolean;
  deliveryEnabled: boolean;
  /** Strictly 0% for BASIT ZERO core ordering */
  commissionRatePct: 0;
  ratingAvg: number;
  ratingCount: number;
  /** 90-day free core launch trial window */
  trialStartedAt: string;
  trialEndsAt: string;
  autoChargeAfterTrial: false;
  createdAt: string;
  updatedAt: string;
}

export interface BzBranch {
  branchId: string;
  restaurantId: string;
  ownerUid: string;
  nameAr: string;
  city: string;
  addressAr: string;
  phone: string;
  hoursText: string;
  isOpen: boolean;
  deliveryFeeEGP: number;
  minOrderEGP: number;
  etaMinutes: number;
  zones: string[];
  managerEmails: string[];
  createdAt: string;
  updatedAt: string;
}

export interface BzRestaurantStaff {
  memberId: string;
  restaurantId: string;
  branchId: string;
  email: string;
  displayName: string;
  role: BzRestaurantRole;
  permissions: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BzDeliveryZone {
  zoneId: string;
  restaurantId: string;
  branchId: string;
  zoneNameAr: string;
  feeEGP: number;
  minOrderEGP: number;
  etaMinutes: number;
  isActive: boolean;
  updatedAt: string;
}

export interface BzMenuProduct {
  productId: string;
  restaurantId: string;
  branchId: string;
  categoryNameAr: string;
  nameAr: string;
  descriptionAr: string;
  imageUrl: string;
  priceEGP: number;
  stockQty: number;
  isAvailable: boolean;
  options: string[];
  prepMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface BzOrder {
  orderId: string;
  idempotencyKey: string;
  restaurantId: string;
  restaurantNameAr: string;
  branchId: string;
  branchNameAr: string;
  restaurantOwnerUid: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  deliveryZone: string;
  deliveryAddress: string;
  items: BzOrderLineItem[];
  itemsSummary: string;
  subtotalEGP: number;
  deliveryFeeEGP: number;
  totalEGP: number;
  /** Always 0 under Zero-Commission model */
  basetCommissionPct: 0;
  /** Always 0 under Zero-Commission model */
  basetCommissionEGP: 0;
  /** Equals totalEGP (100% direct to restaurant) */
  restaurantNetEGP: number;
  status: BzOrderStatus;
  rejectionOrCancelReason: string;
  prepEtaMinutes: number;
  paymentMethodExpected: BzPaymentMethodExpected;
  collectionStatus: BzCollectionStatus;
  recordedPaymentMethod: 'none' | 'cash' | 'electronic';
  proofVerifiedStatus: BzProofVerifiedStatus;
  externalProofRef: string;
  restaurantNotes: string;
  ratingScore?: number;
  ratingComment?: string;
  statusHistory: BzOrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface BzDailyReportRow {
  orderId: string;
  time: string;
  customerDisplay: string;
  itemsSummary: string;
  subtotalEGP: number;
  deliveryFeeEGP: number;
  totalEGP: number;
  status: BzOrderStatus;
  collectionStatus: BzCollectionStatus;
  recordedPaymentMethod: 'none' | 'cash' | 'electronic';
  proofVerifiedStatus: BzProofVerifiedStatus;
  restaurantNotes: string;
}

export interface BzDailyReportSummary {
  reportId: string;
  restaurantId: string;
  branchId: string;
  reportDate: string;
  totalOrdersCount: number;
  deliveredCount: number;
  cancelledCount: number;
  rejectedCount: number;
  /** Strictly only delivered orders — NEVER includes cancelled/rejected/incomplete */
  deliveredSalesEGP: number;
  deliveryFeesDeliveredEGP: number;
  cancelledOrIncompleteValueEGP: number;
  cashRecordedEGP: number;
  electronicRecordedEGP: number;
  needsReviewCount: number;
  reconciliationStatus: BzReportReconciliationStatus;
  reviewWindowEndsAt: string;
  rows: BzDailyReportRow[];
  updatedAt: string;
}

export interface BzDisputeEvent {
  actorUid: string;
  actorRole: string;
  actionAr: string;
  note: string;
  timestamp: string;
}

export interface BzDispute {
  disputeId: string;
  orderId: string;
  restaurantId: string;
  restaurantNameAr: string;
  openedByUid: string;
  openedByRole: string;
  reason: string;
  details: string;
  evidenceRef: string;
  status: BzDisputeStatus;
  resolutionNote: string;
  history: BzDisputeEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface BzGrowCampaign {
  campaignId: string;
  restaurantId: string;
  restaurantNameAr: string;
  ownerUid: string;
  serviceType: 'discovery' | 'spotlight' | 'boost' | 'campaigns';
  titleAr: string;
  packageLabel: string;
  durationDays: number;
  budgetEGP: number;
  consentAccepted: true;
  consentTimestamp: string;
  invoiceNumber: string;
  approvalStatus: 'pending_review' | 'active' | 'paused' | 'completed' | 'rejected';
  spotlightCriteriaNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface BzGrowServiceOrder {
  serviceOrderId: string;
  restaurantId: string;
  restaurantNameAr: string;
  ownerUid: string;
  category: 'media' | 'insights' | 'loyalty' | 'pro' | 'subscription';
  packageNameAr: string;
  scopeSummary: string;
  durationDays: number;
  priceEGP: number;
  isFreeTrial90Days: boolean;
  consentAccepted: boolean;
  consentTimestamp: string;
  invoiceNumber: string;
  status: 'active' | 'pending_review' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface BzBusinessContract {
  contractId: string;
  restaurantId: string;
  restaurantNameAr: string;
  ownerUid: string;
  entityClientName: string;
  scopeAr: string;
  monthlyMealsTarget: number;
  contractValueEGP: number;
  /** Strictly isolated from restaurant direct consumer orders */
  contractStatus: 'under_review' | 'active' | 'completed';
  linkedToBasitB2B: true;
  consentAccepted: true;
  consentTimestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface BzPlatformRevenueEntry {
  entryId: string;
  sourceType: 'ads' | 'media' | 'pro_service' | 'subscription' | 'business_service' | 'campaign';
  referenceId: string;
  restaurantId: string;
  descriptionAr: string;
  amountEGP: number;
  direction: 'revenue' | 'expense';
  /** Guardrail: NEVER includes restaurant direct order values */
  ledgerScope: 'basit_zero_services_only';
  createdAt: string;
}

export interface BzAuditLog {
  logId: string;
  domain: 'restaurant' | 'order' | 'report' | 'dispute' | 'grow' | 'governance';
  targetId: string;
  restaurantId?: string;
  actorUid: string;
  actorRole: string;
  actionAr: string;
  details: string;
  createdAt: string;
}

export interface BzReview {
  reviewId: string;
  orderId: string;
  restaurantId: string;
  customerUid: string;
  customerName: string;
  rating: number;
  comment: string;
  isComplaint: boolean;
  complaintStatus: 'none' | 'open' | 'resolved';
  createdAt: string;
}

export interface BzNotification {
  notificationId: string;
  recipientUid: string;
  restaurantId: string;
  titleAr: string;
  messageAr: string;
  status: BzVerificationStatus;
  isRead: boolean;
  createdAt: string;
}

export interface BzSnapshotPayload {
  restaurants: BzRestaurant[];
  branches: BzBranch[];
  staff: BzRestaurantStaff[];
  deliveryZones: BzDeliveryZone[];
  products: BzMenuProduct[];
  orders: BzOrder[];
  disputes: BzDispute[];
  campaigns: BzGrowCampaign[];
  serviceOrders: BzGrowServiceOrder[];
  businessContracts: BzBusinessContract[];
  revenueEntries: BzPlatformRevenueEntry[];
  reportStates: Record<string, { status: BzReportReconciliationStatus; reviewWindowEndsAt: string; updatedAt: string }>;
  reviews: BzReview[];
  notifications: BzNotification[];
  auditLogs: BzAuditLog[];
}

export const BZ_ORDER_TERMINAL_STATUSES: BzOrderStatus[] = [
  'delivered',
  'cancelled_by_customer',
  'cancelled_by_restaurant',
  'rejected',
];

export const BZ_EXCLUDED_FROM_SALES_STATUSES: BzOrderStatus[] = [
  'new',
  'accepted',
  'preparing',
  'out_for_delivery',
  'cancelled_by_customer',
  'cancelled_by_restaurant',
  'rejected',
  'disputed',
];

export function calculateZeroCommissionOrderTotals(
  items: BzOrderLineItem[],
  deliveryFeeEGP: number
): {
  subtotalEGP: number;
  deliveryFeeEGP: number;
  totalEGP: number;
  basetCommissionPct: 0;
  basetCommissionEGP: 0;
  restaurantNetEGP: number;
} {
  const safeSubtotal = items.reduce((sum, item) => sum + Math.max(0, Number(item.unitPriceEGP) * Number(item.quantity)), 0);
  const safeDelivery = Math.max(0, Number(deliveryFeeEGP || 0));
  const totalEGP = Math.round((safeSubtotal + safeDelivery) * 100) / 100;
  return {
    subtotalEGP: Math.round(safeSubtotal * 100) / 100,
    deliveryFeeEGP: Math.round(safeDelivery * 100) / 100,
    totalEGP,
    basetCommissionPct: 0,
    basetCommissionEGP: 0,
    restaurantNetEGP: totalEGP,
  };
}

export function buildDailyReportSummary(params: {
  restaurantId: string;
  branchId: string;
  reportDate: string;
  orders: BzOrder[];
  existingState?: { status: BzReportReconciliationStatus; reviewWindowEndsAt: string; updatedAt: string };
}): BzDailyReportSummary {
  const dayOrders = params.orders.filter((o) => {
    const matchRest = o.restaurantId === params.restaurantId;
    const matchBranch = params.branchId === 'all' || o.branchId === params.branchId;
    const orderDay = o.createdAt.slice(0, 10);
    return matchRest && matchBranch && orderDay === params.reportDate;
  });

  let deliveredCount = 0;
  let cancelledCount = 0;
  let rejectedCount = 0;
  let deliveredSalesEGP = 0;
  let deliveryFeesDeliveredEGP = 0;
  let cancelledOrIncompleteValueEGP = 0;
  let cashRecordedEGP = 0;
  let electronicRecordedEGP = 0;
  let needsReviewCount = 0;

  const rows: BzDailyReportRow[] = dayOrders.map((o) => {
    const isDelivered = o.status === 'delivered';
    const isCancelled = o.status === 'cancelled_by_customer' || o.status === 'cancelled_by_restaurant';
    const isRejected = o.status === 'rejected';

    if (isDelivered) {
      deliveredCount += 1;
      deliveredSalesEGP += o.totalEGP;
      deliveryFeesDeliveredEGP += o.deliveryFeeEGP;
      if (o.collectionStatus === 'collected_cash') {
        cashRecordedEGP += o.totalEGP;
      } else if (o.collectionStatus === 'collected_electronic') {
        electronicRecordedEGP += o.totalEGP;
      } else {
        needsReviewCount += 1;
      }
    } else {
      if (isCancelled) cancelledCount += 1;
      if (isRejected) rejectedCount += 1;
      cancelledOrIncompleteValueEGP += o.totalEGP;
      if (o.status === 'disputed' || o.collectionStatus === 'disputed') {
        needsReviewCount += 1;
      }
    }

    return {
      orderId: o.orderId,
      time: o.createdAt.slice(11, 16),
      customerDisplay: o.customerName ? `${o.customerName} (${o.customerUid.slice(0, 8)})` : o.customerUid.slice(0, 10),
      itemsSummary: o.itemsSummary,
      subtotalEGP: o.subtotalEGP,
      deliveryFeeEGP: o.deliveryFeeEGP,
      totalEGP: o.totalEGP,
      status: o.status,
      collectionStatus: o.collectionStatus,
      recordedPaymentMethod: o.recordedPaymentMethod,
      proofVerifiedStatus: o.proofVerifiedStatus,
      restaurantNotes: o.restaurantNotes || '',
    };
  });

  const endOfDayIso = new Date(`${params.reportDate}T23:59:59.000Z`);
  const defaultWindowEnd = new Date(endOfDayIso.getTime() + 12 * 60 * 60 * 1000).toISOString();

  return {
    reportId: `${params.restaurantId}_${params.branchId}_${params.reportDate}`,
    restaurantId: params.restaurantId,
    branchId: params.branchId,
    reportDate: params.reportDate,
    totalOrdersCount: dayOrders.length,
    deliveredCount,
    cancelledCount,
    rejectedCount,
    deliveredSalesEGP: Math.round(deliveredSalesEGP * 100) / 100,
    deliveryFeesDeliveredEGP: Math.round(deliveryFeesDeliveredEGP * 100) / 100,
    cancelledOrIncompleteValueEGP: Math.round(cancelledOrIncompleteValueEGP * 100) / 100,
    cashRecordedEGP: Math.round(cashRecordedEGP * 100) / 100,
    electronicRecordedEGP: Math.round(electronicRecordedEGP * 100) / 100,
    needsReviewCount,
    reconciliationStatus: params.existingState?.status || 'open_for_review',
    reviewWindowEndsAt: params.existingState?.reviewWindowEndsAt || defaultWindowEnd,
    rows,
    updatedAt: params.existingState?.updatedAt || new Date().toISOString(),
  };
}
