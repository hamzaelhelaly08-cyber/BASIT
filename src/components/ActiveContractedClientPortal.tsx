import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  CreditCard,
  Gift,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  FAMILY_ENTERTAINMENT_CATEGORIES,
  FOOD_BENEFIT_OFFERS,
} from '../data/basetBenefitsData';
import { getAccessToken } from '../lib/firebase';

export interface ActiveClientTenantInfo {
  tenantId: string;
  name: string;
  kind: 'client_company' | 'central_kitchen';
  ownerUid: string;
  ownerEmail: string;
  commercialRegRef: string;
  city: string;
  countryCode: string;
  contractedKitchenIds: string[];
  status: 'active' | 'pending_review' | 'suspended';
}

export interface ActiveClientMember {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  employeeCode?: string;
  canonicalRole: string;
  approvalStatus: 'approved' | 'pending_review' | 'rejected' | 'suspended';
  customPermissions: string[];
}

export interface ActiveClientInvitation {
  inviteId: string;
  invitedEmail: string;
  invitedName: string;
  assignedRole: string;
  status: string;
  createdAt: string;
}

export interface ActiveClientOrder {
  orderId: string;
  kitchenTenantId: string;
  kitchenTenantName: string;
  placedByName: string;
  itemsSummary: string;
  mealsCount?: number;
  totalEGP: number;
  status: 'pending_kitchen' | 'preparing' | 'dispatched' | 'delivered';
  createdAt: string;
  updatedAt: string;
}

