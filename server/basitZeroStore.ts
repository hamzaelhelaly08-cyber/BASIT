import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, Request, Response } from 'express';
import {
  buildDailyReportSummary,
  calculateZeroCommissionOrderTotals,
  type BzAuditLog,
  type BzBranch,
  type BzBusinessContract,
  type BzCollectionStatus,
  type BzDailyReportSummary,
  type BzDeliveryZone,
  type BzDispute,
  type BzDisputeStatus,
  type BzGrowCampaign,
  type BzGrowServiceOrder,
  type BzMenuProduct,
  type BzNotification,
  type BzOrder,
  type BzOrderLineItem,
  type BzOrderStatus,
  type BzPaymentMethodExpected,
  type BzPlatformRevenueEntry,
  type BzReportReconciliationStatus,
  type BzRestaurant,
  type BzRestaurantRole,
  type BzRestaurantStaff,
  type BzReview,
  type BzVerificationStatus,
} from '../src/types/basitZero';

export interface BzStoreState {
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
  reportStates: Record<
    string,
    { status: BzReportReconciliationStatus; reviewWindowEndsAt: string; updatedAt: string }
  >;
  reviews: BzReview[];
  notifications: BzNotification[];
  auditLogs: BzAuditLog[];
}

export interface BzActorIdentity {
  uid: string;
  email: string;
  fullName: string;
  isGovernance: boolean;
}

export function createEmptyBzState(): BzStoreState {
  return {
    restaurants: [],
    branches: [],
    staff: [],
    deliveryZones: [],
    products: [],
    orders: [],
    disputes: [],
    campaigns: [],
    serviceOrders: [],
    businessContracts: [],
    revenueEntries: [],
    reportStates: {},
    reviews: [],
    notifications: [],
    auditLogs: [],
  };
}

function genBzId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
}

function sanitizeBzImageRef(raw: unknown): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val.slice(0, 800);
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(val) && val.length <= 180_000) {
    return val;
  }
  return '';
}

export class BasitZeroError extends Error {
  status: number;
  code: string;
  messageAr: string;
  constructor(status: number, code: string, messageAr: string) {
    super(messageAr);
    this.status = status;
    this.code = code;
    this.messageAr = messageAr;
  }
}

export class BasitZeroEngine {
  private statePath: string | null;
  public state: BzStoreState;

  constructor(statePath: string | null = null) {
    this.statePath = statePath;
    this.state = this.loadState();
  }

  private loadState(): BzStoreState {
    const empty = createEmptyBzState();
    if (!this.statePath) return empty;
    try {
      if (fs.existsSync(this.statePath)) {
        const raw = fs.readFileSync(this.statePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<BzStoreState>;
        return {
          restaurants: Array.isArray(parsed.restaurants) ? parsed.restaurants : [],
          branches: Array.isArray(parsed.branches) ? parsed.branches : [],
          staff: Array.isArray(parsed.staff) ? parsed.staff : [],
          deliveryZones: Array.isArray(parsed.deliveryZones) ? parsed.deliveryZones : [],
          products: Array.isArray(parsed.products) ? parsed.products : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          disputes: Array.isArray(parsed.disputes) ? parsed.disputes : [],
          campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
          serviceOrders: Array.isArray(parsed.serviceOrders) ? parsed.serviceOrders : [],
          businessContracts: Array.isArray(parsed.businessContracts) ? parsed.businessContracts : [],
          revenueEntries: Array.isArray(parsed.revenueEntries) ? parsed.revenueEntries : [],
          reportStates:
            parsed.reportStates && typeof parsed.reportStates === 'object' ? parsed.reportStates : {},
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        };
      }
    } catch {
      // start cleanly if unreadable
    }
    return empty;
  }

  public save(): void {
    if (!this.statePath) return;
    try {
      fs.writeFileSync(this.statePath, JSON.stringify(this.state, null, 2), { mode: 0o600 });
    } catch (err) {
      console.warn('Could not persist BASIT ZERO state:', err instanceof Error ? err.message : 'unknown');
    }
  }

  private addAudit(entry: Omit<BzAuditLog, 'logId' | 'createdAt'>): BzAuditLog {
    const record: BzAuditLog = {
      logId: genBzId('BZAUD'),
      ...entry,
      createdAt: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(record);
    if (this.state.auditLogs.length > 2000) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 2000);
    }
    return record;
  }

  public getRestaurantMembership(
    restaurantId: string,
    actor: BzActorIdentity
  ): { allowed: boolean; role: BzRestaurantRole | 'admin' | null; branchScopeId?: string } {
    if (actor.isGovernance) return { allowed: true, role: 'admin' };
    const rest = this.state.restaurants.find((r) => r.restaurantId === restaurantId);
    if (!rest) return { allowed: false, role: null };
    if (rest.ownerUid === actor.uid || (actor.email && rest.email.toLowerCase() === actor.email.toLowerCase())) {
      return { allowed: true, role: 'restaurant_owner' };
    }
    const staffRec = this.state.staff.find(
      (s) =>
        s.restaurantId === restaurantId &&
        s.active &&
        s.email.toLowerCase() === actor.email.toLowerCase()
    );
    if (!staffRec) return { allowed: false, role: null };
    return {
      allowed: true,
      role: staffRec.role,
      branchScopeId: staffRec.branchId || undefined,
    };
  }

  private assertRestaurantAccess(
    restaurantId: string,
    actor: BzActorIdentity,
    requireWrite = false
  ): { rest: BzRestaurant; role: BzRestaurantRole | 'admin'; branchScopeId?: string } {
    const rest = this.state.restaurants.find((r) => r.restaurantId === restaurantId);
    if (!rest) {
      throw new BasitZeroError(404, 'RESTAURANT_NOT_FOUND', 'المطعم غير موجود في BASIT ZERO.');
    }
    const member = this.getRestaurantMembership(restaurantId, actor);
    if (!member.allowed || !member.role) {
      throw new BasitZeroError(403, 'TENANT_ISOLATION_DENIED', 'غير مصرح لك بالوصول إلى بيانات هذا المطعم.');
    }
    if (requireWrite && member.role === 'viewer') {
      throw new BasitZeroError(403, 'READ_ONLY_ROLE', 'صلاحية المشاهدة فقط لا تسمح بإجراء تعديلات.');
    }
    return { rest, role: member.role, branchScopeId: member.branchScopeId };
  }

  public getPublicDiscoverySnapshot(actor: BzActorIdentity | null) {
    const approvedRestaurants = this.state.restaurants.filter(
      (r) => r.verificationStatus === 'approved'
    );
    const approvedIds = new Set(approvedRestaurants.map((r) => r.restaurantId));

    const publicBranches = this.state.branches.filter((b) => approvedIds.has(b.restaurantId));
    const publicZones = this.state.deliveryZones.filter((z) => approvedIds.has(z.restaurantId) && z.isActive);
    const publicProducts = this.state.products.filter((p) => approvedIds.has(p.restaurantId));
    const publicReviews = this.state.reviews.filter((rv) => approvedIds.has(rv.restaurantId) && !rv.isComplaint);
    const activeCampaigns = this.state.campaigns.filter(
      (c) => approvedIds.has(c.restaurantId) && c.approvalStatus === 'active'
    );

    const myRestaurants = actor
      ? actor.isGovernance
        ? this.state.restaurants
        : this.state.restaurants.filter((r) => this.getRestaurantMembership(r.restaurantId, actor).allowed)
      : [];

    const myCustomerOrders = actor
      ? this.state.orders.filter((o) => o.customerUid === actor.uid)
      : [];

    const myDisputes = actor
      ? actor.isGovernance
        ? this.state.disputes
        : this.state.disputes.filter(
            (d) =>
              d.openedByUid === actor.uid ||
              this.getRestaurantMembership(d.restaurantId, actor).allowed
          )
      : [];

    const myNotifications = actor
      ? this.state.notifications.filter((n) => n.recipientUid === actor.uid)
      : [];

    return {
      approvedRestaurants,
      branches: publicBranches,
      deliveryZones: publicZones,
      products: publicProducts,
      reviews: publicReviews,
      activeCampaigns,
      myRestaurants,
      myCustomerOrders,
      myDisputes,
      myNotifications,
    };
  }

