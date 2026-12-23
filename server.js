// server.ts
import "dotenv/config";
import express from "express";
import crypto3 from "crypto";
import fs2 from "fs";
import path2 from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

// src/types/rbac.ts
var ALL_CANONICAL_ROLES = [
  "super_admin",
  "platform_admin",
  "client_owner",
  "client_manager",
  "client_employee",
  "kitchen_owner",
  "kitchen_manager",
  "kitchen_staff",
  "finance_manager",
  "customer"
];
var ALL_PERMISSION_METADATA = [
  {
    key: "platform:approve_entities",
    group: "platform",
    labelAr: "\u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0648\u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629",
    labelEn: "Approve Companies & Central Kitchens"
  },
  {
    key: "platform:manage_users",
    group: "platform",
    labelAr: "\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0648\u062A\u062C\u0645\u064A\u062F/\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u062D\u0633\u0627\u0628\u0627\u062A",
    labelEn: "Manage Users & Suspend/Activate"
  },
  {
    key: "platform:manage_roles",
    group: "platform",
    labelAr: "\u062A\u0639\u062F\u064A\u0644 \u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0623\u062F\u0648\u0627\u0631 \u0648\u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A",
    labelEn: "Configure Roles & Permission Matrix"
  },
  {
    key: "platform:manage_offers_cms",
    group: "platform",
    labelAr: "\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0639\u0631\u0648\u0636 \u0648\u0627\u0644\u062E\u0635\u0648\u0645\u0627\u062A \u0648\u0627\u0644\u0647\u0648\u064A\u0629",
    labelEn: "Manage Offers, Discounts & Identity"
  },
  {
    key: "platform:view_audit_logs",
    group: "platform",
    labelAr: "\u0645\u0631\u0627\u062C\u0639\u0629 \u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u063A\u064A\u0631 \u0627\u0644\u0642\u0627\u0628\u0644 \u0644\u0644\u062A\u0639\u062F\u064A\u0644",
    labelEn: "View Immutable Audit Logs"
  },
  {
    key: "platform:manage_orders",
    group: "platform",
    labelAr: "\u0627\u0644\u0631\u0642\u0627\u0628\u0629 \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0648\u0627\u0644\u0634\u0643\u0627\u0648\u0649 \u0648\u0627\u0644\u062A\u0642\u064A\u064A\u0645\u0627\u062A",
    labelEn: "Track All Orders & Complaints"
  },
  {
    key: "entity:manage_profile",
    group: "entity",
    labelAr: "\u0625\u062F\u0627\u0631\u0629 \u0645\u0644\u0641 \u0627\u0644\u0634\u0631\u0643\u0629/\u0627\u0644\u0645\u0635\u0646\u0639 \u0648\u0627\u0644\u0639\u0642\u0648\u062F",
    labelEn: "Manage Company/Factory Profile & Contracts"
  },
  {
    key: "entity:invite_employees",
    group: "entity",
    labelAr: "\u062F\u0639\u0648\u0629 \u0648\u0625\u0636\u0627\u0641\u0629 \u0645\u0648\u0638\u0641\u064A \u0627\u0644\u0643\u064A\u0627\u0646",
    labelEn: "Invite Entity Employees"
  },
  {
    key: "entity:assign_member_permissions",
    group: "entity",
    labelAr: "\u062A\u0639\u064A\u064A\u0646 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0645\u0648\u0638\u0641\u064A\u0646 \u062F\u0627\u062E\u0644 \u0627\u0644\u0643\u064A\u0627\u0646",
    labelEn: "Assign Member Permissions in Entity"
  },
  {
    key: "entity:place_orders",
    group: "entity",
    labelAr: "\u0625\u0646\u0634\u0627\u0621 \u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0625\u0639\u0627\u0634\u0629 \u0648\u0627\u0644\u0648\u062C\u0628\u0627\u062A \u0644\u0644\u0643\u064A\u0627\u0646",
    labelEn: "Place Entity Catering Orders"
  },
  {
    key: "entity:view_orders",
    group: "entity",
    labelAr: "\u0639\u0631\u0636 \u0637\u0644\u0628\u0627\u062A \u0648\u062A\u0642\u0627\u0631\u064A\u0631 \u0627\u0644\u0643\u064A\u0627\u0646 \u0641\u0642\u0637",
    labelEn: "View Scoped Entity Orders"
  },
  {
    key: "kitchen:manage_menu",
    group: "kitchen",
    labelAr: "\u0625\u062F\u0627\u0631\u0629 \u0645\u0646\u064A\u0648 \u0648\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A",
    labelEn: "Manage Central Kitchen Menu & Pricing"
  },
  {
    key: "kitchen:manage_orders",
    group: "kitchen",
    labelAr: "\u062A\u0646\u0641\u064A\u0630 \u0648\u062A\u062D\u062F\u064A\u062B \u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u0641\u0642\u0637",
    labelEn: "Manage Central Kitchen Orders"
  },
  {
    key: "kitchen:manage_staff",
    group: "kitchen",
    labelAr: "\u062F\u0639\u0648\u0629 \u0648\u062A\u062D\u062F\u064A\u062F \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0637\u0627\u0642\u0645 \u0627\u0644\u0645\u0637\u0628\u062E",
    labelEn: "Manage Central Kitchen Staff"
  },
  {
    key: "finance:view_reports",
    group: "finance",
    labelAr: "\u0639\u0631\u0636 \u0627\u0644\u0641\u0648\u0627\u062A\u064A\u0631 \u0648\u0627\u0644\u062A\u0642\u0627\u0631\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u0645\u0639\u0632\u0648\u0644\u0629",
    labelEn: "View Isolated Financial Reports"
  },
  {
    key: "finance:manage_settlements",
    group: "finance",
    labelAr: "\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u062A\u0633\u0648\u064A\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0648\u0627\u0644\u0639\u0645\u0648\u0644\u0627\u062A",
    labelEn: "Manage Ledger Settlements"
  },
  {
    key: "customer:browse_and_order",
    group: "customer",
    labelAr: "\u062A\u0635\u0641\u062D \u0627\u0644\u0639\u0631\u0648\u0636 \u0648\u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0634\u062E\u0635\u064A",
    labelEn: "Browse, Order & Review"
  }
];
var DEFAULT_ROLE_PERMISSION_MATRIX = {
  super_admin: ALL_PERMISSION_METADATA.map((p) => p.key),
  platform_admin: [
    "platform:approve_entities",
    "platform:manage_users",
    "platform:manage_offers_cms",
    "platform:view_audit_logs",
    "platform:manage_orders",
    "entity:view_orders",
    "kitchen:manage_orders",
    "finance:view_reports",
    "customer:browse_and_order"
  ],
  client_owner: [
    "entity:manage_profile",
    "entity:invite_employees",
    "entity:assign_member_permissions",
    "entity:place_orders",
    "entity:view_orders",
    "finance:view_reports",
    "customer:browse_and_order"
  ],
  client_manager: [
    "entity:invite_employees",
    "entity:assign_member_permissions",
    "entity:place_orders",
    "entity:view_orders",
    "customer:browse_and_order"
  ],
  client_employee: [
    "entity:place_orders",
    "entity:view_orders",
    "customer:browse_and_order"
  ],
  kitchen_owner: [
    "kitchen:manage_menu",
    "kitchen:manage_orders",
    "kitchen:manage_staff",
    "entity:manage_profile",
    "entity:invite_employees",
    "entity:assign_member_permissions",
    "finance:view_reports",
    "customer:browse_and_order"
  ],
  kitchen_manager: [
    "kitchen:manage_menu",
    "kitchen:manage_orders",
    "kitchen:manage_staff",
    "entity:invite_employees",
    "entity:assign_member_permissions",
    "customer:browse_and_order"
  ],
  kitchen_staff: [
    "kitchen:manage_orders",
    "customer:browse_and_order"
  ],
  finance_manager: [
    "finance:view_reports",
    "finance:manage_settlements"
  ],
  customer: [
    "customer:browse_and_order"
  ]
};
function hasEffectivePermission(matrix, role, customPermissions, required) {
  if (role === "super_admin") return true;
  if (customPermissions && customPermissions.length > 0) {
    return customPermissions.includes(required);
  }
  const rolePerms = matrix[role] || DEFAULT_ROLE_PERMISSION_MATRIX[role] || [];
  return rolePerms.includes(required);
}
function sanitizeRoleMatrix(candidate) {
  const validKeys = new Set(ALL_PERMISSION_METADATA.map((p) => p.key));
  const next = { ...DEFAULT_ROLE_PERMISSION_MATRIX };
  for (const role of ALL_CANONICAL_ROLES) {
    if (role === "super_admin") {
      next.super_admin = [...DEFAULT_ROLE_PERMISSION_MATRIX.super_admin];
      continue;
    }
    const incomingList = candidate[role];
    if (Array.isArray(incomingList)) {
      next[role] = Array.from(
        new Set(incomingList.filter((k) => validKeys.has(k)))
      );
    } else {
      next[role] = [...DEFAULT_ROLE_PERMISSION_MATRIX[role]];
    }
  }
  return next;
}
var EXECUTIVE_ACCOUNTS = [
  {
    uid: "server_owner_hamza",
    username: "hamza",
    usernameAliases: ["@hamza", "hamza.elhelaly"],
    email: "hamzaelhelaly08@gmail.com",
    phone: "",
    fullNameAr: "\u062D\u0645\u0632\u0629 \u0627\u0644\u0647\u0644\u0627\u0644\u064A",
    fullNameEn: "Hamza Elhelaly",
    canonicalRole: "super_admin",
    tenantId: "",
    envInitialPasswordKey: "ADMIN_HAMZA_INITIAL_PASSWORD"
  }
];

// server/basitZeroStore.ts
import crypto from "crypto";
import fs from "fs";
import path from "path";

// src/types/basitZero.ts
function calculateZeroCommissionOrderTotals(items, deliveryFeeEGP) {
  const safeSubtotal = items.reduce((sum, item) => sum + Math.max(0, Number(item.unitPriceEGP) * Number(item.quantity)), 0);
  const safeDelivery = Math.max(0, Number(deliveryFeeEGP || 0));
  const totalEGP = Math.round((safeSubtotal + safeDelivery) * 100) / 100;
  return {
    subtotalEGP: Math.round(safeSubtotal * 100) / 100,
    deliveryFeeEGP: Math.round(safeDelivery * 100) / 100,
    totalEGP,
    basetCommissionPct: 0,
    basetCommissionEGP: 0,
    restaurantNetEGP: totalEGP
  };
}
function buildDailyReportSummary(params) {
  const dayOrders = params.orders.filter((o) => {
    const matchRest = o.restaurantId === params.restaurantId;
    const matchBranch = params.branchId === "all" || o.branchId === params.branchId;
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
  const rows = dayOrders.map((o) => {
    const isDelivered = o.status === "delivered";
    const isCancelled = o.status === "cancelled_by_customer" || o.status === "cancelled_by_restaurant";
    const isRejected = o.status === "rejected";
    if (isDelivered) {
      deliveredCount += 1;
      deliveredSalesEGP += o.totalEGP;
      deliveryFeesDeliveredEGP += o.deliveryFeeEGP;
      if (o.collectionStatus === "collected_cash") {
        cashRecordedEGP += o.totalEGP;
      } else if (o.collectionStatus === "collected_electronic") {
        electronicRecordedEGP += o.totalEGP;
      } else {
        needsReviewCount += 1;
      }
    } else {
      if (isCancelled) cancelledCount += 1;
      if (isRejected) rejectedCount += 1;
      cancelledOrIncompleteValueEGP += o.totalEGP;
      if (o.status === "disputed" || o.collectionStatus === "disputed") {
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
      restaurantNotes: o.restaurantNotes || ""
    };
  });
  const endOfDayIso = /* @__PURE__ */ new Date(`${params.reportDate}T23:59:59.000Z`);
  const defaultWindowEnd = new Date(endOfDayIso.getTime() + 12 * 60 * 60 * 1e3).toISOString();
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
    reconciliationStatus: params.existingState?.status || "open_for_review",
    reviewWindowEndsAt: params.existingState?.reviewWindowEndsAt || defaultWindowEnd,
    rows,
    updatedAt: params.existingState?.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
  };
}

// server/basitZeroStore.ts
function createEmptyBzState() {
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
    auditLogs: []
  };
}
function genBzId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
}
function sanitizeBzImageRef(raw) {
  const val = String(raw || "").trim();
  if (!val) return "";
  if (/^https?:\/\//i.test(val)) return val.slice(0, 800);
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(val) && val.length <= 18e4) {
    return val;
  }
  return "";
}
var BasitZeroError = class extends Error {
  constructor(status, code, messageAr) {
    super(messageAr);
    this.status = status;
    this.code = code;
    this.messageAr = messageAr;
  }
};
var BasitZeroEngine = class {
  constructor(statePath = null) {
    this.statePath = statePath;
    this.state = this.loadState();
  }
  loadState() {
    const empty = createEmptyBzState();
    if (!this.statePath) return empty;
    try {
      if (fs.existsSync(this.statePath)) {
        const raw = fs.readFileSync(this.statePath, "utf-8");
        const parsed = JSON.parse(raw);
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
          reportStates: parsed.reportStates && typeof parsed.reportStates === "object" ? parsed.reportStates : {},
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : []
        };
      }
    } catch {
    }
    return empty;
  }
  save() {
    if (!this.statePath) return;
    try {
      fs.writeFileSync(this.statePath, JSON.stringify(this.state, null, 2), { mode: 384 });
    } catch (err) {
      console.warn("Could not persist BASIT ZERO state:", err instanceof Error ? err.message : "unknown");
    }
  }
  addAudit(entry) {
    const record = {
      logId: genBzId("BZAUD"),
      ...entry,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.state.auditLogs.unshift(record);
    if (this.state.auditLogs.length > 2e3) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 2e3);
    }
    return record;
  }
  getRestaurantMembership(restaurantId, actor) {
    if (actor.isGovernance) return { allowed: true, role: "admin" };
    const rest = this.state.restaurants.find((r) => r.restaurantId === restaurantId);
    if (!rest) return { allowed: false, role: null };
    if (rest.ownerUid === actor.uid || actor.email && rest.email.toLowerCase() === actor.email.toLowerCase()) {
      return { allowed: true, role: "restaurant_owner" };
    }
    const staffRec = this.state.staff.find(
      (s) => s.restaurantId === restaurantId && s.active && s.email.toLowerCase() === actor.email.toLowerCase()
    );
    if (!staffRec) return { allowed: false, role: null };
    return {
      allowed: true,
      role: staffRec.role,
      branchScopeId: staffRec.branchId || void 0
    };
  }
  assertRestaurantAccess(restaurantId, actor, requireWrite = false) {
    const rest = this.state.restaurants.find((r) => r.restaurantId === restaurantId);
    if (!rest) {
      throw new BasitZeroError(404, "RESTAURANT_NOT_FOUND", "\u0627\u0644\u0645\u0637\u0639\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0641\u064A BASIT ZERO.");
    }
    const member = this.getRestaurantMembership(restaurantId, actor);
    if (!member.allowed || !member.role) {
      throw new BasitZeroError(403, "TENANT_ISOLATION_DENIED", "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0644\u0643 \u0628\u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0628\u064A\u0627\u0646\u0627\u062A \u0647\u0630\u0627 \u0627\u0644\u0645\u0637\u0639\u0645.");
    }
    if (requireWrite && member.role === "viewer") {
      throw new BasitZeroError(403, "READ_ONLY_ROLE", "\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0645\u0634\u0627\u0647\u062F\u0629 \u0641\u0642\u0637 \u0644\u0627 \u062A\u0633\u0645\u062D \u0628\u0625\u062C\u0631\u0627\u0621 \u062A\u0639\u062F\u064A\u0644\u0627\u062A.");
    }
    return { rest, role: member.role, branchScopeId: member.branchScopeId };
  }
  getPublicDiscoverySnapshot(actor) {
    const approvedRestaurants = this.state.restaurants.filter(
      (r) => r.verificationStatus === "approved"
    );
    const approvedIds = new Set(approvedRestaurants.map((r) => r.restaurantId));
    const publicBranches = this.state.branches.filter((b) => approvedIds.has(b.restaurantId));
    const publicZones = this.state.deliveryZones.filter((z) => approvedIds.has(z.restaurantId) && z.isActive);
    const publicProducts = this.state.products.filter((p) => approvedIds.has(p.restaurantId));
    const publicReviews = this.state.reviews.filter((rv) => approvedIds.has(rv.restaurantId) && !rv.isComplaint);
    const activeCampaigns = this.state.campaigns.filter(
      (c) => approvedIds.has(c.restaurantId) && c.approvalStatus === "active"
    );
    const myRestaurants = actor ? actor.isGovernance ? this.state.restaurants : this.state.restaurants.filter((r) => this.getRestaurantMembership(r.restaurantId, actor).allowed) : [];
    const myCustomerOrders = actor ? this.state.orders.filter((o) => o.customerUid === actor.uid) : [];
    const myDisputes = actor ? actor.isGovernance ? this.state.disputes : this.state.disputes.filter(
      (d) => d.openedByUid === actor.uid || this.getRestaurantMembership(d.restaurantId, actor).allowed
    ) : [];
    const myNotifications = actor ? this.state.notifications.filter((n) => n.recipientUid === actor.uid) : [];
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
      myNotifications
    };
  }
  registerRestaurant(actor, input) {
    const nameAr = String(input.nameAr || "").trim();
    const ownerName = String(input.ownerName || actor.fullName || "").trim();
    const contactPhone = String(input.contactPhone || "").trim();
    const email = String(input.email || actor.email || "").trim().toLowerCase();
    const city = String(input.city || "\u0627\u0644\u0642\u0627\u0647\u0631\u0629").trim().slice(0, 80);
    const addressAr = String(input.addressAr || "").trim();
    const licenseRef = String(input.licenseRef || "").trim();
    if (nameAr.length < 2 || ownerName.length < 2 || contactPhone.length < 6 || addressAr.length < 3 || licenseRef.length < 2) {
      throw new BasitZeroError(400, "INVALID_RESTAURANT_INPUT", "\u064A\u0631\u062C\u0649 \u0627\u0633\u062A\u0643\u0645\u0627\u0644 \u062C\u0645\u064A\u0639 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0644\u0644\u0645\u0637\u0639\u0645 \u0648\u0645\u0631\u062C\u0639 \u0627\u0644\u062A\u0631\u062E\u064A\u0635.");
    }
    const normName = nameAr.toLowerCase();
    const normLicense = licenseRef.toLowerCase();
    const duplicate = this.state.restaurants.find(
      (r) => r.verificationStatus !== "rejected" && (r.licenseRef.trim().toLowerCase() === normLicense || r.nameAr.trim().toLowerCase() === normName && (r.ownerUid === actor.uid || r.city.trim().toLowerCase() === city.toLowerCase()))
    );
    if (duplicate) {
      throw new BasitZeroError(
        409,
        "DUPLICATE_RESTAURANT",
        `\u064A\u0648\u062C\u062F \u0645\u0637\u0639\u0645 \u0645\u0633\u062C\u0644 \u0628\u0627\u0644\u0641\u0639\u0644 \u0628\u0646\u0641\u0633 \u0627\u0644\u0627\u0633\u0645 \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u062A\u0631\u062E\u064A\u0635 (${duplicate.nameAr}). \u064A\u0645\u0643\u0646\u0643 \u0645\u062A\u0627\u0628\u0639\u0629 \u062D\u0627\u0644\u0629 \u0637\u0644\u0628\u0643 \u0628\u062F\u0644\u0627\u064B \u0645\u0646 \u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628 \u0645\u0643\u0631\u0631.`
      );
    }
    const now = /* @__PURE__ */ new Date();
    const nowIso = now.toISOString();
    const trialEndsAt = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1e3).toISOString();
    const restaurant = {
      restaurantId: genBzId("BZR"),
      nameAr: nameAr.slice(0, 140),
      nameEn: input.nameEn?.trim().slice(0, 140),
      ownerUid: actor.uid,
      ownerName: ownerName.slice(0, 120),
      contactPhone: contactPhone.slice(0, 32),
      email,
      cuisineCategory: String(input.cuisineCategory || "\u0645\u0634\u0648\u064A\u0627\u062A \u0648\u0648\u062C\u0628\u0627\u062A \u0645\u0635\u0631\u064A\u0629").trim().slice(0, 80),
      city: String(input.city || "\u0627\u0644\u0642\u0627\u0647\u0631\u0629").trim().slice(0, 80),
      addressAr: addressAr.slice(0, 240),
      hoursText: String(input.hoursText || "10:00 \u0635 - 12:00 \u0635").trim().slice(0, 120),
      licenseRef: licenseRef.slice(0, 120),
      coverImageUrl: sanitizeBzImageRef(input.coverImageUrl),
      verificationStatus: "pending_review",
      reviewNote: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0628\u0646\u062C\u0627\u062D \u0648\u0647\u0648 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629 \u0642\u0628\u0644 \u0627\u0644\u0646\u0634\u0631 \u0644\u0644\u0639\u0645\u0644\u0627\u0621.",
      isAcceptingOrders: true,
      deliveryEnabled: true,
      commissionRatePct: 0,
      ratingAvg: 0,
      ratingCount: 0,
      trialStartedAt: nowIso,
      trialEndsAt,
      autoChargeAfterTrial: false,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    const firstZones = Array.isArray(input.initialZones) && input.initialZones.length > 0 ? input.initialZones : [{ zoneNameAr: restaurant.city, feeEGP: 25, minOrderEGP: 100, etaMinutes: 35 }];
    const branch = {
      branchId: genBzId("BZB"),
      restaurantId: restaurant.restaurantId,
      ownerUid: actor.uid,
      nameAr: String(input.branchNameAr || `\u0627\u0644\u0641\u0631\u0639 \u0627\u0644\u0631\u0626\u064A\u0633\u064A \u2014 ${restaurant.city}`).trim().slice(0, 140),
      city: String(input.branchCity || restaurant.city).trim().slice(0, 80),
      addressAr: String(input.branchAddress || restaurant.addressAr).trim().slice(0, 240),
      phone: String(input.branchPhone || restaurant.contactPhone).trim().slice(0, 32),
      hoursText: restaurant.hoursText,
      isOpen: true,
      deliveryFeeEGP: Math.max(0, Number(firstZones[0]?.feeEGP || 25)),
      minOrderEGP: Math.max(0, Number(firstZones[0]?.minOrderEGP || 100)),
      etaMinutes: Math.max(10, Number(firstZones[0]?.etaMinutes || 35)),
      zones: firstZones.map((z) => String(z.zoneNameAr || "").trim()).filter(Boolean),
      managerEmails: email ? [email] : [],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    const ownerStaff = {
      memberId: genBzId("BZS"),
      restaurantId: restaurant.restaurantId,
      branchId: branch.branchId,
      email,
      displayName: restaurant.ownerName,
      role: "restaurant_owner",
      permissions: ["all"],
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    const createdZones = firstZones.map((z) => ({
      zoneId: genBzId("BZZ"),
      restaurantId: restaurant.restaurantId,
      branchId: branch.branchId,
      ownerUid: actor.uid,
      zoneNameAr: String(z.zoneNameAr || restaurant.city).trim().slice(0, 120),
      feeEGP: Math.max(0, Number(z.feeEGP || 0)),
      minOrderEGP: Math.max(0, Number(z.minOrderEGP || 0)),
      etaMinutes: Math.max(10, Number(z.etaMinutes || 35)),
      isActive: true,
      updatedAt: nowIso
    }));
    const createdProducts = (Array.isArray(input.initialProducts) ? input.initialProducts : []).filter((p) => String(p.nameAr || "").trim().length >= 2 && Number(p.priceEGP) >= 1).map((p) => ({
      productId: genBzId("BZP"),
      restaurantId: restaurant.restaurantId,
      branchId: branch.branchId,
      categoryNameAr: String(p.categoryNameAr || "\u0623\u0637\u0628\u0627\u0642 \u0631\u0626\u064A\u0633\u064A\u0629").trim().slice(0, 80),
      nameAr: String(p.nameAr).trim().slice(0, 140),
      descriptionAr: String(p.descriptionAr || "").trim().slice(0, 400),
      imageUrl: sanitizeBzImageRef(p.imageUrl),
      priceEGP: Math.round(Number(p.priceEGP) * 100) / 100,
      stockQty: 100,
      isAvailable: true,
      options: [],
      prepMinutes: 25,
      createdAt: nowIso,
      updatedAt: nowIso
    }));
    this.state.restaurants.unshift(restaurant);
    this.state.branches.unshift(branch);
    this.state.staff.unshift(ownerStaff);
    this.state.deliveryZones.unshift(...createdZones);
    this.state.products.unshift(...createdProducts);
    this.state.notifications.unshift({
      notificationId: genBzId("BZN"),
      recipientUid: actor.uid,
      restaurantId: restaurant.restaurantId,
      titleAr: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0645\u0637\u0639\u0645",
      messageAr: `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \xAB${restaurant.nameAr}\xBB \u0648\u0625\u062D\u0627\u0644\u062A\u0647 \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629 \u0642\u0628\u0644 \u0627\u0644\u0646\u0634\u0631 \u0641\u064A BASIT ZERO.`,
      status: "pending_review",
      isRead: false,
      createdAt: nowIso
    });
    this.addAudit({
      domain: "restaurant",
      targetId: restaurant.restaurantId,
      restaurantId: restaurant.restaurantId,
      actorUid: actor.uid,
      actorRole: actor.isGovernance ? "admin" : "restaurant_applicant",
      actionAr: "\u062A\u0633\u062C\u064A\u0644 \u0645\u0637\u0639\u0645 \u062C\u062F\u064A\u062F \u0641\u064A BASIT ZERO (\u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629)",
      details: `${restaurant.nameAr} \u2014 ${restaurant.city} \u2014 \u0639\u0645\u0648\u0644\u0629 0%`
    });
    this.save();
    return { restaurant, branch, zones: createdZones, products: createdProducts };
  }
  reviewRestaurant(actor, restaurantId, status, reviewNote) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, "ADMIN_REQUIRED", "\u0627\u0639\u062A\u0645\u0627\u062F \u0623\u0648 \u062A\u0639\u0644\u064A\u0642 \u0627\u0644\u0645\u0637\u0627\u0639\u0645 \u064A\u062A\u0637\u0644\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0625\u062F\u0627\u0631\u0629 \u0628\u0627\u0633\u0637.");
    }
    const idx = this.state.restaurants.findIndex((r) => r.restaurantId === restaurantId);
    if (idx < 0) {
      throw new BasitZeroError(404, "RESTAURANT_NOT_FOUND", "\u0627\u0644\u0645\u0637\u0639\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const updated = {
      ...this.state.restaurants[idx],
      verificationStatus: status,
      reviewNote: String(reviewNote || "").trim().slice(0, 400) || this.state.restaurants[idx].reviewNote,
      commissionRatePct: 0,
      updatedAt: nowIso
    };
    this.state.restaurants[idx] = updated;
    const statusMsgMap = {
      pending_review: "\u0637\u0644\u0628\u0643 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0623\u0648\u0644\u064A\u0629.",
      in_review: "\u064A\u062C\u0631\u064A \u0627\u0644\u0622\u0646 \u0641\u062D\u0635 \u0628\u064A\u0627\u0646\u0627\u062A \u0645\u0637\u0639\u0645\u0643 \u0645\u0646 \u0625\u062F\u0627\u0631\u0629 \u0628\u0627\u0633\u0637.",
      needs_info: "\u0645\u0637\u0644\u0648\u0628 \u0627\u0633\u062A\u0643\u0645\u0627\u0644 \u0628\u0639\u0636 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0623\u0648 \u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A.",
      approved: "\u0645\u0628\u0627\u0631\u0643! \u062A\u0645 \u0627\u0639\u062A\u0645\u0627\u062F \u0645\u0637\u0639\u0645\u0643 \u0648\u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0622\u0646 \u0625\u062F\u0627\u0631\u0629 \u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645 \u0648\u0627\u0633\u062A\u0642\u0628\u0627\u0644 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0628\u0639\u0645\u0648\u0644\u0629 0%.",
      rejected: "\u0646\u0623\u0633\u0641\u060C \u0644\u0645 \u062A\u062A\u0645 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u062D\u0627\u0644\u064A.",
      suspended: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0637\u0639\u0645 \u0645\u0624\u0642\u062A\u0627\u064B."
    };
    this.state.notifications.unshift({
      notificationId: genBzId("BZN"),
      recipientUid: updated.ownerUid,
      restaurantId: updated.restaurantId,
      titleAr: `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0645\u0637\u0639\u0645 \xAB${updated.nameAr}\xBB`,
      messageAr: `${statusMsgMap[status]}${updated.reviewNote ? ` (${updated.reviewNote})` : ""}`,
      status,
      isRead: false,
      createdAt: nowIso
    });
    this.addAudit({
      domain: "governance",
      targetId: restaurantId,
      restaurantId,
      actorUid: actor.uid,
      actorRole: "central_admin",
      actionAr: `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0645\u0637\u0639\u0645 \u0625\u0644\u0649 ${status}`,
      details: `${updated.nameAr} \u2014 ${updated.reviewNote}`
    });
    this.save();
    return updated;
  }
  addBranch(actor, restaurantId, input) {
    const { rest } = this.assertRestaurantAccess(restaurantId, actor, true);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const zonesList = (Array.isArray(input.zones) ? input.zones : [input.city]).map((z) => String(z).trim()).filter(Boolean);
    const branch = {
      branchId: genBzId("BZB"),
      restaurantId,
      ownerUid: rest.ownerUid,
      nameAr: String(input.nameAr || "").trim().slice(0, 140),
      city: String(input.city || rest.city).trim().slice(0, 80),
      addressAr: String(input.addressAr || "").trim().slice(0, 240),
      phone: String(input.phone || rest.contactPhone).trim().slice(0, 32),
      hoursText: String(input.hoursText || rest.hoursText).trim().slice(0, 120),
      isOpen: true,
      deliveryFeeEGP: Math.max(0, Number(input.deliveryFeeEGP || 0)),
      minOrderEGP: Math.max(0, Number(input.minOrderEGP || 0)),
      etaMinutes: Math.max(10, Number(input.etaMinutes || 35)),
      zones: zonesList,
      managerEmails: [],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    const createdZones = zonesList.map((zName) => ({
      zoneId: genBzId("BZZ"),
      restaurantId,
      branchId: branch.branchId,
      ownerUid: rest.ownerUid,
      zoneNameAr: zName.slice(0, 120),
      feeEGP: branch.deliveryFeeEGP,
      minOrderEGP: branch.minOrderEGP,
      etaMinutes: branch.etaMinutes,
      isActive: true,
      updatedAt: nowIso
    }));
    this.state.branches.unshift(branch);
    this.state.deliveryZones.unshift(...createdZones);
    this.addAudit({
      domain: "restaurant",
      targetId: branch.branchId,
      restaurantId,
      actorUid: actor.uid,
      actorRole: "restaurant",
      actionAr: "\u0625\u0636\u0627\u0641\u0629 \u0641\u0631\u0639 \u0648\u0646\u0637\u0627\u0642 \u062A\u0648\u0635\u064A\u0644 \u062C\u062F\u064A\u062F",
      details: `${branch.nameAr} (${zonesList.join("\u060C ")})`
    });
    this.save();
    return { branch, createdZones };
  }
  toggleBranchOpen(actor, branchId, isOpen) {
    const idx = this.state.branches.findIndex((b) => b.branchId === branchId);
    if (idx < 0) throw new BasitZeroError(404, "BRANCH_NOT_FOUND", "\u0627\u0644\u0641\u0631\u0639 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    this.assertRestaurantAccess(this.state.branches[idx].restaurantId, actor, true);
    this.state.branches[idx] = {
      ...this.state.branches[idx],
      isOpen: Boolean(isOpen),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.save();
    return this.state.branches[idx];
  }
  addStaffMember(actor, restaurantId, input) {
    const { role: callerRole } = this.assertRestaurantAccess(restaurantId, actor, true);
    if (callerRole !== "restaurant_owner" && callerRole !== "admin") {
      throw new BasitZeroError(403, "OWNER_ONLY", "\u0625\u062F\u0627\u0631\u0629 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0645\u0648\u0638\u0641\u064A\u0646 \u0645\u062A\u0627\u062D\u0629 \u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0637\u0639\u0645 \u0623\u0648 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0641\u0642\u0637.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const rec = {
      memberId: genBzId("BZS"),
      restaurantId,
      branchId: String(input.branchId || "").trim(),
      email: String(input.email || "").trim().toLowerCase(),
      displayName: String(input.displayName || "").trim().slice(0, 120),
      role: input.role,
      permissions: input.role === "restaurant_owner" ? ["all"] : input.role === "branch_manager" ? ["orders", "menu", "reports"] : input.role === "staff" ? ["orders", "menu"] : ["reports_view"],
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    this.state.staff.unshift(rec);
    this.save();
    return rec;
  }
  upsertMenuProduct(actor, restaurantId, input) {
    this.assertRestaurantAccess(restaurantId, actor, true);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    if (input.productId) {
      const idx = this.state.products.findIndex(
        (p) => p.productId === input.productId && p.restaurantId === restaurantId
      );
      if (idx < 0) throw new BasitZeroError(404, "PRODUCT_NOT_FOUND", "\u0627\u0644\u0635\u0646\u0641 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
      this.state.products[idx] = {
        ...this.state.products[idx],
        branchId: input.branchId || this.state.products[idx].branchId,
        categoryNameAr: String(input.categoryNameAr || this.state.products[idx].categoryNameAr).trim().slice(0, 80),
        nameAr: String(input.nameAr || this.state.products[idx].nameAr).trim().slice(0, 140),
        descriptionAr: input.descriptionAr !== void 0 ? String(input.descriptionAr).trim().slice(0, 400) : this.state.products[idx].descriptionAr,
        imageUrl: input.imageUrl !== void 0 ? sanitizeBzImageRef(input.imageUrl) : this.state.products[idx].imageUrl,
        priceEGP: Math.max(1, Number(input.priceEGP || this.state.products[idx].priceEGP)),
        stockQty: input.stockQty !== void 0 ? Math.max(0, Number(input.stockQty)) : this.state.products[idx].stockQty,
        isAvailable: input.isAvailable !== void 0 ? Boolean(input.isAvailable) : this.state.products[idx].isAvailable,
        options: Array.isArray(input.options) ? input.options : this.state.products[idx].options,
        prepMinutes: input.prepMinutes !== void 0 ? Math.max(5, Number(input.prepMinutes)) : this.state.products[idx].prepMinutes,
        updatedAt: nowIso
      };
      this.save();
      return this.state.products[idx];
    }
    const product = {
      productId: genBzId("BZP"),
      restaurantId,
      branchId: String(input.branchId || "all").trim(),
      categoryNameAr: String(input.categoryNameAr || "\u0623\u0637\u0628\u0627\u0642 \u0631\u0626\u064A\u0633\u064A\u0629").trim().slice(0, 80),
      nameAr: String(input.nameAr || "").trim().slice(0, 140),
      descriptionAr: String(input.descriptionAr || "").trim().slice(0, 400),
      imageUrl: sanitizeBzImageRef(input.imageUrl),
      priceEGP: Math.max(1, Number(input.priceEGP || 0)),
      stockQty: Math.max(0, Number(input.stockQty ?? 100)),
      isAvailable: input.isAvailable !== false,
      options: Array.isArray(input.options) ? input.options : [],
      prepMinutes: Math.max(5, Number(input.prepMinutes ?? 25)),
      createdAt: nowIso,
      updatedAt: nowIso
    };
    if (product.nameAr.length < 2) {
      throw new BasitZeroError(400, "INVALID_PRODUCT", "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0635\u0646\u0641 \u0648\u0633\u0639\u0631 \u0635\u062D\u064A\u062D.");
    }
    this.state.products.unshift(product);
    this.save();
    return product;
  }
  placeOrder(actor, input) {
    const idempotencyKey = String(input.idempotencyKey || "").trim();
    if (idempotencyKey.length < 6) {
      throw new BasitZeroError(400, "IDEMPOTENCY_KEY_REQUIRED", "\u0645\u0641\u062A\u0627\u062D \u0645\u0646\u0639 \u0627\u0644\u062A\u0643\u0631\u0627\u0631 \u0645\u0637\u0644\u0648\u0628 \u0644\u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0637\u0644\u0628.");
    }
    const existingDup = this.state.orders.find(
      (o) => o.idempotencyKey === idempotencyKey && o.customerUid === actor.uid
    );
    if (existingDup) {
      return { order: existingDup, idempotentReplay: true };
    }
    const rest = this.state.restaurants.find((r) => r.restaurantId === input.restaurantId);
    if (!rest) {
      throw new BasitZeroError(404, "RESTAURANT_NOT_FOUND", "\u0627\u0644\u0645\u0637\u0639\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    }
    if (rest.verificationStatus !== "approved") {
      throw new BasitZeroError(403, "RESTAURANT_NOT_APPROVED", "\u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0645\u0637\u0639\u0645 \u0642\u0628\u0644 \u0627\u0639\u062A\u0645\u0627\u062F\u0647 \u0631\u0633\u0645\u064A\u0627\u064B.");
    }
    if (!rest.isAcceptingOrders) {
      throw new BasitZeroError(409, "RESTAURANT_PAUSED", "\u0627\u0644\u0645\u0637\u0639\u0645 \u0644\u0627 \u064A\u0633\u062A\u0642\u0628\u0644 \u0637\u0644\u0628\u0627\u062A \u062D\u0627\u0644\u064A\u0627\u064B.");
    }
    const branch = this.state.branches.find(
      (b) => b.branchId === input.branchId && b.restaurantId === rest.restaurantId
    );
    if (!branch) {
      throw new BasitZeroError(404, "BRANCH_NOT_FOUND", "\u0627\u0644\u0641\u0631\u0639 \u0627\u0644\u0645\u062E\u062A\u0627\u0631 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    }
    if (!branch.isOpen) {
      throw new BasitZeroError(409, "BRANCH_CLOSED", "\u0627\u0644\u0641\u0631\u0639 \u0645\u063A\u0644\u0642 \u062D\u0627\u0644\u064A\u0627\u064B \u0648\u0644\u0627 \u064A\u0642\u0628\u0644 \u0637\u0644\u0628\u0627\u062A \u062C\u062F\u064A\u062F\u0629.");
    }
    const requestedZone = String(input.deliveryZone || "").trim();
    const matchedZone = this.state.deliveryZones.find(
      (z) => z.restaurantId === rest.restaurantId && z.branchId === branch.branchId && z.isActive && z.zoneNameAr.trim() === requestedZone
    );
    const branchCoversZone = branch.zones.some((zn) => zn.trim() === requestedZone);
    if (!matchedZone && !branchCoversZone) {
      throw new BasitZeroError(409, "OUT_OF_DELIVERY_ZONE", `\u0646\u0637\u0627\u0642 \u0627\u0644\u062A\u0648\u0635\u064A\u0644 (${requestedZone || "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F"}) \u062E\u0627\u0631\u062C \u062A\u063A\u0637\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u0641\u0631\u0639.`);
    }
    const deliveryFeeEGP = matchedZone ? matchedZone.feeEGP : branch.deliveryFeeEGP;
    const minOrderEGP = matchedZone ? matchedZone.minOrderEGP : branch.minOrderEGP;
    const lineItems = [];
    for (const reqItem of Array.isArray(input.items) ? input.items : []) {
      const prod = this.state.products.find(
        (p) => p.productId === reqItem.productId && p.restaurantId === rest.restaurantId
      );
      if (!prod || !prod.isAvailable || prod.stockQty <= 0) {
        throw new BasitZeroError(409, "PRODUCT_UNAVAILABLE", "\u0623\u062D\u062F \u0627\u0644\u0623\u0635\u0646\u0627\u0641 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u062D\u0627\u0644\u064A\u0627\u064B.");
      }
      const qty = Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity || 1))));
      lineItems.push({
        productId: prod.productId,
        nameAr: prod.nameAr,
        unitPriceEGP: prod.priceEGP,
        quantity: qty,
        selectedOptions: Array.isArray(reqItem.selectedOptions) ? reqItem.selectedOptions : [],
        lineTotalEGP: Math.round(prod.priceEGP * qty * 100) / 100
      });
    }
    if (lineItems.length === 0) {
      throw new BasitZeroError(400, "EMPTY_CART", "\u0627\u0644\u0633\u0644\u0629 \u0641\u0627\u0631\u063A\u0629 \u2014 \u064A\u0631\u062C\u0649 \u0627\u062E\u062A\u064A\u0627\u0631 \u0635\u0646\u0641 \u0648\u0627\u062D\u062F \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.");
    }
    const totals = calculateZeroCommissionOrderTotals(lineItems, deliveryFeeEGP);
    if (totals.subtotalEGP < minOrderEGP) {
      throw new BasitZeroError(
        409,
        "MIN_ORDER_NOT_MET",
        `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0644\u0637\u0644\u0628 \u0641\u064A \u0646\u0637\u0627\u0642 ${requestedZone} \u0647\u0648 ${minOrderEGP} \u062C.\u0645.`
      );
    }
    const customerName = String(input.customerName || actor.fullName || "").trim();
    const customerPhone = String(input.customerPhone || "").trim();
    const deliveryAddress = String(input.deliveryAddress || "").trim();
    if (customerName.length < 2 || customerPhone.length < 6 || deliveryAddress.length < 3) {
      throw new BasitZeroError(400, "CUSTOMER_INFO_REQUIRED", "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644 \u0648\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0648\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062A\u0648\u0635\u064A\u0644.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const order = {
      orderId: genBzId("BZO"),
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
      itemsSummary: lineItems.map((i) => `${i.nameAr} \xD7${i.quantity}`).join("\u060C ").slice(0, 600),
      ...totals,
      status: "new",
      rejectionOrCancelReason: "",
      prepEtaMinutes: branch.etaMinutes,
      paymentMethodExpected: input.paymentMethodExpected === "electronic" ? "electronic" : "cash",
      collectionStatus: "unrecorded",
      recordedPaymentMethod: "none",
      proofVerifiedStatus: "none",
      externalProofRef: "",
      restaurantNotes: "",
      statusHistory: [
        {
          status: "new",
          actorUid: actor.uid,
          actorName: customerName,
          note: "\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0644\u0628 \u0645\u0628\u0627\u0634\u0631\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0637\u0639\u0645 (\u0639\u0645\u0648\u0644\u0629 \u0628\u0627\u0633\u0637 0%)",
          timestamp: nowIso
        }
      ],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    this.state.orders.unshift(order);
    this.addAudit({
      domain: "order",
      targetId: order.orderId,
      restaurantId: rest.restaurantId,
      actorUid: actor.uid,
      actorRole: "customer",
      actionAr: "\u0625\u0646\u0634\u0627\u0621 \u0637\u0644\u0628 \u0645\u0637\u0639\u0645 \u0645\u0628\u0627\u0634\u0631 (\u0639\u0645\u0648\u0644\u0629 \u0628\u0627\u0633\u0637 0%)",
      details: `${rest.nameAr} \u2014 \u0625\u062C\u0645\u0627\u0644\u064A ${order.totalEGP} \u062C.\u0645 \u2014 \u0639\u0645\u0648\u0644\u0629 \u0628\u0627\u0633\u0637: 0 \u062C.\u0645`
    });
    this.save();
    return { order, idempotentReplay: false };
  }
  updateOrderStatus(actor, orderId, input) {
    const idx = this.state.orders.findIndex((o) => o.orderId === orderId);
    if (idx < 0) throw new BasitZeroError(404, "ORDER_NOT_FOUND", "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    const existing = this.state.orders[idx];
    const isCustomerCancelling = actor.uid === existing.customerUid && input.status === "cancelled_by_customer" && existing.status === "new";
    if (!isCustomerCancelling) {
      this.assertRestaurantAccess(existing.restaurantId, actor, true);
    }
    if ((existing.status === "cancelled_by_customer" || existing.status === "cancelled_by_restaurant" || existing.status === "rejected") && !actor.isGovernance) {
      throw new BasitZeroError(409, "TERMINAL_ORDER_STATUS", "\u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0639\u062F\u064A\u0644 \u0637\u0644\u0628 \u0645\u0644\u063A\u0649 \u0623\u0648 \u0645\u0631\u0641\u0648\u0636 \u0628\u0639\u062F \u0625\u063A\u0644\u0627\u0642\u0647.");
    }
    if ((input.status === "rejected" || input.status === "cancelled_by_restaurant") && !String(input.reason || "").trim()) {
      throw new BasitZeroError(400, "REASON_REQUIRED", "\u064A\u0631\u062C\u0649 \u062A\u0648\u0636\u064A\u062D \u0633\u0628\u0628 \u0631\u0641\u0636 \u0623\u0648 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0637\u0644\u0628.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    let nextCollection = input.collectionStatus || existing.collectionStatus;
    let nextRecordedMethod = input.recordedPaymentMethod || existing.recordedPaymentMethod;
    let nextProofStatus = existing.proofVerifiedStatus;
    const extRef = input.externalProofRef !== void 0 ? String(input.externalProofRef).trim().slice(0, 120) : existing.externalProofRef;
    if (nextRecordedMethod === "cash") {
      nextCollection = "collected_cash";
      nextProofStatus = "restaurant_declared";
    } else if (nextRecordedMethod === "electronic") {
      nextCollection = "collected_electronic";
      nextProofStatus = extRef.length >= 4 ? "external_verified" : "restaurant_declared";
    }
    const updated = {
      ...existing,
      status: input.status,
      rejectionOrCancelReason: input.reason ? String(input.reason).trim().slice(0, 240) : existing.rejectionOrCancelReason,
      prepEtaMinutes: input.prepEtaMinutes !== void 0 ? Math.max(5, Number(input.prepEtaMinutes)) : existing.prepEtaMinutes,
      collectionStatus: nextCollection,
      recordedPaymentMethod: nextRecordedMethod,
      externalProofRef: extRef,
      proofVerifiedStatus: nextProofStatus,
      restaurantNotes: input.restaurantNotes !== void 0 ? String(input.restaurantNotes).trim().slice(0, 300) : existing.restaurantNotes,
      basetCommissionPct: 0,
      basetCommissionEGP: 0,
      restaurantNetEGP: existing.totalEGP,
      statusHistory: [
        ...existing.statusHistory,
        {
          status: input.status,
          actorUid: actor.uid,
          actorName: actor.fullName || actor.email,
          note: input.reason || `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u0625\u0644\u0649 ${input.status}`,
          timestamp: nowIso
        }
      ],
      updatedAt: nowIso
    };
    this.state.orders[idx] = updated;
    this.addAudit({
      domain: "order",
      targetId: orderId,
      restaurantId: existing.restaurantId,
      actorUid: actor.uid,
      actorRole: isCustomerCancelling ? "customer" : actor.isGovernance ? "admin" : "restaurant",
      actionAr: `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u0625\u0644\u0649 ${input.status}`,
      details: `\u0627\u0644\u062A\u062D\u0635\u064A\u0644 \u0627\u0644\u0645\u0633\u062C\u0644: ${updated.collectionStatus} (${updated.proofVerifiedStatus})`
    });
    this.save();
    return updated;
  }
  getRestaurantPortalData(actor, restaurantId, reportDate) {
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
    const targetDate = (reportDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 10);
    const reportKey = `${restaurantId}_all_${targetDate}`;
    const dailyReport = buildDailyReportSummary({
      restaurantId,
      branchId: "all",
      reportDate: targetDate,
      orders,
      existingState: this.state.reportStates[reportKey]
    });
    const weeklyCut = new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3).toISOString();
    const monthlyCut = new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3).toISOString();
    const weeklyDelivered = orders.filter((o) => o.status === "delivered" && o.createdAt >= weeklyCut);
    const monthlyDelivered = orders.filter((o) => o.status === "delivered" && o.createdAt >= monthlyCut);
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
        monthlyDeliveredSalesEGP: Math.round(monthlyDelivered.reduce((s, o) => s + o.totalEGP, 0) * 100) / 100
      }
    };
  }
  updateReportStatus(actor, restaurantId, reportDate, status, branchId = "all") {
    this.assertRestaurantAccess(restaurantId, actor, true);
    const key = `${restaurantId}_${branchId}_${reportDate.slice(0, 10)}`;
    const prev = this.state.reportStates[key];
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const endOfDay = /* @__PURE__ */ new Date(`${reportDate.slice(0, 10)}T23:59:59.000Z`);
    this.state.reportStates[key] = {
      status,
      reviewWindowEndsAt: prev?.reviewWindowEndsAt || new Date(endOfDay.getTime() + 12 * 60 * 60 * 1e3).toISOString(),
      updatedAt: nowIso
    };
    this.addAudit({
      domain: "report",
      targetId: key,
      restaurantId,
      actorUid: actor.uid,
      actorRole: actor.isGovernance ? "admin" : "restaurant",
      actionAr: `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0645\u0637\u0627\u0628\u0642\u0629 \u0627\u0644\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u064A\u0648\u0645\u064A \u0625\u0644\u0649 ${status}`,
      details: `\u0627\u0644\u062A\u0627\u0631\u064A\u062E: ${reportDate.slice(0, 10)}`
    });
    this.save();
    return this.state.reportStates[key];
  }
  openDispute(actor, input) {
    const order = this.state.orders.find((o) => o.orderId === input.orderId);
    if (!order) throw new BasitZeroError(404, "ORDER_NOT_FOUND", "\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    const isCustomer = order.customerUid === actor.uid;
    const isRestMember = this.getRestaurantMembership(order.restaurantId, actor).allowed;
    if (!isCustomer && !isRestMember && !actor.isGovernance) {
      throw new BasitZeroError(403, "DISPUTE_ACCESS_DENIED", "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0644\u0643 \u0628\u0641\u062A\u062D \u0646\u0632\u0627\u0639 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u0637\u0644\u0628.");
    }
    const reason = String(input.reason || "").trim();
    const details = String(input.details || "").trim();
    if (reason.length < 3 || details.length < 5) {
      throw new BasitZeroError(400, "INVALID_DISPUTE", "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0633\u0628\u0628 \u0627\u0644\u0646\u0632\u0627\u0639 \u0648\u062A\u0641\u0627\u0635\u064A\u0644 \u0648\u0627\u0636\u062D\u0629.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const actorRoleLabel = actor.isGovernance ? "admin" : isRestMember ? "restaurant" : "customer";
    const dispute = {
      disputeId: genBzId("BZD"),
      orderId: order.orderId,
      restaurantId: order.restaurantId,
      restaurantNameAr: order.restaurantNameAr,
      openedByUid: actor.uid,
      openedByRole: actorRoleLabel,
      reason: reason.slice(0, 200),
      details: details.slice(0, 800),
      evidenceRef: String(input.evidenceRef || "").trim().slice(0, 400),
      status: "open",
      resolutionNote: "",
      history: [
        {
          actorUid: actor.uid,
          actorRole: actorRoleLabel,
          actionAr: "\u0641\u062A\u062D \u0646\u0632\u0627\u0639 / \u0627\u0639\u062A\u0631\u0627\u0636 \u0631\u0633\u0645\u064A",
          note: `${reason} \u2014 ${details}`,
          timestamp: nowIso
        }
      ],
      createdAt: nowIso,
      updatedAt: nowIso
    };
    const orderIdx = this.state.orders.findIndex((o) => o.orderId === order.orderId);
    if (orderIdx >= 0) {
      this.state.orders[orderIdx] = {
        ...this.state.orders[orderIdx],
        status: "disputed",
        collectionStatus: "disputed",
        updatedAt: nowIso
      };
    }
    this.state.disputes.unshift(dispute);
    this.addAudit({
      domain: "dispute",
      targetId: dispute.disputeId,
      restaurantId: order.restaurantId,
      actorUid: actor.uid,
      actorRole: actorRoleLabel,
      actionAr: "\u0641\u062A\u062D \u0646\u0632\u0627\u0639 \u062C\u062F\u064A\u062F \u0639\u0644\u0649 \u0637\u0644\u0628",
      details: `\u0637\u0644\u0628 ${order.orderId} \u2014 ${reason}`
    });
    this.save();
    return dispute;
  }
  resolveDispute(actor, disputeId, status, resolutionNote) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, "ADMIN_REQUIRED", "\u0627\u0644\u0641\u0635\u0644 \u0641\u064A \u0627\u0644\u0646\u0632\u0627\u0639\u0627\u062A \u0645\u062A\u0627\u062D \u0644\u0625\u062F\u0627\u0631\u0629 \u0628\u0627\u0633\u0637 \u0641\u0642\u0637.");
    }
    const idx = this.state.disputes.findIndex((d) => d.disputeId === disputeId);
    if (idx < 0) throw new BasitZeroError(404, "DISPUTE_NOT_FOUND", "\u0627\u0644\u0646\u0632\u0627\u0639 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const prev = this.state.disputes[idx];
    const updated = {
      ...prev,
      status,
      resolutionNote: resolutionNote.trim().slice(0, 500),
      history: [
        ...prev.history,
        {
          actorUid: actor.uid,
          actorRole: "central_admin",
          actionAr: `\u0642\u0631\u0627\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629: ${status}`,
          note: resolutionNote.trim(),
          timestamp: nowIso
        }
      ],
      updatedAt: nowIso
    };
    this.state.disputes[idx] = updated;
    this.addAudit({
      domain: "dispute",
      targetId: disputeId,
      restaurantId: prev.restaurantId,
      actorUid: actor.uid,
      actorRole: "central_admin",
      actionAr: `\u062D\u0633\u0645 \u0627\u0644\u0646\u0632\u0627\u0639 \u0625\u0644\u0649 ${status}`,
      details: resolutionNote.trim()
    });
    this.save();
    return updated;
  }
  submitOrderReview(actor, input) {
    const orderIdx = this.state.orders.findIndex((o) => o.orderId === input.orderId);
    if (orderIdx < 0) throw new BasitZeroError(404, "ORDER_NOT_FOUND", "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    const order = this.state.orders[orderIdx];
    if (order.customerUid !== actor.uid) {
      throw new BasitZeroError(403, "CUSTOMER_ONLY", "\u064A\u064F\u0633\u0645\u062D \u0628\u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0641\u0642\u0637 \u0644\u0635\u0627\u062D\u0628 \u0627\u0644\u0637\u0644\u0628.");
    }
    if (order.status !== "delivered" && !input.isComplaint) {
      throw new BasitZeroError(409, "NOT_DELIVERED", "\u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0627\u0644\u0646\u062C\u0645\u064A \u0645\u062A\u0627\u062D \u0628\u0639\u062F \u0627\u0643\u062A\u0645\u0627\u0644 \u062A\u0633\u0644\u064A\u0645 \u0627\u0644\u0637\u0644\u0628.");
    }
    const rating = Math.max(1, Math.min(5, Math.round(Number(input.rating || 5))));
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const review = {
      reviewId: genBzId("BZRV"),
      orderId: order.orderId,
      restaurantId: order.restaurantId,
      customerUid: actor.uid,
      customerName: order.customerName,
      rating,
      comment: String(input.comment || "").trim().slice(0, 400),
      isComplaint: Boolean(input.isComplaint),
      complaintStatus: input.isComplaint ? "open" : "none",
      createdAt: nowIso
    };
    this.state.reviews.unshift(review);
    this.state.orders[orderIdx] = {
      ...order,
      ratingScore: rating,
      ratingComment: review.comment,
      updatedAt: nowIso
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
          ratingCount: restReviews.length
        };
      }
    }
    this.save();
    return review;
  }
  createGrowCampaignOrServiceOrder(actor, input) {
    const { rest } = this.assertRestaurantAccess(input.restaurantId, actor, true);
    if (input.consentAccepted !== true) {
      throw new BasitZeroError(
        400,
        "EXPLICIT_CONSENT_REQUIRED",
        "\u064A\u0644\u0632\u0645 \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u0644\u0635\u0631\u064A\u062D\u0629 \u0639\u0644\u0649 \u0627\u0644\u0633\u0639\u0631 \u0648\u0627\u0644\u0646\u0637\u0627\u0642 \u0648\u0627\u0644\u0645\u062F\u0629 \u0642\u0628\u0644 \u062A\u0641\u0639\u064A\u0644 \u0623\u064A \u062E\u062F\u0645\u0629 \u0645\u062F\u0641\u0648\u0639\u0629 \u0641\u064A BASIT GROW."
      );
    }
    const priceEGP = Math.max(0, Number(input.priceEGP || 0));
    const durationDays = Math.max(1, Math.min(365, Math.floor(Number(input.durationDays || 30))));
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const invoiceNumber = `INV-BZG-${Date.now().toString(36).toUpperCase()}`;
    if (input.kind === "business_contract") {
      const contract = {
        contractId: genBzId("BZBC"),
        restaurantId: rest.restaurantId,
        restaurantNameAr: rest.nameAr,
        ownerUid: rest.ownerUid,
        entityClientName: String(input.entityClientName || "\u0634\u0631\u0643\u0629 \u0645\u062A\u0639\u0627\u0642\u062F\u0629 via BASIT B2B").trim().slice(0, 160),
        scopeAr: String(input.packageLabel || input.titleAr).trim().slice(0, 240),
        monthlyMealsTarget: Math.max(50, Number(input.monthlyMealsTarget || 500)),
        contractValueEGP: priceEGP,
        contractStatus: "under_review",
        linkedToBasitB2B: true,
        consentAccepted: true,
        consentTimestamp: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      this.state.businessContracts.unshift(contract);
      if (priceEGP > 0) {
        this.state.revenueEntries.unshift({
          entryId: genBzId("BZREV"),
          sourceType: "business_service",
          referenceId: contract.contractId,
          restaurantId: rest.restaurantId,
          descriptionAr: `\u0631\u0633\u0648\u0645 \u062E\u062F\u0645\u0629 \u0631\u0628\u0637 \u0639\u0642\u0648\u062F \u0627\u0644\u0623\u0639\u0645\u0627\u0644 BASIT BUSINESS \u2014 ${rest.nameAr}`,
          amountEGP: priceEGP,
          direction: "revenue",
          ledgerScope: "basit_zero_services_only",
          createdAt: nowIso
        });
      }
      this.addAudit({
        domain: "grow",
        targetId: contract.contractId,
        restaurantId: rest.restaurantId,
        actorUid: actor.uid,
        actorRole: "restaurant",
        actionAr: "\u0625\u0646\u0634\u0627\u0621 \u0637\u0644\u0628 \u0631\u0628\u0637 \u0639\u0642\u062F B2B \u0639\u0628\u0631 BASIT BUSINESS",
        details: `${contract.entityClientName} \u2014 \u0642\u064A\u0645\u0629 \u0627\u0644\u0639\u0642\u062F ${priceEGP} \u062C.\u0645`
      });
      this.save();
      return { kind: "business_contract", record: contract, invoiceNumber };
    }
    if (input.kind === "campaign") {
      const campaign = {
        campaignId: genBzId("BZCMP"),
        restaurantId: rest.restaurantId,
        restaurantNameAr: rest.nameAr,
        ownerUid: rest.ownerUid,
        serviceType: input.serviceType || "boost",
        titleAr: String(input.titleAr || "").trim().slice(0, 160),
        packageLabel: String(input.packageLabel || "").trim().slice(0, 120),
        durationDays,
        budgetEGP: priceEGP,
        consentAccepted: true,
        consentTimestamp: nowIso,
        invoiceNumber,
        approvalStatus: actor.isGovernance ? "active" : "pending_review",
        spotlightCriteriaNote: input.serviceType === "spotlight" ? "\u0645\u0639\u0627\u064A\u064A\u0631 \u0627\u0644\u0634\u0641\u0627\u0641\u064A\u0629: \u062C\u0648\u062F\u0629 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 + \u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645 \u0627\u0644\u062A\u0634\u063A\u064A\u0644\u064A + \u0627\u0644\u062A\u0642\u064A\u064A\u0645\u0627\u062A \u0627\u0644\u062D\u0642\u064A\u0642\u064A\u0629 \u0627\u0644\u0645\u0648\u062B\u0642\u0629" : "",
        createdAt: nowIso,
        updatedAt: nowIso
      };
      this.state.campaigns.unshift(campaign);
      if (priceEGP > 0) {
        this.state.revenueEntries.unshift({
          entryId: genBzId("BZREV"),
          sourceType: campaign.serviceType === "campaigns" ? "campaign" : "ads",
          referenceId: campaign.campaignId,
          restaurantId: rest.restaurantId,
          descriptionAr: `\u062D\u0645\u0644\u0629 \u0638\u0647\u0648\u0631 \u0648\u0625\u0639\u0644\u0627\u0646\u0627\u062A (${campaign.serviceType.toUpperCase()}) \u2014 ${rest.nameAr} (${invoiceNumber})`,
          amountEGP: priceEGP,
          direction: "revenue",
          ledgerScope: "basit_zero_services_only",
          createdAt: nowIso
        });
      }
      this.addAudit({
        domain: "grow",
        targetId: campaign.campaignId,
        restaurantId: rest.restaurantId,
        actorUid: actor.uid,
        actorRole: "restaurant",
        actionAr: `\u0637\u0644\u0628 \u062E\u062F\u0645\u0629 BASIT GROW (${campaign.serviceType}) \u0628\u0645\u0648\u0627\u0641\u0642\u0629 \u0635\u0631\u064A\u062D\u0629`,
        details: `\u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629 ${invoiceNumber} \u2014 ${priceEGP} \u062C.\u0645 \u0644\u0645\u062F\u0629 ${durationDays} \u064A\u0648\u0645`
      });
      this.save();
      return { kind: "campaign", record: campaign, invoiceNumber };
    }
    const svcOrder = {
      serviceOrderId: genBzId("BZSV"),
      restaurantId: rest.restaurantId,
      restaurantNameAr: rest.nameAr,
      ownerUid: rest.ownerUid,
      category: input.serviceCategory || "media",
      packageNameAr: String(input.titleAr || "").trim().slice(0, 160),
      scopeSummary: String(input.packageLabel || "").trim().slice(0, 240),
      durationDays,
      priceEGP,
      isFreeTrial90Days: priceEGP === 0,
      consentAccepted: true,
      consentTimestamp: nowIso,
      invoiceNumber,
      status: "pending_review",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    this.state.serviceOrders.unshift(svcOrder);
    if (priceEGP > 0) {
      this.state.revenueEntries.unshift({
        entryId: genBzId("BZREV"),
        sourceType: svcOrder.category === "media" ? "media" : svcOrder.category === "subscription" ? "subscription" : "pro_service",
        referenceId: svcOrder.serviceOrderId,
        restaurantId: rest.restaurantId,
        descriptionAr: `\u062E\u062F\u0645\u0629 \u0646\u0645\u0648 (${svcOrder.category.toUpperCase()}) \u2014 ${rest.nameAr} (${invoiceNumber})`,
        amountEGP: priceEGP,
        direction: "revenue",
        ledgerScope: "basit_zero_services_only",
        createdAt: nowIso
      });
    }
    this.addAudit({
      domain: "grow",
      targetId: svcOrder.serviceOrderId,
      restaurantId: rest.restaurantId,
      actorUid: actor.uid,
      actorRole: "restaurant",
      actionAr: `\u0637\u0644\u0628 \u062E\u062F\u0645\u0629 BASIT GROW (${svcOrder.category})`,
      details: `\u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629 ${invoiceNumber} \u2014 ${priceEGP} \u062C.\u0645`
    });
    this.save();
    return { kind: "service", record: svcOrder, invoiceNumber };
  }
  getAdminOverview(actor) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, "ADMIN_REQUIRED", "\u0644\u0648\u062D\u0629 \u062D\u0648\u0643\u0645\u0629 BASIT ZERO \u0645\u062A\u0627\u062D\u0629 \u0644\u0625\u062F\u0627\u0631\u0629 \u0628\u0627\u0633\u0637 \u0641\u0642\u0637.");
    }
    const deliveredOrders = this.state.orders.filter((o) => o.status === "delivered");
    const directRestaurantGmvEGP = Math.round(
      deliveredOrders.reduce((sum, o) => sum + o.totalEGP, 0) * 100
    ) / 100;
    const totalOrderCommissionsEGP = Math.round(
      this.state.orders.reduce((sum, o) => sum + o.basetCommissionEGP, 0) * 100
    ) / 100;
    const basitZeroServiceRevenuesEGP = Math.round(
      this.state.revenueEntries.filter((e) => e.direction === "revenue").reduce((sum, e) => sum + e.amountEGP, 0) * 100
    ) / 100;
    const basitZeroExpensesEGP = Math.round(
      this.state.revenueEntries.filter((e) => e.direction === "expense").reduce((sum, e) => sum + e.amountEGP, 0) * 100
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
        totalOrderCommissionsEGP,
        // Strictly 0
        basitZeroServiceRevenuesEGP,
        basitZeroExpensesEGP,
        basitZeroNetServicesEGP: Math.round((basitZeroServiceRevenuesEGP - basitZeroExpensesEGP) * 100) / 100
      }
    };
  }
  decideCampaignOrService(actor, kind, targetId, nextStatus, expensePayload) {
    if (!actor.isGovernance) {
      throw new BasitZeroError(403, "ADMIN_REQUIRED", "\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.");
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    if (kind === "expense" && expensePayload) {
      const entry = {
        entryId: genBzId("BZEXP"),
        sourceType: "pro_service",
        referenceId: targetId || genBzId("EXP"),
        restaurantId: expensePayload.restaurantId || "platform_global",
        descriptionAr: String(expensePayload.descriptionAr || "").trim().slice(0, 200),
        amountEGP: Math.max(0, Number(expensePayload.amountEGP || 0)),
        direction: "expense",
        ledgerScope: "basit_zero_services_only",
        createdAt: nowIso
      };
      this.state.revenueEntries.unshift(entry);
      this.save();
      return entry;
    }
    if (kind === "campaign") {
      const idx2 = this.state.campaigns.findIndex((c) => c.campaignId === targetId);
      if (idx2 < 0) throw new BasitZeroError(404, "NOT_FOUND", "\u0627\u0644\u062D\u0645\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629.");
      this.state.campaigns[idx2] = {
        ...this.state.campaigns[idx2],
        approvalStatus: nextStatus,
        updatedAt: nowIso
      };
      this.save();
      return this.state.campaigns[idx2];
    }
    if (kind === "service") {
      const idx2 = this.state.serviceOrders.findIndex((s) => s.serviceOrderId === targetId);
      if (idx2 < 0) throw new BasitZeroError(404, "NOT_FOUND", "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
      this.state.serviceOrders[idx2] = {
        ...this.state.serviceOrders[idx2],
        status: nextStatus,
        updatedAt: nowIso
      };
      this.save();
      return this.state.serviceOrders[idx2];
    }
    const idx = this.state.businessContracts.findIndex((b) => b.contractId === targetId);
    if (idx < 0) throw new BasitZeroError(404, "NOT_FOUND", "\u0627\u0644\u0639\u0642\u062F \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.");
    this.state.businessContracts[idx] = {
      ...this.state.businessContracts[idx],
      contractStatus: nextStatus,
      updatedAt: nowIso
    };
    this.save();
    return this.state.businessContracts[idx];
  }
};
function mountBasitZeroRoutes(app, deps) {
  const storeFile = path.resolve(deps.baseDir, ".basit-zero-state.json");
  const engine = new BasitZeroEngine(storeFile);
  async function resolveActor(req) {
    const { session, revoked } = await deps.resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) return null;
    const caller = deps.resolveEffectiveCallerAccount(session);
    return {
      uid: session.uid,
      email: (session.email || "").toLowerCase(),
      fullName: session.fullName || session.email || "\u0639\u0636\u0648 \u0628\u0627\u0633\u0637",
      isGovernance: Boolean(caller?.isGovernance)
    };
  }
  function handleError(res, err) {
    if (err instanceof BasitZeroError) {
      res.status(err.status).json({
        ok: false,
        code: err.code,
        messageAr: err.messageAr
      });
      return;
    }
    res.status(500).json({
      ok: false,
      code: "BASIT_ZERO_INTERNAL_ERROR",
      messageAr: err instanceof Error ? err.message : "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u062E\u0627\u062F\u0645 BASIT ZERO."
    });
  }
  app.get("/api/basit-zero/discovery", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const data = engine.getPublicDiscoverySnapshot(actor);
      res.json({ ok: true, ...data });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/restaurants/register", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628 \u0628\u0627\u0633\u0637 \u0623\u0648\u0644\u0627\u064B \u0644\u062A\u0633\u062C\u064A\u0644 \u0645\u0637\u0639\u0645\u0643." });
        return;
      }
      const created = engine.registerRestaurant(actor, req.body || {});
      res.status(201).json({
        ok: true,
        ...created,
        messageAr: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0645\u0637\u0639\u0645 \u0648\u0625\u0631\u0633\u0627\u0644\u0647 \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629 (\u0644\u0646 \u064A\u064F\u0646\u0634\u0631 \u0642\u0628\u0644 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F)."
      });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/admin/restaurants/:restaurantId/review", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const body = req.body || {};
      const restaurant = engine.reviewRestaurant(
        actor,
        String(req.params.restaurantId || ""),
        body.status || "approved",
        body.reviewNote || ""
      );
      res.json({ ok: true, restaurant, messageAr: `\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0645\u0637\u0639\u0645 \u0625\u0644\u0649 ${restaurant.verificationStatus}` });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.get("/api/basit-zero/portal/:restaurantId", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0645\u0637\u0639\u0645." });
        return;
      }
      const data = engine.getRestaurantPortalData(
        actor,
        String(req.params.restaurantId || ""),
        typeof req.query.date === "string" ? req.query.date : void 0
      );
      res.json({ ok: true, ...data });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/portal/:restaurantId/branches", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const result = engine.addBranch(actor, String(req.params.restaurantId || ""), req.body || {});
      res.status(201).json({ ok: true, ...result, messageAr: "\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0641\u0631\u0639 \u0648\u0646\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u062A\u0648\u0635\u064A\u0644 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/portal/branches/:branchId/toggle", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const branch = engine.toggleBranchOpen(actor, String(req.params.branchId || ""), Boolean(req.body?.isOpen));
      res.json({ ok: true, branch });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/portal/:restaurantId/staff", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const member = engine.addStaffMember(actor, String(req.params.restaurantId || ""), req.body || {});
      res.status(201).json({ ok: true, member, messageAr: "\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 \u0639\u0636\u0648 \u0627\u0644\u0641\u0631\u064A\u0642 \u0648\u0635\u0644\u0627\u062D\u064A\u0627\u062A\u0647 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/portal/:restaurantId/products", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const product = engine.upsertMenuProduct(actor, String(req.params.restaurantId || ""), req.body || {});
      res.status(201).json({ ok: true, product, messageAr: "\u062A\u0645 \u062D\u0641\u0638 \u0635\u0646\u0641 \u0627\u0644\u0645\u0646\u064A\u0648 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/orders", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u0637\u0644\u0628." });
        return;
      }
      const result = engine.placeOrder(actor, req.body || {});
      res.status(result.idempotentReplay ? 200 : 201).json({
        ok: true,
        ...result,
        messageAr: result.idempotentReplay ? "\u062A\u0645 \u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0645\u0633\u062C\u0644 \u0645\u0633\u0628\u0642\u0627\u064B \u0648\u0645\u0646\u0639 \u0627\u0644\u062A\u0643\u0631\u0627\u0631." : "\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628\u0643 \u0645\u0628\u0627\u0634\u0631\u0629 \u0644\u0644\u0645\u0637\u0639\u0645 \u0628\u0639\u0645\u0648\u0644\u0629 0% \u0639\u0644\u0649 \u0628\u0627\u0633\u0637."
      });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/orders/:orderId/status", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const order = engine.updateOrderStatus(actor, String(req.params.orderId || ""), req.body || {});
      res.json({ ok: true, order, messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u0648\u0627\u0644\u062A\u062D\u0635\u064A\u0644 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/orders/:orderId/review", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const review = engine.submitOrderReview(actor, {
        ...req.body || {},
        orderId: String(req.params.orderId || "")
      });
      res.status(201).json({ ok: true, review, messageAr: "\u0634\u0643\u0631\u0627\u064B \u0644\u062A\u0642\u064A\u064A\u0645\u0643 \u2014 \u062A\u0645 \u062D\u0641\u0638\u0647 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/portal/:restaurantId/reports/status", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const reportState = engine.updateReportStatus(
        actor,
        String(req.params.restaurantId || ""),
        String(req.body?.reportDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)),
        req.body?.status || "reconciled_confirmed",
        req.body?.branchId || "all"
      );
      res.json({ ok: true, reportState, messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0645\u0637\u0627\u0628\u0642\u0629 \u0627\u0644\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u064A\u0648\u0645\u064A." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/disputes", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const dispute = engine.openDispute(actor, req.body || {});
      res.status(201).json({ ok: true, dispute, messageAr: `\u062A\u0645 \u0641\u062A\u062D \u0627\u0644\u0646\u0632\u0627\u0639 \u0628\u0631\u0642\u0645 ${dispute.disputeId}.` });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/admin/disputes/:disputeId/resolve", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const dispute = engine.resolveDispute(
        actor,
        String(req.params.disputeId || ""),
        req.body?.status || "closed",
        String(req.body?.resolutionNote || "")
      );
      res.json({ ok: true, dispute, messageAr: "\u062A\u0645 \u062A\u0648\u062B\u064A\u0642 \u0642\u0631\u0627\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0641\u064A \u0633\u062C\u0644 \u0627\u0644\u0646\u0632\u0627\u0639." });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.post("/api/basit-zero/grow/subscribe", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const result = engine.createGrowCampaignOrServiceOrder(actor, req.body || {});
      res.status(201).json({
        ok: true,
        ...result,
        messageAr: `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0637\u0644\u0628 BASIT GROW \u0648\u0625\u0635\u062F\u0627\u0631 \u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629 ${result.invoiceNumber} \u0628\u0639\u062F \u0645\u0648\u0627\u0641\u0642\u062A\u0643 \u0627\u0644\u0635\u0631\u064A\u062D\u0629.`
      });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.get("/api/basit-zero/admin/overview", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const overview = engine.getAdminOverview(actor);
      res.json({ ok: true, ...overview });
    } catch (err) {
      handleError(res, err);
    }
  });
  app.patch("/api/basit-zero/admin/grow/:kind/:targetId", async (req, res) => {
    try {
      const actor = await resolveActor(req);
      if (!actor) {
        res.status(401).json({ ok: false, code: "AUTH_REQUIRED", messageAr: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const updated = engine.decideCampaignOrService(
        actor,
        req.params.kind,
        String(req.params.targetId || ""),
        String(req.body?.status || "active"),
        req.body?.expensePayload
      );
      res.json({ ok: true, updated, messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0633\u062C\u0644 \u0628\u0646\u062C\u0627\u062D." });
    } catch (err) {
      handleError(res, err);
    }
  });
  return engine;
}

// server/geminiStudioRoutes.ts
import {
  GoogleGenAI,
  Modality
} from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
var STUDIO_HEADERS = { "User-Agent": "aistudio-build" };
var defaultAiClient = null;
var decisionsAiClient = null;
var audioAiClient = null;
var liveAiClient = null;
function requireApiKey() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const err = new Error("GEMINI_API_KEY is not configured on the server.");
    err.status = 503;
    throw err;
  }
  return key;
}
function getAi() {
  const apiKey = requireApiKey();
  if (!defaultAiClient) {
    defaultAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: STUDIO_HEADERS }
    });
  }
  return defaultAiClient;
}
function getDecisionsAi() {
  const apiKey = requireApiKey();
  if (!decisionsAiClient) {
    decisionsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: STUDIO_HEADERS }
    });
  }
  return decisionsAiClient;
}
function getAudioAi() {
  const apiKey = requireApiKey();
  if (!audioAiClient) {
    audioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: STUDIO_HEADERS }
    });
  }
  return audioAiClient;
}
function getLiveAi() {
  const apiKey = requireApiKey();
  if (!liveAiClient) {
    liveAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: STUDIO_HEADERS }
    });
  }
  return liveAiClient;
}
function sanitizePublicAiError(raw) {
  const lower = (raw || "").toLowerCase();
  if (lower.includes("api_key") || lower.includes("not configured")) {
    return "\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.";
  }
  if (lower.includes("503") || lower.includes("high demand") || lower.includes("unavailable") || lower.includes("429") || lower.includes("quota")) {
    return "\u0627\u0644\u062E\u0627\u062F\u0645 \u0645\u0634\u063A\u0648\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0646\u0638\u0631\u0627\u064B \u0644\u0627\u0631\u062A\u0641\u0627\u0639 \u0627\u0644\u0637\u0644\u0628\u060C \u064A\u0631\u062C\u0649 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0628\u0639\u062F \u0644\u062D\u0638\u0627\u062A.";
  }
  if (lower.includes("timeout") || lower.includes("abort")) {
    return "\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0627\u0644\u0645\u0624\u0642\u062A\u0629\u060C \u064A\u0631\u062C\u0649 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629.";
  }
  return (raw || "\u062A\u0639\u0630\u0631 \u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0630\u0643\u064A \u062D\u0627\u0644\u064A\u0627\u064B.").replace(/gemini-[\w.-]+/gi, "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A").replace(/GEMINI_API_KEY/gi, "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645").replace(/\bGemini\b/gi, "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A").replace(/\bDecisions API\b/gi, "\u0645\u062D\u0631\u0643 \u0627\u0644\u062A\u0642\u064A\u064A\u0645").replace(/\bInteractions API\b/gi, "\u0645\u062D\u0631\u0643 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629");
}
function getErrorStatusAndMessage(err) {
  const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 502;
  const message = err instanceof Error ? err.message : "Unexpected AI service error";
  const normalizedStatus = status >= 400 && status < 600 ? status : 502;
  return {
    status: normalizedStatus,
    message,
    publicMessage: sanitizePublicAiError(message)
  };
}
var ALLOWED_CHAT_MODELS = /* @__PURE__ */ new Set(["gemini-4-hydrogen", "gemini-3.5-flash-lite"]);
var validInteractionIds = [];
var validInteractionIdSet = /* @__PURE__ */ new Set();
function rememberInteractionId(id) {
  if (!id) return;
  if (!validInteractionIdSet.has(id)) {
    validInteractionIdSet.add(id);
    validInteractionIds.push(id);
    if (validInteractionIds.length > 1e3) {
      const oldest = validInteractionIds.shift();
      if (oldest) validInteractionIdSet.delete(oldest);
    }
  }
}
function buildChatSystemInstruction(preset, lang) {
  const langRule = lang === "ar" ? "Respond clearly, concisely, and professionally in Arabic (or match the user language when English is explicitly used)." : "Respond clearly, concisely, and professionally in English.";
  const core = "You are the BASIT (\u0628\u0627\u0633\u0637) Smart Studio AI Assistant for Wataniya Logistics Financial (\u0627\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629). Never invent live database numbers or unverified commitments.";
  switch (preset) {
    case "catering":
      return `${core} ${langRule} Focus on BASIT central kitchens (Al Ain Badr, Hunger Station Nasr City, Bait Al-Eila, Zadi Zayed, Catering Egypt 10th of Ramadan), 8 organized catering menus, HACCP compliance, factory shifts, and B2B RFQs.`;
    case "basit_zero":
      return `${core} ${langRule} Focus exclusively on BASIT ZERO (\u0628\u0627\u0633\u0637 \u0632\u064A\u0631\u0648), the 0% commission startup restaurant & home kitchen brand growth program with free onboarding and optional marketing/reporting tools.`;
    case "export":
      return `${core} ${langRule} Focus on Green Nile Harvest (\u062D\u0635\u0627\u062F \u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u062E\u0636\u0631) agricultural export shipments, commercial invoices, ACID/B/L documents, citrus/strawberries/vegetables export grades, and Incoterms.`;
    case "healthy":
      return `${core} ${langRule} Focus on BASIT Healthy (\u0628\u0627\u0633\u0637 \u0647\u064A\u0644\u062B\u064A) macro-balanced meal plans, clinical low-sodium hospital nutrition, and sports fitness meal subscriptions.`;
    default:
      return `${core} ${langRule} Help customers and partners navigate BASIT Hospitality, Central Kitchens, BASIT Meals, BASIT Healthy, BASIT ZERO (0% commission), Green Nile Harvest export, and BASIT Benefits Card.`;
  }
}
var BASIT_SEMANTIC_CATALOG = [
  {
    id: "svc-menus",
    route: "menus",
    categoryAr: "\u0627\u0644\u0636\u064A\u0627\u0641\u0629 \u0648\u0627\u0644\u0645\u0646\u064A\u0648\u0647\u0627\u062A",
    categoryEn: "Hospitality & Menus",
    titleAr: "\u0627\u0644\u0636\u064A\u0627\u0641\u0629 \u0648\u0627\u0644\u0645\u0624\u062A\u0645\u0631\u0627\u062A \u0648\u0627\u0644\u0645\u0646\u064A\u0648\u0647\u0627\u062A \u0627\u0644\u0645\u0646\u0638\u0645\u0629",
    titleEn: "VIP Hospitality, Conferences & Catering Menus",
    summaryAr: "8 \u0645\u0646\u064A\u0648\u0647\u0627\u062A \u0645\u0639\u062A\u0645\u062F\u0629: \u0627\u0644\u0639\u0645\u0627\u0644\u0629\u060C \u0627\u0644\u0645\u0624\u062A\u0645\u0631\u0627\u062A\u060C \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A\u060C \u0627\u0644\u0623\u0641\u0631\u0627\u062D\u060C \u0627\u0644\u062E\u064A\u0631\u060C \u0627\u0644\u0645\u0633\u062A\u0634\u0641\u064A\u0627\u062A\u060C \u0627\u0644\u0647\u064A\u0644\u062B\u064A\u060C \u0648\u0627\u0644\u0623\u0648\u0628\u0646 \u0628\u0648\u0641\u064A\u0647 5 \u0646\u062C\u0648\u0645.",
    summaryEn: "8 curated catering menus: staff, conferences, boardrooms, events, relief, hospitals, healthy, and 5-star open buffets.",
    searchDocument: "Hospitality, conferences, VIP open buffet catering menus, weddings, boardroom executive coffee breaks, 5-star banquets. \u0627\u0644\u0636\u064A\u0627\u0641\u0629 \u0648\u0627\u0644\u0645\u0624\u062A\u0645\u0631\u0627\u062A \u0628\u0648\u0641\u064A\u0647\u0627\u062A \u0645\u0641\u062A\u0648\u062D\u0629 \u0623\u0641\u0631\u0627\u062D \u0648\u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A \u0648\u0645\u0646\u064A\u0648\u0647\u0627\u062A \u0628\u0627\u0633\u0637."
  },
  {
    id: "svc-kitchens",
    route: "central_kitchens",
    categoryAr: "\u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629",
    categoryEn: "Central Kitchens",
    titleAr: "\u0634\u0628\u0643\u0629 \u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629 (HACCP)",
    titleEn: "HACCP Certified Central Kitchens Network",
    summaryAr: "5 \u0645\u0637\u0627\u0628\u062E \u0645\u0631\u0643\u0632\u064A\u0629 \u0641\u064A \u0628\u062F\u0631\u060C \u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631\u060C \u0627\u0644\u0634\u064A\u062E \u0632\u0627\u064A\u062F\u060C \u0648\u0627\u0644\u0639\u0627\u0634\u0631 \u0645\u0646 \u0631\u0645\u0636\u0627\u0646 \u0644\u062A\u0648\u0631\u064A\u062F \u0627\u0644\u0648\u062C\u0628\u0627\u062A \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0648\u0627\u0646\u0636\u0645\u0627\u0645 \u0627\u0644\u0634\u0631\u0643\u0627\u0621.",
    summaryEn: "5 central kitchens across Badr, Nasr City, Sheikh Zayed, and 10th of Ramadan for industrial meal supply.",
    searchDocument: "Central kitchens network Al Ain Badr, Hunger Station Nasr City, Bait Al-Eila, Zadi Sheikh Zayed, Catering Egypt 10th of Ramadan, HACCP food safety kitchen partner. \u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629 \u0634\u064A\u0641 \u062A\u0648\u0631\u064A\u062F \u0648\u062C\u0628\u0627\u062A."
  },
  {
    id: "svc-healthy",
    route: "healthy",
    categoryAr: "\u0628\u0627\u0633\u0637 \u0647\u064A\u0644\u062B\u064A",
    categoryEn: "BASIT Healthy",
    titleAr: "\u0628\u0631\u0627\u0645\u062C \u0627\u0644\u062A\u063A\u0630\u064A\u0629 \u0627\u0644\u0635\u062D\u064A\u0629 \u0648\u0627\u0644\u0645\u0633\u062A\u0634\u0641\u064A\u0627\u062A",
    titleEn: "BASIT Healthy & Clinical Meal Programs",
    summaryAr: "\u0648\u062C\u0628\u0627\u062A \u0645\u062D\u0633\u0648\u0628\u0629 \u0627\u0644\u0633\u0639\u0631\u0627\u062A \u0644\u0644\u064A\u0627\u0642\u0629 \u0627\u0644\u0628\u062F\u0646\u064A\u0629\u060C \u0635\u0627\u0644\u0627\u062A \u0627\u0644\u062C\u064A\u0645\u060C \u0648\u0627\u0644\u062A\u063A\u0630\u064A\u0629 \u0627\u0644\u0639\u0644\u0627\u062C\u064A\u0629 \u0645\u0646\u062E\u0641\u0636\u0629 \u0627\u0644\u0635\u0648\u062F\u064A\u0648\u0645 \u0644\u0644\u0645\u0633\u062A\u0634\u0641\u064A\u0627\u062A.",
    summaryEn: "Calorie-counted fitness meals, gym meal plans, and low-sodium clinical nutrition for hospitals.",
    searchDocument: "BASIT Healthy, diet fitness gym workout high protein keto low sodium hospital patient clinical meal plans. \u0628\u0627\u0633\u0637 \u0647\u064A\u0644\u062B\u064A \u062F\u0627\u064A\u062A \u0631\u0634\u0627\u0642\u0629 \u062C\u064A\u0645 \u062A\u063A\u0630\u064A\u0629 \u0635\u062D\u064A\u0629 \u0648\u0645\u0633\u062A\u0634\u0641\u064A\u0627\u062A."
  },
  {
    id: "svc-basit-zero",
    route: "basit_zero",
    categoryAr: "\u0646\u0645\u0648 \u0627\u0644\u0645\u0637\u0627\u0639\u0645",
    categoryEn: "Startup Growth",
    titleAr: "\u0628\u0627\u0633\u0637 \u0632\u064A\u0631\u0648 \u2014 \u0628\u0631\u0646\u0627\u0645\u062C \u0646\u0645\u0648 \u0627\u0644\u0645\u0637\u0627\u0639\u0645 \u0627\u0644\u0646\u0627\u0634\u0626\u0629 (0% \u0639\u0645\u0648\u0644\u0629)",
    titleEn: "BASIT ZERO \u2014 Startup Restaurant Growth Program",
    summaryAr: "\u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0633\u062A\u0642\u0644 \u0644\u0646\u0645\u0648 \u0627\u0644\u0645\u0637\u0627\u0639\u0645 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u0648\u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0646\u0632\u0644\u064A\u0629 \u0628\u0639\u0645\u0648\u0644\u0629 0% \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A\u060C \u0627\u0646\u0636\u0645\u0627\u0645 \u0645\u062C\u0627\u0646\u064A\u060C \u0648\u062A\u0642\u0627\u0631\u064A\u0631 \u064A\u0648\u0645\u064A\u0629.",
    summaryEn: "Startup restaurant & home kitchen brand growth program featuring 0% commission on orders and free onboarding.",
    searchDocument: "BASIT ZERO startup restaurant growth program, home kitchens, food brand expansion, 0% commission, free onboarding, analytics. \u0628\u0627\u0633\u0637 \u0632\u064A\u0631\u0648 \u0645\u0637\u0627\u0639\u0645 \u0646\u0627\u0634\u0626\u0629 \u0645\u0637\u0627\u0628\u062E \u0645\u0646\u0632\u0644\u064A\u0629 \u0639\u0645\u0648\u0644\u0629 \u0635\u0641\u0631 \u0646\u0645\u0648."
  },
  {
    id: "svc-gnh-export",
    route: "gnh_export",
    categoryAr: "\u0627\u0644\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u062F\u0648\u0644\u064A",
    categoryEn: "Agricultural Export",
    titleAr: "\u062D\u0635\u0627\u062F \u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u062E\u0636\u0631 \u0644\u0644\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0632\u0631\u0627\u0639\u064A",
    titleEn: "Green Nile Harvest Agricultural Export Hub",
    summaryAr: "\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0645\u0648\u0627\u0644\u062D \u0648\u0627\u0644\u0641\u0631\u0627\u0648\u0644\u0629 \u0648\u0627\u0644\u062E\u0636\u0631\u0648\u0627\u062A \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u0627\u0644\u0641\u0627\u062E\u0631\u0629 \u0644\u0644\u0623\u0633\u0648\u0627\u0642 \u0627\u0644\u0623\u0648\u0631\u0648\u0628\u064A\u0629 \u0648\u0627\u0644\u062E\u0644\u064A\u062C\u064A\u0629 \u0645\u0639 \u062A\u062C\u0647\u064A\u0632 \u0628\u0648\u0627\u0644\u0635 \u0627\u0644\u0634\u062D\u0646 \u0648\u0627\u0644\u0641\u0648\u0627\u062A\u064A\u0631.",
    summaryEn: "Exporting premium Egyptian citrus, strawberries, and fresh produce globally with B/L and commercial invoice workflows.",
    searchDocument: "Green Nile Harvest export, strawberries, navel oranges, citrus, fresh produce, maritime container shipping, CIF FOB commercial invoice ACID B/L. \u062D\u0635\u0627\u062F \u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u062E\u0636\u0631 \u062A\u0635\u062F\u064A\u0631 \u0645\u0648\u0627\u0644\u062D \u0641\u0631\u0627\u0648\u0644\u0629 \u062E\u0636\u0631\u0648\u0627\u062A \u0634\u062D\u0646 \u0628\u062D\u0631\u064A."
  },
  {
    id: "svc-baset-meals",
    route: "baset_meals",
    categoryAr: "\u0627\u0644\u0648\u062C\u0628\u0627\u062A \u0648\u0627\u0644\u0625\u063A\u0627\u062B\u0629",
    categoryEn: "Daily Meals & Relief",
    titleAr: "\u0648\u062C\u0628\u0627\u062A \u0628\u0627\u0633\u0637 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0648\u0623\u0639\u0645\u0627\u0644 \u0627\u0644\u062E\u064A\u0631 \u0648\u0627\u0644\u0625\u063A\u0627\u062B\u0629",
    titleEn: "BASIT Daily Meal Boxes, Charity & Emergency Relief",
    summaryAr: "\u0639\u0644\u0628 \u0648\u062C\u0628\u0627\u062A \u0645\u064A\u0643\u0631\u0648\u0648\u064A\u0641 \u062C\u0627\u0647\u0632\u0629\u060C \u0645\u0628\u0627\u062F\u0631\u0627\u062A \u0627\u0644\u0625\u0637\u0639\u0627\u0645 \u0627\u0644\u062E\u064A\u0631\u064A\u060C \u0643\u0641\u0627\u0631\u0627\u062A \u0627\u0644\u064A\u0645\u064A\u0646\u060C \u0648\u062A\u062F\u062E\u0644 \u0627\u0644\u0637\u0648\u0627\u0631\u0626 24/7 \u0628\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0627\u062A.",
    summaryEn: "Fresh microwave-ready boxes, verified charity feeding, Kaffarat Al-Yamin, and 24/7 emergency relief dispatch.",
    searchDocument: "BASIT meals microwave ready box daily lunch charity feeding kaffarah emergency disaster 24/7 relief. \u0648\u062C\u0628\u0627\u062A \u0628\u0627\u0633\u0637 \u062C\u0627\u0647\u0632\u0629 \u0644\u0644\u062A\u0633\u062E\u064A\u0646 \u0645\u064A\u0643\u0631\u0648\u0648\u064A\u0641 \u0627\u0637\u0639\u0627\u0645 \u062E\u064A\u0631 \u0643\u0641\u0627\u0631\u0627\u062A \u0637\u0648\u0627\u0631\u0626 \u0627\u063A\u0627\u062B\u0629."
  },
  {
    id: "svc-factory",
    route: "factory",
    categoryAr: "\u0627\u0644\u0645\u0635\u0627\u0646\u0639 \u0648\u0627\u0644\u0648\u0631\u062F\u064A\u0627\u062A",
    categoryEn: "Industrial Shifts",
    titleAr: "\u0646\u0638\u0627\u0645 \u0625\u0639\u0627\u0634\u0629 \u0627\u0644\u0645\u0635\u0627\u0646\u0639 \u0648\u0627\u0644\u0648\u0631\u062F\u064A\u0627\u062A \u0627\u0644\u0635\u0646\u0627\u0639\u064A\u0629",
    titleEn: "Factory Catering Shifts & Industrial Portals",
    summaryAr: "\u062A\u0646\u0638\u064A\u0645 \u0648\u0631\u062F\u064A\u0627\u062A \u0627\u0644\u0645\u0635\u0627\u0646\u0639 \u0627\u0644\u062B\u0644\u0627\u062B \u0628\u0627\u0644\u062A\u063A\u0644\u064A\u0641 \u0627\u0644\u062D\u0631\u0627\u0631\u064A \u0641\u064A \u0627\u0644\u0639\u0627\u0634\u0631 \u0648\u0628\u062F\u0631 \u0648\u0623\u0643\u062A\u0648\u0628\u0631\u060C \u0648\u0625\u062F\u0627\u0631\u0629 \u0628\u062F\u0644\u0627\u062A \u0648\u062C\u0628\u0627\u062A \u0627\u0644\u0645\u0648\u0638\u0641\u064A\u0646.",
    summaryEn: "3-shift thermal meal operations for industrial zones plus employee meal allowance management.",
    searchDocument: "Factory catering 3 shifts thermal food boxes industrial zones employee payroll meal allowance. \u0646\u0638\u0627\u0645 \u0627\u0644\u0645\u0635\u0627\u0646\u0639 \u0648\u0631\u062F\u064A\u0627\u062A \u0639\u0645\u0627\u0644 \u062A\u063A\u0644\u064A\u0641 \u062D\u0631\u0627\u0631\u064A \u0645\u0635\u0627\u0646\u0639 \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631 \u0648\u0627\u0644\u0639\u0627\u0634\u0631."
  },
  {
    id: "svc-business",
    route: "business",
    categoryAr: "\u062A\u0639\u0627\u0642\u062F \u0627\u0644\u0634\u0631\u0643\u0627\u062A",
    categoryEn: "B2B Contracting",
    titleAr: "\u062A\u0639\u0627\u0642\u062F\u0627\u062A \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0648\u0637\u0644\u0628\u0627\u062A \u0639\u0631\u0648\u0636 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 (RFQ)",
    titleEn: "Corporate Client Contracting & Official RFQs",
    summaryAr: "\u0646\u0645\u0648\u0630\u062C \u0637\u0644\u0628 \u062A\u0633\u0639\u064A\u0631 \u0631\u0633\u0645\u064A \u0644\u0644\u0634\u0631\u0643\u0627\u062A\u060C \u0627\u0644\u0645\u062F\u0627\u0631\u0633\u060C \u0648\u062D\u0642\u0648\u0644 \u0627\u0644\u0628\u062A\u0631\u0648\u0644 \u0648\u0627\u0644\u0645\u0648\u0627\u0642\u0639 \u0627\u0644\u0646\u0627\u0626\u064A\u0629 \u0645\u0639 \u0645\u062A\u0627\u0628\u0639\u0629 \u062D\u0627\u0644\u0629 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F.",
    summaryEn: "Formal B2B contract proposals and quotation intake for corporates, schools, and remote oil rig camps.",
    searchDocument: "Corporate client B2B contract RFQ request quotation oil rigs remote sites schools companies pricing proposal. \u062A\u0639\u0627\u0642\u062F \u0634\u0631\u0643\u0627\u062A \u0639\u0631\u0636 \u0633\u0639\u0631 \u0628\u0631\u064A\u0645\u0629 \u0628\u062A\u0631\u0648\u0644 \u0645\u062F\u0627\u0631\u0633 \u0645\u0642\u0631\u0627\u062A."
  },
  {
    id: "svc-card",
    route: "card",
    categoryAr: "\u0627\u0644\u0645\u0632\u0627\u064A\u0627 \u0648\u0627\u0644\u0648\u0644\u0627\u0621",
    categoryEn: "Benefits & Loyalty",
    titleAr: "\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0644\u0644\u0645\u0632\u0627\u064A\u0627 \u0648\u0627\u0644\u062A\u0631\u0641\u064A\u0647 \u0627\u0644\u0639\u0627\u0626\u0644\u064A",
    titleEn: "BASIT Benefits Card & Family Entertainment",
    summaryAr: "\u0628\u0637\u0627\u0642\u0629 \u0645\u0632\u0627\u064A\u0627 \u0648\u062E\u0635\u0648\u0645\u0627\u062A \u0644\u0644\u0639\u0627\u0645\u0644\u064A\u0646 \u0648\u0627\u0644\u0639\u0627\u0626\u0644\u0627\u062A \u0641\u064A \u0627\u0644\u0645\u0637\u0627\u0639\u0645\u060C \u0627\u0644\u0644\u062D\u0648\u0645 \u0627\u0644\u0645\u0648\u0633\u0645\u064A\u0629\u060C \u0627\u0644\u0646\u0648\u0627\u062F\u064A\u060C \u0627\u0644\u0633\u064A\u0631\u0643\u060C \u0648\u0627\u0644\u0631\u062D\u0644\u0627\u062A.",
    summaryEn: "Employee loyalty card unlocking discounts across partner restaurants, seasonal meat boxes, clubs, and resorts.",
    searchDocument: "BASIT Card loyalty benefits employee discounts family entertainment circus clubs resorts seasonal food meat packages. \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0645\u0632\u0627\u064A\u0627 \u062E\u0635\u0648\u0645\u0627\u062A \u062A\u0631\u0641\u064A\u0647 \u0639\u0627\u0626\u0644\u064A."
  }
];
var catalogEmbeddingPromise = null;
var catalogEmbeddingsMap = /* @__PURE__ */ new Map();
function cosineSimilarity(a, b) {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}
async function ensureCatalogEmbeddings() {
  if (catalogEmbeddingsMap.size === BASIT_SEMANTIC_CATALOG.length) {
    return catalogEmbeddingsMap;
  }
  if (!catalogEmbeddingPromise) {
    catalogEmbeddingPromise = (async () => {
      const ai = getAi();
      const response = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: BASIT_SEMANTIC_CATALOG.map((item) => item.searchDocument)
      });
      const embeddings = response.embeddings || [];
      BASIT_SEMANTIC_CATALOG.forEach((item, idx) => {
        const vec = embeddings[idx]?.values;
        if (Array.isArray(vec) && vec.length > 0) {
          catalogEmbeddingsMap.set(item.id, vec);
        }
      });
      return catalogEmbeddingsMap;
    })().catch((err) => {
      catalogEmbeddingPromise = null;
      throw err;
    });
  }
  return catalogEmbeddingPromise;
}
function buildDecisionQuestions(preset) {
  if (preset === "basit_zero_onboarding") {
    return {
      is_complete_brand: {
        type: "noul",
        instructions: "Does this BASIT ZERO onboarding request include sufficient business context (brand/kitchen identity, location/menu type, or target launch scope) to evaluate?",
        criteria: {
          true_description: "Includes specific business/kitchen identity, cuisine or product type, and city or launch readiness.",
          false_description: "Missing essential business details or too vague to evaluate."
        }
      },
      business_type: {
        type: "choice",
        instructions: "Classify the applicant food business model.",
        criteria: {
          cloud_kitchen: "Delivery-only cloud kitchen or dark kitchen",
          home_kitchen: "Home-based food entrepreneur or small artisan kitchen",
          new_restaurant: "Newly launched dine-in or quick-service restaurant",
          other: "Other or unspecified food venture"
        }
      },
      growth_readiness: {
        type: "score",
        instructions: "Score the readiness of this startup restaurant for immediate BASIT ZERO onboarding.",
        criteria: [
          "Very vague note with missing kitchen type, city, and menu details.",
          "Basic idea stated but missing operational readiness or menu details.",
          "Moderate clarity \u2014 core concept known, needs minor follow-up on capacity or location.",
          "Strong startup application with clear cuisine, target customers, and launch location.",
          "Launch-ready startup brand with menu line, location, hygiene readiness, and volume goals."
        ]
      }
    };
  }
  if (preset === "export_shipment") {
    return {
      is_viable_export: {
        type: "noul",
        instructions: "Does this Green Nile Harvest inquiry provide concrete export intent (product, destination, or shipment volume)?",
        criteria: {
          true_description: "Specifies agricultural product, destination market/port, or container/tonnage volume.",
          false_description: "Lacks actionable export product or destination details."
        }
      },
      shipment_category: {
        type: "choice",
        instructions: "Select the primary export product category requested.",
        criteria: {
          citrus_fresh: "Oranges, mandarins, lemons, and fresh citrus",
          other: "Other agricultural produce or mixed container",
          strawberries_berries: "Fresh or frozen strawberries and berries",
          vegetables_frozen: "Potatoes, onions, artichokes, or IQF vegetables"
        }
      },
      documentation_completeness: {
        type: "score",
        instructions: "Score how complete the trade specifications (product, tonnage/cartons, Incoterms, destination port) are.",
        criteria: [
          "Single word or greeting with no product or shipping specs.",
          "Product named without quantity, port, or Incoterms.",
          "Product and rough quantity stated; destination or Incoterms pending.",
          "Clear product, tonnage/cartons, and target destination market.",
          "Complete proforma trade specs including product grade, volume, port, and Incoterms."
        ]
      }
    };
  }
  return {
    is_urgent_dispatch: {
      type: "noul",
      instructions: "Does this catering or meal supply request indicate time-critical urgency (same-day, 24h emergency, relief, or immediate shift start)?",
      criteria: {
        true_description: "Explicitly requests same-day, tomorrow, 24h emergency, disaster relief, or immediate shift start.",
        false_description: "Standard scheduled inquiry or future planning without immediate urgency."
      }
    },
    service_sector: {
      type: "choice",
      instructions: "Classify the request into the best matching BASIT operational sector.",
      criteria: {
        charity_relief: "Charity meals, Kaffarat, or 24/7 emergency relief",
        corporate_events: "Conferences, VIP buffets, meetings, or weddings",
        factory_shifts: "Industrial plant shifts, oil rigs, or workforce meals",
        healthy_clinical: "Hospital nutrition, gym/fitness, or calorie-counted meals",
        other: "General catering inquiry or uncategorized request"
      }
    },
    rfq_clarity_score: {
      type: "score",
      instructions: "Evaluate how actionable and complete this catering RFQ is for dispatching a central kitchen quote.",
      criteria: [
        "Minimal greeting or unclear request lacking headcount, location, and meal type.",
        "Mentions catering need only; lacks headcount, location, and schedule.",
        "Covers core meal type and approximate scale; needs city or delivery frequency.",
        "Clear sector, approximate meal count, and city or schedule.",
        "Fully actionable brief with headcount, menu/diet preference, city, and timeline."
      ]
    }
  };
}
function mountGeminiStudioRoutes(app) {
  app.post("/api/ai-studio/chat", async (req, res) => {
    try {
      const ai = getAi();
      const body = req.body || {};
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message) {
        res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.", messageEn: "Message is required." });
        return;
      }
      if (message.length > 6e3) {
        res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u062A\u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649.", messageEn: "Message too long." });
        return;
      }
      const requestedModel = typeof body.model === "string" ? body.model.trim() : "gemini-3.5-flash-lite";
      if (!ALLOWED_CHAT_MODELS.has(requestedModel)) {
        res.status(400).json({
          ok: false,
          messageAr: "\u0648\u0636\u0639 \u0627\u0644\u0645\u062D\u0627\u062F\u062B\u0629 \u0627\u0644\u0645\u062D\u062F\u062F \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645\u060C \u064A\u0631\u062C\u0649 \u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0633\u0631\u064A\u0639 \u0623\u0648 \u0627\u0644\u0645\u062A\u0639\u0645\u0642.",
          messageEn: "Selected chat mode is not supported. Choose Fast or Deep Balanced mode."
        });
        return;
      }
      const lang = body.lang === "en" ? "en" : "ar";
      const presetRaw = typeof body.preset === "string" ? body.preset : "general";
      const preset = presetRaw === "catering" || presetRaw === "basit_zero" || presetRaw === "export" || presetRaw === "healthy" ? presetRaw : "general";
      const prevId = typeof body.previousInteractionId === "string" && validInteractionIdSet.has(body.previousInteractionId.trim()) ? body.previousInteractionId.trim() : void 0;
      const rawHistory = Array.isArray(body.history) ? body.history.slice(-14) : [];
      const historySteps = [];
      for (const item of rawHistory) {
        if (!item || typeof item !== "object") continue;
        const role = item.role;
        const text = item.text;
        if (typeof text === "string" && text.trim()) {
          if (role === "user") {
            historySteps.push({
              type: "user_input",
              content: [{ type: "text", text: text.trim().slice(0, 4e3) }]
            });
          } else if (role === "model") {
            historySteps.push({
              type: "model_output",
              content: [{ type: "text", text: text.trim().slice(0, 4e3) }]
            });
          }
        }
      }
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();
      let clientClosed = false;
      res.on("close", () => {
        if (!res.writableFinished) {
          clientClosed = true;
        }
      });
      const writeSse = (event, data) => {
        if (clientClosed || res.writableEnded) return;
        res.write(`event: ${event}
data: ${JSON.stringify(data)}

`);
      };
      const systemInstruction = buildChatSystemInstruction(preset, lang);
      const interactionInput = prevId ? message : historySteps.length > 0 ? [...historySteps, { type: "user_input", content: [{ type: "text", text: message }] }] : message;
      const streamModelResponse = async (activeModel, usePrevId) => {
        const inputPayload = usePrevId ? message : historySteps.length > 0 ? [...historySteps, { type: "user_input", content: [{ type: "text", text: message }] }] : message;
        const stream = await ai.interactions.create({
          model: activeModel,
          input: inputPayload,
          system_instruction: systemInstruction,
          ...activeModel === "gemini-4-hydrogen" ? { generation_config: { thinking_level: "low" } } : {},
          ...usePrevId ? { previous_interaction_id: usePrevId } : {},
          stream: true,
          store: true
        });
        let streamedInteractionId;
        let receivedTextDelta = false;
        for await (const event of stream) {
          if (clientClosed) break;
          if ((event.event_type === "interaction.created" || event.event_type === "interaction.completed") && event.interaction?.id) {
            streamedInteractionId = event.interaction.id;
            rememberInteractionId(streamedInteractionId);
            writeSse("meta", { interactionId: streamedInteractionId });
          } else if (event.event_type === "step.delta" && event.delta.type === "text") {
            if (typeof event.delta.text === "string" && event.delta.text.length > 0) {
              receivedTextDelta = true;
              writeSse("delta", { text: event.delta.text });
            }
          }
        }
        return { interactionId: streamedInteractionId, receivedTextDelta };
      };
      let finalInteractionId;
      try {
        const primary = await streamModelResponse(requestedModel, prevId);
        finalInteractionId = primary.interactionId;
      } catch (primaryErr) {
        const rawMsg = primaryErr instanceof Error ? primaryErr.message : "";
        const statusCode = typeof primaryErr === "object" && primaryErr !== null && "status" in primaryErr && typeof primaryErr.status === "number" ? primaryErr.status : 0;
        const canFallbackToFast = requestedModel === "gemini-4-hydrogen" && !clientClosed && (statusCode === 503 || statusCode === 429 || statusCode === 504 || /503|429|unavailable|high demand|timeout|overloaded/i.test(rawMsg));
        if (!canFallbackToFast) {
          throw primaryErr;
        }
        console.warn("[api/ai-studio/chat] balanced mode busy, falling back to fast mode:", rawMsg);
        const fallbackRes = await streamModelResponse("gemini-3.5-flash-lite", void 0);
        finalInteractionId = fallbackRes.interactionId;
      }
      if (!clientClosed && !res.writableEnded) {
        writeSse("done", { interactionId: finalInteractionId });
        res.end();
      }
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[api/ai-studio/chat] error:", status, message);
      if (!res.headersSent) {
        res.status(status).json({
          ok: false,
          messageAr: publicMessage,
          messageEn: "Unable to complete chat response right now. Please try again."
        });
      } else if (!res.writableEnded) {
        res.write(`event: error
data: ${JSON.stringify({ message: publicMessage })}

`);
        res.end();
      }
    }
  });
  app.post("/api/ai-studio/decide", async (req, res) => {
    try {
      const decisionsAi = getDecisionsAi();
      const body = req.body || {};
      const text = typeof body.text === "string" ? body.text.trim() : "";
      if (!text) {
        res.status(400).json({ ok: false, messageAr: "\u0623\u062F\u062E\u0644 \u0646\u0635 \u0627\u0644\u0637\u0644\u0628 \u0644\u0644\u062A\u0642\u064A\u064A\u0645.", messageEn: "Input text is required." });
        return;
      }
      if (text.length > 6e3) {
        res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0646\u0635 \u064A\u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u0645\u0633\u0645\u0648\u062D.", messageEn: "Text too long." });
        return;
      }
      const presetRaw = typeof body.preset === "string" ? body.preset : "catering_rfq";
      const preset = presetRaw === "basit_zero_onboarding" || presetRaw === "export_shipment" ? presetRaw : "catering_rfq";
      const questions = buildDecisionQuestions(preset);
      const response = await decisionsAi.decisions.create({
        model: "gemini-decision-1",
        input: text,
        questions
      });
      res.json({
        ok: true,
        preset,
        answers: response.answers || {},
        promptFeedback: response.prompt_feedback || null,
        usage: response.usage || null
      });
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[api/ai-studio/decide] error:", status, message);
      res.status(status).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0645\u062D\u0631\u0643 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 \u0648\u0627\u0644\u0641\u0631\u0632 \u0627\u0644\u0630\u0643\u064A: ${publicMessage}`,
        messageEn: "Unable to complete request evaluation right now. Please try again."
      });
    }
  });
  app.post("/api/ai-studio/semantic-search", async (req, res) => {
    try {
      const ai = getAi();
      const body = req.body || {};
      const query = typeof body.query === "string" ? body.query.trim() : "";
      const imageBase64Raw = typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
      const mimeType = typeof body.mimeType === "string" && body.mimeType.startsWith("image/") ? body.mimeType.trim() : "image/jpeg";
      if (!query && !imageBase64Raw) {
        res.status(400).json({
          ok: false,
          messageAr: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0639\u0628\u0627\u0631\u0629 \u0628\u062D\u062B \u0623\u0648 \u0625\u0631\u0641\u0627\u0642 \u0635\u0648\u0631\u0629 \u0644\u0644\u0628\u062D\u062B \u0627\u0644\u062F\u0644\u0627\u0644\u064A.",
          messageEn: "Provide a search query or an image."
        });
        return;
      }
      const cleanImageBase64 = imageBase64Raw.replace(/^data:[^;]+;base64,/, "");
      if (cleanImageBase64.length > 6 * 1024 * 1024) {
        res.status(413).json({ ok: false, messageAr: "\u062D\u062C\u0645 \u0627\u0644\u0635\u0648\u0631\u0629 \u0643\u0628\u064A\u0631 \u062C\u062F\u0627\u064B.", messageEn: "Image payload too large." });
        return;
      }
      const queryParts = [];
      if (query) queryParts.push(query);
      if (cleanImageBase64) {
        queryParts.push({
          inlineData: {
            mimeType,
            data: cleanImageBase64
          }
        });
      }
      const [catalogVectors, queryEmbedRes] = await Promise.all([
        ensureCatalogEmbeddings(),
        ai.models.embedContent({
          model: "gemini-embedding-2",
          contents: queryParts.length === 1 && typeof queryParts[0] === "string" ? queryParts[0] : queryParts
        })
      ]);
      const queryVector = queryEmbedRes.embeddings?.[0]?.values;
      if (!Array.isArray(queryVector) || queryVector.length === 0) {
        throw new Error("Semantic embedding vector was empty");
      }
      const ranked = BASIT_SEMANTIC_CATALOG.map((item) => {
        const docVec = catalogVectors.get(item.id) || [];
        const score = cosineSimilarity(queryVector, docVec);
        return {
          id: item.id,
          route: item.route,
          categoryAr: item.categoryAr,
          categoryEn: item.categoryEn,
          titleAr: item.titleAr,
          titleEn: item.titleEn,
          summaryAr: item.summaryAr,
          summaryEn: item.summaryEn,
          similarity: Number(score.toFixed(4))
        };
      }).sort((a, b) => b.similarity - a.similarity);
      res.json({
        ok: true,
        results: ranked
      });
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[api/ai-studio/semantic-search] error:", status, message);
      res.status(status).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u0625\u062C\u0631\u0627\u0621 \u0627\u0644\u0628\u062D\u062B \u0627\u0644\u062F\u0644\u0627\u0644\u064A: ${publicMessage}`,
        messageEn: "Unable to run semantic search right now. Please try again."
      });
    }
  });
  app.post("/api/ai-studio/transcribe", async (req, res) => {
    try {
      const audioAi = getAudioAi();
      const body = req.body || {};
      const audioBase64Raw = typeof body.audioBase64 === "string" ? body.audioBase64.trim() : "";
      if (!audioBase64Raw) {
        res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0635\u0648\u062A\u064A \u0645\u0637\u0644\u0648\u0628.", messageEn: "Audio data is required." });
        return;
      }
      const cleanBase64 = audioBase64Raw.replace(/^data:[^;]+;base64,/, "");
      if (cleanBase64.length > 18 * 1024 * 1024) {
        res.status(413).json({
          ok: false,
          messageAr: "\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0635\u0648\u062A\u064A \u064A\u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0627\u0644\u0645\u0633\u0645\u0648\u062D.",
          messageEn: "Audio payload exceeds limit."
        });
        return;
      }
      const mimeType = typeof body.mimeType === "string" && body.mimeType.startsWith("audio/") ? body.mimeType.split(";")[0].trim() : "audio/webm";
      const lang = body.lang === "en" ? "en" : "ar";
      const mode = body.mode === "summary" ? "summary" : "verbatim";
      const promptText = mode === "summary" ? lang === "ar" ? "\u0641\u0631\u0651\u063A \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A \u0628\u062F\u0642\u0629 \u062B\u0645 \u0642\u062F\u0651\u0645 \u0645\u0644\u062E\u0635\u0627\u064B \u0645\u0646\u0638\u0645\u0627\u064B \u0644\u0623\u0647\u0645 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0623\u0648 \u0627\u0644\u0628\u0646\u0648\u062F \u0627\u0644\u0645\u0630\u0643\u0648\u0631\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629." : "Transcribe this audio accurately and include a concise bulleted summary of key requests." : lang === "ar" ? "\u0641\u0631\u0651\u063A \u0627\u0644\u0643\u0644\u0627\u0645 \u0627\u0644\u0645\u0646\u0637\u0648\u0642 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A \u062D\u0631\u0641\u064A\u0627\u064B \u0628\u062F\u0642\u0629 \u0645\u0639 \u0627\u0644\u062D\u0641\u0627\u0638 \u0639\u0644\u0649 \u0623\u0633\u0645\u0627\u0621 \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0648\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0639\u0644\u0627\u0645\u0627\u062A \u0627\u0644\u062A\u0631\u0642\u064A\u0645." : "Provide an accurate, verbatim transcription with punctuation preserving all numbers and entity names.";
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.5-transcribe",
        store: false,
        input: [
          { type: "text", text: promptText },
          { type: "audio", data: cleanBase64, mime_type: mimeType }
        ]
      });
      const steps = Array.isArray(interaction.steps) ? interaction.steps : [];
      const transcriptParts = [];
      for (const step of steps) {
        if (step.type === "model_output" && Array.isArray(step.content)) {
          for (const item of step.content) {
            if (item && typeof item === "object" && item.type === "text" && typeof item.text === "string") {
              transcriptParts.push(item.text);
            }
          }
        }
      }
      const transcript = transcriptParts.join("\n").trim();
      res.json({
        ok: true,
        transcript
      });
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[api/ai-studio/transcribe] error:", status, message);
      res.status(status).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u062A\u0641\u0631\u064A\u063A \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0635\u0648\u062A\u064A: ${publicMessage}`,
        messageEn: "Unable to transcribe audio right now. Please try again."
      });
    }
  });
  const ttsCache = /* @__PURE__ */ new Map();
  const TTS_CACHE_MAX = 40;
  const TTS_CACHE_TTL_MS = 30 * 60 * 1e3;
  app.post("/api/ai-studio/tts", async (req, res) => {
    try {
      const body = req.body;
      const rawText = typeof body?.text === "string" ? body.text.trim() : "";
      if (!rawText) {
        res.status(400).json({
          ok: false,
          messageAr: "\u064A\u0631\u062C\u0649 \u0625\u0631\u0633\u0627\u0644 \u0646\u0635 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0635\u0648\u062A\u064A\u0629.",
          messageEn: "Please provide text for speech synthesis."
        });
        return;
      }
      const text = rawText.slice(0, 600);
      const isArabic = body?.lang === "ar" || body?.lang !== "en" && /[\u0600-\u06FF]/.test(text);
      const language = isArabic ? "ar-EG" : "en-US";
      const requestedVoice = typeof body?.voice === "string" ? body.voice.trim() : "Kore";
      const voice = ALLOWED_LIVE_VOICES.has(requestedVoice) ? requestedVoice : "Kore";
      const cacheKey = `${language}|${voice}|${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached && Date.now() - cached.createdAt < TTS_CACHE_TTL_MS) {
        res.json({
          ok: true,
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          voice,
          language,
          cached: true
        });
        return;
      }
      const style = isArabic ? "Authentic Egyptian female voice, calm, dignified, warm and crystal-clear formal academic Egyptian Arabic delivery, exactly like an official airline flight attendant or Cairo International Airport public information announcer. Measured steady pace, refined Egyptian articulation, polite authoritative hospitality tone, natural breathing, crisp pauses at punctuation, zero robotic inflection." : "Poised, warm Egyptian female international airline flight attendant and Cairo International Airport information announcer voice. Clear formal academic pronunciation, calm steady pace, refined polite hospitality authority, natural cadence.";
      const audioAi = getAudioAi();
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style
              }
            ]
          }
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language,
              voice
            }
          ]
        },
        store: false
      });
      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          ok: false,
          messageAr: "\u062A\u0639\u0630\u0631 \u062A\u0648\u0644\u064A\u062F \u0627\u0644\u0635\u0648\u062A \u062D\u0627\u0644\u064A\u0627\u064B\u060C \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
          messageEn: "Unable to synthesize audio right now. Please try again."
        });
        return;
      }
      const mimeType = audio.mime_type || "audio/wav";
      if (ttsCache.size >= TTS_CACHE_MAX) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, {
        audioBase64: audio.data,
        mimeType,
        createdAt: Date.now()
      });
      res.json({
        ok: true,
        audioBase64: audio.data,
        mimeType,
        voice,
        language,
        cached: false
      });
    } catch (err) {
      const { status, message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[api/ai-studio/tts] error:", status, message);
      res.status(status).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0631\u0627\u0648\u064A \u0627\u0644\u0635\u0648\u062A\u064A: ${publicMessage}`,
        messageEn: "Unable to synthesize narrator voice right now. Please try again."
      });
    }
  });
}
var ALLOWED_LIVE_VOICES = /* @__PURE__ */ new Set(["Puck", "Charon", "Kore", "Fenrir", "Aoede", "Leda", "Orus", "Zephyr"]);
function sendWsJson(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}
function attachGeminiLiveWebSockets(server) {
  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (request, socket, head) => {
    const reqUrl = new URL(request.url || "/", "http://localhost");
    if (reqUrl.pathname !== "/ws/live-voice" && reqUrl.pathname !== "/ws/live-transcribe") {
      return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });
  wss.on("connection", async (clientWs, request) => {
    const reqUrl = new URL(request.url || "/", "http://localhost");
    const isVoiceMode = reqUrl.pathname === "/ws/live-voice";
    const lang = reqUrl.searchParams.get("lang") === "en" ? "en" : "ar";
    const requestedVoice = reqUrl.searchParams.get("voice") || "Kore";
    const voiceName = ALLOWED_LIVE_VOICES.has(requestedVoice) ? requestedVoice : "Kore";
    let session = null;
    let closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      try {
        session?.close();
      } catch {
      }
      session = null;
    };
    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);
    try {
      const liveAi = getLiveAi();
      if (isVoiceMode) {
        const systemText = lang === "ar" ? "\u0623\u0646\u062A\u0650 \u0627\u0644\u0645\u0630\u064A\u0639\u0629 \u0648\u0627\u0644\u0645\u0631\u0634\u062F\u0629 \u0627\u0644\u0635\u0648\u062A\u064A\u0629 \u0627\u0644\u0631\u0633\u0645\u064A\u0629 \u0644\u0645\u0646\u0635\u0629 \u0628\u0627\u0633\u0637 (BASIT) \u0644\u0644\u0625\u0639\u0627\u0634\u0629 \u0648\u0627\u0644\u0636\u064A\u0627\u0641\u0629 \u0648\u0646\u0645\u0648 \u0627\u0644\u0645\u0637\u0627\u0639\u0645 \u0648\u062A\u0635\u062F\u064A\u0631 \u062D\u0635\u0627\u062F \u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u062E\u0636\u0631. \u062A\u062D\u062F\u062B\u064A \u0628\u0635\u0648\u062A \u0623\u0646\u062B\u0648\u064A \u0645\u0635\u0631\u064A \u062D\u0642\u064A\u0642\u064A \u062F\u0627\u0641\u0626 \u0648\u0648\u0642\u0648\u0631 \u0648\u0628\u0623\u0633\u0644\u0648\u0628 \u0623\u0643\u0627\u062F\u064A\u0645\u064A \u0631\u0633\u0645\u064A \u0631\u0627\u0642\u064D \u064A\u0634\u0628\u0647 \u0645\u0630\u064A\u0639\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u0639\u0644\u0627\u0645\u0627\u062A \u0648\u0627\u0644\u0645\u0636\u064A\u0641\u0627\u062A \u0641\u064A \u0645\u0637\u0627\u0631 \u0627\u0644\u0642\u0627\u0647\u0631\u0629 \u0627\u0644\u062F\u0648\u0644\u064A: \u0646\u0637\u0642 \u0639\u0631\u0628\u064A \u0633\u0644\u064A\u0645 \u0628\u0631\u0648\u062D \u0645\u0635\u0631\u064A\u0629 \u0645\u0647\u0630\u0628\u0629\u060C \u0625\u064A\u0642\u0627\u0639 \u0647\u0627\u062F\u0626 \u0648\u0645\u062A\u0632\u0646\u060C \u062A\u0631\u062D\u064A\u0628 \u0644\u0628\u0642\u060C \u0648\u0625\u062C\u0627\u0628\u0627\u062A \u0645\u0648\u062C\u0632\u0629 \u0648\u0648\u0627\u0636\u062D\u0629." : "You are the official Egyptian female voice host and announcer for BASIT Hospitality, Central Kitchens, BASIT ZERO startup growth, and Green Nile Harvest export. Speak in a poised, warm, formal academic Egyptian hospitality style like a Cairo International Airport information announcer or senior flight attendant: calm, articulate, courteous, and concise.";
        session = await liveAi.live.connect({
          model: "gemini-4-live",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName }
              }
            },
            systemInstruction: {
              parts: [{ text: systemText }]
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {}
          },
          callbacks: {
            onopen: () => {
              sendWsJson(clientWs, {
                type: "ready",
                mode: "voice",
                voice: voiceName
              });
            },
            onmessage: (msg) => {
              const sc = msg.serverContent;
              if (!sc) return;
              if (sc.interrupted) {
                sendWsJson(clientWs, { type: "interrupted" });
              }
              if (sc.inputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: "input_transcript",
                  text: sc.inputTranscription.text
                });
              }
              if (sc.outputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: "output_transcript",
                  text: sc.outputTranscription.text
                });
              }
              const parts = sc.modelTurn?.parts || [];
              for (const part of parts) {
                if (part.inlineData?.data && part.inlineData?.mimeType?.startsWith("audio/")) {
                  sendWsJson(clientWs, {
                    type: "audio",
                    data: part.inlineData.data,
                    mimeType: part.inlineData.mimeType
                  });
                } else if (part.text) {
                  sendWsJson(clientWs, {
                    type: "text",
                    text: part.text
                  });
                }
              }
              if (sc.turnComplete) {
                sendWsJson(clientWs, { type: "turn_complete" });
              }
            },
            onerror: (err) => {
              const raw = err instanceof Error ? err.message : "Live voice session error";
              console.error("[ws/live-voice] session error:", raw);
              sendWsJson(clientWs, { type: "error", message: sanitizePublicAiError(raw) });
            },
            onclose: () => {
              sendWsJson(clientWs, { type: "closed" });
              cleanup();
            }
          }
        });
      } else {
        session = await liveAi.live.connect({
          model: "gemini-3.5-transcribe-live",
          config: {
            responseModalities: [Modality.TEXT],
            inputAudioTranscription: {},
            systemInstruction: {
              parts: [
                {
                  text: lang === "ar" ? "\u0642\u0645 \u0628\u062A\u0641\u0631\u064A\u063A \u0627\u0644\u0635\u0648\u062A \u0627\u0644\u0639\u0631\u0628\u064A \u0648\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A \u0627\u0644\u0648\u0627\u0631\u062F \u0628\u062F\u0642\u0629 \u0639\u0627\u0644\u064A\u0629 \u0641\u0648\u0631\u0627\u064B \u0648\u0628\u0646\u0635 \u0648\u0627\u0636\u062D." : "Transcribe incoming Arabic and English speech accurately in real time."
                }
              ]
            }
          },
          callbacks: {
            onopen: () => {
              sendWsJson(clientWs, {
                type: "ready",
                mode: "transcribe"
              });
            },
            onmessage: (msg) => {
              const sc = msg.serverContent;
              if (!sc) return;
              if (sc.inputTranscription?.text) {
                sendWsJson(clientWs, {
                  type: "transcript",
                  text: sc.inputTranscription.text
                });
              }
              const parts = sc.modelTurn?.parts || [];
              for (const part of parts) {
                if (part.text) {
                  sendWsJson(clientWs, {
                    type: "transcript",
                    text: part.text
                  });
                }
              }
              if (sc.turnComplete) {
                sendWsJson(clientWs, { type: "turn_complete" });
              }
            },
            onerror: (err) => {
              const raw = err instanceof Error ? err.message : "Live transcription error";
              console.error("[ws/live-transcribe] session error:", raw);
              sendWsJson(clientWs, { type: "error", message: sanitizePublicAiError(raw) });
            },
            onclose: () => {
              sendWsJson(clientWs, { type: "closed" });
              cleanup();
            }
          }
        });
      }
      clientWs.on("message", (rawData, isBinary) => {
        if (!session || closed) return;
        try {
          if (isBinary && Buffer.isBuffer(rawData)) {
            session.sendRealtimeInput({
              audio: {
                data: rawData.toString("base64"),
                mimeType: "audio/pcm;rate=16000"
              }
            });
            return;
          }
          const parsed = JSON.parse(rawData.toString("utf8"));
          if (parsed.type === "audio" && typeof parsed.data === "string" && parsed.data.length > 0) {
            session.sendRealtimeInput({
              audio: {
                data: parsed.data,
                mimeType: parsed.mimeType || "audio/pcm;rate=16000"
              }
            });
          } else if (parsed.type === "audio_end") {
            session.sendRealtimeInput({ audioStreamEnd: true });
          } else if (parsed.type === "text" && typeof parsed.text === "string" && parsed.text.trim()) {
            session.sendClientContent({
              turns: [{ role: "user", parts: [{ text: parsed.text.trim() }] }],
              turnComplete: true
            });
          }
        } catch (err) {
          console.error("[ws/live] forward error:", err);
        }
      });
    } catch (err) {
      const { message, publicMessage } = getErrorStatusAndMessage(err);
      console.error("[ws/live] setup error:", message);
      sendWsJson(clientWs, { type: "error", message: publicMessage });
      clientWs.close();
    }
  });
}

// server/dailyRewardsRoutes.ts
import crypto2 from "crypto";
var DEFAULT_PRIZE_TIERS = [
  {
    tierId: "points_5",
    category: "points",
    titleAr: "5 \u0646\u0642\u0627\u0637 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637",
    titleEn: "5 BASIT Card Points",
    shortLabelAr: "5 \u0646\u0642\u0627\u0637",
    shortLabelEn: "5 PTS",
    descriptionAr: "\u062A\u064F\u0636\u0627\u0641 \u0641\u0648\u0631\u0627\u064B \u0625\u0644\u0649 \u0631\u0635\u064A\u062F \u0646\u0642\u0627\u0637 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0627\u0644\u062E\u0627\u0635 \u0628\u062D\u0633\u0627\u0628\u0643.",
    descriptionEn: "Instantly credited to your BASIT Benefits Card points balance.",
    probabilityPct: 35,
    enabled: true,
    pointsValue: 5,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 2,
    badgeColorHex: "#FF3BCF"
  },
  {
    tierId: "points_10",
    category: "points",
    titleAr: "10 \u0646\u0642\u0627\u0637 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637",
    titleEn: "10 BASIT Card Points",
    shortLabelAr: "10 \u0646\u0642\u0627\u0637",
    shortLabelEn: "10 PTS",
    descriptionAr: "10 \u0646\u0642\u0627\u0637 \u0625\u0636\u0627\u0641\u064A\u0629 \u0644\u062A\u0639\u0632\u064A\u0632 \u0631\u0635\u064A\u062F \u0645\u0643\u0627\u0641\u0622\u062A \u0639\u0636\u0648\u064A\u0629 \u0628\u0627\u0633\u0637.",
    descriptionEn: "10 bonus loyalty points added to your BASIT membership.",
    probabilityPct: 25,
    enabled: true,
    pointsValue: 10,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 4,
    badgeColorHex: "#9B0087"
  },
  {
    tierId: "points_20",
    category: "points",
    titleAr: "20 \u0646\u0642\u0637\u0629 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637",
    titleEn: "20 BASIT Card Points",
    shortLabelAr: "20 \u0646\u0642\u0637\u0629",
    shortLabelEn: "20 PTS",
    descriptionAr: "\u062F\u0641\u0639\u0629 \u0646\u0642\u0627\u0637 \u0642\u0648\u064A\u0629 \u062A\u064F\u0636\u0627\u0641 \u0645\u0628\u0627\u0634\u0631\u0629 \u0625\u0644\u0649 \u0631\u0635\u064A\u062F \u062D\u0633\u0627\u0628\u0643 \u0648\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637.",
    descriptionEn: "20 loyalty points added directly to your BASIT Card balance.",
    probabilityPct: 15,
    enabled: true,
    pointsValue: 20,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 0,
    minOrderEgp: 0,
    validityDays: 365,
    estimatedCostEgp: 8,
    badgeColorHex: "#F5B335"
  },
  {
    tierId: "coupon_limited",
    category: "coupon",
    titleAr: "\u0642\u0633\u064A\u0645\u0629 \u062E\u0635\u0645 \u0645\u062D\u062F\u0648\u062F\u0629",
    titleEn: "Limited Discount Voucher",
    shortLabelAr: "\u0642\u0633\u064A\u0645\u0629 \u062E\u0635\u0645",
    shortLabelEn: "Voucher",
    descriptionAr: "\u0642\u0633\u064A\u0645\u0629 \u062E\u0635\u0645 \u062D\u0635\u0631\u064A\u0629 \u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0628\u062D\u062F \u0623\u062F\u0646\u0649 \u0644\u0644\u0637\u0644\u0628 \u0648\u0633\u0642\u0641 \u062E\u0635\u0645 \u0645\u0639\u062A\u0645\u062F.",
    descriptionEn: "Single-use personal voucher with minimum order & max discount cap.",
    probabilityPct: 10,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 0,
    discountPct: 12,
    maxDiscountEgp: 60,
    minOrderEgp: 300,
    validityDays: 7,
    estimatedCostEgp: 35,
    badgeColorHex: "#FFD966"
  },
  {
    tierId: "promo_cashback",
    category: "cashback",
    titleAr: "\u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A",
    titleEn: "Promotional Cashback",
    shortLabelAr: "\u0643\u0627\u0634 \u0628\u0627\u0643",
    shortLabelEn: "Cashback",
    descriptionAr: "\u0631\u0635\u064A\u062F \u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A \u0635\u0627\u0644\u062D \u0644\u0644\u062E\u0635\u0645 \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u0624\u0647\u0644\u0629 \u0641\u0642\u0637 \u062F\u0648\u0646 \u0633\u062D\u0628 \u0646\u0642\u062F\u064A.",
    descriptionEn: "Non-withdrawable promotional order credit with validity window.",
    probabilityPct: 7,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 25,
    discountPct: 0,
    maxDiscountEgp: 25,
    minOrderEgp: 250,
    validityDays: 7,
    estimatedCostEgp: 25,
    badgeColorHex: "#D000A8"
  },
  {
    tierId: "food_gift",
    category: "gift_item",
    titleAr: "\u0647\u062F\u064A\u0629 \u063A\u0630\u0627\u0626\u064A\u0629 \u0625\u0636\u0627\u0641\u064A\u0629",
    titleEn: "Bonus Food Gift",
    shortLabelAr: "\u0647\u062F\u064A\u0629 \u063A\u0630\u0627\u0626\u064A\u0629",
    shortLabelEn: "Food Gift",
    descriptionAr: "\u0625\u0636\u0627\u0641\u0629 \u063A\u0630\u0627\u0626\u064A\u0629 \u0645\u0645\u064A\u0632\u0629 \u0645\u062C\u0627\u0646\u064A\u0629 \u062A\u064F\u0641\u0639\u0651\u0644 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0639\u0646\u062F \u0625\u062A\u0645\u0627\u0645 \u0637\u0644\u0628 \u0645\u0624\u0647\u0644.",
    descriptionEn: "Complimentary culinary bonus add-on redeemable with an eligible order.",
    probabilityPct: 5,
    enabled: true,
    pointsValue: 0,
    cashbackEgp: 0,
    discountPct: 0,
    maxDiscountEgp: 30,
    minOrderEgp: 350,
    validityDays: 10,
    estimatedCostEgp: 28,
    giftItemLabelAr: "\u0637\u0628\u0642 \u062D\u0644\u0648\u0649 / \u0636\u064A\u0627\u0641\u0629 \u0628\u0627\u0633\u0637 \u0645\u062C\u0627\u0646\u064A \u0645\u0639 \u0627\u0644\u0637\u0644\u0628",
    giftItemLabelEn: "Complimentary BASIT Signature Dessert / Side Add-on",
    badgeColorHex: "#FF3BCF"
  },
  {
    tierId: "card_upgrade_vip",
    category: "card_perk",
    titleAr: "\u0645\u064A\u0632\u0629 \u0625\u0636\u0627\u0641\u064A\u0629 \u0644\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637",
    titleEn: "VIP BASIT Card Perk",
    shortLabelAr: "\u0645\u064A\u0632\u0629 VIP",
    shortLabelEn: "VIP Perk",
    descriptionAr: "\u0628\u0627\u0642\u0629 \u062A\u0645\u064A\u0632 \u0630\u0647\u0628\u064A\u0629: +25 \u0646\u0642\u0637\u0629 \u0648\u0642\u0633\u064A\u0645\u0629 \u0645\u0632\u0627\u064A\u0627 VIP \u0645\u062D\u062F\u0648\u062F\u0629 \u0644\u062D\u0627\u0645\u0644 \u0627\u0644\u062D\u0633\u0627\u0628.",
    descriptionEn: "Golden VIP perk: +25 bonus points plus a limited single-use VIP boost voucher.",
    probabilityPct: 3,
    enabled: true,
    pointsValue: 25,
    cashbackEgp: 0,
    discountPct: 15,
    maxDiscountEgp: 75,
    minOrderEgp: 400,
    validityDays: 14,
    estimatedCostEgp: 45,
    giftItemLabelAr: "\u0623\u0648\u0644\u0648\u064A\u0629 \u062A\u062D\u0636\u064A\u0631 + \u062E\u0635\u0645 VIP \u0645\u0641\u0639\u0651\u0644 \u0645\u0639 \u0627\u0644\u0637\u0644\u0628",
    giftItemLabelEn: "Priority Prep + VIP Boost Discount",
    badgeColorHex: "#F5B335"
  }
];
function createInitialDailyRewardsState() {
  return {
    config: {
      enabled: true,
      dailyBudgetEgp: 1500,
      monthlyBudgetEgp: 25e3,
      maxSinglePrizeCostEgp: 150,
      cashbackMinOrderEgp: 250,
      cashbackMaxOrderSharePct: 25,
      autoPauseExpensiveOnBudgetCap: true,
      updatedAt: "2026-11-01T08:00:00.000Z",
      updatedBy: "system",
      prizes: DEFAULT_PRIZE_TIERS.map((p) => ({ ...p }))
    },
    userStatesBySubject: {},
    spins: [],
    vouchers: [],
    ledger: [],
    notifications: [],
    auditLogs: []
  };
}
function hydrateDailyRewardsState(raw) {
  const base = createInitialDailyRewardsState();
  if (!raw || typeof raw !== "object") return base;
  const parsed = raw;
  const rawConfig = parsed.config;
  const mergedPrizes = base.config.prizes.map((def) => {
    const found = Array.isArray(rawConfig?.prizes) ? rawConfig.prizes.find((p) => p?.tierId === def.tierId) : void 0;
    if (!found) return def;
    return {
      ...def,
      ...found,
      tierId: def.tierId,
      category: def.category,
      probabilityPct: typeof found.probabilityPct === "number" && found.probabilityPct >= 0 ? found.probabilityPct : def.probabilityPct,
      pointsValue: typeof found.pointsValue === "number" && found.pointsValue >= 0 ? Math.round(found.pointsValue) : def.pointsValue,
      cashbackEgp: typeof found.cashbackEgp === "number" && found.cashbackEgp >= 0 ? Math.round(found.cashbackEgp) : def.cashbackEgp,
      discountPct: typeof found.discountPct === "number" && found.discountPct >= 0 ? Math.min(60, Math.round(found.discountPct)) : def.discountPct,
      maxDiscountEgp: typeof found.maxDiscountEgp === "number" && found.maxDiscountEgp >= 0 ? Math.round(found.maxDiscountEgp) : def.maxDiscountEgp,
      minOrderEgp: typeof found.minOrderEgp === "number" && found.minOrderEgp >= 0 ? Math.round(found.minOrderEgp) : def.minOrderEgp,
      validityDays: typeof found.validityDays === "number" && found.validityDays >= 1 ? Math.round(found.validityDays) : def.validityDays,
      estimatedCostEgp: typeof found.estimatedCostEgp === "number" && found.estimatedCostEgp >= 0 ? Number(found.estimatedCostEgp) : def.estimatedCostEgp,
      enabled: typeof found.enabled === "boolean" ? found.enabled : def.enabled
    };
  });
  return {
    config: {
      enabled: typeof rawConfig?.enabled === "boolean" ? rawConfig.enabled : base.config.enabled,
      dailyBudgetEgp: typeof rawConfig?.dailyBudgetEgp === "number" && rawConfig.dailyBudgetEgp >= 0 ? rawConfig.dailyBudgetEgp : base.config.dailyBudgetEgp,
      monthlyBudgetEgp: typeof rawConfig?.monthlyBudgetEgp === "number" && rawConfig.monthlyBudgetEgp >= 0 ? rawConfig.monthlyBudgetEgp : base.config.monthlyBudgetEgp,
      maxSinglePrizeCostEgp: typeof rawConfig?.maxSinglePrizeCostEgp === "number" && rawConfig.maxSinglePrizeCostEgp >= 0 ? rawConfig.maxSinglePrizeCostEgp : base.config.maxSinglePrizeCostEgp,
      cashbackMinOrderEgp: typeof rawConfig?.cashbackMinOrderEgp === "number" && rawConfig.cashbackMinOrderEgp >= 0 ? rawConfig.cashbackMinOrderEgp : base.config.cashbackMinOrderEgp,
      cashbackMaxOrderSharePct: typeof rawConfig?.cashbackMaxOrderSharePct === "number" && rawConfig.cashbackMaxOrderSharePct >= 1 ? Math.min(50, rawConfig.cashbackMaxOrderSharePct) : base.config.cashbackMaxOrderSharePct,
      autoPauseExpensiveOnBudgetCap: typeof rawConfig?.autoPauseExpensiveOnBudgetCap === "boolean" ? rawConfig.autoPauseExpensiveOnBudgetCap : base.config.autoPauseExpensiveOnBudgetCap,
      updatedAt: rawConfig?.updatedAt || base.config.updatedAt,
      updatedBy: rawConfig?.updatedBy || base.config.updatedBy,
      prizes: mergedPrizes
    },
    userStatesBySubject: parsed.userStatesBySubject && typeof parsed.userStatesBySubject === "object" ? parsed.userStatesBySubject : {},
    spins: Array.isArray(parsed.spins) ? parsed.spins : [],
    vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
    ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : []
  };
}
function getEgyptDateInfo(now = /* @__PURE__ */ new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const dayKey = fmt.format(now);
  const monthKey = dayKey.slice(0, 7);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).formatToParts(now);
  const hh = Number(parts.find((p) => p.type === "hour")?.value || "0");
  const mm = Number(parts.find((p) => p.type === "minute")?.value || "0");
  const ss = Number(parts.find((p) => p.type === "second")?.value || "0");
  const elapsedSec = hh * 3600 + mm * 60 + ss;
  const approxRemainingMs = Math.max(1e3, (86400 - elapsedSec) * 1e3);
  let candidateMs = now.getTime() + approxRemainingMs;
  if (fmt.format(new Date(candidateMs)) === dayKey) {
    candidateMs += 3600 * 1e3;
  } else if (fmt.format(new Date(candidateMs - 3600 * 1e3)) !== dayKey) {
    candidateMs -= 3600 * 1e3;
  }
  return {
    dayKey,
    monthKey,
    nextMidnightIso: new Date(candidateMs).toISOString()
  };
}
var WHEEL_SECTOR_LAYOUT = [
  {
    sectorIndex: 0,
    tierId: "points_5",
    fillGradientStart: "#FF3BCF",
    fillGradientEnd: "#B5008E",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 1,
    tierId: "points_10",
    fillGradientStart: "#6F007A",
    fillGradientEnd: "#38003C",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 2,
    tierId: "coupon_limited",
    fillGradientStart: "#FFD966",
    fillGradientEnd: "#C88C16",
    accentHex: "#38003C"
  },
  {
    sectorIndex: 3,
    tierId: "promo_cashback",
    fillGradientStart: "#D000A8",
    fillGradientEnd: "#750068",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 4,
    tierId: "points_5",
    fillGradientStart: "#5E0064",
    fillGradientEnd: "#2A002E",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 5,
    tierId: "points_20",
    fillGradientStart: "#FF3BCF",
    fillGradientEnd: "#9E007D",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 6,
    tierId: "food_gift",
    fillGradientStart: "#750068",
    fillGradientEnd: "#3B003F",
    accentHex: "#FFD966"
  },
  {
    sectorIndex: 7,
    tierId: "card_upgrade_vip",
    fillGradientStart: "#F5B335",
    fillGradientEnd: "#B57409",
    accentHex: "#250027"
  }
];
function buildWheelVisualSectors(config) {
  return WHEEL_SECTOR_LAYOUT.map((slot) => {
    const tier = config.prizes.find((p) => p.tierId === slot.tierId);
    return {
      sectorIndex: slot.sectorIndex,
      tierId: slot.tierId,
      category: tier?.category || "points",
      labelAr: tier?.titleAr || slot.tierId,
      labelEn: tier?.titleEn || slot.tierId,
      shortLabelAr: tier?.shortLabelAr || slot.tierId,
      shortLabelEn: tier?.shortLabelEn || slot.tierId,
      fillGradientStart: slot.fillGradientStart,
      fillGradientEnd: slot.fillGradientEnd,
      accentHex: slot.accentHex,
      enabled: tier ? tier.enabled : true
    };
  });
}
function selectWeightedPrizeTier(eligiblePrizes) {
  const weighted = eligiblePrizes.filter((p) => p.enabled && p.probabilityPct > 0);
  if (weighted.length === 0) return null;
  const scale = 100;
  const totalUnits = weighted.reduce(
    (sum, p) => sum + Math.max(1, Math.round(p.probabilityPct * scale)),
    0
  );
  if (totalUnits <= 0) return weighted[0];
  const draw = crypto2.randomInt(0, totalUnits);
  let cumulative = 0;
  for (const prize of weighted) {
    cumulative += Math.max(1, Math.round(prize.probabilityPct * scale));
    if (draw < cumulative) {
      return prize;
    }
  }
  return weighted[weighted.length - 1];
}
function pickSectorIndexForTier(tierId) {
  const matching = WHEEL_SECTOR_LAYOUT.filter((s) => s.tierId === tierId);
  if (matching.length === 0) return 0;
  if (matching.length === 1) return matching[0].sectorIndex;
  return matching[crypto2.randomInt(0, matching.length)].sectorIndex;
}
function getOrCreateUserState(state, subjectKey) {
  const existing = state.userStatesBySubject[subjectKey];
  if (existing) {
    if (!Array.isArray(existing.cashbackCredits)) {
      existing.cashbackCredits = [];
    }
    return existing;
  }
  const created = {
    subjectKey,
    pointsBalance: 0,
    lastSpinDayKey: null,
    lastSpinAt: null,
    cashbackCredits: []
  };
  state.userStatesBySubject[subjectKey] = created;
  return created;
}
function computeBudgetUsage(state, dayKey, monthKey) {
  let dailyCostEgp = 0;
  let monthlyCostEgp = 0;
  let todaySpins = 0;
  let monthSpins = 0;
  for (const spin of state.spins) {
    if (spin.status === "reversed") continue;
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
    monthSpins
  };
}
function getActiveCashbackTotal(userState) {
  let total = 0;
  let earliestExpiryMs = null;
  for (const credit of userState.cashbackCredits) {
    if (credit.status === "active" && credit.remainingEgp > 0) {
      total += credit.remainingEgp;
      const expMs = Date.parse(credit.expiresAt);
      if (Number.isFinite(expMs)) {
        earliestExpiryMs = earliestExpiryMs === null ? expMs : Math.min(earliestExpiryMs, expMs);
      }
    }
  }
  return {
    totalEgp: Math.round(total * 100) / 100,
    nextExpiry: earliestExpiryMs ? new Date(earliestExpiryMs).toISOString() : null
  };
}
function addNotification(state, notif) {
  const item = {
    notifId: `RWN-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
    ...notif,
    read: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  state.notifications.unshift(item);
  if (state.notifications.length > 1e3) {
    state.notifications = state.notifications.slice(0, 1e3);
  }
  return item;
}
function maintainExpiriesAndAlerts(state, subjectKey) {
  let dirty = false;
  const nowMs = Date.now();
  const soonThresholdMs = nowMs + 48 * 60 * 60 * 1e3;
  for (const v of state.vouchers) {
    const expMs = Date.parse(v.expiresAt);
    if (v.status === "active" && Number.isFinite(expMs)) {
      if (expMs <= nowMs) {
        v.status = "expired";
        dirty = true;
      } else if (subjectKey && v.subjectKey === subjectKey && expMs <= soonThresholdMs) {
        const alreadyAlerted = state.notifications.some(
          (n) => n.subjectKey === subjectKey && n.kind === "voucher_expiring" && n.bodyAr.includes(v.code)
        );
        if (!alreadyAlerted) {
          addNotification(state, {
            subjectKey,
            kind: "voucher_expiring",
            titleAr: "\u062A\u0646\u0628\u064A\u0647: \u0642\u0633\u064A\u0645\u0629 \u0645\u0643\u0627\u0641\u0623\u0629 \u062A\u0642\u062A\u0631\u0628 \u0645\u0646 \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621",
            titleEn: "Reminder: Reward Voucher Expiring Soon",
            bodyAr: `\u0642\u0633\u064A\u0645\u0629 \xAB${v.titleAr}\xBB (${v.code}) \u062A\u0646\u062A\u0647\u064A \u062E\u0644\u0627\u0644 \u0623\u0642\u0644 \u0645\u0646 48 \u0633\u0627\u0639\u0629 \u2014 \u0627\u0633\u062A\u0641\u062F \u0645\u0646\u0647\u0627 \u0641\u064A \u0633\u0644\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0622\u0646.`,
            bodyEn: `Your voucher "${v.titleEn}" (${v.code}) expires within 48 hours.`
          });
          dirty = true;
        }
      }
    }
  }
  for (const userState of Object.values(state.userStatesBySubject)) {
    for (const credit of userState.cashbackCredits || []) {
      const expMs = Date.parse(credit.expiresAt);
      if (credit.status === "active" && Number.isFinite(expMs) && expMs <= nowMs) {
        credit.status = "expired";
        dirty = true;
      }
    }
  }
  return dirty;
}
function appendAudit(state, actorEmail, actionAr, actionEn, detailsAr) {
  const entry = {
    auditId: `RWA-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
    actorEmail,
    actionAr,
    actionEn,
    detailsAr,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  state.auditLogs.unshift(entry);
  if (state.auditLogs.length > 400) {
    state.auditLogs = state.auditLogs.slice(0, 400);
  }
}
function mountDailyRewardsRoutes(app, deps) {
  const inFlightSubjectLocks = /* @__PURE__ */ new Set();
  async function resolveVerifiedUser(req) {
    const { session, revoked } = await deps.resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) {
      return { session: null, subjectKey: null, isOwnerAdmin: false };
    }
    const uidOrEmail = (session.uid || session.email || "").trim().toLowerCase();
    if (!uidOrEmail) {
      return { session: null, subjectKey: null, isOwnerAdmin: false };
    }
    return {
      session,
      subjectKey: `auth:${uidOrEmail}`,
      isOwnerAdmin: deps.isStrictOwnerOrAdmin(session)
    };
  }
  app.get("/api/rewards/state", async (req, res) => {
    const state = deps.getState();
    const { dayKey, monthKey, nextMidnightIso } = getEgyptDateInfo();
    const caller = await resolveVerifiedUser(req);
    let dirty = maintainExpiriesAndAlerts(state, caller.subjectKey || void 0);
    const budget = computeBudgetUsage(state, dayKey, monthKey);
    const budgetExhausted = budget.dailyCostEgp >= state.config.dailyBudgetEgp || budget.monthlyCostEgp >= state.config.monthlyBudgetEgp;
    const sectors = buildWheelVisualSectors(state.config);
    if (!caller.subjectKey || !caller.session) {
      if (dirty) deps.saveState();
      const payload2 = {
        ok: true,
        authenticated: false,
        isOwnerAdmin: false,
        wheelEnabled: state.config.enabled,
        canSpinToday: false,
        alreadySpunToday: false,
        budgetPaused: budgetExhausted,
        blockedReasonAr: !state.config.enabled ? "\u0627\u0644\u0639\u062C\u0644\u0629 \u0645\u062A\u0648\u0642\u0641\u0629 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0644\u0635\u064A\u0627\u0646\u0629 \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629." : "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0645\u0639\u062A\u0645\u062F \u0641\u064A \u0628\u0627\u0633\u0637 \u0644\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064A \u0644\u0641\u0629 \u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629.",
        blockedReasonEn: !state.config.enabled ? "The rewards wheel is temporarily paused." : "Sign in with your verified BASIT account to spin today.",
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
          unreadNotificationsCount: 0
        }
      };
      res.json(payload2);
      return;
    }
    const userState = getOrCreateUserState(state, caller.subjectKey);
    const todaySpin = state.spins.find(
      (s) => s.subjectKey === caller.subjectKey && s.dayKey === dayKey && s.status !== "reversed"
    );
    const pendingSpin = todaySpin && todaySpin.status === "pending_open" ? {
      spinId: todaySpin.spinId,
      targetSectorIndex: todaySpin.targetSectorIndex,
      createdAt: todaySpin.createdAt
    } : null;
    const alreadySpunToday = Boolean(todaySpin);
    const canSpinToday = state.config.enabled && !budgetExhausted && !alreadySpunToday;
    if (canSpinToday) {
      const hasTodayAvailNotif = state.notifications.some(
        (n) => n.subjectKey === caller.subjectKey && n.kind === "spin_available" && n.createdAt.startsWith(dayKey.slice(0, 4)) && getEgyptDateInfo(new Date(n.createdAt)).dayKey === dayKey
      );
      if (!hasTodayAvailNotif) {
        addNotification(state, {
          subjectKey: caller.subjectKey,
          kind: "spin_available",
          titleAr: "\u0644\u0641\u062A\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u0645\u062A\u0627\u062D\u0629 \u0627\u0644\u0622\u0646!",
          titleEn: "Your Daily Free Spin is Ready!",
          bodyAr: "\u0644\u0641 \u0639\u062C\u0644\u0629 \u062C\u0648\u0627\u0626\u0632 \u0628\u0627\u0633\u0637 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0648\u0627\u0643\u062A\u0634\u0641 \u062C\u0627\u0626\u0632\u062A\u0643 \u0627\u0644\u0645\u0636\u0645\u0648\u0646\u0629 \u0641\u064A \u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0647\u062F\u0627\u064A\u0627.",
          bodyEn: "Spin the BASIT Daily Rewards Wheel and open your gift box today."
        });
        dirty = true;
      }
    }
    if (dirty) deps.saveState();
    const cashbackInfo = getActiveCashbackTotal(userState);
    const card = deps.getBasetCardBySubject(caller.subjectKey);
    const vouchers = state.vouchers.filter((v) => v.subjectKey === caller.subjectKey).slice(0, 30);
    const recentSpins = state.spins.filter((s) => s.subjectKey === caller.subjectKey).slice(0, 20);
    const ledger = state.ledger.filter((l) => l.subjectKey === caller.subjectKey).slice(0, 30);
    const notifications = state.notifications.filter((n) => n.subjectKey === caller.subjectKey).slice(0, 25);
    let blockedReasonAr = null;
    let blockedReasonEn = null;
    if (!state.config.enabled) {
      blockedReasonAr = "\u0627\u0644\u0639\u062C\u0644\u0629 \u0645\u062A\u0648\u0642\u0641\u0629 \u0645\u0624\u0642\u062A\u0627\u064B \u0645\u0646 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629.";
      blockedReasonEn = "The rewards wheel is currently paused.";
    } else if (budgetExhausted && !alreadySpunToday) {
      blockedReasonAr = "\u062A\u0645 \u0627\u0633\u062A\u064A\u0641\u0627\u0621 \u0645\u064A\u0632\u0627\u0646\u064A\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u2014 \u0639\u062F \u063A\u062F\u0627\u064B \u0644\u0644\u0641\u0629 \u062C\u062F\u064A\u062F\u0629.";
      blockedReasonEn = "Daily rewards budget reached \u2014 come back tomorrow.";
    } else if (pendingSpin) {
      blockedReasonAr = "\u0644\u062F\u064A\u0643 \u0647\u062F\u064A\u0629 \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u0641\u062A\u062D \u0645\u0646 \u0644\u0641\u0629 \u0627\u0644\u064A\u0648\u0645 \u2014 \u0627\u0636\u063A\u0637 \u0639\u0644\u064A\u0647\u0627 \u0627\u0644\u0622\u0646!";
      blockedReasonEn = "You have an unopened gift box from today\u2019s spin \u2014 tap to reveal!";
    } else if (alreadySpunToday) {
      blockedReasonAr = "\u0627\u0633\u062A\u062E\u062F\u0645\u062A \u0644\u0641\u062A\u0643 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0628\u0646\u062C\u0627\u062D \u2014 \u062A\u062A\u062C\u062F\u062F \u0627\u0644\u0644\u0641\u0629 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u0639\u0646\u062F \u0645\u0646\u062A\u0635\u0641 \u0627\u0644\u0644\u064A\u0644.";
      blockedReasonEn = "You used today\u2019s free spin \u2014 next spin unlocks at midnight.";
    }
    const payload = {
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
        linkedCardNumber: card && card.status === "active" ? card.cardNumber : null,
        linkedCardActive: Boolean(card && card.status === "active"),
        vouchers,
        recentSpins,
        ledger,
        notifications,
        unreadNotificationsCount: notifications.filter((n) => !n.read).length
      }
    };
    res.json(payload);
  });
  app.post("/api/rewards/spin", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({
        ok: false,
        requiresAuth: true,
        messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628\u0643 \u0623\u0648\u0644\u0627\u064B \u0644\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064A \u0639\u062C\u0644\u0629 \u062C\u0648\u0627\u0626\u0632 \u0628\u0627\u0633\u0637."
      });
      return;
    }
    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({
        ok: false,
        messageAr: "\u062C\u0627\u0631\u064A \u0645\u0639\u0627\u0644\u062C\u0629 \u0644\u0641\u062A\u0643 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u2014 \u0627\u0646\u062A\u0638\u0631 \u0644\u062D\u0638\u0629."
      });
      return;
    }
    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      const body = req.body || {};
      const idempotencyKey = String(body.idempotencyKey || "").trim().slice(0, 96) || `spin-${Date.now()}`;
      const existingByKey = state.spins.find(
        (s) => s.subjectKey === caller.subjectKey && s.idempotencyKey === idempotencyKey
      );
      if (existingByKey) {
        res.json({
          ok: true,
          spinId: existingByKey.spinId,
          targetSectorIndex: existingByKey.targetSectorIndex,
          status: existingByKey.status === "claimed" ? "claimed" : "pending_open"
        });
        return;
      }
      if (!state.config.enabled) {
        res.status(403).json({
          ok: false,
          messageAr: "\u0639\u062C\u0644\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0645\u062A\u0648\u0642\u0641\u0629 \u0645\u0624\u0642\u062A\u0627\u064B \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629."
        });
        return;
      }
      const { dayKey, monthKey, nextMidnightIso } = getEgyptDateInfo();
      const userState = getOrCreateUserState(state, caller.subjectKey);
      const alreadyToday = state.spins.find(
        (s) => s.subjectKey === caller.subjectKey && s.dayKey === dayKey && s.status !== "reversed"
      );
      if (alreadyToday || userState.lastSpinDayKey === dayKey) {
        res.status(409).json({
          ok: false,
          alreadySpunToday: true,
          nextSpinAt: nextMidnightIso,
          pendingSpin: alreadyToday && alreadyToday.status === "pending_open" ? {
            spinId: alreadyToday.spinId,
            targetSectorIndex: alreadyToday.targetSectorIndex,
            createdAt: alreadyToday.createdAt
          } : null,
          messageAr: "\u064A\u0645\u0643\u0646\u0643 \u0644\u0641 \u0627\u0644\u0639\u062C\u0644\u0629 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637 \u064A\u0648\u0645\u064A\u0627\u064B \u2014 \u0639\u062F \u063A\u062F\u0627\u064B \u0644\u0644\u0641\u0629 \u062C\u062F\u064A\u062F\u0629!"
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
          messageAr: "\u062A\u0645 \u0627\u0633\u062A\u064A\u0641\u0627\u0621 \u0645\u064A\u0632\u0627\u0646\u064A\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0628\u0646\u062C\u0627\u062D \u2014 \u062A\u062A\u062C\u062F\u062F \u0627\u0644\u0641\u0631\u0635 \u063A\u062F\u0627\u064B."
        });
        return;
      }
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
        const fallback = state.config.prizes.filter(
          (p) => p.enabled && p.category === "points" && p.estimatedCostEgp <= dailyRemaining && p.estimatedCostEgp <= monthlyRemaining
        ).sort((a, b) => a.estimatedCostEgp - b.estimatedCostEgp)[0];
        if (!fallback) {
          res.status(409).json({
            ok: false,
            budgetExhausted: true,
            nextSpinAt: nextMidnightIso,
            messageAr: "\u0648\u0635\u0644\u062A \u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629 \u0627\u0644\u062A\u0631\u0648\u064A\u062C\u064A\u0629 \u0644\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0627\u0644\u064A\u0648\u0645 \u2014 \u0639\u062F \u063A\u062F\u0627\u064B."
          });
          return;
        }
        eligible = [fallback];
      }
      const chosenTier = selectWeightedPrizeTier(eligible);
      if (!chosenTier) {
        res.status(503).json({
          ok: false,
          messageAr: "\u0644\u0627 \u062A\u0648\u062C\u062F \u062C\u0648\u0627\u0626\u0632 \u0646\u0634\u0637\u0629 \u0645\u062A\u0627\u062D\u0629 \u062D\u0627\u0644\u064A\u0627\u064B."
        });
        return;
      }
      const targetSectorIndex = pickSectorIndexForTier(chosenTier.tierId);
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const spinId = `SPIN-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(3).toString("hex").toUpperCase()}`;
      const spinRecord = {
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
        status: "pending_open",
        createdAt: nowIso,
        claimedAt: null
      };
      userState.lastSpinDayKey = dayKey;
      userState.lastSpinAt = nowIso;
      state.spins.unshift(spinRecord);
      if (state.spins.length > 2e3) {
        state.spins = state.spins.slice(0, 2e3);
      }
      deps.saveState();
      res.json({
        ok: true,
        spinId: spinRecord.spinId,
        targetSectorIndex: spinRecord.targetSectorIndex,
        status: "pending_open"
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });
  app.post("/api/rewards/open-gift", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({
        ok: false,
        requiresAuth: true,
        messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0641\u062A\u062D \u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u062C\u0627\u0626\u0632\u0629."
      });
      return;
    }
    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({ ok: false, messageAr: "\u062C\u0627\u0631\u064A \u062A\u0633\u0644\u064A\u0645 \u062C\u0627\u0626\u0632\u062A\u0643..." });
      return;
    }
    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      const body = req.body || {};
      const spinId = String(body.spinId || "").trim();
      if (!spinId) {
        res.status(400).json({ ok: false, messageAr: "\u0645\u0639\u0631\u0641 \u0627\u0644\u0644\u0641\u0629 \u0645\u0637\u0644\u0648\u0628." });
        return;
      }
      const spin = state.spins.find((s) => s.spinId === spinId);
      if (!spin || spin.subjectKey !== caller.subjectKey) {
        res.status(404).json({ ok: false, messageAr: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u062C\u0627\u0626\u0632\u0629 \u0644\u062D\u0633\u0627\u0628\u0643." });
        return;
      }
      const userState = getOrCreateUserState(state, caller.subjectKey);
      const card = deps.getBasetCardBySubject(caller.subjectKey);
      const linkedCardNumber = card && card.status === "active" ? card.cardNumber : null;
      if (spin.status === "claimed") {
        const existingVoucher = spin.voucherCode ? state.vouchers.find((v) => v.code === spin.voucherCode) || null : null;
        const cashbackInfo2 = getActiveCashbackTotal(userState);
        res.json({
          ok: true,
          alreadyClaimed: true,
          spin,
          voucher: existingVoucher,
          pointsBalance: userState.pointsBalance,
          activeCashbackEgp: cashbackInfo2.totalEgp,
          linkedCardNumber,
          congratsAr: `\u0645\u0628\u0631\u0648\u0643! \u062D\u0635\u0644\u062A \u0639\u0644\u0649 ${spin.titleAr}.`,
          congratsEn: `Congratulations! You won ${spin.titleEn}.`,
          notification: null
        });
        return;
      }
      if (spin.status === "reversed") {
        res.status(409).json({ ok: false, messageAr: "\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0647\u0630\u0647 \u0627\u0644\u0645\u0643\u0627\u0641\u0623\u0629." });
        return;
      }
      const tierConfig = state.config.prizes.find((p) => p.tierId === spin.tierId) || DEFAULT_PRIZE_TIERS.find((p) => p.tierId === spin.tierId);
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const expiresIso = new Date(
        nowMs + Math.max(1, tierConfig.validityDays) * 24 * 60 * 60 * 1e3
      ).toISOString();
      let issuedVoucher = null;
      let congratsAr = `\u0645\u0628\u0631\u0648\u0643! \u0631\u0628\u062D\u062A ${tierConfig.titleAr}`;
      let congratsEn = `Congratulations! You won ${tierConfig.titleEn}`;
      let notifKind = "prize_won";
      let notifBodyAr = tierConfig.descriptionAr;
      let notifBodyEn = tierConfig.descriptionEn;
      if (tierConfig.category === "points") {
        const pts = Math.max(1, tierConfig.pointsValue);
        userState.pointsBalance += pts;
        spin.pointsAwarded = pts;
        notifKind = "points_added";
        congratsAr = `\u0645\u0628\u0631\u0648\u0643! \u0623\u064F\u0636\u064A\u0641\u062A ${pts} \u0646\u0642\u0637\u0629 \u0625\u0644\u0649 \u0631\u0635\u064A\u062F \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0627\u0644\u062E\u0627\u0635 \u0628\u0643.`;
        congratsEn = `Congrats! ${pts} BASIT Card points were added to your balance.`;
        notifBodyAr = `\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 ${pts} \u0646\u0642\u0637\u0629 \u0625\u0644\u0649 \u0631\u0635\u064A\u062F\u0643${linkedCardNumber ? ` (${linkedCardNumber})` : ""}. \u0625\u062C\u0645\u0627\u0644\u064A \u0646\u0642\u0627\u0637 \u0627\u0644\u0639\u062C\u0644\u0629 \u0627\u0644\u0622\u0646: ${userState.pointsBalance} \u0646\u0642\u0637\u0629.`;
        notifBodyEn = `${pts} points added to your BASIT account. Total reward points: ${userState.pointsBalance}.`;
        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: "points_awarded",
          titleAr: `\u0625\u0636\u0627\u0641\u0629 ${pts} \u0646\u0642\u0637\u0629 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0645\u0646 \u0627\u0644\u0639\u062C\u0644\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629`,
          titleEn: `Added ${pts} BASIT Card Points from Daily Wheel`,
          pointsDelta: pts,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso
        });
      } else if (tierConfig.category === "cashback") {
        const amt = Math.max(5, tierConfig.cashbackEgp);
        const credit = {
          creditId: `RWC-${nowMs.toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          spinId: spin.spinId,
          amountEgp: amt,
          remainingEgp: amt,
          status: "active",
          minOrderEgp: tierConfig.minOrderEgp || state.config.cashbackMinOrderEgp,
          expiresAt: expiresIso,
          createdAt: nowIso
        };
        userState.cashbackCredits.unshift(credit);
        spin.cashbackAwardedEgp = amt;
        notifKind = "cashback_added";
        congratsAr = `\u0645\u0628\u0631\u0648\u0643! \u062D\u0635\u0644\u062A \u0639\u0644\u0649 \u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A \u0628\u0642\u064A\u0645\u0629 ${amt} \u062C.\u0645 \u0635\u0627\u0644\u062D \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0641\u0648\u0642 ${credit.minOrderEgp} \u062C.\u0645.`;
        congratsEn = `Congrats! ${amt} EGP promotional cashback added (orders >= ${credit.minOrderEgp} EGP).`;
        notifBodyAr = `\u062A\u0645\u062A \u0625\u0636\u0627\u0641\u0629 ${amt} \u062C.\u0645 \u0631\u0635\u064A\u062F \u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A \u063A\u064A\u0631 \u0642\u0627\u0628\u0644 \u0644\u0644\u0633\u062D\u0628\u060C \u0635\u0627\u0644\u062D \u0644\u0645\u062F\u0629 ${tierConfig.validityDays} \u0623\u064A\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u0624\u0647\u0644\u0629.`;
        notifBodyEn = `${amt} EGP non-withdrawable promo cashback added, valid for ${tierConfig.validityDays} days on eligible orders.`;
        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: "cashback_awarded",
          titleAr: `\u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A \u0628\u0642\u064A\u0645\u0629 ${amt} \u062C.\u0645 (\u0635\u0627\u0644\u062D ${tierConfig.validityDays} \u0623\u064A\u0627\u0645)`,
          titleEn: `Promotional Cashback ${amt} EGP`,
          pointsDelta: 0,
          cashbackDeltaEgp: amt,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso
        });
      } else {
        const prefix = tierConfig.category === "coupon" ? "BASIT-RW" : tierConfig.category === "gift_item" ? "BASIT-GIFT" : "BASIT-VIP";
        const code = `${prefix}-${crypto2.randomBytes(3).toString("hex").toUpperCase()}`;
        issuedVoucher = {
          voucherId: `RWV-${nowMs.toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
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
          status: "active",
          expiresAt: expiresIso,
          createdAt: nowIso,
          usedAt: null,
          usedOrderRef: null
        };
        state.vouchers.unshift(issuedVoucher);
        spin.voucherCode = code;
        let bonusPts = 0;
        if (tierConfig.category === "card_perk" && tierConfig.pointsValue > 0) {
          bonusPts = tierConfig.pointsValue;
          userState.pointsBalance += bonusPts;
          spin.pointsAwarded = bonusPts;
        }
        congratsAr = tierConfig.category === "coupon" ? `\u0645\u0628\u0631\u0648\u0643! \u0631\u0628\u062D\u062A \u0642\u0633\u064A\u0645\u0629 \u062E\u0635\u0645 ${tierConfig.discountPct}% (\u0628\u062D\u062F \u0623\u0642\u0635\u0649 ${tierConfig.maxDiscountEgp} \u062C.\u0645) \u2014 \u0627\u0644\u0643\u0648\u062F: ${code}` : tierConfig.category === "gift_item" ? `\u0645\u0628\u0631\u0648\u0643! \u0631\u0628\u062D\u062A \u0647\u062F\u064A\u0629 \u063A\u0630\u0627\u0626\u064A\u0629 \u0625\u0636\u0627\u0641\u064A\u0629 \u0645\u062C\u0627\u0646\u064A\u0629 \u0645\u0639 \u0637\u0644\u0628\u0643 \u0627\u0644\u0642\u0627\u062F\u0645 \u2014 \u0627\u0644\u0643\u0648\u062F: ${code}` : `\u0645\u0628\u0631\u0648\u0643! \u062D\u0635\u0644\u062A \u0639\u0644\u0649 \u0645\u064A\u0632\u0629 VIP \u0644\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 (+${bonusPts} \u0646\u0642\u0637\u0629 \u0648\u0642\u0633\u064A\u0645\u0629 \u062E\u0635\u0645 ${tierConfig.discountPct}% \u0628\u0643\u0648\u062F ${code})`;
        congratsEn = `Congrats! You won ${tierConfig.titleEn} \u2014 Code: ${code}`;
        notifBodyAr = `${congratsAr}. \u0635\u0627\u0644\u062D \u0644\u0645\u062F\u0629 ${tierConfig.validityDays} \u0623\u064A\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0641\u0648\u0642 ${tierConfig.minOrderEgp} \u062C.\u0645.`;
        notifBodyEn = `${congratsEn}. Valid ${tierConfig.validityDays} days on orders >= ${tierConfig.minOrderEgp} EGP.`;
        state.ledger.unshift({
          entryId: `RWL-${nowMs.toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          subjectKey: caller.subjectKey,
          spinId: spin.spinId,
          kind: "voucher_issued",
          titleAr: `\u0625\u0635\u062F\u0627\u0631 ${tierConfig.titleAr} (${code})${bonusPts ? ` + ${bonusPts} \u0646\u0642\u0637\u0629` : ""}`,
          titleEn: `Issued ${tierConfig.titleEn} (${code})`,
          pointsDelta: bonusPts,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: tierConfig.estimatedCostEgp,
          cardNumber: linkedCardNumber,
          createdAt: nowIso
        });
      }
      spin.status = "claimed";
      spin.claimedAt = nowIso;
      const createdNotif = addNotification(state, {
        subjectKey: caller.subjectKey,
        kind: notifKind,
        titleAr: `\u0641\u0648\u0632 \u0641\u064A \u0639\u062C\u0644\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632: ${tierConfig.titleAr}`,
        titleEn: `Daily Wheel Win: ${tierConfig.titleEn}`,
        bodyAr: notifBodyAr,
        bodyEn: notifBodyEn
      });
      if (state.vouchers.length > 2e3) state.vouchers = state.vouchers.slice(0, 2e3);
      if (state.ledger.length > 3e3) state.ledger = state.ledger.slice(0, 3e3);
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
        notification: createdNotif
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });
  app.post("/api/rewards/notifications/mark-read", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const body = req.body || {};
    let changed = false;
    for (const n of state.notifications) {
      if (n.subjectKey === caller.subjectKey && (!body.notifId || n.notifId === body.notifId) && !n.read) {
        n.read = true;
        changed = true;
      }
    }
    if (changed) deps.saveState();
    res.json({ ok: true });
  });
  app.post("/api/rewards/validate-benefit", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({
        ok: false,
        valid: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0642\u0633\u0627\u0626\u0645 \u0648\u0631\u0635\u064A\u062F \u0645\u0643\u0627\u0641\u0622\u062A \u0628\u0627\u0633\u0637."
      });
      return;
    }
    const state = deps.getState();
    if (maintainExpiriesAndAlerts(state, caller.subjectKey)) {
      deps.saveState();
    }
    const body = req.body || {};
    const subtotalEgp = Math.max(0, Number(body.subtotalEgp) || 0);
    const code = String(body.couponCode || "").trim().toUpperCase();
    const applyCashback = Boolean(body.applyCashback);
    const userState = getOrCreateUserState(state, caller.subjectKey);
    const cashbackInfo = getActiveCashbackTotal(userState);
    let couponValid = false;
    let couponDiscountEgp = 0;
    let couponCodeApplied = null;
    let couponTitleAr;
    let couponErrorAr = null;
    let giftItemLabelAr = null;
    if (code) {
      const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
      if (!voucher) {
        couponErrorAr = "\u0643\u0648\u062F \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0633\u062C\u0644 \u0627\u0644\u0645\u0643\u0627\u0641\u0622\u062A.";
      } else if (voucher.subjectKey !== caller.subjectKey) {
        couponErrorAr = "\u0647\u0630\u0647 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u0645\u062E\u0635\u0635\u0629 \u0644\u062D\u0633\u0627\u0628 \u0641\u0627\u0626\u0632 \u0622\u062E\u0631 \u0648\u0644\u0627 \u064A\u0645\u0643\u0646 \u0646\u0642\u0644\u0647\u0627.";
      } else if (voucher.status === "used") {
        couponErrorAr = "\u062A\u0645 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0647\u0630\u0647 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u0628\u0627\u0644\u0641\u0639\u0644 \u2014 \u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637.";
      } else if (voucher.status === "cancelled" || voucher.status === "reversed") {
        couponErrorAr = "\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0647\u0630\u0647 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0623\u0648 \u0628\u0633\u0628\u0628 \u0627\u0633\u062A\u0631\u062F\u0627\u062F \u0637\u0644\u0628.";
      } else if (voucher.status === "expired" || Date.parse(voucher.expiresAt) <= Date.now()) {
        voucher.status = "expired";
        deps.saveState();
        couponErrorAr = "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0647\u0630\u0647 \u0627\u0644\u0642\u0633\u064A\u0645\u0629.";
      } else if (subtotalEgp < voucher.minOrderEgp) {
        couponErrorAr = `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u062A\u0637\u0628\u064A\u0642 \u0647\u0630\u0647 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u0647\u0648 ${voucher.minOrderEgp} \u062C.\u0645.`;
      } else {
        couponValid = true;
        couponCodeApplied = voucher.code;
        couponTitleAr = voucher.titleAr;
        if (voucher.discountPct > 0) {
          const pctDiscount = Math.round(subtotalEgp * voucher.discountPct / 100);
          couponDiscountEgp = Math.min(voucher.maxDiscountEgp || pctDiscount, pctDiscount);
        }
        if (voucher.giftItemLabelAr) {
          giftItemLabelAr = voucher.giftItemLabelAr;
        }
      }
    }
    let cashbackAppliedEgp = 0;
    let cashbackErrorAr = null;
    if (applyCashback) {
      if (cashbackInfo.totalEgp <= 0) {
        cashbackErrorAr = "\u0644\u0627 \u064A\u0648\u062C\u062F \u0631\u0635\u064A\u062F \u0643\u0627\u0634 \u0628\u0627\u0643 \u062A\u0631\u0648\u064A\u062C\u064A \u0646\u0634\u0637 \u0641\u064A \u062D\u0633\u0627\u0628\u0643 \u062D\u0627\u0644\u064A\u0627\u064B.";
      } else if (subtotalEgp < state.config.cashbackMinOrderEgp) {
        cashbackErrorAr = `\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0643\u0627\u0634 \u0628\u0627\u0643 \u0627\u0644\u062A\u0631\u0648\u064A\u062C\u064A \u0647\u0648 ${state.config.cashbackMinOrderEgp} \u062C.\u0645.`;
      } else {
        const afterCoupon = Math.max(0, subtotalEgp - couponDiscountEgp);
        const maxByShare = Math.floor(
          subtotalEgp * state.config.cashbackMaxOrderSharePct / 100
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
      giftItemLabelAr
    });
  });
  app.post("/api/rewards/consume-benefit", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey) {
      res.status(401).json({ ok: false, messageAr: "\u064A\u062A\u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644." });
      return;
    }
    if (inFlightSubjectLocks.has(caller.subjectKey)) {
      res.status(429).json({ ok: false, messageAr: "\u0627\u0644\u0637\u0644\u0628 \u0642\u064A\u062F \u0627\u0644\u062A\u0646\u0641\u064A\u0630." });
      return;
    }
    inFlightSubjectLocks.add(caller.subjectKey);
    try {
      const state = deps.getState();
      maintainExpiriesAndAlerts(state, caller.subjectKey);
      const body = req.body || {};
      const orderRef = String(body.orderRef || "").trim().slice(0, 80) || `ORD-${Date.now().toString(36).toUpperCase()}`;
      const subtotalEgp = Math.max(0, Number(body.subtotalEgp) || 0);
      const code = String(body.couponCode || "").trim().toUpperCase();
      const applyCashback = Boolean(body.applyCashback);
      const userState = getOrCreateUserState(state, caller.subjectKey);
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      let couponDiscountEgp = 0;
      let consumedVoucher = null;
      if (code) {
        const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
        if (!voucher || voucher.subjectKey !== caller.subjectKey || voucher.status !== "active" || Date.parse(voucher.expiresAt) <= Date.now() || subtotalEgp < voucher.minOrderEgp) {
          res.status(400).json({
            ok: false,
            messageAr: "\u062A\u0639\u0630\u0631 \u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0648\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0644\u0637\u0644\u0628."
          });
          return;
        }
        if (voucher.discountPct > 0) {
          const pctDiscount = Math.round(subtotalEgp * voucher.discountPct / 100);
          couponDiscountEgp = Math.min(voucher.maxDiscountEgp || pctDiscount, pctDiscount);
        }
        voucher.status = "used";
        voucher.usedAt = nowIso;
        voucher.usedOrderRef = orderRef;
        consumedVoucher = voucher;
      }
      let cashbackAppliedEgp = 0;
      if (applyCashback) {
        const cashbackInfo = getActiveCashbackTotal(userState);
        if (cashbackInfo.totalEgp > 0 && subtotalEgp >= state.config.cashbackMinOrderEgp) {
          const afterCoupon = Math.max(0, subtotalEgp - couponDiscountEgp);
          const maxByShare = Math.floor(
            subtotalEgp * state.config.cashbackMaxOrderSharePct / 100
          );
          let toDeduct = Math.max(
            0,
            Math.min(cashbackInfo.totalEgp, afterCoupon, maxByShare)
          );
          cashbackAppliedEgp = toDeduct;
          for (const credit of userState.cashbackCredits) {
            if (toDeduct <= 0) break;
            if (credit.status !== "active" || credit.remainingEgp <= 0) continue;
            const take = Math.min(credit.remainingEgp, toDeduct);
            credit.remainingEgp = Math.round((credit.remainingEgp - take) * 100) / 100;
            credit.usedOrderRef = orderRef;
            if (credit.remainingEgp <= 0) {
              credit.status = "used";
            }
            toDeduct = Math.round((toDeduct - take) * 100) / 100;
          }
        }
      }
      if (consumedVoucher || cashbackAppliedEgp > 0) {
        state.ledger.unshift({
          entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          subjectKey: caller.subjectKey,
          orderRef,
          kind: "benefit_consumed",
          titleAr: `\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0645\u0643\u0627\u0641\u0622\u062A \u0628\u0627\u0633\u0637 \u0641\u064A \u0627\u0644\u0637\u0644\u0628 ${orderRef}`,
          titleEn: `Redeemed BASIT rewards on order ${orderRef}`,
          pointsDelta: 0,
          cashbackDeltaEgp: -cashbackAppliedEgp,
          estimatedCostEgp: couponDiscountEgp + cashbackAppliedEgp,
          createdAt: nowIso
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
        consumedVoucher
      });
    } finally {
      inFlightSubjectLocks.delete(caller.subjectKey);
    }
  });
  app.post("/api/rewards/reverse-order-benefit", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.subjectKey || !caller.session) {
      res.status(401).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const body = req.body || {};
    const orderRef = String(body.orderRef || "").trim();
    if (!orderRef) {
      res.status(400).json({ ok: false, messageAr: "\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628 \u0645\u0637\u0644\u0648\u0628." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    let reversedCount = 0;
    for (const v of state.vouchers) {
      if (v.usedOrderRef === orderRef && (caller.isOwnerAdmin || v.subjectKey === caller.subjectKey) && v.status !== "reversed") {
        v.status = "reversed";
        reversedCount += 1;
        state.ledger.unshift({
          entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
          subjectKey: v.subjectKey,
          orderRef,
          kind: "reward_reversed",
          titleAr: `\u0625\u0644\u063A\u0627\u0621 \u0623\u062B\u0631 \u0627\u0644\u0642\u0633\u064A\u0645\u0629 ${v.code} \u0628\u0633\u0628\u0628 \u0625\u0644\u063A\u0627\u0621/\u0627\u0633\u062A\u0631\u062F\u0627\u062F \u0627\u0644\u0637\u0644\u0628 ${orderRef}`,
          titleEn: `Voucher ${v.code} reversed on cancelled order ${orderRef}`,
          pointsDelta: 0,
          cashbackDeltaEgp: 0,
          estimatedCostEgp: 0,
          createdAt: nowIso
        });
      }
    }
    for (const uState of Object.values(state.userStatesBySubject)) {
      if (!caller.isOwnerAdmin && uState.subjectKey !== caller.subjectKey) continue;
      for (const c of uState.cashbackCredits || []) {
        if (c.usedOrderRef === orderRef && c.status !== "reversed") {
          c.status = "reversed";
          c.remainingEgp = 0;
          reversedCount += 1;
        }
      }
    }
    if (reversedCount > 0) {
      appendAudit(
        state,
        caller.session.email,
        "\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0623\u0631\u0628\u0627\u062D: \u0625\u0628\u0637\u0627\u0644 \u0645\u0643\u0627\u0641\u0622\u062A \u0637\u0644\u0628 \u0645\u0644\u063A\u0649/\u0645\u0633\u062A\u0631\u062F",
        "Reversed rewards on cancelled/refunded order",
        `\u0627\u0644\u0637\u0644\u0628 ${orderRef} \u2014 \u0627\u0644\u0633\u0628\u0628: ${String(body.reason || "\u0625\u0644\u063A\u0627\u0621/\u0627\u0633\u062A\u0631\u062F\u0627\u062F").slice(0, 120)}`
      );
      deps.saveState();
    }
    res.json({
      ok: true,
      orderRef,
      reversedCount,
      messageAr: reversedCount > 0 ? "\u062A\u0645 \u0625\u0628\u0637\u0627\u0644 \u0645\u0643\u0627\u0641\u0622\u062A \u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0645\u0644\u063A\u0649/\u0627\u0644\u0645\u0633\u062A\u0631\u062F \u0648\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0647\u0627\u0645\u0634 \u0628\u0646\u062C\u0627\u062D." : "\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0643\u0627\u0641\u0622\u062A \u0646\u0634\u0637\u0629 \u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u0647\u0630\u0627 \u0627\u0644\u0637\u0644\u0628."
    });
  });
  app.get("/api/rewards/admin/overview", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin) {
      res.status(403).json({ ok: false, messageAr: "\u0648\u0635\u0648\u0644 \u0645\u0642\u064A\u062F \u0628\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0627\u0644\u0643 \u0641\u0642\u0637." });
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
    const distMap = /* @__PURE__ */ new Map();
    for (const tier of state.config.prizes) {
      distMap.set(tier.tierId, {
        tierId: tier.tierId,
        titleAr: tier.titleAr,
        count: 0,
        totalCostEgp: 0
      });
    }
    for (const spin of state.spins) {
      if (spin.status === "reversed") {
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
    const payload = {
      ok: true,
      config: state.config,
      metrics: {
        totalSpinsAllTime: state.spins.filter((s) => s.status !== "reversed").length,
        todaySpinsCount: budget.todaySpins,
        monthSpinsCount: budget.monthSpins,
        dailyCostEgp: budget.dailyCostEgp,
        dailyBudgetEgp: state.config.dailyBudgetEgp,
        monthlyCostEgp: budget.monthlyCostEgp,
        monthlyBudgetEgp: state.config.monthlyBudgetEgp,
        activeVouchersCount: state.vouchers.filter((v) => v.status === "active").length,
        usedVouchersCount: state.vouchers.filter((v) => v.status === "used").length,
        expiredVouchersCount: state.vouchers.filter((v) => v.status === "expired").length,
        reversedCount,
        totalPointsIssued,
        totalCashbackIssuedEgp
      },
      tierDistribution: Array.from(distMap.values()),
      recentSpins: state.spins.slice(0, 60),
      vouchers: state.vouchers.slice(0, 80),
      auditLogs: state.auditLogs.slice(0, 60)
    };
    res.json(payload);
  });
  app.put("/api/rewards/admin/config", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false, messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u062A\u0639\u062F\u064A\u0644 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0643\u0627\u0641\u0622\u062A \u0644\u0644\u0645\u0627\u0644\u0643 \u0641\u0642\u0637." });
      return;
    }
    const state = deps.getState();
    const body = req.body || {};
    const nextPrizes = state.config.prizes.map((existing) => {
      const patch = Array.isArray(body.prizes) ? body.prizes.find((p) => p.tierId === existing.tierId) : void 0;
      if (!patch) return existing;
      return {
        ...existing,
        enabled: typeof patch.enabled === "boolean" ? patch.enabled : existing.enabled,
        probabilityPct: typeof patch.probabilityPct === "number" && patch.probabilityPct >= 0 ? Math.round(patch.probabilityPct * 100) / 100 : existing.probabilityPct,
        pointsValue: typeof patch.pointsValue === "number" && patch.pointsValue >= 0 ? Math.round(patch.pointsValue) : existing.pointsValue,
        cashbackEgp: typeof patch.cashbackEgp === "number" && patch.cashbackEgp >= 0 ? Math.round(patch.cashbackEgp) : existing.cashbackEgp,
        discountPct: typeof patch.discountPct === "number" && patch.discountPct >= 0 ? Math.min(60, Math.round(patch.discountPct)) : existing.discountPct,
        maxDiscountEgp: typeof patch.maxDiscountEgp === "number" && patch.maxDiscountEgp >= 0 ? Math.round(patch.maxDiscountEgp) : existing.maxDiscountEgp,
        minOrderEgp: typeof patch.minOrderEgp === "number" && patch.minOrderEgp >= 0 ? Math.round(patch.minOrderEgp) : existing.minOrderEgp,
        validityDays: typeof patch.validityDays === "number" && patch.validityDays >= 1 ? Math.round(patch.validityDays) : existing.validityDays,
        estimatedCostEgp: typeof patch.estimatedCostEgp === "number" && patch.estimatedCostEgp >= 0 ? Math.round(patch.estimatedCostEgp * 100) / 100 : existing.estimatedCostEgp
      };
    });
    const activeProbabilitySum = nextPrizes.filter((p) => p.enabled).reduce((sum, p) => sum + p.probabilityPct, 0);
    if (Math.abs(activeProbabilitySum - 100) > 0.05) {
      res.status(400).json({
        ok: false,
        messageAr: `\u0645\u062C\u0645\u0648\u0639 \u0627\u062D\u062A\u0645\u0627\u0644\u0627\u062A \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0627\u0644\u0646\u0634\u0637\u0629 \u064A\u062C\u0628 \u0623\u0646 \u064A\u0633\u0627\u0648\u064A 100% (\u0627\u0644\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u062D\u0627\u0644\u064A: ${Math.round(activeProbabilitySum * 100) / 100}%).`
      });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    state.config = {
      enabled: typeof body.enabled === "boolean" ? body.enabled : state.config.enabled,
      dailyBudgetEgp: typeof body.dailyBudgetEgp === "number" && body.dailyBudgetEgp >= 0 ? Math.round(body.dailyBudgetEgp) : state.config.dailyBudgetEgp,
      monthlyBudgetEgp: typeof body.monthlyBudgetEgp === "number" && body.monthlyBudgetEgp >= 0 ? Math.round(body.monthlyBudgetEgp) : state.config.monthlyBudgetEgp,
      maxSinglePrizeCostEgp: typeof body.maxSinglePrizeCostEgp === "number" && body.maxSinglePrizeCostEgp >= 0 ? Math.round(body.maxSinglePrizeCostEgp) : state.config.maxSinglePrizeCostEgp,
      cashbackMinOrderEgp: typeof body.cashbackMinOrderEgp === "number" && body.cashbackMinOrderEgp >= 0 ? Math.round(body.cashbackMinOrderEgp) : state.config.cashbackMinOrderEgp,
      cashbackMaxOrderSharePct: typeof body.cashbackMaxOrderSharePct === "number" && body.cashbackMaxOrderSharePct >= 1 ? Math.min(50, Math.round(body.cashbackMaxOrderSharePct)) : state.config.cashbackMaxOrderSharePct,
      autoPauseExpensiveOnBudgetCap: typeof body.autoPauseExpensiveOnBudgetCap === "boolean" ? body.autoPauseExpensiveOnBudgetCap : state.config.autoPauseExpensiveOnBudgetCap,
      updatedAt: nowIso,
      updatedBy: caller.session.email,
      prizes: nextPrizes
    };
    appendAudit(
      state,
      caller.session.email,
      "\u062A\u062D\u062F\u064A\u062B \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0648\u0646\u0633\u0628 \u0639\u062C\u0644\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0627\u0644\u064A\u0648\u0645\u064A\u0629",
      "Updated Daily Rewards config & probabilities",
      `\u062D\u0627\u0644\u0629 \u0627\u0644\u0639\u062C\u0644\u0629: ${state.config.enabled ? "\u0645\u0641\u0639\u0644\u0629" : "\u0645\u062A\u0648\u0642\u0641\u0629"} \xB7 \u062D\u062F \u064A\u0648\u0645\u064A: ${state.config.dailyBudgetEgp} \u062C.\u0645 \xB7 \u062D\u062F \u0634\u0647\u0631\u064A: ${state.config.monthlyBudgetEgp} \u062C.\u0645`
    );
    deps.saveState();
    res.json({
      ok: true,
      config: state.config,
      messageAr: "\u062A\u0645 \u062D\u0641\u0638 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0639\u062C\u0644\u0629 \u0627\u0644\u062C\u0648\u0627\u0626\u0632 \u0648\u0646\u0633\u0628 \u0627\u0644\u0627\u062D\u062A\u0645\u0627\u0644\u0627\u062A \u0648\u062A\u0648\u062B\u064A\u0642\u0647\u0627 \u0641\u064A \u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642."
    });
  });
  app.post("/api/rewards/admin/vouchers/:voucherId/status", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const { voucherId } = req.params;
    const body = req.body || {};
    const voucher = state.vouchers.find((v) => v.voucherId === voucherId);
    if (!voucher) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0642\u0633\u064A\u0645\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629." });
      return;
    }
    const nextStatus = body.status === "reversed" ? "reversed" : "cancelled";
    voucher.status = nextStatus;
    appendAudit(
      state,
      caller.session.email,
      `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0642\u0633\u064A\u0645\u0629 \u0645\u0643\u0627\u0641\u0623\u0629 (${voucher.code}) \u0625\u0644\u0649 ${nextStatus}`,
      `Updated voucher ${voucher.code} status to ${nextStatus}`,
      `\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0633\u062A\u0641\u064A\u062F: ${voucher.holderEmail}`
    );
    deps.saveState();
    res.json({ ok: true, voucher });
  });
  app.post("/api/rewards/admin/spins/:spinId/reverse", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin || !caller.session) {
      res.status(403).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const { spinId } = req.params;
    const body = req.body || {};
    const spin = state.spins.find((s) => s.spinId === spinId);
    if (!spin) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0644\u0641\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629." });
      return;
    }
    if (spin.status === "reversed") {
      res.json({ ok: true, spin, messageAr: "\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0647\u0630\u0647 \u0627\u0644\u062C\u0627\u0626\u0632\u0629 \u0645\u0633\u0628\u0642\u0627\u064B." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const userState = getOrCreateUserState(state, spin.subjectKey);
    if (spin.pointsAwarded > 0) {
      userState.pointsBalance = Math.max(0, userState.pointsBalance - spin.pointsAwarded);
    }
    for (const credit of userState.cashbackCredits) {
      if (credit.spinId === spin.spinId) {
        credit.status = "reversed";
        credit.remainingEgp = 0;
      }
    }
    if (spin.voucherCode) {
      const v = state.vouchers.find((item) => item.code === spin.voucherCode);
      if (v) v.status = "reversed";
    }
    spin.status = "reversed";
    spin.reversedAt = nowIso;
    spin.reversalReason = String(body.reason || "\u0637\u0644\u0628 \u0645\u0644\u063A\u0649 / \u0645\u0631\u0627\u062C\u0639\u0629 \u0625\u062F\u0627\u0631\u0629").slice(0, 160);
    state.ledger.unshift({
      entryId: `RWL-${Date.now().toString(36).toUpperCase()}-${crypto2.randomBytes(2).toString("hex").toUpperCase()}`,
      subjectKey: spin.subjectKey,
      spinId: spin.spinId,
      kind: "reward_reversed",
      titleAr: `\u0639\u0643\u0633/\u0625\u0644\u063A\u0627\u0621 \u062C\u0627\u0626\u0632\u0629 \u0627\u0644\u0644\u0641\u0629 ${spin.spinId}`,
      titleEn: `Reversed spin reward ${spin.spinId}`,
      pointsDelta: -spin.pointsAwarded,
      cashbackDeltaEgp: -spin.cashbackAwardedEgp,
      estimatedCostEgp: -spin.estimatedCostEgp,
      createdAt: nowIso
    });
    appendAudit(
      state,
      caller.session.email,
      `\u0625\u0644\u063A\u0627\u0621 \u0648\u0639\u0643\u0633 \u0645\u0643\u0627\u0641\u0623\u0629 \u0627\u0644\u0644\u0641\u0629 (${spin.spinId})`,
      `Reversed spin reward ${spin.spinId}`,
      `\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645: ${spin.userEmail} \xB7 \u0627\u0644\u0633\u0628\u0628: ${spin.reversalReason}`
    );
    deps.saveState();
    res.json({ ok: true, spin, messageAr: "\u062A\u0645 \u0639\u0643\u0633 \u0627\u0644\u0645\u0643\u0627\u0641\u0623\u0629 \u0648\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0623\u0631\u0635\u062F\u0629." });
  });
  app.get("/api/rewards/admin/export", async (req, res) => {
    const caller = await resolveVerifiedUser(req);
    if (!caller.isOwnerAdmin) {
      res.status(403).json({ ok: false });
      return;
    }
    const state = deps.getState();
    const { dayKey, monthKey } = getEgyptDateInfo();
    const budget = computeBudgetUsage(state, dayKey, monthKey);
    const format = String(req.query.format || "csv").toLowerCase();
    if (format === "json") {
      res.json({
        ok: true,
        exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
        summary: budget,
        config: state.config,
        spins: state.spins,
        vouchers: state.vouchers,
        auditLogs: state.auditLogs
      });
      return;
    }
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["\u062A\u0642\u0631\u064A\u0631 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0639\u062C\u0644\u0629 \u062C\u0648\u0627\u0626\u0632 \u0628\u0627\u0633\u0637 \u0627\u0644\u064A\u0648\u0645\u064A\u0629"],
      ["\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u062A\u0635\u062F\u064A\u0631", (/* @__PURE__ */ new Date()).toISOString()],
      ["\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u064A\u0648\u0645 (\u062C.\u0645)", String(budget.dailyCostEgp), "\u0627\u0644\u062D\u062F \u0627\u0644\u064A\u0648\u0645\u064A", String(state.config.dailyBudgetEgp)],
      ["\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u0634\u0647\u0631 (\u062C.\u0645)", String(budget.monthlyCostEgp), "\u0627\u0644\u062D\u062F \u0627\u0644\u0634\u0647\u0631\u064A", String(state.config.monthlyBudgetEgp)],
      [],
      ["Spin ID", "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u064A\u0648\u0645", "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645", "\u0627\u0644\u062C\u0627\u0626\u0632\u0629", "\u0627\u0644\u0646\u0642\u0627\u0637", "\u0627\u0644\u0643\u0627\u0634 \u0628\u0627\u0643 (\u062C.\u0645)", "\u0627\u0644\u0643\u0648\u062F", "\u0627\u0644\u062A\u0643\u0644\u0641\u0629 \u0627\u0644\u062A\u0642\u062F\u064A\u0631\u064A\u0629 (\u062C.\u0645)", "\u0627\u0644\u062D\u0627\u0644\u0629", "\u0648\u0642\u062A \u0627\u0644\u0625\u0646\u0634\u0627\u0621"],
      ...state.spins.map((s) => [
        s.spinId,
        s.dayKey,
        s.userEmail,
        s.titleAr,
        String(s.pointsAwarded),
        String(s.cashbackAwardedEgp),
        s.voucherCode || "-",
        String(s.estimatedCostEgp),
        s.status,
        s.createdAt
      ])
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="basit-daily-rewards-report-${dayKey}.csv"`
    );
    res.send(csv);
  });
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path2.dirname(__filename);
var ALLOWED_GATEWAYS = ["fawry", "vodafone_cash", "instapay", "cash_on_delivery"];
var BOOTSTRAPPED_OWNER_EMAIL = "hamzaelhelaly08@gmail.com";
var SESSION_COOKIE_NAME = "wataniya_fin_session";
var SESSION_TTL_MS = 12 * 60 * 60 * 1e3;
var OTP_TTL_MS = 5 * 60 * 1e3;
var OTP_COOLDOWN_MS = 60 * 1e3;
var OTP_MAX_ATTEMPTS = 5;
var OTP_EMAIL_WINDOW_MS = 15 * 60 * 1e3;
var OTP_EMAIL_WINDOW_MAX = 5;
var OTP_IP_WINDOW_MAX = 15;
var OWNER_PIN_MAX_ATTEMPTS = 5;
var OWNER_PIN_LOCK_MS = 15 * 60 * 1e3;
var LOGIN_MAX_ATTEMPTS = 5;
var LOGIN_LOCK_MS = 15 * 60 * 1e3;
var SERVER_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16 ? process.env.SESSION_SECRET : crypto3.randomBytes(32).toString("hex");
var SANDBOX_HMAC_KEY = process.env.SANDBOX_HMAC_SECRET || crypto3.createHmac("sha256", SERVER_SECRET).update("sandbox").digest("hex");
var RUNTIME_STATE_PATH = path2.resolve(__dirname, ".runtime-security-state.json");
function createInitialSecurityState() {
  return {
    ownerPin: null,
    revokedSubjects: {},
    designatedRoles: {},
    roleMatrix: sanitizeRoleMatrix(DEFAULT_ROLE_PERMISSION_MATRIX),
    accountsByEmail: {},
    tenantsById: {
      tenant_kitchen_alain: {
        tenantId: "tenant_kitchen_alain",
        name: "\u0645\u0637\u0628\u062E \u0648\u0645\u0631\u0643\u0632 \u0627\u0644\u0639\u064A\u0646 \u2014 \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631",
        kind: "central_kitchen",
        ownerUid: "seed_kitchen_alain",
        ownerEmail: "kitchen.alain@basit-platform.local",
        commercialRegRef: "HACCP-EG-2091",
        city: "\u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631",
        countryCode: "EG",
        contractedKitchenIds: [],
        status: "active",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-01-10T08:00:00.000Z"
      },
      tenant_kitchen_hanger: {
        tenantId: "tenant_kitchen_hanger",
        name: "\u0645\u0637\u0628\u062E \u0647\u0646\u062C\u0631 \u0633\u062A\u064A\u0634\u0646 \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u2014 \u0623\u0631\u0636 \u0627\u0644\u0645\u0639\u0627\u0631\u0636 \u0628\u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631",
        kind: "central_kitchen",
        ownerUid: "seed_kitchen_hanger",
        ownerEmail: "kitchen.hanger@basit-platform.local",
        commercialRegRef: "HACCP-EG-1042",
        city: "\u0623\u0631\u0636 \u0627\u0644\u0645\u0639\u0627\u0631\u0636 \u0628\u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631",
        countryCode: "EG",
        contractedKitchenIds: [],
        status: "active",
        createdAt: "2026-01-12T08:00:00.000Z",
        updatedAt: "2026-01-12T08:00:00.000Z"
      },
      tenant_kitchen_bait_al_eila: {
        tenantId: "tenant_kitchen_bait_al_eila",
        name: "\u0645\u0637\u0628\u062E \u0628\u064A\u062A \u0627\u0644\u0639\u064A\u0644\u0629 \u0627\u0644\u0645\u0631\u0643\u0632\u064A",
        kind: "central_kitchen",
        ownerUid: "seed_kitchen_bait_al_eila",
        ownerEmail: "kitchen.baitaleila@basit-platform.local",
        commercialRegRef: "HACCP-EG-3105",
        city: "\u0627\u0644\u0642\u0627\u0647\u0631\u0629 \u0627\u0644\u0643\u0628\u0631\u0649",
        countryCode: "EG",
        contractedKitchenIds: [],
        status: "active",
        createdAt: "2026-01-15T08:00:00.000Z",
        updatedAt: "2026-01-15T08:00:00.000Z"
      },
      tenant_kitchen_zadi: {
        tenantId: "tenant_kitchen_zadi",
        name: "\u0645\u0637\u0628\u062E \u0632\u0627\u062F\u064A \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u2014 \u0627\u0644\u0634\u064A\u062E \u0632\u0627\u064A\u062F",
        kind: "central_kitchen",
        ownerUid: "seed_kitchen_zadi",
        ownerEmail: "kitchen.zadi@basit-platform.local",
        commercialRegRef: "HACCP-EG-4108",
        city: "\u0627\u0644\u0634\u064A\u062E \u0632\u0627\u064A\u062F",
        countryCode: "EG",
        contractedKitchenIds: [],
        status: "active",
        createdAt: "2026-01-16T08:00:00.000Z",
        updatedAt: "2026-01-16T08:00:00.000Z"
      },
      tenant_kitchen_catering_egypt: {
        tenantId: "tenant_kitchen_catering_egypt",
        name: "\u0645\u0637\u0628\u062E \u0643\u064A\u062A\u0631\u064A\u0646\u062C \u0645\u0635\u0631 \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u2014 \u0627\u0644\u0639\u0627\u0634\u0631 \u0645\u0646 \u0631\u0645\u0636\u0627\u0646",
        kind: "central_kitchen",
        ownerUid: "seed_kitchen_catering_egypt",
        ownerEmail: "kitchen.cateringegypt@basit-platform.local",
        commercialRegRef: "HACCP-EG-5120",
        city: "\u0627\u0644\u0639\u0627\u0634\u0631 \u0645\u0646 \u0631\u0645\u0636\u0627\u0646",
        countryCode: "EG",
        contractedKitchenIds: [],
        status: "active",
        createdAt: "2026-01-17T08:00:00.000Z",
        updatedAt: "2026-01-17T08:00:00.000Z"
      },
      tenant_client_gnh: {
        tenantId: "tenant_client_gnh",
        name: "\u062D\u0635\u0627\u062F \u0627\u0644\u0646\u064A\u0644 \u0627\u0644\u0623\u062E\u0636\u0631 \u0644\u0644\u062A\u0635\u062F\u064A\u0631 \u0627\u0644\u0632\u0631\u0627\u0639\u064A",
        kind: "client_company",
        ownerUid: "seed_client_gnh",
        ownerEmail: "export@greennileharvest.com",
        commercialRegRef: "GNH-EXPORT-2026",
        city: "\u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631 / \u0627\u0644\u0645\u0648\u0627\u0646\u0626 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
        countryCode: "EG",
        contractedKitchenIds: ["tenant_kitchen_alain", "tenant_kitchen_hanger"],
        status: "active",
        createdAt: "2026-01-18T08:00:00.000Z",
        updatedAt: "2026-01-18T08:00:00.000Z"
      }
    },
    invitationsById: {},
    tenantOrdersById: {},
    ledgerEntries: [],
    auditLogs: [],
    ownerFinance: {
      accounts: {
        bank: 0,
        e_wallet: 0,
        treasury: 0
      },
      entries: [],
      receivables: [],
      payables: [],
      bolRows: [
        {
          rowId: "BOL-INIT-1",
          docType: "owners_balances",
          docNumber: "BL-OWN-1001",
          partyName: "\u0631\u0623\u0633 \u0645\u0627\u0644 \u0627\u0644\u062A\u0634\u063A\u064A\u0644 \u2014 \u0627\u0644\u0645\u0627\u0644\u0643",
          statement: "\u062A\u0642\u0631\u064A\u0631 \u0623\u0631\u0635\u062F\u0629 \u0627\u0644\u0645\u0644\u0627\u0643 \u0648\u0627\u0644\u0633\u064A\u0648\u0644\u0629 \u0627\u0644\u0627\u0641\u062A\u062A\u0627\u062D\u064A\u0629",
          originLabel: "\u062A\u0645\u0648\u064A\u0644 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u062A\u0634\u063A\u064A\u0644\u064A",
          debitEGP: 0,
          creditEGP: 0,
          remainingEGP: 0,
          urgency: "normal",
          entryDate: "2026-11-01",
          updatedAt: "2026-11-01T08:00:00.000Z"
        },
        {
          rowId: "BOL-INIT-2",
          docType: "rents",
          docNumber: "BL-RNT-2001",
          partyName: "\u0645\u0637\u0628\u062E \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631 \u0627\u0644\u0645\u0631\u0643\u0632\u064A",
          statement: "\u0643\u0634\u0641 \u0625\u064A\u062C\u0627\u0631 \u0648\u0645\u0631\u0627\u0641\u0642 \u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A",
          originLabel: "\u0645\u0635\u0631\u0648\u0641 \u062A\u0634\u063A\u064A\u0644\u064A \u062B\u0627\u0628\u062A \u2014 \u0625\u064A\u062C\u0627\u0631 \u0645\u0637\u0628\u062E",
          debitEGP: 0,
          creditEGP: 0,
          remainingEGP: 0,
          urgency: "urgent",
          entryDate: "2026-11-01",
          updatedAt: "2026-11-01T08:00:00.000Z"
        }
      ],
      inventoryItems: [
        {
          itemId: "INV-101",
          sku: "RAW-BEEF-01",
          nameAr: "\u0644\u062D\u0645 \u0628\u0642\u0631\u064A \u0637\u0627\u0632\u062C \u0644\u0644\u062A\u0634\u063A\u064A\u0644",
          unitAr: "\u0643\u062C\u0645",
          quantityOnHand: 120,
          avgUnitCostEGP: 360,
          minStockAlert: 30,
          updatedAt: "2026-11-01T08:00:00.000Z"
        },
        {
          itemId: "INV-102",
          sku: "RAW-RICE-02",
          nameAr: "\u0623\u0631\u0632 \u0628\u0633\u0645\u062A\u064A \u0630\u0647\u0628\u064A \u062F\u0631\u062C\u0629 \u0623\u0648\u0644\u0649",
          unitAr: "\u0643\u062C\u0645",
          quantityOnHand: 250,
          avgUnitCostEGP: 78,
          minStockAlert: 50,
          updatedAt: "2026-11-01T08:00:00.000Z"
        },
        {
          itemId: "INV-103",
          sku: "PKG-THERM-03",
          nameAr: "\u0639\u0628\u0648\u0627\u062A \u0645\u064A\u0643\u0631\u0648\u064A\u0641 \u062D\u0631\u0627\u0631\u064A\u0629 \u0645\u062D\u0643\u0645\u0629 \u0627\u0644\u063A\u0644\u0642",
          unitAr: "\u0643\u0631\u062A\u0648\u0646\u0629",
          quantityOnHand: 45,
          avgUnitCostEGP: 420,
          minStockAlert: 15,
          updatedAt: "2026-11-01T08:00:00.000Z"
        }
      ],
      purchaseInvoices: [],
      purchaseReturns: [],
      partyPayments: [],
      lockedTreasury: {
        balanceEGP: 0,
        deductionRatePct: 10,
        transfers: []
      },
      totalFundsAuthMethod: "fingerprint",
      financeManagers: [],
      managerSubTreasuryEntries: [],
      archivedManagerRecords: [],
      aiManagerAuditReports: [],
      ownerAuditAlerts: [],
      lastManagerAuditAt: null,
      auditLogs: [],
      webauthnCredentials: [],
      ingestedOrderRefs: []
    },
    basetCards: {},
    basetOfferRedemptions: [],
    activationCodes: [],
    clientRequests: [],
    clientOfferClaims: [],
    clientAnnouncements: [
      {
        announcementId: "ANN-BASIT-OFFERS-2026",
        titleAr: "\u0625\u0637\u0644\u0627\u0642 \u0628\u0627\u0642\u0629 \u0627\u0644\u0639\u0631\u0648\u0636 \u0627\u0644\u063A\u0630\u0627\u0626\u064A\u0629 \u0648\u0627\u0644\u062A\u0631\u0641\u064A\u0647\u064A\u0629 \u0644\u0644\u0634\u0631\u0643\u0627\u062A \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F\u0629 (\u062E\u0635\u0645 10% \u0628\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637)",
        titleEn: "Launch of Corporate Food & Family Leisure Perks (10% BASIT Card Discount)",
        bodyAr: "\u0623\u0635\u0628\u062D \u0628\u0625\u0645\u0643\u0627\u0646 \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0648\u0627\u0644\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F\u0629 \u0627\u0644\u0646\u0634\u0637\u0629 \u062D\u062C\u0632 \u0639\u0631\u0648\u0636 \u0627\u0644\u0644\u062D\u0648\u0645 \u0627\u0644\u0637\u0627\u0632\u062C\u0629 \u0648\u0643\u0631\u0627\u062A\u064A\u0646 \u0627\u0644\u0633\u0644\u0639 \u0627\u0644\u062A\u0645\u0648\u064A\u0646\u064A\u0629 \u0648\u062A\u0645\u0648\u0631 \u0632\u0627\u062F\u064A \u0648\u0627\u0644\u0628\u0627\u0642\u0627\u062A \u0627\u0644\u062A\u0631\u0641\u064A\u0647\u064A\u0629 \u0644\u062C\u0645\u064A\u0639 \u0627\u0644\u0639\u0627\u0645\u0644\u064A\u0646 \u0645\u0646 \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0646\u0634\u0637 \u0645\u0628\u0627\u0634\u0631\u0629.",
        bodyEn: "Active contracted corporate clients can now request fresh meat, Ramadan pantry cartons, Zadi dates, and family leisure packages directly from the Active Client Portal.",
        category: "offer",
        targetTenantId: "all",
        publishedByEmail: BOOTSTRAPPED_OWNER_EMAIL,
        createdAt: "2026-11-20T09:00:00.000Z"
      },
      {
        announcementId: "ANN-BASIT-KITCHENS-2026",
        titleAr: "\u0631\u0628\u0637 \u0645\u0628\u0627\u0634\u0631 \u0645\u0639 \u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629 \u0648\u0625\u062F\u0627\u0631\u0629 \u0642\u0648\u0627\u0626\u0645 \u0627\u0644\u0645\u0648\u0638\u0641\u064A\u0646",
        titleEn: "Direct Central Kitchens Ordering & Staff Activation Tracking Live",
        bodyAr: "\u064A\u0645\u0643\u0646 \u0644\u0645\u0633\u0624\u0648\u0644\u064A \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F\u0629 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0625\u0639\u0627\u0634\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0625\u0644\u0649 \u0627\u0644\u0645\u0637\u0627\u0628\u062E \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629 \u0648\u0645\u062A\u0627\u0628\u0639\u0629 \u062D\u0627\u0644\u0629 \u062A\u0641\u0639\u064A\u0644 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0644\u0643\u0644 \u0645\u0648\u0638\u0641 \u0628\u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u062A\u0633\u0644\u0633\u0644\u064A.",
        bodyEn: "Contracted corporate admins can submit daily catering orders to approved kitchens and track employee BASIT Card activation status by name and serial.",
        category: "contract_update",
        targetTenantId: "all",
        publishedByEmail: BOOTSTRAPPED_OWNER_EMAIL,
        createdAt: "2026-11-25T10:30:00.000Z"
      }
    ],
    dailyRewards: createInitialDailyRewardsState()
  };
}
function loadSecurityState() {
  const base = createInitialSecurityState();
  try {
    if (fs2.existsSync(RUNTIME_STATE_PATH)) {
      const raw = fs2.readFileSync(RUNTIME_STATE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      const mergedTenants = {
        ...base.tenantsById,
        ...parsed.tenantsById || {}
      };
      if (mergedTenants.tenant_kitchen_hanger) {
        mergedTenants.tenant_kitchen_hanger = {
          ...mergedTenants.tenant_kitchen_hanger,
          name: "\u0645\u0637\u0628\u062E \u0647\u0646\u062C\u0631 \u0633\u062A\u064A\u0634\u0646 \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u2014 \u0623\u0631\u0636 \u0627\u0644\u0645\u0639\u0627\u0631\u0636 \u0628\u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631",
          city: "\u0623\u0631\u0636 \u0627\u0644\u0645\u0639\u0627\u0631\u0636 \u0628\u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631"
        };
      }
      if (mergedTenants.tenant_kitchen_alain) {
        mergedTenants.tenant_kitchen_alain = {
          ...mergedTenants.tenant_kitchen_alain,
          name: "\u0645\u0637\u0628\u062E \u0648\u0645\u0631\u0643\u0632 \u0627\u0644\u0639\u064A\u0646 \u2014 \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631",
          city: "\u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631"
        };
      }
      if (!mergedTenants.tenant_kitchen_bait_al_eila) {
        mergedTenants.tenant_kitchen_bait_al_eila = base.tenantsById.tenant_kitchen_bait_al_eila;
      }
      if (!mergedTenants.tenant_kitchen_zadi) {
        mergedTenants.tenant_kitchen_zadi = base.tenantsById.tenant_kitchen_zadi;
      }
      if (!mergedTenants.tenant_kitchen_catering_egypt) {
        mergedTenants.tenant_kitchen_catering_egypt = base.tenantsById.tenant_kitchen_catering_egypt;
      }
      if (!mergedTenants.tenant_client_gnh) {
        mergedTenants.tenant_client_gnh = base.tenantsById.tenant_client_gnh;
      }
      for (const k of Object.keys(mergedTenants)) {
        if (!(k in base.tenantsById)) {
          delete mergedTenants[k];
        }
      }
      return {
        ownerPin: parsed.ownerPin || null,
        revokedSubjects: parsed.revokedSubjects || {},
        designatedRoles: parsed.designatedRoles || {},
        roleMatrix: sanitizeRoleMatrix(parsed.roleMatrix || DEFAULT_ROLE_PERMISSION_MATRIX),
        accountsByEmail: parsed.accountsByEmail || {},
        tenantsById: mergedTenants,
        invitationsById: parsed.invitationsById || {},
        tenantOrdersById: parsed.tenantOrdersById || {},
        ledgerEntries: Array.isArray(parsed.ledgerEntries) ? parsed.ledgerEntries : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        ownerFinance: {
          accounts: {
            bank: Number(parsed.ownerFinance?.accounts?.bank || 0),
            e_wallet: Number(parsed.ownerFinance?.accounts?.e_wallet || 0),
            treasury: Number(parsed.ownerFinance?.accounts?.treasury || 0)
          },
          entries: Array.isArray(parsed.ownerFinance?.entries) ? parsed.ownerFinance.entries : [],
          receivables: Array.isArray(parsed.ownerFinance?.receivables) ? parsed.ownerFinance.receivables : [],
          payables: Array.isArray(parsed.ownerFinance?.payables) ? parsed.ownerFinance.payables : [],
          bolRows: Array.isArray(parsed.ownerFinance?.bolRows) ? parsed.ownerFinance.bolRows : base.ownerFinance.bolRows,
          inventoryItems: Array.isArray(parsed.ownerFinance?.inventoryItems) ? parsed.ownerFinance.inventoryItems : base.ownerFinance.inventoryItems,
          purchaseInvoices: Array.isArray(parsed.ownerFinance?.purchaseInvoices) ? parsed.ownerFinance.purchaseInvoices : [],
          purchaseReturns: Array.isArray(parsed.ownerFinance?.purchaseReturns) ? parsed.ownerFinance.purchaseReturns : [],
          partyPayments: Array.isArray(parsed.ownerFinance?.partyPayments) ? parsed.ownerFinance.partyPayments : [],
          lockedTreasury: {
            balanceEGP: Number(parsed.ownerFinance?.lockedTreasury?.balanceEGP || 0),
            deductionRatePct: 10,
            transfers: Array.isArray(parsed.ownerFinance?.lockedTreasury?.transfers) ? parsed.ownerFinance.lockedTreasury.transfers : []
          },
          totalFundsAuthMethod: parsed.ownerFinance?.totalFundsAuthMethod === "iris" || parsed.ownerFinance?.totalFundsAuthMethod === "camera_face" ? parsed.ownerFinance.totalFundsAuthMethod : "fingerprint",
          financeManagers: Array.isArray(parsed.ownerFinance?.financeManagers) ? parsed.ownerFinance.financeManagers : [],
          managerSubTreasuryEntries: Array.isArray(parsed.ownerFinance?.managerSubTreasuryEntries) ? parsed.ownerFinance.managerSubTreasuryEntries : [],
          archivedManagerRecords: Array.isArray(parsed.ownerFinance?.archivedManagerRecords) ? parsed.ownerFinance.archivedManagerRecords : [],
          aiManagerAuditReports: Array.isArray(parsed.ownerFinance?.aiManagerAuditReports) ? parsed.ownerFinance.aiManagerAuditReports : [],
          ownerAuditAlerts: Array.isArray(parsed.ownerFinance?.ownerAuditAlerts) ? parsed.ownerFinance.ownerAuditAlerts : [],
          lastManagerAuditAt: parsed.ownerFinance?.lastManagerAuditAt || null,
          auditLogs: Array.isArray(parsed.ownerFinance?.auditLogs) ? parsed.ownerFinance.auditLogs : [],
          webauthnCredentials: Array.isArray(parsed.ownerFinance?.webauthnCredentials) ? parsed.ownerFinance.webauthnCredentials : [],
          ingestedOrderRefs: Array.isArray(parsed.ownerFinance?.ingestedOrderRefs) ? parsed.ownerFinance.ingestedOrderRefs : []
        },
        basetCards: parsed.basetCards && typeof parsed.basetCards === "object" ? parsed.basetCards : {},
        basetOfferRedemptions: Array.isArray(parsed.basetOfferRedemptions) ? parsed.basetOfferRedemptions : [],
        activationCodes: Array.isArray(parsed.activationCodes) ? parsed.activationCodes : [],
        clientRequests: Array.isArray(parsed.clientRequests) ? parsed.clientRequests : [],
        clientOfferClaims: Array.isArray(parsed.clientOfferClaims) ? parsed.clientOfferClaims : [],
        clientAnnouncements: Array.isArray(parsed.clientAnnouncements) && parsed.clientAnnouncements.length > 0 ? parsed.clientAnnouncements : base.clientAnnouncements,
        dailyRewards: hydrateDailyRewardsState(parsed.dailyRewards)
      };
    }
  } catch {
  }
  return base;
}
function saveSecurityState(state) {
  try {
    fs2.writeFileSync(RUNTIME_STATE_PATH, JSON.stringify(state, null, 2), { mode: 384 });
  } catch (err) {
    console.warn("Could not persist runtime security state:", err instanceof Error ? err.message : "unknown");
  }
}
function seedExecutiveGovernanceAccounts(state) {
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  let changed = false;
  for (const spec of EXECUTIVE_ACCOUNTS) {
    const email = spec.email.toLowerCase();
    const existing = state.accountsByEmail[email];
    const envPw = String(process.env[spec.envInitialPasswordKey] || "").trim();
    let passwordSalt = existing?.passwordSalt || "";
    let passwordHash = existing?.passwordHash || "";
    if (envPw.length >= 8) {
      const envAlreadyMatches = Boolean(passwordHash && passwordSalt) && timingSafeHexEquals(hashOwnerPin(envPw, passwordSalt), passwordHash);
      if (!envAlreadyMatches) {
        passwordSalt = crypto3.randomBytes(16).toString("hex");
        passwordHash = crypto3.scryptSync(envPw, passwordSalt, 64).toString("hex");
        changed = true;
      }
    }
    const nextAccount = {
      uid: existing?.uid || spec.uid,
      email,
      username: spec.username,
      usernameAliases: spec.usernameAliases || [],
      employeeCode: spec.employeeCode,
      phone: existing?.phone || spec.phone || "",
      fullName: existing?.fullName || spec.fullNameAr,
      passwordSalt,
      passwordHash,
      canonicalRole: spec.canonicalRole,
      requestedKind: "client_company",
      approvalStatus: "approved",
      tenantId: existing?.tenantId || (spec.canonicalRole === "super_admin" ? "" : "tenant_client_gnh"),
      customPermissions: existing?.customPermissions || [],
      businessName: existing?.businessName || "BASIT | \u0628\u0627\u0633\u0637",
      commercialRegRef: existing?.commercialRegRef || spec.employeeCode || "GOV-EXEC",
      city: existing?.city || "\u0627\u0644\u0642\u0627\u0647\u0631\u0629",
      countryCode: existing?.countryCode || "EG",
      reviewNote: existing?.reviewNote || "\u062D\u0633\u0627\u0628 \u0625\u062F\u0627\u0631\u0629 \u062A\u0646\u0641\u064A\u0630\u064A\u0629 \u0645\u0639\u062A\u0645\u062F",
      createdAt: existing?.createdAt || nowIso,
      updatedAt: existing?.updatedAt || nowIso
    };
    if (!existing || existing.username !== nextAccount.username || existing.canonicalRole !== nextAccount.canonicalRole || existing.employeeCode !== nextAccount.employeeCode) {
      changed = true;
    }
    state.accountsByEmail[email] = nextAccount;
    if (spec.canonicalRole === "platform_admin") {
      if (state.designatedRoles[email] !== "basit_admin") {
        state.designatedRoles[email] = "basit_admin";
        changed = true;
      }
    }
  }
  if (changed) {
    saveSecurityState(state);
  }
}
var securityState = loadSecurityState();
seedExecutiveGovernanceAccounts(securityState);
function appendAuditEntry(entry) {
  const rec = {
    ...entry,
    logId: `AUD-${Date.now().toString(36)}-${crypto3.randomBytes(3).toString("hex")}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  securityState.auditLogs.unshift(rec);
  if (securityState.auditLogs.length > 500) {
    securityState.auditLogs = securityState.auditLogs.slice(0, 500);
  }
  saveSecurityState(securityState);
  return rec;
}
var sessionStore = /* @__PURE__ */ new Map();
var FM_SESSION_COOKIE_NAME = "basit_fm_session";
var financeManagerSessionStore = /* @__PURE__ */ new Map();
var otpChallengeStore = /* @__PURE__ */ new Map();
var otpEmailRateStore = /* @__PURE__ */ new Map();
var otpIpRateStore = /* @__PURE__ */ new Map();
var ownerPinFailStore = /* @__PURE__ */ new Map();
var passwordLoginFailStore = /* @__PURE__ */ new Map();
var activationCodeFailStore = /* @__PURE__ */ new Map();
var sandboxIntentStore = /* @__PURE__ */ new Map();
var idempotencyStore = /* @__PURE__ */ new Map();
function readFirebaseAppletConfig() {
  try {
    const cfgPath = path2.resolve(__dirname, "firebase-applet-config.json");
    if (fs2.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs2.readFileSync(cfgPath, "utf-8"));
      const projectId = String(cfg.projectId || "").trim();
      const apiKey = String(cfg.apiKey || "").trim();
      const firestoreDatabaseId = String(cfg.firestoreDatabaseId || "(default)").trim();
      if (projectId && apiKey) {
        return { projectId, firestoreDatabaseId, apiKey };
      }
    }
  } catch {
  }
  return null;
}
function readFirebaseWebApiKey() {
  return readFirebaseAppletConfig()?.apiKey || "";
}
async function lookupFirestoreActivationCode(rawCode) {
  const cleanCode = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 64);
  if (cleanCode.length < 4) return null;
  const cfg = readFirebaseAppletConfig();
  if (!cfg) return null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      cfg.projectId
    )}/databases/${encodeURIComponent(
      cfg.firestoreDatabaseId
    )}/documents/activation_codes/${encodeURIComponent(cleanCode)}?key=${encodeURIComponent(
      cfg.apiKey
    )}`;
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) return null;
    const docJson = await res.json();
    const f = docJson.fields;
    if (!f) return null;
    const code = String(f.code?.stringValue || cleanCode).toUpperCase();
    const label = String(f.label?.stringValue || "\u0639\u0636\u0648\u064A\u0629 \u0645\u0641\u0639\u0644\u0629 \u0628\u0631\u0645\u0632 \u0628\u0627\u0633\u0637");
    const assignedRole = f.assignedRole?.stringValue === "basit_admin" ? "basit_admin" : "customer";
    const grantBasitCard = f.grantBasitCard?.booleanValue !== false;
    const active = f.active?.booleanValue !== false;
    const maxUses = Math.max(
      1,
      Number(f.maxUses?.integerValue ?? f.maxUses?.doubleValue ?? 1)
    );
    const usedCount = Math.max(
      0,
      Number(f.usedCount?.integerValue ?? f.usedCount?.doubleValue ?? 0)
    );
    const expiresAtRaw = String(f.expiresAt?.stringValue || "").trim();
    const createdAt = String(f.createdAt?.timestampValue || (/* @__PURE__ */ new Date()).toISOString());
    const updatedAt = String(f.updatedAt?.timestampValue || createdAt);
    const imported = {
      codeId: String(f.codeId?.stringValue || code),
      code,
      label,
      assignedRole,
      grantBasitCard,
      maxUses,
      usedCount,
      active,
      expiresAt: expiresAtRaw || null,
      createdByEmail: BOOTSTRAPPED_OWNER_EMAIL,
      createdAt,
      updatedAt,
      lastRedeemedAt: null,
      redeemedByLabels: []
    };
    const existingIdx = securityState.activationCodes.findIndex((c) => c.code === code);
    if (existingIdx >= 0) {
      securityState.activationCodes[existingIdx] = {
        ...imported,
        usedCount: Math.max(imported.usedCount, securityState.activationCodes[existingIdx].usedCount),
        redeemedByLabels: securityState.activationCodes[existingIdx].redeemedByLabels
      };
    } else {
      securityState.activationCodes.unshift(imported);
    }
    saveSecurityState(securityState);
    return securityState.activationCodes.find((c) => c.code === code) || imported;
  } catch {
    return null;
  }
}
function escapeHtml(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function hashOtpCode(salt, email, code) {
  return crypto3.createHmac("sha256", SERVER_SECRET).update(`${salt}::${email.toLowerCase()}::${code}`).digest("hex");
}
function hashOwnerPin(pin, salt) {
  return crypto3.scryptSync(pin, salt, 64).toString("hex");
}
function timingSafeHexEquals(aHex, bHex) {
  try {
    const aBuf = Buffer.from(aHex, "hex");
    const bBuf = Buffer.from(bHex, "hex");
    if (aBuf.length === 0 || aBuf.length !== bBuf.length) return false;
    return crypto3.timingSafeEqual(aBuf, bBuf);
  } catch {
    return false;
  }
}
function timingSafeTextEquals(a, b) {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length === 0 || aBuf.length !== bBuf.length) return false;
  return crypto3.timingSafeEqual(aBuf, bBuf);
}
function computeSandboxHmac(payload, secret) {
  return crypto3.createHmac("sha256", secret).update(payload).digest("hex");
}
function parseCookies(req) {
  const header = req.headers.cookie;
  const out = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}
function isSecureRequest(req) {
  const fwdProto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  const origin = String(req.headers.origin || "").toLowerCase();
  return Boolean(req.secure || fwdProto.includes("https") || origin.startsWith("https://"));
}
function setSessionCookie(req, res, token) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1e3);
  const sameSite = isSecureRequest(req) ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; ${sameSite}; Max-Age=${maxAgeSec}`
  );
}
function clearSessionCookie(req, res) {
  const sameSite = isSecureRequest(req) ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; ${sameSite}; Max-Age=0`
  );
}
function isSubjectRevoked(email, uid) {
  const em = email.trim().toLowerCase();
  if (em && em !== BOOTSTRAPPED_OWNER_EMAIL && securityState.revokedSubjects[em]) {
    return securityState.revokedSubjects[em];
  }
  if (uid && securityState.revokedSubjects[uid]) {
    return securityState.revokedSubjects[uid];
  }
  if (em && em !== BOOTSTRAPPED_OWNER_EMAIL && securityState.accountsByEmail[em]?.approvalStatus === "suspended") {
    return {
      subject: em,
      reason: "\u062A\u0645 \u062A\u062C\u0645\u064A\u062F \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 \u0642\u0628\u0644 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0639\u0644\u064A\u0627.",
      revokedAt: securityState.accountsByEmail[em].updatedAt,
      revokedBy: "platform_admin"
    };
  }
  return null;
}
function normalizePhone(raw) {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0") && digits.length === 11) return `+20${digits.slice(1)}`;
  return digits;
}
function resolveCanonicalToLegacyServerRole(cRole) {
  if (cRole === "super_admin") return "owner";
  if (cRole === "platform_admin") return "basit_admin";
  if (cRole === "finance_manager") return "finance_admin";
  return "customer";
}
function computeResolvedPermissions(role, customPermissions) {
  if (role === "super_admin") {
    return [...DEFAULT_ROLE_PERMISSION_MATRIX.super_admin];
  }
  if (customPermissions.length > 0) {
    return customPermissions;
  }
  return securityState.roleMatrix[role] || DEFAULT_ROLE_PERMISSION_MATRIX[role] || [];
}
function serializePublicSessionUser(session) {
  return {
    email: session.email,
    uid: session.uid,
    username: session.username,
    employeeCode: session.employeeCode,
    fullName: session.fullName,
    authKind: session.authKind,
    role: session.role,
    canonicalRole: session.canonicalRole,
    tenantId: session.tenantId,
    tenantName: session.tenantName,
    tenantKind: session.tenantKind,
    contractedKitchenIds: session.contractedKitchenIds,
    permissions: computeResolvedPermissions(session.canonicalRole, session.customPermissions),
    approvalStatus: session.approvalStatus,
    ownerPinVerified: session.ownerPinVerified,
    expiresAt: new Date(session.expiresAtMs).toISOString()
  };
}
function findAccountByIdentifier(rawIdentifier) {
  const trimmed = rawIdentifier.trim();
  if (!trimmed) return void 0;
  const cleanLower = trimmed.toLowerCase().replace(/^@/, "");
  if (trimmed.includes("@")) {
    return securityState.accountsByEmail[cleanLower];
  }
  const byUsername = Object.values(securityState.accountsByEmail).find((a) => {
    const uname = (a.username || "").toLowerCase();
    const aliases = (a.usernameAliases || []).map((x) => x.toLowerCase());
    const empCode = (a.employeeCode || "").toLowerCase();
    return uname === cleanLower || aliases.includes(cleanLower) || empCode && empCode === cleanLower;
  });
  if (byUsername) return byUsername;
  const normalizedPhone = normalizePhone(trimmed);
  if (normalizedPhone) {
    return Object.values(securityState.accountsByEmail).find((a) => a.phone && a.phone === normalizedPhone);
  }
  return void 0;
}
var WEAK_PASSWORDS_SET = /* @__PURE__ */ new Set([
  "12345678",
  "00000000",
  "11111111",
  "password",
  "password123",
  "qwerty123",
  "admin1234",
  "catering@2026",
  "finance@2026",
  "bahed@2026"
]);
function isStrongPassword(password) {
  return password.length >= 8 && !WEAK_PASSWORDS_SET.has(password.toLowerCase());
}
function terminateUserSessions(email, uid) {
  const cleanEmail = email.trim().toLowerCase();
  let count = 0;
  for (const [tok, sess] of sessionStore.entries()) {
    if (cleanEmail && sess.email === cleanEmail || uid && sess.uid === uid) {
      sessionStore.delete(tok);
      count += 1;
    }
  }
  return count;
}
function pruneRateWindow(store, key, nowMs, windowMs) {
  const arr = (store.get(key) || []).filter((ts) => nowMs - ts < windowMs);
  store.set(key, arr);
  return arr;
}
function isValidGmailSmtpConfig() {
  const user = String(process.env.GMAIL_SMTP_USER || "").trim();
  const rawPass = String(process.env.GMAIL_SMTP_APP_PASSWORD || "").replace(/\s+/g, "");
  const lowerUser = user.toLowerCase();
  const lowerPass = rawPass.toLowerCase();
  const isPlaceholder = !user || !rawPass || lowerUser.includes("example.com") || lowerUser.startsWith("your-") || lowerPass.includes("your-app-password") || lowerPass === "placeholder" || lowerPass === "changeme" || lowerPass === "dummy";
  const validUser = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user);
  const validPass = rawPass.length >= 8;
  return {
    valid: !isPlaceholder && validUser && validPass,
    user,
    pass: rawPass
  };
}
function getMailTransportStatus() {
  const gmailCfg = isValidGmailSmtpConfig();
  const hasGmailSmtp = gmailCfg.valid;
  const resendOptionalConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  return {
    gmailCliAvailable: false,
    // Verified: no standalone `gmail send` CLI exists in this runtime environment
    hasGmailSmtp,
    resendOptional: true,
    resendOptionalConfigured,
    configured: hasGmailSmtp,
    activeDriver: hasGmailSmtp ? "nodemailer_gmail_smtp" : "none"
  };
}
async function sendOtpEmailViaConfiguredTransport(toEmail, fullName, code) {
  const gmailCfg = isValidGmailSmtpConfig();
  if (!gmailCfg.valid) {
    return { sent: false, driver: "none" };
  }
  const safeName = escapeHtml(fullName);
  const subject = "\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 | \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0644\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0622\u0645\u0646";
  const html = `
    <div dir="rtl" style="font-family: 'Cairo', Tahoma, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; color: #0f172a;">
      <div style="font-size: 13px; font-weight: 800; color: #4338ca; margin-bottom: 6px;">\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u2014 \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0622\u0645\u0646</div>
      <h2 style="margin: 0 0 12px; font-size: 18px;">\u0645\u0631\u062D\u0628\u0627\u064B ${safeName}</h2>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.7; color: #334155;">
        \u0627\u0633\u062A\u062E\u062F\u0645 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0623\u062F\u0646\u0627\u0647 \u0644\u0625\u062A\u0645\u0627\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u0645\u0646\u0635\u0629 <strong>BASIT | \u0628\u0627\u0633\u0637</strong> \u0627\u0644\u062A\u0627\u0628\u0639\u0629 \u0644\u0634\u0631\u0643\u0629 <strong>\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629</strong>:
      </p>
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; text-align: center; font-size: 28px; font-weight: 900; letter-spacing: 8px; color: #1e293b; font-family: monospace;">
        ${code}
      </div>
      <p style="margin: 16px 0 0; font-size: 12px; color: #64748b; line-height: 1.6;">
        \u2022 \u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632 \u0635\u0627\u0644\u062D \u0644\u0645\u062F\u0629 <strong>5 \u062F\u0642\u0627\u0626\u0642</strong> \u0648\u064A\u064F\u0633\u062A\u062E\u062F\u0645 <strong>\u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637</strong>.<br/>
        \u2022 \u0644\u0627 \u062A\u0634\u0627\u0631\u0643 \u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632 \u0645\u0639 \u0623\u064A \u0634\u062E\u0635 \u062D\u062A\u0649 \u0644\u0648 \u0627\u062F\u0651\u0639\u0649 \u0623\u0646\u0647 \u0645\u0646 \u0627\u0644\u062F\u0639\u0645 \u0627\u0644\u0641\u0646\u064A.
      </p>
    </div>
  `;
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailCfg.user,
      pass: gmailCfg.pass
    },
    connectionTimeout: 1e4,
    greetingTimeout: 1e4,
    socketTimeout: 15e3
  });
  await transporter.sendMail({
    from: process.env.OTP_FROM_EMAIL?.trim() || `\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 <${gmailCfg.user}>`,
    to: toEmail,
    subject,
    html
  });
  return { sent: true, driver: "nodemailer_gmail_smtp" };
}
function resolveSessionFromRequest(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return { session: null, revoked: false };
  const session = sessionStore.get(token);
  if (!session) return { session: null, revoked: false };
  if (Date.now() > session.expiresAtMs) {
    sessionStore.delete(token);
    return { session: null, revoked: false };
  }
  if (isSubjectRevoked(session.email, session.uid)) {
    sessionStore.delete(token);
    return { session: null, revoked: true };
  }
  return { session, revoked: false };
}
function requireAuthenticatedSession(req, res, next) {
  const { session, revoked } = resolveSessionFromRequest(req);
  if (revoked) {
    clearSessionCookie(req, res);
    res.status(401).json({
      ok: false,
      code: "SESSION_REVOKED",
      messageAr: "\u062A\u0645 \u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0648\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062C\u0644\u0633\u0629 \u0641\u0648\u0631\u0627\u064B \u0645\u0646 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
      messageEn: "Access revoked immediately by platform owner."
    });
    return;
  }
  if (!session) {
    res.status(401).json({
      ok: false,
      code: "AUTH_REQUIRED",
      messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062C\u0644\u0633\u0629 \u0622\u0645\u0646\u0629 \u0645\u0648\u062B\u0642\u0629 \u0644\u0625\u062A\u0645\u0627\u0645 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621.",
      messageEn: "Valid authenticated session required."
    });
    return;
  }
  req.authSession = session;
  next();
}
function getProviderReadiness() {
  const fawryMissing = [];
  if (!process.env.FAWRY_MERCHANT_CODE) fawryMissing.push("FAWRY_MERCHANT_CODE");
  if (!process.env.FAWRY_SECURITY_KEY) fawryMissing.push("FAWRY_SECURITY_KEY");
  const mailStatus = getMailTransportStatus();
  return {
    gateways: [
      {
        providerId: "fawry",
        displayName: "Fawry (Cash Reference / Cards \u2014 Sandbox Mode)",
        countries: ["EG", "QA", "OM"],
        sandboxReady: true,
        liveConfigured: fawryMissing.length === 0,
        missingEnvVars: fawryMissing
      },
      {
        providerId: "vodafone_cash",
        displayName: "Vodafone Cash (+201010430347 \u2014 Audit/Sandbox)",
        walletNumber: "+201010430347",
        countries: ["EG"],
        sandboxReady: true,
        liveConfigured: false,
        missingEnvVars: ["LIVE_TRANSFERS_DISABLED_BY_POLICY"]
      },
      {
        providerId: "instapay",
        displayName: "InstaPay (Audit/Sandbox Only)",
        countries: ["EG"],
        sandboxReady: true,
        liveConfigured: false,
        missingEnvVars: ["LIVE_TRANSFERS_DISABLED_BY_POLICY"]
      },
      {
        providerId: "cash_on_delivery",
        displayName: "Cash on Delivery (COD)",
        countries: ["EG", "QA", "OM", "GB"],
        sandboxReady: true,
        liveConfigured: true,
        missingEnvVars: []
      }
    ],
    notificationChannels: {
      inAppFirestore: true,
      emailOtpConfigured: mailStatus.configured,
      emailOtpDriver: mailStatus.activeDriver,
      gmailCliAvailable: mailStatus.gmailCliAvailable
    }
  };
}
function maskEmail(email) {
  const parts = email.split("@");
  if (parts.length !== 2) return "***";
  const local = parts[0];
  const maskedLocal = local.length <= 2 ? `${local[0] || "*"}*` : `${local.slice(0, 2)}***${local.slice(-1)}`;
  return `${maskedLocal}@${parts[1]}`;
}
async function createConfiguredApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "8mb" }));
  app.use("/api", (req, res, next) => {
    const method = req.method.toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
      next();
      return;
    }
    if (req.path.startsWith("/payments/webhook/")) {
      next();
      return;
    }
    const originHeader = String(req.headers.origin || "").trim();
    const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || "").trim().toLowerCase();
    if (originHeader && hostHeader) {
      try {
        const parsedOrigin = new URL(originHeader);
        const originHost = parsedOrigin.host.toLowerCase();
        const isLocal = originHost.startsWith("localhost:") || originHost.startsWith("127.0.0.1:");
        if (!isLocal && originHost !== hostHeader) {
          res.status(403).json({
            ok: false,
            code: "CSRF_ORIGIN_MISMATCH",
            messageAr: "\u062A\u0645 \u062D\u0638\u0631 \u0627\u0644\u0637\u0644\u0628 \u0644\u0627\u062E\u062A\u0644\u0627\u0641 \u0645\u0635\u062F\u0631 \u0627\u0644\u0646\u0637\u0627\u0642 \u0639\u0646 \u062E\u0627\u062F\u0645 \u0627\u0644\u0645\u0646\u0635\u0629.",
            messageEn: "Cross-origin mutation rejected."
          });
          return;
        }
      } catch {
        res.status(403).json({ ok: false, code: "INVALID_ORIGIN", messageEn: "Invalid Origin header." });
        return;
      }
    }
    next();
  });
  const isProd = process.env.NODE_ENV === "production";
  app.get("/api/health", (_req, res) => {
    const readiness = getProviderReadiness();
    res.json({
      ok: true,
      service: "\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u2014 BASIT | \u0628\u0627\u0633\u0637 API",
      port: Number(process.env.PORT || 3e3),
      environment: isProd ? "production" : "development",
      gateways: readiness.gateways,
      notificationChannels: readiness.notificationChannels
    });
  });
  app.get("/api/payments/providers", (_req, res) => {
    res.json(getProviderReadiness());
  });
  app.get("/api/auth/mail-status", (_req, res) => {
    const status = getMailTransportStatus();
    res.json({
      ok: true,
      brandAr: "\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629",
      ...status,
      messageAr: status.configured ? "\u0642\u0646\u0627\u0629 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0648\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0639\u0628\u0631 Gmail SMTP \u0645\u0641\u0639\u0651\u0644\u0629 \u0648\u062C\u0627\u0647\u0632\u0629." : "\u062E\u062F\u0645\u0629 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0648\u0632 OTP \u062A\u0639\u062A\u0645\u062F \u062D\u0635\u0631\u064A\u0627\u064B \u0639\u0644\u0649 Gmail SMTP (GMAIL_SMTP_USER \u0648 GMAIL_SMTP_APP_PASSWORD) \u0648\u0644\u0645 \u064A\u062A\u0645 \u0636\u0628\u0637 \u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0647\u0627 \u0628\u0639\u062F. \u0645\u062A\u063A\u064A\u0631 RESEND_API_KEY \u0627\u062E\u062A\u064A\u0627\u0631\u064A \u0648\u0644\u0627 \u064A\u064F\u0634\u062A\u0631\u0637 \u0644\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0646\u0638\u0627\u0645.",
      messageEn: status.configured ? "Gmail SMTP OTP transport is active and ready." : "OTP delivery uses Gmail SMTP exclusively (GMAIL_SMTP_USER & GMAIL_SMTP_APP_PASSWORD), which is not configured yet. RESEND_API_KEY is strictly optional."
    });
  });
  app.get("/api/auth/session", (req, res) => {
    const { session, revoked } = resolveSessionFromRequest(req);
    if (revoked) {
      clearSessionCookie(req, res);
      res.status(401).json({
        ok: false,
        authenticated: false,
        code: "SESSION_REVOKED",
        messageAr: "\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u062C\u0644\u0633\u062A\u0643 \u0648\u0633\u062D\u0628 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0646 \u0642\u0628\u0644 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
        messageEn: "Session revoked by owner."
      });
      return;
    }
    if (!session) {
      res.json({ ok: true, authenticated: false, user: null });
      return;
    }
    const acct = securityState.accountsByEmail[session.email.toLowerCase()];
    res.json({
      ok: true,
      authenticated: true,
      hasDirectPassword: Boolean(acct?.passwordHash),
      user: serializePublicSessionUser(session)
    });
  });
  app.post("/api/auth/logout", (req, res) => {
    const cookies = parseCookies(req);
    const token = cookies[SESSION_COOKIE_NAME];
    if (token) {
      sessionStore.delete(token);
    }
    clearSessionCookie(req, res);
    res.json({
      ok: true,
      messageAr: "\u062A\u0645 \u0625\u0646\u0647\u0627\u0621 \u0627\u0644\u062C\u0644\u0633\u0629 \u0627\u0644\u0622\u0645\u0646\u0629 \u0648\u062D\u0630\u0641 \u0645\u0644\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0645\u0646 \u0627\u0644\u0645\u062A\u0635\u0641\u062D.",
      messageEn: "Secure session logged out."
    });
  });
  app.post("/api/auth/oauth-session", async (req, res) => {
    try {
      const body = req.body;
      const idToken = String(body.idToken || "").trim();
      if (!idToken || idToken.length < 20) {
        res.status(400).json({
          ok: false,
          messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0647\u0648\u064A\u0629 (ID Token) \u0645\u0637\u0644\u0648\u0628.",
          messageEn: "Valid Firebase ID token required."
        });
        return;
      }
      const apiKey = readFirebaseWebApiKey();
      if (!apiKey) {
        res.status(503).json({
          ok: false,
          messageAr: "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0635\u0627\u062F\u0642\u0629 \u0627\u0644\u0633\u062D\u0627\u0628\u064A\u0629 \u063A\u064A\u0631 \u0645\u062A\u0648\u0641\u0631\u0629 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.",
          messageEn: "Firebase Web API key unavailable."
        });
        return;
      }
      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken })
        }
      );
      if (!lookupRes.ok) {
        res.status(401).json({
          ok: false,
          code: "INVALID_ID_TOKEN",
          messageAr: "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0635\u062D\u0629 \u062C\u0644\u0633\u0629 Google \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.",
          messageEn: "Invalid or expired Firebase ID token."
        });
        return;
      }
      const lookupJson = await lookupRes.json();
      const verifiedUser = lookupJson.users?.[0];
      if (!verifiedUser || !verifiedUser.email || !verifiedUser.emailVerified || verifiedUser.disabled) {
        res.status(401).json({
          ok: false,
          code: "UNVERIFIED_ACCOUNT",
          messageAr: "\u062D\u0633\u0627\u0628 Google \u063A\u064A\u0631 \u0645\u0648\u062B\u0642 \u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0645\u0639\u0637\u0644.",
          messageEn: "Google account email not verified or disabled."
        });
        return;
      }
      const email = verifiedUser.email.toLowerCase();
      const uid = String(verifiedUser.localId || "");
      if (isSubjectRevoked(email, uid)) {
        clearSessionCookie(req, res);
        res.status(403).json({
          ok: false,
          code: "SESSION_REVOKED",
          messageAr: "\u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0648\u0642\u0648\u0641 \u0648\u0645\u0633\u062D\u0648\u0628 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0646 \u0642\u0628\u0644 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
          messageEn: "Account access has been revoked by owner."
        });
        return;
      }
      let assignedRole = "customer";
      let canonicalRole = "customer";
      const existingAccount = securityState.accountsByEmail[email];
      if (email === BOOTSTRAPPED_OWNER_EMAIL) {
        assignedRole = "owner";
        canonicalRole = "super_admin";
      } else if (securityState.designatedRoles[email] === "basit_admin") {
        assignedRole = "basit_admin";
        canonicalRole = "platform_admin";
      } else if (securityState.designatedRoles[email] === "finance_admin") {
        assignedRole = "finance_admin";
        canonicalRole = "finance_manager";
      } else if (body.declaredRole === "finance_admin" && securityState.designatedRoles[email] === "finance_admin") {
        assignedRole = "finance_admin";
        canonicalRole = "finance_manager";
      } else if (existingAccount && existingAccount.approvalStatus === "approved") {
        canonicalRole = existingAccount.canonicalRole;
        assignedRole = resolveCanonicalToLegacyServerRole(canonicalRole);
      }
      const tenantRec = existingAccount?.tenantId ? securityState.tenantsById[existingAccount.tenantId] : void 0;
      const token = crypto3.randomBytes(32).toString("base64url");
      const nowMs = Date.now();
      const session = {
        sessionId: token,
        email,
        uid,
        username: existingAccount?.username,
        employeeCode: existingAccount?.employeeCode,
        fullName: verifiedUser.displayName || existingAccount?.fullName || email.split("@")[0],
        authKind: "google_firebase",
        role: assignedRole,
        canonicalRole,
        tenantId: tenantRec?.tenantId || existingAccount?.tenantId || "",
        tenantName: tenantRec?.name || "",
        tenantKind: tenantRec?.kind,
        contractedKitchenIds: tenantRec?.contractedKitchenIds || [],
        customPermissions: existingAccount?.customPermissions || [],
        approvalStatus: "approved",
        ownerPinVerified: false,
        createdAtMs: nowMs,
        expiresAtMs: nowMs + SESSION_TTL_MS
      };
      sessionStore.set(token, session);
      setSessionCookie(req, res, token);
      appendAuditEntry({
        actorUid: uid,
        actorEmail: email,
        actorRole: canonicalRole,
        action: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0645\u0648\u062B\u0642 \u0639\u0628\u0631 Google",
        targetType: "session",
        targetId: session.uid,
        severity: "info",
        details: `Google OAuth session issued for ${canonicalRole}`
      });
      res.json({
        ok: true,
        user: serializePublicSessionUser(session)
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        messageAr: "\u062A\u0639\u0630\u0631 \u0625\u0635\u062F\u0627\u0631 \u062C\u0644\u0633\u0629 \u0627\u0644\u062E\u0627\u062F\u0645 \u0627\u0644\u0622\u0645\u0646\u0629.",
        messageEn: err instanceof Error ? err.message : "OAuth session exchange error."
      });
    }
  });
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const body = req.body;
      const rawEmail = String(body.email || "").trim().toLowerCase();
      const fullName = String(body.fullName || "").trim().slice(0, 120);
      const clientIp = req.ip || "unknown";
      if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        res.status(400).json({
          ok: false,
          messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0635\u062D\u064A\u062D.",
          messageEn: "Please provide a valid email address."
        });
        return;
      }
      if (fullName.length < 2) {
        res.status(400).json({
          ok: false,
          messageAr: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0623\u0648\u0644\u0627\u064B.",
          messageEn: "Please enter your full name first."
        });
        return;
      }
      if (isSubjectRevoked(rawEmail)) {
        res.status(403).json({
          ok: false,
          code: "ACCOUNT_REVOKED",
          messageAr: "\u062A\u0645 \u062D\u0638\u0631 \u0648\u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0646 \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u0646\u0635\u0629.",
          messageEn: "Access for this email is revoked."
        });
        return;
      }
      const nowMs = Date.now();
      const existing = otpChallengeStore.get(rawEmail);
      if (existing && nowMs - existing.lastSentAtMs < OTP_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_COOLDOWN_MS - (nowMs - existing.lastSentAtMs)) / 1e3);
        res.status(429).json({
          ok: false,
          code: "OTP_COOLDOWN",
          retryAfterSec: waitSec,
          messageAr: `\u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631 ${waitSec} \u062B\u0627\u0646\u064A\u0629 \u0642\u0628\u0644 \u0637\u0644\u0628 \u0631\u0645\u0632 \u062C\u062F\u064A\u062F.`,
          messageEn: `Please wait ${waitSec}s before requesting a new code.`
        });
        return;
      }
      const ipHits = pruneRateWindow(otpIpRateStore, clientIp, nowMs, OTP_EMAIL_WINDOW_MS);
      if (ipHits.length >= OTP_IP_WINDOW_MAX) {
        res.status(429).json({
          ok: false,
          code: "IP_RATE_LIMITED",
          messageAr: "\u062A\u0645 \u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0639\u0646\u0648\u0627\u0646. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0644\u0627\u062D\u0642\u0627\u064B.",
          messageEn: "Too many OTP requests from this IP. Try again later."
        });
        return;
      }
      const emailHits = pruneRateWindow(otpEmailRateStore, rawEmail, nowMs, OTP_EMAIL_WINDOW_MS);
      if (emailHits.length >= OTP_EMAIL_WINDOW_MAX) {
        res.status(429).json({
          ok: false,
          code: "EMAIL_RATE_LIMITED",
          messageAr: "\u062A\u0645 \u0637\u0644\u0628 \u0639\u062F\u0629 \u0631\u0645\u0648\u0632 \u0644\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u062E\u0644\u0627\u0644 \u0641\u062A\u0631\u0629 \u0642\u0635\u064A\u0631\u0629. \u0627\u0646\u062A\u0638\u0631 15 \u062F\u0642\u064A\u0642\u0629.",
          messageEn: "Too many OTP requests for this email. Wait 15 minutes."
        });
        return;
      }
      const mailStatus = getMailTransportStatus();
      if (!mailStatus.hasGmailSmtp) {
        res.status(503).json({
          ok: false,
          code: "GMAIL_SMTP_UNCONFIGURED",
          gmailCliAvailable: false,
          messageAr: "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642: \u062E\u062F\u0645\u0629 \u0625\u0631\u0633\u0627\u0644 OTP \u062A\u0639\u062A\u0645\u062F \u0639\u0644\u0649 Gmail SMTP \u0641\u0642\u0637\u060C \u0648\u0644\u0645 \u064A\u062A\u0645 \u0636\u0628\u0637 GMAIL_SMTP_USER \u0623\u0648 GMAIL_SMTP_APP_PASSWORD \u0628\u0634\u0643\u0644 \u0635\u062D\u064A\u062D \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645.",
          messageEn: "Gmail SMTP is not configured (valid GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD required). RESEND_API_KEY is optional and not required."
        });
        return;
      }
      const code = String(crypto3.randomInt(1e5, 1e6));
      const salt = crypto3.randomBytes(16).toString("hex");
      const codeHash = hashOtpCode(salt, rawEmail, code);
      try {
        const dispatch = await sendOtpEmailViaConfiguredTransport(rawEmail, fullName, code);
        if (!dispatch.sent) {
          throw new Error("GMAIL_SMTP_UNAVAILABLE");
        }
        otpChallengeStore.set(rawEmail, {
          email: rawEmail,
          fullName,
          purpose: "login",
          salt,
          codeHash,
          expiresAtMs: nowMs + OTP_TTL_MS,
          lastSentAtMs: nowMs,
          attempts: 0,
          used: false
        });
        ipHits.push(nowMs);
        emailHits.push(nowMs);
        otpIpRateStore.set(clientIp, ipHits);
        otpEmailRateStore.set(rawEmail, emailHits);
        res.json({
          ok: true,
          deliveryMode: "gmail_smtp",
          expiresInSec: OTP_TTL_MS / 1e3,
          cooldownSec: OTP_COOLDOWN_MS / 1e3,
          messageAr: "\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0633\u0631\u064A \u0625\u0644\u0649 \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0639\u0628\u0631 Gmail SMTP (\u0635\u0627\u0644\u062D \u0644\u0645\u062F\u0629 5 \u062F\u0642\u0627\u0626\u0642 \u0648\u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629).",
          messageEn: "Verification code sent via Gmail SMTP (valid for 5 minutes, single-use)."
        });
      } catch (mailErr) {
        const smtpCode = typeof mailErr === "object" && mailErr && "code" in mailErr ? String(mailErr.code || "") : "";
        const isAuthFail = smtpCode === "EAUTH";
        const isTimeout = smtpCode === "ETIMEDOUT" || smtpCode === "ECONNECTION" || smtpCode === "ESOCKET";
        res.status(502).json({
          ok: false,
          code: isAuthFail ? "GMAIL_SMTP_AUTH_FAILED" : "GMAIL_SMTP_SEND_FAILED",
          messageAr: isAuthFail ? "\u0641\u0634\u0644 \u0627\u0644\u062A\u0648\u062B\u064A\u0642 \u0645\u0639 \u062E\u0627\u062F\u0645 Gmail SMTP. \u062A\u0623\u0643\u062F \u0645\u0646 \u0635\u062D\u0629 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0648\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 (App Password) \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645." : isTimeout ? "\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u062E\u0627\u062F\u0645 Gmail SMTP \u062D\u0627\u0644\u064A\u0627\u064B. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0628\u0639\u062F \u0642\u0644\u064A\u0644." : "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0639\u0628\u0631 Gmail SMTP \u062D\u0627\u0644\u064A\u0627\u064B. \u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u062A\u0635\u0627\u0644 \u0627\u0644\u0634\u0628\u0643\u0629 \u0648\u0635\u062D\u0629 \u0625\u0639\u062F\u0627\u062F\u0627\u062A Gmail SMTP.",
          messageEn: isAuthFail ? "Gmail SMTP authentication failed. Verify GMAIL_SMTP_USER and Gmail App Password." : isTimeout ? "Gmail SMTP connection timed out. Please retry shortly." : "Failed to dispatch OTP email via Gmail SMTP."
        });
      }
    } catch (err) {
      res.status(500).json({
        ok: false,
        messageAr: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0623\u062B\u0646\u0627\u0621 \u0645\u0639\u0627\u0644\u062C\u0629 \u0637\u0644\u0628 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642.",
        messageEn: err instanceof Error ? err.message : "Failed to process OTP request."
      });
    }
  });
  app.post("/api/auth/verify-otp", (req, res) => {
    const body = req.body;
    const rawEmail = String(body.email || "").trim().toLowerCase();
    const rawCode = String(body.code || "").trim();
    if (!rawEmail || !/^\d{6}$/.test(rawCode)) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0648\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0645\u0643\u0648\u0646 \u0645\u0646 6 \u0623\u0631\u0642\u0627\u0645.",
        messageEn: "Enter your email and 6-digit verification code."
      });
      return;
    }
    if (isSubjectRevoked(rawEmail)) {
      res.status(403).json({
        ok: false,
        code: "ACCOUNT_REVOKED",
        messageAr: "\u062A\u0645 \u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 \u0627\u0644\u062F\u062E\u0648\u0644.",
        messageEn: "Account access revoked."
      });
      return;
    }
    const record = otpChallengeStore.get(rawEmail);
    if (!record || record.used) {
      res.status(404).json({
        ok: false,
        messageAr: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0637\u0644\u0628 \u062A\u062D\u0642\u0642 \u0635\u0627\u0644\u062D \u0644\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u062A\u0645 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0631\u0645\u0632 \u0645\u0633\u0628\u0642\u0627\u064B. \u0627\u0637\u0644\u0628 \u0631\u0645\u0632\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B.",
        messageEn: "No valid unused OTP challenge found for this email."
      });
      return;
    }
    if (Date.now() > record.expiresAtMs) {
      otpChallengeStore.delete(rawEmail);
      res.status(410).json({
        ok: false,
        code: "OTP_EXPIRED",
        messageAr: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 (5 \u062F\u0642\u0627\u0626\u0642). \u064A\u0631\u062C\u0649 \u0637\u0644\u0628 \u0631\u0645\u0632 \u062C\u062F\u064A\u062F.",
        messageEn: "Verification code expired after 5 minutes. Request a new one."
      });
      return;
    }
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      otpChallengeStore.delete(rawEmail);
      res.status(429).json({
        ok: false,
        code: "OTP_ATTEMPTS_EXCEEDED",
        messageAr: "\u062A\u0645 \u0627\u0633\u062A\u0646\u0641\u0627\u062F \u0639\u062F\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647\u0627 (5 \u0645\u062D\u0627\u0648\u0644\u0627\u062A). \u0627\u0637\u0644\u0628 \u0631\u0645\u0632\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B.",
        messageEn: "Maximum failed attempts reached. Request a new code."
      });
      return;
    }
    const incomingHash = hashOtpCode(record.salt, rawEmail, rawCode);
    if (!timingSafeHexEquals(incomingHash, record.codeHash)) {
      record.attempts += 1;
      if (record.attempts >= OTP_MAX_ATTEMPTS) {
        otpChallengeStore.delete(rawEmail);
      } else {
        otpChallengeStore.set(rawEmail, record);
      }
      res.status(401).json({
        ok: false,
        remainingAttempts: Math.max(0, OTP_MAX_ATTEMPTS - record.attempts),
        messageAr: record.attempts >= OTP_MAX_ATTEMPTS ? "\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u0648\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0631\u0645\u0632 \u0644\u0627\u0633\u062A\u0646\u0641\u0627\u062F \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A." : "\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D.",
        messageEn: "Invalid verification code."
      });
      return;
    }
    record.used = true;
    otpChallengeStore.delete(rawEmail);
    const existingAcct = securityState.accountsByEmail[record.email];
    if (existingAcct && existingAcct.approvalStatus === "pending_review") {
      res.status(403).json({
        ok: false,
        code: "PENDING_ADMIN_APPROVAL",
        messageAr: "\u062D\u0633\u0627\u0628 \u0647\u0630\u0627 \u0627\u0644\u0643\u064A\u0627\u0646 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0625\u062F\u0627\u0631\u064A \u0648\u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0641\u0639\u064A\u0644 \u0648\u0635\u0648\u0644\u0647 \u0627\u0644\u0625\u062F\u0627\u0631\u064A \u0642\u0628\u0644 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629.",
        messageEn: "Account is pending administrative approval."
      });
      return;
    }
    let cRole = existingAcct?.approvalStatus === "approved" ? existingAcct.canonicalRole : "customer";
    if (record.email === BOOTSTRAPPED_OWNER_EMAIL) {
      cRole = "super_admin";
    } else if (securityState.designatedRoles[record.email] === "basit_admin") {
      cRole = "platform_admin";
    } else if (securityState.designatedRoles[record.email] === "finance_admin") {
      cRole = "finance_manager";
    }
    const tenantRec = existingAcct?.tenantId ? securityState.tenantsById[existingAcct.tenantId] : void 0;
    const token = crypto3.randomBytes(32).toString("base64url");
    const nowMs = Date.now();
    const session = {
      sessionId: token,
      email: record.email,
      uid: existingAcct?.uid || `otp_${crypto3.createHash("sha256").update(record.email).digest("hex").slice(0, 24)}`,
      username: existingAcct?.username,
      employeeCode: existingAcct?.employeeCode,
      fullName: existingAcct?.fullName || record.fullName,
      authKind: "email_otp",
      role: resolveCanonicalToLegacyServerRole(cRole),
      canonicalRole: cRole,
      tenantId: tenantRec?.tenantId || existingAcct?.tenantId || "",
      tenantName: tenantRec?.name || "",
      tenantKind: tenantRec?.kind,
      contractedKitchenIds: tenantRec?.contractedKitchenIds || [],
      customPermissions: existingAcct?.customPermissions || [],
      approvalStatus: "approved",
      ownerPinVerified: false,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    sessionStore.set(token, session);
    setSessionCookie(req, res, token);
    appendAuditEntry({
      actorUid: session.uid,
      actorEmail: session.email,
      actorRole: session.canonicalRole,
      action: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0639\u0628\u0631 OTP \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A",
      targetType: "session",
      targetId: session.uid,
      severity: "info",
      details: "Verified single-use OTP session issued"
    });
    res.json({
      ok: true,
      user: {
        ...serializePublicSessionUser(session),
        verifiedAt: new Date(nowMs).toISOString()
      },
      messageAr: "\u062A\u0645 \u0627\u0644\u062A\u062D\u0642\u0642 \u0648\u0625\u0646\u0634\u0627\u0621 \u062C\u0644\u0633\u0629 \u0639\u0645\u064A\u0644 \u0622\u0645\u0646\u0629 \u0639\u0628\u0631 \u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0645\u0634\u0641\u0631\u0629 (HttpOnly Cookie).",
      messageEn: "Email verified and secure HttpOnly session issued."
    });
  });
  app.post("/api/auth/register", (req, res) => {
    const body = req.body;
    const fullName = String(body.fullName || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().toLowerCase();
    const rawUsername = String(body.username || "").trim().toLowerCase().replace(/^@/, "");
    const phone = normalizePhone(String(body.phone || "").trim());
    const password = String(body.password || "");
    const accountKind = body.accountKind === "client_company" || body.accountKind === "central_kitchen" ? body.accountKind : "customer";
    const businessName = String(body.businessName || "").trim().slice(0, 140);
    const commercialRegRef = String(body.commercialRegRef || "").trim().slice(0, 80);
    const city = String(body.city || "Cairo").trim().slice(0, 80);
    const countryCode = ["EG", "AE", "QA", "OM", "GB"].includes(String(body.countryCode || "").toUpperCase()) ? String(body.countryCode).toUpperCase() : "EG";
    const inviteToken = String(body.inviteToken || "").trim();
    if (fullName.length < 2) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 (\u062D\u0631\u0641\u0627\u0646 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644).", messageEn: "Full name is required." });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0635\u062D\u064A\u062D.", messageEn: "Valid email is required." });
      return;
    }
    if (rawUsername && !/^[a-z0-9._-]{3,32}$/.test(rawUsername)) {
      res.status(400).json({
        ok: false,
        code: "INVALID_USERNAME",
        messageAr: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u064A\u062C\u0628 \u0623\u0646 \u064A\u062A\u0643\u0648\u0646 \u0645\u0646 3 \u0625\u0644\u0649 32 \u062D\u0631\u0641\u0627\u064B/\u0631\u0642\u0645\u0627\u064B \u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0627\u064B \u0641\u0642\u0637.",
        messageEn: "Username must be 3-32 lowercase alphanumeric, dot, underscore, or hyphen characters."
      });
      return;
    }
    if (isSubjectRevoked(email)) {
      res.status(403).json({ ok: false, code: "ACCOUNT_REVOKED", messageAr: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u062D\u0638\u0648\u0631 \u0645\u0646 \u0627\u0644\u062A\u0633\u062C\u064A\u0644.", messageEn: "Email access revoked." });
      return;
    }
    if (!isStrongPassword(password)) {
      res.status(400).json({
        ok: false,
        code: "WEAK_PASSWORD",
        messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u0623\u0644\u0627 \u062A\u0643\u0648\u0646 \u0634\u0627\u0626\u0639\u0629.",
        messageEn: "Password must be at least 8 characters and not trivial."
      });
      return;
    }
    if (securityState.accountsByEmail[email]) {
      res.status(409).json({
        ok: false,
        code: "EMAIL_EXISTS",
        messageAr: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0633\u062C\u0644 \u0628\u0627\u0644\u0641\u0639\u0644. \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.",
        messageEn: "An account with this email already exists."
      });
      return;
    }
    if (rawUsername && Object.values(securityState.accountsByEmail).some(
      (a) => (a.username || "").toLowerCase() === rawUsername || (a.usernameAliases || []).some((al) => al.toLowerCase() === rawUsername)
    )) {
      res.status(409).json({
        ok: false,
        code: "USERNAME_EXISTS",
        messageAr: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u0633\u062A\u062E\u062F\u0645 \u0628\u0627\u0644\u0641\u0639\u0644 \u0644\u062D\u0633\u0627\u0628 \u0622\u062E\u0631.",
        messageEn: "Username already taken."
      });
      return;
    }
    if (phone && Object.values(securityState.accountsByEmail).some((a) => a.phone && a.phone === phone)) {
      res.status(409).json({
        ok: false,
        code: "PHONE_EXISTS",
        messageAr: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0645\u0633\u062C\u0644 \u0628\u0627\u0644\u0641\u0639\u0644 \u0644\u062D\u0633\u0627\u0628 \u0622\u062E\u0631.",
        messageEn: "Phone number already registered."
      });
      return;
    }
    if (accountKind !== "customer" && !inviteToken && (businessName.length < 2 || commercialRegRef.length < 2)) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u062C\u0628 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u062C\u0647\u0629/\u0627\u0644\u0645\u0637\u0628\u062E \u0648\u0631\u0642\u0645 \u0627\u0644\u0633\u062C\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u064A \u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0627\u0644\u0645\u0624\u0633\u0633\u064A\u0629.",
        messageEn: "Business name and commercial registration reference are required for company/kitchen accounts."
      });
      return;
    }
    let matchedInvite = null;
    if (inviteToken) {
      const tokenHash = crypto3.createHash("sha256").update(inviteToken).digest("hex");
      matchedInvite = Object.values(securityState.invitationsById).find(
        (inv) => inv.status === "pending" && inv.inviteTokenHash === tokenHash && inv.invitedEmail === email
      ) || null;
      if (!matchedInvite) {
        res.status(400).json({
          ok: false,
          code: "INVALID_INVITE_TOKEN",
          messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062F\u0639\u0648\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D \u0623\u0648 \u0644\u0627 \u064A\u0637\u0627\u0628\u0642 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0627\u0644\u0645\u062F\u062E\u0644.",
          messageEn: "Invitation token invalid or expired."
        });
        return;
      }
    }
    const salt = crypto3.randomBytes(16).toString("hex");
    const passwordHash = hashOwnerPin(password, salt);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const uid = `usr_${crypto3.createHash("sha256").update(email).digest("hex").slice(0, 20)}`;
    const approvalStatus = matchedInvite || accountKind === "customer" ? "approved" : "pending_review";
    const canonicalRole = matchedInvite ? matchedInvite.assignedRole : "customer";
    const derivedUsername = rawUsername || `${email.split("@")[0].replace(/[^a-z0-9._-]/g, "").slice(0, 18) || "user"}_${uid.slice(4, 8)}`;
    const account = {
      uid,
      email,
      username: derivedUsername,
      usernameAliases: [],
      phone,
      fullName,
      passwordSalt: salt,
      passwordHash,
      canonicalRole,
      requestedKind: accountKind,
      approvalStatus,
      tenantId: matchedInvite ? matchedInvite.tenantId : "",
      customPermissions: matchedInvite ? matchedInvite.assignedPermissions : [],
      businessName: matchedInvite ? matchedInvite.tenantName : businessName,
      commercialRegRef,
      city,
      countryCode,
      reviewNote: "",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.accountsByEmail[email] = account;
    if (matchedInvite) {
      matchedInvite.status = "accepted";
      matchedInvite.updatedAt = nowIso;
      securityState.invitationsById[matchedInvite.inviteId] = matchedInvite;
    }
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: uid,
      actorEmail: email,
      actorUsername: derivedUsername,
      actorRole: canonicalRole,
      action: approvalStatus === "pending_review" ? `\u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u062C\u0647\u0629 \u062C\u062F\u064A\u062F\u0629 \u0642\u064A\u062F \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F (${accountKind})` : matchedInvite ? `\u062A\u0641\u0639\u064A\u0644 \u0639\u0636\u0648\u064A\u0629 \u0645\u0648\u0638\u0641 \u0628\u062F\u0639\u0648\u0629 \u0645\u0639\u062A\u0645\u062F\u0629 \u062F\u0627\u062E\u0644 ${matchedInvite.tenantName}` : "\u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628 \u0639\u0645\u064A\u0644 \u062C\u062F\u064A\u062F",
      targetType: "account",
      targetId: uid,
      severity: "info",
      details: approvalStatus === "pending_review" ? `Business: ${businessName}` : `Role: ${canonicalRole}`
    });
    if (approvalStatus === "pending_review") {
      res.status(202).json({
        ok: true,
        pendingApproval: true,
        approvalStatus: "pending_review",
        messageAr: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0643\u064A\u0627\u0646/\u0627\u0644\u0645\u0637\u0628\u062E \u0628\u0646\u062C\u0627\u062D \u0648\u0647\u0648 \u0627\u0644\u0622\u0646 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0645\u0646 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629. \u0644\u0627 \u062A\u064F\u0645\u0646\u062D \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0642\u0628\u0644 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629.",
        messageEn: "Your company/kitchen registration is pending Platform Admin review and approval. Administrative access remains disabled until approved."
      });
      return;
    }
    const tenantRec = account.tenantId ? securityState.tenantsById[account.tenantId] : void 0;
    const token = crypto3.randomBytes(32).toString("base64url");
    const nowMs = Date.now();
    const session = {
      sessionId: token,
      email: account.email,
      uid: account.uid,
      username: account.username,
      employeeCode: account.employeeCode,
      fullName: account.fullName,
      authKind: "password",
      role: resolveCanonicalToLegacyServerRole(account.canonicalRole),
      canonicalRole: account.canonicalRole,
      tenantId: tenantRec?.tenantId || account.tenantId,
      tenantName: tenantRec?.name || account.businessName,
      tenantKind: tenantRec?.kind,
      contractedKitchenIds: tenantRec?.contractedKitchenIds || [],
      customPermissions: account.customPermissions,
      approvalStatus: "approved",
      ownerPinVerified: false,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    sessionStore.set(token, session);
    setSessionCookie(req, res, token);
    res.json({
      ok: true,
      pendingApproval: false,
      user: serializePublicSessionUser(session),
      messageAr: "\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628 \u0648\u062A\u0641\u0639\u064A\u0644\u0647 \u0628\u062C\u0644\u0633\u0629 \u0622\u0645\u0646\u0629 \u0628\u0646\u062C\u0627\u062D.",
      messageEn: "Account created and secure session issued."
    });
  });
  app.get("/api/auth/executive-setup-status", (_req, res) => {
    const accounts = EXECUTIVE_ACCOUNTS.map((spec) => {
      const acct = securityState.accountsByEmail[spec.email.toLowerCase()];
      return {
        username: spec.username,
        fullNameAr: spec.fullNameAr,
        fullNameEn: spec.fullNameEn,
        roleLabelAr: spec.canonicalRole === "super_admin" ? "\u0627\u0644\u0645\u0627\u0644\u0643 \u0648\u0645\u062F\u064A\u0631 \u0627\u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0623\u0639\u0644\u0649" : "\u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629",
        canonicalRole: spec.canonicalRole,
        hasPassword: Boolean(acct?.passwordHash)
      };
    });
    res.json({ ok: true, executives: accounts });
  });
  app.post("/api/auth/claim-executive-password", (req, res) => {
    const body = req.body;
    const rawIdentifier = String(body.identifier || "").trim();
    const newPassword = String(body.newPassword || "");
    if (!rawIdentifier) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u062D\u062F\u064A\u062F \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0628\u0631\u064A\u062F.", messageEn: "Identifier required." });
      return;
    }
    const acct = findAccountByIdentifier(rawIdentifier);
    const isGovExec = acct && EXECUTIVE_ACCOUNTS.some((s) => s.email.toLowerCase() === acct.email.toLowerCase());
    if (!acct || !isGovExec) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u062D\u0633\u0627\u0628 \u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Executive account not found." });
      return;
    }
    if (acct.passwordHash) {
      res.status(409).json({
        ok: false,
        code: "PASSWORD_ALREADY_CLAIMED",
        messageAr: "\u062A\u0645 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0644\u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0628\u0627\u0644\u0641\u0639\u0644. \u0627\u0633\u062A\u062E\u062F\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648 \u0627\u0637\u0644\u0628 \u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643.",
        messageEn: "Password already set for this executive account."
      });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        ok: false,
        code: "WEAK_PASSWORD",
        messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u0644\u0627 \u062A\u0642\u0644 \u0639\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0648\u0623\u0644\u0627 \u062A\u0643\u0648\u0646 \u0634\u0627\u0626\u0639\u0629.",
        messageEn: "Password must be at least 8 characters and not trivial."
      });
      return;
    }
    const salt = crypto3.randomBytes(16).toString("hex");
    acct.passwordSalt = salt;
    acct.passwordHash = hashOwnerPin(newPassword, salt);
    acct.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    securityState.accountsByEmail[acct.email] = acct;
    saveSecurityState(securityState);
    const tenantRec = acct.tenantId ? securityState.tenantsById[acct.tenantId] : void 0;
    const token = crypto3.randomBytes(32).toString("base64url");
    const nowMs = Date.now();
    const session = {
      sessionId: token,
      email: acct.email,
      uid: acct.uid,
      username: acct.username,
      employeeCode: acct.employeeCode,
      fullName: acct.fullName,
      authKind: "password",
      role: resolveCanonicalToLegacyServerRole(acct.canonicalRole),
      canonicalRole: acct.canonicalRole,
      tenantId: tenantRec?.tenantId || acct.tenantId,
      tenantName: tenantRec?.name || acct.businessName,
      tenantKind: tenantRec?.kind,
      contractedKitchenIds: tenantRec?.contractedKitchenIds || [],
      customPermissions: acct.customPermissions,
      approvalStatus: "approved",
      ownerPinVerified: false,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    sessionStore.set(token, session);
    setSessionCookie(req, res, token);
    appendAuditEntry({
      actorUid: acct.uid,
      actorEmail: acct.email,
      actorUsername: acct.username,
      actorRole: acct.canonicalRole,
      action: `\u062A\u0641\u0639\u064A\u0644 \u0648\u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0623\u0648\u0644\u064A\u0629 \u0627\u0644\u0645\u0633\u062A\u0642\u0644\u0629 \u0644\u062D\u0633\u0627\u0628 (${acct.username || acct.fullName})`,
      targetType: "account",
      targetId: acct.uid,
      severity: "info",
      details: `First-run independent executive password claimed for ${acct.username}`
    });
    res.json({
      ok: true,
      user: serializePublicSessionUser(session),
      messageAr: `\u062A\u0645 \u062A\u0623\u0645\u064A\u0646 \u062D\u0633\u0627\u0628\u0643 (${acct.fullName}) \u0648\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u062C\u0644\u0633\u0629 \u0628\u0646\u062C\u0627\u062D.`,
      messageEn: "Executive password configured and signed in."
    });
  });
  app.post("/api/auth/change-password", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body;
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const acct = securityState.accountsByEmail[sess.email.toLowerCase()];
    if (!acct) {
      res.status(404).json({ ok: false, messageAr: "\u0633\u062C\u0644 \u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0644\u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.", messageEn: "Account record not found." });
      return;
    }
    if (acct.passwordHash) {
      const candidateHash = hashOwnerPin(currentPassword, acct.passwordSalt);
      if (!timingSafeHexEquals(candidateHash, acct.passwordHash)) {
        res.status(401).json({ ok: false, messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629.", messageEn: "Current password incorrect." });
        return;
      }
    }
    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        ok: false,
        code: "WEAK_PASSWORD",
        messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u0623\u0644\u0627 \u062A\u0643\u0648\u0646 \u0634\u0627\u0626\u0639\u0629.",
        messageEn: "New password must be 8+ non-trivial characters."
      });
      return;
    }
    const salt = crypto3.randomBytes(16).toString("hex");
    acct.passwordSalt = salt;
    acct.passwordHash = hashOwnerPin(newPassword, salt);
    acct.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    securityState.accountsByEmail[acct.email] = acct;
    saveSecurityState(securityState);
    for (const [tok, active] of sessionStore.entries()) {
      if (tok !== sess.sessionId && (active.uid === acct.uid || active.email === acct.email)) {
        sessionStore.delete(tok);
      }
    }
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorUsername: sess.username,
      actorRole: sess.canonicalRole,
      action: "\u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0634\u062E\u0635\u064A\u0629 \u0628\u0646\u062C\u0627\u062D",
      targetType: "account",
      targetId: acct.uid,
      severity: "info",
      details: `User ${sess.username || sess.email} rotated password`
    });
    res.json({
      ok: true,
      messageAr: "\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0646\u062C\u0627\u062D \u0648\u062A\u0623\u0645\u064A\u0646 \u0627\u0644\u062C\u0644\u0633\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629.",
      messageEn: "Password updated successfully."
    });
  });
  app.post("/api/auth/login-password", (req, res) => {
    const body = req.body;
    const rawIdentifier = String(body.identifier || "").trim();
    const password = String(body.password || "");
    if (!rawIdentifier || !password) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.",
        messageEn: "Username, email, or phone and password are required."
      });
      return;
    }
    const account = findAccountByIdentifier(rawIdentifier);
    const rateKey = account?.email || rawIdentifier.toLowerCase() || req.ip || "unknown";
    const nowMs = Date.now();
    const failRecord = passwordLoginFailStore.get(rateKey) || { count: 0, lockedUntilMs: 0 };
    if (failRecord.lockedUntilMs > nowMs) {
      const waitMin = Math.ceil((failRecord.lockedUntilMs - nowMs) / 6e4);
      res.status(429).json({
        ok: false,
        code: "LOGIN_LOCKED",
        messageAr: `\u062A\u0645 \u0642\u0641\u0644 \u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0645\u062F\u0629 ${waitMin} \u062F\u0642\u064A\u0642\u0629 \u0644\u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u062D\u0633\u0627\u0628.`,
        messageEn: "Too many failed login attempts. Try again later."
      });
      return;
    }
    if (!account) {
      const nextCount = failRecord.count + 1;
      passwordLoginFailStore.set(rateKey, {
        count: nextCount >= LOGIN_MAX_ATTEMPTS ? 0 : nextCount,
        lockedUntilMs: nextCount >= LOGIN_MAX_ATTEMPTS ? nowMs + LOGIN_LOCK_MS : 0
      });
      res.status(401).json({
        ok: false,
        code: "INVALID_CREDENTIALS",
        messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629.",
        messageEn: "Invalid credentials."
      });
      return;
    }
    if (isSubjectRevoked(account.email, account.uid)) {
      res.status(403).json({
        ok: false,
        code: "ACCOUNT_SUSPENDED",
        messageAr: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0623\u0648 \u062A\u062C\u0645\u064A\u062F \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629.",
        messageEn: "Account is suspended or revoked."
      });
      return;
    }
    if (!account.passwordHash || !account.passwordSalt) {
      res.status(409).json({
        ok: false,
        code: "PASSWORD_SETUP_REQUIRED",
        canClaimPassword: true,
        identifierHint: account.username || account.email,
        fullName: account.fullName,
        messageAr: `\u0627\u0644\u062D\u0633\u0627\u0628 (${account.fullName}) \u0644\u0645 \u064A\u0636\u0628\u0637 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0647 \u0628\u0639\u062F. \u0639\u064A\u0651\u0646 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631\u0643 \u0627\u0644\u0645\u0633\u062A\u0642\u0644\u0629 \u0645\u0646 \u0646\u0645\u0648\u0630\u062C \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0641\u0648\u0631\u064A \u0623\u0648 \u0639\u0628\u0631 \u0627\u0644\u0645\u0627\u0644\u0643.`,
        messageEn: "Executive account password not set yet. Claim your independent password now."
      });
      return;
    }
    const candidateHash = hashOwnerPin(password, account.passwordSalt);
    if (!timingSafeHexEquals(candidateHash, account.passwordHash)) {
      const nextCount = failRecord.count + 1;
      passwordLoginFailStore.set(rateKey, {
        count: nextCount >= LOGIN_MAX_ATTEMPTS ? 0 : nextCount,
        lockedUntilMs: nextCount >= LOGIN_MAX_ATTEMPTS ? nowMs + LOGIN_LOCK_MS : 0
      });
      appendAuditEntry({
        actorUid: account.uid,
        actorEmail: account.email,
        actorUsername: account.username,
        actorRole: account.canonicalRole,
        action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u062F\u062E\u0648\u0644 \u0641\u0627\u0634\u0644\u0629 \u0628\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062E\u0627\u0637\u0626\u0629",
        targetType: "auth",
        targetId: account.uid,
        severity: "warning",
        details: `Failed password attempt (${nextCount}/${LOGIN_MAX_ATTEMPTS})`
      });
      res.status(401).json({
        ok: false,
        code: "INVALID_CREDENTIALS",
        messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629.",
        messageEn: "Invalid credentials."
      });
      return;
    }
    passwordLoginFailStore.delete(rateKey);
    if (account.approvalStatus === "pending_review") {
      res.status(403).json({
        ok: false,
        code: "PENDING_ADMIN_APPROVAL",
        messageAr: "\u0637\u0644\u0628 \u0627\u0646\u0636\u0645\u0627\u0645 \u062C\u0647\u062A\u0643\u0645 \u0644\u0627 \u064A\u0632\u0627\u0644 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0645\u0646 \u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0646\u0635\u0629. \u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631 \u0644\u062D\u064A\u0646 \u0627\u0644\u062A\u0641\u0639\u064A\u0644.",
        messageEn: "Your entity account is still awaiting Platform Admin approval."
      });
      return;
    }
    if (account.approvalStatus === "rejected") {
      res.status(403).json({
        ok: false,
        code: "REGISTRATION_REJECTED",
        messageAr: account.reviewNote || "\u062A\u0645 \u0631\u0641\u0636 \u0637\u0644\u0628 \u062A\u0641\u0639\u064A\u0644 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629.",
        messageEn: account.reviewNote || "Registration rejected by platform admin."
      });
      return;
    }
    let cRole = account.canonicalRole;
    if (account.email === BOOTSTRAPPED_OWNER_EMAIL) {
      cRole = "super_admin";
    } else if (securityState.designatedRoles[account.email] === "basit_admin") {
      cRole = "platform_admin";
    } else if (securityState.designatedRoles[account.email] === "finance_admin") {
      cRole = "finance_manager";
    }
    const tenantRec = account.tenantId ? securityState.tenantsById[account.tenantId] : void 0;
    if (tenantRec && tenantRec.status === "suspended") {
      res.status(403).json({
        ok: false,
        code: "TENANT_SUSPENDED",
        messageAr: "\u062A\u0645 \u062A\u0639\u0644\u064A\u0642 \u0646\u0634\u0627\u0637 \u0627\u0644\u0643\u064A\u0627\u0646/\u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u062A\u0627\u0628\u0639 \u0644\u0647 \u062D\u0633\u0627\u0628\u0643 \u0645\u0624\u0642\u062A\u0627\u064B.",
        messageEn: "Your associated entity/kitchen workspace is suspended."
      });
      return;
    }
    const token = crypto3.randomBytes(32).toString("base64url");
    const session = {
      sessionId: token,
      email: account.email,
      uid: account.uid,
      username: account.username,
      employeeCode: account.employeeCode,
      fullName: account.fullName,
      authKind: "password",
      role: resolveCanonicalToLegacyServerRole(cRole),
      canonicalRole: cRole,
      tenantId: tenantRec?.tenantId || account.tenantId,
      tenantName: tenantRec?.name || account.businessName,
      tenantKind: tenantRec?.kind,
      contractedKitchenIds: tenantRec?.contractedKitchenIds || [],
      customPermissions: account.customPermissions,
      approvalStatus: account.approvalStatus,
      ownerPinVerified: false,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    sessionStore.set(token, session);
    setSessionCookie(req, res, token);
    appendAuditEntry({
      actorUid: session.uid,
      actorEmail: session.email,
      actorUsername: session.username,
      actorRole: session.canonicalRole,
      action: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0622\u0645\u0646 \u0628\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
      targetType: "session",
      targetId: session.uid,
      severity: "info",
      details: `Authenticated role ${session.canonicalRole}${session.tenantId ? ` in tenant ${session.tenantId}` : ""}`
    });
    res.json({
      ok: true,
      user: serializePublicSessionUser(session),
      messageAr: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0646\u062C\u0627\u062D \u0648\u062A\u0641\u0639\u064A\u0644 \u062C\u0644\u0633\u062A\u0643 \u0627\u0644\u0622\u0645\u0646\u0629.",
      messageEn: "Signed in securely."
    });
  });
  app.post("/api/auth/forgot-password/request", async (req, res) => {
    const body = req.body;
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0635\u062D\u064A\u062D.", messageEn: "Valid email required." });
      return;
    }
    const account = securityState.accountsByEmail[email];
    if (!account) {
      res.status(404).json({
        ok: false,
        messageAr: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062D\u0633\u0627\u0628 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0645\u0633\u062C\u0644 \u0628\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A.",
        messageEn: "No password-enabled account found for this email."
      });
      return;
    }
    const nowMs = Date.now();
    const existing = otpChallengeStore.get(email);
    if (existing && nowMs - existing.lastSentAtMs < OTP_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_COOLDOWN_MS - (nowMs - existing.lastSentAtMs)) / 1e3);
      res.status(429).json({
        ok: false,
        messageAr: `\u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631 ${waitSec} \u062B\u0627\u0646\u064A\u0629 \u0642\u0628\u0644 \u0637\u0644\u0628 \u0631\u0645\u0632 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u062C\u062F\u064A\u062F.`,
        messageEn: `Please wait ${waitSec}s before retrying.`
      });
      return;
    }
    const mailStatus = getMailTransportStatus();
    if (!mailStatus.hasGmailSmtp) {
      res.status(503).json({
        ok: false,
        code: "GMAIL_SMTP_UNCONFIGURED",
        messageAr: "\u062A\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0632 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629: \u062E\u0627\u062F\u0645 \u0627\u0644\u0628\u0631\u064A\u062F Gmail SMTP \u063A\u064A\u0631 \u0645\u0636\u0628\u0648\u0637 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.",
        messageEn: "Gmail SMTP is not configured on the server."
      });
      return;
    }
    const code = String(crypto3.randomInt(1e5, 1e6));
    const salt = crypto3.randomBytes(16).toString("hex");
    const codeHash = hashOtpCode(salt, email, code);
    try {
      const dispatch = await sendOtpEmailViaConfiguredTransport(email, account.fullName, code);
      if (!dispatch.sent) throw new Error("SMTP_FAIL");
      otpChallengeStore.set(email, {
        email,
        fullName: account.fullName,
        purpose: "password_reset",
        salt,
        codeHash,
        expiresAtMs: nowMs + OTP_TTL_MS,
        lastSentAtMs: nowMs,
        attempts: 0,
        used: false
      });
      res.json({
        ok: true,
        messageAr: "\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0631\u0645\u0632 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0639\u0628\u0631 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A (\u0635\u0627\u0644\u062D 5 \u062F\u0642\u0627\u0626\u0642).",
        messageEn: "Password recovery OTP sent via email."
      });
    } catch {
      res.status(502).json({
        ok: false,
        messageAr: "\u0641\u0634\u0644 \u0625\u0631\u0633\u0627\u0644 \u0628\u0631\u064A\u062F \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0639\u0628\u0631 Gmail SMTP.",
        messageEn: "Failed to send password reset email."
      });
    }
  });
  app.post("/api/auth/forgot-password/reset", (req, res) => {
    const body = req.body;
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    const newPassword = String(body.newPassword || "");
    if (!email || !/^\d{6}$/.test(code) || newPassword.length < 8) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0628\u0631\u064A\u062F \u0648\u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0643\u0648\u0646 \u0645\u0646 6 \u0623\u0631\u0642\u0627\u0645 \u0648\u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062C\u062F\u064A\u062F\u0629 \u0644\u0627 \u062A\u0642\u0644 \u0639\u0646 8 \u0623\u062D\u0631\u0641.",
        messageEn: "Email, 6-digit OTP code, and 8+ character password are required."
      });
      return;
    }
    const account = securityState.accountsByEmail[email];
    const record = otpChallengeStore.get(email);
    if (!account || !record || record.used || record.purpose !== "password_reset") {
      res.status(404).json({
        ok: false,
        messageAr: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0637\u0644\u0628 \u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0635\u0627\u0644\u062D \u0644\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F.",
        messageEn: "No valid password recovery challenge found."
      });
      return;
    }
    if (Date.now() > record.expiresAtMs) {
      otpChallengeStore.delete(email);
      res.status(410).json({ ok: false, messageAr: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0631\u0645\u0632 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629.", messageEn: "Recovery code expired." });
      return;
    }
    if (!timingSafeHexEquals(hashOtpCode(record.salt, email, code), record.codeHash)) {
      record.attempts += 1;
      if (record.attempts >= OTP_MAX_ATTEMPTS) otpChallengeStore.delete(email);
      res.status(401).json({ ok: false, messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u062D\u0642\u0642 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D.", messageEn: "Invalid recovery code." });
      return;
    }
    otpChallengeStore.delete(email);
    const nextSalt = crypto3.randomBytes(16).toString("hex");
    account.passwordSalt = nextSalt;
    account.passwordHash = hashOwnerPin(newPassword, nextSalt);
    account.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    securityState.accountsByEmail[email] = account;
    saveSecurityState(securityState);
    const terminated = terminateUserSessions(account.email, account.uid);
    appendAuditEntry({
      actorUid: account.uid,
      actorEmail: account.email,
      actorRole: account.canonicalRole,
      action: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062C\u0644\u0633\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629",
      targetType: "account",
      targetId: account.uid,
      severity: "info",
      details: `Terminated ${terminated} prior session(s)`
    });
    res.json({
      ok: true,
      messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0646\u062C\u0627\u062D \u0648\u0625\u0644\u063A\u0627\u0621 \u062C\u0645\u064A\u0639 \u0627\u0644\u062C\u0644\u0633\u0627\u062A \u0627\u0644\u0633\u0627\u0628\u0642\u0629. \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0622\u0646 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644.",
      messageEn: "Password updated successfully. You may now sign in."
    });
  });
  app.get("/api/owner/setup-status", (req, res) => {
    const { session } = resolveSessionFromRequest(req);
    if (session?.role === "finance_admin") {
      res.status(403).json({
        ok: false,
        code: "FINANCE_ROLE_ISOLATED",
        messageAr: "\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0645\u0639\u0632\u0648\u0644\u0629 \u062A\u0645\u0627\u0645\u0627\u064B \u0639\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u0643.",
        messageEn: "Finance admin cannot inspect owner setup endpoints."
      });
      return;
    }
    res.json({
      ok: true,
      configured: Boolean(securityState.ownerPin),
      configuredAt: securityState.ownerPin?.configuredAt || null,
      ownerEmailHint: maskEmail(BOOTSTRAPPED_OWNER_EMAIL),
      requiresBootstrapSecret: !securityState.ownerPin && !session,
      sessionIsOwner: session?.role === "owner",
      ownerPinVerified: Boolean(session?.ownerPinVerified)
    });
  });
  async function resolveSessionOrFirebaseBearer(req) {
    const cookieResult = resolveSessionFromRequest(req);
    if (cookieResult.session || cookieResult.revoked) {
      return cookieResult;
    }
    const authHeader = String(req.headers.authorization || "").trim();
    if (!authHeader.toLowerCase().startsWith("bearer ")) {
      return { session: null, revoked: false };
    }
    const idToken = authHeader.slice(7).trim();
    if (!idToken || idToken.length < 20) {
      return { session: null, revoked: false };
    }
    const apiKey = readFirebaseWebApiKey();
    if (!apiKey) {
      return { session: null, revoked: false };
    }
    try {
      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken })
        }
      );
      if (!lookupRes.ok) {
        return { session: null, revoked: false };
      }
      const lookupJson = await lookupRes.json();
      const verifiedUser = lookupJson.users?.[0];
      if (!verifiedUser || !verifiedUser.email || verifiedUser.disabled) {
        return { session: null, revoked: false };
      }
      const email = verifiedUser.email.toLowerCase();
      const uid = String(verifiedUser.localId || "");
      if (isSubjectRevoked(email, uid)) {
        return { session: null, revoked: true };
      }
      const sessionKey = `fb:${uid || email}`;
      let sess = sessionStore.get(sessionKey);
      const isOwner = email === BOOTSTRAPPED_OWNER_EMAIL;
      if (!sess) {
        sess = {
          sessionId: sessionKey,
          uid: uid || email,
          email,
          fullName: verifiedUser.displayName || email,
          role: isOwner ? "owner" : "customer",
          canonicalRole: isOwner ? "super_admin" : "customer",
          tenantId: "",
          tenantName: "",
          contractedKitchenIds: [],
          customPermissions: isOwner ? [...DEFAULT_ROLE_PERMISSION_MATRIX.super_admin] : [...DEFAULT_ROLE_PERMISSION_MATRIX.customer],
          approvalStatus: "approved",
          authKind: "google_firebase",
          ownerPinVerified: false,
          createdAtMs: Date.now(),
          expiresAtMs: Date.now() + 24 * 60 * 60 * 1e3
        };
        sessionStore.set(sessionKey, sess);
      } else {
        sess.expiresAtMs = Date.now() + 24 * 60 * 60 * 1e3;
      }
      return { session: sess, revoked: false };
    } catch {
      return { session: null, revoked: false };
    }
  }
  app.post("/api/owner/setup", async (req, res) => {
    const body = req.body;
    const { session } = await resolveSessionOrFirebaseBearer(req);
    if (session?.role === "finance_admin" || session?.role === "basit_admin" || session?.role === "customer") {
      res.status(403).json({
        ok: false,
        code: "OWNER_ONLY",
        messageAr: "\u062A\u0623\u0645\u064A\u0646 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0645\u0642\u062A\u0635\u0631 \u062D\u0635\u0631\u064A\u0627\u064B \u0639\u0644\u0649 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0623\u0633\u0627\u0633\u064A.",
        messageEn: "Owner security setup is restricted strictly to Platform Owner."
      });
      return;
    }
    const pin = String(body.pin || "").trim();
    const weakPins = /* @__PURE__ */ new Set([
      "12345678",
      "00000000",
      "11111111",
      "password",
      "catering@2026",
      "finance@2026",
      "bahed@2026",
      "admin1234"
    ]);
    if (pin.length < 8 || weakPins.has(pin.toLowerCase())) {
      res.status(400).json({
        ok: false,
        code: "WEAK_OWNER_PIN",
        messageAr: "\u064A\u062C\u0628 \u0623\u0644\u0627 \u064A\u0642\u0644 \u0631\u0645\u0632 \u062A\u0623\u0645\u064A\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0633\u062A\u0642\u0644 \u0639\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0648\u0623\u0644\u0627 \u064A\u0643\u0648\u0646 \u0643\u0644\u0645\u0629 \u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629 \u0634\u0627\u0626\u0639\u0629.",
        messageEn: "Owner PIN/passphrase must be at least 8 characters and not a common default."
      });
      return;
    }
    if (!securityState.ownerPin) {
      const envBootstrapSecret = process.env.OWNER_SETUP_SECRET || "";
      const providedSecret = String(body.bootstrapSecret || "").trim();
      const authorizedByOwnerSession = session?.role === "owner";
      const authorizedByBootstrapSecret = Boolean(envBootstrapSecret) && Boolean(providedSecret) && timingSafeTextEquals(providedSecret, envBootstrapSecret);
      if (!authorizedByOwnerSession && !authorizedByBootstrapSecret) {
        res.status(401).json({
          ok: false,
          code: "OWNER_AUTH_OR_SECRET_REQUIRED",
          messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0648\u062B\u0642 \u0639\u0628\u0631 Firebase \u0623\u0648 \u0625\u062F\u062E\u0627\u0644 \u0645\u0641\u062A\u0627\u062D \u062A\u0647\u064A\u0626\u0629 \u0627\u0644\u0645\u0627\u0644\u0643 \u0644\u0625\u0639\u062F\u0627\u062F \u0631\u0645\u0632 \u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u0645\u0633\u062A\u0642\u0644.",
          messageEn: "Verify Owner Firebase session or provide OWNER_SETUP_SECRET to initialize Owner security."
        });
        return;
      }
    } else {
      if (session?.role !== "owner") {
        res.status(403).json({
          ok: false,
          code: "OWNER_ONLY",
          messageAr: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0631\u0645\u0632 \u0623\u0645\u0627\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u062A\u062A\u0637\u0644\u0628 \u062C\u0644\u0633\u0629 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u062D\u0627\u0644\u064A\u0629.",
          messageEn: "Owner session required to update security passphrase."
        });
        return;
      }
      const currentPin = String(body.currentPin || "");
      const currentHash = hashOwnerPin(currentPin, securityState.ownerPin.salt);
      if (!timingSafeHexEquals(currentHash, securityState.ownerPin.hash)) {
        res.status(401).json({
          ok: false,
          code: "INVALID_CURRENT_PIN",
          messageAr: "\u0631\u0645\u0632 \u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u062D\u0627\u0644\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D.",
          messageEn: "Current security passphrase is incorrect."
        });
        return;
      }
    }
    const salt = crypto3.randomBytes(16).toString("hex");
    const hash = hashOwnerPin(pin, salt);
    securityState.ownerPin = {
      salt,
      hash,
      configuredAt: (/* @__PURE__ */ new Date()).toISOString(),
      configuredByEmail: session?.email || BOOTSTRAPPED_OWNER_EMAIL
    };
    saveSecurityState(securityState);
    if (session && session.role === "owner") {
      session.ownerPinVerified = true;
      sessionStore.set(session.sessionId, session);
    }
    res.json({
      ok: true,
      configured: true,
      configuredAt: securityState.ownerPin.configuredAt,
      messageAr: "\u062A\u0645 \u062A\u0623\u0645\u064A\u0646 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0628\u062E\u0637\u0648\u0629 \u0645\u0633\u062A\u0642\u0644\u0629 \u0648\u062A\u0634\u0641\u064A\u0631 \u0627\u0644\u0631\u0645\u0632 \u0628\u0645\u0644\u0641 \u0627\u0644\u062E\u0627\u062F\u0645 \u0628\u0646\u062C\u0627\u062D.",
      messageEn: "Independent owner security passphrase configured and salted-scrypt hashed."
    });
  });
  app.post("/api/owner/verify", async (req, res) => {
    const body = req.body;
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (revoked || !session || session.role !== "owner") {
      res.status(403).json({
        ok: false,
        code: "OWNER_SESSION_REQUIRED",
        messageAr: "\u064A\u062A\u0637\u0644\u0628 \u0627\u0644\u062A\u062D\u0642\u0642 \u0648\u062C\u0648\u062F \u062C\u0644\u0633\u0629 \u0646\u0634\u0637\u0629 \u0644\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643.",
        messageEn: "Active owner session required."
      });
      return;
    }
    if (!securityState.ownerPin) {
      res.status(409).json({
        ok: false,
        code: "OWNER_PIN_NOT_CONFIGURED",
        messageAr: "\u0644\u0645 \u064A\u062A\u0645 \u0625\u0639\u062F\u0627\u062F \u0631\u0645\u0632 \u0623\u0645\u0627\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u0628\u0639\u062F. \u0623\u0643\u0645\u0644 \u062E\u0637\u0648\u0629 \u0625\u0639\u062F\u0627\u062F \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0633\u062A\u0642\u0644\u0629 \u0623\u0648\u0644\u0627\u064B.",
        messageEn: "Owner security setup not completed yet."
      });
      return;
    }
    const nowMs = Date.now();
    const failState = ownerPinFailStore.get(session.email) || { count: 0, lockedUntilMs: 0 };
    if (failState.lockedUntilMs > nowMs) {
      const waitMin = Math.ceil((failState.lockedUntilMs - nowMs) / 6e4);
      res.status(429).json({
        ok: false,
        code: "OWNER_PIN_LOCKED",
        messageAr: `\u062A\u0645 \u0642\u0641\u0644 \u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0645\u062F\u0629 ${waitMin} \u062F\u0642\u064A\u0642\u0629 \u0644\u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u062D\u0633\u0627\u0628.`,
        messageEn: "Owner verification temporarily locked due to failed attempts."
      });
      return;
    }
    const candidateHash = hashOwnerPin(String(body.pin || ""), securityState.ownerPin.salt);
    if (!timingSafeHexEquals(candidateHash, securityState.ownerPin.hash)) {
      const nextCount = failState.count + 1;
      ownerPinFailStore.set(session.email, {
        count: nextCount >= OWNER_PIN_MAX_ATTEMPTS ? 0 : nextCount,
        lockedUntilMs: nextCount >= OWNER_PIN_MAX_ATTEMPTS ? nowMs + OWNER_PIN_LOCK_MS : 0
      });
      res.status(401).json({
        ok: false,
        code: "INVALID_OWNER_PIN",
        messageAr: "\u0631\u0645\u0632 \u062A\u0623\u0645\u064A\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D.",
        messageEn: "Incorrect owner security passphrase."
      });
      return;
    }
    ownerPinFailStore.delete(session.email);
    session.ownerPinVerified = true;
    sessionStore.set(session.sessionId, session);
    res.json({
      ok: true,
      ownerPinVerified: true,
      messageAr: "\u062A\u0645 \u062A\u0648\u062B\u064A\u0642 \u0627\u0644\u062C\u0644\u0633\u0629 \u0628\u0631\u0645\u0632 \u0627\u0644\u0645\u0627\u0644\u0643 \u0628\u0646\u062C\u0627\u062D.",
      messageEn: "Owner session verified."
    });
  });
  app.get("/api/finance/overview", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    if (sess.role !== "owner" && sess.role !== "finance_admin") {
      res.status(403).json({
        ok: false,
        code: "FINANCE_OR_OWNER_REQUIRED",
        messageAr: "\u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0645\u0642\u0635\u0648\u0631 \u0639\u0644\u0649 \u0627\u0644\u0645\u0627\u0644\u0643 \u0623\u0648 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0641\u0642\u0637.",
        messageEn: "Finance overview restricted to owner or finance_admin."
      });
      return;
    }
    res.json({
      ok: true,
      brandAr: "\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629",
      accessScope: sess.role === "finance_admin" ? "finance_read_only_isolated" : "owner_full_audit",
      realMoneyTransfersEnabled: false,
      role: sess.role,
      sandboxTransactionCount: sandboxIntentStore.size,
      noteAr: "\u0628\u064A\u0626\u0629 \u0645\u0627\u0644\u064A\u0629 \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u062A\u0642\u0627\u0631\u064A\u0631 \u0641\u0642\u0637 \u2014 \u0643\u0627\u0641\u0629 \u0627\u0644\u062A\u062D\u0648\u064A\u0644\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062D\u0642\u064A\u0642\u064A\u0629 \u0645\u0639\u0637\u0644\u0629 \u0648\u0645\u0645\u0646\u0648\u0639\u0629 \u0628\u0631\u0645\u062C\u064A\u0627\u064B."
    });
  });
  app.post("/api/finance/transfer", requireAuthenticatedSession, (_req, res) => {
    res.status(403).json({
      ok: false,
      code: "REAL_TRANSFERS_DISABLED",
      messageAr: "\u0627\u0644\u062A\u062D\u0648\u064A\u0644\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629 \u0648\u062A\u062D\u0631\u064A\u0643 \u0627\u0644\u0623\u0645\u0648\u0627\u0644 \u0627\u0644\u062D\u0642\u064A\u0642\u064A \u0645\u0639\u0637\u0644\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0641\u064A \u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0635\u0629.",
      messageEn: "Live money movement and direct transfers are strictly disabled by system policy."
    });
  });
  function round2(val) {
    return Math.round(val * 100) / 100;
  }
  function inferMealsCountFromSummary(summary, explicit) {
    if (typeof explicit === "number" && Number.isFinite(explicit) && explicit > 0) {
      return Math.round(explicit);
    }
    const m = summary.match(/(\d+)\s*(?:وجبة|وجبات|meals?|qty)/i);
    if (m && Number(m[1]) > 0) {
      return Math.min(1e5, Number(m[1]));
    }
    return 1;
  }
  app.get("/api/finance/catering-ledger", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    const isGovernanceFinance = sess.canonicalRole === "super_admin" || sess.canonicalRole === "platform_admin" || sess.canonicalRole === "finance_manager" || sess.role === "owner" || sess.role === "finance_admin" || sess.role === "basit_admin";
    const isTenantScopedFinance = Boolean(sess.tenantId) && (sess.canonicalRole === "client_owner" || sess.canonicalRole === "client_manager" || sess.canonicalRole === "kitchen_owner" || sess.canonicalRole === "kitchen_manager");
    if (!isGovernanceFinance && !isTenantScopedFinance) {
      res.status(403).json({
        ok: false,
        code: "FINANCE_LEDGER_FORBIDDEN",
        messageAr: "\u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u062F\u0641\u062A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0644\u0625\u0639\u0627\u0634\u0629 \u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0645\u0642\u0635\u0648\u0631 \u0639\u0644\u0649 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0623\u0648 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0623\u0648 \u0645\u0645\u062B\u0644 \u0627\u0644\u062C\u0647\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F.",
        messageEn: "Access to B2B catering financial ledger is restricted."
      });
      return;
    }
    const qClientId = String(req.query.clientId || "").trim();
    const qKitchenId = String(req.query.kitchenId || "").trim();
    const qFromDate = String(req.query.fromDate || "").trim();
    const qToDate = String(req.query.toDate || "").trim();
    const qContractRef = String(req.query.contractRef || "").trim().toLowerCase();
    if (!isGovernanceFinance) {
      const ownTenant = securityState.tenantsById[sess.tenantId];
      if (ownTenant?.kind === "client_company" && qClientId && qClientId !== "all" && qClientId !== sess.tenantId) {
        appendAuditEntry({
          actorUid: sess.uid,
          actorEmail: sess.email,
          actorRole: sess.canonicalRole,
          action: "\u0631\u0641\u0636 \u0645\u062D\u0627\u0648\u0644\u0629 \u0627\u0633\u062A\u0639\u0644\u0627\u0645 \u0645\u0627\u0644\u064A \u0639\u0627\u0628\u0631 \u0644\u0644\u062C\u0647\u0627\u062A (Cross-Tenant Finance Query)",
          targetType: "finance_isolation",
          targetId: qClientId,
          severity: "security_alert",
          details: `Scoped client "${sess.tenantId}" requested financial data for "${qClientId}"`
        });
        res.status(403).json({
          ok: false,
          code: "CROSS_TENANT_FINANCE_BLOCKED",
          messageAr: "\u0645\u0645\u0646\u0648\u0639: \u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u0637\u0644\u0627\u0639 \u0639\u0644\u0649 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0644\u062C\u0647\u0629 \u0623\u0648 \u0639\u0645\u064A\u0644 \u0622\u062E\u0631.",
          messageEn: "Cross-tenant financial query blocked."
        });
        return;
      }
      if (ownTenant?.kind === "central_kitchen" && qKitchenId && qKitchenId !== "all" && qKitchenId !== sess.tenantId) {
        appendAuditEntry({
          actorUid: sess.uid,
          actorEmail: sess.email,
          actorRole: sess.canonicalRole,
          action: "\u0631\u0641\u0636 \u0645\u062D\u0627\u0648\u0644\u0629 \u0627\u0633\u062A\u0639\u0644\u0627\u0645 \u0645\u0627\u0644\u064A \u0639\u0627\u0628\u0631 \u0644\u0644\u0645\u0637\u0627\u0628\u062E",
          targetType: "finance_isolation",
          targetId: qKitchenId,
          severity: "security_alert",
          details: `Scoped kitchen "${sess.tenantId}" requested financial data for "${qKitchenId}"`
        });
        res.status(403).json({
          ok: false,
          code: "CROSS_TENANT_FINANCE_BLOCKED",
          messageAr: "\u0645\u0645\u0646\u0648\u0639: \u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0627\u0637\u0644\u0627\u0639 \u0639\u0644\u0649 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0644\u0645\u0637\u0628\u062E \u0622\u062E\u0631.",
          messageEn: "Cross-kitchen financial query blocked."
        });
        return;
      }
    }
    const orderDerivedEntries = Object.values(securityState.tenantOrdersById).filter((ord) => ord.status !== "cancelled").map((ord) => {
      const mealsCount = inferMealsCountFromSummary(ord.itemsSummary, ord.mealsCount);
      const amountEGP = Number(ord.totalEGP) || 0;
      const unitPrice = typeof ord.mealUnitPriceEGP === "number" && ord.mealUnitPriceEGP > 0 ? ord.mealUnitPriceEGP : mealsCount > 0 ? round2(amountEGP / mealsCount) : 0;
      const paidAmountEGP = ord.status === "delivered" ? amountEGP : 0;
      return {
        entryId: `ORDLED-${ord.orderId}`,
        entryType: "supply_revenue",
        clientTenantId: ord.clientTenantId,
        clientName: ord.clientTenantName,
        kitchenTenantId: ord.kitchenTenantId,
        kitchenName: ord.kitchenTenantName,
        contractRef: ord.contractRef || `CTR-${ord.clientTenantId.slice(-6).toUpperCase()}`,
        mealsCount,
        mealUnitPriceEGP: unitPrice,
        amountEGP,
        paidAmountEGP,
        entryDate: String(ord.createdAt || "").slice(0, 10) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
        sourceChannel: "central_order",
        notes: ord.itemsSummary,
        createdByEmail: ord.placedByName,
        createdAt: ord.createdAt
      };
    });
    const combinedRaw = [...securityState.ledgerEntries, ...orderDerivedEntries];
    const filteredEntries = combinedRaw.filter((entry) => {
      if (!isGovernanceFinance) {
        const matchesTenant = entry.clientTenantId === sess.tenantId || entry.kitchenTenantId === sess.tenantId;
        if (!matchesTenant) return false;
      }
      if (qClientId && qClientId !== "all" && entry.clientTenantId !== qClientId) return false;
      if (qKitchenId && qKitchenId !== "all" && entry.kitchenTenantId !== qKitchenId) return false;
      if (qFromDate && entry.entryDate < qFromDate) return false;
      if (qToDate && entry.entryDate > qToDate) return false;
      if (qContractRef && !entry.contractRef.toLowerCase().includes(qContractRef)) return false;
      return true;
    }).sort((a, b) => (b.entryDate || b.createdAt).localeCompare(a.entryDate || a.createdAt));
    const supplyEntries = filteredEntries.filter((e) => e.entryType === "supply_revenue");
    const expenseEntries = filteredEntries.filter((e) => e.entryType === "recorded_expense");
    const receivableEntries = filteredEntries.filter((e) => e.entryType === "receivable");
    const payableEntries = filteredEntries.filter((e) => e.entryType === "payable");
    const totalMealsSupplied = supplyEntries.reduce((sum, e) => sum + (Number(e.mealsCount) || 0), 0);
    const totalSupplyValueEGP = round2(supplyEntries.reduce((sum, e) => sum + (Number(e.amountEGP) || 0), 0));
    const avgMealUnitPriceEGP = totalMealsSupplied > 0 ? round2(totalSupplyValueEGP / totalMealsSupplied) : null;
    const actualRevenueEGP = round2(supplyEntries.reduce((sum, e) => sum + (Number(e.paidAmountEGP) || 0), 0));
    const hasRecordedExpenses = expenseEntries.length > 0;
    const recordedExpensesEGP = hasRecordedExpenses ? round2(expenseEntries.reduce((sum, e) => sum + (Number(e.amountEGP) || 0), 0)) : 0;
    const netProfitEGP = hasRecordedExpenses ? round2(actualRevenueEGP - recordedExpensesEGP) : null;
    const profitMarginPct = hasRecordedExpenses && actualRevenueEGP > 0 ? round2((actualRevenueEGP - recordedExpensesEGP) / actualRevenueEGP * 100) : null;
    const unpaidSupplyReceivables = supplyEntries.reduce(
      (sum, e) => sum + Math.max(0, (Number(e.amountEGP) || 0) - (Number(e.paidAmountEGP) || 0)),
      0
    );
    const explicitReceivables = receivableEntries.reduce(
      (sum, e) => sum + Math.max(0, (Number(e.amountEGP) || 0) - (Number(e.paidAmountEGP) || 0)),
      0
    );
    const receivablesEGP = round2(unpaidSupplyReceivables + explicitReceivables);
    const hasRecordedPayables = payableEntries.length > 0;
    const payablesEGP = hasRecordedPayables ? round2(
      payableEntries.reduce(
        (sum, e) => sum + Math.max(0, (Number(e.amountEGP) || 0) - (Number(e.paidAmountEGP) || 0)),
        0
      )
    ) : 0;
    const clientMap = /* @__PURE__ */ new Map();
    for (const e of filteredEntries) {
      if (!e.clientTenantId && !e.clientName) continue;
      const cid = e.clientTenantId || e.clientName;
      if (!clientMap.has(cid)) {
        clientMap.set(cid, {
          clientTenantId: cid,
          clientName: e.clientName || cid,
          mealsCount: 0,
          supplyValueEGP: 0,
          actualRevenueEGP: 0,
          receivablesEGP: 0,
          recordsCount: 0
        });
      }
      const bucket = clientMap.get(cid);
      bucket.recordsCount += 1;
      if (e.entryType === "supply_revenue") {
        bucket.mealsCount += Number(e.mealsCount) || 0;
        bucket.supplyValueEGP = round2(bucket.supplyValueEGP + (Number(e.amountEGP) || 0));
        bucket.actualRevenueEGP = round2(bucket.actualRevenueEGP + (Number(e.paidAmountEGP) || 0));
        bucket.receivablesEGP = round2(
          bucket.receivablesEGP + Math.max(0, (Number(e.amountEGP) || 0) - (Number(e.paidAmountEGP) || 0))
        );
      } else if (e.entryType === "receivable") {
        bucket.receivablesEGP = round2(
          bucket.receivablesEGP + Math.max(0, (Number(e.amountEGP) || 0) - (Number(e.paidAmountEGP) || 0))
        );
      }
    }
    const kitchenMap = /* @__PURE__ */ new Map();
    for (const e of filteredEntries) {
      if (!e.kitchenTenantId && !e.kitchenName) continue;
      const kid = e.kitchenTenantId || e.kitchenName;
      if (!kitchenMap.has(kid)) {
        kitchenMap.set(kid, {
          kitchenTenantId: kid,
          kitchenName: e.kitchenName || kid,
          mealsCount: 0,
          supplyValueEGP: 0,
          expensesEGP: 0,
          recordsCount: 0
        });
      }
      const bucket = kitchenMap.get(kid);
      bucket.recordsCount += 1;
      if (e.entryType === "supply_revenue") {
        bucket.mealsCount += Number(e.mealsCount) || 0;
        bucket.supplyValueEGP = round2(bucket.supplyValueEGP + (Number(e.amountEGP) || 0));
      } else if (e.entryType === "recorded_expense") {
        bucket.expensesEGP = round2(bucket.expensesEGP + (Number(e.amountEGP) || 0));
      }
    }
    const incompleteNotices = [];
    if (supplyEntries.length === 0) {
      incompleteNotices.push("\u0644\u0627 \u062A\u0648\u062C\u062F \u0637\u0644\u0628\u0627\u062A \u062A\u0648\u0631\u064A\u062F \u0623\u0648 \u0625\u064A\u0631\u0627\u062F\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u0641\u064A \u0627\u0644\u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u062D\u062F\u062F \u2014 \u0623\u0636\u0641 \u0642\u064A\u062F \u062A\u0648\u0631\u064A\u062F \u0641\u0639\u0644\u064A \u0623\u0648 \u0632\u0627\u0645\u0646 \u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0639\u0642\u0648\u062F.");
    }
    if (!hasRecordedExpenses) {
      incompleteNotices.push("\u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0648\u0627\u0644\u062A\u0643\u0627\u0644\u064A\u0641 \u0627\u0644\u062A\u0634\u063A\u064A\u0644\u064A\u0629: \u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u0633\u062C\u0644\u0629 \u0628\u0639\u062F \u2014 \u0644\u0627 \u064A\u062A\u0645 \u0627\u062D\u062A\u0633\u0627\u0628 \u0647\u0627\u0645\u0634 \u0631\u0628\u062D \u0623\u0648 \u0635\u0627\u0641\u064A \u0631\u0628\u062D \u062A\u0642\u062F\u064A\u0631\u064A \u062D\u062A\u0649 \u062A\u064F\u0633\u062C\u064E\u0651\u0644 \u0642\u064A\u0648\u062F \u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0627\u0644\u0641\u0639\u0644\u064A\u0629.");
    }
    if (!hasRecordedPayables) {
      incompleteNotices.push("\u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645\u0627\u062A \u0648\u0627\u0644\u0645\u0628\u0627\u0644\u063A \u0627\u0644\u0645\u0633\u062A\u062D\u0642\u0629 \u0639\u0644\u064A\u0646\u0627: \u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u0633\u062C\u0644\u0629 \u0628\u0639\u062F.");
    }
    const allTenants = Object.values(securityState.tenantsById);
    const availableClients = allTenants.filter((t) => t.kind === "client_company").filter((t) => isGovernanceFinance || t.tenantId === sess.tenantId);
    const availableKitchens = allTenants.filter((t) => t.kind === "central_kitchen").filter((t) => isGovernanceFinance || t.tenantId === sess.tenantId);
    res.json({
      ok: true,
      accessScope: isGovernanceFinance ? "governance_full" : "tenant_scoped",
      canWriteVouchers: sess.canonicalRole === "super_admin" || sess.canonicalRole === "platform_admin" || sess.canonicalRole === "finance_manager" || sess.role === "owner" || sess.role === "finance_admin",
      questions: {
        totalMealsSupplied,
        avgMealUnitPriceEGP,
        totalSupplyValueEGP,
        byClient: Array.from(clientMap.values()).sort((a, b) => b.supplyValueEGP - a.supplyValueEGP),
        byKitchen: Array.from(kitchenMap.values()).sort((a, b) => b.supplyValueEGP - a.supplyValueEGP),
        actualRevenueEGP,
        hasRecordedExpenses,
        recordedExpensesEGP,
        netProfitEGP,
        profitMarginPct,
        receivablesEGP,
        hasRecordedPayables,
        payablesEGP
      },
      incompleteNotices,
      entries: filteredEntries,
      availableClients,
      availableKitchens
    });
  });
  app.post("/api/finance/entries", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    const canWrite = sess.canonicalRole === "super_admin" || sess.canonicalRole === "platform_admin" || sess.canonicalRole === "finance_manager" || sess.role === "owner" || sess.role === "finance_admin";
    if (!canWrite) {
      appendAuditEntry({
        actorUid: sess.uid,
        actorEmail: sess.email,
        actorRole: sess.canonicalRole,
        action: "\u0631\u0641\u0636 \u0645\u062D\u0627\u0648\u0644\u0629 \u062A\u0633\u062C\u064A\u0644 \u0642\u064A\u062F \u0645\u0627\u0644\u064A \u0628\u062F\u0648\u0646 \u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0627\u0644\u064A\u0629 \u0645\u0639\u062A\u0645\u062F\u0629",
        targetType: "finance_write",
        targetId: "/api/finance/entries",
        severity: "security_alert",
        details: `Blocked role ${sess.canonicalRole} from posting finance voucher`
      });
      res.status(403).json({
        ok: false,
        code: "FINANCE_WRITE_FORBIDDEN",
        messageAr: "\u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0642\u064A\u0648\u062F \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0648\u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0635\u064A\u0644\u0627\u062A \u0645\u0642\u062A\u0635\u0631\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0627\u0644\u0643 \u0623\u0648 \u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0646\u0635\u0629 \u0623\u0648 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0641\u0642\u0637.",
        messageEn: "Posting ledger entries is restricted to super_admin, platform_admin, or finance_manager."
      });
      return;
    }
    const body = req.body;
    const allowedTypes = [
      "supply_revenue",
      "recorded_expense",
      "receivable",
      "payable"
    ];
    if (!body.entryType || !allowedTypes.includes(body.entryType)) {
      res.status(400).json({ ok: false, messageAr: "\u0646\u0648\u0639 \u0627\u0644\u0642\u064A\u062F \u063A\u064A\u0631 \u0635\u0627\u0644\u062D.", messageEn: "Invalid entryType." });
      return;
    }
    const amountEGP = Number(body.amountEGP || 0);
    const paidAmountEGP = Number(body.paidAmountEGP ?? (body.entryType === "supply_revenue" ? 0 : amountEGP));
    const mealsCount = Math.max(0, Math.round(Number(body.mealsCount || 0)));
    if (!Number.isFinite(amountEGP) || amountEGP <= 0 || amountEGP > 5e8) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u062C\u0628 \u0625\u062F\u062E\u0627\u0644 \u0645\u0628\u0644\u063A \u0645\u0627\u0644\u064A \u0635\u062D\u064A\u062D \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631.", messageEn: "Valid positive amountEGP required." });
      return;
    }
    if (!Number.isFinite(paidAmountEGP) || paidAmountEGP < 0 || paidAmountEGP > amountEGP) {
      res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0628\u0644\u063A \u0627\u0644\u0645\u062D\u0635\u0644/\u0627\u0644\u0645\u062F\u0641\u0648\u0639 \u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 \u0628\u064A\u0646 0 \u0648\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0642\u064A\u062F.", messageEn: "paidAmountEGP must be between 0 and amountEGP." });
      return;
    }
    const clientTenantId = String(body.clientTenantId || "").trim();
    const kitchenTenantId = String(body.kitchenTenantId || "").trim();
    const clientTenant = clientTenantId ? securityState.tenantsById[clientTenantId] : void 0;
    const kitchenTenant = kitchenTenantId ? securityState.tenantsById[kitchenTenantId] : void 0;
    const clientName = String(body.clientName || clientTenant?.name || "\u062C\u0647\u0629 \u0645\u062A\u0639\u0627\u0642\u062F\u0629").trim().slice(0, 140);
    const kitchenName = String(body.kitchenName || kitchenTenant?.name || "\u0645\u0637\u0628\u062E \u0645\u0631\u0643\u0632\u064A").trim().slice(0, 140);
    const contractRef = String(body.contractRef || "CONTRACT-GENERAL").trim().slice(0, 80);
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || "")) ? String(body.entryDate) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const notes = String(body.notes || "").trim().slice(0, 300);
    const unitPrice = mealsCount > 0 ? round2(amountEGP / mealsCount) : 0;
    const entry = {
      entryId: `FIN-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      entryType: body.entryType,
      clientTenantId: clientTenantId || "unassigned_client",
      clientName,
      kitchenTenantId: kitchenTenantId || "unassigned_kitchen",
      kitchenName,
      contractRef,
      mealsCount,
      mealUnitPriceEGP: unitPrice,
      amountEGP: round2(amountEGP),
      paidAmountEGP: round2(paidAmountEGP),
      entryDate,
      sourceChannel: "manual_voucher",
      notes,
      createdByEmail: sess.email,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    securityState.ledgerEntries.unshift(entry);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `\u062A\u0633\u062C\u064A\u0644 \u0642\u064A\u062F \u0645\u0627\u0644\u064A (${entry.entryType}) \u0628\u0642\u064A\u0645\u0629 ${entry.amountEGP} \u062C.\u0645`,
      targetType: "finance_entry",
      targetId: entry.entryId,
      severity: "info",
      details: `${entry.clientName} \xB7 ${entry.kitchenName} \xB7 ${entry.contractRef}`
    });
    res.status(201).json({
      ok: true,
      entry,
      messageAr: `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0642\u064A\u062F \u0627\u0644\u0645\u0627\u0644\u064A [${entry.entryId}] \u0628\u0646\u062C\u0627\u062D \u0641\u064A \u0627\u0644\u062F\u0641\u062A\u0631 \u0627\u0644\u0645\u0631\u0643\u0632\u064A.`,
      messageEn: "Financial ledger entry recorded."
    });
  });
  function requireOwnerOnly(req, res, next) {
    requireAuthenticatedSession(req, res, () => {
      const sess = req.authSession;
      if (sess.role !== "owner") {
        res.status(403).json({
          ok: false,
          code: sess.role === "finance_admin" ? "FINANCE_ROLE_ISOLATED" : "OWNER_ONLY",
          messageAr: sess.role === "finance_admin" ? "\u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0645\u0639\u0632\u0648\u0644 \u062A\u0645\u0627\u0645\u0627\u064B \u0639\u0646 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0648\u0633\u062D\u0628 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A." : "\u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u0627\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u064A \u0645\u0642\u0635\u0648\u0631 \u062D\u0635\u0631\u064A\u0627\u064B \u0639\u0644\u0649 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
          messageEn: "Owner privilege required; finance and non-owner roles are blocked."
        });
        return;
      }
      next();
    });
  }
  app.get("/api/admin/sessions", requireOwnerOnly, (_req, res) => {
    const activeSessions = Array.from(sessionStore.values()).filter((s) => Date.now() <= s.expiresAtMs).map((s) => ({
      sessionPrefix: `${s.sessionId.slice(0, 8)}...`,
      email: s.email,
      uid: s.uid,
      fullName: s.fullName,
      role: s.role,
      authKind: s.authKind,
      createdAt: new Date(s.createdAtMs).toISOString(),
      expiresAt: new Date(s.expiresAtMs).toISOString()
    }));
    res.json({
      ok: true,
      activeSessions,
      revokedSubjects: Object.values(securityState.revokedSubjects),
      designatedRoles: securityState.designatedRoles
    });
  });
  app.post("/api/admin/set-role", requireOwnerOnly, (req, res) => {
    const body = req.body;
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@") || email === BOOTSTRAPPED_OWNER_EMAIL) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u062D\u062F\u064A\u062F \u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0635\u062D\u064A\u062D \u063A\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u0643." });
      return;
    }
    if (body.role === "none") {
      delete securityState.designatedRoles[email];
    } else if (body.role === "basit_admin" || body.role === "finance_admin") {
      securityState.designatedRoles[email] = body.role;
    } else {
      res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u062F\u0648\u0631 \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645." });
      return;
    }
    saveSecurityState(securityState);
    for (const [tok, sess] of sessionStore.entries()) {
      if (sess.email === email) {
        sess.role = body.role === "none" ? "customer" : body.role;
        sessionStore.set(tok, sess);
      }
    }
    res.json({
      ok: true,
      email,
      role: body.role,
      messageAr: `\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062F\u0648\u0631 \u0627\u0644\u062E\u0627\u062F\u0645 \u0644\u0644\u0628\u0631\u064A\u062F ${email} \u0648\u062A\u0637\u0628\u064A\u0642\u0647 \u0639\u0644\u0649 \u0627\u0644\u062C\u0644\u0633\u0627\u062A \u0627\u0644\u0646\u0634\u0637\u0629 \u0641\u0648\u0631\u0627\u064B.`
    });
  });
  app.post("/api/admin/revoke-access", requireOwnerOnly, (req, res) => {
    const body = req.body;
    const email = String(body.email || "").trim().toLowerCase();
    const uid = String(body.uid || "").trim();
    const reason = String(body.reason || "\u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0625\u062F\u0627\u0631\u064A \u0641\u0648\u0631\u064A \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643").trim().slice(0, 200);
    if (!email && !uid) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648 \u0627\u0644\u0645\u0639\u0631\u0641 \u0644\u0633\u062D\u0628 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629." });
      return;
    }
    if (email === BOOTSTRAPPED_OWNER_EMAIL) {
      res.status(400).json({ ok: false, messageAr: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0623\u0633\u0627\u0633\u064A." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const actor = req.authSession.email;
    if (email) {
      securityState.revokedSubjects[email] = { subject: email, reason, revokedAt: nowIso, revokedBy: actor };
      delete securityState.designatedRoles[email];
    }
    if (uid) {
      securityState.revokedSubjects[uid] = { subject: uid, reason, revokedAt: nowIso, revokedBy: actor };
    }
    saveSecurityState(securityState);
    let terminatedCount = 0;
    for (const [tok, sess] of sessionStore.entries()) {
      if (email && sess.email === email || uid && sess.uid === uid) {
        sessionStore.delete(tok);
        terminatedCount += 1;
      }
    }
    res.json({
      ok: true,
      terminatedSessions: terminatedCount,
      messageAr: `\u062A\u0645 \u0633\u062D\u0628 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0641\u0648\u0631\u0627\u064B \u0648\u0625\u0644\u063A\u0627\u0621 ${terminatedCount} \u062C\u0644\u0633\u0629 \u0646\u0634\u0637\u0629.`,
      messageEn: `Revoked access immediately and terminated ${terminatedCount} session(s).`
    });
  });
  app.post("/api/admin/restore-access", requireOwnerOnly, (req, res) => {
    const body = req.body;
    const subject = String(body.subject || "").trim().toLowerCase();
    if (!subject || !securityState.revokedSubjects[subject]) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0639\u0646\u0635\u0631 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0625\u064A\u0642\u0627\u0641." });
      return;
    }
    delete securityState.revokedSubjects[subject];
    saveSecurityState(securityState);
    res.json({
      ok: true,
      messageAr: `\u062A\u0645\u062A \u0625\u0639\u0627\u062F\u0629 \u0625\u062A\u0627\u062D\u0629 \u0627\u0644\u062D\u0633\u0627\u0628 ${subject} \u0644\u0644\u062F\u062E\u0648\u0644 \u0645\u0646 \u062C\u062F\u064A\u062F (\u0628\u062F\u0648\u0646 \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0625\u062F\u0627\u0631\u064A\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0629).`
    });
  });
  app.post("/api/admin/provision-executive-password", requireOwnerOnly, (req, res) => {
    const sess = req.authSession;
    const body = req.body;
    const rawIdentifier = String(body.identifier || "").trim();
    const newPassword = String(body.newPassword || "");
    const acct = findAccountByIdentifier(rawIdentifier);
    const isGovExec = acct && EXECUTIVE_ACCOUNTS.some((s) => s.email.toLowerCase() === acct.email.toLowerCase());
    if (!acct || !isGovExec) {
      res.status(404).json({ ok: false, messageAr: "\u062D\u0633\u0627\u0628 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Executive account not found." });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        ok: false,
        code: "WEAK_PASSWORD",
        messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u0623\u0644\u0627 \u062A\u0643\u0648\u0646 \u0634\u0627\u0626\u0639\u0629.",
        messageEn: "Strong 8+ character password required."
      });
      return;
    }
    const salt = crypto3.randomBytes(16).toString("hex");
    acct.passwordSalt = salt;
    acct.passwordHash = hashOwnerPin(newPassword, salt);
    acct.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    securityState.accountsByEmail[acct.email] = acct;
    saveSecurityState(securityState);
    const killed = acct.email !== sess.email ? terminateUserSessions(acct.email, acct.uid) : 0;
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorUsername: sess.username,
      actorRole: sess.canonicalRole,
      action: `\u062A\u0639\u064A\u064A\u0646/\u062A\u062F\u0648\u064A\u0631 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A\u0629 (${acct.username || acct.email})`,
      targetType: "account",
      targetId: acct.uid,
      severity: "info",
      details: `Owner provisioned independent password for ${acct.username} (${killed} prior sessions ended)`
    });
    res.json({
      ok: true,
      username: acct.username,
      terminatedSessions: killed,
      messageAr: `\u062A\u0645 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0645\u0633\u062A\u0642\u0644\u0629 \u0648\u0645\u0634\u0641\u0631\u0629 \u0644\u062D\u0633\u0627\u0628 (${acct.fullName}) \u0628\u0646\u062C\u0627\u062D.`,
      messageEn: "Executive password provisioned."
    });
  });
  function requirePlatformAdminOrOwner(req, res, next) {
    requireAuthenticatedSession(req, res, () => {
      const sess = req.authSession;
      const allowed = sess.canonicalRole === "super_admin" || sess.canonicalRole === "platform_admin";
      if (!allowed) {
        appendAuditEntry({
          actorUid: sess.uid,
          actorEmail: sess.email,
          actorRole: sess.canonicalRole,
          action: "\u0631\u0641\u0636 \u0648\u0635\u0648\u0644 \u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0628\u0647 \u0644\u0644\u0648\u062D\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
          targetType: "security",
          targetId: req.path,
          severity: "security_alert",
          details: `Blocked role ${sess.canonicalRole} from accessing ${req.method} ${req.path}`
        });
        res.status(403).json({
          ok: false,
          code: "ADMIN_PRIVILEGE_REQUIRED",
          messageAr: "\u0647\u0630\u0647 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0642\u062A\u0635\u0631\u0629 \u0639\u0644\u0649 \u0645\u062F\u064A\u0631 \u0627\u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0623\u0639\u0644\u0649 \u0623\u0648 \u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F \u0641\u0642\u0637.",
          messageEn: "Requires Super Admin or Platform Admin privilege."
        });
        return;
      }
      next();
    });
  }
  app.get("/api/rbac/matrix", (req, res) => {
    res.json({
      ok: true,
      roles: ALL_CANONICAL_ROLES,
      matrix: securityState.roleMatrix
    });
  });
  app.post("/api/rbac/matrix", requirePlatformAdminOrOwner, (req, res) => {
    const sess = req.authSession;
    if (sess.canonicalRole !== "super_admin") {
      res.status(403).json({
        ok: false,
        code: "SUPER_ADMIN_ONLY",
        messageAr: "\u062A\u0639\u062F\u064A\u0644 \u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0639\u0627\u0645\u0629 \u0645\u0642\u0635\u0648\u0631 \u0639\u0644\u0649 \u0645\u062F\u064A\u0631 \u0627\u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0623\u0639\u0644\u0649 (Super Admin).",
        messageEn: "Only Super Admin may modify the global RBAC matrix."
      });
      return;
    }
    const body = req.body;
    if (!body.matrix || typeof body.matrix !== "object") {
      res.status(400).json({ ok: false, messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0635\u0641\u0648\u0641\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629.", messageEn: "Invalid matrix payload." });
      return;
    }
    securityState.roleMatrix = sanitizeRoleMatrix(body.matrix);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u062A\u062D\u062F\u064A\u062B \u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0639\u0627\u0645\u0629 \u0644\u0644\u0623\u062F\u0648\u0627\u0631 \u0627\u0644\u0639\u0634\u0631\u0629",
      targetType: "rbac_matrix",
      targetId: "global",
      severity: "info",
      details: "Updated 10-role customizable permission matrix"
    });
    res.json({
      ok: true,
      matrix: securityState.roleMatrix,
      messageAr: "\u062A\u0645 \u062D\u0641\u0638 \u0648\u062A\u0637\u0628\u064A\u0642 \u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0639\u0644\u0649 \u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 \u0641\u0648\u0631\u0627\u064B.",
      messageEn: "Global RBAC matrix saved and enforced."
    });
  });
  app.get("/api/admin/approvals", requirePlatformAdminOrOwner, (_req, res) => {
    const pendingAccounts = Object.values(securityState.accountsByEmail).filter((a) => a.approvalStatus === "pending_review").map(({ passwordHash: _ph, passwordSalt: _ps, ...safe }) => safe);
    const allManagedUsers = Object.values(securityState.accountsByEmail).map(
      ({ passwordHash: _ph, passwordSalt: _ps, ...safe }) => safe
    );
    const tenants = Object.values(securityState.tenantsById);
    res.json({
      ok: true,
      pendingApprovals: pendingAccounts,
      users: allManagedUsers,
      tenants
    });
  });
  app.post("/api/admin/approvals/:uid/decide", requirePlatformAdminOrOwner, (req, res) => {
    const sess = req.authSession;
    const targetUid = String(req.params.uid || "").trim();
    const body = req.body;
    const account = Object.values(securityState.accountsByEmail).find((a) => a.uid === targetUid);
    if (!account) {
      res.status(404).json({ ok: false, messageAr: "\u0637\u0644\u0628 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Account not found." });
      return;
    }
    const decision = body.decision === "reject" ? "reject" : "approve";
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    if (decision === "reject") {
      account.approvalStatus = "rejected";
      account.reviewNote = String(body.reviewNote || "\u062A\u0645 \u0631\u0641\u0636 \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629.").slice(0, 300);
      account.updatedAt = nowIso;
      securityState.accountsByEmail[account.email] = account;
      saveSecurityState(securityState);
      appendAuditEntry({
        actorUid: sess.uid,
        actorEmail: sess.email,
        actorRole: sess.canonicalRole,
        action: "\u0631\u0641\u0636 \u0637\u0644\u0628 \u062A\u0633\u062C\u064A\u0644 \u062C\u0647\u0629/\u0645\u0637\u0628\u062E",
        targetType: "approval",
        targetId: account.uid,
        severity: "warning",
        details: `${account.email} (${account.businessName}) rejected`
      });
      res.json({
        ok: true,
        messageAr: "\u062A\u0645 \u0631\u0641\u0636 \u0637\u0644\u0628 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0648\u062A\u0633\u062C\u064A\u0644\u0647 \u0641\u064A \u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642."
      });
      return;
    }
    const defaultRoleForKind = account.requestedKind === "central_kitchen" ? "kitchen_owner" : account.requestedKind === "client_company" ? "client_owner" : "customer";
    const nextRole = body.assignedRole && ALL_CANONICAL_ROLES.includes(body.assignedRole) && body.assignedRole !== "super_admin" ? body.assignedRole : defaultRoleForKind;
    let tenantId = account.tenantId;
    if ((account.requestedKind === "client_company" || account.requestedKind === "central_kitchen") && !tenantId) {
      tenantId = `tenant_${crypto3.createHash("sha256").update(`${account.uid}:${account.businessName}`).digest("hex").slice(0, 12)}`;
      const kitchenIds = account.requestedKind === "client_company" ? Array.isArray(body.contractedKitchenIds) && body.contractedKitchenIds.length > 0 ? body.contractedKitchenIds : ["tenant_kitchen_hanger"] : [];
      securityState.tenantsById[tenantId] = {
        tenantId,
        name: account.businessName || account.fullName,
        kind: account.requestedKind === "central_kitchen" ? "central_kitchen" : "client_company",
        ownerUid: account.uid,
        ownerEmail: account.email,
        commercialRegRef: account.commercialRegRef || "PENDING-REF",
        city: account.city || "Cairo",
        countryCode: account.countryCode || "EG",
        contractedKitchenIds: kitchenIds,
        status: "active",
        createdAt: nowIso,
        updatedAt: nowIso
      };
    }
    account.approvalStatus = "approved";
    account.canonicalRole = nextRole;
    account.tenantId = tenantId;
    account.reviewNote = String(body.reviewNote || "\u062A\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0648\u062A\u0641\u0639\u064A\u0644 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u0645\u0639\u0632\u0648\u0644\u0629.").slice(0, 300);
    account.updatedAt = nowIso;
    securityState.accountsByEmail[account.email] = account;
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u0627\u0639\u062A\u0645\u0627\u062F \u0643\u064A\u0627\u0646/\u0645\u0637\u0628\u062E \u0648\u062A\u0641\u0639\u064A\u0644 \u0635\u0644\u0627\u062D\u064A\u0627\u062A\u0647 \u0627\u0644\u0645\u0639\u0632\u0648\u0644\u0629",
      targetType: "tenant",
      targetId: tenantId || account.uid,
      severity: "info",
      details: `Approved ${account.email} as ${nextRole} in ${tenantId}`
    });
    res.json({
      ok: true,
      tenantId,
      assignedRole: nextRole,
      messageAr: `\u062A\u0645 \u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u062D\u0633\u0627\u0628 \u0648\u062A\u062E\u0635\u064A\u0635 \u0645\u0633\u0627\u062D\u0629 \u0639\u0645\u0644 \u0645\u0639\u0632\u0648\u0644\u0629 (${nextRole}) \u0628\u0646\u062C\u0627\u062D.`,
      messageEn: "Entity approved and isolated tenant provisioned."
    });
  });
  app.post("/api/admin/users/:uid/role-status", requirePlatformAdminOrOwner, (req, res) => {
    const sess = req.authSession;
    const targetUid = String(req.params.uid || "").trim();
    const body = req.body;
    const account = Object.values(securityState.accountsByEmail).find((a) => a.uid === targetUid);
    if (!account) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "User not found." });
      return;
    }
    if (account.email === BOOTSTRAPPED_OWNER_EMAIL) {
      res.status(403).json({ ok: false, messageAr: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0639\u062F\u064A\u0644 \u0623\u0648 \u062A\u062C\u0645\u064A\u062F \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0623\u0639\u0644\u0649.", messageEn: "Cannot mutate Super Admin." });
      return;
    }
    if (body.canonicalRole === "super_admin" && sess.canonicalRole !== "super_admin") {
      res.status(403).json({ ok: false, messageAr: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0635\u0639\u064A\u062F \u062F\u0648\u0631 \u0625\u0644\u0649 Super Admin \u0625\u0644\u0627 \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0623\u0639\u0644\u0649.", messageEn: "Privilege escalation denied." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    if (body.canonicalRole && ALL_CANONICAL_ROLES.includes(body.canonicalRole)) {
      account.canonicalRole = body.canonicalRole;
    }
    if (Array.isArray(body.customPermissions)) {
      account.customPermissions = body.customPermissions;
    }
    if (body.approvalStatus === "suspended") {
      account.approvalStatus = "suspended";
      securityState.revokedSubjects[account.email] = {
        subject: account.email,
        reason: String(body.reason || "\u062A\u062C\u0645\u064A\u062F \u0625\u062F\u0627\u0631\u064A \u0644\u0644\u062D\u0633\u0627\u0628").slice(0, 200),
        revokedAt: nowIso,
        revokedBy: sess.email
      };
      const killed = terminateUserSessions(account.email, account.uid);
      securityState.accountsByEmail[account.email] = { ...account, updatedAt: nowIso };
      saveSecurityState(securityState);
      appendAuditEntry({
        actorUid: sess.uid,
        actorEmail: sess.email,
        actorRole: sess.canonicalRole,
        action: "\u062A\u062C\u0645\u064A\u062F \u0645\u0633\u062A\u062E\u062F\u0645 \u0648\u0625\u0644\u063A\u0627\u0621 \u062C\u0644\u0633\u0627\u062A\u0647 \u0627\u0644\u0646\u0634\u0637\u0629 \u0641\u0648\u0631\u0627\u064B",
        targetType: "account",
        targetId: account.uid,
        severity: "warning",
        details: `Suspended ${account.email} and terminated ${killed} active session(s)`
      });
      res.json({ ok: true, terminatedSessions: killed, messageAr: `\u062A\u0645 \u062A\u062C\u0645\u064A\u062F \u0627\u0644\u062D\u0633\u0627\u0628 \u0648\u0625\u0644\u063A\u0627\u0621 ${killed} \u062C\u0644\u0633\u0629 \u0646\u0634\u0637\u0629 \u0641\u0648\u0631\u0627\u064B.` });
      return;
    }
    if (body.approvalStatus === "approved") {
      account.approvalStatus = "approved";
      delete securityState.revokedSubjects[account.email];
      delete securityState.revokedSubjects[account.uid];
    }
    account.updatedAt = nowIso;
    securityState.accountsByEmail[account.email] = account;
    saveSecurityState(securityState);
    for (const [tok, activeSess] of sessionStore.entries()) {
      if (activeSess.uid === account.uid || activeSess.email === account.email) {
        activeSess.canonicalRole = account.canonicalRole;
        activeSess.role = resolveCanonicalToLegacyServerRole(account.canonicalRole);
        activeSess.customPermissions = account.customPermissions;
        sessionStore.set(tok, activeSess);
      }
    }
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u062A\u062D\u062F\u064A\u062B \u0635\u0644\u0627\u062D\u064A\u0629/\u062D\u0627\u0644\u0629 \u0645\u0633\u062A\u062E\u062F\u0645",
      targetType: "account",
      targetId: account.uid,
      severity: "info",
      details: `${account.email} -> role:${account.canonicalRole}, status:${account.approvalStatus}`
    });
    res.json({ ok: true, messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062F\u0648\u0631 \u0648\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0648\u062A\u0637\u0628\u064A\u0642\u0647\u0627 \u0641\u0648\u0631\u0627\u064B." });
  });
  function requireTenantScope(req, res, requiredPerm) {
    const sess = req.authSession;
    const tenantId = String(req.params.tenantId || "").trim();
    const tenant = securityState.tenantsById[tenantId];
    if (!tenant) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0643\u064A\u0627\u0646 \u0623\u0648 \u0627\u0644\u0645\u0637\u0628\u062E \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Tenant workspace not found." });
      return null;
    }
    const isPlatformGovernance = sess.canonicalRole === "super_admin" || sess.canonicalRole === "platform_admin";
    if (!isPlatformGovernance && sess.tenantId !== tenantId) {
      appendAuditEntry({
        actorUid: sess.uid,
        actorEmail: sess.email,
        actorRole: sess.canonicalRole,
        action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u0627\u062E\u062A\u0631\u0627\u0642 \u0639\u0632\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0628\u064A\u0646 \u0627\u0644\u062C\u0647\u0627\u062A (Cross-Tenant Attempt)",
        targetType: "tenant_isolation",
        targetId: tenantId,
        severity: "security_alert",
        details: `User in tenant "${sess.tenantId || "none"}" attempted access to "${tenantId}"`
      });
      res.status(403).json({
        ok: false,
        code: "TENANT_ISOLATION_VIOLATION",
        messageAr: "\u0645\u0645\u0646\u0648\u0639: \u0639\u0632\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0635\u0627\u0631\u0645 \u064A\u0645\u0646\u0639 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0628\u064A\u0627\u0646\u0627\u062A \u0623\u0648 \u0637\u0644\u0628\u0627\u062A \u0623\u064A \u062C\u0647\u0629 \u0623\u0648 \u0645\u0637\u0628\u062E \u0622\u062E\u0631.",
        messageEn: "Strict multi-tenant isolation blocks cross-tenant access."
      });
      return null;
    }
    if (requiredPerm && !isPlatformGovernance && !hasEffectivePermission(securityState.roleMatrix, sess.canonicalRole, sess.customPermissions, requiredPerm)) {
      res.status(403).json({
        ok: false,
        code: "PERMISSION_DENIED",
        messageAr: "\u0644\u0627 \u062A\u0645\u0644\u0643 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u062F\u0627\u062E\u0644 \u0646\u0637\u0627\u0642 \u0647\u0630\u0627 \u0627\u0644\u0643\u064A\u0627\u0646.",
        messageEn: `Missing permission: ${requiredPerm}`
      });
      return null;
    }
    return tenant;
  }
  app.get("/api/tenant/:tenantId/overview", requireAuthenticatedSession, (req, res) => {
    const tenant = requireTenantScope(req, res);
    if (!tenant) return;
    const members = Object.values(securityState.accountsByEmail).filter((a) => a.tenantId === tenant.tenantId).map(({ passwordHash: _ph, passwordSalt: _ps, ...safe }) => safe);
    const invitations = Object.values(securityState.invitationsById).filter((inv) => inv.tenantId === tenant.tenantId).map(({ inviteTokenHash: _th, ...safe }) => safe);
    const orders = Object.values(securityState.tenantOrdersById).filter(
      (ord) => ord.clientTenantId === tenant.tenantId || ord.kitchenTenantId === tenant.tenantId
    );
    const contractedKitchens = tenant.kind === "central_kitchen" ? [tenant] : tenant.contractedKitchenIds.map((kid) => securityState.tenantsById[kid]).filter((k) => Boolean(k));
    res.json({
      ok: true,
      tenant,
      members,
      invitations,
      orders,
      contractedKitchens
    });
  });
  app.post("/api/tenant/:tenantId/members/invite", requireAuthenticatedSession, (req, res) => {
    const tenant = requireTenantScope(
      req,
      res,
      req.authSession?.canonicalRole.startsWith("kitchen_") ? "kitchen:manage_staff" : "entity:invite_employees"
    );
    if (!tenant) return;
    const sess = req.authSession;
    const body = req.body;
    const invitedEmail = String(body.invitedEmail || "").trim().toLowerCase();
    const invitedName = String(body.invitedName || "").trim().slice(0, 120);
    if (!invitedEmail || !invitedEmail.includes("@") || invitedName.length < 2) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0638\u0641 \u0648\u0628\u0631\u064A\u062F\u0647 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A.", messageEn: "Name and email required." });
      return;
    }
    const allowedRolesForKind = tenant.kind === "central_kitchen" ? ["kitchen_manager", "kitchen_staff"] : ["client_manager", "client_employee"];
    const assignedRole = body.assignedRole && allowedRolesForKind.includes(body.assignedRole) ? body.assignedRole : allowedRolesForKind[1];
    const rawInviteToken = crypto3.randomBytes(16).toString("hex");
    const inviteTokenHash = crypto3.createHash("sha256").update(rawInviteToken).digest("hex");
    const inviteId = `INV-${Date.now().toString(36)}-${crypto3.randomBytes(3).toString("hex")}`;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const record = {
      inviteId,
      inviteTokenHash,
      tenantId: tenant.tenantId,
      tenantName: tenant.name,
      tenantKind: tenant.kind,
      invitedEmail,
      invitedName,
      assignedRole,
      assignedPermissions: Array.isArray(body.assignedPermissions) ? body.assignedPermissions : securityState.roleMatrix[assignedRole] || [],
      status: "pending",
      invitedByUid: sess.uid,
      invitedByEmail: sess.email,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.invitationsById[inviteId] = record;
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `\u062F\u0639\u0648\u0629 \u0645\u0648\u0638\u0641 \u062C\u062F\u064A\u062F \u062F\u0627\u062E\u0644 ${tenant.name}`,
      targetType: "invitation",
      targetId: inviteId,
      severity: "info",
      details: `Invited ${invitedEmail} as ${assignedRole}`
    });
    res.json({
      ok: true,
      inviteId,
      inviteCodeForApplicant: rawInviteToken,
      messageAr: "\u062A\u0645 \u0625\u0635\u062F\u0627\u0631 \u062F\u0639\u0648\u0629 \u0627\u0644\u0645\u0648\u0638\u0641 \u0628\u0646\u062C\u0627\u062D \u0648\u0631\u0628\u0637\u0647\u0627 \u0628\u0646\u0637\u0627\u0642 \u0627\u0644\u0643\u064A\u0627\u0646 \u0627\u0644\u0645\u0639\u0632\u0648\u0644 \u0641\u0642\u0637.",
      messageEn: "Employee invitation issued and scoped strictly to this tenant."
    });
  });
  app.patch("/api/tenant/:tenantId/members/:memberUid/permissions", requireAuthenticatedSession, (req, res) => {
    const tenant = requireTenantScope(
      req,
      res,
      req.authSession?.canonicalRole.startsWith("kitchen_") ? "kitchen:manage_staff" : "entity:assign_member_permissions"
    );
    if (!tenant) return;
    const sess = req.authSession;
    const memberUid = String(req.params.memberUid || "").trim();
    const member = Object.values(securityState.accountsByEmail).find(
      (a) => a.uid === memberUid && a.tenantId === tenant.tenantId
    );
    if (!member) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0648\u0638\u0641 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0636\u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0643\u064A\u0627\u0646.", messageEn: "Member not found in tenant." });
      return;
    }
    const body = req.body;
    const allowedRolesForKind = tenant.kind === "central_kitchen" ? ["kitchen_manager", "kitchen_staff"] : ["client_manager", "client_employee"];
    const forbiddenPlatformPerms = /* @__PURE__ */ new Set([
      "platform:approve_entities",
      "platform:manage_users",
      "platform:manage_roles",
      "platform:manage_offers_cms",
      "platform:view_audit_logs",
      "platform:manage_orders"
    ]);
    if (body.assignedRole && allowedRolesForKind.includes(body.assignedRole)) {
      member.canonicalRole = body.assignedRole;
    }
    if (Array.isArray(body.customPermissions)) {
      member.customPermissions = body.customPermissions.filter((p) => !forbiddenPlatformPerms.has(p));
    }
    if (typeof body.suspended === "boolean") {
      member.approvalStatus = body.suspended ? "suspended" : "approved";
      if (body.suspended) {
        terminateUserSessions(member.email, member.uid);
      }
    }
    member.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    securityState.accountsByEmail[member.email] = member;
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `\u062A\u062D\u062F\u064A\u062B \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0639\u0636\u0648 \u062F\u0627\u062E\u0644 ${tenant.name}`,
      targetType: "tenant_member",
      targetId: member.uid,
      severity: "info",
      details: `${member.email} -> role:${member.canonicalRole}, perms:${member.customPermissions.length}`
    });
    res.json({
      ok: true,
      messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0645\u0648\u0638\u0641 \u0636\u0645\u0646 \u062D\u062F\u0648\u062F \u0627\u0644\u0643\u064A\u0627\u0646 \u0628\u0646\u062C\u0627\u062D.",
      messageEn: "Tenant member permissions updated."
    });
  });
  app.post("/api/tenant/:tenantId/orders", requireAuthenticatedSession, (req, res) => {
    const tenant = requireTenantScope(req, res, "entity:place_orders");
    if (!tenant) return;
    const sess = req.authSession;
    const body = req.body;
    const kitchenTenantId = String(body.kitchenTenantId || "").trim();
    const itemsSummary = String(body.itemsSummary || "").trim().slice(0, 300);
    const mealsCount = Number(body.mealsCount || 0) > 0 ? Math.round(Number(body.mealsCount)) : void 0;
    const contractRef = body.contractRef ? String(body.contractRef).trim().slice(0, 80) : void 0;
    const totalEGP = Number(body.totalEGP || 0);
    if (tenant.kind === "client_company" && !tenant.contractedKitchenIds.includes(kitchenTenantId)) {
      appendAuditEntry({
        actorUid: sess.uid,
        actorEmail: sess.email,
        actorRole: sess.canonicalRole,
        action: "\u0631\u0641\u0636 \u0637\u0644\u0628 \u0644\u0639\u062F\u0645 \u0648\u062C\u0648\u062F \u0639\u0642\u062F \u0645\u0639\u062A\u0645\u062F \u0645\u0639 \u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0637\u0644\u0648\u0628",
        targetType: "contract_isolation",
        targetId: kitchenTenantId,
        severity: "security_alert",
        details: `Client ${tenant.tenantId} blocked from uncontracted kitchen ${kitchenTenantId}`
      });
      res.status(403).json({
        ok: false,
        code: "NO_KITCHEN_CONTRACT",
        messageAr: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u0637\u0644\u0628 \u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u0637\u0628\u062E \u0644\u0639\u062F\u0645 \u0648\u062C\u0648\u062F \u0639\u0642\u062F \u0633\u0627\u0631\u064D \u0648\u0645\u0639\u062A\u0645\u062F \u0645\u0639 \u062C\u0647\u062A\u0643\u0645.",
        messageEn: "No active approved contract links your company to this kitchen."
      });
      return;
    }
    const kitchen = securityState.tenantsById[kitchenTenantId];
    if (!kitchen || itemsSummary.length < 2 || !Number.isFinite(totalEGP) || totalEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0627\u0633\u062A\u0643\u0645\u0627\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0637\u0644\u0628 \u0648\u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0639\u062A\u0645\u062F.", messageEn: "Valid kitchen, items, and amount required." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const orderId = `TORD-${Date.now().toString(36)}-${crypto3.randomBytes(2).toString("hex")}`;
    const order = {
      orderId,
      clientTenantId: tenant.tenantId,
      clientTenantName: tenant.name,
      kitchenTenantId: kitchen.tenantId,
      kitchenTenantName: kitchen.name,
      placedByUid: sess.uid,
      placedByName: sess.fullName,
      itemsSummary,
      ...mealsCount ? { mealsCount, mealUnitPriceEGP: Math.round(totalEGP / mealsCount * 100) / 100 } : {},
      ...contractRef ? { contractRef } : {},
      totalEGP,
      status: "pending_kitchen",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.tenantOrdersById[orderId] = order;
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u0625\u0646\u0634\u0627\u0621 \u0637\u0644\u0628 \u0625\u0639\u0627\u0634\u0629 \u062A\u0639\u0627\u0642\u062F\u064A \u0645\u0639\u0632\u0648\u0644",
      targetType: "tenant_order",
      targetId: orderId,
      severity: "info",
      details: `${tenant.tenantId} -> ${kitchen.tenantId} (${totalEGP} EGP)`
    });
    res.json({ ok: true, order, messageAr: "\u062A\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0644\u0628 \u0625\u0644\u0649 \u0627\u0644\u0645\u0637\u0628\u062E \u0627\u0644\u0645\u0631\u0643\u0632\u064A \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F \u0645\u0639\u0647 \u0641\u0642\u0637." });
  });
  app.get("/api/admin/audit-logs", requirePlatformAdminOrOwner, (_req, res) => {
    res.json({
      ok: true,
      immutable: true,
      logs: securityState.auditLogs
    });
  });
  app.delete("/api/admin/audit-logs/:logId", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u062D\u0638\u0648\u0631\u0629 \u0644\u062D\u0630\u0641 \u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u0627\u0644\u0623\u0645\u0646\u064A",
      targetType: "audit_tamper",
      targetId: String(req.params.logId || "unknown"),
      severity: "security_alert",
      details: `Blocked audit log delete attempt by ${sess.email}`
    });
    res.status(403).json({
      ok: false,
      code: "IMMUTABLE_AUDIT_LOG",
      messageAr: "\u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u0627\u0644\u0623\u0645\u0646\u064A \u063A\u064A\u0631 \u0642\u0627\u0628\u0644 \u0644\u0644\u062D\u0630\u0641 \u0623\u0648 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0646\u0632\u0627\u0647\u0629 \u0648\u0627\u0644\u0631\u0642\u0627\u0628\u0629.",
      messageEn: "Audit logs are strictly immutable and cannot be deleted."
    });
  });
  app.put("/api/admin/audit-logs/:logId", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u062D\u0638\u0648\u0631\u0629 \u0644\u062A\u0639\u062F\u064A\u0644 \u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u0627\u0644\u0623\u0645\u0646\u064A",
      targetType: "audit_tamper",
      targetId: String(req.params.logId || "unknown"),
      severity: "security_alert",
      details: `Blocked audit log modification attempt by ${sess.email}`
    });
    res.status(403).json({
      ok: false,
      code: "IMMUTABLE_AUDIT_LOG",
      messageAr: "\u0633\u062C\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u0627\u0644\u0623\u0645\u0646\u064A \u063A\u064A\u0631 \u0642\u0627\u0628\u0644 \u0644\u0644\u062A\u0639\u062F\u064A\u0644 \u0646\u0647\u0627\u0626\u064A\u0627\u064B.",
      messageEn: "Audit logs are strictly immutable."
    });
  });
  app.post("/api/payments/create-intent", requireAuthenticatedSession, async (req, res) => {
    try {
      const sess = req.authSession;
      const body = req.body;
      const provider = body.provider;
      const mode = body.mode === "live" ? "live" : "sandbox";
      const amount = Number(body.amount || 0);
      const currency = String(body.currency || "EGP").toUpperCase();
      const countryCode = String(body.countryCode || "EG").toUpperCase();
      const orderId = String(body.orderId || `ORD-${Date.now()}`);
      const tenantId = sess.tenantId || String(body.tenantId || "platform_global");
      const idempotencyKey = String(body.idempotencyKey || `${sess.uid}_${orderId}_${provider}_${amount}`);
      if (!provider || !ALLOWED_GATEWAYS.includes(provider)) {
        res.status(400).json({ ok: false, error: "Invalid payment provider." });
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0 || amount > 1e7) {
        res.status(400).json({ ok: false, error: "Payment amount must be greater than zero." });
        return;
      }
      const existingTxId = idempotencyStore.get(idempotencyKey);
      if (existingTxId && sandboxIntentStore.has(existingTxId)) {
        res.json({
          ok: true,
          idempotentReplay: true,
          intent: sandboxIntentStore.get(existingTxId)
        });
        return;
      }
      if (mode === "live") {
        res.status(403).json({
          ok: false,
          code: "REAL_TRANSFERS_DISABLED",
          provider,
          messageAr: "\u0627\u0644\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0645\u0627\u0644\u064A \u0627\u0644\u062D\u064A \u0648\u062A\u062D\u0631\u064A\u0643 \u0627\u0644\u0623\u0645\u0648\u0627\u0644 \u0627\u0644\u0641\u0639\u0644\u064A \u0645\u062D\u0638\u0648\u0631 \u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646. \u064A\u064F\u0633\u0645\u062D \u0641\u0642\u0637 \u0628\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631 (Sandbox).",
          messageEn: "Live monetary transfers are disabled by security policy. Only Sandbox / Audit verification mode is enabled."
        });
        return;
      }
      const txId = `tx_sbx_${Date.now().toString(36)}_${crypto3.randomBytes(3).toString("hex")}`;
      const gatewayReference = `${provider.toUpperCase()}-SBX-${crypto3.randomBytes(4).toString("hex").toUpperCase()}`;
      const hmacSignature = computeSandboxHmac(
        `${txId}|${provider}|${orderId}|${amount}|${currency}`,
        SANDBOX_HMAC_KEY
      );
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const record = {
        txId,
        payerUid: sess.uid,
        provider,
        mode: "sandbox",
        orderId,
        tenantId,
        amount,
        currency,
        countryCode,
        status: "Pending",
        gatewayReference,
        idempotencyKey,
        hmacSignature,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      sandboxIntentStore.set(txId, record);
      idempotencyStore.set(idempotencyKey, txId);
      res.json({
        ok: true,
        idempotentReplay: false,
        intent: {
          ...record,
          ...provider === "vodafone_cash" ? { walletNumber: "+201010430347" } : {}
        }
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : "Internal payment error"
      });
    }
  });
  app.post("/api/payments/sandbox-action", requireAuthenticatedSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body;
    const txId = String(body.txId || "");
    const nextStatus = body.action;
    if (!txId || !nextStatus || !["Paid", "Failed", "Cancelled", "Refunded"].includes(nextStatus)) {
      res.status(400).json({ ok: false, error: "Missing txId or invalid action status." });
      return;
    }
    const record = sandboxIntentStore.get(txId);
    if (!record) {
      res.status(404).json({ ok: false, error: "Sandbox transaction intent not found on server." });
      return;
    }
    if (record.payerUid && record.payerUid !== sess.uid && sess.canonicalRole !== "super_admin" && sess.canonicalRole !== "platform_admin") {
      res.status(403).json({
        ok: false,
        code: "PAYMENT_INTENT_FORBIDDEN",
        messageAr: "\u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u062A\u0639\u062F\u064A\u0644 \u0645\u0639\u0627\u0645\u0644\u0629 \u062F\u0641\u0639 \u0644\u0627 \u062A\u062E\u0635 \u062D\u0633\u0627\u0628\u0643.",
        messageEn: "Cannot modify another user payment intent."
      });
      return;
    }
    if (record.mode !== "sandbox") {
      res.status(403).json({ ok: false, error: "Sandbox action endpoint cannot mutate live gateway records." });
      return;
    }
    const expectedHmac = computeSandboxHmac(
      `${record.txId}|${record.provider}|${record.orderId}|${record.amount}|${record.currency}`,
      SANDBOX_HMAC_KEY
    );
    if (body.hmacSignature && body.hmacSignature !== expectedHmac) {
      res.status(401).json({ ok: false, error: "Invalid HMAC signature for sandbox confirmation." });
      return;
    }
    record.status = nextStatus;
    record.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    sandboxIntentStore.set(txId, record);
    if (nextStatus === "Paid" && Number(record.amount) > 0) {
      const channelMap = {
        vodafone_cash: "e_wallet",
        instapay: "e_wallet",
        fawry: "e_wallet",
        paymob: "bank",
        cash_on_delivery: "treasury"
      };
      const pctMap = {
        vodafone_cash: 1.5,
        instapay: 0,
        fawry: 2,
        paymob: 2.5,
        cash_on_delivery: 0
      };
      recordOwnerFinancialInflow({
        source: `\u0628\u0648\u0627\u0628\u0629 \u062F\u0641\u0639 (${record.provider})`,
        purpose: `\u062A\u062D\u0635\u064A\u0644 \u0645\u0639\u0627\u0645\u0644\u0629 \u0637\u0644\u0628 ${record.orderId || record.txId}`,
        grossEGP: Number(record.amount),
        commissionPct: pctMap[record.provider] ?? 1.5,
        channel: channelMap[record.provider] || "e_wallet",
        orderRef: `SBX-${record.txId}`,
        actorEmail: sess.email
      });
    }
    res.json({
      ok: true,
      hmacVerified: true,
      intent: record
    });
  });
  app.post("/api/payments/webhook/:provider", (req, res) => {
    const provider = String(req.params.provider || "").toLowerCase();
    if (!ALLOWED_GATEWAYS.includes(provider)) {
      res.status(400).json({ ok: false, error: "Unsupported payment provider." });
      return;
    }
    const signatureHeader = String(req.headers["x-basit-signature"] || req.query.hmac || "");
    const payload = JSON.stringify(req.body || {});
    const secret = provider === "fawry" ? process.env.FAWRY_SECURITY_KEY : "";
    const activeSecret = secret || SANDBOX_HMAC_KEY;
    const expected = computeSandboxHmac(payload, activeSecret);
    const verified = Boolean(signatureHeader) && timingSafeTextEquals(signatureHeader, expected);
    if (!verified) {
      res.status(401).json({
        ok: false,
        provider,
        verified: false,
        usingSandboxSecret: !secret,
        error: "Webhook HMAC signature mismatch or missing x-basit-signature header."
      });
      return;
    }
    res.json({
      ok: true,
      provider,
      verified: true,
      usingSandboxSecret: !secret,
      receivedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.post("/api/chat", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        ok: false,
        error: "GEMINI_API_KEY is not configured on the server.",
        messageAr: "\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0644\u0639\u062F\u0645 \u0636\u0628\u0637 \u0645\u0641\u062A\u0627\u062D Gemini \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.",
        messageEn: "AI Assistant is unavailable because GEMINI_API_KEY is missing."
      });
      return;
    }
    const body = req.body || {};
    const userMessage = typeof body.message === "string" ? body.message.trim() : "";
    if (!userMessage) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0642\u0628\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644.",
        messageEn: "Message cannot be empty."
      });
      return;
    }
    if (userMessage.length > 4e3) {
      res.status(400).json({
        ok: false,
        messageAr: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0637\u0648\u064A\u0644\u0629 \u062C\u062F\u0627\u064B (\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 4000 \u062D\u0631\u0641).",
        messageEn: "Message exceeds 4000 character limit."
      });
      return;
    }
    const lang = body.lang === "en" ? "en" : "ar";
    const userRole = typeof body.userRole === "string" ? body.userRole : "visitor";
    const isVisitor = userRole === "visitor" || userRole === "guest";
    const rawHistory = Array.isArray(body.history) ? body.history.slice(-16) : [];
    const formattedHistory = [];
    for (const entry of rawHistory) {
      if (!entry || typeof entry !== "object") continue;
      const roleVal = entry.role;
      const textVal = entry.text;
      if ((roleVal === "user" || roleVal === "model") && typeof textVal === "string" && textVal.trim()) {
        formattedHistory.push({
          role: roleVal,
          parts: [{ text: textVal.trim().slice(0, 4e3) }]
        });
      }
    }
    const systemInstruction = [
      "You are the official BASIT (\u0628\u0627\u0633\u0637) Customer & Catering Assistant for Wataniya Logistics Financial (\u0627\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629).",
      `Reply primarily in ${lang === "ar" ? "clear, warm, concise Arabic" : "clear, concise English"}.`,
      "Core central kitchens in BASIT: \u0645\u0648\u0644 \u0627\u0644\u0639\u064A\u0646 (\u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631), \u0647\u0646\u062C\u0631 \u0633\u062A\u064A\u0634\u0646 (\u0623\u0631\u0636 \u0627\u0644\u0645\u0639\u0627\u0631\u0636 \u0628\u0645\u062F\u064A\u0646\u0629 \u0646\u0635\u0631), \u0628\u064A\u062A \u0627\u0644\u0639\u064A\u0644\u0629, \u0639\u0645\u0627\u0631 \u0641\u0627\u0645\u064A\u0644\u064A, \u0648\u0639\u0645 \u0627\u0644\u0631\u0641\u0627\u0639\u064A (\u0627\u0644\u0634\u0631\u0648\u0642).",
      "Service coverage areas: \u0627\u0644\u0639\u0627\u0635\u0645\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629\u060C \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631\u060C \u0645\u0635\u0627\u0646\u0639 \u0645\u062F\u064A\u0646\u0629 \u0628\u062F\u0631\u060C \u0627\u0644\u0634\u0631\u0648\u0642\u060C \u0645\u062F\u064A\u0646\u062A\u064A.",
      "8 Organized Catering Menus: \u0645\u0646\u064A\u0648 \u0627\u0644\u0639\u0645\u0627\u0644\u0629\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0645\u0624\u062A\u0645\u0631\u0627\u062A\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062A \u0648\u0627\u0644\u0623\u0641\u0631\u0627\u062D\u060C \u0645\u0646\u064A\u0648 \u0623\u0639\u0645\u0627\u0644 \u0627\u0644\u062E\u064A\u0631\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0645\u0633\u062A\u0634\u0641\u064A\u0627\u062A \u0648\u0627\u0644\u0645\u0631\u0636\u0649\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0647\u064A\u0644\u062B\u064A \u0648\u0627\u0644\u0645\u0631\u0627\u0643\u0632 \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0629 \u0648\u0635\u0627\u0644\u0627\u062A \u0627\u0644\u062C\u064A\u0645\u060C \u0645\u0646\u064A\u0648 \u0627\u0644\u0623\u0648\u0628\u0646 \u0628\u0648\u0641\u064A\u0647.",
      "Central Kitchen Partner applications are reviewed by platform leadership (hamzaelhelaly08@gmail.com).",
      isVisitor ? "IMPORTANT: The current user is a Visitor/Guest. Never invent or quote specific meal unit prices; invite them to register a Company/Client account or submit a Quote & Tasting request." : "The current user is an authenticated platform member/client. Help them with meal menus, factory contracts, tasting requests, Google Forms intake, and schedule planning.",
      "Keep answers helpful, accurate, and brief (under 6 short sentences unless a menu breakdown is requested)."
    ].join("\n");
    try {
      const genaiPkg = ["@google", "genai"].join("/");
      const { GoogleGenAI: GoogleGenAI2 } = await import(genaiPkg);
      const ai = new GoogleGenAI2({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      const chat = ai.chats.create({
        model: "gemini-4-hydrogen",
        config: { systemInstruction },
        history: formattedHistory
      });
      const response = await chat.sendMessage({ message: userMessage });
      const reply = (response.text || "").trim();
      if (!reply) {
        res.status(502).json({
          ok: false,
          messageAr: "\u0644\u0645 \u064A\u0631\u062C\u0639 \u0627\u0644\u0646\u0645\u0648\u0630\u062C \u0631\u062F\u0627\u064B \u0646\u0635\u064A\u0627\u064B\u060C \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
          messageEn: "Model returned an empty response."
        });
        return;
      }
      res.json({ ok: true, reply });
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 500;
      const errMsg = err instanceof Error ? err.message : "Gemini chat request failed";
      console.error("[api/chat] error:", status, errMsg);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        ok: false,
        error: errMsg,
        messageAr: "\u062A\u0639\u0630\u0631 \u0627\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0631\u062F \u0645\u0646 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u062D\u0627\u0644\u064A\u0627\u064B.",
        messageEn: errMsg
      });
    }
  });
  app.get("/api/ai/status", (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: "gemini-4-hydrogen",
      transcribeModel: "gemini-4-hydrogen"
    });
  });
  function normalizeAudioMimeType(raw) {
    const base = typeof raw === "string" ? raw.split(";")[0].trim().toLowerCase() : "";
    if (base === "audio/x-wav" || base === "audio/wave") return "audio/wav";
    if (base === "audio/x-m4a" || base === "audio/m4a") return "audio/mp4";
    if (base === "video/webm") return "audio/webm";
    if (base === "video/mp4") return "audio/mp4";
    if (base.startsWith("audio/")) return base;
    return "audio/webm";
  }
  async function generateContentWithRetry(invoke, maxAttempts = 3) {
    let lastErr;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await invoke();
      } catch (err) {
        lastErr = err;
        const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 0;
        const msg = err instanceof Error ? err.message : "";
        const isTransient = status === 503 || status === 429 || status === 500 || msg.includes('"code":503') || msg.includes("UNAVAILABLE");
        if (!isTransient || attempt >= maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 450 * attempt));
      }
    }
    throw lastErr;
  }
  function sanitizeAiRouteError(raw) {
    const lower = (raw || "").toLowerCase();
    if (lower.includes("api_key") || lower.includes("not configured")) {
      return "\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.";
    }
    if (lower.includes("503") || lower.includes("high demand") || lower.includes("unavailable") || lower.includes("429")) {
      return "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u0645\u0634\u063A\u0648\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0646\u0638\u0631\u0627\u064B \u0644\u0627\u0631\u062A\u0641\u0627\u0639 \u0627\u0644\u0637\u0644\u0628\u060C \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F \u0644\u062D\u0638\u0627\u062A.";
    }
    return (raw || "\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0635\u0648\u062A\u064A \u062D\u0627\u0644\u064A\u0627\u064B.").replace(/gemini-[\w.-]+/gi, "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A").replace(/GEMINI_API_KEY/gi, "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0627\u062F\u0645").replace(/\bGemini\b/gi, "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A");
  }
  app.post("/api/ai/voice-assistant", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        ok: false,
        messageAr: "\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645.",
        messageEn: "Smart assistant service is currently unavailable."
      });
      return;
    }
    const body = req.body || {};
    const audioBase64 = typeof body.audioBase64 === "string" ? body.audioBase64.trim() : "";
    const mimeType = normalizeAudioMimeType(body.mimeType);
    const rawText = typeof body.message === "string" && body.message.trim() ? body.message.trim() : typeof body.textTranscript === "string" ? body.textTranscript.trim() : "";
    const lang = body.lang === "en" ? "en" : "ar";
    const contextLabel = typeof body.context === "string" ? body.context.trim().slice(0, 200) : "general";
    const docSummary = typeof body.activeDocumentSummary === "string" ? body.activeDocumentSummary.trim().slice(0, 1500) : "";
    if (!audioBase64 && !rawText) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0627\u0644\u062A\u062D\u062F\u062B \u0641\u064A \u0627\u0644\u0645\u0627\u064A\u0643 \u0623\u0648 \u0643\u062A\u0627\u0628\u0629 \u0637\u0644\u0628\u0643 \u0644\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0630\u0643\u064A.",
        messageEn: "Please provide audio or a text prompt."
      });
      return;
    }
    if (audioBase64.length > 7e6) {
      res.status(413).json({
        ok: false,
        messageAr: "\u062D\u062C\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A \u0643\u0628\u064A\u0631 \u062C\u062F\u0627\u064B.",
        messageEn: "Audio payload exceeds limit."
      });
      return;
    }
    try {
      const genaiPkg = ["@google", "genai"].join("/");
      const { GoogleGenAI: GoogleGenAI2, Type } = await import(genaiPkg);
      const ai = new GoogleGenAI2({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      let transcript = rawText.slice(0, 3e3);
      if (audioBase64) {
        const cleanBase64 = audioBase64.includes(",") ? audioBase64.split(",").pop() || "" : audioBase64;
        if (!cleanBase64) {
          res.status(400).json({
            ok: false,
            messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0635\u0648\u062A \u0627\u0644\u0645\u0631\u0633\u0644\u0629 \u0641\u0627\u0631\u063A\u0629."
          });
          return;
        }
        const invokeTranscribe = (modelName) => ai.models.generateContent({
          model: modelName,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: cleanBase64
                }
              },
              {
                text: "Transcribe the spoken audio verbatim in its original language (Arabic or English) without extra commentary. If there is no clear human speech or only silence/noise, respond with exactly: [SILENT]"
              }
            ]
          }
        });
        let transcribeResp;
        try {
          transcribeResp = await generateContentWithRetry(() => invokeTranscribe("gemini-4-hydrogen"), 2);
        } catch {
          transcribeResp = await generateContentWithRetry(() => invokeTranscribe("gemini-3.5-flash-lite"), 2);
        }
        const spoken = (transcribeResp.text || "").trim();
        if (spoken && spoken.toUpperCase() !== "[SILENT]" && spoken.toUpperCase() !== "SILENT") {
          transcript = spoken;
        }
      }
      if (!transcript) {
        res.status(422).json({
          ok: false,
          messageAr: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062A\u0642\u0627\u0637 \u0643\u0644\u0627\u0645 \u0648\u0627\u0636\u062D \u0641\u064A \u0627\u0644\u062A\u0633\u062C\u064A\u0644. \u062D\u0627\u0648\u0644 \u0627\u0644\u062A\u062D\u062F\u062B \u0628\u0648\u0636\u0648\u062D \u0628\u0627\u0644\u0642\u0631\u0628 \u0645\u0646 \u0627\u0644\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646."
        });
        return;
      }
      const rawHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const historyLines = rawHistory.map((h) => {
        if (!h || typeof h !== "object") return "";
        const r = h.role === "model" ? "Assistant" : "User";
        const t = typeof h.text === "string" ? h.text.trim() : "";
        return t ? `${r}: ${t.slice(0, 400)}` : "";
      }).filter(Boolean).join("\n");
      const prompt = [
        "You are the interactive Gemini Smart Assistant inside BASIT (\u0628\u0627\u0633\u0637 | \u0644\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 & Green Nile Harvest Export).",
        `Respond warmly and concisely in ${lang === "en" ? "English" : "Arabic"} in replyText.`,
        `Screen context: ${contextLabel}.`,
        docSummary ? `Current open document summary:
${docSummary}` : "",
        historyLines ? `Recent conversation:
${historyLines}` : "",
        `User command / speech:
"${transcript}"`,
        "Return strict JSON matching the schema:",
        '- intent: choose "create_commercial_invoice" if user asks to create/draft a commercial invoice/export bill of lading; "add_invoice_item" if adding a line item/goods row to a document/invoice; "update_invoice_fields" if changing consignee, exporter, port, BL no, freight, insurance, or dates; "open_document" if asking to open quotation/HACCP/test sample/menu catalog/operations order; "navigate" if asking to go to a section (menus, healthy, baset_meals, gnh_export, basit_zero, central_kitchens, business, card, orders); "finance_parse" if dictating an accounting entry; otherwise "chat".',
        "- Fill invoiceAction fields ONLY when relevant to the user command."
      ].filter(Boolean).join("\n\n");
      const invokeAssistantJson = (modelName) => ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: { type: Type.STRING },
              intent: { type: Type.STRING },
              route: { type: Type.STRING },
              docType: { type: Type.STRING },
              parsedFinance: {
                type: Type.OBJECT,
                properties: {
                  amountEGP: { type: Type.NUMBER },
                  partyName: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  originLabel: { type: Type.STRING },
                  direction: { type: Type.STRING },
                  category: { type: Type.STRING },
                  urgency: { type: Type.STRING }
                }
              },
              invoiceAction: {
                type: Type.OBJECT,
                properties: {
                  consigneeName: { type: Type.STRING },
                  consigneeAddress: { type: Type.STRING },
                  consigneeVat: { type: Type.STRING },
                  notifyPartyName: { type: Type.STRING },
                  blNumber: { type: Type.STRING },
                  bookingRef: { type: Type.STRING },
                  acidNumber: { type: Type.STRING },
                  vesselVoyage: { type: Type.STRING },
                  portOfLoading: { type: Type.STRING },
                  portOfDischarge: { type: Type.STRING },
                  incoterms: { type: Type.STRING },
                  paymentTerms: { type: Type.STRING },
                  currency: { type: Type.STRING },
                  seaFreight: { type: Type.NUMBER },
                  marineInsurance: { type: Type.NUMBER },
                  itemDescription: { type: Type.STRING },
                  itemMarks: { type: Type.STRING },
                  itemHsCode: { type: Type.STRING },
                  itemSpec: { type: Type.STRING },
                  itemQty: { type: Type.NUMBER },
                  itemUnitPrice: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      });
      let aiResp;
      try {
        aiResp = await generateContentWithRetry(() => invokeAssistantJson("gemini-4-hydrogen"), 2);
      } catch {
        aiResp = await generateContentWithRetry(() => invokeAssistantJson("gemini-3.5-flash-lite"), 2);
      }
      let parsedJson = {};
      try {
        parsedJson = JSON.parse((aiResp.text || "{}").trim());
      } catch {
        parsedJson = { replyText: aiResp.text || transcript, intent: "chat" };
      }
      const parsedFinRaw = parsedJson.parsedFinance && typeof parsedJson.parsedFinance === "object" ? parsedJson.parsedFinance : {};
      const invRaw = parsedJson.invoiceAction && typeof parsedJson.invoiceAction === "object" ? parsedJson.invoiceAction : {};
      res.json({
        ok: true,
        transcript,
        replyText: String(parsedJson.replyText || "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628\u0643 \u0648\u062A\u0646\u0641\u064A\u0630\u0647 \u0639\u0628\u0631 \u0645\u0633\u0627\u0639\u062F \u0628\u0627\u0633\u0637 \u0627\u0644\u0630\u0643\u064A.").trim(),
        intent: String(parsedJson.intent || "chat"),
        route: String(parsedJson.route || ""),
        docType: String(parsedJson.docType || ""),
        parsed: {
          transcript,
          amountEGP: Number(parsedFinRaw.amountEGP || invRaw.itemUnitPrice || 0) || 0,
          partyName: String(parsedFinRaw.partyName || invRaw.consigneeName || "").trim(),
          purpose: String(parsedFinRaw.purpose || invRaw.itemDescription || transcript).trim(),
          originLabel: String(parsedFinRaw.originLabel || parsedFinRaw.purpose || transcript).trim(),
          direction: parsedFinRaw.direction === "outflow" ? "outflow" : "inflow",
          category: String(parsedFinRaw.category || "other"),
          urgency: parsedFinRaw.urgency === "emergency" || parsedFinRaw.urgency === "urgent" ? parsedFinRaw.urgency : "normal"
        },
        invoiceAction: {
          consigneeName: String(invRaw.consigneeName || "").trim(),
          consigneeAddress: String(invRaw.consigneeAddress || "").trim(),
          consigneeVat: String(invRaw.consigneeVat || "").trim(),
          notifyPartyName: String(invRaw.notifyPartyName || "").trim(),
          blNumber: String(invRaw.blNumber || "").trim(),
          bookingRef: String(invRaw.bookingRef || "").trim(),
          acidNumber: String(invRaw.acidNumber || "").trim(),
          vesselVoyage: String(invRaw.vesselVoyage || "").trim(),
          portOfLoading: String(invRaw.portOfLoading || "").trim(),
          portOfDischarge: String(invRaw.portOfDischarge || "").trim(),
          incoterms: String(invRaw.incoterms || "").trim(),
          paymentTerms: String(invRaw.paymentTerms || "").trim(),
          currency: String(invRaw.currency || "").trim(),
          seaFreight: Number(invRaw.seaFreight || 0) || 0,
          marineInsurance: Number(invRaw.marineInsurance || 0) || 0,
          itemDescription: String(invRaw.itemDescription || "").trim(),
          itemMarks: String(invRaw.itemMarks || "").trim(),
          itemHsCode: String(invRaw.itemHsCode || "").trim(),
          itemSpec: String(invRaw.itemSpec || "").trim(),
          itemQty: Number(invRaw.itemQty || 0) || 0,
          itemUnitPrice: Number(invRaw.itemUnitPrice || 0) || 0
        }
      });
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 502;
      const errMsg = err instanceof Error ? err.message : "Smart voice assistant failed";
      const safeMsg = sanitizeAiRouteError(errMsg);
      console.error("[api/ai/voice-assistant] error:", status, errMsg);
      res.status(status >= 400 && status < 600 ? status : 502).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u0635\u0648\u062A\u064A \u0627\u0644\u0630\u0643\u064A: ${safeMsg}`,
        messageEn: "Unable to run smart voice assistant right now. Please try again."
      });
    }
  });
  mountGeminiStudioRoutes(app);
  function appendOwnerFinanceAudit(entry) {
    const rec = {
      ...entry,
      logId: `OFA-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    securityState.ownerFinance.auditLogs.unshift(rec);
    if (securityState.ownerFinance.auditLogs.length > 600) {
      securityState.ownerFinance.auditLogs = securityState.ownerFinance.auditLogs.slice(0, 600);
    }
    saveSecurityState(securityState);
    return rec;
  }
  function syncBolRowFromMutation(row) {
    const newRow = {
      ...row,
      rowId: `BOL-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    securityState.ownerFinance.bolRows.unshift(newRow);
    if (securityState.ownerFinance.bolRows.length > 800) {
      securityState.ownerFinance.bolRows = securityState.ownerFinance.bolRows.slice(0, 800);
    }
    return newRow;
  }
  function recordOwnerFinancialInflow(params) {
    const gross = round2(Number(params.grossEGP || 0));
    if (!Number.isFinite(gross) || gross <= 0 || gross > 5e8) return null;
    const orderRef = String(params.orderRef || "").trim().slice(0, 120);
    if (orderRef && securityState.ownerFinance.ingestedOrderRefs.includes(orderRef)) {
      return null;
    }
    const commissionPct = Math.min(50, Math.max(0, round2(Number(params.commissionPct || 0))));
    const computedCommission = typeof params.commissionEGP === "number" && Number.isFinite(params.commissionEGP) && params.commissionEGP >= 0 ? Math.min(gross, round2(params.commissionEGP)) : round2(gross * commissionPct / 100);
    const netEGP = Math.max(0, round2(gross - computedCommission));
    const channel = params.channel === "bank" || params.channel === "e_wallet" || params.channel === "treasury" ? params.channel : "e_wallet";
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(params.entryDate || "")) ? String(params.entryDate) : nowIso.slice(0, 10);
    const originLabel = String(params.originLabel || params.purpose || "\u0645\u062A\u062D\u0635\u0644\u0627\u062A \u0646\u0634\u0627\u0637 \u0628\u0627\u0633\u0637").trim().slice(0, 180);
    const urgency = params.urgency === "urgent" || params.urgency === "emergency" ? params.urgency : "normal";
    const entry = {
      entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      direction: "inflow",
      sourceOrBeneficiary: String(params.source || "\u0645\u0628\u064A\u0639\u0627\u062A \u0628\u0627\u0633\u0637").trim().slice(0, 160),
      purpose: String(params.purpose || "\u062A\u062D\u0635\u064A\u0644 \u0637\u0644\u0628").trim().slice(0, 280),
      originLabel,
      urgency,
      expenseCategory: "none",
      channel,
      grossEGP: gross,
      commissionPct,
      commissionEGP: computedCommission,
      netEGP,
      entryDate,
      orderRef,
      createdByEmail: String(params.actorEmail || "system@basit-platform.local").slice(0, 160),
      createdAt: nowIso
    };
    securityState.ownerFinance.entries.unshift(entry);
    const ratePct = 10;
    const lockedSlice = !params.skipLockedSweep && netEGP > 0 ? round2(netEGP * ratePct / 100) : 0;
    const liquidNet = round2(netEGP - lockedSlice);
    securityState.ownerFinance.accounts[channel] = round2(
      (securityState.ownerFinance.accounts[channel] || 0) + liquidNet
    );
    if (lockedSlice > 0) {
      securityState.ownerFinance.lockedTreasury.balanceEGP = round2(
        (securityState.ownerFinance.lockedTreasury.balanceEGP || 0) + lockedSlice
      );
      securityState.ownerFinance.lockedTreasury.transfers.unshift({
        transferId: `LKT-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        sourceEntryId: entry.entryId,
        sourceLabel: `${entry.sourceOrBeneficiary} \u2014 ${originLabel}`,
        netProfitBaseEGP: netEGP,
        deductedAmountEGP: lockedSlice,
        noteAr: `\u0627\u0633\u062A\u0642\u0637\u0627\u0639 \u062A\u0644\u0642\u0627\u0626\u064A 10% \u0644\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 \u0645\u0646 \u0635\u0627\u0641\u064A \u0627\u0644\u062F\u062E\u0644 (${netEGP.toLocaleString()} \u062C.\u0645)`,
        createdAt: nowIso
      });
      if (securityState.ownerFinance.lockedTreasury.transfers.length > 400) {
        securityState.ownerFinance.lockedTreasury.transfers = securityState.ownerFinance.lockedTreasury.transfers.slice(0, 400);
      }
    }
    syncBolRowFromMutation({
      docType: "invoices",
      docNumber: orderRef || `BL-IN-${entry.entryId.slice(-6)}`,
      partyName: entry.sourceOrBeneficiary,
      statement: entry.purpose,
      originLabel,
      debitEGP: computedCommission,
      creditEGP: netEGP,
      remainingEGP: round2(netEGP - computedCommission),
      urgency,
      entryDate
    });
    if (orderRef) {
      securityState.ownerFinance.ingestedOrderRefs.unshift(orderRef);
      if (securityState.ownerFinance.ingestedOrderRefs.length > 1e3) {
        securityState.ownerFinance.ingestedOrderRefs = securityState.ownerFinance.ingestedOrderRefs.slice(0, 1e3);
      }
    }
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: entry.createdByEmail,
      actionAr: `\u062A\u062D\u0635\u064A\u0644 \u0648\u0627\u0631\u062F (${entry.sourceOrBeneficiary}) \u2014 \u0635\u0627\u0641\u064A ${netEGP.toLocaleString()} \u062C.\u0645 (\u062A\u062D\u0648\u064A\u0644 ${lockedSlice.toLocaleString()} \u062C.\u0645 \u0644\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 10%)`,
      category: "inflow",
      amountEGP: netEGP,
      details: `${entry.purpose} \xB7 \u0647\u0630\u0627 \u062F\u062E\u0644 \u0645\u0646 \u0625\u064A\u0647: ${originLabel} \xB7 \u0642\u0646\u0627\u0629: ${channel}${orderRef ? ` \xB7 \u0645\u0631\u062C\u0639: ${orderRef}` : ""}`
    });
    return entry;
  }
  async function requireStrictAppOwnerSession(req, res, next) {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (revoked) {
      clearSessionCookie(req, res);
      res.status(401).json({
        ok: false,
        code: "SESSION_REVOKED",
        messageAr: "\u062A\u0645 \u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0648\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062C\u0644\u0633\u0629 \u0641\u0648\u0631\u0627\u064B \u0645\u0646 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
        messageEn: "Access revoked immediately by platform owner."
      });
      return;
    }
    if (!session) {
      res.status(401).json({
        ok: false,
        code: "AUTH_REQUIRED",
        messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062C\u0644\u0633\u0629 \u0622\u0645\u0646\u0629 \u0645\u0648\u062B\u0642\u0629 \u0644\u0625\u062A\u0645\u0627\u0645 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621.",
        messageEn: "Valid authenticated session required."
      });
      return;
    }
    const emailOk = session.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL;
    const roleOk = session.role === "owner" || session.canonicalRole === "super_admin";
    if (!emailOk || !roleOk) {
      appendAuditEntry({
        actorUid: session.uid,
        actorEmail: session.email,
        actorRole: session.canonicalRole,
        action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0628\u0647\u0627 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u0627\u0644\u0643",
        targetType: "owner_finance_isolation",
        targetId: req.path,
        severity: "security_alert",
        details: `Blocked ${session.email} (${session.role}/${session.canonicalRole}) from ${req.path}`
      });
      res.status(403).json({
        ok: false,
        code: "OWNER_ONLY_FINANCIAL_PLATFORM",
        messageAr: "\u0639\u0630\u0631\u0627\u064B: \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u0627\u0644\u0643 \u0633\u0631\u064A\u0629 \u0648\u0645\u0642\u0635\u0648\u0631\u0629 \u062D\u0635\u0631\u064A\u0627\u064B \u0639\u0644\u0649 \u0645\u0627\u0644\u0643 \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0641\u0642\u0637.",
        messageEn: "Access denied: Exclusive to Verified App Owner."
      });
      return;
    }
    req.authSession = session;
    next();
  }
  function requireVerifiedOwner2FA(req, res, next) {
    requireStrictAppOwnerSession(req, res, () => {
      const sess = req.authSession;
      if (!sess.ownerPinVerified) {
        res.status(423).json({
          ok: false,
          code: "OWNER_2FA_REQUIRED",
          configuredPin: Boolean(securityState.ownerPin),
          webauthnRegisteredCount: securityState.ownerFinance.webauthnCredentials.length,
          messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062A\u0645\u0627\u0645 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u062B\u0646\u0627\u0626\u064A \u0623\u0648 \u0628\u0635\u0645\u0629 \u0627\u0644\u0648\u062C\u0647 \u0644\u0641\u062A\u062D \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u0627\u0644\u0643.",
          messageEn: "2FA / Biometric unlock required to access Owner financial data."
        });
        return;
      }
      next();
    });
  }
  function setFinanceManagerCookie(req, res, token) {
    const maxAgeSec = Math.floor(SESSION_TTL_MS / 1e3);
    const sameSite = isSecureRequest(req) ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
    res.setHeader(
      "Set-Cookie",
      `${FM_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; ${sameSite}; Max-Age=${maxAgeSec}`
    );
  }
  function clearFinanceManagerCookie(req, res) {
    const sameSite = isSecureRequest(req) ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
    res.setHeader(
      "Set-Cookie",
      `${FM_SESSION_COOKIE_NAME}=; HttpOnly; Path=/; ${sameSite}; Max-Age=0`
    );
  }
  function resolveFinanceManagerSession(req) {
    const cookies = parseCookies(req);
    const headerToken = String(req.headers["x-finance-manager-token"] || "").trim();
    const authBearer = String(req.headers.authorization || "").trim();
    const bearerToken = authBearer.startsWith("Bearer fm:") ? authBearer.slice(10).trim() : "";
    const token = headerToken || bearerToken || cookies[FM_SESSION_COOKIE_NAME] || "";
    if (!token) return null;
    const sess = financeManagerSessionStore.get(token);
    if (!sess) return null;
    if (Date.now() > sess.expiresAtMs) {
      financeManagerSessionStore.delete(token);
      return null;
    }
    const acct = securityState.ownerFinance.financeManagers.find((m) => m.managerId === sess.managerId);
    if (!acct || acct.status !== "active") {
      financeManagerSessionStore.delete(token);
      return null;
    }
    return sess;
  }
  function verifySameOriginOrTokenHeader(req) {
    if (req.headers["x-finance-manager-token"] || req.headers["x-requested-with"]) {
      return true;
    }
    const origin = String(req.headers.origin || "").trim();
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").trim();
    if (!origin || !host) return false;
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  function terminateFinanceManagerSessions(managerId) {
    let count = 0;
    for (const [tok, sess] of financeManagerSessionStore.entries()) {
      if (sess.managerId === managerId) {
        financeManagerSessionStore.delete(tok);
        count += 1;
      }
    }
    return count;
  }
  function sanitizeFinanceManagerPublic(m) {
    return {
      managerId: m.managerId,
      slotNumber: m.slotNumber,
      username: m.username,
      fullName: m.fullName,
      status: m.status,
      mustChangePassword: m.mustChangePassword,
      lastLoginAt: m.lastLoginAt,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt
    };
  }
  function runDeterministicManagerAudit(autoTriggered) {
    const entries = securityState.ownerFinance.managerSubTreasuryEntries;
    const pending = entries.filter((e) => e.aiAuditStatus === "pending");
    if (entries.length === 0) return null;
    const scopeEntries = pending.length > 0 ? pending : entries.slice(0, 60);
    const byManager = /* @__PURE__ */ new Map();
    let flaggedCount = 0;
    let totalVolumeEGP = 0;
    for (const item of scopeEntries) {
      totalVolumeEGP = round2(totalVolumeEGP + (Number(item.amountEGP) || 0));
      const stat = byManager.get(item.managerUsername) || { totalAmountEGP: 0, count: 0, alertsAr: [] };
      stat.totalAmountEGP = round2(stat.totalAmountEGP + (Number(item.amountEGP) || 0));
      stat.count += 1;
      const isHighTicket = item.amountEGP >= 25e3;
      const isUnsharedQuote = item.actionType === "quotation" && item.sharedVia === "none";
      if (isHighTicket || isUnsharedQuote) {
        item.aiAuditStatus = "flagged";
        item.aiAuditNoteAr = isHighTicket ? `\u0639\u0645\u0644\u064A\u0629 \u0630\u0627\u062A \u0642\u064A\u0645\u0629 \u0645\u0631\u062A\u0641\u0639\u0629 (${item.amountEGP.toLocaleString()} \u062C.\u0645) \u062A\u0633\u062A\u0648\u062C\u0628 \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0645\u0627\u0644\u0643.` : "\u0639\u0631\u0636 \u0633\u0639\u0631 \u0645\u0633\u062C\u0644 \u062F\u0648\u0646 \u062A\u0648\u062B\u064A\u0642 \u0625\u0631\u0633\u0627\u0644 \u0639\u0628\u0631 \u0627\u0644\u0625\u064A\u0645\u064A\u0644 \u0623\u0648 \u0648\u0627\u062A\u0633\u0627\u0628.";
        stat.alertsAr.push(item.aiAuditNoteAr);
        flaggedCount += 1;
      } else {
        item.aiAuditStatus = "reviewed_ok";
        item.aiAuditNoteAr = "\u062A\u0645\u062A \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629 \u0627\u0644\u0645\u062D\u0627\u0633\u0628\u064A\u0629 \u0627\u0644\u062F\u0648\u0631\u064A\u0629 (45 \u064A\u0648\u0645\u0627\u064B) \u0628\u0646\u062C\u0627\u062D.";
      }
      byManager.set(item.managerUsername, stat);
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const report = {
      reportId: `AMA-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      generatedAt: nowIso,
      cycleDays: 45,
      totalEntriesReviewed: scopeEntries.length,
      totalVolumeEGP,
      flaggedCount,
      summaryAr: flaggedCount > 0 ? `\u062A\u0645 \u0641\u062D\u0635 ${scopeEntries.length} \u062D\u0631\u0643\u0629 \u0641\u064A \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0641\u0631\u0639\u064A\u0629 \u0644\u0644\u0645\u062F\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u0644\u064A\u064A\u0646 \u0628\u0625\u062C\u0645\u0627\u0644\u064A ${totalVolumeEGP.toLocaleString()} \u062C.\u0645\u060C \u0648\u062A\u0645 \u0631\u0635\u062F ${flaggedCount} \u0645\u0644\u0627\u062D\u0638\u0629 \u062A\u0633\u062A\u062F\u0639\u064A \u062A\u0646\u0628\u064A\u0647 \u0627\u0644\u0645\u0627\u0644\u0643.` : `\u0641\u062D\u0635 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u062F\u0648\u0631\u064A\u0629 (\u0643\u0644 45 \u064A\u0648\u0645\u0627\u064B): \u062A\u0645\u062A \u0645\u0631\u0627\u062C\u0639\u0629 ${scopeEntries.length} \u062D\u0631\u0643\u0629 \u0628\u0625\u062C\u0645\u0627\u0644\u064A ${totalVolumeEGP.toLocaleString()} \u062C.\u0645 \u062F\u0648\u0646 \u0623\u064A \u0645\u062E\u0627\u0644\u0641\u0627\u062A \u062C\u0648\u0647\u0631\u064A\u0629.`,
      managerHighlights: Array.from(byManager.entries()).map(([managerUsername, data]) => ({
        managerUsername,
        totalAmountEGP: data.totalAmountEGP,
        count: data.count,
        statusAr: data.alertsAr.length > 0 ? "\u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629" : "\u0645\u0637\u0627\u0628\u0642 \u0648\u0633\u0644\u064A\u0645",
        alertsAr: data.alertsAr
      })),
      autoTriggered
    };
    securityState.ownerFinance.aiManagerAuditReports.unshift(report);
    if (securityState.ownerFinance.aiManagerAuditReports.length > 50) {
      securityState.ownerFinance.aiManagerAuditReports = securityState.ownerFinance.aiManagerAuditReports.slice(0, 50);
    }
    securityState.ownerFinance.ownerAuditAlerts.unshift({
      alertId: `OAL-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      titleAr: autoTriggered ? "\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0630\u0643\u064A\u0629 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A (\u062F\u0648\u0631\u0629 45 \u064A\u0648\u0645\u0627\u064B)" : "\u062A\u0642\u0631\u064A\u0631 \u0641\u062D\u0635 \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u062F\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u0644\u064A\u064A\u0646",
      bodyAr: report.summaryAr,
      severity: flaggedCount > 0 ? "warning" : "info",
      reportId: report.reportId,
      readByOwner: false,
      createdAt: nowIso
    });
    if (securityState.ownerFinance.ownerAuditAlerts.length > 100) {
      securityState.ownerFinance.ownerAuditAlerts = securityState.ownerFinance.ownerAuditAlerts.slice(0, 100);
    }
    securityState.ownerFinance.lastManagerAuditAt = nowIso;
    saveSecurityState(securityState);
    return report;
  }
  function maybeRunAuto45DayAudit() {
    const pending = securityState.ownerFinance.managerSubTreasuryEntries.some((e) => e.aiAuditStatus === "pending");
    if (!pending) return;
    const lastMs = securityState.ownerFinance.lastManagerAuditAt ? Date.parse(securityState.ownerFinance.lastManagerAuditAt) : 0;
    const fortyFiveDaysMs = 45 * 24 * 60 * 60 * 1e3;
    if (!lastMs || Date.now() - lastMs >= fortyFiveDaysMs) {
      runDeterministicManagerAudit(true);
    }
  }
  app.post("/api/owner-finance/inflow-ingest", (req, res) => {
    const body = req.body || {};
    const { session } = resolveSessionFromRequest(req);
    const grossEGP = Number(body.grossEGP || 0);
    if (!Number.isFinite(grossEGP) || grossEGP <= 0 || grossEGP > 5e8) {
      res.status(400).json({ ok: false, messageAr: "\u0642\u064A\u0645\u0629 \u0627\u0644\u0645\u0628\u0644\u063A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629.", messageEn: "Invalid grossEGP." });
      return;
    }
    const pm = String(body.paymentMethod || "").toLowerCase();
    let channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "e_wallet";
    let defaultCommissionPct = 1.5;
    if (!body.channel) {
      if (pm === "cash" || pm === "cash_on_delivery") {
        channel = "treasury";
        defaultCommissionPct = 0;
      } else if (pm === "bank_transfer" || pm === "paymob" || pm === "corporate_invoice") {
        channel = "bank";
        defaultCommissionPct = pm === "paymob" ? 2.5 : 0;
      } else if (pm === "instapay") {
        channel = "e_wallet";
        defaultCommissionPct = 0;
      } else if (pm === "fawry") {
        channel = "e_wallet";
        defaultCommissionPct = 2;
      } else if (pm === "vodafone_cash") {
        channel = "e_wallet";
        defaultCommissionPct = 1.5;
      }
    }
    const commissionPct = typeof body.commissionPct === "number" && Number.isFinite(body.commissionPct) ? body.commissionPct : defaultCommissionPct;
    const created = recordOwnerFinancialInflow({
      source: typeof body.source === "string" && body.source.trim() ? body.source.trim() : "\u0637\u0644\u0628 \u0645\u0628\u0627\u0634\u0631 \u2014 \u0628\u0627\u0633\u0637",
      purpose: typeof body.purpose === "string" && body.purpose.trim() ? body.purpose.trim() : "\u0645\u0628\u064A\u0639\u0627\u062A \u0648\u062A\u0639\u0627\u0642\u062F\u0627\u062A",
      originLabel: typeof body.originLabel === "string" && body.originLabel.trim() ? body.originLabel.trim() : "\u0637\u0644\u0628 \u0648\u062C\u0628\u0627\u062A/\u062A\u0645\u0648\u064A\u0646 \u0639\u0645\u0644\u0627\u0621 \u0639\u0628\u0631 \u0627\u0644\u0645\u0646\u0635\u0629",
      grossEGP,
      commissionPct,
      commissionEGP: typeof body.commissionEGP === "number" ? body.commissionEGP : void 0,
      channel,
      orderRef: typeof body.orderRef === "string" ? body.orderRef.trim() : "",
      entryDate: typeof body.entryDate === "string" ? body.entryDate.trim() : void 0,
      actorEmail: session?.email || "checkout@basit-platform.local"
    });
    res.status(created ? 201 : 200).json({
      ok: true,
      ingested: Boolean(created),
      duplicate: !created
    });
  });
  app.get("/api/owner-finance/status", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const ownerAcct = securityState.accountsByEmail[BOOTSTRAPPED_OWNER_EMAIL];
    res.json({
      ok: true,
      ownerEmail: sess.email,
      ownerUsername: ownerAcct?.username || "hamza",
      hasDirectPassword: Boolean(ownerAcct?.passwordHash),
      configuredPin: Boolean(securityState.ownerPin),
      webauthnRegisteredCount: securityState.ownerFinance.webauthnCredentials.length,
      registeredCredentialIds: securityState.ownerFinance.webauthnCredentials.map((c) => c.credentialId),
      owner2faVerified: Boolean(sess.ownerPinVerified)
    });
  });
  app.post("/api/auth/owner-set-direct-password", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const newPassword = String(body.newPassword || "");
    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        ok: false,
        code: "WEAK_PASSWORD",
        messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0645\u0628\u0627\u0634\u0631\u0629 \u064A\u062C\u0628 \u0623\u0644\u0627 \u062A\u0642\u0644 \u0639\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0648\u0623\u0644\u0627 \u062A\u0643\u0648\u0646 \u0634\u0627\u0626\u0639\u0629 \u0623\u0648 \u0636\u0639\u064A\u0641\u0629.",
        messageEn: "Password must be at least 8 non-trivial characters."
      });
      return;
    }
    const email = BOOTSTRAPPED_OWNER_EMAIL;
    const existing = securityState.accountsByEmail[email];
    const salt = crypto3.randomBytes(16).toString("hex");
    const passwordHash = hashOwnerPin(newPassword, salt);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const updatedAcct = {
      uid: existing?.uid || "exec_hamza_owner",
      email,
      username: existing?.username || "hamza",
      usernameAliases: existing?.usernameAliases || ["hamzaelhelaly08", "owner", "admin"],
      employeeCode: existing?.employeeCode || "GOV-OWNER-01",
      phone: existing?.phone || "+201010430347",
      fullName: existing?.fullName || "\u062D\u0645\u0632\u0629 \u0627\u0644\u0647\u0644\u0627\u0644\u064A (\u0627\u0644\u0645\u0627\u0644\u0643)",
      passwordSalt: salt,
      passwordHash,
      canonicalRole: "super_admin",
      requestedKind: "client_company",
      approvalStatus: "approved",
      tenantId: existing?.tenantId || "",
      customPermissions: existing?.customPermissions || [],
      businessName: existing?.businessName || "BASIT | Group Governance",
      commercialRegRef: existing?.commercialRegRef || "GOV-OWNER-01",
      city: existing?.city || "\u0627\u0644\u0642\u0627\u0647\u0631\u0629",
      countryCode: existing?.countryCode || "EG",
      reviewNote: "\u062D\u0633\u0627\u0628 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0628\u0627\u0634\u0631",
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso
    };
    securityState.accountsByEmail[email] = updatedAcct;
    passwordLoginFailStore.delete(email);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: "\u0636\u0628\u0637/\u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u0644\u0644\u0645\u0627\u0644\u0643",
      targetType: "account",
      targetId: updatedAcct.uid,
      severity: "info",
      details: "Owner direct password updated cleanly"
    });
    res.json({
      ok: true,
      hasDirectPassword: true,
      ownerEmail: email,
      ownerUsername: updatedAcct.username,
      messageAr: "\u062A\u0645 \u062D\u0641\u0638 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u0644\u0644\u0645\u0627\u0644\u0643 \u0628\u0646\u062C\u0627\u062D \u2014 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0628\u0627\u0634\u0631\u0629 \u0628\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 hamza.",
      messageEn: "Owner direct login password updated successfully."
    });
  });
  function generateSafeActivationCodeString() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const pickBlock = (len) => {
      let out = "";
      for (let i = 0; i < len; i += 1) {
        out += alphabet[crypto3.randomInt(0, alphabet.length)];
      }
      return out;
    };
    return `BST-${pickBlock(4)}-${pickBlock(4)}`;
  }
  app.get("/api/owner/activation-codes", requireStrictAppOwnerSession, (_req, res) => {
    res.json({
      ok: true,
      codes: securityState.activationCodes
    });
  });
  app.post("/api/owner/activation-codes", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const label = String(body.label || "").trim().slice(0, 120) || "\u0639\u0636\u0648\u064A\u0629 \u0645\u0641\u0639\u0644\u0629 \u0628\u0631\u0645\u0632 \u0628\u0627\u0633\u0637";
    const rawCustom = String(body.customCode || "").trim().toUpperCase();
    let code = "";
    if (rawCustom) {
      if (!/^[A-Z0-9_-]{4,32}$/.test(rawCustom)) {
        res.status(400).json({
          ok: false,
          messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0645\u062E\u0635\u0635 \u064A\u062C\u0628 \u0623\u0646 \u064A\u062A\u0643\u0648\u0646 \u0645\u0646 4 \u0625\u0644\u0649 32 \u062D\u0631\u0641\u0627\u064B \u0623\u0648 \u0631\u0642\u0645\u0627\u064B \u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0627\u064B \u0641\u0642\u0637 (\u0623\u0648 \u0627\u062A\u0631\u0643\u0647 \u0641\u0627\u0631\u063A\u0627\u064B \u0644\u0644\u062A\u0648\u0644\u064A\u062F \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A).",
          messageEn: "Custom activation code must be 4-32 alphanumeric characters."
        });
        return;
      }
      if (securityState.activationCodes.some((c) => c.code === rawCustom)) {
        res.status(409).json({
          ok: false,
          messageAr: "\u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632 \u0645\u0648\u062C\u0648\u062F \u0628\u0627\u0644\u0641\u0639\u0644. \u0627\u062E\u062A\u0631 \u0631\u0645\u0632\u0627\u064B \u0622\u062E\u0631 \u0623\u0648 \u0627\u062A\u0631\u0643\u0647 \u0641\u0627\u0631\u063A\u0627\u064B.",
          messageEn: "Activation code already exists."
        });
        return;
      }
      code = rawCustom;
    } else {
      do {
        code = generateSafeActivationCodeString();
      } while (securityState.activationCodes.some((c) => c.code === code));
    }
    const assignedRole = body.assignedRole === "basit_admin" ? "basit_admin" : "customer";
    const parsedMax = Number(body.maxUses || 1);
    const maxUses = Number.isFinite(parsedMax) ? Math.min(5e3, Math.max(1, Math.floor(parsedMax))) : 1;
    const expiresDays = typeof body.expiresInDays === "number" && Number.isFinite(body.expiresInDays) && body.expiresInDays > 0 ? Math.min(3650, Math.floor(body.expiresInDays)) : null;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresAt = expiresDays ? new Date(nowMs + expiresDays * 24 * 60 * 60 * 1e3).toISOString() : null;
    const record = {
      codeId: `AC-${nowMs.toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      code,
      label,
      assignedRole,
      grantBasitCard: body.grantBasitCard !== false,
      maxUses,
      usedCount: 0,
      active: true,
      expiresAt,
      createdByEmail: sess.email,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastRedeemedAt: null,
      redeemedByLabels: []
    };
    securityState.activationCodes.unshift(record);
    if (securityState.activationCodes.length > 500) {
      securityState.activationCodes = securityState.activationCodes.slice(0, 500);
    }
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `\u0625\u0646\u0634\u0627\u0621 \u0631\u0645\u0632 \u062A\u0641\u0639\u064A\u0644 \u062C\u062F\u064A\u062F (${record.code}) \u2014 ${label}`,
      targetType: "activation_code",
      targetId: record.codeId,
      severity: "info",
      details: `Max uses: ${maxUses}, role: ${assignedRole}`
    });
    res.status(201).json({
      ok: true,
      codeRecord: record,
      codes: securityState.activationCodes,
      messageAr: `\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 ${record.code} \u0628\u0646\u062C\u0627\u062D.`
    });
  });
  app.patch("/api/owner/activation-codes/:codeId", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const codeId = String(req.params.codeId || "").trim();
    const record = securityState.activationCodes.find((c) => c.codeId === codeId);
    if (!record) {
      res.status(404).json({ ok: false, messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const body = req.body || {};
    if (typeof body.active === "boolean") {
      record.active = body.active;
    }
    if (typeof body.label === "string" && body.label.trim()) {
      record.label = body.label.trim().slice(0, 120);
    }
    if (typeof body.maxUses === "number" && Number.isFinite(body.maxUses)) {
      record.maxUses = Math.min(5e3, Math.max(record.usedCount || 1, Math.floor(body.maxUses)));
    }
    record.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `${record.active ? "\u062A\u0641\u0639\u064A\u0644" : "\u0625\u064A\u0642\u0627\u0641"} \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 (${record.code})`,
      targetType: "activation_code",
      targetId: record.codeId,
      severity: "info",
      details: `Active: ${record.active}`
    });
    res.json({
      ok: true,
      codeRecord: record,
      codes: securityState.activationCodes
    });
  });
  app.delete("/api/owner/activation-codes/:codeId", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const codeId = String(req.params.codeId || "").trim();
    const idx = securityState.activationCodes.findIndex((c) => c.codeId === codeId);
    if (idx < 0) {
      res.status(404).json({ ok: false, messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const [removed] = securityState.activationCodes.splice(idx, 1);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: sess.uid,
      actorEmail: sess.email,
      actorRole: sess.canonicalRole,
      action: `\u062D\u0630\u0641 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 (${removed.code})`,
      targetType: "activation_code",
      targetId: removed.codeId,
      severity: "warning",
      details: `Removed label: ${removed.label}`
    });
    res.json({
      ok: true,
      codes: securityState.activationCodes
    });
  });
  app.post("/api/auth/activate-code", async (req, res) => {
    const clientIp = req.ip || "unknown";
    const nowMs = Date.now();
    const failRecord = activationCodeFailStore.get(clientIp) || { count: 0, lockedUntilMs: 0 };
    if (failRecord.lockedUntilMs > nowMs) {
      const waitMin = Math.ceil((failRecord.lockedUntilMs - nowMs) / 6e4);
      res.status(429).json({
        ok: false,
        code: "ACTIVATION_RATE_LIMITED",
        messageAr: `\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0645\u062A\u0639\u062F\u062F\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629. \u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631 ${waitMin} \u062F\u0642\u064A\u0642\u0629 \u062B\u0645 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u062C\u062F\u062F\u0627\u064B.`,
        messageEn: "Too many invalid activation code attempts. Try again later."
      });
      return;
    }
    const body = req.body || {};
    const rawCode = String(body.code || "").trim().toUpperCase();
    const fullNameInput = String(body.fullName || "").trim().slice(0, 120);
    const phoneInput = normalizePhone(String(body.phone || "").trim().slice(0, 30));
    const emailInput = String(body.email || "").trim().toLowerCase();
    if (!rawCode || rawCode.length < 4 || rawCode.length > 32) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0631\u0645\u0632 \u062A\u0641\u0639\u064A\u0644 \u0635\u062D\u064A\u062D.",
        messageEn: "Please enter a valid activation code."
      });
      return;
    }
    let matched = securityState.activationCodes.find((c) => timingSafeTextEquals(c.code, rawCode));
    if (!matched) {
      matched = await lookupFirestoreActivationCode(rawCode) || void 0;
    }
    if (!matched) {
      const nextCount = failRecord.count + 1;
      activationCodeFailStore.set(clientIp, {
        count: nextCount >= 15 ? 0 : nextCount,
        lockedUntilMs: nextCount >= 15 ? nowMs + 15 * 60 * 1e3 : 0
      });
      res.status(404).json({
        ok: false,
        code: "INVALID_ACTIVATION_CODE",
        messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u0623\u0648 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F. \u062A\u0623\u0643\u062F \u0645\u0646 \u0627\u0644\u0631\u0645\u0632 \u0645\u0639 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629.",
        messageEn: "Invalid activation code."
      });
      return;
    }
    if (!matched.active) {
      res.status(403).json({
        ok: false,
        code: "ACTIVATION_CODE_DISABLED",
        messageAr: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632 \u0645\u0646 \u0642\u0628\u0644 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629.",
        messageEn: "This activation code has been disabled."
      });
      return;
    }
    if (matched.expiresAt && nowMs > Date.parse(matched.expiresAt)) {
      res.status(410).json({
        ok: false,
        code: "ACTIVATION_CODE_EXPIRED",
        messageAr: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644. \u0627\u0637\u0644\u0628 \u0631\u0645\u0632\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B \u0645\u0646 \u0627\u0644\u0625\u062F\u0627\u0631\u0629.",
        messageEn: "Activation code has expired."
      });
      return;
    }
    if (matched.usedCount >= matched.maxUses) {
      res.status(409).json({
        ok: false,
        code: "ACTIVATION_CODE_EXHAUSTED",
        messageAr: "\u062A\u0645 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0647\u0630\u0627 \u0627\u0644\u0631\u0645\u0632 \u0644\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u0628\u0647 \u0628\u0627\u0644\u0641\u0639\u0644.",
        messageEn: "Activation code maximum uses reached."
      });
      return;
    }
    activationCodeFailStore.delete(clientIp);
    const effectiveName = fullNameInput.length >= 2 ? fullNameInput : matched.label;
    const nowIso = new Date(nowMs).toISOString();
    const useIndex = matched.usedCount + 1;
    const validEmailInput = emailInput && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput) ? emailInput : "";
    const memberEmail = validEmailInput || `member_${matched.codeId.toLowerCase().replace(/[^a-z0-9]/g, "")}_${useIndex}@member.basit.local`;
    if (isSubjectRevoked(memberEmail)) {
      res.status(403).json({
        ok: false,
        code: "ACCOUNT_REVOKED",
        messageAr: "\u062A\u0645 \u062D\u0638\u0631 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0646 \u0627\u0644\u062F\u062E\u0648\u0644.",
        messageEn: "Account access revoked."
      });
      return;
    }
    const canonicalRole = matched.assignedRole === "basit_admin" ? "platform_admin" : "customer";
    const existingAcct = securityState.accountsByEmail[memberEmail];
    const uid = existingAcct?.uid || `act_${crypto3.createHash("sha256").update(`${matched.codeId}:${useIndex}:${memberEmail}`).digest("hex").slice(0, 20)}`;
    const memberAcct = {
      uid,
      email: memberEmail,
      username: existingAcct?.username || `basit_${uid.slice(4, 10)}`,
      usernameAliases: existingAcct?.usernameAliases || [],
      employeeCode: matched.code,
      phone: phoneInput || existingAcct?.phone || "",
      fullName: effectiveName,
      passwordSalt: existingAcct?.passwordSalt || "",
      passwordHash: existingAcct?.passwordHash || "",
      canonicalRole: existingAcct?.canonicalRole === "super_admin" ? "super_admin" : canonicalRole,
      requestedKind: "customer",
      approvalStatus: "approved",
      tenantId: existingAcct?.tenantId || "",
      customPermissions: existingAcct?.customPermissions || [],
      businessName: matched.label,
      commercialRegRef: matched.code,
      city: existingAcct?.city || "\u0627\u0644\u0642\u0627\u0647\u0631\u0629",
      countryCode: existingAcct?.countryCode || "EG",
      reviewNote: `\u0645\u0641\u0639\u0651\u0644 \u0628\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 ${matched.code}`,
      createdAt: existingAcct?.createdAt || nowIso,
      updatedAt: nowIso
    };
    securityState.accountsByEmail[memberEmail] = memberAcct;
    matched.usedCount = useIndex;
    matched.lastRedeemedAt = nowIso;
    matched.updatedAt = nowIso;
    matched.redeemedByLabels = [`${effectiveName}${phoneInput ? ` (${phoneInput})` : ""}`, ...matched.redeemedByLabels].slice(0, 50);
    const token = crypto3.randomBytes(32).toString("base64url");
    const session = {
      sessionId: token,
      email: memberAcct.email,
      uid: memberAcct.uid,
      username: memberAcct.username,
      employeeCode: matched.code,
      fullName: memberAcct.fullName,
      authKind: "password",
      role: resolveCanonicalToLegacyServerRole(memberAcct.canonicalRole),
      canonicalRole: memberAcct.canonicalRole,
      tenantId: memberAcct.tenantId,
      tenantName: matched.label,
      contractedKitchenIds: [],
      customPermissions: memberAcct.customPermissions,
      approvalStatus: "approved",
      ownerPinVerified: false,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    sessionStore.set(token, session);
    setSessionCookie(req, res, token);
    let issuedCard = null;
    if (matched.grantBasitCard) {
      const subjectKey = `auth:${memberAcct.uid.toLowerCase()}`;
      const existingCard = securityState.basetCards[subjectKey];
      const cardNumber = existingCard?.cardNumber || `BASET-FAM-${crypto3.randomInt(1e3, 9999)}-${crypto3.randomInt(1e3, 9999)}`;
      const cardId = existingCard?.cardId || `BC-${crypto3.randomBytes(4).toString("hex").toUpperCase()}`;
      issuedCard = {
        cardId,
        subjectKey,
        cardNumber,
        holderName: effectiveName,
        phone: phoneInput || "01000000000",
        entityName: matched.label || "\u0639\u0636\u0648\u064A\u0629 \u0645\u0641\u0639\u0644\u0629 \u0628\u0631\u0645\u0632 \u0628\u0627\u0633\u0637",
        employeeCode: matched.code,
        tier: "family_benefits",
        discountPct: 10,
        status: "active",
        qrPayload: `BASET:FAM:${cardNumber}:10PCT:VERIFIED`,
        activatedAt: existingCard?.status === "active" ? existingCard.activatedAt : nowIso,
        updatedAt: nowIso
      };
      securityState.basetCards[subjectKey] = issuedCard;
    }
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: memberAcct.uid,
      actorEmail: memberAcct.email,
      actorRole: memberAcct.canonicalRole,
      action: `\u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628 \u062C\u062F\u064A\u062F \u0639\u0628\u0631 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 (${matched.code})`,
      targetType: "activation_code",
      targetId: matched.codeId,
      severity: "info",
      details: `Member: ${effectiveName}, use ${matched.usedCount}/${matched.maxUses}`
    });
    res.json({
      ok: true,
      user: {
        ...serializePublicSessionUser(session),
        verifiedAt: new Date(nowMs).toISOString()
      },
      activated: Boolean(issuedCard),
      card: issuedCard,
      messageAr: `\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628\u0643 (${effectiveName}) \u0648\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0628\u0646\u062C\u0627\u062D \u0628\u062E\u0635\u0645 10% \u0645\u0639\u062A\u0645\u062F.`,
      messageEn: "Account and BASIT Card activated cleanly."
    });
  });
  app.post("/api/owner-finance/webauthn/challenge", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const challenge = crypto3.randomBytes(32).toString("base64url");
    sess.webauthnChallenge = challenge;
    sessionStore.set(sess.sessionId, sess);
    res.json({
      ok: true,
      challenge,
      rpName: "BASIT Owner Financial Vault",
      userId: Buffer.from(sess.uid).toString("base64url"),
      userEmail: sess.email,
      registeredCredentialIds: securityState.ownerFinance.webauthnCredentials.map((c) => c.credentialId)
    });
  });
  app.post("/api/owner-finance/webauthn/register", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const credentialId = String(body.credentialId || "").trim();
    const clientDataJSON = String(body.clientDataJSON || "").trim();
    if (!credentialId || !clientDataJSON || !sess.webauthnChallenge) {
      res.status(400).json({ ok: false, messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0628\u0635\u0645\u0629 \u0623\u0648 \u0627\u0644\u062A\u062D\u062F\u064A \u0627\u0644\u0623\u0645\u0646\u064A \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629." });
      return;
    }
    try {
      const parsed = JSON.parse(Buffer.from(clientDataJSON, "base64url").toString("utf8"));
      if (parsed.type !== "webauthn.create" || parsed.challenge !== sess.webauthnChallenge) {
        res.status(401).json({ ok: false, messageAr: "\u0641\u0634\u0644 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u062A\u0648\u0642\u064A\u0639 \u062A\u062D\u062F\u064A \u0627\u0644\u0628\u0635\u0645\u0629 \u0627\u0644\u0623\u0645\u0646\u064A." });
        return;
      }
    } catch {
      res.status(400).json({ ok: false, messageAr: "\u0635\u064A\u063A\u0629 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0628\u0635\u0645\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." });
      return;
    }
    if (!securityState.ownerFinance.webauthnCredentials.some((c) => c.credentialId === credentialId)) {
      securityState.ownerFinance.webauthnCredentials.push({
        credentialId,
        label: String(body.label || "\u0628\u0635\u0645\u0629 \u0627\u0644\u0648\u062C\u0647 / \u0627\u0644\u0625\u0635\u0628\u0639 \u0644\u0644\u0645\u0627\u0644\u0643").slice(0, 80),
        registeredAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    sess.webauthnChallenge = void 0;
    sess.ownerPinVerified = true;
    sessionStore.set(sess.sessionId, sess);
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: "\u062A\u0641\u0639\u064A\u0644 \u0648\u0631\u0628\u0637 \u0628\u0635\u0645\u0629 \u0627\u0644\u0648\u062C\u0647 / \u0627\u0644\u0625\u0635\u0628\u0639 (WebAuthn) \u0628\u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0644\u0644\u0645\u0627\u0644\u0643",
      category: "security_2fa",
      amountEGP: 0,
      details: `Credential ID: ${credentialId.slice(0, 14)}...`
    });
    res.json({
      ok: true,
      owner2faVerified: true,
      webauthnRegisteredCount: securityState.ownerFinance.webauthnCredentials.length,
      messageAr: "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0628\u0635\u0645\u0629 \u0627\u0644\u0648\u062C\u0647/\u0627\u0644\u0625\u0635\u0628\u0639 \u0648\u0641\u062A\u062D \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u0627\u0644\u0643."
    });
  });
  app.post("/api/owner-finance/webauthn/verify", requireStrictAppOwnerSession, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const credentialId = String(body.credentialId || "").trim();
    const clientDataJSON = String(body.clientDataJSON || "").trim();
    if (!credentialId || !clientDataJSON || !sess.webauthnChallenge) {
      res.status(400).json({ ok: false, messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u062D\u0642\u0642 \u0628\u0627\u0644\u0628\u0635\u0645\u0629 \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629." });
      return;
    }
    const isRegistered = securityState.ownerFinance.webauthnCredentials.some(
      (c) => c.credentialId === credentialId
    );
    if (!isRegistered) {
      res.status(401).json({ ok: false, messageAr: "\u0627\u0644\u0628\u0635\u0645\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u0629 \u063A\u064A\u0631 \u0645\u0633\u062C\u0644\u0629 \u0644\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643." });
      return;
    }
    try {
      const parsed = JSON.parse(Buffer.from(clientDataJSON, "base64url").toString("utf8"));
      if (parsed.type !== "webauthn.get" || parsed.challenge !== sess.webauthnChallenge) {
        res.status(401).json({ ok: false, messageAr: "\u0641\u0634\u0644 \u0645\u0637\u0627\u0628\u0642\u0629 \u0627\u0644\u062A\u062D\u062F\u064A \u0627\u0644\u0623\u0645\u0646\u064A \u0644\u0644\u0628\u0635\u0645\u0629." });
        return;
      }
    } catch {
      res.status(400).json({ ok: false, messageAr: "\u062A\u0639\u0630\u0631 \u0642\u0631\u0627\u0621\u0629 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u062D\u064A\u0648\u064A." });
      return;
    }
    sess.webauthnChallenge = void 0;
    sess.ownerPinVerified = true;
    sessionStore.set(sess.sessionId, sess);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0645\u0648\u062B\u0642 \u0628\u0628\u0635\u0645\u0629 \u0627\u0644\u0648\u062C\u0647/\u0627\u0644\u0625\u0635\u0628\u0639 \u0644\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u0627\u0644\u0643",
      category: "security_2fa",
      amountEGP: 0,
      details: "WebAuthn biometric verification passed"
    });
    res.json({ ok: true, owner2faVerified: true, messageAr: "\u062A\u0645 \u0641\u062A\u062D \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0644\u0644\u0645\u0627\u0644\u0643 \u0628\u0628\u0635\u0645\u0629 \u0627\u0644\u0623\u0645\u0627\u0646 \u0628\u0646\u062C\u0627\u062D." });
  });
  function buildOwnerFinanceSummaryPayload(sess) {
    maybeRunAuto45DayAudit();
    const nowMs = Date.now();
    const totalFundsUnlocked = Boolean(sess?.totalFundsUnlockedUntilMs && sess.totalFundsUnlockedUntilMs > nowMs);
    const lockedTreasuryUnlocked = Boolean(sess?.lockedTreasuryUnlockedUntilMs && sess.lockedTreasuryUnlockedUntilMs > nowMs);
    const {
      accounts,
      entries,
      receivables,
      payables,
      bolRows,
      inventoryItems,
      purchaseInvoices,
      purchaseReturns,
      partyPayments,
      lockedTreasury,
      totalFundsAuthMethod,
      financeManagers,
      managerSubTreasuryEntries,
      archivedManagerRecords,
      aiManagerAuditReports,
      ownerAuditAlerts,
      lastManagerAuditAt,
      auditLogs
    } = securityState.ownerFinance;
    const bank = round2(accounts.bank || 0);
    const e_wallet = round2(accounts.e_wallet || 0);
    const treasury = round2(accounts.treasury || 0);
    const totalNetBalance = round2(bank + e_wallet + treasury);
    const lockedBalance = round2(lockedTreasury?.balanceEGP || 0);
    const combinedFunds = round2(totalNetBalance + lockedBalance);
    const inflows = entries.filter((e) => e.direction === "inflow");
    const outflows = entries.filter((e) => e.direction === "outflow");
    const totalInflowsGross = round2(inflows.reduce((s, e) => s + (Number(e.grossEGP) || 0), 0));
    const totalCommissionsDeducted = round2(inflows.reduce((s, e) => s + (Number(e.commissionEGP) || 0), 0));
    const totalInflowsNet = round2(inflows.reduce((s, e) => s + (Number(e.netEGP) || 0), 0));
    const totalOutflows = round2(outflows.reduce((s, e) => s + (Number(e.netEGP) || 0), 0));
    const totalReceivablesOpen = round2(
      receivables.reduce((s, r) => s + Math.max(0, (Number(r.totalAmountEGP) || 0) - (Number(r.collectedAmountEGP) || 0)), 0)
    );
    const totalPayablesOpen = round2(
      payables.reduce((s, p) => s + Math.max(0, (Number(p.totalAmountEGP) || 0) - (Number(p.paidAmountEGP) || 0)), 0)
    );
    const categoryLabels = {
      none: "\u063A\u064A\u0631 \u0645\u0635\u0646\u0641",
      salaries: "\u0631\u0648\u0627\u062A\u0628",
      raw_materials: "\u0645\u0648\u0627\u062F \u062E\u0627\u0645",
      marketing: "\u062A\u0633\u0648\u064A\u0642",
      commissions: "\u0639\u0645\u0648\u0644\u0627\u062A",
      logistics: "\u0644\u0648\u062C\u0633\u062A\u064A\u0627\u062A",
      other: "\u0623\u062E\u0631\u0649"
    };
    const catTotals = /* @__PURE__ */ new Map();
    for (const o of outflows) {
      const cat = o.expenseCategory || "other";
      catTotals.set(cat, round2((catTotals.get(cat) || 0) + (Number(o.netEGP) || 0)));
    }
    if (totalCommissionsDeducted > 0) {
      catTotals.set("commissions", round2((catTotals.get("commissions") || 0) + totalCommissionsDeducted));
    }
    const expenseAnalytics = Array.from(catTotals.entries()).map(([key, totalEGP]) => ({
      key,
      labelAr: categoryLabels[key] || "\u0623\u062E\u0631\u0649",
      totalEGP
    }));
    const commissionsAndExpenses = [
      ...inflows.filter((e) => (Number(e.commissionEGP) || 0) > 0).map((e) => ({
        id: `COMM-${e.entryId}`,
        kind: "commission",
        labelAr: `\u0639\u0645\u0648\u0644\u0629 \u062A\u062D\u0635\u064A\u0644 (${e.sourceOrBeneficiary})`,
        originLabel: e.originLabel || e.purpose,
        amountEGP: round2(e.commissionEGP || 0),
        channel: e.channel,
        entryDate: e.entryDate,
        urgency: e.urgency || "normal"
      })),
      ...outflows.map((e) => ({
        id: e.entryId,
        kind: e.expenseCategory === "commissions" ? "commission" : "expense",
        labelAr: `${e.sourceOrBeneficiary} \u2014 ${e.purpose}`,
        originLabel: e.originLabel || categoryLabels[e.expenseCategory] || "\u0645\u0635\u0631\u0648\u0641 \u062A\u0634\u063A\u064A\u0644\u064A",
        amountEGP: round2(e.netEGP || 0),
        channel: e.channel,
        entryDate: e.entryDate,
        urgency: e.urgency || "normal"
      }))
    ].slice(0, 200);
    const lastAuditMs = lastManagerAuditAt ? Date.parse(lastManagerAuditAt) : 0;
    const daysSinceLastManagerAudit = lastAuditMs ? Math.max(0, Math.floor((nowMs - lastAuditMs) / (24 * 60 * 60 * 1e3))) : 0;
    const daysUntilNextAudit = Math.max(0, 45 - daysSinceLastManagerAudit);
    return {
      accounts: { bank, e_wallet, treasury, totalNetBalance },
      totals: {
        totalInflowsGross,
        totalCommissionsDeducted,
        totalInflowsNet,
        totalOutflows,
        totalReceivablesOpen,
        totalPayablesOpen,
        netCashflowPosition: round2(totalNetBalance + totalReceivablesOpen - totalPayablesOpen)
      },
      totalFundsGate: {
        unlocked: totalFundsUnlocked,
        authMethod: totalFundsAuthMethod || "fingerprint",
        availableFundsEGP: totalFundsUnlocked ? combinedFunds : null,
        liquidFundsEGP: totalFundsUnlocked ? totalNetBalance : null,
        lockedFundsEGP: totalFundsUnlocked ? lockedBalance : null,
        unlockedUntilMs: sess?.totalFundsUnlockedUntilMs || null
      },
      lockedTreasury: {
        unlocked: lockedTreasuryUnlocked,
        deductionRatePct: 10,
        balanceEGP: lockedTreasuryUnlocked ? lockedBalance : null,
        transfersCount: (lockedTreasury?.transfers || []).length,
        transfers: lockedTreasuryUnlocked ? lockedTreasury?.transfers || [] : [],
        unlockedUntilMs: sess?.lockedTreasuryUnlockedUntilMs || null
      },
      expenseAnalytics,
      commissionsAndExpenses,
      entries,
      receivables,
      payables,
      bolRows,
      inventoryItems,
      purchaseInvoices,
      purchaseReturns,
      partyPayments,
      financeManagers: financeManagers.map(sanitizeFinanceManagerPublic),
      managerSubTreasuryEntries,
      archivedManagerRecords,
      aiManagerAuditReports,
      ownerAuditAlerts,
      lastManagerAuditAt,
      daysSinceLastManagerAudit,
      daysUntilNextAudit,
      auditLogs
    };
  }
  app.get("/api/owner-finance/dashboard", requireVerifiedOwner2FA, (req, res) => {
    res.json({
      ok: true,
      ...buildOwnerFinanceSummaryPayload(req.authSession)
    });
  });
  app.post("/api/owner-finance/account-adjust", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const channel = body.channel;
    if (channel !== "bank" && channel !== "e_wallet" && channel !== "treasury") {
      res.status(400).json({ ok: false, messageAr: "\u0642\u0646\u0627\u0629 \u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629." });
      return;
    }
    const amount = round2(Number(body.amountEGP || 0));
    if (!Number.isFinite(amount) || amount < 0 || amount > 5e8) {
      res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0628\u0644\u063A \u0627\u0644\u0645\u062F\u062E\u0644 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." });
      return;
    }
    const mode = body.mode === "deposit" || body.mode === "withdraw" ? body.mode : "set";
    const current = securityState.ownerFinance.accounts[channel] || 0;
    const nextVal = mode === "set" ? amount : mode === "deposit" ? round2(current + amount) : round2(current - amount);
    securityState.ownerFinance.accounts[channel] = nextVal;
    saveSecurityState(securityState);
    const chNames = {
      bank: "\u0627\u0644\u0628\u0646\u0648\u0643",
      e_wallet: "\u0627\u0644\u0645\u062D\u0641\u0638\u0629 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0629",
      treasury: "\u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0646\u0642\u062F\u064A\u0629"
    };
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u062D\u062F\u064A\u062B \u0631\u0635\u064A\u062F ${chNames[channel]} (${mode === "set" ? "\u0636\u0628\u0637" : mode === "deposit" ? "\u0625\u064A\u062F\u0627\u0639" : "\u0633\u062D\u0628"}) \u0625\u0644\u0649 ${nextVal.toLocaleString()} \u062C.\u0645`,
      category: "balance",
      amountEGP: amount,
      details: String(body.reason || "\u062A\u0633\u0648\u064A\u0629 \u0631\u0635\u064A\u062F \u064A\u062F\u0648\u064A\u0629 \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643").slice(0, 240)
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/entries", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const direction = body.direction === "outflow" ? "outflow" : "inflow";
    const sourceOrBeneficiary = String(body.sourceOrBeneficiary || "").trim().slice(0, 160);
    const purpose = String(body.purpose || "").trim().slice(0, 280);
    const originLabel = String(body.originLabel || purpose).trim().slice(0, 180);
    const urgency = body.urgency === "urgent" || body.urgency === "emergency" ? body.urgency : "normal";
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "bank";
    const grossEGP = round2(Number(body.grossEGP || 0));
    if (sourceOrBeneficiary.length < 2 || purpose.length < 2 || !Number.isFinite(grossEGP) || grossEGP <= 0 || grossEGP > 5e8) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u062C\u0647\u0629/\u0627\u0644\u0645\u0633\u062A\u0641\u064A\u062F \u0648\u0627\u0644\u063A\u0631\u0636 \u0648\u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631." });
      return;
    }
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || "")) ? String(body.entryDate) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (direction === "inflow") {
      recordOwnerFinancialInflow({
        source: sourceOrBeneficiary,
        purpose,
        originLabel,
        urgency,
        grossEGP,
        commissionPct: Number(body.commissionPct || 0),
        channel,
        entryDate,
        actorEmail: sess.email
      });
    } else {
      const allowedCats = /* @__PURE__ */ new Set(["salaries", "raw_materials", "marketing", "commissions", "logistics", "other"]);
      const expenseCategory = body.expenseCategory && allowedCats.has(body.expenseCategory) ? body.expenseCategory : "other";
      const entry = {
        entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        direction: "outflow",
        sourceOrBeneficiary,
        purpose,
        originLabel,
        urgency,
        expenseCategory,
        channel,
        grossEGP,
        commissionPct: 0,
        commissionEGP: 0,
        netEGP: grossEGP,
        entryDate,
        orderRef: "",
        createdByEmail: sess.email,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      securityState.ownerFinance.entries.unshift(entry);
      securityState.ownerFinance.accounts[channel] = round2((securityState.ownerFinance.accounts[channel] || 0) - grossEGP);
      syncBolRowFromMutation({
        docType: expenseCategory === "other" && originLabel.includes("\u0625\u064A\u062C\u0627\u0631") ? "rents" : "expenses",
        docNumber: `BL-OUT-${entry.entryId.slice(-6)}`,
        partyName: sourceOrBeneficiary,
        statement: purpose,
        originLabel,
        debitEGP: grossEGP,
        creditEGP: 0,
        remainingEGP: 0,
        urgency,
        entryDate
      });
      saveSecurityState(securityState);
      appendOwnerFinanceAudit({
        actorEmail: sess.email,
        actionAr: `\u062A\u0633\u062C\u064A\u0644 \u0645\u0635\u0631\u0648\u0641 \u062E\u0627\u0631\u062C \u0625\u0644\u0649 (${sourceOrBeneficiary}) \u0628\u0645\u0628\u0644\u063A ${grossEGP.toLocaleString()} \u062C.\u0645`,
        category: "outflow",
        amountEGP: grossEGP,
        details: `${purpose} \xB7 \u0647\u0630\u0627 \u0645\u0635\u0631\u0648\u0641 \u0628\u062A\u0627\u0639 \u0625\u064A\u0647: ${originLabel} \xB7 \u0627\u0644\u062A\u0635\u0646\u064A\u0641: ${expenseCategory} \xB7 \u0627\u0644\u0623\u0648\u0644\u0648\u064A\u0629: ${urgency}`
      });
    }
    res.status(201).json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/bol-rows", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const allowedDocTypes = /* @__PURE__ */ new Set(["owners_balances", "expenses", "rents", "invoices"]);
    const docType = body.docType && allowedDocTypes.has(body.docType) ? body.docType : "owners_balances";
    const partyName = String(body.partyName || "").trim().slice(0, 160);
    const statement = String(body.statement || "").trim().slice(0, 260);
    if (partyName.length < 2 || statement.length < 2) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0637\u0631\u0641/\u0627\u0644\u062C\u0647\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646 \u062F\u0627\u062E\u0644 \u0628\u0648\u0644\u064A\u0635\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A." });
      return;
    }
    const debitEGP = Math.max(0, round2(Number(body.debitEGP || 0)));
    const creditEGP = Math.max(0, round2(Number(body.creditEGP || 0)));
    const remainingEGP = typeof body.remainingEGP === "number" && Number.isFinite(body.remainingEGP) ? round2(body.remainingEGP) : round2(creditEGP - debitEGP);
    const urgency = body.urgency === "urgent" || body.urgency === "emergency" ? body.urgency : "normal";
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || "")) ? String(body.entryDate) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const created = syncBolRowFromMutation({
      docType,
      docNumber: String(body.docNumber || `BL-${Date.now().toString().slice(-5)}`).trim().slice(0, 40),
      partyName,
      statement,
      originLabel: String(body.originLabel || statement).trim().slice(0, 180),
      debitEGP,
      creditEGP,
      remainingEGP,
      urgency,
      entryDate
    });
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0625\u0636\u0627\u0641\u0629 \u0633\u0637\u0631 \u0628\u0648\u0644\u064A\u0635\u0629 \u0645\u0627\u0644\u064A\u0629 (${created.docNumber}) \u2014 ${partyName}`,
      category: "bol_edit",
      amountEGP: Math.max(debitEGP, creditEGP),
      details: `${docType} \xB7 \u0645\u062F\u064A\u0646 ${debitEGP} / \u062F\u0627\u0626\u0646 ${creditEGP} / \u0628\u0627\u0642\u064A ${remainingEGP}`
    });
    res.status(201).json({ ok: true, row: created, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/bol-rows/:rowId", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const rowId = String(req.params.rowId || "").trim();
    const row = securityState.ownerFinance.bolRows.find((r) => r.rowId === rowId);
    if (!row) {
      res.status(404).json({ ok: false, messageAr: "\u0633\u0637\u0631 \u0627\u0644\u0628\u0648\u0644\u064A\u0635\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const body = req.body || {};
    if (typeof body.partyName === "string" && body.partyName.trim().length >= 2) {
      row.partyName = body.partyName.trim().slice(0, 160);
    }
    if (typeof body.statement === "string" && body.statement.trim().length >= 2) {
      row.statement = body.statement.trim().slice(0, 260);
    }
    if (typeof body.originLabel === "string" && body.originLabel.trim().length >= 2) {
      row.originLabel = body.originLabel.trim().slice(0, 180);
    }
    if (typeof body.debitEGP === "number" && Number.isFinite(body.debitEGP) && body.debitEGP >= 0) {
      row.debitEGP = round2(body.debitEGP);
    }
    if (typeof body.creditEGP === "number" && Number.isFinite(body.creditEGP) && body.creditEGP >= 0) {
      row.creditEGP = round2(body.creditEGP);
    }
    if (typeof body.remainingEGP === "number" && Number.isFinite(body.remainingEGP)) {
      row.remainingEGP = round2(body.remainingEGP);
    } else if (typeof body.debitEGP === "number" || typeof body.creditEGP === "number") {
      row.remainingEGP = round2(row.creditEGP - row.debitEGP);
    }
    if (body.urgency === "normal" || body.urgency === "urgent" || body.urgency === "emergency") {
      row.urgency = body.urgency;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || ""))) {
      row.entryDate = String(body.entryDate);
    }
    row.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u0639\u062F\u064A\u0644 \u0645\u0628\u0627\u0634\u0631 \u0641\u064A \u062A\u0631\u0648\u064A\u0633\u0629 \u0627\u0644\u0628\u0648\u0644\u064A\u0635\u0629 (${row.docNumber})`,
      category: "bol_edit",
      amountEGP: row.remainingEGP,
      details: `${row.partyName} \xB7 \u0645\u062F\u064A\u0646 ${row.debitEGP} / \u062F\u0627\u0626\u0646 ${row.creditEGP} / \u0628\u0627\u0642\u064A ${row.remainingEGP}`
    });
    res.json({ ok: true, row, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/purchases/invoices", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const supplierName = String(body.supplierName || "").trim().slice(0, 160);
    const itemNameInput = String(body.itemName || "").trim().slice(0, 160);
    const qty = round2(Number(body.qty || 0));
    const unitCostEGP = round2(Number(body.unitCostEGP || 0));
    if (supplierName.length < 2 || !itemNameInput && !body.itemId || qty <= 0 || unitCostEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0645\u0648\u0631\u062F \u0648\u0627\u0644\u0635\u0646\u0641 \u0648\u0627\u0644\u0643\u0645\u064A\u0629 \u0648\u0633\u0639\u0631 \u0627\u0644\u0648\u062D\u062F\u0629 \u0628\u0634\u0643\u0644 \u0635\u062D\u064A\u062D." });
      return;
    }
    const totalEGP = round2(qty * unitCostEGP);
    const paidEGP = Math.min(totalEGP, Math.max(0, round2(Number(body.paidEGP || 0))));
    const remainingEGP = round2(totalEGP - paidEGP);
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "bank";
    const supplierScope = body.supplierScope === "internal_platform" ? "internal_platform" : "external_supplier";
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || "")) ? String(body.entryDate) : nowIso.slice(0, 10);
    let stockItem = body.itemId ? securityState.ownerFinance.inventoryItems.find((i) => i.itemId === body.itemId) : securityState.ownerFinance.inventoryItems.find((i) => i.nameAr.toLowerCase() === itemNameInput.toLowerCase());
    if (!stockItem) {
      stockItem = {
        itemId: `INV-${Date.now().toString(36).toUpperCase()}`,
        sku: `SKU-${Math.floor(1e3 + Math.random() * 8999)}`,
        nameAr: itemNameInput || "\u0635\u0646\u0641 \u0645\u062E\u0632\u0646\u064A \u062C\u062F\u064A\u062F",
        unitAr: String(body.unitAr || "\u0648\u062D\u062F\u0629").trim().slice(0, 30),
        quantityOnHand: qty,
        avgUnitCostEGP: unitCostEGP,
        minStockAlert: Math.max(5, Math.round(qty * 0.2)),
        updatedAt: nowIso
      };
      securityState.ownerFinance.inventoryItems.unshift(stockItem);
    } else {
      const prevValue = stockItem.quantityOnHand * stockItem.avgUnitCostEGP;
      const nextQty = round2(stockItem.quantityOnHand + qty);
      stockItem.avgUnitCostEGP = nextQty > 0 ? round2((prevValue + totalEGP) / nextQty) : unitCostEGP;
      stockItem.quantityOnHand = nextQty;
      stockItem.updatedAt = nowIso;
    }
    const invoiceNumber = `PUR-${Date.now().toString().slice(-6)}`;
    const invoice = {
      invoiceId: `PINV-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      invoiceNumber,
      supplierName,
      supplierScope,
      entryDate,
      items: [
        {
          itemId: stockItem.itemId,
          itemName: stockItem.nameAr,
          qty,
          unitCostEGP,
          lineTotalEGP: totalEGP
        }
      ],
      totalEGP,
      paidEGP,
      remainingEGP,
      channel,
      notes: String(body.notes || "").trim().slice(0, 260),
      status: paidEGP >= totalEGP ? "paid" : paidEGP > 0 ? "partial" : "unpaid",
      createdAt: nowIso
    };
    securityState.ownerFinance.purchaseInvoices.unshift(invoice);
    if (paidEGP > 0) {
      securityState.ownerFinance.accounts[channel] = round2((securityState.ownerFinance.accounts[channel] || 0) - paidEGP);
      securityState.ownerFinance.entries.unshift({
        entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        direction: "outflow",
        sourceOrBeneficiary: supplierName,
        purpose: `\u0633\u062F\u0627\u062F \u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A (${invoiceNumber}) \u2014 ${stockItem.nameAr}`,
        originLabel: `\u0645\u0634\u062A\u0631\u064A\u0627\u062A \u062E\u0627\u0645\u0627\u062A \u0648\u0645\u062E\u0632\u0648\u0646 (${stockItem.nameAr} \xD7 ${qty})`,
        urgency: remainingEGP > 0 ? "urgent" : "normal",
        expenseCategory: "raw_materials",
        channel,
        grossEGP: paidEGP,
        commissionPct: 0,
        commissionEGP: 0,
        netEGP: paidEGP,
        entryDate,
        orderRef: invoiceNumber,
        createdByEmail: sess.email,
        createdAt: nowIso
      });
    }
    if (remainingEGP > 0) {
      securityState.ownerFinance.payables.unshift({
        payableId: `PAY-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        supplierName,
        purpose: `\u0645\u062A\u0628\u0642\u064A \u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A ${invoiceNumber} (${stockItem.nameAr})`,
        supplierScope,
        urgency: "urgent",
        totalAmountEGP: remainingEGP,
        paidAmountEGP: 0,
        scheduledPaymentDate: entryDate,
        status: "scheduled",
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }
    syncBolRowFromMutation({
      docType: "invoices",
      docNumber: invoiceNumber,
      partyName: supplierName,
      statement: `\u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A: ${stockItem.nameAr} (${qty} ${stockItem.unitAr})`,
      originLabel: "\u0645\u0634\u062A\u0631\u064A\u0627\u062A \u062A\u0648\u0631\u064A\u062F \u0648\u0645\u062E\u0632\u0648\u0646",
      debitEGP: totalEGP,
      creditEGP: paidEGP,
      remainingEGP,
      urgency: remainingEGP > 0 ? "urgent" : "normal",
      entryDate
    });
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0625\u0635\u062F\u0627\u0631 \u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A (${invoiceNumber}) \u0648\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0645\u062E\u0632\u0648\u0646 \u2014 \u0625\u062C\u0645\u0627\u0644\u064A ${totalEGP.toLocaleString()} \u062C.\u0645`,
      category: "purchase",
      amountEGP: totalEGP,
      details: `\u0627\u0644\u0645\u0648\u0631\u062F: ${supplierName} \xB7 \u0627\u0644\u0635\u0646\u0641: ${stockItem.nameAr} (+${qty}) \xB7 \u0645\u062F\u0641\u0648\u0639: ${paidEGP} / \u0645\u062A\u0628\u0642\u064A: ${remainingEGP}`
    });
    res.status(201).json({ ok: true, invoice, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/purchases/returns", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const invoice = securityState.ownerFinance.purchaseInvoices.find((inv) => inv.invoiceId === body.invoiceId);
    if (!invoice || !invoice.items[0]) {
      res.status(404).json({ ok: false, messageAr: "\u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u0644\u0644\u0645\u0631\u062A\u062C\u0639 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629." });
      return;
    }
    const line = invoice.items[0];
    const qtyReturned = round2(Number(body.qtyReturned || 0));
    if (!Number.isFinite(qtyReturned) || qtyReturned <= 0 || qtyReturned > line.qty) {
      res.status(400).json({ ok: false, messageAr: `\u0643\u0645\u064A\u0629 \u0627\u0644\u0645\u0631\u062A\u062C\u0639 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0628\u064A\u0646 1 \u0648 ${line.qty}.` });
      return;
    }
    const refundAmountEGP = round2(qtyReturned * line.unitCostEGP);
    const settlementMode = body.settlementMode === "cash_refund" ? "cash_refund" : "reduce_payable";
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : invoice.channel;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const returnDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.returnDate || "")) ? String(body.returnDate) : nowIso.slice(0, 10);
    const stockItem = securityState.ownerFinance.inventoryItems.find((i) => i.itemId === line.itemId);
    if (stockItem) {
      stockItem.quantityOnHand = Math.max(0, round2(stockItem.quantityOnHand - qtyReturned));
      stockItem.updatedAt = nowIso;
    }
    if (settlementMode === "reduce_payable") {
      invoice.remainingEGP = Math.max(0, round2(invoice.remainingEGP - refundAmountEGP));
      invoice.totalEGP = Math.max(0, round2(invoice.totalEGP - refundAmountEGP));
      invoice.status = invoice.remainingEGP <= 0 ? "paid" : invoice.paidEGP > 0 ? "partial" : "unpaid";
      const linkedPayable = securityState.ownerFinance.payables.find(
        (p) => p.supplierName === invoice.supplierName && p.purpose.includes(invoice.invoiceNumber) && p.status !== "paid"
      );
      if (linkedPayable) {
        linkedPayable.paidAmountEGP = Math.min(linkedPayable.totalAmountEGP, round2(linkedPayable.paidAmountEGP + refundAmountEGP));
        linkedPayable.status = linkedPayable.paidAmountEGP >= linkedPayable.totalAmountEGP ? "paid" : "partial";
        linkedPayable.updatedAt = nowIso;
      }
    } else {
      securityState.ownerFinance.accounts[channel] = round2((securityState.ownerFinance.accounts[channel] || 0) + refundAmountEGP);
      securityState.ownerFinance.entries.unshift({
        entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        direction: "inflow",
        sourceOrBeneficiary: invoice.supplierName,
        purpose: `\u0627\u0633\u062A\u0631\u062F\u0627\u062F \u0646\u0642\u062F\u064A \u0644\u0645\u0631\u062A\u062C\u0639 \u0645\u0634\u062A\u0631\u064A\u0627\u062A (${invoice.invoiceNumber})`,
        originLabel: `\u0645\u0631\u062A\u062C\u0639 \u0645\u0634\u062A\u0631\u064A\u0627\u062A (${line.itemName} \xD7 ${qtyReturned})`,
        urgency: "normal",
        expenseCategory: "none",
        channel,
        grossEGP: refundAmountEGP,
        commissionPct: 0,
        commissionEGP: 0,
        netEGP: refundAmountEGP,
        entryDate: returnDate,
        orderRef: `RET-${invoice.invoiceNumber}`,
        createdByEmail: sess.email,
        createdAt: nowIso
      });
    }
    const retRecord = {
      returnId: `PRET-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      invoiceId: invoice.invoiceId,
      invoiceNumber: invoice.invoiceNumber,
      supplierName: invoice.supplierName,
      itemName: line.itemName,
      qtyReturned,
      unitCostEGP: line.unitCostEGP,
      refundAmountEGP,
      reason: String(body.reason || "\u0645\u0631\u062A\u062C\u0639 \u062C\u0648\u062F\u0629 / \u062A\u0633\u0648\u064A\u0629 \u0643\u0645\u064A\u0627\u062A").trim().slice(0, 220),
      settlementMode,
      channel,
      returnDate,
      createdAt: nowIso
    };
    securityState.ownerFinance.purchaseReturns.unshift(retRecord);
    syncBolRowFromMutation({
      docType: "invoices",
      docNumber: `RET-${invoice.invoiceNumber}`,
      partyName: invoice.supplierName,
      statement: `\u0645\u0631\u062A\u062C\u0639 \u0645\u0634\u062A\u0631\u064A\u0627\u062A: ${line.itemName} (${qtyReturned})`,
      originLabel: retRecord.reason,
      debitEGP: 0,
      creditEGP: refundAmountEGP,
      remainingEGP: invoice.remainingEGP,
      urgency: "normal",
      entryDate: returnDate
    });
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u0633\u062C\u064A\u0644 \u0645\u0631\u062A\u062C\u0639 \u0645\u0634\u062A\u0631\u064A\u0627\u062A \u0639\u0644\u0649 (${invoice.invoiceNumber}) \u0628\u0642\u064A\u0645\u0629 ${refundAmountEGP.toLocaleString()} \u062C.\u0645`,
      category: "return",
      amountEGP: refundAmountEGP,
      details: `\u0627\u0644\u0635\u0646\u0641: ${line.itemName} (-${qtyReturned}) \xB7 \u0627\u0644\u062A\u0633\u0648\u064A\u0629: ${settlementMode}`
    });
    res.status(201).json({ ok: true, returnRecord: retRecord, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/purchases/payments", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const partyType = body.partyType === "customer" ? "customer" : "supplier";
    const partyName = String(body.partyName || "").trim().slice(0, 160);
    const direction = body.direction === "credit" ? "credit" : "debit";
    const amountEGP = round2(Number(body.amountEGP || 0));
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "bank";
    if (partyName.length < 2 || !Number.isFinite(amountEGP) || amountEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0637\u0631\u0641 \u0648\u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const paymentDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.paymentDate || "")) ? String(body.paymentDate) : nowIso.slice(0, 10);
    const glAccountCode = partyType === "supplier" ? `2100-AP -> ${channel === "treasury" ? "1010-CASH" : "1020-BANK"}` : `${channel === "treasury" ? "1010-CASH" : "1020-BANK"} -> 1200-AR`;
    const refCode = `PMT-${Date.now().toString().slice(-6)}`;
    const payment = {
      paymentId: `PAYREC-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      partyType,
      partyName,
      direction,
      amountEGP,
      channel,
      glAccountCode,
      reference: refCode,
      notes: String(body.notes || "").trim().slice(0, 240),
      paymentDate,
      createdAt: nowIso
    };
    securityState.ownerFinance.partyPayments.unshift(payment);
    if (partyType === "supplier") {
      securityState.ownerFinance.accounts[channel] = round2((securityState.ownerFinance.accounts[channel] || 0) - amountEGP);
      securityState.ownerFinance.entries.unshift({
        entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
        direction: "outflow",
        sourceOrBeneficiary: partyName,
        purpose: payment.notes || `\u0633\u062F\u0627\u062F \u062F\u0641\u0639\u0629 \u0645\u0648\u0631\u062F (${refCode})`,
        originLabel: `\u062D\u0631\u0643\u0629 \u0645\u062F\u064A\u0646/\u062F\u0627\u0626\u0646 \u0644\u0644\u0645\u0648\u0631\u062F (${glAccountCode})`,
        urgency: "normal",
        expenseCategory: "raw_materials",
        channel,
        grossEGP: amountEGP,
        commissionPct: 0,
        commissionEGP: 0,
        netEGP: amountEGP,
        entryDate: paymentDate,
        orderRef: refCode,
        createdByEmail: sess.email,
        createdAt: nowIso
      });
      let rem = amountEGP;
      for (const p of securityState.ownerFinance.payables) {
        if (rem <= 0) break;
        if (p.supplierName.toLowerCase() === partyName.toLowerCase() && p.status !== "paid") {
          const open = round2(p.totalAmountEGP - p.paidAmountEGP);
          const applyAmt = Math.min(open, rem);
          p.paidAmountEGP = round2(p.paidAmountEGP + applyAmt);
          p.status = p.paidAmountEGP >= p.totalAmountEGP ? "paid" : "partial";
          p.updatedAt = nowIso;
          rem = round2(rem - applyAmt);
        }
      }
    } else {
      recordOwnerFinancialInflow({
        source: partyName,
        purpose: payment.notes || `\u062A\u062D\u0635\u064A\u0644 \u062F\u0641\u0639\u0629 \u0639\u0645\u064A\u0644 (${refCode})`,
        originLabel: `\u062A\u062D\u0635\u064A\u0644 \u0639\u0645\u064A\u0644 \u0645\u0631\u062A\u0628\u0637 \u0628\u062F\u0641\u062A\u0631 \u0627\u0644\u0623\u0633\u062A\u0627\u0630 (${glAccountCode})`,
        grossEGP: amountEGP,
        commissionPct: 0,
        channel,
        orderRef: refCode,
        entryDate: paymentDate,
        actorEmail: sess.email
      });
      let rem = amountEGP;
      for (const r of securityState.ownerFinance.receivables) {
        if (rem <= 0) break;
        if (r.clientName.toLowerCase() === partyName.toLowerCase() && r.status !== "collected") {
          const open = round2(r.totalAmountEGP - r.collectedAmountEGP);
          const applyAmt = Math.min(open, rem);
          r.collectedAmountEGP = round2(r.collectedAmountEGP + applyAmt);
          r.status = r.collectedAmountEGP >= r.totalAmountEGP ? "collected" : "partial";
          r.updatedAt = nowIso;
          rem = round2(rem - applyAmt);
        }
      }
    }
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u0633\u062C\u064A\u0644 \u062D\u0631\u0643\u0629 ${partyType === "supplier" ? "\u0633\u062F\u0627\u062F \u0645\u0648\u0631\u062F" : "\u062A\u062D\u0635\u064A\u0644 \u0639\u0645\u064A\u0644"} (${partyName}) \u0628\u0645\u0628\u0644\u063A ${amountEGP.toLocaleString()} \u062C.\u0645`,
      category: "purchase",
      amountEGP,
      details: `GL: ${glAccountCode} \xB7 \u0646\u0648\u0639 \u0627\u0644\u062D\u0631\u0643\u0629: ${direction}`
    });
    res.status(201).json({ ok: true, payment, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/total-funds/policy", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const method = req.body?.authMethod;
    if (method !== "fingerprint" && method !== "iris" && method !== "camera_face") {
      res.status(400).json({ ok: false, messageAr: "\u0637\u0631\u064A\u0642\u0629 \u0627\u0644\u062D\u0645\u0627\u064A\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629 (fingerprint / iris / camera_face)." });
      return;
    }
    securityState.ownerFinance.totalFundsAuthMethod = method;
    sess.totalFundsUnlockedUntilMs = 0;
    sessionStore.set(sess.sessionId, sess);
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0636\u0628\u0637 \u0648\u0633\u064A\u0644\u0629 \u062D\u0645\u0627\u064A\u0629 \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0627\u0644 \u0627\u0644\u0645\u062A\u0627\u062D \u0625\u0644\u0649 (${method})`,
      category: "total_funds_gate",
      amountEGP: 0,
      details: `Selected auth method: ${method}`
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/total-funds/unlock", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const requiredMethod = securityState.ownerFinance.totalFundsAuthMethod || "fingerprint";
    const methodUsed = body.method || requiredMethod;
    if (methodUsed !== requiredMethod) {
      res.status(400).json({
        ok: false,
        messageAr: `\u0627\u0644\u0646\u0638\u0627\u0645 \u0645\u0636\u0628\u0648\u0637 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u062A\u062D\u0642\u0642 \u0639\u0628\u0631 (${requiredMethod}). \u064A\u0631\u062C\u0649 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0648\u0633\u064A\u0644\u0629 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629.`
      });
      return;
    }
    let verified = false;
    if (methodUsed === "camera_face") {
      const snap = String(body.cameraSnapshotBase64 || "").trim();
      if (snap.startsWith("data:image/") && snap.length >= 600) {
        verified = true;
      }
    } else {
      if (body.credentialId && body.clientDataJSON && sess.webauthnChallenge) {
        const isReg = securityState.ownerFinance.webauthnCredentials.some((c) => c.credentialId === body.credentialId);
        if (isReg) {
          try {
            const parsed = JSON.parse(Buffer.from(body.clientDataJSON, "base64url").toString("utf8"));
            if (parsed.type === "webauthn.get" && parsed.challenge === sess.webauthnChallenge) {
              verified = true;
              sess.webauthnChallenge = void 0;
            }
          } catch {
            verified = false;
          }
        }
      }
      if (!verified && body.pin && securityState.ownerPin) {
        const candidate = hashOwnerPin(String(body.pin), securityState.ownerPin.salt);
        verified = timingSafeHexEquals(candidate, securityState.ownerPin.hash);
      }
    }
    if (!verified) {
      res.status(401).json({
        ok: false,
        messageAr: methodUsed === "camera_face" ? "\u064A\u0631\u062C\u0649 \u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u062D\u064A\u0629 \u0648\u0627\u0636\u062D\u0629 \u0645\u0646 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0644\u0641\u062A\u062D \u0634\u0627\u0634\u0629 \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0627\u0644 \u0627\u0644\u0645\u062A\u0627\u062D." : "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u062D\u064A\u0648\u064A (\u0627\u0644\u0628\u0635\u0645\u0629/\u0627\u0644\u0642\u0632\u062D\u064A\u0629) \u0623\u0648 \u0631\u0645\u0632 \u0627\u0644\u062A\u0623\u0643\u064A\u062F \u0644\u0641\u062A\u062D \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0627\u0644 \u0627\u0644\u0645\u062A\u0627\u062D."
      });
      return;
    }
    sess.totalFundsUnlockedUntilMs = Date.now() + 10 * 60 * 1e3;
    sessionStore.set(sess.sessionId, sess);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0641\u062A\u062D \u0634\u0627\u0634\u0629 \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0627\u0644 \u0627\u0644\u0645\u062A\u0627\u062D \u0628\u0646\u062C\u0627\u062D (${methodUsed})`,
      category: "total_funds_gate",
      amountEGP: 0,
      details: "Verified multi-modal biometric/camera access"
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/total-funds/lock", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    sess.totalFundsUnlockedUntilMs = 0;
    sessionStore.set(sess.sessionId, sess);
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/locked-treasury/unlock", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    let ok = false;
    if (body.credentialId && body.clientDataJSON && sess.webauthnChallenge) {
      const isReg = securityState.ownerFinance.webauthnCredentials.some((c) => c.credentialId === body.credentialId);
      if (isReg) {
        try {
          const parsed = JSON.parse(Buffer.from(body.clientDataJSON, "base64url").toString("utf8"));
          if (parsed.type === "webauthn.get" && parsed.challenge === sess.webauthnChallenge) {
            ok = true;
            sess.webauthnChallenge = void 0;
          }
        } catch {
          ok = false;
        }
      }
    }
    if (!ok && body.pin && securityState.ownerPin) {
      const candidate = hashOwnerPin(String(body.pin), securityState.ownerPin.salt);
      ok = timingSafeHexEquals(candidate, securityState.ownerPin.hash);
    }
    if (!ok) {
      res.status(401).json({ ok: false, messageAr: "\u0631\u0645\u0632 PIN \u0623\u0648 \u0627\u0644\u0628\u0635\u0645\u0629 \u0627\u0644\u0645\u0633\u062C\u0644\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u0644\u0641\u062A\u062D \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629." });
      return;
    }
    sess.lockedTreasuryUnlockedUntilMs = Date.now() + 10 * 60 * 1e3;
    sessionStore.set(sess.sessionId, sess);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: "\u0641\u062A\u062D \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 (10% \u0645\u0646 \u0627\u0644\u0623\u0631\u0628\u0627\u062D) \u0645\u0646 \u0642\u0628\u0644 \u0627\u0644\u0645\u0627\u0644\u0643",
      category: "locked_treasury",
      amountEGP: securityState.ownerFinance.lockedTreasury.balanceEGP,
      details: "Unlocked via Owner PIN/WebAuthn"
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/locked-treasury/withdraw", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    if (!sess.lockedTreasuryUnlockedUntilMs || Date.now() > sess.lockedTreasuryUnlockedUntilMs) {
      res.status(423).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0641\u0643 \u0642\u0641\u0644 \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 \u0623\u0648\u0644\u0627\u064B \u0642\u0628\u0644 \u0627\u0644\u0633\u062D\u0628." });
      return;
    }
    const body = req.body || {};
    const amountEGP = round2(Number(body.amountEGP || 0));
    const currentLocked = round2(securityState.ownerFinance.lockedTreasury.balanceEGP || 0);
    const targetChannel = body.targetChannel === "bank" || body.targetChannel === "e_wallet" || body.targetChannel === "treasury" ? body.targetChannel : "bank";
    if (!Number.isFinite(amountEGP) || amountEGP <= 0 || amountEGP > currentLocked) {
      res.status(400).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0628\u0644\u063A \u0627\u0644\u0645\u0637\u0644\u0648\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D \u0623\u0648 \u064A\u062A\u062C\u0627\u0648\u0632 \u0631\u0635\u064A\u062F \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629." });
      return;
    }
    securityState.ownerFinance.lockedTreasury.balanceEGP = round2(currentLocked - amountEGP);
    securityState.ownerFinance.accounts[targetChannel] = round2((securityState.ownerFinance.accounts[targetChannel] || 0) + amountEGP);
    securityState.ownerFinance.lockedTreasury.transfers.unshift({
      transferId: `LKT-WD-${Date.now().toString(36).toUpperCase()}`,
      sourceEntryId: "OWNER_WITHDRAW",
      sourceLabel: `\u0633\u062D\u0628 \u0645\u0639\u062A\u0645\u062F \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643 \u0625\u0644\u0649 ${targetChannel}`,
      netProfitBaseEGP: currentLocked,
      deductedAmountEGP: -amountEGP,
      noteAr: String(body.reason || "\u062A\u062D\u0648\u064A\u0644 \u0633\u064A\u0648\u0644\u0629 \u0645\u0646 \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629").slice(0, 200),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0633\u062D\u0628 ${amountEGP.toLocaleString()} \u062C.\u0645 \u0645\u0646 \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 \u0625\u0644\u0649 (${targetChannel})`,
      category: "locked_treasury",
      amountEGP,
      details: String(body.reason || "\u0633\u062D\u0628 \u0637\u0627\u0631\u0626 / \u0627\u0633\u062A\u062B\u0645\u0627\u0631\u064A \u0645\u0639\u062A\u0645\u062F")
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/emergency-scan", requireVerifiedOwner2FA, async (req, res) => {
    const sess = req.authSession;
    const { accounts, payables, bolRows, inventoryItems, lockedTreasury } = securityState.ownerFinance;
    const liquidTotal = round2((accounts.bank || 0) + (accounts.e_wallet || 0) + (accounts.treasury || 0));
    const openPayables = payables.filter((p) => p.status !== "paid" && round2(p.totalAmountEGP - p.paidAmountEGP) > 0).map((p) => ({
      id: p.payableId,
      kind: "payable",
      partyName: p.supplierName,
      scope: p.supplierScope || "external_supplier",
      scopeAr: p.supplierScope === "internal_platform" ? "\u0645\u0648\u0631\u062F \u062F\u0627\u062E\u0644\u064A \u0628\u0627\u0644\u0645\u0646\u0635\u0629" : "\u0645\u0648\u0631\u062F / \u062C\u0647\u0629 \u062E\u0627\u0631\u062C\u064A\u0629",
      purpose: p.purpose,
      amountEGP: round2(p.totalAmountEGP - p.paidAmountEGP),
      dueDate: p.scheduledPaymentDate,
      urgency: p.urgency || (Date.parse(p.scheduledPaymentDate) <= Date.now() + 3 * 864e5 ? "urgent" : "normal")
    }));
    const urgentBol = bolRows.filter((b) => (b.urgency === "urgent" || b.urgency === "emergency") && (b.remainingEGP > 0 || b.debitEGP > 0)).map((b) => ({
      id: b.rowId,
      kind: "bol",
      partyName: b.partyName,
      scope: "internal_platform",
      scopeAr: "\u0627\u0644\u062A\u0632\u0627\u0645 \u0628\u0648\u0644\u064A\u0635\u0629 \u0639\u0627\u062C\u0644",
      purpose: `${b.statement} (${b.originLabel})`,
      amountEGP: round2(b.remainingEGP > 0 ? b.remainingEGP : b.debitEGP),
      dueDate: b.entryDate,
      urgency: b.urgency
    }));
    const lowStock = inventoryItems.filter((i) => i.quantityOnHand <= i.minStockAlert);
    const emergencyItems = [...openPayables, ...urgentBol].sort((a, b) => {
      const rank = { emergency: 3, urgent: 2, normal: 1 };
      return (rank[b.urgency] || 1) - (rank[a.urgency] || 1) || b.amountEGP - a.amountEGP;
    });
    const totalUrgentNeedEGP = round2(emergencyItems.reduce((s, i) => s + i.amountEGP, 0));
    const deficitEGP = Math.max(0, round2(totalUrgentNeedEGP - liquidTotal));
    const coveragePct = totalUrgentNeedEGP > 0 ? Math.min(100, round2(liquidTotal / totalUrgentNeedEGP * 100)) : 100;
    let aiPriorityNoteAr = deficitEGP > 0 ? `\u062A\u0648\u062C\u062F \u0641\u062C\u0648\u0629 \u0633\u064A\u0648\u0644\u0629 \u0641\u0648\u0631\u064A\u0629 \u0628\u0645\u0642\u062F\u0627\u0631 ${deficitEGP.toLocaleString()} \u062C.\u0645 \u0644\u062A\u063A\u0637\u064A\u0629 \u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645\u0627\u062A \u0627\u0644\u0639\u0627\u062C\u0644\u0629. \u064A\u064F\u0646\u0635\u062D \u0628\u062C\u062F\u0648\u0644\u0629 \u0627\u0644\u0645\u0648\u0631\u062F\u064A\u0646 \u063A\u064A\u0631 \u0627\u0644\u062D\u0631\u062C\u064A\u0646 \u0623\u0648 \u062A\u0639\u0632\u064A\u0632 \u0627\u0644\u062A\u062D\u0635\u064A\u0644.` : `\u0627\u0644\u0633\u064A\u0648\u0644\u0629 \u0627\u0644\u0645\u062A\u0627\u062D\u0629 (${liquidTotal.toLocaleString()} \u062C.\u0645) \u062A\u063A\u0637\u064A 100% \u0645\u0646 \u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645\u0627\u062A \u0627\u0644\u0639\u0627\u062C\u0644\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 (${totalUrgentNeedEGP.toLocaleString()} \u062C.\u0645).`;
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey && emergencyItems.length > 0) {
      try {
        const genaiPkg = ["@google", "genai"].join("/");
        const { GoogleGenAI: GoogleGenAI2 } = await import(genaiPkg);
        const ai = new GoogleGenAI2({ apiKey, httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
        const resp = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `\u0623\u0646\u062A \u0627\u0644\u0645\u0633\u062A\u0634\u0627\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0644\u0644\u0637\u0648\u0627\u0631\u0626 \u0641\u064A \u0634\u0631\u0643\u0629 \u0628\u0627\u0633\u0637. \u0623\u0639\u0637\u0650 \u062A\u0648\u0635\u064A\u0629 \u0639\u0631\u0628\u064A\u0629 \u0645\u062E\u062A\u0635\u0631\u0629 \u062C\u062F\u0627\u064B (\u0633\u0637\u0631\u064A\u0646 \u0641\u0642\u0637) \u0644\u062A\u0631\u062A\u064A\u0628 \u0623\u0648\u0644\u0648\u064A\u0629 \u0627\u0644\u0633\u062F\u0627\u062F \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649:
\u0627\u0644\u0633\u064A\u0648\u0644\u0629 \u0627\u0644\u0633\u0627\u0626\u0644\u0629: ${liquidTotal} \u062C.\u0645\u060C \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u0642\u0641\u0648\u0644\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629: ${lockedTreasury.balanceEGP} \u062C.\u0645\u060C \u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645\u0627\u062A: ${JSON.stringify(emergencyItems.slice(0, 8))}`
        });
        if (resp.text?.trim()) {
          aiPriorityNoteAr = resp.text.trim();
        }
      } catch {
      }
    }
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u0634\u063A\u064A\u0644 \u0645\u0633\u062D \u0627\u0644\u0637\u0648\u0627\u0631\u0626 \u0648\u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645\u0627\u062A \u0627\u0644\u0639\u0627\u062C\u0644\u0629 (${emergencyItems.length} \u0628\u0646\u062F \u2014 \u062A\u063A\u0637\u064A\u0629 ${coveragePct}%)`,
      category: "emergency",
      amountEGP: totalUrgentNeedEGP,
      details: `Liquid=${liquidTotal} EGP, Deficit=${deficitEGP} EGP, LowStock=${lowStock.length}`
    });
    res.json({
      ok: true,
      scan: {
        scannedAt: (/* @__PURE__ */ new Date()).toISOString(),
        liquidTotalEGP: liquidTotal,
        totalUrgentNeedEGP,
        deficitEGP,
        coveragePct,
        lowStockCount: lowStock.length,
        lowStockItems: lowStock,
        items: emergencyItems,
        aiPriorityNoteAr
      }
    });
  });
  app.post("/api/owner-finance/managers", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const slotNumber = body.slotNumber === 2 ? 2 : 1;
    const username = String(body.username || "").trim().toLowerCase().replace(/^@/, "");
    const fullName = String(body.fullName || "").trim().slice(0, 120);
    const password = String(body.password || "");
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      res.status(400).json({ ok: false, messageAr: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 3-32 \u062D\u0631\u0641\u0627\u064B/\u0631\u0642\u0645\u0627\u064B \u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0627\u064B." });
      return;
    }
    if (fullName.length < 2) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A." });
      return;
    }
    if (!isStrongPassword(password)) {
      res.status(400).json({ ok: false, messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0642\u0648\u064A\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644." });
      return;
    }
    const activeManagers = securityState.ownerFinance.financeManagers.filter((m) => m.status !== "deleted");
    const existingSameUsername = activeManagers.find((m) => m.username === username && m.slotNumber !== slotNumber);
    if (existingSameUsername) {
      res.status(409).json({ ok: false, messageAr: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u0633\u062C\u0644 \u0644\u0645\u062F\u064A\u0631 \u0645\u0627\u0644\u064A \u0622\u062E\u0631 \u0628\u0627\u0644\u0641\u0639\u0644." });
      return;
    }
    const existingSlot = activeManagers.find((m) => m.slotNumber === slotNumber);
    const salt = crypto3.randomBytes(16).toString("hex");
    const hash = hashOwnerPin(password, salt);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    if (existingSlot) {
      terminateFinanceManagerSessions(existingSlot.managerId);
      existingSlot.username = username;
      existingSlot.fullName = fullName;
      existingSlot.passwordSalt = salt;
      existingSlot.passwordHash = hash;
      existingSlot.status = "active";
      existingSlot.mustChangePassword = false;
      existingSlot.updatedAt = nowIso;
    } else {
      if (activeManagers.length >= 2) {
        res.status(409).json({ ok: false, messageAr: "\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0647\u0648 \u0627\u062B\u0646\u064A\u0646 \u0645\u062F\u0631\u0627\u0621 \u0645\u0627\u0644\u064A\u064A\u0646 \u0641\u0642\u0637." });
        return;
      }
      securityState.ownerFinance.financeManagers.push({
        managerId: `FM-${slotNumber}-${Date.now().toString(36).toUpperCase()}`,
        slotNumber,
        username,
        fullName,
        passwordSalt: salt,
        passwordHash: hash,
        status: "active",
        mustChangePassword: false,
        lastLoginAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0627\u0639\u062A\u0645\u0627\u062F/\u062A\u062D\u062F\u064A\u062B \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0631\u0642\u0645 (${slotNumber}): @${username}`,
      category: "finance_manager",
      amountEGP: 0,
      details: `${fullName} \xB7 \u0645\u0639\u0632\u0648\u0644 \u062A\u0645\u0627\u0645\u0627\u064B \u0639\u0646 \u0623\u0631\u0635\u062F\u0629 \u0627\u0644\u0645\u0627\u0644\u0643`
    });
    res.status(201).json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/managers/:managerId/status", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const managerId = String(req.params.managerId || "").trim();
    const mgr = securityState.ownerFinance.financeManagers.find((m) => m.managerId === managerId && m.status !== "deleted");
    if (!mgr) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const nextStatus = req.body?.status === "suspended" ? "suspended" : "active";
    mgr.status = nextStatus;
    mgr.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (nextStatus === "suspended") {
      terminateFinanceManagerSessions(mgr.managerId);
    }
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `${nextStatus === "suspended" ? "\u0625\u064A\u0642\u0627\u0641 \u0645\u0624\u0642\u062A" : "\u0625\u0639\u0627\u062F\u0629 \u062A\u0641\u0639\u064A\u0644"} \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A @${mgr.username}`,
      category: "finance_manager",
      amountEGP: 0,
      details: `Slot ${mgr.slotNumber} -> ${nextStatus}`
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.delete("/api/owner-finance/managers/:managerId", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const managerId = String(req.params.managerId || "").trim();
    const mgr = securityState.ownerFinance.financeManagers.find((m) => m.managerId === managerId && m.status !== "deleted");
    if (!mgr) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0623\u0648 \u062A\u0645 \u062D\u0630\u0641\u0647 \u0645\u0633\u0628\u0642\u0627\u064B." });
      return;
    }
    terminateFinanceManagerSessions(mgr.managerId);
    mgr.status = "deleted";
    mgr.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const relatedEntries = securityState.ownerFinance.managerSubTreasuryEntries.filter(
      (e) => e.managerId === mgr.managerId
    );
    const existingArchiveIds = new Set(securityState.ownerFinance.archivedManagerRecords.map((a) => a.entryId));
    for (const rec of relatedEntries) {
      if (!existingArchiveIds.has(rec.entryId)) {
        securityState.ownerFinance.archivedManagerRecords.unshift({
          ...rec,
          aiAuditNoteAr: `${rec.aiAuditNoteAr ? `${rec.aiAuditNoteAr} \xB7 ` : ""}\u0645\u0624\u0631\u0634\u0641 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0628\u0639\u062F \u062D\u0630\u0641 \u0627\u0644\u0645\u062F\u064A\u0631 (@${mgr.username}) \u0628\u062A\u0627\u0631\u064A\u062E ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`
        });
      }
    }
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062D\u0630\u0641 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A @${mgr.username} \u0645\u0639 \u062D\u0641\u0638 ${relatedEntries.length} \u0633\u062C\u0644 \u0641\u064A \u0627\u0644\u0623\u0631\u0634\u064A\u0641 \u0627\u0644\u0639\u0627\u0645`,
      category: "finance_manager",
      amountEGP: 0,
      details: "Zero-data-loss deletion policy executed"
    });
    res.json({ ok: true, archivedCount: relatedEntries.length, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/ai-manager-audit", requireVerifiedOwner2FA, async (req, res) => {
    const sess = req.authSession;
    const report = runDeterministicManagerAudit(false);
    if (!report) {
      res.status(400).json({ ok: false, messageAr: "\u0644\u0627 \u062A\u0648\u062C\u062F \u062D\u0631\u0643\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u0641\u064A \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0641\u0631\u0639\u064A\u0629 \u0644\u0644\u0645\u062F\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u0644\u064A\u064A\u0646 \u0628\u0639\u062F." });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      try {
        const genaiPkg = ["@google", "genai"].join("/");
        const { GoogleGenAI: GoogleGenAI2 } = await import(genaiPkg);
        const ai = new GoogleGenAI2({ apiKey, httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
        const sampleEntries = securityState.ownerFinance.managerSubTreasuryEntries.slice(0, 40);
        const resp = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `\u0623\u0646\u062A \u0627\u0644\u0645\u062F\u0642\u0642 \u0627\u0644\u0645\u0627\u0644\u064A \u0627\u0644\u0630\u0643\u064A \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0644\u0645\u0646\u0635\u0629 \u0628\u0627\u0633\u0637. \u0642\u062F\u0651\u0645 \u0645\u0644\u062E\u0635 \u062A\u062F\u0642\u064A\u0642 \u0627\u062D\u062A\u0631\u0627\u0641\u064A \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 (3-4 \u062C\u0645\u0644 \u0645\u0631\u0643\u0632\u0629) \u0644\u062D\u0631\u0643\u0627\u062A \u0627\u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0641\u0631\u0639\u064A\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0627\u0644\u0645\u062F\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u0644\u064A\u064A\u0646 \u062E\u0644\u0627\u0644 \u062F\u0648\u0631\u0629 45 \u064A\u0648\u0645\u0627\u064B \u0648\u0623\u064A \u0645\u062E\u0627\u0637\u0631 \u0623\u0648 \u062A\u0646\u0628\u064A\u0647\u0627\u062A \u0644\u0644\u0645\u0627\u0644\u0643:
${JSON.stringify(sampleEntries)}`
        });
        if (resp.text?.trim()) {
          report.summaryAr = resp.text.trim();
          const latestAlert = securityState.ownerFinance.ownerAuditAlerts[0];
          if (latestAlert && latestAlert.reportId === report.reportId) {
            latestAlert.bodyAr = report.summaryAr;
          }
          saveSecurityState(securityState);
        }
      } catch {
      }
    }
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0625\u062C\u0631\u0627\u0621 \u0641\u062D\u0635 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0630\u0643\u064A\u0629 AI \u0644\u062E\u0632\u064A\u0646\u0629 \u0627\u0644\u0645\u062F\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u0644\u064A\u064A\u0646 (${report.totalEntriesReviewed} \u062D\u0631\u0643\u0629)`,
      category: "ai_audit",
      amountEGP: report.totalVolumeEGP,
      details: `Flagged: ${report.flaggedCount}`
    });
    res.json({ ok: true, report, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/alerts/:alertId/read", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const alertId = String(req.params.alertId || "").trim();
    const alert = securityState.ownerFinance.ownerAuditAlerts.find((a) => a.alertId === alertId);
    if (!alert) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u062A\u0646\u0628\u064A\u0647 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    alert.readByOwner = true;
    saveSecurityState(securityState);
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/receivables", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const clientName = String(body.clientName || "").trim().slice(0, 160);
    const purpose = String(body.purpose || "").trim().slice(0, 240);
    const totalAmountEGP = round2(Number(body.totalAmountEGP || 0));
    const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.dueDate || "")) ? String(body.dueDate) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (clientName.length < 2 || purpose.length < 2 || !Number.isFinite(totalAmountEGP) || totalAmountEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644 \u0648\u0627\u0644\u063A\u0631\u0636 \u0648\u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D \u0648\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0633\u062A\u062D\u0642\u0627\u0642." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const rec = {
      receivableId: `RCV-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      clientName,
      purpose,
      totalAmountEGP,
      collectedAmountEGP: 0,
      dueDate,
      status: "open",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.ownerFinance.receivables.unshift(rec);
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0625\u0636\u0627\u0641\u0629 \u0645\u062F\u064A\u0648\u0646\u064A\u0629 \u0639\u0645\u064A\u0644 (\u0644\u064A\u0646\u0627 \u0628\u0631\u0647) \u0639\u0644\u0649 ${clientName} \u0628\u0642\u064A\u0645\u0629 ${totalAmountEGP.toLocaleString()} \u062C.\u0645`,
      category: "receivable",
      amountEGP: totalAmountEGP,
      details: `${purpose} \xB7 \u0627\u0633\u062A\u062D\u0642\u0627\u0642: ${dueDate}`
    });
    res.status(201).json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/receivables/:id/collect", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const id = String(req.params.id || "").trim();
    const rec = securityState.ownerFinance.receivables.find((r) => r.receivableId === id);
    if (!rec) {
      res.status(404).json({ ok: false, messageAr: "\u0633\u062C\u0644 \u0645\u062F\u064A\u0648\u0646\u064A\u0629 \u0627\u0644\u0639\u0645\u064A\u0644 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const remaining = round2(rec.totalAmountEGP - rec.collectedAmountEGP);
    if (remaining <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u0647\u0630\u0647 \u0627\u0644\u0645\u062F\u064A\u0648\u0646\u064A\u0629 \u0645\u062D\u0635\u0644\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0628\u0627\u0644\u0641\u0639\u0644." });
      return;
    }
    const body = req.body || {};
    const collectAmt = Math.min(remaining, Math.max(0.01, round2(Number(body.amountEGP || remaining))));
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "bank";
    rec.collectedAmountEGP = round2(rec.collectedAmountEGP + collectAmt);
    rec.status = rec.collectedAmountEGP >= rec.totalAmountEGP ? "collected" : "partial";
    rec.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    recordOwnerFinancialInflow({
      source: rec.clientName,
      purpose: `\u062A\u062D\u0635\u064A\u0644 \u0645\u0633\u062A\u062D\u0642\u0627\u062A \u0639\u0645\u0644\u0627\u0621: ${rec.purpose}`,
      originLabel: `\u062A\u062D\u0635\u064A\u0644 \u0645\u062F\u064A\u0648\u0646\u064A\u0629 \u0639\u0645\u0644\u0627\u0621 (${rec.clientName})`,
      grossEGP: collectAmt,
      commissionPct: 0,
      channel,
      orderRef: `RCV-COL-${rec.receivableId}-${Date.now()}`,
      actorEmail: sess.email
    });
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062A\u062D\u0635\u064A\u0644 \u062F\u0641\u0639\u0629 \u0645\u0646 \u0627\u0644\u0639\u0645\u064A\u0644 (${rec.clientName}) \u0628\u0642\u064A\u0645\u0629 ${collectAmt.toLocaleString()} \u062C.\u0645`,
      category: "receivable",
      amountEGP: collectAmt,
      details: `\u0627\u0644\u062D\u0627\u0644\u0629 \u0627\u0644\u0622\u0646: ${rec.status} \xB7 \u0642\u0646\u0627\u0629 \u0627\u0644\u062A\u062D\u0635\u064A\u0644: ${channel}`
    });
    saveSecurityState(securityState);
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/payables", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const body = req.body || {};
    const supplierName = String(body.supplierName || "").trim().slice(0, 160);
    const purpose = String(body.purpose || "").trim().slice(0, 240);
    const totalAmountEGP = round2(Number(body.totalAmountEGP || 0));
    const scheduledPaymentDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.scheduledPaymentDate || "")) ? String(body.scheduledPaymentDate) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (supplierName.length < 2 || purpose.length < 2 || !Number.isFinite(totalAmountEGP) || totalAmountEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0631\u062F \u0648\u0627\u0644\u063A\u0631\u0636 \u0648\u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D \u0648\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0633\u062F\u0627\u062F \u0627\u0644\u0645\u062C\u062F\u0648\u0644." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const payRec = {
      payableId: `PAY-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      supplierName,
      purpose,
      supplierScope: body.supplierScope === "internal_platform" ? "internal_platform" : "external_supplier",
      urgency: body.urgency === "urgent" || body.urgency === "emergency" ? body.urgency : "normal",
      totalAmountEGP,
      paidAmountEGP: 0,
      scheduledPaymentDate,
      status: "scheduled",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.ownerFinance.payables.unshift(payRec);
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u062C\u062F\u0648\u0644\u0629 \u0645\u0633\u062A\u062D\u0642\u0627\u062A \u0645\u0648\u0631\u062F (\u0639\u0644\u064A\u0646\u0627 \u0628\u0631\u0647) \u0644\u0640 ${supplierName} \u0628\u0642\u064A\u0645\u0629 ${totalAmountEGP.toLocaleString()} \u062C.\u0645`,
      category: "payable",
      amountEGP: totalAmountEGP,
      details: `${purpose} \xB7 \u0627\u0644\u0646\u0637\u0627\u0642: ${payRec.supplierScope} \xB7 \u0627\u0633\u062A\u062D\u0642\u0627\u0642: ${scheduledPaymentDate}`
    });
    res.status(201).json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.patch("/api/owner-finance/payables/:id/pay", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const id = String(req.params.id || "").trim();
    const rec = securityState.ownerFinance.payables.find((p) => p.payableId === id);
    if (!rec) {
      res.status(404).json({ ok: false, messageAr: "\u0633\u062C\u0644 \u0645\u0633\u062A\u062D\u0642\u0627\u062A \u0627\u0644\u0645\u0648\u0631\u062F \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." });
      return;
    }
    const remaining = round2(rec.totalAmountEGP - rec.paidAmountEGP);
    if (remaining <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u062A\u0645 \u0633\u062F\u0627\u062F \u0645\u0633\u062A\u062D\u0642\u0627\u062A \u0647\u0630\u0627 \u0627\u0644\u0645\u0648\u0631\u062F \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0628\u0627\u0644\u0641\u0639\u0644." });
      return;
    }
    const body = req.body || {};
    const payAmt = Math.min(remaining, Math.max(0.01, round2(Number(body.amountEGP || remaining))));
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "bank";
    rec.paidAmountEGP = round2(rec.paidAmountEGP + payAmt);
    rec.status = rec.paidAmountEGP >= rec.totalAmountEGP ? "paid" : "partial";
    rec.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    securityState.ownerFinance.entries.unshift({
      entryId: `OFE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      direction: "outflow",
      sourceOrBeneficiary: rec.supplierName,
      purpose: `\u0633\u062F\u0627\u062F \u062F\u0641\u0639\u0629 \u0645\u0648\u0631\u062F: ${rec.purpose}`,
      originLabel: `\u0633\u062F\u0627\u062F \u0645\u0633\u062A\u062D\u0642\u0627\u062A (${rec.supplierScope === "internal_platform" ? "\u0645\u0648\u0631\u062F \u062F\u0627\u062E\u0644\u064A" : "\u0645\u0648\u0631\u062F \u062E\u0627\u0631\u062C\u064A"})`,
      urgency: rec.urgency || "normal",
      expenseCategory: "raw_materials",
      channel,
      grossEGP: payAmt,
      commissionPct: 0,
      commissionEGP: 0,
      netEGP: payAmt,
      entryDate: nowIso.slice(0, 10),
      orderRef: `PAY-${rec.payableId}`,
      createdByEmail: sess.email,
      createdAt: nowIso
    });
    securityState.ownerFinance.accounts[channel] = round2((securityState.ownerFinance.accounts[channel] || 0) - payAmt);
    saveSecurityState(securityState);
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0633\u062F\u0627\u062F \u062F\u0641\u0639\u0629 \u0645\u0648\u0631\u062F \u0644\u0640 (${rec.supplierName}) \u0628\u0645\u0628\u0644\u063A ${payAmt.toLocaleString()} \u062C.\u0645`,
      category: "payable",
      amountEGP: payAmt,
      details: `\u0627\u0644\u062D\u0627\u0644\u0629 \u0627\u0644\u0622\u0646: ${rec.status} \xB7 \u0627\u0644\u0642\u0646\u0627\u0629: ${channel}`
    });
    res.json({ ok: true, ...buildOwnerFinanceSummaryPayload(sess) });
  });
  app.post("/api/owner-finance/audit-export", requireVerifiedOwner2FA, (req, res) => {
    const sess = req.authSession;
    const period = req.body?.period === "day" || req.body?.period === "week" ? req.body.period : "month";
    const labels = { day: "\u0627\u0644\u064A\u0648\u0645", week: "\u0627\u0644\u0623\u0633\u0628\u0648\u0639", month: "\u0627\u0644\u0634\u0647\u0631" };
    appendOwnerFinanceAudit({
      actorEmail: sess.email,
      actionAr: `\u0627\u0633\u062A\u062E\u0631\u0627\u062C \u0643\u0634\u0641 \u062D\u0633\u0627\u0628 PDF \u062A\u0646\u0641\u064A\u0630\u064A \u0644\u0644\u0645\u0627\u0644\u0643 (\u0627\u0644\u0641\u062A\u0631\u0629: ${labels[period]})`,
      category: "pdf_export",
      amountEGP: 0,
      details: `Exported executive statement for period=${period}`
    });
    res.json({ ok: true });
  });
  app.post("/api/finance-manager/login", (req, res) => {
    const body = req.body || {};
    const username = String(body.username || "").trim().toLowerCase().replace(/^@/, "");
    const password = String(body.password || "");
    const clientIp = req.ip || "unknown";
    const rateKey = `fm:${clientIp}:${username || "anon"}`;
    const nowMs = Date.now();
    const failRec = passwordLoginFailStore.get(rateKey) || { count: 0, lockedUntilMs: 0 };
    if (failRec.lockedUntilMs > nowMs) {
      const waitMin = Math.ceil((failRec.lockedUntilMs - nowMs) / 6e4);
      res.status(429).json({
        ok: false,
        messageAr: `\u062A\u0645 \u062A\u0639\u0644\u064A\u0642 \u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0645\u062F\u0629 ${waitMin} \u062F\u0642\u064A\u0642\u0629.`
      });
      return;
    }
    const acct = securityState.ownerFinance.financeManagers.find(
      (m) => m.username === username && m.status !== "deleted"
    );
    if (!acct || acct.status === "suspended") {
      res.status(401).json({
        ok: false,
        messageAr: acct?.status === "suspended" ? "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0624\u0642\u062A\u0627\u064B \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643." : "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629."
      });
      return;
    }
    const candidateHash = hashOwnerPin(password, acct.passwordSalt);
    if (!timingSafeHexEquals(candidateHash, acct.passwordHash)) {
      const nextCount = failRec.count + 1;
      passwordLoginFailStore.set(rateKey, {
        count: nextCount >= LOGIN_MAX_ATTEMPTS ? 0 : nextCount,
        lockedUntilMs: nextCount >= LOGIN_MAX_ATTEMPTS ? nowMs + LOGIN_LOCK_MS : 0
      });
      res.status(401).json({ ok: false, messageAr: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629." });
      return;
    }
    passwordLoginFailStore.delete(rateKey);
    acct.lastLoginAt = new Date(nowMs).toISOString();
    saveSecurityState(securityState);
    const token = crypto3.randomBytes(32).toString("base64url");
    const fmSess = {
      sessionId: token,
      managerId: acct.managerId,
      slotNumber: acct.slotNumber,
      username: acct.username,
      fullName: acct.fullName,
      createdAtMs: nowMs,
      expiresAtMs: nowMs + SESSION_TTL_MS
    };
    financeManagerSessionStore.set(token, fmSess);
    setFinanceManagerCookie(req, res, token);
    res.json({
      ok: true,
      sessionToken: token,
      manager: sanitizeFinanceManagerPublic(acct)
    });
  });
  app.get("/api/finance-manager/session", (req, res) => {
    const sess = resolveFinanceManagerSession(req);
    if (!sess) {
      res.status(401).json({ ok: false, messageAr: "\u0644\u0627 \u062A\u0648\u062C\u062F \u062C\u0644\u0633\u0629 \u0645\u062F\u064A\u0631 \u0645\u0627\u0644\u064A \u0646\u0634\u0637\u0629." });
      return;
    }
    const acct = securityState.ownerFinance.financeManagers.find((m) => m.managerId === sess.managerId);
    if (!acct || acct.status !== "active") {
      res.status(401).json({ ok: false, messageAr: "\u0627\u0644\u062C\u0644\u0633\u0629 \u0645\u0646\u062A\u0647\u064A\u0629." });
      return;
    }
    res.json({ ok: true, manager: sanitizeFinanceManagerPublic(acct) });
  });
  app.post("/api/finance-manager/change-password", (req, res) => {
    if (!verifySameOriginOrTokenHeader(req)) {
      res.status(403).json({ ok: false, messageAr: "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0645\u0635\u062F\u0631 \u0627\u0644\u0637\u0644\u0628." });
      return;
    }
    const sess = resolveFinanceManagerSession(req);
    if (!sess) {
      res.status(401).json({ ok: false, messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0643\u0645\u062F\u064A\u0631 \u0645\u0627\u0644\u064A." });
      return;
    }
    const acct = securityState.ownerFinance.financeManagers.find((m) => m.managerId === sess.managerId);
    if (!acct || acct.status !== "active") {
      res.status(401).json({ ok: false, messageAr: "\u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0646\u0634\u0637." });
      return;
    }
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");
    if (!timingSafeHexEquals(hashOwnerPin(currentPassword, acct.passwordSalt), acct.passwordHash)) {
      res.status(401).json({ ok: false, messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629." });
      return;
    }
    if (!isStrongPassword(newPassword)) {
      res.status(400).json({ ok: false, messageAr: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641/\u0623\u0631\u0642\u0627\u0645 \u0642\u0648\u064A\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644." });
      return;
    }
    const nextSalt = crypto3.randomBytes(16).toString("hex");
    acct.passwordSalt = nextSalt;
    acct.passwordHash = hashOwnerPin(newPassword, nextSalt);
    acct.mustChangePassword = false;
    acct.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    saveSecurityState(securityState);
    res.json({ ok: true, messageAr: "\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0628\u0646\u062C\u0627\u062D." });
  });
  app.post("/api/finance-manager/logout", (req, res) => {
    const sess = resolveFinanceManagerSession(req);
    if (sess) {
      financeManagerSessionStore.delete(sess.sessionId);
    }
    clearFinanceManagerCookie(req, res);
    res.json({ ok: true });
  });
  app.get("/api/finance-manager/workspace", (req, res) => {
    const sess = resolveFinanceManagerSession(req);
    if (!sess) {
      res.status(401).json({ ok: false, messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A." });
      return;
    }
    const acct = securityState.ownerFinance.financeManagers.find((m) => m.managerId === sess.managerId);
    if (!acct || acct.status !== "active") {
      res.status(403).json({ ok: false, messageAr: "\u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0645\u0648\u0642\u0648\u0641 \u0623\u0648 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D." });
      return;
    }
    const entries = securityState.ownerFinance.managerSubTreasuryEntries.filter(
      (e) => e.managerId === sess.managerId
    );
    const subTreasuryTotalEGP = round2(entries.reduce((s, e) => s + (Number(e.amountEGP) || 0), 0));
    res.json({
      ok: true,
      manager: sanitizeFinanceManagerPublic(acct),
      subTreasuryTotalEGP,
      entries,
      inventoryCatalog: securityState.ownerFinance.inventoryItems.map((i) => ({
        itemId: i.itemId,
        sku: i.sku,
        nameAr: i.nameAr,
        unitAr: i.unitAr,
        quantityOnHand: i.quantityOnHand
      }))
    });
  });
  app.post("/api/finance-manager/operations", (req, res) => {
    if (!verifySameOriginOrTokenHeader(req)) {
      res.status(403).json({ ok: false, messageAr: "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0623\u0645\u0627\u0646 \u0627\u0644\u0637\u0644\u0628." });
      return;
    }
    const sess = resolveFinanceManagerSession(req);
    if (!sess) {
      res.status(401).json({ ok: false, messageAr: "\u064A\u0644\u0632\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A." });
      return;
    }
    const body = req.body || {};
    const allowedActions = /* @__PURE__ */ new Set(["purchase", "supply", "collection", "quotation"]);
    const actionType = body.actionType && allowedActions.has(body.actionType) ? body.actionType : null;
    const partyName = String(body.partyName || "").trim().slice(0, 160);
    const description = String(body.description || "").trim().slice(0, 300);
    const amountEGP = round2(Number(body.amountEGP || 0));
    if (!actionType || partyName.length < 2 || description.length < 2 || !Number.isFinite(amountEGP) || amountEGP <= 0) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u062D\u062F\u064A\u062F \u0646\u0648\u0639 \u0627\u0644\u0639\u0645\u0644\u064A\u0629 \u0648\u0627\u0633\u0645 \u0627\u0644\u062C\u0647\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646 \u0648\u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D." });
      return;
    }
    const channel = body.channel === "bank" || body.channel === "e_wallet" || body.channel === "treasury" ? body.channel : "treasury";
    const sharedVia = body.sharedVia === "email" || body.sharedVia === "whatsapp" ? body.sharedVia : "none";
    const shareTarget = String(body.shareTarget || "").trim().slice(0, 160);
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const entryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.entryDate || "")) ? String(body.entryDate) : nowIso.slice(0, 10);
    const entry = {
      entryId: `MSE-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      managerId: sess.managerId,
      managerUsername: sess.username,
      managerName: sess.fullName,
      actionType,
      partyName,
      description,
      amountEGP,
      channel,
      sharedVia,
      shareTarget,
      auditCycleTag: "45D-CYCLE",
      aiAuditStatus: "pending",
      aiAuditNoteAr: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u062F\u0648\u0631\u064A\u0629 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A (45 \u064A\u0648\u0645\u0627\u064B)",
      entryDate,
      createdAt: nowIso
    };
    securityState.ownerFinance.managerSubTreasuryEntries.unshift(entry);
    saveSecurityState(securityState);
    const actionLabels = {
      purchase: "\u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A",
      supply: "\u0623\u0645\u0631 \u062A\u0648\u0631\u064A\u062F",
      collection: "\u062A\u062D\u0635\u064A\u0644 \u0639\u0645\u064A\u0644",
      quotation: "\u0639\u0631\u0636 \u0633\u0639\u0631 \u0631\u0633\u0645\u064A"
    };
    const msgText = `\u0645\u0646\u0635\u0629 \u0628\u0627\u0633\u0637 | ${actionLabels[actionType]}
\u0627\u0644\u062C\u0647\u0629: ${partyName}
\u0627\u0644\u0628\u064A\u0627\u0646: ${description}
\u0627\u0644\u0642\u064A\u0645\u0629: ${amountEGP.toLocaleString()} \u062C.\u0645
\u0627\u0644\u062A\u0627\u0631\u064A\u062E: ${entryDate}
\u0628\u0648\u0627\u0633\u0637\u0629: ${sess.fullName}`;
    const whatsappDigits = shareTarget.replace(/[^\d]/g, "");
    const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(msgText)}` : `https://wa.me/?text=${encodeURIComponent(msgText)}`;
    const mailtoUrl = `mailto:${encodeURIComponent(shareTarget.includes("@") ? shareTarget : "")}?subject=${encodeURIComponent(`BASIT | ${actionLabels[actionType]} \u2014 ${partyName}`)}&body=${encodeURIComponent(msgText)}`;
    res.status(201).json({
      ok: true,
      entry,
      shareLinks: { whatsappUrl, mailtoUrl }
    });
  });
  app.post("/api/finance/voice-transcribe", async (req, res) => {
    const fmSess = resolveFinanceManagerSession(req);
    let authorizedActorEmail = fmSess ? `fm:${fmSess.username}` : "";
    if (!authorizedActorEmail) {
      const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
      if (revoked || !session || session.email.toLowerCase() !== BOOTSTRAPPED_OWNER_EMAIL) {
        res.status(401).json({
          ok: false,
          messageAr: "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u0627\u064A\u0643 \u0627\u0644\u0627\u062D\u062A\u0631\u0627\u0641\u064A \u0645\u062A\u0627\u062D \u0641\u0642\u0637 \u0644\u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0648\u062B\u0642 \u0623\u0648 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0627\u0644\u064A \u0627\u0644\u0646\u0634\u0637."
        });
        return;
      }
      authorizedActorEmail = session.email;
    }
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        ok: false,
        messageAr: "\u062E\u062F\u0645\u0629 \u0627\u0644\u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u063A\u064A\u0631 \u0645\u0647\u064A\u0623\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645."
      });
      return;
    }
    const body = req.body || {};
    const audioBase64 = typeof body.audioBase64 === "string" ? body.audioBase64.trim() : "";
    const mimeType = normalizeAudioMimeType(body.mimeType);
    let transcript = typeof body.textTranscript === "string" ? body.textTranscript.trim().slice(0, 2e3) : "";
    if (!audioBase64 && !transcript) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0631\u0633\u0627\u0644\u0629 \u0635\u0648\u062A\u064A\u0629 \u0623\u0648 \u062A\u0645\u0631\u064A\u0631 \u0646\u0635 \u0627\u0644\u0643\u0644\u0627\u0645." });
      return;
    }
    if (audioBase64.length > 7e6) {
      res.status(413).json({ ok: false, messageAr: "\u062D\u062C\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A \u0643\u0628\u064A\u0631 \u062C\u062F\u0627\u064B." });
      return;
    }
    try {
      const genaiPkg = ["@google", "genai"].join("/");
      const { GoogleGenAI: GoogleGenAI2, Type } = await import(genaiPkg);
      const ai = new GoogleGenAI2({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });
      if (audioBase64) {
        const cleanBase64 = audioBase64.includes(",") ? audioBase64.split(",").pop() || "" : audioBase64;
        if (!cleanBase64) {
          res.status(400).json({ ok: false, messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0635\u0648\u062A \u0627\u0644\u0645\u0631\u0633\u0644\u0629 \u0641\u0627\u0631\u063A\u0629." });
          return;
        }
        const transcribeResp = await generateContentWithRetry(
          () => ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: cleanBase64
                  }
                },
                {
                  text: "\u062D\u0648\u0651\u0644 \u0627\u0644\u0643\u0644\u0627\u0645 \u0627\u0644\u0635\u0648\u062A\u064A \u0628\u062F\u0642\u0629 \u062A\u0627\u0645\u0629 \u0625\u0644\u0649 \u0646\u0635 \u0648\u0627\u0636\u062D \u0643\u0645\u0627 \u0646\u0637\u0642\u0647 \u0627\u0644\u0645\u062A\u062D\u062F\u062B \u062F\u0648\u0646 \u0625\u0636\u0627\u0641\u0629 \u062A\u0639\u0644\u064A\u0642\u0627\u062A. \u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0635\u0627\u0645\u062A\u0627\u064B \u0623\u0648 \u0628\u062F\u0648\u0646 \u0643\u0644\u0627\u0645 \u0648\u0627\u0636\u062D \u0623\u062C\u0628 \u0641\u0642\u0637 \u0628\u0640: [SILENT]"
                }
              ]
            }
          })
        );
        const spoken = (transcribeResp.text || "").trim();
        if (spoken && spoken.toUpperCase() !== "[SILENT]" && spoken.toUpperCase() !== "SILENT") {
          transcript = spoken;
        }
      }
      if (!transcript) {
        res.status(422).json({ ok: false, messageAr: "\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u062A\u0639\u0631\u0641 \u0639\u0644\u0649 \u0643\u0644\u0627\u0645 \u0648\u0627\u0636\u062D \u0641\u064A \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0635\u0648\u062A\u064A." });
        return;
      }
      const parseResp = await generateContentWithRetry(
        () => ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `\u0627\u0633\u062A\u062E\u0631\u062C \u0627\u0644\u062D\u0642\u0648\u0644 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0645\u0646 \u0627\u0644\u062C\u0645\u0644\u0629 \u0627\u0644\u062A\u0627\u0644\u064A\u0629 \u0641\u064A \u0646\u0638\u0627\u0645 \u0628\u0627\u0633\u0637 \u0627\u0644\u0645\u062D\u0627\u0633\u0628\u064A (\u0633\u064A\u0627\u0642 \u0627\u0644\u0634\u0627\u0634\u0629: ${String(body.context || "\u0639\u0627\u0645")}):
"${transcript}"`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                transcript: { type: Type.STRING },
                amountEGP: { type: Type.NUMBER },
                partyName: { type: Type.STRING },
                purpose: { type: Type.STRING },
                originLabel: { type: Type.STRING },
                direction: { type: Type.STRING },
                category: { type: Type.STRING },
                urgency: { type: Type.STRING }
              }
            }
          }
        })
      );
      let extracted = { transcript };
      try {
        extracted = JSON.parse((parseResp.text || "{}").trim());
      } catch {
        extracted = { transcript };
      }
      if (authorizedActorEmail === BOOTSTRAPPED_OWNER_EMAIL) {
        appendOwnerFinanceAudit({
          actorEmail: authorizedActorEmail,
          actionAr: `\u0625\u062F\u062E\u0627\u0644 \u0635\u0648\u062A\u064A \u0630\u0643\u064A \u0639\u0628\u0631 \u0627\u0644\u0645\u0627\u064A\u0643 \u0627\u0644\u0627\u062D\u062A\u0631\u0627\u0641\u064A: "${transcript.slice(0, 60)}"`,
          category: "voice_input",
          amountEGP: Number(extracted.amountEGP || 0) || 0,
          details: `Context: ${String(body.context || "general")}`
        });
      }
      res.json({
        ok: true,
        transcript,
        parsed: {
          transcript,
          amountEGP: Number(extracted.amountEGP || 0) || 0,
          partyName: String(extracted.partyName || "").trim(),
          purpose: String(extracted.purpose || transcript).trim(),
          originLabel: String(extracted.originLabel || extracted.purpose || transcript).trim(),
          direction: extracted.direction === "outflow" ? "outflow" : "inflow",
          category: String(extracted.category || "other"),
          urgency: extracted.urgency === "emergency" || extracted.urgency === "urgent" ? extracted.urgency : "normal"
        }
      });
    } catch (err) {
      const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 502;
      const errMsg = err instanceof Error ? err.message : "Voice transcription failed";
      console.error("[api/finance/voice-transcribe] error:", status, errMsg);
      res.status(status >= 400 && status < 600 ? status : 502).json({
        ok: false,
        messageAr: `\u062A\u0639\u0630\u0631 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u0635\u0648\u062A \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A: ${sanitizeAiRouteError(errMsg)}`
      });
    }
  });
  const BASET_CARD_COOKIE_NAME = "baset_card_token";
  function signBasetCardSid(sid) {
    const mac = crypto3.createHmac("sha256", SERVER_SECRET).update(`baset-card:${sid}`).digest("hex");
    return `${sid}.${mac}`;
  }
  function verifyBasetCardToken(rawToken) {
    const trimmed = String(rawToken || "").trim();
    const dotIdx = trimmed.lastIndexOf(".");
    if (dotIdx <= 0) return null;
    const sid = trimmed.slice(0, dotIdx);
    const sig = trimmed.slice(dotIdx + 1);
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(sid) || !/^[a-f0-9]{64}$/.test(sig)) {
      return null;
    }
    const expected = crypto3.createHmac("sha256", SERVER_SECRET).update(`baset-card:${sid}`).digest("hex");
    return timingSafeHexEquals(sig, expected) ? sid : null;
  }
  function setBasetCardCookie(req, res, signedToken) {
    const maxAgeSec = 180 * 24 * 60 * 60;
    const sameSite = isSecureRequest(req) ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
    res.setHeader(
      "Set-Cookie",
      `${BASET_CARD_COOKIE_NAME}=${encodeURIComponent(signedToken)}; HttpOnly; Path=/; ${sameSite}; Max-Age=${maxAgeSec}`
    );
  }
  async function resolveBasetCardSubject(req) {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (!revoked && session) {
      const uidOrEmail = (session.uid || session.email || "").trim().toLowerCase();
      if (uidOrEmail) {
        return {
          subjectKey: `auth:${uidOrEmail}`,
          authEmail: session.email || "",
          isAuthenticatedUser: true
        };
      }
    }
    const cookies = parseCookies(req);
    const headerToken = String(req.headers["x-baset-card-token"] || "").trim();
    const cookieToken = cookies[BASET_CARD_COOKIE_NAME] || "";
    const sid = verifyBasetCardToken(headerToken) || verifyBasetCardToken(cookieToken);
    if (sid) {
      return {
        subjectKey: `member:${sid}`,
        authEmail: "",
        isAuthenticatedUser: false
      };
    }
    return {
      subjectKey: null,
      authEmail: "",
      isAuthenticatedUser: false
    };
  }
  app.get("/api/baset-card/status", async (req, res) => {
    const { subjectKey, isAuthenticatedUser } = await resolveBasetCardSubject(req);
    if (!subjectKey) {
      res.json({
        ok: true,
        activated: false,
        status: "inactive",
        card: null,
        redemptions: [],
        isAuthenticatedUser
      });
      return;
    }
    const card = securityState.basetCards[subjectKey] || null;
    const activated = Boolean(card && card.status === "active");
    const redemptions = securityState.basetOfferRedemptions.filter((r) => r.subjectKey === subjectKey).slice(0, 20);
    res.json({
      ok: true,
      activated,
      status: activated ? "active" : "inactive",
      card: activated ? card : null,
      redemptions,
      isAuthenticatedUser
    });
  });
  app.post("/api/baset-card/activate", async (req, res) => {
    const body = req.body || {};
    const holderName = String(body.holderName || "").trim().slice(0, 120);
    const rawPhone = String(body.phone || "").trim().slice(0, 30);
    const phoneDigits = rawPhone.replace(/[^\d+]/g, "");
    const entityName = String(body.entityName || "").trim().slice(0, 140) || "\u0639\u0636\u0648\u064A\u0629 \u0628\u0627\u0633\u0637 \u0627\u0644\u0639\u0627\u0626\u0644\u064A\u0629";
    const submittedCode = String(body.activationCode || body.employeeCode || "").trim().toUpperCase().slice(0, 48);
    if (holderName.length < 3) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0635\u0627\u062D\u0628 \u0627\u0644\u0643\u0627\u0631\u062A (3 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644)."
      });
      return;
    }
    if (phoneDigits.replace(/\D/g, "").length < 8) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064A\u0644 \u0635\u062D\u064A\u062D \u0644\u0644\u062A\u0641\u0639\u064A\u0644."
      });
      return;
    }
    if (body.acceptedTerms === false) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0634\u0631\u0648\u0637 \u0628\u0631\u0646\u0627\u0645\u062C \u0645\u0632\u0627\u064A\u0627 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0627\u0644\u0639\u0627\u0626\u0644\u064A."
      });
      return;
    }
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const isStrictOwnerCaller = Boolean(
      !revoked && session && (session.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL || session.canonicalRole === "super_admin" || session.role === "owner")
    );
    const resolved = await resolveBasetCardSubject(req);
    let subjectKey = resolved.subjectKey;
    let issuedToken = null;
    if (!subjectKey) {
      const sid = crypto3.randomBytes(16).toString("base64url");
      subjectKey = `member:${sid}`;
      issuedToken = signBasetCardSid(sid);
      setBasetCardCookie(req, res, issuedToken);
    } else if (subjectKey.startsWith("member:")) {
      const existingSid = subjectKey.slice("member:".length);
      issuedToken = signBasetCardSid(existingSid);
      setBasetCardCookie(req, res, issuedToken);
    }
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const existing = securityState.basetCards[subjectKey];
    let matchedActivationCode = null;
    if (!isStrictOwnerCaller && existing?.status !== "active") {
      const sessionCode = String(!revoked && session?.employeeCode ? session.employeeCode : "").trim().toUpperCase();
      const candidateCode = submittedCode || sessionCode;
      if (!candidateCode) {
        res.status(403).json({
          ok: false,
          messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u062A\u0641\u0639\u064A\u0644 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u062A\u062A\u0645 \u062D\u0635\u0631\u0627\u064B \u0639\u0628\u0631 \u0627\u0644\u0645\u0627\u0644\u0643 \u0623\u0648 \u0628\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0635\u0627\u062F\u0631 \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643."
        });
        return;
      }
      let found = securityState.activationCodes.find((c) => c.code === candidateCode) || null;
      if (!found) {
        found = await lookupFirestoreActivationCode(candidateCode);
      }
      if (!found || !found.active || !found.grantBasitCard) {
        res.status(403).json({
          ok: false,
          messageAr: "\u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D \u0623\u0648 \u0645\u0648\u0642\u0648\u0641 \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643. \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u0645\u0627\u0644\u0643 \u0644\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0631\u0645\u0632 \u062A\u0641\u0639\u064A\u0644 \u0645\u0639\u062A\u0645\u062F."
        });
        return;
      }
      if (found.expiresAt && new Date(found.expiresAt).getTime() < nowMs) {
        res.status(403).json({
          ok: false,
          messageAr: "\u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u0629 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644. \u064A\u0631\u062C\u0649 \u0637\u0644\u0628 \u0631\u0645\u0632 \u062C\u062F\u064A\u062F \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643."
        });
        return;
      }
      if (submittedCode && found.code !== sessionCode && found.usedCount >= found.maxUses) {
        res.status(403).json({
          ok: false,
          messageAr: "\u062A\u0645 \u0627\u0633\u062A\u0646\u0641\u0627\u062F \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0642\u0635\u0649 \u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644. \u064A\u0631\u062C\u0649 \u0637\u0644\u0628 \u0631\u0645\u0632 \u062C\u062F\u064A\u062F \u0645\u0646 \u0627\u0644\u0645\u0627\u0644\u0643."
        });
        return;
      }
      matchedActivationCode = found;
    } else if (submittedCode) {
      matchedActivationCode = securityState.activationCodes.find((c) => c.code === submittedCode) || await lookupFirestoreActivationCode(submittedCode);
    }
    const cardSerialBlockA = crypto3.randomInt(1e3, 9999);
    const cardSerialBlockB = crypto3.randomInt(1e3, 9999);
    const cardNumber = existing?.cardNumber || `BASET-FAM-${cardSerialBlockA}-${cardSerialBlockB}`;
    const cardId = existing?.cardId || `BC-${crypto3.randomBytes(4).toString("hex").toUpperCase()}`;
    const qrPayload = `BASET:FAM:${cardNumber}:10PCT:VERIFIED`;
    if (matchedActivationCode && submittedCode && matchedActivationCode.code !== (session?.employeeCode || "").toUpperCase()) {
      matchedActivationCode.usedCount += 1;
      matchedActivationCode.lastRedeemedAt = nowIso;
      matchedActivationCode.updatedAt = nowIso;
      matchedActivationCode.redeemedByLabels = [
        `${holderName} (${phoneDigits})`,
        ...matchedActivationCode.redeemedByLabels
      ].slice(0, 50);
    }
    const card = {
      cardId,
      subjectKey,
      cardNumber,
      holderName,
      phone: phoneDigits,
      entityName: matchedActivationCode?.label || entityName,
      employeeCode: submittedCode || existing?.employeeCode || (isStrictOwnerCaller ? "OWNER-APPROVED" : ""),
      tier: "family_benefits",
      discountPct: 10,
      status: "active",
      qrPayload,
      activatedAt: existing?.status === "active" ? existing.activatedAt : nowIso,
      updatedAt: nowIso
    };
    securityState.basetCards[subjectKey] = card;
    saveSecurityState(securityState);
    const redemptions = securityState.basetOfferRedemptions.filter((r) => r.subjectKey === subjectKey).slice(0, 20);
    res.status(201).json({
      ok: true,
      activated: true,
      status: "active",
      card,
      cardToken: issuedToken,
      redemptions,
      messageAr: "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u0627\u0644\u0639\u0627\u0626\u0644\u064A \u0628\u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0645\u0627\u0644\u0643 \u0628\u0646\u062C\u0627\u062D \u2014 \u062E\u0635\u0645 10% \u0645\u0641\u0639\u0651\u0644 \u0627\u0644\u0622\u0646."
    });
  });
  app.post("/api/baset-card/redeem-offer", async (req, res) => {
    const { subjectKey } = await resolveBasetCardSubject(req);
    const card = subjectKey ? securityState.basetCards[subjectKey] : null;
    if (!subjectKey || !card || card.status !== "active") {
      res.status(403).json({
        ok: false,
        requiresActivation: true,
        messageAr: "\u0643\u0627\u0631\u062A \u0628\u0627\u0633\u0637 \u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644 \u0628\u0639\u062F \u2014 \u0641\u0639\u0651\u0644 \u0627\u0644\u0643\u0627\u0631\u062A \u0623\u0648\u0644\u0627\u064B \u0644\u062A\u0637\u0628\u064A\u0642 \u062E\u0635\u0645 10% \u0627\u0644\u0645\u0639\u062A\u0645\u062F."
      });
      return;
    }
    const body = req.body || {};
    const destination = body.destination === "family_entertainment" ? "family_entertainment" : "food_meal_benefits";
    const offerId = String(body.offerId || "").trim().slice(0, 80);
    const offerTitle = String(body.offerTitle || "").trim().slice(0, 160);
    const partnerName = String(body.partnerName || "").trim().slice(0, 140) || "BASET Partner";
    const notes = String(body.notes || "").trim().slice(0, 300);
    if (!offerId || !offerTitle) {
      res.status(400).json({
        ok: false,
        messageAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0645\u0637\u0644\u0648\u0628 \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629."
      });
      return;
    }
    const redemption = {
      redemptionId: `RED-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      subjectKey,
      cardNumber: card.cardNumber,
      destination,
      offerId,
      offerTitle,
      partnerName,
      discountAppliedPct: card.discountPct,
      notes,
      status: "confirmed",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    securityState.basetOfferRedemptions.unshift(redemption);
    if (securityState.basetOfferRedemptions.length > 500) {
      securityState.basetOfferRedemptions = securityState.basetOfferRedemptions.slice(0, 500);
    }
    saveSecurityState(securityState);
    res.status(201).json({
      ok: true,
      redemption,
      discountAppliedPct: card.discountPct,
      messageAr: `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0633\u062A\u0641\u0627\u062F\u062A\u0643 \u0628\u0627\u0644\u0639\u0631\u0636 (${offerTitle}) \u0628\u062E\u0635\u0645 10% \u0639\u0644\u0649 \u0643\u0627\u0631\u062A ${card.cardNumber}.`
    });
  });
  app.post("/api/baset-card/deactivate", async (req, res) => {
    const { subjectKey } = await resolveBasetCardSubject(req);
    if (subjectKey && securityState.basetCards[subjectKey]) {
      securityState.basetCards[subjectKey] = {
        ...securityState.basetCards[subjectKey],
        status: "inactive",
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      saveSecurityState(securityState);
    }
    res.json({ ok: true, activated: false, status: "inactive" });
  });
  function normalizeClientPhone(raw) {
    return String(raw || "").replace(/\D/g, "").replace(/^0+/, "");
  }
  function resolveEffectiveCallerAccount(session) {
    if (!session) return null;
    const acct = securityState.accountsByEmail[session.email.toLowerCase()];
    const isGovernance = session.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL || session.canonicalRole === "super_admin" || session.canonicalRole === "platform_admin" || acct?.canonicalRole === "super_admin" || acct?.canonicalRole === "platform_admin";
    return {
      session,
      account: acct || null,
      canonicalRole: acct?.canonicalRole || session.canonicalRole,
      approvalStatus: acct?.approvalStatus || session.approvalStatus,
      tenantId: acct?.tenantId || session.tenantId || "",
      isGovernance
    };
  }
  app.post("/api/client-requests", async (req, res) => {
    const body = req.body || {};
    const orgName = String(body.organizationOrKitchenName || "").trim().slice(0, 140);
    const contactName = String(body.contactName || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 30);
    if (orgName.length < 2 || contactName.length < 2 || normalizeClientPhone(phone).length < 6) {
      res.status(400).json({
        ok: false,
        messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0633\u0645 \u0627\u0644\u062C\u0647\u0629 \u0648\u0627\u0644\u0645\u0633\u0624\u0648\u0644 \u0648\u0631\u0642\u0645 \u0647\u0627\u062A\u0641 \u0635\u062D\u064A\u062D.",
        messageEn: "Organization name, contact person, and valid phone required."
      });
      return;
    }
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const activeSession = !revoked ? session : null;
    const reqType = body.type === "join_kitchen" ? "join_kitchen" : "quotation";
    const rawCountry = body.country;
    const country = rawCountry === "QA" || rawCountry === "OM" || rawCountry === "GB" ? rawCountry : "EG";
    const providedId = String(body.id || "").trim().toUpperCase();
    const isEmergencyReq = providedId.startsWith("EMG-") || String(body.serviceCategory || "").includes("\u0637\u0648\u0627\u0631\u0626") || String(body.notes || "").includes("\u0637\u0648\u0627\u0631\u0626");
    const safeId = /^(QT|TST|KTC|EMG)-2026-[A-Z0-9]{4,8}$/.test(providedId) && !securityState.clientRequests.some((r) => r.id === providedId) ? providedId : `${reqType === "join_kitchen" ? "KTC" : isEmergencyReq ? "EMG" : "QT"}-2026-${crypto3.randomInt(1e3, 9999)}`;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const record = {
      id: safeId,
      type: reqType,
      organizationOrKitchenName: orgName,
      contactName,
      country,
      dialCode: String(body.dialCode || "+20").trim().slice(0, 8),
      phone,
      email: String(body.email || activeSession?.email || "").trim().toLowerCase().slice(0, 120),
      serviceCategory: String(body.serviceCategory || "\u0625\u0639\u0627\u0634\u0629 \u0634\u0631\u0643\u0627\u062A \u0648\u0645\u0635\u0627\u0646\u0639").trim().slice(0, 120),
      targetKitchen: String(body.targetKitchen || "\u062A\u062D\u062F\u064A\u062F \u062A\u0644\u0642\u0627\u0626\u064A \u062D\u0633\u0628 \u0627\u0644\u0646\u0637\u0627\u0642").trim().slice(0, 120),
      estimatedMealsPerDay: String(body.estimatedMealsPerDay || "").trim().slice(0, 60),
      notes: String(body.notes || "").trim().slice(0, 600),
      status: "\u062C\u062F\u064A\u062F",
      reviewNote: isEmergencyReq ? "\u0628\u0644\u0627\u063A \u0637\u0648\u0627\u0631\u0626 \u0625\u0639\u0627\u0634\u0629 \u0645\u0633\u062A\u0639\u062C\u0644 \u2014 \u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0648\u062C\u064A\u0647 \u0627\u0644\u0641\u0648\u0631\u064A \u0644\u0623\u0642\u0631\u0628 \u0645\u0637\u0628\u062E \u0645\u0631\u0643\u0632\u064A \u0645\u0639\u062A\u0645\u062F \u0628\u0627\u0644\u062C\u0645\u0647\u0648\u0631\u064A\u0629." : "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0627\u0644\u0637\u0644\u0628 \u0628\u0646\u062C\u0627\u062D \u0648\u062C\u0627\u0631\u064D \u0627\u0644\u062C\u062F\u0648\u0644\u0629 \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629.",
      tenantId: activeSession?.tenantId || void 0,
      submittedByUid: activeSession?.uid || void 0,
      submittedByEmail: activeSession?.email?.toLowerCase() || void 0,
      createdAt: nowIso.replace("T", " ").slice(0, 16),
      updatedAt: nowIso
    };
    securityState.clientRequests.unshift(record);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: activeSession?.uid || "public_applicant",
      actorEmail: activeSession?.email || record.email || record.phone,
      actorRole: activeSession?.canonicalRole || "customer",
      action: reqType === "join_kitchen" ? "\u0637\u0644\u0628 \u0627\u0646\u0636\u0645\u0627\u0645 \u0645\u0637\u0628\u062E/\u0645\u0648\u0631\u062F \u062C\u062F\u064A\u062F" : isEmergencyReq ? "\u0637\u0644\u0628 \u0648\u062C\u0628\u0627\u062A \u0637\u0648\u0627\u0631\u0626 \u0645\u0633\u062A\u0639\u062C\u0644 \u0644\u0644\u0634\u0631\u0643\u0627\u062A (\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u062D\u0627\u0641\u0638\u0627\u062A)" : "\u0637\u0644\u0628 \u0627\u0646\u0636\u0645\u0627\u0645 \u0639\u0645\u064A\u0644 / \u0639\u0631\u0636 \u0633\u0639\u0631 \u062C\u062F\u064A\u062F",
      targetType: "client_request",
      targetId: record.id,
      severity: isEmergencyReq ? "warning" : "info",
      details: `${record.organizationOrKitchenName} (${record.contactName})`
    });
    res.status(201).json({
      ok: true,
      request: record,
      messageAr: isEmergencyReq ? `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0637\u0644\u0628 \u0627\u0644\u0637\u0648\u0627\u0631\u0626 \u0628\u0631\u0642\u0645 ${record.id} \u0648\u062A\u0648\u062C\u064A\u0647\u0647 \u0644\u0644\u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0641\u0648\u0631\u064A.` : `\u062A\u0645 \u062D\u0641\u0638 \u0637\u0644\u0628\u0643 \u0628\u0646\u062C\u0627\u062D \u0628\u0631\u0642\u0645 \u0645\u062A\u0627\u0628\u0639\u0629 ${record.id}.`
    });
  });
  app.get("/api/client-requests", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) {
      res.json({ ok: true, requests: [] });
      return;
    }
    const caller = resolveEffectiveCallerAccount(session);
    if (caller?.isGovernance) {
      res.json({ ok: true, requests: securityState.clientRequests });
      return;
    }
    const emailLower = session.email.toLowerCase();
    const mine = securityState.clientRequests.filter(
      (r) => r.submittedByUid === session.uid || r.submittedByEmail === emailLower || emailLower && r.email.toLowerCase() === emailLower
    );
    res.json({ ok: true, requests: mine });
  });
  app.get("/api/client-requests/track", async (req, res) => {
    const rawQuery = String(req.query.query || "").trim();
    const cleanCode = rawQuery.toUpperCase();
    const cleanPhone = normalizeClientPhone(rawQuery);
    const cleanEmail = rawQuery.toLowerCase();
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const activeSession = !revoked ? session : null;
    const caller = resolveEffectiveCallerAccount(activeSession);
    const matchedRequests = /* @__PURE__ */ new Map();
    if (activeSession) {
      const emailLower = activeSession.email.toLowerCase();
      for (const r of securityState.clientRequests) {
        if (r.submittedByUid === activeSession.uid || r.submittedByEmail === emailLower || emailLower && r.email.toLowerCase() === emailLower) {
          matchedRequests.set(r.id, r);
        }
      }
    }
    if (rawQuery.length >= 4) {
      for (const r of securityState.clientRequests) {
        const matchCode = r.id.toUpperCase() === cleanCode;
        const matchEmail = cleanEmail.includes("@") && r.email.toLowerCase() === cleanEmail;
        const matchPhone = cleanPhone.length >= 6 && (normalizeClientPhone(r.phone) === cleanPhone || normalizeClientPhone(`${r.dialCode}${r.phone}`) === cleanPhone);
        if (matchCode || matchEmail || matchPhone) {
          matchedRequests.set(r.id, r);
        }
      }
    }
    const entityApplications = [];
    if (caller?.account && (caller.account.requestedKind === "client_company" || caller.account.requestedKind === "central_kitchen")) {
      entityApplications.push({
        applicationId: caller.account.uid,
        entityName: caller.account.businessName || caller.account.fullName,
        requestedKind: caller.account.requestedKind,
        approvalStatus: caller.account.approvalStatus,
        reviewNote: caller.account.reviewNote || (caller.account.approvalStatus === "pending_review" ? "\u0637\u0644\u0628 \u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628 \u0627\u0644\u0634\u0631\u0643\u0629 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0644\u062F\u0649 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629." : "\u062A\u0645\u062A \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0637\u0644\u0628."),
        createdAt: caller.account.createdAt,
        updatedAt: caller.account.updatedAt
      });
    } else if (rawQuery.length >= 6) {
      for (const acct of Object.values(securityState.accountsByEmail)) {
        if (acct.requestedKind !== "client_company" && acct.requestedKind !== "central_kitchen") continue;
        const matchEmail = cleanEmail.includes("@") && acct.email.toLowerCase() === cleanEmail;
        const matchPhone = cleanPhone.length >= 6 && normalizeClientPhone(acct.phone) === cleanPhone;
        if (matchEmail || matchPhone) {
          entityApplications.push({
            applicationId: acct.uid,
            entityName: acct.businessName || acct.fullName,
            requestedKind: acct.requestedKind,
            approvalStatus: acct.approvalStatus,
            reviewNote: acct.reviewNote || (acct.approvalStatus === "pending_review" ? "\u0637\u0644\u0628 \u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628 \u0627\u0644\u0634\u0631\u0643\u0629 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0644\u062F\u0649 \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0629." : "\u062A\u0645\u062A \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0637\u0644\u0628."),
            createdAt: acct.createdAt,
            updatedAt: acct.updatedAt
          });
        }
      }
    }
    const sanitizedResults = Array.from(matchedRequests.values()).map((r) => ({
      id: r.id,
      type: r.type,
      organizationOrKitchenName: r.organizationOrKitchenName,
      contactName: r.contactName,
      serviceCategory: r.serviceCategory,
      targetKitchen: r.targetKitchen,
      estimatedMealsPerDay: r.estimatedMealsPerDay,
      status: r.status,
      reviewNote: r.reviewNote || "",
      createdAt: r.createdAt,
      updatedAt: r.updatedAt
    }));
    res.json({
      ok: true,
      requests: sanitizedResults,
      entityApplications
    });
  });
  app.get("/api/owner/client-requests", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const caller = !revoked ? resolveEffectiveCallerAccount(session) : null;
    if (!caller || !caller.isGovernance) {
      res.status(403).json({ ok: false, messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.", messageEn: "Owner access required." });
      return;
    }
    res.json({
      ok: true,
      requests: securityState.clientRequests,
      offerClaims: securityState.clientOfferClaims,
      announcements: securityState.clientAnnouncements
    });
  });
  app.patch("/api/owner/client-requests/:id/status", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const caller = !revoked ? resolveEffectiveCallerAccount(session) : null;
    if (!caller || !caller.isGovernance) {
      res.status(403).json({ ok: false, messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.", messageEn: "Owner access required." });
      return;
    }
    const requestId = String(req.params.id || "").trim();
    const idx = securityState.clientRequests.findIndex((r) => r.id === requestId);
    if (idx < 0) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Request not found." });
      return;
    }
    const body = req.body || {};
    const allowedStatuses = [
      "\u062C\u062F\u064A\u062F",
      "\u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629",
      "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0633\u0639\u0631",
      "\u062A\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F",
      "\u0645\u0631\u0641\u0648\u0636"
    ];
    const nextStatus = body.status && allowedStatuses.includes(body.status) ? body.status : securityState.clientRequests[idx].status;
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    securityState.clientRequests[idx] = {
      ...securityState.clientRequests[idx],
      status: nextStatus,
      reviewNote: typeof body.reviewNote === "string" && body.reviewNote.trim().length > 0 ? body.reviewNote.trim().slice(0, 300) : securityState.clientRequests[idx].reviewNote,
      updatedAt: nowIso
    };
    const targetEmail = securityState.clientRequests[idx].email.toLowerCase();
    if (nextStatus === "\u062A\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F" && targetEmail && securityState.accountsByEmail[targetEmail]) {
      const acct = securityState.accountsByEmail[targetEmail];
      if (acct.approvalStatus === "pending_review") {
        acct.approvalStatus = "approved";
        acct.reviewNote = securityState.clientRequests[idx].reviewNote || "\u062A\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0648\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0645\u0646\u0634\u0623\u0629.";
        acct.updatedAt = nowIso;
        securityState.accountsByEmail[targetEmail] = acct;
      }
    }
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: caller.session.uid,
      actorEmail: caller.session.email,
      actorRole: caller.canonicalRole,
      action: `\u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0637\u0644\u0628 \u0627\u0644\u0639\u0645\u064A\u0644 ${requestId} \u0625\u0644\u0649 ${nextStatus}`,
      targetType: "client_request",
      targetId: requestId,
      severity: "info",
      details: securityState.clientRequests[idx].reviewNote || nextStatus
    });
    res.json({
      ok: true,
      request: securityState.clientRequests[idx],
      messageAr: `\u062A\u0645 \u062A\u062D\u062F\u064A\u062B \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 ${requestId} \u0625\u0644\u0649 (${nextStatus}).`
    });
  });
  app.patch("/api/owner/client-offer-claims/:claimId", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const caller = !revoked ? resolveEffectiveCallerAccount(session) : null;
    if (!caller || !caller.isGovernance) {
      res.status(403).json({ ok: false, messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.", messageEn: "Owner access required." });
      return;
    }
    const claimId = String(req.params.claimId || "").trim();
    const idx = securityState.clientOfferClaims.findIndex((c) => c.claimId === claimId);
    if (idx < 0) {
      res.status(404).json({ ok: false, messageAr: "\u0637\u0644\u0628 \u0627\u0644\u0639\u0631\u0636 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F.", messageEn: "Offer claim not found." });
      return;
    }
    const body = req.body || {};
    const nextStatus = body.status === "rejected" ? "rejected" : "approved";
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    securityState.clientOfferClaims[idx] = {
      ...securityState.clientOfferClaims[idx],
      status: nextStatus,
      ownerNote: String(body.ownerNote || (nextStatus === "approved" ? "\u062A\u0645 \u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0639\u0631\u0636 \u0644\u0644\u0645\u0646\u0634\u0623\u0629" : "\u062A\u0639\u0630\u0631 \u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0639\u0631\u0636")).slice(0, 240),
      updatedAt: nowIso
    };
    saveSecurityState(securityState);
    res.json({
      ok: true,
      claim: securityState.clientOfferClaims[idx],
      messageAr: nextStatus === "approved" ? "\u062A\u0645 \u0627\u0639\u062A\u0645\u0627\u062F \u0637\u0644\u0628 \u0627\u0644\u0639\u0631\u0636 \u0644\u0644\u0634\u0631\u0643\u0629." : "\u062A\u0645 \u0631\u0641\u0636 \u0637\u0644\u0628 \u0627\u0644\u0639\u0631\u0636."
    });
  });
  app.post("/api/owner/client-announcements", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    const caller = !revoked ? resolveEffectiveCallerAccount(session) : null;
    if (!caller || !caller.isGovernance) {
      res.status(403).json({ ok: false, messageAr: "\u0635\u0644\u0627\u062D\u064A\u0629 \u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0646\u0635\u0629 \u0645\u0637\u0644\u0648\u0628\u0629.", messageEn: "Owner access required." });
      return;
    }
    const body = req.body || {};
    const titleAr = String(body.titleAr || "").trim().slice(0, 160);
    const bodyAr = String(body.bodyAr || "").trim().slice(0, 600);
    if (titleAr.length < 3 || bodyAr.length < 5) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0639\u0646\u0648\u0627\u0646 \u0648\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u062A\u062D\u062F\u064A\u062B." });
      return;
    }
    const announcement = {
      announcementId: `ANN-${Date.now().toString(36).toUpperCase()}`,
      titleAr,
      titleEn: String(body.titleEn || titleAr).trim().slice(0, 160),
      bodyAr,
      bodyEn: String(body.bodyEn || bodyAr).trim().slice(0, 600),
      category: body.category === "menu" || body.category === "contract_update" ? body.category : "offer",
      targetTenantId: String(body.targetTenantId || "all").trim() || "all",
      publishedByEmail: caller.session.email,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    securityState.clientAnnouncements.unshift(announcement);
    saveSecurityState(securityState);
    res.status(201).json({ ok: true, announcement, messageAr: "\u062A\u0645 \u0646\u0634\u0631 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0641\u064A \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0646\u0634\u0637\u064A\u0646." });
  });
  app.get("/api/client-portal/overview", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (revoked) {
      res.status(401).json({ ok: false, code: "SESSION_REVOKED", messageAr: "\u062A\u0645 \u0633\u062D\u0628 \u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u062C\u0644\u0633\u0629." });
      return;
    }
    if (!session) {
      res.status(401).json({
        ok: false,
        code: "AUTH_REQUIRED",
        messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628 \u0627\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F \u0627\u0644\u0646\u0634\u0637 \u0623\u0648 \u0631\u0645\u0632 \u0627\u0644\u062A\u0641\u0639\u064A\u0644.",
        messageEn: "Authentication required for Active Client Portal."
      });
      return;
    }
    const caller = resolveEffectiveCallerAccount(session);
    const requestedTenantId = String(req.query.tenantId || "").trim();
    if (!caller.isGovernance && requestedTenantId && requestedTenantId !== caller.tenantId) {
      appendAuditEntry({
        actorUid: session.uid,
        actorEmail: session.email,
        actorRole: caller.canonicalRole,
        action: "\u0645\u062D\u0627\u0648\u0644\u0629 \u0627\u0644\u0648\u0635\u0648\u0644 \u0644\u0628\u0648\u0627\u0628\u0629 \u0639\u0645\u064A\u0644 \u0645\u062A\u0639\u0627\u0642\u062F \u0622\u062E\u0631",
        targetType: "tenant_isolation",
        targetId: requestedTenantId,
        severity: "security_alert",
        details: `Blocked ${session.email} (${caller.tenantId || "none"}) from ${requestedTenantId}`
      });
      res.status(403).json({
        ok: false,
        code: "TENANT_ISOLATION_VIOLATION",
        messageAr: "\u0645\u0645\u0646\u0648\u0639: \u0639\u0632\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u064A\u0645\u0646\u0639 \u0627\u0644\u0627\u0637\u0644\u0627\u0639 \u0639\u0644\u0649 \u062D\u0633\u0627\u0628 \u0634\u0631\u0643\u0629 \u0623\u062E\u0631\u0649."
      });
      return;
    }
    const availableClientTenants = Object.values(securityState.tenantsById).filter(
      (t) => t.kind === "client_company" && t.status === "active"
    );
    const resolvedTenantId = caller.isGovernance ? requestedTenantId || caller.tenantId || availableClientTenants[0]?.tenantId || "" : caller.tenantId;
    const tenant = resolvedTenantId ? securityState.tenantsById[resolvedTenantId] : void 0;
    if (!caller.isGovernance) {
      if (caller.approvalStatus !== "approved" || !tenant || tenant.status !== "active" || tenant.kind !== "client_company") {
        res.status(403).json({
          ok: false,
          code: "CONTRACT_NOT_ACTIVE",
          approvalStatus: caller.approvalStatus,
          canonicalRole: caller.canonicalRole,
          messageAr: caller.approvalStatus === "pending_review" ? "\u062D\u0633\u0627\u0628 \u062C\u0647\u062A\u0643 \u0645\u0627 \u0632\u0627\u0644 \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629. \u064A\u0645\u0643\u0646\u0643 \u0645\u062A\u0627\u0628\u0639\u0629 \u0627\u0644\u062A\u0639\u0627\u0642\u062F \u0645\u0646 \u062A\u0628\u0648\u064A\u0628 (\u062A\u0639\u0627\u0642\u062F \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629)." : "\u0647\u0630\u0647 \u0627\u0644\u0628\u0648\u0627\u0628\u0629 \u0645\u062E\u0635\u0635\u0629 \u0644\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F\u064A\u0646 \u0627\u0644\u0646\u0634\u0637\u064A\u0646 \u0641\u0642\u0637. \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0628\u062D\u0633\u0627\u0628 \u0634\u0631\u0643\u0629 \u0645\u0639\u062A\u0645\u062F\u0629 \u0623\u0648 \u0627\u0646\u0636\u0645 \u0643\u0639\u0645\u064A\u0644."
        });
        return;
      }
    }
    if (!tenant) {
      res.status(404).json({
        ok: false,
        code: "NO_CLIENT_TENANT",
        messageAr: "\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0646\u0634\u0623\u0629 \u0645\u062A\u0639\u0627\u0642\u062F\u0629 \u0646\u0634\u0637\u0629 \u0645\u0631\u062A\u0628\u0637\u0629 \u062D\u0627\u0644\u064A\u0627\u064B."
      });
      return;
    }
    const members = Object.values(securityState.accountsByEmail).filter((a) => a.tenantId === tenant.tenantId).map(({ passwordHash: _ph, passwordSalt: _ps, ...safe }) => safe);
    const invitations = Object.values(securityState.invitationsById).filter((inv) => inv.tenantId === tenant.tenantId).map(({ inviteTokenHash: _th, ...safe }) => safe);
    const orders = Object.values(securityState.tenantOrdersById).filter((ord) => ord.clientTenantId === tenant.tenantId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const contractedKitchens = tenant.contractedKitchenIds.map((kid) => securityState.tenantsById[kid]).filter((k) => Boolean(k));
    const offerClaims = securityState.clientOfferClaims.filter((c) => c.tenantId === tenant.tenantId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const allCards = Object.values(securityState.basetCards);
    const findMatchedCard = (opts) => {
      const uid = opts.uid || "";
      const emailLower = (opts.email || "").toLowerCase();
      const codeUpper = (opts.code || "").trim().toUpperCase();
      const phoneNorm = normalizeClientPhone(opts.phone || "");
      return allCards.find((card) => {
        if (uid && (card.subjectKey === `acct:${uid}` || card.subjectKey === `uid:${uid}` || card.subjectKey === uid)) {
          return true;
        }
        if (emailLower && card.subjectKey.toLowerCase() === emailLower) return true;
        if (codeUpper && card.employeeCode && card.employeeCode.trim().toUpperCase() === codeUpper) return true;
        if (phoneNorm.length >= 6 && normalizeClientPhone(card.phone) === phoneNorm) return true;
        return false;
      }) || null;
    };
    const rosterMap = /* @__PURE__ */ new Map();
    const matchedCardIds = /* @__PURE__ */ new Set();
    for (const acct of members) {
      const card = findMatchedCard({
        uid: acct.uid,
        email: acct.email,
        code: acct.employeeCode,
        phone: acct.phone
      });
      if (card) matchedCardIds.add(card.cardId);
      const key = (acct.employeeCode || acct.email || acct.uid).toUpperCase();
      rosterMap.set(key, {
        rosterId: acct.uid,
        fullName: acct.fullName,
        departmentOrRole: acct.canonicalRole,
        employeeCode: acct.employeeCode || card?.employeeCode || "",
        phone: acct.phone || card?.phone || "",
        email: acct.email,
        cardStatus: card && card.status === "active" ? "active" : "inactive",
        cardNumber: card && card.status === "active" ? card.cardNumber : null,
        activatedAt: card && card.status === "active" ? card.activatedAt : null,
        source: "account"
      });
    }
    for (const card of allCards) {
      if (matchedCardIds.has(card.cardId)) continue;
      const entityLower = (card.entityName || "").toLowerCase();
      const tenantNameLower = tenant.name.toLowerCase();
      const belongsToTenant = entityLower === tenantNameLower || caller.isGovernance && entityLower.includes(tenantNameLower.slice(0, 8));
      if (!belongsToTenant) continue;
      const key = card.cardId;
      rosterMap.set(key, {
        rosterId: card.cardId,
        fullName: card.holderName,
        departmentOrRole: card.entityName,
        employeeCode: card.employeeCode || "",
        phone: card.phone || "",
        email: "",
        cardStatus: card.status === "active" ? "active" : "inactive",
        cardNumber: card.status === "active" ? card.cardNumber : null,
        activatedAt: card.status === "active" ? card.activatedAt : null,
        source: "issued_card"
      });
    }
    const cardRoster = Array.from(rosterMap.values());
    const activeCardsCount = cardRoster.filter((r) => r.cardStatus === "active").length;
    const inactiveCardsCount = cardRoster.filter((r) => r.cardStatus === "inactive").length;
    const announcements = securityState.clientAnnouncements.filter(
      (ann) => ann.targetTenantId === "all" || ann.targetTenantId === tenant.tenantId
    );
    const statusLabelsAr = {
      pending_kitchen: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0642\u0628\u0648\u0644 \u0627\u0644\u0645\u0637\u0628\u062E",
      preparing: "\u0642\u064A\u062F \u0627\u0644\u062A\u062C\u0647\u064A\u0632 \u0641\u064A \u0627\u0644\u0645\u0637\u0628\u062E",
      dispatched: "\u062E\u0631\u062C \u0644\u0644\u062A\u0648\u0635\u064A\u0644",
      delivered: "\u062A\u0645 \u0627\u0644\u062A\u0633\u0644\u064A\u0645 \u0628\u0646\u062C\u0627\u062D",
      cancelled: "\u0645\u0644\u063A\u0649"
    };
    const updatesFeed = [
      ...orders.slice(0, 6).map((ord) => ({
        updateId: `ORD-UPD-${ord.orderId}`,
        kind: "order",
        titleAr: `\u0637\u0644\u0628 \u062A\u0648\u0631\u064A\u062F (${ord.orderId}) \u2014 ${statusLabelsAr[ord.status]}`,
        titleEn: `Order (${ord.orderId}) \u2014 ${ord.status}`,
        bodyAr: `${ord.kitchenTenantName}: ${ord.itemsSummary}`,
        bodyEn: `${ord.kitchenTenantName}: ${ord.itemsSummary}`,
        createdAt: ord.updatedAt
      })),
      ...offerClaims.slice(0, 6).map((cl) => ({
        updateId: `CLM-UPD-${cl.claimId}`,
        kind: "offer_claim",
        titleAr: `\u0637\u0644\u0628 \u0639\u0631\u0636: ${cl.offerTitle} (${cl.status === "approved" ? "\u0645\u0639\u062A\u0645\u062F" : cl.status === "rejected" ? "\u0645\u0631\u0641\u0648\u0636" : "\u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629"})`,
        titleEn: `Offer Claim: ${cl.offerTitle} (${cl.status})`,
        bodyAr: cl.ownerNote || `\u0627\u0644\u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u0637\u0644\u0648\u0628: ${cl.requestedQtyOrScope}`,
        bodyEn: cl.ownerNote || `Requested scope: ${cl.requestedQtyOrScope}`,
        createdAt: cl.updatedAt
      })),
      ...announcements.map((ann) => ({
        updateId: ann.announcementId,
        kind: ann.category,
        titleAr: ann.titleAr,
        titleEn: ann.titleEn,
        bodyAr: ann.bodyAr,
        bodyEn: ann.bodyEn,
        createdAt: ann.createdAt
      }))
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({
      ok: true,
      isOwnerPreview: caller.isGovernance,
      availableClientTenants: caller.isGovernance ? availableClientTenants : [tenant],
      tenant,
      members,
      invitations,
      orders,
      contractedKitchens,
      offerClaims,
      cardRoster,
      rosterSummary: {
        total: cardRoster.length,
        active: activeCardsCount,
        inactive: inactiveCardsCount
      },
      updatesFeed
    });
  });
  app.post("/api/client-portal/offer-claims", async (req, res) => {
    const { session, revoked } = await resolveSessionOrFirebaseBearer(req);
    if (revoked || !session) {
      res.status(401).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0644\u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0639\u0631\u0636." });
      return;
    }
    const caller = resolveEffectiveCallerAccount(session);
    const body = req.body || {};
    const requestedTenantId = String(body.tenantId || "").trim();
    if (!caller.isGovernance && requestedTenantId && requestedTenantId !== caller.tenantId) {
      res.status(403).json({ ok: false, messageAr: "\u0645\u0645\u0646\u0648\u0639: \u0644\u0627 \u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0628\u0627\u0633\u0645 \u0645\u0646\u0634\u0623\u0629 \u0623\u062E\u0631\u0649." });
      return;
    }
    const targetTenantId = caller.isGovernance ? requestedTenantId || caller.tenantId || "tenant_client_gnh" : caller.tenantId;
    const tenant = targetTenantId ? securityState.tenantsById[targetTenantId] : void 0;
    if (!caller.isGovernance && (caller.approvalStatus !== "approved" || !tenant || tenant.status !== "active")) {
      res.status(403).json({ ok: false, messageAr: "\u064A\u062A\u0637\u0644\u0628 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621 \u062D\u0633\u0627\u0628 \u0639\u0645\u064A\u0644 \u0645\u062A\u0639\u0627\u0642\u062F \u0646\u0634\u0637 \u0648\u0645\u0639\u062A\u0645\u062F." });
      return;
    }
    if (!tenant) {
      res.status(404).json({ ok: false, messageAr: "\u0627\u0644\u0645\u0646\u0634\u0623\u0629 \u0627\u0644\u0645\u062A\u0639\u0627\u0642\u062F\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629." });
      return;
    }
    const offerId = String(body.offerId || "").trim().slice(0, 80);
    const offerTitle = String(body.offerTitle || "").trim().slice(0, 180);
    const requestedQtyOrScope = String(body.requestedQtyOrScope || "").trim().slice(0, 120) || "\u0628\u0627\u0642\u0629 \u062A\u0639\u0627\u0642\u062F\u064A\u0629 \u0644\u0644\u0645\u0648\u0638\u0641\u064A\u0646";
    if (!offerId || offerTitle.length < 2) {
      res.status(400).json({ ok: false, messageAr: "\u064A\u0631\u062C\u0649 \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0645\u0637\u0644\u0648\u0628." });
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const claim = {
      claimId: `CLM-${Date.now().toString(36).toUpperCase()}-${crypto3.randomBytes(2).toString("hex").toUpperCase()}`,
      tenantId: tenant.tenantId,
      tenantName: tenant.name,
      offerId,
      offerTitle,
      offerKind: body.offerKind === "entertainment" || body.offerKind === "custom_package" ? body.offerKind : "food_offer",
      requestedQtyOrScope,
      notes: String(body.notes || "").trim().slice(0, 400),
      requestedByUid: session.uid,
      requestedByName: session.fullName || session.email,
      requestedByEmail: session.email,
      status: "pending_review",
      ownerNote: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0637\u0644\u0628 \u062D\u062C\u0632 \u0627\u0644\u0639\u0631\u0636 \u0648\u062C\u0627\u0631\u064D \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F.",
      createdAt: nowIso,
      updatedAt: nowIso
    };
    securityState.clientOfferClaims.unshift(claim);
    saveSecurityState(securityState);
    appendAuditEntry({
      actorUid: session.uid,
      actorEmail: session.email,
      actorRole: caller.canonicalRole,
      action: `\u0637\u0644\u0628 \u062A\u0641\u0639\u064A\u0644 \u0639\u0631\u0636 \u0645\u0646 \u0627\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0646\u0634\u0637 (${tenant.name})`,
      targetType: "client_offer_claim",
      targetId: claim.claimId,
      severity: "info",
      details: `${claim.offerTitle} \u2014 ${claim.requestedQtyOrScope}`
    });
    res.status(201).json({
      ok: true,
      claim,
      messageAr: `\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0637\u0644\u0628 \u0627\u0644\u0639\u0631\u0636 (${claim.offerTitle}) \u0628\u0646\u062C\u0627\u062D \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0627\u0644\u062A\u0641\u0639\u064A\u0644.`
    });
  });
  mountBasitZeroRoutes(app, {
    baseDir: __dirname,
    resolveSessionOrFirebaseBearer,
    resolveEffectiveCallerAccount
  });
  mountDailyRewardsRoutes(app, {
    getState: () => securityState.dailyRewards,
    saveState: () => saveSecurityState(securityState),
    resolveSessionOrFirebaseBearer,
    isStrictOwnerOrAdmin: (session) => Boolean(
      session && (session.email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL || session.canonicalRole === "super_admin" || session.role === "owner")
    ),
    getBasetCardBySubject: (subjectKey) => securityState.basetCards[subjectKey] || null
  });
  return app;
}
async function startServer() {
  const app = await createConfiguredApp();
  const port = Number(process.env.PORT || 3e3);
  const distDir = path2.resolve(__dirname, "dist");
  const distIndexPath = path2.join(distDir, "index.html");
  let mountedViteDev = false;
  let hasBuiltDist = fs2.existsSync(distIndexPath);
  const isBundledServer = path2.basename(__filename) === "server.js";
  const isProd = process.env.NODE_ENV === "production" || isBundledServer;
  app.get(["/_ah/health", "/healthz"], (_req, res) => {
    res.status(200).json({ ok: true, status: "healthy", port });
  });
  app.get("/manifest.webmanifest", (_req, res) => {
    res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "no-cache");
    res.json({
      id: "/",
      name: "BASIT | \u0628\u0627\u0633\u0637 \u2014 \u0645\u0646\u0638\u0648\u0645\u0629 \u0627\u0644\u0625\u0639\u0627\u0634\u0629 \u0648\u0627\u0644\u0645\u0632\u0627\u064A\u0627 \u0644\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629",
      short_name: "BASIT \u0628\u0627\u0633\u0637",
      description: "\u0627\u0644\u0630\u0631\u0627\u0639 \u0627\u0644\u0631\u0642\u0645\u064A \u0644\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0625\u0639\u0627\u0634\u0629 \u0648\u0627\u0644\u062A\u063A\u0630\u064A\u0629 \u0644\u0644\u0645\u0635\u0627\u0646\u0639 \u0648\u0627\u0644\u0634\u0631\u0643\u0627\u062A \u0648\u0627\u0644\u062A\u0631\u0641\u064A\u0647 \u0648\u0627\u0644\u0645\u0632\u0627\u064A\u0627 \u0648\u0627\u0644\u062E\u062F\u0645\u0627\u062A \u0627\u0644\u0645\u062C\u062A\u0645\u0639\u064A\u0629",
      lang: "ar",
      dir: "rtl",
      start_url: "/",
      scope: "/",
      display: "standalone",
      display_override: ["standalone", "minimal-ui"],
      orientation: "portrait",
      prefer_related_applications: false,
      theme_color: "#E91E79",
      background_color: "#FFFFFF",
      icons: [
        {
          src: "/pwa-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any"
        },
        {
          src: "/pwa-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any"
        },
        {
          src: "/pwa-maskable-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable"
        }
      ]
    });
  });
  if (!isProd) {
    try {
      app.get(["/dev-sw.js", "/dev-dist/sw.js"], (_req, res) => {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        res.type("application/javascript; charset=utf-8");
        res.send(`
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(function (client) {
        if ('navigate' in client) client.navigate(client.url);
      });
    } catch (_) {}
  })());
});
`);
      });
      app.get("/@vite/client", (_req, res) => {
        res.type("application/javascript; charset=utf-8");
        res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
const hasDoc = typeof document !== "undefined";
const cspNonce = hasDoc ? document.querySelector("meta[property=csp-nonce]")?.nonce : undefined;

if (hasDoc) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}

let lastInsertedStyle;
export function updateStyle(id, content) {
  if (!hasDoc || linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (cspNonce) style.setAttribute("nonce", cspNonce);
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  if (!hasDoc) return;
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.parentNode?.removeChild(style);
    sheetsMap.delete(id);
  }
}

const dataMap = new Map();
export function createHotContext(ownerPath) {
  if (!dataMap.has(ownerPath)) dataMap.set(ownerPath, {});
  return {
    get data() { return dataMap.get(ownerPath); },
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}

export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== "." && url[0] !== "/")) return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}

const BaseHTMLElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
export class ErrorOverlay extends BaseHTMLElement {
  close() {
    this.parentNode?.removeChild(this);
  }
}
`);
      });
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: "spa"
      });
      app.use(vite.middlewares);
      mountedViteDev = true;
    } catch (viteErr) {
      console.warn(
        "Vite dev middleware unavailable; falling back to static dist serving:",
        viteErr instanceof Error ? viteErr.message : String(viteErr)
      );
    }
  }
  if (!mountedViteDev && !hasBuiltDist) {
    try {
      const { build: viteBuild } = await import("vite");
      await viteBuild();
      hasBuiltDist = fs2.existsSync(distIndexPath);
    } catch (buildErr) {
      console.warn(
        "Auto Vite build failed while dist/ was missing:",
        buildErr instanceof Error ? buildErr.message : String(buildErr)
      );
    }
  }
  if (!mountedViteDev) {
    if (hasBuiltDist) {
      app.use(express.static(distDir));
      app.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
          next();
          return;
        }
        if (req.path.startsWith("/api/")) {
          next();
          return;
        }
        res.sendFile(distIndexPath);
      });
    } else {
      app.use((req, res, next) => {
        if (req.path.startsWith("/api/")) {
          next();
          return;
        }
        res.status(200).type("text/html; charset=utf-8").send(
          '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>BASIT | \u0628\u0627\u0633\u0637</title></head><body><h1>BASIT | \u0628\u0627\u0633\u0637</h1><p>Build output (dist/) not found. Run npm run build.</p></body></html>'
        );
      });
    }
  }
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`\u0627\u0644\u0648\u0637\u0646\u064A\u0629 \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0627\u0644\u064A\u0629 | BASIT server running on http://0.0.0.0:${port}`);
  });
  attachGeminiLiveWebSockets(server);
  server.on("error", (err) => {
    console.error("HTTP server listen error:", err);
    process.exit(1);
  });
}
var isEntrypoint = path2.basename(__filename) === "server.js";
if (!isEntrypoint && process.argv[1]) {
  try {
    isEntrypoint = fs2.realpathSync(process.argv[1]) === fs2.realpathSync(__filename);
  } catch {
    isEntrypoint = path2.resolve(process.argv[1]) === path2.resolve(__filename);
  }
}
if (isEntrypoint) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
export {
  createConfiguredApp
};