export interface ActiveClientOfferClaim {
  claimId: string;
  tenantId: string;
  offerId: string;
  offerTitle: string;
  offerKind: 'food_offer' | 'entertainment' | 'custom_package';
  requestedQtyOrScope: string;
  notes: string;
  requestedByName: string;
  status: 'pending_review' | 'approved' | 'rejected';
  ownerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveClientCardRosterEntry {
  rosterId: string;
  fullName: string;
  departmentOrRole: string;
  employeeCode: string;
  phone: string;
  email: string;
  cardStatus: 'active' | 'inactive';
  cardNumber: string | null;
  activatedAt: string | null;
  source: 'account' | 'corporate_roster' | 'issued_card';
}

export interface ActiveClientUpdateEntry {
  updateId: string;
  kind: 'order' | 'offer_claim' | 'offer' | 'menu' | 'contract_update';
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  createdAt: string;
}

interface ClientPortalOverviewResponse {
  ok: boolean;
  code?: string;
  approvalStatus?: string;
  messageAr?: string;
  isOwnerPreview?: boolean;
  availableClientTenants?: ActiveClientTenantInfo[];
  tenant?: ActiveClientTenantInfo;
  members?: ActiveClientMember[];
  invitations?: ActiveClientInvitation[];
  orders?: ActiveClientOrder[];
  contractedKitchens?: ActiveClientTenantInfo[];
  offerClaims?: ActiveClientOfferClaim[];
  cardRoster?: ActiveClientCardRosterEntry[];
  rosterSummary?: {
    total: number;
    active: number;
    inactive: number;
  };
  updatesFeed?: ActiveClientUpdateEntry[];
}

interface ActiveContractedClientPortalProps {
  lang: LanguageCode;
  isOwnerAdmin: boolean;
  onOpenAuthGate: () => void;
  onOpenJoinClient: () => void;
  onOpenPendingReview: () => void;
  onOpenOwnerFinance?: () => void;
  onShowToast?: (msg: string) => void;
}

type PortalTabId = 'offers' | 'operations' | 'updates' | 'cards_roster';

export const ActiveContractedClientPortal: React.FC<ActiveContractedClientPortalProps> = ({
  lang,
  isOwnerAdmin,
  onOpenAuthGate,
  onOpenJoinClient,
  onOpenPendingReview,
  onOpenOwnerFinance,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const [activeTab, setActiveTab] = useState<PortalTabId>('offers');
  const [selectedTenantId, setSelectedTenantId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [gateError, setGateError] = useState<{
    code: string;
    messageAr: string;
    approvalStatus?: string;
  } | null>(null);
  const [portalData, setPortalData] = useState<ClientPortalOverviewResponse | null>(null);

  // Tab 1: Offer claims state
  const [activeOfferModalId, setActiveOfferModalId] = useState<string | null>(null);
  const [offerScopeInput, setOfferScopeInput] = useState('');
  const [offerNotesInput, setOfferNotesInput] = useState('');
  const [customOfferTitle, setCustomOfferTitle] = useState('');
  const [customOfferScope, setCustomOfferScope] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  // Tab 2: Manage Staff & Orders state
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'client_manager' | 'client_employee'>('client_employee');
  const [invitingMember, setInvitingMember] = useState(false);
  const [lastInviteToken, setLastInviteToken] = useState<{ name: string; token: string } | null>(null);

  const [orderKitchenId, setOrderKitchenId] = useState('');
  const [orderSummary, setOrderSummary] = useState('');
  const [orderMealsCount, setOrderMealsCount] = useState('');
  const [orderTotalEgp, setOrderTotalEgp] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Tab 3: Updates filter
  const [updatesFilter, setUpdatesFilter] = useState<'all' | 'offer' | 'order'>('all');

  // Tab 4: Card Roster filter & search
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterFilter, setRosterFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const buildHeaders = useCallback(async () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = await getAccessToken().catch(() => null);
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  }, []);

  const loadPortalOverview = useCallback(
    async (tenantOverride?: string) => {
      setLoading(true);
      setGateError(null);
      try {
        const headers = await buildHeaders();
        const tid = tenantOverride !== undefined ? tenantOverride : selectedTenantId;
        const url = tid
          ? `/api/client-portal/overview?tenantId=${encodeURIComponent(tid)}`
          : '/api/client-portal/overview';
        const res = await fetch(url, {
          headers,
          credentials: 'include',
        });
        const data = (await res.json()) as ClientPortalOverviewResponse;
        if (!res.ok || !data.ok) {
          setPortalData(null);
          setGateError({
            code: data.code || (res.status === 401 ? 'AUTH_REQUIRED' : 'CONTRACT_NOT_ACTIVE'),
            approvalStatus: data.approvalStatus,
            messageAr:
              data.messageAr ||
              (isRtl
                ? 'يتطلب هذا القسم تسجيل الدخول بحساب عميل متعاقد نشط.'
                : 'Active contracted client sign-in required.'),
          });
          return;
        }
        setPortalData(data);
        if (!tid && data.tenant?.tenantId) {
          setSelectedTenantId(data.tenant.tenantId);
        }
        if (data.contractedKitchens && data.contractedKitchens.length > 0 && !orderKitchenId) {
          setOrderKitchenId(data.contractedKitchens[0].tenantId);
        }
      } catch {
        setGateError({
          code: 'NETWORK_ERROR',
          messageAr: isRtl ? 'تعذر تحميل بيانات بوابة العميل النشط.' : 'Network error loading portal.',
        });
      } finally {
        setLoading(false);
      }
    },
    [buildHeaders, isRtl, orderKitchenId, selectedTenantId]
  );

  useEffect(() => {
    void loadPortalOverview();
  }, [loadPortalOverview]);

  const handleSubmitOfferClaim = async (
    offerId: string,
    offerTitle: string,
    offerKind: 'food_offer' | 'entertainment' | 'custom_package'
  ) => {
    if (!portalData?.tenant) return;
    setSubmittingOffer(true);
    try {
      const headers = await buildHeaders();
      const res = await fetch('/api/client-portal/offer-claims', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          tenantId: portalData.tenant.tenantId,
          offerId,
          offerTitle,
          offerKind,
          requestedQtyOrScope:
            offerScopeInput.trim() ||
            (offerKind === 'custom_package' ? customOfferScope.trim() : '') ||
            'تفعيل العرض لمنسوبي المنشأة (خصم 10%)',
          notes: offerNotesInput.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; messageAr?: string };
      if (!res.ok || !data.ok) {
        onShowToast?.(data.messageAr || 'تعذر تسجيل طلب العرض.');
        return;
      }
      onShowToast?.(data.messageAr || 'تم إرسال طلب تفعيل العرض بنجاح.');
      setActiveOfferModalId(null);
      setOfferScopeInput('');
      setOfferNotesInput('');
      setCustomOfferTitle('');
      setCustomOfferScope('');
      await loadPortalOverview(portalData.tenant.tenantId);
    } catch {
      onShowToast?.(isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portalData?.tenant) return;
    setInvitingMember(true);
    setLastInviteToken(null);
    try {
      const headers = await buildHeaders();
      const res = await fetch(`/api/tenant/${portalData.tenant.tenantId}/members/invite`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          invitedName: inviteName.trim(),
          invitedEmail: inviteEmail.trim(),
          assignedRole: inviteRole,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        inviteCodeForApplicant?: string;
        messageAr?: string;
      };
      if (!res.ok || !data.ok) {
        onShowToast?.(data.messageAr || 'تعذر إرسال دعوة الموظف.');
        return;
      }
      if (data.inviteCodeForApplicant) {
        setLastInviteToken({ name: inviteName.trim(), token: data.inviteCodeForApplicant });
      }
      setInviteName('');
      setInviteEmail('');
      onShowToast?.(data.messageAr || 'تم إنشاء دعوة الموظف بنجاح.');
      await loadPortalOverview(portalData.tenant.tenantId);
    } catch {
      onShowToast?.(isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    } finally {
      setInvitingMember(false);
    }
  };

  const handleToggleMemberStatus = async (
    member: ActiveClientMember,
    updates: { assignedRole?: 'client_manager' | 'client_employee'; suspended?: boolean }
  ) => {
    if (!portalData?.tenant) return;
    try {
      const headers = await buildHeaders();
      const res = await fetch(
        `/api/tenant/${portalData.tenant.tenantId}/members/${member.uid}/permissions`,
        {
          method: 'PATCH',
          headers,
          credentials: 'include',
          body: JSON.stringify(updates),
        }
      );
      const data = (await res.json()) as { ok?: boolean; messageAr?: string };
      if (!res.ok || !data.ok) {
        onShowToast?.(data.messageAr || 'تعذر تحديث صلاحيات العضو.');
        return;
      }
      onShowToast?.(data.messageAr || 'تم التحديث بنجاح.');
      await loadPortalOverview(portalData.tenant.tenantId);
    } catch {
      onShowToast?.(isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    }
  };

  const handlePlaceKitchenOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portalData?.tenant) return;
    setSubmittingOrder(true);
    try {
      const headers = await buildHeaders();
      const res = await fetch(`/api/tenant/${portalData.tenant.tenantId}/orders`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          kitchenTenantId: orderKitchenId,
          itemsSummary: orderSummary.trim(),
          mealsCount: Number(orderMealsCount || 0) || undefined,
          totalEGP: Number(orderTotalEgp || 0),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; messageAr?: string };
      if (!res.ok || !data.ok) {
        onShowToast?.(data.messageAr || 'تعذر إرسال طلب الإعاشة.');
        return;
      }
      setOrderSummary('');
      setOrderMealsCount('');
      setOrderTotalEgp('');
      onShowToast?.(data.messageAr || 'تم إرسال طلب الإعاشة للمطبخ المتعاقد.');
      await loadPortalOverview(portalData.tenant.tenantId);
    } catch {
      onShowToast?.(isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const filteredRoster = useMemo(() => {
    const rows = portalData?.cardRoster || [];
    const q = rosterSearch.trim().toLowerCase();
    return rows.filter((r) => {
      if (rosterFilter !== 'all' && r.cardStatus !== rosterFilter) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.employeeCode.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.cardNumber || '').toLowerCase().includes(q) ||
        r.departmentOrRole.toLowerCase().includes(q)
      );
    });
  }, [portalData?.cardRoster, rosterFilter, rosterSearch]);

  const filteredUpdates = useMemo(() => {
    const list = portalData?.updatesFeed || [];
    if (updatesFilter === 'all') return list;
    if (updatesFilter === 'offer') {
      return list.filter((u) => u.kind === 'offer' || u.kind === 'offer_claim' || u.kind === 'menu');
    }
    return list.filter((u) => u.kind === 'order' || u.kind === 'contract_update');
  }, [portalData?.updatesFeed, updatesFilter]);

  if (loading) {
    return (
      <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-8 text-center space-y-2 shadow-sm">
        <RefreshCw className="w-6 h-6 text-[#5A189A] dark:text-[#FFE875] mx-auto animate-spin" />
        <p className="text-xs font-black text-[#240046] dark:text-white">
          {isRtl ? 'جاري تحميل بوابة العميل المتعاقد النشط...' : 'Loading Active Client Portal...'}
        </p>
      </div>
    );
  }

  if (gateError || !portalData?.tenant) {
    const isAuthGate = gateError?.code === 'AUTH_REQUIRED';
    const isPending = gateError?.approvalStatus === 'pending_review';
    return (
      <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.5)] p-5 space-y-4 shadow-md">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[linear-gradient(135deg,#240046,#5A189A)] text-[#FFE875] flex items-center justify-center shrink-0 border border-[rgba(212,175,55,0.55)]">
            {isAuthGate ? <Lock className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black text-[#240046] dark:text-[#FFE875]">
              {isRtl
                ? 'بوابة العميل المتعاقد النشط'
                : 'Active Contracted Client Portal'}
            </h3>
            <p className="text-xs font-medium text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed">
              {gateError?.messageAr ||
                (isRtl
                  ? 'يتطلب الدخول إلى مزايا الشركات وإدارة الموظفين والكروت تسجيل الدخول بحساب متعاقد معتمد.'
                  : 'Sign in with an approved contracted corporate account.')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenAuthGate}
            className="min-h-[46px] px-4 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer border border-[rgba(212,175,55,0.45)]"
          >
            <KeyRound className="w-4 h-4 text-[#FFE875]" />
            <span>
              {isRtl ? 'تسجيل الدخول / رمز التفعيل' : 'Sign In / Activation Code'}
            </span>
          </button>

          {isPending ? (
            <button
              type="button"
              onClick={onOpenPendingReview}
              className="min-h-[46px] px-4 rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>{isRtl ? 'متابعة تعاقد قيد المراجعة' : 'Track Pending Contract'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenJoinClient}
              className="min-h-[46px] px-4 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.5)] text-[#240046] dark:text-[#FFE875] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#D4AF37]" />
              <span>{isRtl ? 'انضم كعميل الآن' : 'Join as Client'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const tenant = portalData.tenant;
  const members = portalData.members || [];
  const orders = portalData.orders || [];
  const contractedKitchens = portalData.contractedKitchens || [];
  const offerClaims = portalData.offerClaims || [];
  const summary = portalData.rosterSummary || { total: 0, active: 0, inactive: 0 };

  return (
    <div className="space-y-4 pb-6">
      {/* Active Contracted Client Banner */}
      <section className="rounded-3xl bg-[linear-gradient(135deg,#240046,#4B148C,#1A052E)] text-white p-4 border border-[rgba(212,175,55,0.55)] shadow-lg space-y-3">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] flex items-center justify-center shrink-0 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10.5px] font-black text-[#FFE875]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isRtl ? 'عميل متعاقد نشط' : 'ACTIVE CONTRACTED CLIENT'}</span>
              </div>
              <h2 className="text-base font-black text-white truncate">{tenant.name}</h2>
              <p className="text-[11px] text-[#FFFDF7]/80 truncate">
                {tenant.city} · {tenant.commercialRegRef}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadPortalOverview(tenant.tenantId)}
            aria-label={isRtl ? 'تحديث البيانات' : 'Refresh'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/12 hover:bg-white/20 border border-[rgba(212,175,55,0.4)] flex items-center justify-center cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4 text-[#FFE875]" />
          </button>
        </div>

        {/* Owner Multi-Client Selector */}
        {portalData.isOwnerPreview &&
          portalData.availableClientTenants &&
          portalData.availableClientTenants.length > 1 && (
            <div className="pt-1">
              <label className="block text-[10.5px] font-bold text-[#FFE875] mb-1">
                {isRtl ? 'معاينة وإدارة منشأة متعاقدة:' : 'Switch Active Client Entity:'}
              </label>
              <select
                value={tenant.tenantId}
                onChange={(e) => {
                  setSelectedTenantId(e.target.value);
                  void loadPortalOverview(e.target.value);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#1A052E] border border-[rgba(212,175,55,0.5)] text-xs font-black text-white"
              >
                {portalData.availableClientTenants.map((ct) => (
                  <option key={ct.tenantId} value={ct.tenantId}>
                    {ct.name} ({ct.city})
                  </option>
                ))}
              </select>
            </div>
          )}

        {/* Live Real KPI Row */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <div className="text-base font-black text-[#FFE875] tabular-nums">
              {summary.active}/{summary.total}
            </div>
            <div className="text-[10px] font-bold text-white/85">
              {isRtl ? 'كروت مفعّلة' : 'Active Cards'}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <div className="text-base font-black text-white tabular-nums">
              {contractedKitchens.length}
            </div>
            <div className="text-[10px] font-bold text-white/85">
              {isRtl ? 'مطابخ متعاقدة' : 'Kitchens'}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-2.5 text-center">
            <div className="text-base font-black text-white tabular-nums">
              {orders.length + offerClaims.length}
            </div>
            <div className="text-[10px] font-bold text-white/85">
              {isRtl ? 'الطلبات والعروض' : 'Orders & Offers'}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Real Portal Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] shadow-xs">
        {[
          { id: 'offers' as const, labelAr: 'العروض الجديدة', labelEn: 'New Offers', icon: Gift },
          {
            id: 'operations' as const,
            labelAr: 'العملاء والطلبات',
            labelEn: 'Staff & Orders',
            icon: Users,
          },
          { id: 'updates' as const, labelAr: 'كل جديد', labelEn: "What's New", icon: Bell },
          {
            id: 'cards_roster' as const,
            labelAr: 'الأسامي والكروت',
            labelEn: 'Cards Roster',
            icon: CreditCard,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-2 py-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                isActive
                  ? 'bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white shadow-sm border border-[rgba(212,175,55,0.4)]'
                  : 'text-[#240046] dark:text-[#FFFDF7]/85 hover:bg-[#5A189A]/10'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? 'text-[#FFE875]' : 'text-[#5A189A] dark:text-[#FFE875]'
                }`}
              />
              <span className="truncate">{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: NEW OFFERS & CORPORATE BENEFITS */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <h3 className="text-sm font-black text-[#240046] dark:text-white">
                  {isRtl
                    ? 'العروض الغذائية والتموينية المتاحة للشركات المتعاقدة'
                    : 'Corporate Food & Seasonal Offers'}
                </h3>
              </div>
              <span className="text-[11px] font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                {FOOD_BENEFIT_OFFERS.length} {isRtl ? 'عروض' : 'Offers'}
              </span>
            </div>

            <div className="space-y-3">
              {FOOD_BENEFIT_OFFERS.map((offer) => {
                const discounted = offer.basePriceEgp
                  ? Math.round(offer.basePriceEgp * (1 - offer.discountPct / 100))
                  : null;
                const isExpanded = activeOfferModalId === offer.id;
                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl border border-[rgba(212,175,55,0.4)] bg-[#FFFDF7] dark:bg-[#1A052E] overflow-hidden"
                  >
                    <div className="flex gap-3 p-3">
                      <img
                        src={offer.primaryImage}
                        alt={isRtl ? offer.titleAr : offer.titleEn}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[rgba(212,175,55,0.35)]"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <h4 className="text-xs font-black text-[#240046] dark:text-white leading-snug">
                            {isRtl ? offer.titleAr : offer.titleEn}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-black shrink-0 tabular-nums">
                            -{offer.discountPct}%
                          </span>
                        </div>
                        <p className="text-[11px] text-[#3B123F] dark:text-[#FFFDF7]/75 line-clamp-2">
                          {isRtl ? offer.subtitleAr : offer.subtitleEn}
                        </p>
                        {discounted !== null && (
                          <div className="text-xs font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                            {discounted.toLocaleString('en-US')} ج.م{' '}
                            <span className="text-[10px] font-medium text-[#64748B] line-through ms-1">
                              {offer.basePriceEgp?.toLocaleString('en-US')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-3 pb-3">
                      {!isExpanded ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveOfferModalId(offer.id);
                            setOfferScopeInput('');
                            setOfferNotesInput('');
                          }}
                          className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C)] text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Gift className="w-3.5 h-3.5 text-[#FFE875]" />
                          <span>
                            {isRtl ? 'طلب تفعيل وحجز العرض للمنشأة' : 'Request Offer for Company'}
                          </span>
                        </button>
                      ) : (
                        <div className="pt-2 border-t border-[rgba(212,175,55,0.3)] space-y-2">
                          <input
                            type="text"
                            value={offerScopeInput}
                            onChange={(e) => setOfferScopeInput(e.target.value)}
                            placeholder={
                              isRtl
                                ? 'الكمية أو عدد الموظفين المستفيدين (مثال: 120 كرتونة)'
                                : 'Quantity or staff count'
                            }
                            className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                          />
                          <input
                            type="text"
                            value={offerNotesInput}
                            onChange={(e) => setOfferNotesInput(e.target.value)}
                            placeholder={isRtl ? 'ملاحظات التوصيل أو الفروع (اختياري)' : 'Notes'}
                            className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={submittingOffer}
                              onClick={() =>
                                void handleSubmitOfferClaim(
                                  offer.id,
                                  isRtl ? offer.titleAr : offer.titleEn,
                                  'food_offer'
                                )
                              }
                              className="flex-1 min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-xs font-black cursor-pointer disabled:opacity-60"
                            >
                              {submittingOffer ? 'جاري الإرسال...' : 'تأكيد طلب العرض'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveOfferModalId(null)}
                              className="min-h-[44px] px-4 rounded-xl border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white cursor-pointer"
                            >
                              {isRtl ? 'إلغاء' : 'Cancel'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Family & Corporate Entertainment Offers */}
          <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] p-4 space-y-3">
            <h3 className="text-sm font-black text-[#240046] dark:text-white">
              {isRtl
                ? 'باقات الترفيه والرحلات والمنتجعات للمتعاقدين'
                : 'Corporate Leisure & Entertainment Perks'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {FAMILY_ENTERTAINMENT_CATEGORIES.slice(0, 6).map((ent) => (
                <div
                  key={ent.id}
                  className="rounded-2xl border border-[rgba(212,175,55,0.4)] bg-[#FFFDF7] dark:bg-[#1A052E] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={ent.imageUrl}
                      alt={isRtl ? ent.titleAr : ent.titleEn}
                      className="w-full aspect-[16/10] object-cover"
                    />
                    <div className="p-2.5 space-y-1">
                      <div className="text-xs font-black text-[#240046] dark:text-white">
                        {isRtl ? ent.titleAr : ent.titleEn}
                      </div>
                      <div className="text-[10.5px] font-bold text-[#5A189A] dark:text-[#FFE875]">
                        {isRtl ? ent.discountBadgeAr : ent.discountBadgeEn}
                      </div>
                    </div>
                  </div>
                  <div className="p-2 pt-0">
                    <button
                      type="button"
                      disabled={submittingOffer}
                      onClick={() =>
                        void handleSubmitOfferClaim(
                          ent.id,
                          isRtl ? ent.titleAr : ent.titleEn,
                          'entertainment'
                        )
                      }
                      className="w-full min-h-[40px] rounded-xl bg-[#5A189A]/10 hover:bg-[#5A189A] text-[#5A189A] hover:text-white dark:text-[#FFE875] text-[11px] font-black transition-colors cursor-pointer"
                    >
                      {isRtl ? 'حجز للمجموعة' : 'Book Group'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Package Offer Request */}
          <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] p-4 space-y-3">
            <h3 className="text-sm font-black text-[#240046] dark:text-white">
              {isRtl ? 'طلب عرض تعاقدي مخصص أو توسعة التوريد' : 'Request Custom Offer Expansion'}
            </h3>
            <div className="space-y-2">
              <input
                type="text"
                value={customOfferTitle}
                onChange={(e) => setCustomOfferTitle(e.target.value)}
                placeholder={isRtl ? 'اسم العرض أو التوسعة المطلوبة' : 'Custom package title'}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
              />
              <input
                type="text"
                value={customOfferScope}
                onChange={(e) => setCustomOfferScope(e.target.value)}
                placeholder={
                  isRtl ? 'النطاق (مثال: إضافة وجبات ليلية لـ 80 موظف)' : 'Scope & quantity'
                }
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
              />
              <button
                type="button"
                disabled={submittingOffer || customOfferTitle.trim().length < 2}
                onClick={() =>
                  void handleSubmitOfferClaim(
                    `CUSTOM-${Date.now().toString(36)}`,
                    customOfferTitle.trim(),
                    'custom_package'
                  )
                }
                className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#5A189A,#240046)] text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {isRtl ? 'إرسال طلب العرض المخصص' : 'Submit Custom Offer Request'}
              </button>
            </div>
          </div>

          {/* Submitted Offer Claims */}
          {offerClaims.length > 0 && (
            <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] p-4 space-y-2.5">
              <h3 className="text-xs font-black text-[#5A189A] dark:text-[#FFE875]">
                {isRtl ? 'سجل طلبات العروض المقدمة' : 'Your Submitted Offer Requests'}
              </h3>
              {offerClaims.map((cl) => (
                <div
                  key={cl.claimId}
                  className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-[#240046] dark:text-white">
                      {cl.offerTitle}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                        cl.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : cl.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {cl.status === 'approved'
                        ? 'معتمد'
                        : cl.status === 'rejected'
                          ? 'مرفوض'
                          : 'قيد المراجعة'}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-[#3B123F] dark:text-[#FFFDF7]/80">
                    {cl.requestedQtyOrScope}
                  </div>
                  {cl.ownerNote && (
                    <div className="text-[10.5px] text-[#64748B] dark:text-[#CBD5E1]">
                      {cl.ownerNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANAGE STAFF, SUB-CLIENTS & CATERING ORDERS */}
      {activeTab === 'operations' && (
        <div className="space-y-4">
          {/* Place Direct Contracted Kitchen Order */}
          <form
            onSubmit={handlePlaceKitchenOrder}
            className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="text-sm font-black text-[#240046] dark:text-white">
                {isRtl
                  ? 'إرسال طلب إعاشة مباشر للمطبخ المتعاقد'
                  : 'Place Catering Order to Contracted Kitchen'}
              </h3>
            </div>

            {contractedKitchens.length === 0 ? (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 text-xs font-bold text-amber-900 dark:text-amber-200">
                {isRtl
                  ? 'لم يتم ربط مطبخ مركزي بعقد المنشأة بعد.'
                  : 'No contracted central kitchen linked yet.'}
              </div>
            ) : (
              <>
                <select
                  value={orderKitchenId}
                  onChange={(e) => setOrderKitchenId(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                >
                  {contractedKitchens.map((k) => (
                    <option key={k.tenantId} value={k.tenantId}>
                      {k.name} ({k.city})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={orderSummary}
                  onChange={(e) => setOrderSummary(e.target.value)}
                  placeholder={
                    isRtl
                      ? 'تفاصيل الوجبات (مثال: 150 وجبة غداء + 150 إفطار)'
                      : 'Meals summary'
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    value={orderMealsCount}
                    onChange={(e) => setOrderMealsCount(e.target.value)}
                    placeholder={isRtl ? 'عدد الوجبات' : 'Meals count'}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white tabular-nums"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    value={orderTotalEgp}
                    onChange={(e) => setOrderTotalEgp(e.target.value)}
                    placeholder={isRtl ? 'الإجمالي (ج.م)' : 'Total (EGP)'}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full min-h-[46px] rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submittingOrder
                      ? isRtl
                        ? 'جاري الإرسال...'
                        : 'Submitting...'
                      : isRtl
                        ? 'اعتماد وإرسال الطلب للمطبخ'
                        : 'Submit Kitchen Order'}
                  </span>
                </button>
              </>
            )}
          </form>

          {/* Invite & Manage Staff / Sub-Clients */}
          <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-sm font-black text-[#240046] dark:text-white">
                  {isRtl ? 'إدارة موظفي وعملاء المنشأة' : 'Manage Staff & Sub-Clients'}
                </h3>
              </div>
              <span className="text-[11px] font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                {members.length}
              </span>
            </div>

            <form onSubmit={handleInviteMember} className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder={isRtl ? 'اسم الموظف / العميل الفرعي' : 'Employee full name'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="employee@company.com"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as 'client_manager' | 'client_employee')
                  }
                  className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
                >
                  <option value="client_employee">
                    {isRtl ? 'موظف / مستفيد' : 'Employee'}
                  </option>
                  <option value="client_manager">
                    {isRtl ? 'مدير فرعي للطلبات' : 'Client Manager'}
                  </option>
                </select>
                <button
                  type="submit"
                  disabled={invitingMember}
                  className="min-h-[44px] px-4 rounded-xl bg-[linear-gradient(135deg,#5A189A,#240046)] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-4 h-4 text-[#FFE875]" />
                  <span>{isRtl ? 'إصدار دعوة' : 'Invite'}</span>
                </button>
              </div>
            </form>

            {lastInviteToken && (
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 space-y-1.5 text-xs">
                <div className="font-black text-emerald-900 dark:text-emerald-300">
                  {isRtl
                    ? `تم إنشاء كود الدعوة للموظف (${lastInviteToken.name}):`
                    : `Invitation code for ${lastInviteToken.name}:`}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <code dir="ltr" className="font-mono font-black text-emerald-800 dark:text-emerald-200 truncate">
                    {lastInviteToken.token}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(lastInviteToken.token).catch(() => {});
                      onShowToast?.('تم نسخ كود الدعوة');
                    }}
                    className="min-h-[36px] px-3 rounded-lg bg-emerald-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Existing Tenant Accounts List */}
            {members.length === 0 ? (
              <div className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-dashed border-[rgba(212,175,55,0.45)] text-center text-xs font-bold text-[#64748B]">
                {isRtl
                  ? 'لا يوجد حسابات مسجلة حتى الآن — استخدم نموذج الدعوة أعلاه لإضافة فريقك.'
                  : 'No registered staff accounts yet.'}
              </div>
            ) : (
              <div className="space-y-2">
                {members.map((m) => (
                  <div
                    key={m.uid}
                    className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#240046] dark:text-white truncate">
                          {m.fullName}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate" dir="ltr">
                          {m.email}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                          m.approvalStatus === 'suspended'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {m.approvalStatus === 'suspended'
                          ? 'موقوف'
                          : m.canonicalRole === 'client_owner'
                            ? 'صاحب الحساب'
                            : m.canonicalRole === 'client_manager'
                              ? 'مدير'
                              : 'موظف'}
                      </span>
                    </div>

                    {m.canonicalRole !== 'client_owner' && (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleToggleMemberStatus(m, {
                              assignedRole:
                                m.canonicalRole === 'client_manager'
                                  ? 'client_employee'
                                  : 'client_manager',
                            })
                          }
                          className="min-h-[38px] px-2.5 rounded-lg border border-[rgba(212,175,55,0.45)] text-[11px] font-bold text-[#5A189A] dark:text-[#FFE875] cursor-pointer"
                        >
                          {m.canonicalRole === 'client_manager' ? 'تحويل لموظف' : 'ترقية لمدير'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleToggleMemberStatus(m, {
                              suspended: m.approvalStatus !== 'suspended',
                            })
                          }
                          className={`min-h-[38px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                            m.approvalStatus === 'suspended'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {m.approvalStatus === 'suspended' ? 'إعادة تفعيل' : 'إيقاف مؤقت'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WHAT'S NEW / UPDATES FEED */}
      {activeTab === 'updates' && (
        <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#240046] dark:text-white">
              {isRtl ? 'كل جديد وتحديثات التعاقد والطلبات' : 'Live Updates & New Bulletins'}
            </h3>
            <span className="text-[11px] font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
              {filteredUpdates.length}
            </span>
          </div>

          <div className="flex gap-1.5">
            {[
              { id: 'all' as const, ar: 'الكل', en: 'All' },
              { id: 'offer' as const, ar: 'العروض والمزايا', en: 'Offers' },
              { id: 'order' as const, ar: 'حالة الطلبات', en: 'Orders' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setUpdatesFilter(f.id)}
                className={`min-h-[40px] px-3 rounded-xl text-[11px] font-black cursor-pointer ${
                  updatesFilter === f.id
                    ? 'bg-[#5A189A] text-white'
                    : 'bg-[#FFFDF7] dark:bg-[#1A052E] text-[#240046] dark:text-white border border-[rgba(212,175,55,0.35)]'
                }`}
              >
                {isRtl ? f.ar : f.en}
              </button>
            ))}
          </div>

          {filteredUpdates.length === 0 ? (
            <div className="p-6 text-center text-xs font-bold text-[#64748B]">
              {isRtl ? 'لا توجد تحديثات في هذا القسم حالياً.' : 'No updates in this category yet.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredUpdates.map((upd) => (
                <div
                  key={upd.updateId}
                  className="p-3.5 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-black text-[#240046] dark:text-[#FFE875]">
                      {isRtl ? upd.titleAr : upd.titleEn}
                    </h4>
                    <span className="text-[10px] font-mono text-[#64748B] shrink-0 tabular-nums" dir="ltr">
                      {upd.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed">
                    {isRtl ? upd.bodyAr : upd.bodyEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: NAMES & BASIT CARD ACTIVATION ROSTER (ACTIVE vs INACTIVE) */}
      {activeTab === 'cards_roster' && (
        <div className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-[#240046] dark:text-white">
                {isRtl ? 'الأسامي وحالة كارت باسط (مفعّل / غير مفعّل)' : 'Staff Names & BASIT Cards Roster'}
              </h3>
              <p className="text-[11px] font-medium text-[#64748B] dark:text-[#CBD5E1]">
                {isRtl
                  ? 'صلاحية إصدار رموز وتفعيل الكارت تتم حصراً عبر مالك المنصة'
                  : 'BASIT Card activation codes are strictly controlled by the Platform Owner'}
              </p>
            </div>
            {isOwnerAdmin && onOpenOwnerFinance && (
              <button
                type="button"
                onClick={onOpenOwnerFinance}
                className="min-h-[40px] px-3 rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-[11px] font-black cursor-pointer"
              >
                {isRtl ? 'إصدار رمز تفعيل' : 'Issue Code'}
              </button>
            )}
          </div>

          {/* Search & Status Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5A189A] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="text"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                placeholder={
                  isRtl
                    ? 'بحث بالاسم، الكود الوظيفي، الهاتف، أو رقم الكارت...'
                    : 'Search by name, code, phone, or card serial...'
                }
                className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-bold text-[#240046] dark:text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'all' as const, ar: `الكل (${summary.total})`, en: `All (${summary.total})` },
                {
                  id: 'active' as const,
                  ar: `مفعّل (${summary.active})`,
                  en: `Active (${summary.active})`,
                },
                {
                  id: 'inactive' as const,
                  ar: `غير مفعّل (${summary.inactive})`,
                  en: `Inactive (${summary.inactive})`,
                },
              ].map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setRosterFilter(flt.id)}
                  className={`min-h-[40px] px-2 rounded-xl text-[11px] font-black tabular-nums cursor-pointer ${
                    rosterFilter === flt.id
                      ? 'bg-[#5A189A] text-white'
                      : 'bg-[#FFFDF7] dark:bg-[#1A052E] text-[#240046] dark:text-white border border-[rgba(212,175,55,0.35)]'
                  }`}
                >
                  {isRtl ? flt.ar : flt.en}
                </button>
              ))}
            </div>
          </div>

          {filteredRoster.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-dashed border-[rgba(212,175,55,0.4)] text-center text-xs font-bold text-[#64748B]">
              {isRtl
                ? 'لا توجد أسماء مطابقة لخيارات البحث الحالية.'
                : 'No matching roster entries found.'}
            </div>
          ) : (
            <div className="space-y-2 max-h-[460px] overflow-y-auto pe-1">
              {filteredRoster.map((entry) => {
                const isActive = entry.cardStatus === 'active';
                return (
                  <div
                    key={entry.rosterId}
                    className={`p-3 rounded-2xl border space-y-1.5 ${
                      isActive
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700'
                        : 'bg-[#FFFDF7] dark:bg-[#1A052E] border-[rgba(212,175,55,0.35)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#240046] dark:text-white truncate">
                          {entry.fullName}
                        </div>
                        <div className="text-[10.5px] font-bold text-[#64748B] dark:text-[#CBD5E1] truncate">
                          {entry.departmentOrRole}
                          {entry.employeeCode ? ` · كود: ${entry.employeeCode}` : ''}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 shrink-0 ${
                          isActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {isActive ? (
                          <UserCheck className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{isActive ? 'كارت مفعّل' : 'غير مفعّل'}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                      {entry.phone && (
                        <span className="font-mono font-bold text-[#3B123F] dark:text-[#FFFDF7]/80 tabular-nums" dir="ltr">
                          {entry.phone}
                        </span>
                      )}
                      {isActive && entry.cardNumber ? (
                        <span className="font-mono font-black text-emerald-700 dark:text-emerald-300 tabular-nums" dir="ltr">
                          {entry.cardNumber}
                        </span>
                      ) : (
                        <span className="font-bold text-amber-700 dark:text-amber-300">
                          {isRtl ? 'بانتظار التفعيل من المالك' : 'Awaiting Owner Activation'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