  public registerRestaurant(
    actor: BzActorIdentity,
    input: {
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
    }
  ): { restaurant: BzRestaurant; branch: BzBranch; zones: BzDeliveryZone[]; products: BzMenuProduct[] } {
    const nameAr = String(input.nameAr || '').trim();
    const ownerName = String(input.ownerName || actor.fullName || '').trim();
    const contactPhone = String(input.contactPhone || '').trim();
    const email = String(input.email || actor.email || '').trim().toLowerCase();
    const city = String(input.city || 'القاهرة').trim().slice(0, 80);
    const addressAr = String(input.addressAr || '').trim();
    const licenseRef = String(input.licenseRef || '').trim();

    if (nameAr.length < 2 || ownerName.length < 2 || contactPhone.length < 6 || addressAr.length < 3 || licenseRef.length < 2) {
      throw new BasitZeroError(400, 'INVALID_RESTAURANT_INPUT', 'يرجى استكمال جميع البيانات الأساسية للمطعم ومرجع الترخيص.');
    }

    const normName = nameAr.toLowerCase();
    const normLicense = licenseRef.toLowerCase();
    const duplicate = this.state.restaurants.find(
      (r) =>
        r.verificationStatus !== 'rejected' &&
        (r.licenseRef.trim().toLowerCase() === normLicense ||
          (r.nameAr.trim().toLowerCase() === normName &&
            (r.ownerUid === actor.uid || r.city.trim().toLowerCase() === city.toLowerCase())))
    );
    if (duplicate) {
      throw new BasitZeroError(
        409,
        'DUPLICATE_RESTAURANT',
        `يوجد مطعم مسجل بالفعل بنفس الاسم أو رقم الترخيص (${duplicate.nameAr}). يمكنك متابعة حالة طلبك بدلاً من إنشاء حساب مكرر.`
      );
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const trialEndsAt = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString();

    const restaurant: BzRestaurant = {
      restaurantId: genBzId('BZR'),
      nameAr: nameAr.slice(0, 140),
      nameEn: input.nameEn?.trim().slice(0, 140),
      ownerUid: actor.uid,
      ownerName: ownerName.slice(0, 120),
      contactPhone: contactPhone.slice(0, 32),
      email,
      cuisineCategory: String(input.cuisineCategory || 'مشويات ووجبات مصرية').trim().slice(0, 80),
      city: String(input.city || 'القاهرة').trim().slice(0, 80),
      addressAr: addressAr.slice(0, 240),
      hoursText: String(input.hoursText || '10:00 ص - 12:00 ص').trim().slice(0, 120),
      licenseRef: licenseRef.slice(0, 120),
      coverImageUrl: sanitizeBzImageRef(input.coverImageUrl),
      verificationStatus: 'pending_review',
      reviewNote: 'تم استلام طلب الانضمام بنجاح وهو قيد المراجعة الإدارية قبل النشر للعملاء.',
      isAcceptingOrders: true,
      deliveryEnabled: true,
      commissionRatePct: 0,
      ratingAvg: 0,
      ratingCount: 0,
      trialStartedAt: nowIso,
      trialEndsAt,
      autoChargeAfterTrial: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const firstZones =
      Array.isArray(input.initialZones) && input.initialZones.length > 0
        ? input.initialZones
        : [{ zoneNameAr: restaurant.city, feeEGP: 25, minOrderEGP: 100, etaMinutes: 35 }];

    const branch: BzBranch = {
      branchId: genBzId('BZB'),
      restaurantId: restaurant.restaurantId,
      ownerUid: actor.uid,
      nameAr: String(input.branchNameAr || `الفرع الرئيسي — ${restaurant.city}`).trim().slice(0, 140),
      city: String(input.branchCity || restaurant.city).trim().slice(0, 80),
      addressAr: String(input.branchAddress || restaurant.addressAr).trim().slice(0, 240),
      phone: String(input.branchPhone || restaurant.contactPhone).trim().slice(0, 32),
      hoursText: restaurant.hoursText,
      isOpen: true,
      deliveryFeeEGP: Math.max(0, Number(firstZones[0]?.feeEGP || 25)),
      minOrderEGP: Math.max(0, Number(firstZones[0]?.minOrderEGP || 100)),
      etaMinutes: Math.max(10, Number(firstZones[0]?.etaMinutes || 35)),
      zones: firstZones.map((z) => String(z.zoneNameAr || '').trim()).filter(Boolean),
      managerEmails: email ? [email] : [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const ownerStaff: BzRestaurantStaff = {
      memberId: genBzId('BZS'),
      restaurantId: restaurant.restaurantId,
      branchId: branch.branchId,
      email,
      displayName: restaurant.ownerName,
      role: 'restaurant_owner',
      permissions: ['all'],
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const createdZones: BzDeliveryZone[] = firstZones.map((z) => ({
      zoneId: genBzId('BZZ'),
      restaurantId: restaurant.restaurantId,
      branchId: branch.branchId,
      ownerUid: actor.uid,
      zoneNameAr: String(z.zoneNameAr || restaurant.city).trim().slice(0, 120),
      feeEGP: Math.max(0, Number(z.feeEGP || 0)),
      minOrderEGP: Math.max(0, Number(z.minOrderEGP || 0)),
      etaMinutes: Math.max(10, Number(z.etaMinutes || 35)),
      isActive: true,
      updatedAt: nowIso,
    }));

    const createdProducts: BzMenuProduct[] = (
      Array.isArray(input.initialProducts) ? input.initialProducts : []
    )
      .filter((p) => String(p.nameAr || '').trim().length >= 2 && Number(p.priceEGP) >= 1)
      .map((p) => ({
        productId: genBzId('BZP'),
        restaurantId: restaurant.restaurantId,
        branchId: branch.branchId,
        categoryNameAr: String(p.categoryNameAr || 'أطباق رئيسية').trim().slice(0, 80),
        nameAr: String(p.nameAr).trim().slice(0, 140),
        descriptionAr: String(p.descriptionAr || '').trim().slice(0, 400),
        imageUrl: sanitizeBzImageRef(p.imageUrl),
        priceEGP: Math.round(Number(p.priceEGP) * 100) / 100,
        stockQty: 100,
        isAvailable: true,
        options: [],
        prepMinutes: 25,
        createdAt: nowIso,
        updatedAt: nowIso,
      }));

    this.state.restaurants.unshift(restaurant);
    this.state.branches.unshift(branch);
    this.state.staff.unshift(ownerStaff);
    this.state.deliveryZones.unshift(...createdZones);
    this.state.products.unshift(...createdProducts);
    this.state.notifications.unshift({
      notificationId: genBzId('BZN'),
      recipientUid: actor.uid,
      restaurantId: restaurant.restaurantId,
      titleAr: 'تم استلام طلب تسجيل المطعم',
      messageAr: `تم تسجيل «${restaurant.nameAr}» وإحالته للمراجعة الإدارية قبل النشر في BASIT ZERO.`,
      status: 'pending_review',
      isRead: false,
      createdAt: nowIso,
    });

    this.addAudit({
      domain: 'restaurant',
      targetId: restaurant.restaurantId,
      restaurantId: restaurant.restaurantId,
      actorUid: actor.uid,
      actorRole: actor.isGovernance ? 'admin' : 'restaurant_applicant',
      actionAr: 'تسجيل مطعم جديد في BASIT ZERO (قيد المراجعة)',
      details: `${restaurant.nameAr} — ${restaurant.city} — عمولة 0%`,
    });

    this.save();
    return { restaurant, branch, zones: createdZones, products: createdProducts };
  }

  public reviewRestaurant(
    actor: BzActorIdentity,
    restaurantId: string,
    status: BzVerificationStatus,
    reviewNote: string
  ): BzRestaurant {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, 'ADMIN_REQUIRED', 'اعتماد أو تعليق المطاعم يتطلب صلاحية إدارة باسط.');
    }
    const idx = this.state.restaurants.findIndex((r) => r.restaurantId === restaurantId);
    if (idx < 0) {
      throw new BasitZeroError(404, 'RESTAURANT_NOT_FOUND', 'المطعم غير موجود.');
    }
    const nowIso = new Date().toISOString();
    const updated: BzRestaurant = {
      ...this.state.restaurants[idx],
      verificationStatus: status,
      reviewNote: String(reviewNote || '').trim().slice(0, 400) || this.state.restaurants[idx].reviewNote,
      commissionRatePct: 0,
      updatedAt: nowIso,
    };
    this.state.restaurants[idx] = updated;

    const statusMsgMap: Record<BzVerificationStatus, string> = {
      pending_review: 'طلبك قيد المراجعة الأولية.',
      in_review: 'يجري الآن فحص بيانات مطعمك من إدارة باسط.',
      needs_info: 'مطلوب استكمال بعض البيانات أو المستندات.',
      approved: 'مبارك! تم اعتماد مطعمك ويمكنك الآن إدارة لوحة التحكم واستقبال الطلبات بعمولة 0%.',
      rejected: 'نأسف، لم تتم الموافقة على الطلب الحالي.',
      suspended: 'تم إيقاف حساب المطعم مؤقتاً.',
    };
    this.state.notifications.unshift({
      notificationId: genBzId('BZN'),
      recipientUid: updated.ownerUid,
      restaurantId: updated.restaurantId,
      titleAr: `تحديث حالة مطعم «${updated.nameAr}»`,
      messageAr: `${statusMsgMap[status]}${updated.reviewNote ? ` (${updated.reviewNote})` : ''}`,
      status,
      isRead: false,
      createdAt: nowIso,
    });

    this.addAudit({
      domain: 'governance',
      targetId: restaurantId,
      restaurantId,
      actorUid: actor.uid,
      actorRole: 'central_admin',
      actionAr: `تحديث حالة اعتماد المطعم إلى ${status}`,
      details: `${updated.nameAr} — ${updated.reviewNote}`,
    });

    this.save();
    return updated;
  }

  public addBranch(
    actor: BzActorIdentity,
    restaurantId: string,
    input: {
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
  ): { branch: BzBranch; createdZones: BzDeliveryZone[] } {
    const { rest } = this.assertRestaurantAccess(restaurantId, actor, true);
    const nowIso = new Date().toISOString();
    const zonesList = (Array.isArray(input.zones) ? input.zones : [input.city])
      .map((z) => String(z).trim())
      .filter(Boolean);

    const branch: BzBranch = {
      branchId: genBzId('BZB'),
      restaurantId,
      ownerUid: rest.ownerUid,
      nameAr: String(input.nameAr || '').trim().slice(0, 140),
      city: String(input.city || rest.city).trim().slice(0, 80),
      addressAr: String(input.addressAr || '').trim().slice(0, 240),
      phone: String(input.phone || rest.contactPhone).trim().slice(0, 32),
      hoursText: String(input.hoursText || rest.hoursText).trim().slice(0, 120),
      isOpen: true,
      deliveryFeeEGP: Math.max(0, Number(input.deliveryFeeEGP || 0)),
      minOrderEGP: Math.max(0, Number(input.minOrderEGP || 0)),
      etaMinutes: Math.max(10, Number(input.etaMinutes || 35)),
      zones: zonesList,
      managerEmails: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const createdZones: BzDeliveryZone[] = zonesList.map((zName) => ({
      zoneId: genBzId('BZZ'),
      restaurantId,
      branchId: branch.branchId,
      ownerUid: rest.ownerUid,
      zoneNameAr: zName.slice(0, 120),
      feeEGP: branch.deliveryFeeEGP,
      minOrderEGP: branch.minOrderEGP,
      etaMinutes: branch.etaMinutes,
      isActive: true,
      updatedAt: nowIso,
    }));

    this.state.branches.unshift(branch);
    this.state.deliveryZones.unshift(...createdZones);
    this.addAudit({
      domain: 'restaurant',
      targetId: branch.branchId,
      restaurantId,
      actorUid: actor.uid,
      actorRole: 'restaurant',
      actionAr: 'إضافة فرع ونطاق توصيل جديد',
      details: `${branch.nameAr} (${zonesList.join('، ')})`,
    });
    this.save();
    return { branch, createdZones };
  }

  public toggleBranchOpen(actor: BzActorIdentity, branchId: string, isOpen: boolean): BzBranch {
    const idx = this.state.branches.findIndex((b) => b.branchId === branchId);
    if (idx < 0) throw new BasitZeroError(404, 'BRANCH_NOT_FOUND', 'الفرع غير موجود.');
    this.assertRestaurantAccess(this.state.branches[idx].restaurantId, actor, true);
    this.state.branches[idx] = {
      ...this.state.branches[idx],
      isOpen: Boolean(isOpen),
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.state.branches[idx];
  }

  public addStaffMember(
    actor: BzActorIdentity,
    restaurantId: string,
    input: { email: string; displayName: string; role: BzRestaurantRole; branchId?: string }
  ): BzRestaurantStaff {
    const { role: callerRole } = this.assertRestaurantAccess(restaurantId, actor, true);
    if (callerRole !== 'restaurant_owner' && callerRole !== 'admin') {
      throw new BasitZeroError(403, 'OWNER_ONLY', 'إدارة صلاحيات الموظفين متاحة لمالك المطعم أو الإدارة فقط.');
    }
    const nowIso = new Date().toISOString();
    const rec: BzRestaurantStaff = {
      memberId: genBzId('BZS'),
      restaurantId,
      branchId: String(input.branchId || '').trim(),
      email: String(input.email || '').trim().toLowerCase(),
      displayName: String(input.displayName || '').trim().slice(0, 120),
      role: input.role,
      permissions:
        input.role === 'restaurant_owner'
          ? ['all']
          : input.role === 'branch_manager'
            ? ['orders', 'menu', 'reports']
            : input.role === 'staff'
              ? ['orders', 'menu']
              : ['reports_view'],
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.state.staff.unshift(rec);
    this.save();
    return rec;
  }

  public upsertMenuProduct(
    actor: BzActorIdentity,
    restaurantId: string,
    input: {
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
  ): BzMenuProduct {
    this.assertRestaurantAccess(restaurantId, actor, true);
    const nowIso = new Date().toISOString();

    if (input.productId) {
      const idx = this.state.products.findIndex(
        (p) => p.productId === input.productId && p.restaurantId === restaurantId
      );
      if (idx < 0) throw new BasitZeroError(404, 'PRODUCT_NOT_FOUND', 'الصنف غير موجود.');
      this.state.products[idx] = {
        ...this.state.products[idx],
        branchId: input.branchId || this.state.products[idx].branchId,
        categoryNameAr: String(input.categoryNameAr || this.state.products[idx].categoryNameAr).trim().slice(0, 80),
        nameAr: String(input.nameAr || this.state.products[idx].nameAr).trim().slice(0, 140),
        descriptionAr:
          input.descriptionAr !== undefined
            ? String(input.descriptionAr).trim().slice(0, 400)
            : this.state.products[idx].descriptionAr,
        imageUrl:
          input.imageUrl !== undefined
            ? sanitizeBzImageRef(input.imageUrl)
            : this.state.products[idx].imageUrl,
        priceEGP: Math.max(1, Number(input.priceEGP || this.state.products[idx].priceEGP)),
        stockQty:
          input.stockQty !== undefined
            ? Math.max(0, Number(input.stockQty))
            : this.state.products[idx].stockQty,
        isAvailable:
          input.isAvailable !== undefined
            ? Boolean(input.isAvailable)
            : this.state.products[idx].isAvailable,
        options: Array.isArray(input.options) ? input.options : this.state.products[idx].options,
        prepMinutes:
          input.prepMinutes !== undefined
            ? Math.max(5, Number(input.prepMinutes))
            : this.state.products[idx].prepMinutes,
        updatedAt: nowIso,
      };
      this.save();
      return this.state.products[idx];
    }

    const product: BzMenuProduct = {
      productId: genBzId('BZP'),
      restaurantId,
      branchId: String(input.branchId || 'all').trim(),
      categoryNameAr: String(input.categoryNameAr || 'أطباق رئيسية').trim().slice(0, 80),
      nameAr: String(input.nameAr || '').trim().slice(0, 140),
      descriptionAr: String(input.descriptionAr || '').trim().slice(0, 400),
      imageUrl: sanitizeBzImageRef(input.imageUrl),
      priceEGP: Math.max(1, Number(input.priceEGP || 0)),
      stockQty: Math.max(0, Number(input.stockQty ?? 100)),
      isAvailable: input.isAvailable !== false,
      options: Array.isArray(input.options) ? input.options : [],
      prepMinutes: Math.max(5, Number(input.prepMinutes ?? 25)),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (product.nameAr.length < 2) {
      throw new BasitZeroError(400, 'INVALID_PRODUCT', 'يرجى إدخال اسم الصنف وسعر صحيح.');
    }

    this.state.products.unshift(product);
    this.save();
    return product;
  }

  public placeOrder(
    actor: BzActorIdentity,
    input: {
      idempotencyKey: string;
      restaurantId: string;
      branchId: string;
      deliveryZone: string;
      deliveryAddress: string;
      customerName: string;
      customerPhone: string;
      paymentMethodExpected: BzPaymentMethodExpected;
      items: Array<{ productId: string; quantity: number; selectedOptions?: string[] }>;
    }
  ): { order: BzOrder; idempotentReplay: boolean } {
    const idempotencyKey = String(input.idempotencyKey || '').trim();
    if (idempotencyKey.length < 6) {
      throw new BasitZeroError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'مفتاح منع التكرار مطلوب لإنشاء الطلب.');
    }

    const existingDup = this.state.orders.find(
      (o) => o.idempotencyKey === idempotencyKey && o.customerUid === actor.uid
    );
    if (existingDup) {
      return { order: existingDup, idempotentReplay: true };
    }

    const rest = this.state.restaurants.find((r) => r.restaurantId === input.restaurantId);
    if (!rest) {
      throw new BasitZeroError(404, 'RESTAURANT_NOT_FOUND', 'المطعم غير موجود.');
    }
    if (rest.verificationStatus !== 'approved') {
      throw new BasitZeroError(403, 'RESTAURANT_NOT_APPROVED', 'لا يمكن الطلب من مطعم قبل اعتماده رسمياً.');
    }
    if (!rest.isAcceptingOrders) {
      throw new BasitZeroError(409, 'RESTAURANT_PAUSED', 'المطعم لا يستقبل طلبات حالياً.');
    }

    const branch = this.state.branches.find(
      (b) => b.branchId === input.branchId && b.restaurantId === rest.restaurantId
    );
    if (!branch) {
      throw new BasitZeroError(404, 'BRANCH_NOT_FOUND', 'الفرع المختار غير موجود.');
    }
    if (!branch.isOpen) {
      throw new BasitZeroError(409, 'BRANCH_CLOSED', 'الفرع مغلق حالياً ولا يقبل طلبات جديدة.');
    }

    const requestedZone = String(input.deliveryZone || '').trim();
    const matchedZone = this.state.deliveryZones.find(
      (z) =>
        z.restaurantId === rest.restaurantId &&
        z.branchId === branch.branchId &&
        z.isActive &&
        z.zoneNameAr.trim() === requestedZone
    );
    const branchCoversZone = branch.zones.some((zn) => zn.trim() === requestedZone);
    if (!matchedZone && !branchCoversZone) {
      throw new BasitZeroError(409, 'OUT_OF_DELIVERY_ZONE', `نطاق التوصيل (${requestedZone || 'غير محدد'}) خارج تغطية هذا الفرع.`);
    }

    const deliveryFeeEGP = matchedZone ? matchedZone.feeEGP : branch.deliveryFeeEGP;
    const minOrderEGP = matchedZone ? matchedZone.minOrderEGP : branch.minOrderEGP;

    const lineItems: BzOrderLineItem[] = [];
    for (const reqItem of Array.isArray(input.items) ? input.items : []) {
      const prod = this.state.products.find(
        (p) => p.productId === reqItem.productId && p.restaurantId === rest.restaurantId
      );
      if (!prod || !prod.isAvailable || prod.stockQty <= 0) {
        throw new BasitZeroError(409, 'PRODUCT_UNAVAILABLE', 'أحد الأصناف المختارة غير متاح حالياً.');
      }
      const qty = Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity || 1))));
      lineItems.push({
        productId: prod.productId,
        nameAr: prod.nameAr,
        unitPriceEGP: prod.priceEGP,
        quantity: qty,
        selectedOptions: Array.isArray(reqItem.selectedOptions) ? reqItem.selectedOptions : [],
        lineTotalEGP: Math.round(prod.priceEGP * qty * 100) / 100,
      });
    }

    if (lineItems.length === 0) {
      throw new BasitZeroError(400, 'EMPTY_CART', 'السلة فارغة — يرجى اختيار صنف واحد على الأقل.');
    }

    const totals = calculateZeroCommissionOrderTotals(lineItems, deliveryFeeEGP);
    if (totals.subtotalEGP < minOrderEGP) {
      throw new BasitZeroError(
        409,
        'MIN_ORDER_NOT_MET',
        `الحد الأدنى للطلب في نطاق ${requestedZone} هو ${minOrderEGP} ج.م.`
      );
    }

    const customerName = String(input.customerName || actor.fullName || '').trim();
    const customerPhone = String(input.customerPhone || '').trim();
    const deliveryAddress = String(input.deliveryAddress || '').trim();
    if (customerName.length < 2 || customerPhone.length < 6 || deliveryAddress.length < 3) {
      throw new BasitZeroError(400, 'CUSTOMER_INFO_REQUIRED', 'يرجى إدخال اسم العميل ورقم الهاتف وعنوان التوصيل.');
    }

    const nowIso = new Date().toISOString();
    const order: BzOrder = {
      orderId: genBzId('BZO'),
      idempotencyKey,
      restaurantId: rest.restaurantId,
      restaurantNameAr: rest.nameAr,
      branchId: branch.branchId,
      branchNameAr: branch.nameAr,
      restaurantOwnerUid: rest.ownerUid,
      customerUid: actor.uid,
      customerName: customerName.slice(0, 120),
      customerPhone: customerPhone.slice(0, 32),
      deliveryZone: requestedZone,
      deliveryAddress: deliveryAddress.slice(0, 240),
      items: lineItems,
      itemsSummary: lineItems.map((i) => `${i.nameAr} ×${i.quantity}`).join('، ').slice(0, 600),
      ...totals,
      status: 'new',
      rejectionOrCancelReason: '',
      prepEtaMinutes: branch.etaMinutes,
      paymentMethodExpected: input.paymentMethodExpected === 'electronic' ? 'electronic' : 'cash',
      collectionStatus: 'unrecorded',
      recordedPaymentMethod: 'none',
      proofVerifiedStatus: 'none',
      externalProofRef: '',
      restaurantNotes: '',
      statusHistory: [
        {
          status: 'new',
          actorUid: actor.uid,
          actorName: customerName,
          note: 'تم إرسال الطلب مباشرة إلى المطعم (عمولة باسط 0%)',
          timestamp: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.state.orders.unshift(order);
    this.addAudit({
      domain: 'order',
      targetId: order.orderId,
      restaurantId: rest.restaurantId,
      actorUid: actor.uid,
      actorRole: 'customer',
      actionAr: 'إنشاء طلب مطعم مباشر (عمولة باسط 0%)',
      details: `${rest.nameAr} — إجمالي ${order.totalEGP} ج.م — عمولة باسط: 0 ج.م`,
    });
    this.save();
    return { order, idempotentReplay: false };
  }

  public updateOrderStatus(
    actor: BzActorIdentity,
    orderId: string,
    input: {
      status: BzOrderStatus;
      reason?: string;
      prepEtaMinutes?: number;
      collectionStatus?: BzCollectionStatus;
      recordedPaymentMethod?: 'none' | 'cash' | 'electronic';
      externalProofRef?: string;
      restaurantNotes?: string;
    }
  ): BzOrder {
    const idx = this.state.orders.findIndex((o) => o.orderId === orderId);
    if (idx < 0) throw new BasitZeroError(404, 'ORDER_NOT_FOUND', 'الطلب غير موجود.');
    const existing = this.state.orders[idx];

    const isCustomerCancelling =
      actor.uid === existing.customerUid &&
      input.status === 'cancelled_by_customer' &&
      existing.status === 'new';

    if (!isCustomerCancelling) {
      this.assertRestaurantAccess(existing.restaurantId, actor, true);
    }

    if (
      (existing.status === 'cancelled_by_customer' ||
        existing.status === 'cancelled_by_restaurant' ||
        existing.status === 'rejected') &&
      !actor.isGovernance
    ) {
      throw new BasitZeroError(409, 'TERMINAL_ORDER_STATUS', 'لا يمكن تعديل طلب ملغى أو مرفوض بعد إغلاقه.');
    }

    if (
      (input.status === 'rejected' || input.status === 'cancelled_by_restaurant') &&
      !String(input.reason || '').trim()
    ) {
      throw new BasitZeroError(400, 'REASON_REQUIRED', 'يرجى توضيح سبب رفض أو إلغاء الطلب.');
    }

    const nowIso = new Date().toISOString();
    let nextCollection = input.collectionStatus || existing.collectionStatus;
    let nextRecordedMethod = input.recordedPaymentMethod || existing.recordedPaymentMethod;
    let nextProofStatus = existing.proofVerifiedStatus;
    const extRef =
      input.externalProofRef !== undefined
        ? String(input.externalProofRef).trim().slice(0, 120)
        : existing.externalProofRef;

    if (nextRecordedMethod === 'cash') {
      nextCollection = 'collected_cash';
      nextProofStatus = 'restaurant_declared';
    } else if (nextRecordedMethod === 'electronic') {
      nextCollection = 'collected_electronic';
      nextProofStatus = extRef.length >= 4 ? 'external_verified' : 'restaurant_declared';
    }

    const updated: BzOrder = {
      ...existing,
      status: input.status,
      rejectionOrCancelReason: input.reason ? String(input.reason).trim().slice(0, 240) : existing.rejectionOrCancelReason,
      prepEtaMinutes:
        input.prepEtaMinutes !== undefined ? Math.max(5, Number(input.prepEtaMinutes)) : existing.prepEtaMinutes,
      collectionStatus: nextCollection,
      recordedPaymentMethod: nextRecordedMethod,
      externalProofRef: extRef,
      proofVerifiedStatus: nextProofStatus,
      restaurantNotes:
        input.restaurantNotes !== undefined
          ? String(input.restaurantNotes).trim().slice(0, 300)
          : existing.restaurantNotes,
      basetCommissionPct: 0,
      basetCommissionEGP: 0,
      restaurantNetEGP: existing.totalEGP,
      statusHistory: [
        ...existing.statusHistory,
        {
          status: input.status,
          actorUid: actor.uid,
          actorName: actor.fullName || actor.email,
          note: input.reason || `تحديث حالة الطلب إلى ${input.status}`,
          timestamp: nowIso,
        },
      ],
      updatedAt: nowIso,
    };

    this.state.orders[idx] = updated;
    this.addAudit({
      domain: 'order',
      targetId: orderId,
      restaurantId: existing.restaurantId,
      actorUid: actor.uid,
      actorRole: isCustomerCancelling ? 'customer' : actor.isGovernance ? 'admin' : 'restaurant',
      actionAr: `تحديث حالة الطلب إلى ${input.status}`,
      details: `التحصيل المسجل: ${updated.collectionStatus} (${updated.proofVerifiedStatus})`,
    });
    this.save();
    return updated;
  }

  public getRestaurantPortalData(actor: BzActorIdentity, restaurantId: string, reportDate?: string) {
    const { rest, role, branchScopeId } = this.assertRestaurantAccess(restaurantId, actor, false);
    const branches = this.state.branches.filter(
      (b) => b.restaurantId === restaurantId && (!branchScopeId || b.branchId === branchScopeId)
    );
    const products = this.state.products.filter((p) => p.restaurantId === restaurantId);
    const zones = this.state.deliveryZones.filter((z) => z.restaurantId === restaurantId);
    const staff = this.state.staff.filter((s) => s.restaurantId === restaurantId);
    const orders = this.state.orders.filter(
      (o) => o.restaurantId === restaurantId && (!branchScopeId || o.branchId === branchScopeId)
    );
    const disputes = this.state.disputes.filter((d) => d.restaurantId === restaurantId);
    const campaigns = this.state.campaigns.filter((c) => c.restaurantId === restaurantId);
    const serviceOrders = this.state.serviceOrders.filter((s) => s.restaurantId === restaurantId);
    const businessContracts = this.state.businessContracts.filter((c) => c.restaurantId === restaurantId);

    const targetDate = (reportDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const reportKey = `${restaurantId}_all_${targetDate}`;
    const dailyReport: BzDailyReportSummary = buildDailyReportSummary({
      restaurantId,
      branchId: 'all',
      reportDate: targetDate,
      orders,
      existingState: this.state.reportStates[reportKey],
    });

    const weeklyCut = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const monthlyCut = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const weeklyDelivered = orders.filter((o) => o.status === 'delivered' && o.createdAt >= weeklyCut);
    const monthlyDelivered = orders.filter((o) => o.status === 'delivered' && o.createdAt >= monthlyCut);

    return {
      restaurant: rest,
      callerRole: role,
      branches,
      products,
      zones,
      staff,
      orders,
      disputes,
      campaigns,
      serviceOrders,
      businessContracts,
      dailyReport,
      aggregations: {
        weeklyDeliveredCount: weeklyDelivered.length,
        weeklyDeliveredSalesEGP: Math.round(weeklyDelivered.reduce((s, o) => s + o.totalEGP, 0) * 100) / 100,
        monthlyDeliveredCount: monthlyDelivered.length,
        monthlyDeliveredSalesEGP: Math.round(monthlyDelivered.reduce((s, o) => s + o.totalEGP, 0) * 100) / 100,
      },
    };
  }

  public updateReportStatus(
    actor: BzActorIdentity,
    restaurantId: string,
    reportDate: string,
    status: BzReportReconciliationStatus,
    branchId = 'all'
  ) {
    this.assertRestaurantAccess(restaurantId, actor, true);
    const key = `${restaurantId}_${branchId}_${reportDate.slice(0, 10)}`;
    const prev = this.state.reportStates[key];
    const nowIso = new Date().toISOString();
    const endOfDay = new Date(`${reportDate.slice(0, 10)}T23:59:59.000Z`);
    this.state.reportStates[key] = {
      status,
      reviewWindowEndsAt:
        prev?.reviewWindowEndsAt || new Date(endOfDay.getTime() + 12 * 60 * 60 * 1000).toISOString(),
      updatedAt: nowIso,
    };
    this.addAudit({
      domain: 'report',
      targetId: key,
      restaurantId,
      actorUid: actor.uid,
      actorRole: actor.isGovernance ? 'admin' : 'restaurant',
      actionAr: `تحديث حالة مطابقة التقرير اليومي إلى ${status}`,
      details: `التاريخ: ${reportDate.slice(0, 10)}`,
    });
    this.save();
    return this.state.reportStates[key];
  }

  public openDispute(
    actor: BzActorIdentity,
    input: { orderId: string; reason: string; details: string; evidenceRef?: string }
  ): BzDispute {
    const order = this.state.orders.find((o) => o.orderId === input.orderId);
    if (!order) throw new BasitZeroError(404, 'ORDER_NOT_FOUND', 'رقم الطلب غير موجود.');

    const isCustomer = order.customerUid === actor.uid;
    const isRestMember = this.getRestaurantMembership(order.restaurantId, actor).allowed;
    if (!isCustomer && !isRestMember && !actor.isGovernance) {
      throw new BasitZeroError(403, 'DISPUTE_ACCESS_DENIED', 'غير مصرح لك بفتح نزاع على هذا الطلب.');
    }

    const reason = String(input.reason || '').trim();
    const details = String(input.details || '').trim();
    if (reason.length < 3 || details.length < 5) {
      throw new BasitZeroError(400, 'INVALID_DISPUTE', 'يرجى كتابة سبب النزاع وتفاصيل واضحة.');
    }

    const nowIso = new Date().toISOString();
    const actorRoleLabel = actor.isGovernance ? 'admin' : isRestMember ? 'restaurant' : 'customer';
    const dispute: BzDispute = {
      disputeId: genBzId('BZD'),
      orderId: order.orderId,
      restaurantId: order.restaurantId,
      restaurantNameAr: order.restaurantNameAr,
      openedByUid: actor.uid,
      openedByRole: actorRoleLabel,
      reason: reason.slice(0, 200),
      details: details.slice(0, 800),
      evidenceRef: String(input.evidenceRef || '').trim().slice(0, 400),
      status: 'open',
      resolutionNote: '',
      history: [
        {
          actorUid: actor.uid,
          actorRole: actorRoleLabel,
          actionAr: 'فتح نزاع / اعتراض رسمي',
          note: `${reason} — ${details}`,
          timestamp: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const orderIdx = this.state.orders.findIndex((o) => o.orderId === order.orderId);
    if (orderIdx >= 0) {
      this.state.orders[orderIdx] = {
        ...this.state.orders[orderIdx],
        status: 'disputed',
        collectionStatus: 'disputed',
        updatedAt: nowIso,
      };
    }

    this.state.disputes.unshift(dispute);
    this.addAudit({
      domain: 'dispute',
      targetId: dispute.disputeId,
      restaurantId: order.restaurantId,
      actorUid: actor.uid,
      actorRole: actorRoleLabel,
      actionAr: 'فتح نزاع جديد على طلب',
      details: `طلب ${order.orderId} — ${reason}`,
    });
    this.save();
    return dispute;
  }

  public resolveDispute(
    actor: BzActorIdentity,
    disputeId: string,
    status: BzDisputeStatus,
    resolutionNote: string
  ): BzDispute {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, 'ADMIN_REQUIRED', 'الفصل في النزاعات متاح لإدارة باسط فقط.');
    }
    const idx = this.state.disputes.findIndex((d) => d.disputeId === disputeId);
    if (idx < 0) throw new BasitZeroError(404, 'DISPUTE_NOT_FOUND', 'النزاع غير موجود.');
    const nowIso = new Date().toISOString();
    const prev = this.state.disputes[idx];
    const updated: BzDispute = {
      ...prev,
      status,
      resolutionNote: resolutionNote.trim().slice(0, 500),
      history: [
        ...prev.history,
        {
          actorUid: actor.uid,
          actorRole: 'central_admin',
          actionAr: `قرار الإدارة: ${status}`,
          note: resolutionNote.trim(),
          timestamp: nowIso,
        },
      ],
      updatedAt: nowIso,
    };
    this.state.disputes[idx] = updated;
    this.addAudit({
      domain: 'dispute',
      targetId: disputeId,
      restaurantId: prev.restaurantId,
      actorUid: actor.uid,
      actorRole: 'central_admin',
      actionAr: `حسم النزاع إلى ${status}`,
      details: resolutionNote.trim(),
    });
    this.save();
    return updated;
  }

  public submitOrderReview(
    actor: BzActorIdentity,
    input: { orderId: string; rating: number; comment: string; isComplaint?: boolean }
  ): BzReview {
    const orderIdx = this.state.orders.findIndex((o) => o.orderId === input.orderId);
    if (orderIdx < 0) throw new BasitZeroError(404, 'ORDER_NOT_FOUND', 'الطلب غير موجود.');
    const order = this.state.orders[orderIdx];
    if (order.customerUid !== actor.uid) {
      throw new BasitZeroError(403, 'CUSTOMER_ONLY', 'يُسمح بالتقييم فقط لصاحب الطلب.');
    }
    if (order.status !== 'delivered' && !input.isComplaint) {
      throw new BasitZeroError(409, 'NOT_DELIVERED', 'التقييم النجمي متاح بعد اكتمال تسليم الطلب.');
    }

    const rating = Math.max(1, Math.min(5, Math.round(Number(input.rating || 5))));
    const nowIso = new Date().toISOString();
    const review: BzReview = {
      reviewId: genBzId('BZRV'),
      orderId: order.orderId,
      restaurantId: order.restaurantId,
      customerUid: actor.uid,
      customerName: order.customerName,
      rating,
      comment: String(input.comment || '').trim().slice(0, 400),
      isComplaint: Boolean(input.isComplaint),
      complaintStatus: input.isComplaint ? 'open' : 'none',
      createdAt: nowIso,
    };

    this.state.reviews.unshift(review);
    this.state.orders[orderIdx] = {
      ...order,
      ratingScore: rating,
      ratingComment: review.comment,
      updatedAt: nowIso,
    };

    const restIdx = this.state.restaurants.findIndex((r) => r.restaurantId === order.restaurantId);
    if (restIdx >= 0) {
      const restReviews = this.state.reviews.filter(
        (rv) => rv.restaurantId === order.restaurantId && !rv.isComplaint
      );
      if (restReviews.length > 0) {
        const avg = restReviews.reduce((s, r) => s + r.rating, 0) / restReviews.length;
        this.state.restaurants[restIdx] = {
          ...this.state.restaurants[restIdx],
          ratingAvg: Math.round(avg * 10) / 10,
          ratingCount: restReviews.length,
        };
      }
    }

    this.save();
    return review;
  }

  public createGrowCampaignOrServiceOrder(
    actor: BzActorIdentity,
    input: {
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
    }
  ) {
    const { rest } = this.assertRestaurantAccess(input.restaurantId, actor, true);
    if (input.consentAccepted !== true) {
      throw new BasitZeroError(
        400,
        'EXPLICIT_CONSENT_REQUIRED',
        'يلزم تأكيد الموافقة الصريحة على السعر والنطاق والمدة قبل تفعيل أي خدمة مدفوعة في BASIT GROW.'
      );
    }
    const priceEGP = Math.max(0, Number(input.priceEGP || 0));
    const durationDays = Math.max(1, Math.min(365, Math.floor(Number(input.durationDays || 30))));
    const nowIso = new Date().toISOString();
    const invoiceNumber = `INV-BZG-${Date.now().toString(36).toUpperCase()}`;

    if (input.kind === 'business_contract') {
      const contract: BzBusinessContract = {
        contractId: genBzId('BZBC'),
        restaurantId: rest.restaurantId,
        restaurantNameAr: rest.nameAr,
        ownerUid: rest.ownerUid,
        entityClientName: String(input.entityClientName || 'شركة متعاقدة via BASIT B2B').trim().slice(0, 160),
        scopeAr: String(input.packageLabel || input.titleAr).trim().slice(0, 240),
        monthlyMealsTarget: Math.max(50, Number(input.monthlyMealsTarget || 500)),
        contractValueEGP: priceEGP,
        contractStatus: 'under_review',
        linkedToBasitB2B: true,
        consentAccepted: true,
        consentTimestamp: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      this.state.businessContracts.unshift(contract);
      if (priceEGP > 0) {
        this.state.revenueEntries.unshift({
          entryId: genBzId('BZREV'),
          sourceType: 'business_service',
          referenceId: contract.contractId,
          restaurantId: rest.restaurantId,
          descriptionAr: `رسوم خدمة ربط عقود الأعمال BASIT BUSINESS — ${rest.nameAr}`,
          amountEGP: priceEGP,
          direction: 'revenue',
          ledgerScope: 'basit_zero_services_only',
          createdAt: nowIso,
        });
      }
      this.addAudit({
        domain: 'grow',
        targetId: contract.contractId,
        restaurantId: rest.restaurantId,
        actorUid: actor.uid,
        actorRole: 'restaurant',
        actionAr: 'إنشاء طلب ربط عقد B2B عبر BASIT BUSINESS',
        details: `${contract.entityClientName} — قيمة العقد ${priceEGP} ج.م`,
      });
      this.save();
      return { kind: 'business_contract' as const, record: contract, invoiceNumber };
    }

    if (input.kind === 'campaign') {
      const campaign: BzGrowCampaign = {
        campaignId: genBzId('BZCMP'),
        restaurantId: rest.restaurantId,
        restaurantNameAr: rest.nameAr,
        ownerUid: rest.ownerUid,
        serviceType: input.serviceType || 'boost',
        titleAr: String(input.titleAr || '').trim().slice(0, 160),
        packageLabel: String(input.packageLabel || '').trim().slice(0, 120),
        durationDays,
        budgetEGP: priceEGP,
        consentAccepted: true,
        consentTimestamp: nowIso,
        invoiceNumber,
        approvalStatus: actor.isGovernance ? 'active' : 'pending_review',
        spotlightCriteriaNote:
          input.serviceType === 'spotlight'
            ? 'معايير الشفافية: جودة المحتوى + الالتزام التشغيلي + التقييمات الحقيقية الموثقة'
            : '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      this.state.campaigns.unshift(campaign);
      if (priceEGP > 0) {
        this.state.revenueEntries.unshift({
          entryId: genBzId('BZREV'),
          sourceType: campaign.serviceType === 'campaigns' ? 'campaign' : 'ads',
          referenceId: campaign.campaignId,
          restaurantId: rest.restaurantId,
          descriptionAr: `حملة ظهور وإعلانات (${campaign.serviceType.toUpperCase()}) — ${rest.nameAr} (${invoiceNumber})`,
          amountEGP: priceEGP,
          direction: 'revenue',
          ledgerScope: 'basit_zero_services_only',
          createdAt: nowIso,
        });
      }
      this.addAudit({
        domain: 'grow',
        targetId: campaign.campaignId,
        restaurantId: rest.restaurantId,
        actorUid: actor.uid,
        actorRole: 'restaurant',
        actionAr: `طلب خدمة BASIT GROW (${campaign.serviceType}) بموافقة صريحة`,
        details: `الفاتورة ${invoiceNumber} — ${priceEGP} ج.م لمدة ${durationDays} يوم`,
      });
      this.save();
      return { kind: 'campaign' as const, record: campaign, invoiceNumber };
    }

    const svcOrder: BzGrowServiceOrder = {
      serviceOrderId: genBzId('BZSV'),
      restaurantId: rest.restaurantId,
      restaurantNameAr: rest.nameAr,
      ownerUid: rest.ownerUid,
      category: input.serviceCategory || 'media',
      packageNameAr: String(input.titleAr || '').trim().slice(0, 160),
      scopeSummary: String(input.packageLabel || '').trim().slice(0, 240),
      durationDays,
      priceEGP,
      isFreeTrial90Days: priceEGP === 0,
      consentAccepted: true,
      consentTimestamp: nowIso,
      invoiceNumber,
      status: 'pending_review',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.state.serviceOrders.unshift(svcOrder);
    if (priceEGP > 0) {
      this.state.revenueEntries.unshift({
        entryId: genBzId('BZREV'),
        sourceType:
          svcOrder.category === 'media'
            ? 'media'
            : svcOrder.category === 'subscription'
              ? 'subscription'
              : 'pro_service',
        referenceId: svcOrder.serviceOrderId,
        restaurantId: rest.restaurantId,
        descriptionAr: `خدمة نمو (${svcOrder.category.toUpperCase()}) — ${rest.nameAr} (${invoiceNumber})`,
        amountEGP: priceEGP,
        direction: 'revenue',
        ledgerScope: 'basit_zero_services_only',
        createdAt: nowIso,
      });
    }
    this.addAudit({
      domain: 'grow',
      targetId: svcOrder.serviceOrderId,
      restaurantId: rest.restaurantId,
      actorUid: actor.uid,
      actorRole: 'restaurant',
      actionAr: `طلب خدمة BASIT GROW (${svcOrder.category})`,
      details: `الفاتورة ${invoiceNumber} — ${priceEGP} ج.م`,
    });
    this.save();
    return { kind: 'service' as const, record: svcOrder, invoiceNumber };
  }

  public getAdminOverview(actor: BzActorIdentity) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, 'ADMIN_REQUIRED', 'لوحة حوكمة BASIT ZERO متاحة لإدارة باسط فقط.');
    }

    const deliveredOrders = this.state.orders.filter((o) => o.status === 'delivered');
    const directRestaurantGmvEGP = Math.round(
      deliveredOrders.reduce((sum, o) => sum + o.totalEGP, 0) * 100
    ) / 100;
    const totalOrderCommissionsEGP = Math.round(
      this.state.orders.reduce((sum, o) => sum + o.basetCommissionEGP, 0) * 100
    ) / 100;

    const basitZeroServiceRevenuesEGP = Math.round(
      this.state.revenueEntries
        .filter((e) => e.direction === 'revenue')
        .reduce((sum, e) => sum + e.amountEGP, 0) * 100
    ) / 100;

    const basitZeroExpensesEGP = Math.round(
      this.state.revenueEntries
        .filter((e) => e.direction === 'expense')
        .reduce((sum, e) => sum + e.amountEGP, 0) * 100
    ) / 100;

    return {
      restaurants: this.state.restaurants,
      branches: this.state.branches,
      orders: this.state.orders,
      disputes: this.state.disputes,
      campaigns: this.state.campaigns,
      serviceOrders: this.state.serviceOrders,
      businessContracts: this.state.businessContracts,
      revenueEntries: this.state.revenueEntries,
      reviews: this.state.reviews,
      auditLogs: this.state.auditLogs,
      financialSeparation: {
        directRestaurantGmvEGP,
        totalOrderCommissionsEGP, // Strictly 0
        basitZeroServiceRevenuesEGP,
        basitZeroExpensesEGP,
        basitZeroNetServicesEGP: Math.round((basitZeroServiceRevenuesEGP - basitZeroExpensesEGP) * 100) / 100,
      },
    };
  }

  public decideCampaignOrService(
    actor: BzActorIdentity,
    kind: 'campaign' | 'service' | 'business_contract' | 'expense',
    targetId: string,
    nextStatus: string,
    expensePayload?: { restaurantId: string; descriptionAr: string; amountEGP: number }
  ) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, 'ADMIN_REQUIRED', 'صلاحية الإدارة مطلوبة.');
    }
    const nowIso = new Date().toISOString();
    if (kind === 'expense' && expensePayload) {
      const entry: BzPlatformRevenueEntry = {
        entryId: genBzId('BZEXP'),
        sourceType: 'pro_service',
        referenceId: targetId || genBzId('EXP'),
        restaurantId: expensePayload.restaurantId || 'platform_global',
        descriptionAr: String(expensePayload.descriptionAr || '').trim().slice(0, 200),
        amountEGP: Math.max(0, Number(expensePayload.amountEGP || 0)),
        direction: 'expense',
        ledgerScope: 'basit_zero_services_only',
        createdAt: nowIso,
      };
      this.state.revenueEntries.unshift(entry);
      this.save();
      return entry;
    }
    if (kind === 'campaign') {
      const idx = this.state.campaigns.findIndex((c) => c.campaignId === targetId);
      if (idx < 0) throw new BasitZeroError(404, 'NOT_FOUND', 'الحملة غير موجودة.');
      this.state.campaigns[idx] = {
        ...this.state.campaigns[idx],
        approvalStatus: nextStatus as BzGrowCampaign['approvalStatus'],
        updatedAt: nowIso,
      };
      this.save();
      return this.state.campaigns[idx];
    }
    if (kind === 'service') {
      const idx = this.state.serviceOrders.findIndex((s) => s.serviceOrderId === targetId);
      if (idx < 0) throw new BasitZeroError(404, 'NOT_FOUND', 'الطلب غير موجود.');
      this.state.serviceOrders[idx] = {
        ...this.state.serviceOrders[idx],
        status: nextStatus as BzGrowServiceOrder['status'],
        updatedAt: nowIso,
      };
      this.save();
      return this.state.serviceOrders[idx];
    }
    const idx = this.state.businessContracts.findIndex((b) => b.contractId === targetId);
    if (idx < 0) throw new BasitZeroError(404, 'NOT_FOUND', 'العقد غير موجود.');
    this.state.businessContracts[idx] = {
      ...this.state.businessContracts[idx],
      contractStatus: nextStatus as BzBusinessContract['contractStatus'],
      updatedAt: nowIso,
    };
    this.save();
    return this.state.businessContracts[idx];
  }
}

export function mountBasitZeroRoutes(
  app: Express,
  deps: {
    baseDir: string;
    resolveSessionOrFirebaseBearer: (req: Request) => Promise<{
      session: { uid: string; email: string; fullName: string } | null;
      revoked: boolean;
    }>;
    resolveEffectiveCallerAccount: (session: any) => { isGovernance: boolean } | null;
  }
): BasitZeroEngine {
  const storeFile = path.resolve(deps.baseDir, '.basit-zero-state.json');
  const engine = new BasitZeroEngine(storeFile);

  async function resolveActor(req: Request): Promise<BzActorIdentity | null> {
    const { session, revoked } = await deps.resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) return null;
    const caller = deps.resolveEffectiveCallerAccount(session);
    return {
      uid: session.uid,
      email: (session.email || '').toLowerCase(),
      fullName: session.fullName || session.email || 'عضو باسط',
      isGovernance: Boolean(caller?.isGovernance),
    };
  }

  function handleError(res: Response, err: unknown) {
    if (err instanceof BasitZeroError) {
      res.status(err.status).json({
        ok: false,
        code: err.code,
        messageAr: err.messageAr,
      });
      return;
    }
    res.status(500).json({
      ok: false,
      code: 'BASIT_ZERO_INTERNAL_ERROR',
      messageAr: err instanceof Error ? err.message : 'حدث خطأ في خادم BASIT ZERO.',
    });
  }

  app.get('/api/basit-zero/discovery', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      const data = engine.getPublicDiscoverySnapshot(actor);
      res.json({ ok: true, ...data });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/restaurants/register', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'يرجى تسجيل الدخول بحساب باسط أولاً لتسجيل مطعمك.' });
        return;
      }
      const created = engine.registerRestaurant(actor, req.body || {});
      res.status(201).json({
        ok: true,
        ...created,
        messageAr: 'تم استلام طلب تسجيل المطعم وإرساله للمراجعة الإدارية (لن يُنشر قبل الاعتماد).',
      });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/admin/restaurants/:restaurantId/review', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const body = (req.body || {}) as { status?: BzVerificationStatus; reviewNote?: string };
      const restaurant = engine.reviewRestaurant(
        actor,
        String(req.params.restaurantId || ''),
        body.status || 'approved',
        body.reviewNote || ''
      );
      res.json({ ok: true, restaurant, messageAr: `تم تحديث حالة المطعم إلى ${restaurant.verificationStatus}` });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.get('/api/basit-zero/portal/:restaurantId', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'يرجى تسجيل الدخول للوصول إلى بوابة المطعم.' });
        return;
      }
      const data = engine.getRestaurantPortalData(
        actor,
        String(req.params.restaurantId || ''),
        typeof req.query.date === 'string' ? req.query.date : undefined
      );
      res.json({ ok: true, ...data });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/portal/:restaurantId/branches', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const result = engine.addBranch(actor, String(req.params.restaurantId || ''), req.body || {});
      res.status(201).json({ ok: true, ...result, messageAr: 'تمت إضافة الفرع ونطاقات التوصيل بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/portal/branches/:branchId/toggle', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const branch = engine.toggleBranchOpen(actor, String(req.params.branchId || ''), Boolean(req.body?.isOpen));
      res.json({ ok: true, branch });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/portal/:restaurantId/staff', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const member = engine.addStaffMember(actor, String(req.params.restaurantId || ''), req.body || {});
      res.status(201).json({ ok: true, member, messageAr: 'تمت إضافة عضو الفريق وصلاحياته بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/portal/:restaurantId/products', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const product = engine.upsertMenuProduct(actor, String(req.params.restaurantId || ''), req.body || {});
      res.status(201).json({ ok: true, product, messageAr: 'تم حفظ صنف المنيو بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/orders', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'يرجى تسجيل الدخول لإتمام الطلب.' });
        return;
      }
      const result = engine.placeOrder(actor, req.body || {});
      res.status(result.idempotentReplay ? 200 : 201).json({
        ok: true,
        ...result,
        messageAr: result.idempotentReplay
          ? 'تم استرجاع الطلب المسجل مسبقاً ومنع التكرار.'
          : 'تم إرسال طلبك مباشرة للمطعم بعمولة 0% على باسط.',
      });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/orders/:orderId/status', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const order = engine.updateOrderStatus(actor, String(req.params.orderId || ''), req.body || {});
      res.json({ ok: true, order, messageAr: 'تم تحديث حالة الطلب والتحصيل بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/orders/:orderId/review', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const review = engine.submitOrderReview(actor, {
        ...(req.body || {}),
        orderId: String(req.params.orderId || ''),
      });
      res.status(201).json({ ok: true, review, messageAr: 'شكراً لتقييمك — تم حفظه بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/portal/:restaurantId/reports/status', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const reportState = engine.updateReportStatus(
        actor,
        String(req.params.restaurantId || ''),
        String(req.body?.reportDate || new Date().toISOString().slice(0, 10)),
        req.body?.status || 'reconciled_confirmed',
        req.body?.branchId || 'all'
      );
      res.json({ ok: true, reportState, messageAr: 'تم تحديث حالة مطابقة التقرير اليومي.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/disputes', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const dispute = engine.openDispute(actor, req.body || {});
      res.status(201).json({ ok: true, dispute, messageAr: `تم فتح النزاع برقم ${dispute.disputeId}.` });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/admin/disputes/:disputeId/resolve', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const dispute = engine.resolveDispute(
        actor,
        String(req.params.disputeId || ''),
        req.body?.status || 'closed',
        String(req.body?.resolutionNote || '')
      );
      res.json({ ok: true, dispute, messageAr: 'تم توثيق قرار الإدارة في سجل النزاع.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/basit-zero/grow/subscribe', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const result = engine.createGrowCampaignOrServiceOrder(actor, req.body || {});
      res.status(201).json({
        ok: true,
        ...result,
        messageAr: `تم تسجيل طلب BASIT GROW وإصدار الفاتورة ${result.invoiceNumber} بعد موافقتك الصريحة.`,
      });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.get('/api/basit-zero/admin/overview', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const overview = engine.getAdminOverview(actor);
      res.json({ ok: true, ...overview });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.patch('/api/basit-zero/admin/grow/:kind/:targetId', async (req: Request, res: Response) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', messageAr: 'تسجيل الدخول مطلوب.' });
        return;
      }
      const updated = engine.decideCampaignOrService(
        actor,
        req.params.kind as 'campaign' | 'service' | 'business_contract' | 'expense',
        String(req.params.targetId || ''),
        String(req.body?.status || 'active'),
        req.body?.expensePayload
      );
      res.json({ ok: true, updated, messageAr: 'تم تحديث السجل بنجاح.' });
    } catch (err) {
      handleError(res, err);
    }
  });

  return engine;
}
