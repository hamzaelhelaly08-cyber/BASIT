import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Filter,
  ShieldAlert,
  Lock,
  ShoppingCart,
  AlertCircle,
  SlidersHorizontal,
  Edit3,
  FileText,
  Send,
  CalendarClock,
  FlaskConical,
  ShieldCheck,
  Search,
  Clock,
  UserPlus,
  Building2,
  ClipboardCheck,
  RefreshCw,
} from 'lucide-react';
import {
  CountryCode,
  FOOD_CATEGORIES,
  LanguageCode,
  PHASE1_I18N,
  PHASE1_ROLES,
  RoleScope,
  SUPPORTED_COUNTRIES,
  THREE_CENTRAL_KITCHENS,
  TWELVE_SERVICES,
  CentralKitchenId,
} from '../data/phase1Data';
import { Phase1CartItem } from './Phase1CartDrawer';
import { OfficialCountryFlag } from './OfficialCountryFlags';
import { Service3DIcon } from './Service3DIcon';
import { ActiveContractedClientPortal } from './ActiveContractedClientPortal';
import { getAccessToken } from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import {
  listMyClientRequestsFromFirestore,
  submitClientRequestHybrid,
} from '../services/clientRequestFirestoreService';

export interface Phase1RfqSubmission {
  id: string;
  type: 'quotation' | 'join_kitchen';
  organizationOrKitchenName: string;
  contactName: string;
  country: CountryCode;
  dialCode: string;
  phone: string;
  email: string;
  serviceCategory: string;
  targetKitchen: string;
  estimatedMealsPerDay: string;
  notes: string;
  status: 'جديد' | 'قيد المراجعة' | 'تم الاعتماد' | 'بانتظار اعتماد السعر' | 'مرفوض';
  reviewNote?: string;
  createdAt: string;
  updatedAt?: string;
  cartSnapshot?: Phase1CartItem[];
}

interface TrackedEntityApplication {
  applicationId: string;
  entityName: string;
  requestedKind: string;
  approvalStatus: string;
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
}

interface Phase1ServicesHubProps {
  lang: LanguageCode;
  country: CountryCode;
  role: RoleScope;
  activeSection: string;
  preselectedKitchenName?: string;
  cartItems: Phase1CartItem[];
  onNavigateSection: (
    section: string,
    kitchenId?: CentralKitchenId
  ) => void;
  onAddToCart: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  onSubmitRfq: (rfq: Phase1RfqSubmission) => void;
  rfqSubmissions: Phase1RfqSubmission[];
  onOpenHaccpHub?: () => void;
  isOwnerAdmin?: boolean;
  onOpenAuthGate?: () => void;
  onOpenOwnerFinance?: () => void;
  onShowToast?: (msg: string) => void;
}

export const Phase1ServicesHub: React.FC<Phase1ServicesHubProps> = ({
  lang,
  country,
  role,
  activeSection,
  preselectedKitchenName,
  cartItems,
  onNavigateSection,
  onAddToCart,
  onSubmitRfq,
  rfqSubmissions,
  onOpenHaccpHub,
  isOwnerAdmin = false,
  onOpenAuthGate,
  onOpenOwnerFinance,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const t = PHASE1_I18N[lang];
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const selectedCountryObj =
    SUPPORTED_COUNTRIES.find((c) => c.code === country) || SUPPORTED_COUNTRIES[0];
  const roleConfig =
    PHASE1_ROLES.find((r) => r.id === role) || PHASE1_ROLES[0];

  const [formType, setFormType] = useState<'quotation' | 'join_kitchen'>(
    activeSection === 'join_kitchen' ? 'join_kitchen' : 'quotation'
  );
  const [isTestSampleMode, setIsTestSampleMode] = useState(false);
  const [testDate, setTestDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [testShift, setTestShift] = useState('وردية النهار (12:00 - 15:00)');

  // Supplier / Kitchen Mandatory Compliance Gates
  const [gateHaccp, setGateHaccp] = useState(false);
  const [gateEta, setGateEta] = useState(false);
  const [gateTaxRegistry, setGateTaxRegistry] = useState(false);
  const [gateInspection, setGateInspection] = useState(false);
  const [kitchenMenuOption, setKitchenMenuOption] = useState<'own_menu' | 'worker_catering'>('own_menu');

  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceCat, setServiceCat] = useState('إعاشة شركات ومصانع');
  const [targetKitchen, setTargetKitchen] = useState(
    preselectedKitchenName || ''
  );
  const [mealsPerDay, setMealsPerDay] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formNeedsAuth, setFormNeedsAuth] = useState(false);
  const [isReviewingBeforeSend, setIsReviewingBeforeSend] = useState(false);
  const [submittingRfq, setSubmittingRfq] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<Phase1RfqSubmission | null>(null);

  // Interactive 3-Button Client Contracting Tabs (Replaces dead 4-stage visual stepper)
  const [clientFlowTab, setClientFlowTab] = useState<
    'join_client' | 'pending_review' | 'active_portal'
  >('join_client');

  // Pending Review Status Tracker State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedRequests, setTrackedRequests] = useState<Phase1RfqSubmission[]>([]);
  const [trackedEntities, setTrackedEntities] = useState<TrackedEntityApplication[]>([]);
  const [hasSearchedTrack, setHasSearchedTrack] = useState(false);

  const loadTrackingStatus = async (queryStr?: string) => {
    setTrackLoading(true);
    try {
      const headers: Record<string, string> = {};
      const idToken = await getAccessToken().catch(() => null);
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
      const q = (queryStr !== undefined ? queryStr : trackQuery).trim();
      const url = q
        ? `/api/client-requests/track?query=${encodeURIComponent(q)}`
        : '/api/client-requests/track';

      const [serverRes, fsReqs] = await Promise.all([
        safeFetchJson<{
          ok?: boolean;
          requests?: Phase1RfqSubmission[];
          entityApplications?: TrackedEntityApplication[];
        }>(url, { headers, credentials: 'include' }),
        listMyClientRequestsFromFirestore(),
      ]);

      const mergedMap = new Map<string, Phase1RfqSubmission>();
      for (const r of fsReqs) {
        mergedMap.set(r.id, r);
      }
      if (serverRes.ok && serverRes.data?.ok) {
        const srvList = Array.isArray(serverRes.data.requests) ? serverRes.data.requests : [];
        for (const r of srvList) {
          mergedMap.set(r.id, r);
        }
        setTrackedEntities(
          Array.isArray(serverRes.data.entityApplications) ? serverRes.data.entityApplications : []
        );
      }

      const qLower = q.toLowerCase();
      const qDigits = q.replace(/\D/g, '');
      const mergedList = Array.from(mergedMap.values()).filter((item) => {
        if (!qLower) return true;
        const phoneDigits = `${item.dialCode}${item.phone}`.replace(/\D/g, '');
        return (
          item.id.toLowerCase().includes(qLower) ||
          item.email.toLowerCase().includes(qLower) ||
          item.organizationOrKitchenName.toLowerCase().includes(qLower) ||
          (qDigits.length >= 4 && phoneDigits.includes(qDigits))
        );
      });

      setTrackedRequests(mergedList);
    } catch {
      // ignore transient errors
    } finally {
      setTrackLoading(false);
    }
  };

  useEffect(() => {
    if (clientFlowTab === 'pending_review') {
      void loadTrackingStatus();
    }
  }, [clientFlowTab]);

  useEffect(() => {
    if (activeSection === 'join_kitchen') {
      setFormType('join_kitchen');
      setClientFlowTab('join_client');
      setIsTestSampleMode(false);
    } else if (activeSection === 'quotation') {
      setFormType('quotation');
    }
    setIsReviewingBeforeSend(false);
  }, [activeSection]);

  useEffect(() => {
    if (preselectedKitchenName !== undefined) {
      setTargetKitchen(preselectedKitchenName);
    }
  }, [preselectedKitchenName]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('all');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<'all' | 'delivery' | 'pickup'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'most_ordered' | 'nearest'>('default');
  const [invoiceTab, setInvoiceTab] = useState<'my' | 'due' | 'paid' | 'history'>('my');

  const isFormView =
    activeSection === 'quotation' || activeSection === 'join_kitchen';

  const handleValidateAndPreview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!orgName.trim() || !contactName.trim() || phone.trim().length < 6) {
      setFormError(
        isRtl
          ? 'يرجى إدخال اسم الجهة / المطبخ، واسم المسؤول، ورقم هاتف صحيح قبل المتابعة.'
          : 'Please enter valid organization/kitchen name, contact person, and phone number.'
      );
      return;
    }

    if (
      formType === 'join_kitchen' &&
      (!gateHaccp || !gateEta || !gateTaxRegistry || !gateInspection)
    ) {
      setFormError(
        isRtl
          ? 'يجب استيفاء وتأكيد جميع بوابات الامتثال الإلزامية (HACCP، الفاتورة الإلكترونية ETA، السجل الضريبي، والمعاينة الميدانية) قبل إرسال طلب المطبخ.'
          : 'All mandatory compliance gates (HACCP, ETA E-Invoice, Tax Registry, and Field Inspection) must be confirmed.'
      );
      return;
    }

    setIsReviewingBeforeSend(true);
  };

  const handleConfirmSendRfq = async () => {
    const prefix = formType === 'join_kitchen' ? 'KTC' : isTestSampleMode ? 'TST' : 'QT';
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const orderRef = `${prefix}-2026-${uniqueNum}`;

    const compiledNotes =
      formType === 'quotation' && isTestSampleMode
        ? `[TEST SAMPLE REQUEST · Date: ${testDate} · Shift: ${testShift}] ${notes.trim()}`.trim()
        : formType === 'join_kitchen'
          ? `[COMPLIANCE VERIFIED: HACCP + ETA + Tax + Inspection · Menu: ${
              kitchenMenuOption === 'own_menu'
                ? 'قائمة المطبخ الخاصة (مراجعة المالك)'
                : 'منيو إعاشة عاملين مقترح (مراجعة المالك)'
            }] ${notes.trim()}`.trim()
          : notes.trim();

    const payload = {
      id: orderRef,
      type: formType,
      organizationOrKitchenName: orgName.trim(),
      contactName: contactName.trim(),
      country,
      dialCode: selectedCountryObj.dialCode,
      phone: phone.trim(),
      email: email.trim(),
      serviceCategory:
        formType === 'quotation' && isTestSampleMode
          ? isRtl
            ? 'طلب عينة تذوق Test للتعاقد'
            : 'Test Sample Contracting'
          : serviceCat,
      targetKitchen:
        targetKitchen || (isRtl ? 'تحديد تلقائي حسب النطاق' : 'Assigned by region'),
      estimatedMealsPerDay: mealsPerDay.trim(),
      notes: compiledNotes,
    };

    setSubmittingRfq(true);
    setFormError(null);
    setFormNeedsAuth(false);
    try {
      const result = await submitClientRequestHybrid({
        ...payload,
        country,
        cartSnapshot: cartItems.length > 0 ? [...cartItems] : undefined,
      });

      if (!result.ok || !result.request) {
        setFormNeedsAuth(Boolean(result.needsSignIn));
        setFormError(
          result.errorMessageAr ||
            (isRtl ? 'تعذر حفظ وإرسال الطلب حالياً.' : 'Failed to save request.')
        );
        return;
      }

      const savedSubmission: Phase1RfqSubmission = result.request;

      onSubmitRfq(savedSubmission);
      setLastSubmitted(savedSubmission);
      setTrackQuery(savedSubmission.id);
      setIsReviewingBeforeSend(false);
      setOrgName('');
      setContactName('');
      setPhone('');
      setEmail('');
      setMealsPerDay('');
      setNotes('');
    } catch {
      setFormError(isRtl ? 'تعذر الاتصال بالخادم لحفظ الطلب.' : 'Network error.');
    } finally {
      setSubmittingRfq(false);
    }
  };

  const catalogEntries = useMemo(() => {
    const metadataByItemId: Record<
      string,
      {
        supportsDelivery: boolean;
        supportsPickup: boolean;
        popularityRank: number;
        coverageRank: number;
      }
    > = {
      hs_meal_1: { supportsDelivery: true, supportsPickup: true, popularityRank: 2, coverageRank: 2 },
      hs_meal_2: { supportsDelivery: true, supportsPickup: true, popularityRank: 5, coverageRank: 2 },
      ma_meal_1: { supportsDelivery: true, supportsPickup: false, popularityRank: 1, coverageRank: 1 },
      ma_meal_2: { supportsDelivery: true, supportsPickup: true, popularityRank: 3, coverageRank: 1 },
      ah_meal_1: { supportsDelivery: true, supportsPickup: false, popularityRank: 4, coverageRank: 3 },
      ah_meal_2: { supportsDelivery: false, supportsPickup: true, popularityRank: 6, coverageRank: 3 },
    };

    const entries = THREE_CENTRAL_KITCHENS.flatMap((k) =>
      k.sampleMenuItems.map((m, idx) => {
        const meta = metadataByItemId[m.id] || {
          supportsDelivery: true,
          supportsPickup: true,
          popularityRank: 10,
          coverageRank: k.isHeadquarters ? 1 : 2,
        };
        return {
          ...m,
          ...meta,
          kitchenId: k.id,
          kitchenNameAr: k.nameAr,
          kitchenNameEn: k.nameEn,
          locationAr: k.locationAr,
          locationEn: k.locationEn,
          categoryTag: idx === 0 ? 'full_meals' : 'breakfast',
        };
      })
    );

    const filtered = entries.filter((item) => {
      if (selectedLocationFilter !== 'all' && item.kitchenId !== selectedLocationFilter)
        return false;
      if (selectedCategory !== 'all' && item.categoryTag !== selectedCategory)
        return false;
      if (fulfillmentFilter === 'delivery' && !item.supportsDelivery) return false;
      if (fulfillmentFilter === 'pickup' && !item.supportsPickup) return false;
      return true;
    });

    if (sortBy === 'most_ordered') {
      return [...filtered].sort((a, b) => a.popularityRank - b.popularityRank);
    }
    if (sortBy === 'nearest') {
      return [...filtered].sort((a, b) => a.coverageRank - b.coverageRank);
    }
    return filtered;
  }, [selectedCategory, selectedLocationFilter, fulfillmentFilter, sortBy]);

  const currentServiceInfo = TWELVE_SERVICES.find(
    (s) => s.targetSection === activeSection
  );

  // 1) Client Contracting Hub: 3 Real Interactive Action Portals
  if (isFormView) {
    const getReviewStepIndex = (status: Phase1RfqSubmission['status']) => {
      if (status === 'تم الاعتماد' || status === 'مرفوض') return 3;
      if (status === 'بانتظار اعتماد السعر') return 2;
      if (status === 'قيد المراجعة') return 1;
      return 0;
    };

    return (
      <div className="max-w-3xl mx-auto space-y-4 pb-3">
        {/* Top Interactive 3-Button Action Bar */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D000A8]/22 shadow-sm">
          <button
            type="button"
            id="basit-btn-join-client"
            onClick={() => {
              setClientFlowTab('join_client');
              setIsReviewingBeforeSend(false);
            }}
            className={`min-h-[48px] px-2 py-2 rounded-xl text-[11px] font-black leading-tight text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
              clientFlowTab === 'join_client'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/20 hover:border-[#68005F]'
            }`}
          >
            <UserPlus
              className={`w-4 h-4 shrink-0 ${
                clientFlowTab === 'join_client' ? 'text-white' : 'text-[#68005F]'
              }`}
            />
            <span>{isRtl ? 'انضم كعميل' : 'Join as Client'}</span>
          </button>

          <button
            type="button"
            id="basit-btn-pending-review"
            onClick={() => setClientFlowTab('pending_review')}
            className={`min-h-[48px] px-2 py-2 rounded-xl text-[11px] font-black leading-tight text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
              clientFlowTab === 'pending_review'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/20 hover:border-[#68005F]'
            }`}
          >
            <ClipboardCheck
              className={`w-4 h-4 shrink-0 ${
                clientFlowTab === 'pending_review' ? 'text-white' : 'text-[#68005F]'
              }`}
            />
            <span>{isRtl ? 'تعاقد قيد المراجعة' : 'Pending Review'}</span>
          </button>

          <button
            type="button"
            id="basit-btn-active-client"
            onClick={() => setClientFlowTab('active_portal')}
            className={`min-h-[48px] px-2 py-2 rounded-xl text-[11px] font-black leading-tight text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
              clientFlowTab === 'active_portal'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/20 hover:border-[#68005F]'
            }`}
          >
            <Building2
              className={`w-4 h-4 shrink-0 ${
                clientFlowTab === 'active_portal' ? 'text-white' : 'text-[#68005F]'
              }`}
            />
            <span>{isRtl ? 'عميل متعاقد نشط' : 'Active Client'}</span>
          </button>
        </div>

        {/* ACTION VIEW 3: ACTIVE CONTRACTED CLIENT FULL PORTAL */}
        {clientFlowTab === 'active_portal' && (
          <ActiveContractedClientPortal
            lang={lang}
            isOwnerAdmin={isOwnerAdmin}
            onOpenAuthGate={() => onOpenAuthGate?.()}
            onOpenJoinClient={() => setClientFlowTab('join_client')}
            onOpenPendingReview={() => setClientFlowTab('pending_review')}
            onOpenOwnerFinance={onOpenOwnerFinance}
            onShowToast={onShowToast}
          />
        )}

        {/* ACTION VIEW 2: PENDING CONTRACT REVIEW LIVE TRACKER */}
        {clientFlowTab === 'pending_review' && (
          <div className="space-y-4">
            <div className="p-4 rounded-3xl bg-white border border-[#D000A8]/22 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-[#68005F]">
                      {isRtl ? 'حالة طلب التعاقد' : 'Contract Request Status'}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadTrackingStatus()}
                  aria-label={isRtl ? 'تحديث الحالة' : 'Refresh'}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF9F6] border border-[#D000A8]/25 flex items-center justify-center cursor-pointer hover:border-[#68005F]"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-[#68005F] ${
                      trackLoading ? 'animate-spin' : ''
                    }`}
                  />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setHasSearchedTrack(true);
                  void loadTrackingStatus(trackQuery);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#68005F] absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    type="text"
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    placeholder={
                      isRtl
                        ? 'رقم المتابعة (مثال: QT-2026-...) أو الهاتف أو الإيميل'
                        : 'Tracking ID (QT-2026-...), phone, or email'
                    }
                    className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="min-h-[44px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {isRtl ? 'فحص الحالة' : 'Check'}
                </button>
              </form>
            </div>

            {/* Entity Registration Status Cards (if pending company/kitchen application exists) */}
            {trackedEntities.map((ent) => {
              const statusText =
                ent.approvalStatus === 'approved'
                  ? isRtl
                    ? 'معتمد — يمكنك الدخول لبوابة العميل المتعاقد النشط'
                    : 'Approved — Active Client Portal Ready'
                  : ent.approvalStatus === 'rejected'
                    ? isRtl
                      ? 'مرفوض'
                      : 'Rejected'
                    : isRtl
                      ? 'قيد المراجعة لدى إدارة المنصة'
                      : 'Under Platform Review';
              return (
                <div
                  key={ent.applicationId}
                  className="p-4 rounded-3xl bg-white border border-[#D000A8]/22 space-y-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-[#111111]">
                        {ent.entityName}
                      </div>
                      <div className="text-[11px] font-bold text-[#68005F]">
                        {ent.requestedKind === 'central_kitchen'
                          ? isRtl
                            ? 'طلب اعتماد مطبخ مركزي'
                            : 'Central Kitchen Accreditation Request'
                          : isRtl
                            ? 'طلب تسجيل شركة متعاقدة'
                            : 'Corporate Client Registration'}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 ${
                        ent.approvalStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                          : ent.approvalStatus === 'rejected'
                            ? 'bg-rose-50 text-rose-800 border border-rose-300'
                            : 'bg-[#FAF9F6] text-[#68005F] border border-[#D000A8]/25'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>
                  <p className="text-xs text-[#111111]">
                    {ent.reviewNote}
                  </p>
                  {ent.approvalStatus === 'approved' && (
                    <button
                      type="button"
                      onClick={() => setClientFlowTab('active_portal')}
                      className="w-full min-h-[44px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                    >
                      {isRtl ? 'فتح بوابة العميل المتعاقد النشط ←' : 'Open Active Client Portal'}
                    </button>
                  )}
                </div>
              );
            })}

            {/* Matched RFQ / Contracting Requests with Step-by-Step Progression */}
            {trackedRequests.length > 0 ? (
              <div className="space-y-3">
                {trackedRequests.map((reqItem) => {
                  const stepIdx = getReviewStepIndex(reqItem.status);
                  const stepLabels = isRtl
                    ? [
                        'تم الاستلام',
                        'قيد المراجعة',
                        'اعتماد التسعير',
                        reqItem.status === 'مرفوض' ? 'مرفوض' : 'معتمد ونشط',
                      ]
                    : [
                        'Received',
                        'Under Review',
                        'Pricing Approval',
                        reqItem.status === 'مرفوض' ? 'Rejected' : 'Approved & Active',
                      ];
                  return (
                    <div
                      key={reqItem.id}
                      className="p-4 rounded-3xl bg-white border border-[#D000A8]/22 space-y-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-black text-[#68005F] tabular-nums" dir="ltr">
                            {reqItem.id}
                          </div>
                          <div className="text-sm font-black text-[#111111] truncate">
                            {reqItem.organizationOrKitchenName}
                          </div>
                          <div className="text-[11px] font-bold text-[#4A4A4A]">
                            {reqItem.serviceCategory} · {reqItem.targetKitchen}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-black shrink-0 ${
                            reqItem.status === 'تم الاعتماد'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                              : reqItem.status === 'مرفوض'
                                ? 'bg-rose-50 text-rose-800 border border-rose-300'
                                : 'bg-[#FAF9F6] text-[#68005F] border border-[#D000A8]/25'
                          }`}
                        >
                          {reqItem.status}
                        </span>
                      </div>

                      {/* Real 4-Milestone Visual Progress */}
                      <div className="grid grid-cols-4 gap-1.5">
                        {stepLabels.map((lbl, idx) => {
                          const done = idx <= stepIdx;
                          return (
                            <div
                              key={lbl}
                              className={`p-2 rounded-xl text-center text-[10px] font-black border ${
                                done
                                  ? reqItem.status === 'مرفوض' && idx === 3
                                    ? 'bg-rose-600 text-white border-rose-400'
                                    : 'basit-glass-btn-primary text-white border-[#D000A8]'
                                  : 'bg-[#FAF9F6] text-[#4A4A4A] border-[#D000A8]/20'
                              }`}
                            >
                              {idx + 1}. {lbl}
                            </div>
                          );
                        })}
                      </div>

                      {reqItem.reviewNote && (
                        <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/20 text-xs font-medium text-[#111111]">
                          {reqItem.reviewNote}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10.5px] font-bold text-[#4A4A4A] tabular-nums">
                        <span>{isRtl ? `المسؤول: ${reqItem.contactName}` : reqItem.contactName}</span>
                        <span dir="ltr">{(reqItem.updatedAt || reqItem.createdAt).slice(0, 16)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              !trackLoading &&
              trackedEntities.length === 0 && (
                <div className="p-6 rounded-3xl bg-white border border-[#D000A8]/22 text-center space-y-3 shadow-sm">
                  <p className="text-xs font-bold text-[#111111]">
                    {hasSearchedTrack
                      ? isRtl
                        ? 'لم يتم العثور على طلب مطابق لرقم المتابعة أو الهاتف المدخل.'
                        : 'No request matched your search.'
                      : isRtl
                        ? 'أدخل رقم المتابعة (مثال: QT-2026-xxxx) أو رقم الهاتف المسجل لعرض المرحلة الحالية لطلبك.'
                        : 'Enter your tracking code or phone number to inspect live contract review progress.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setClientFlowTab('join_client')}
                    className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                  >
                    {isRtl ? 'تقديم طلب انضمام جديد ←' : 'Submit New Client Request'}
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* ACTION VIEW 1: JOIN AS CLIENT / QUOTATION */}
        {clientFlowTab === 'join_client' && (
          <>

        {/* Confirmed Order Receipt */}
        {lastSubmitted && (
          <div className="p-5 rounded-3xl bg-white border-2 border-emerald-500/70 space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-[#68005F] font-black text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>
                {isRtl
                  ? 'تم استلام طلبك وحفظه بنجاح!'
                  : 'Your request has been saved and confirmed!'}
              </span>
            </div>
            <div className="text-xs font-bold text-[#111111] leading-relaxed space-y-1.5">
              <p>
                {isRtl ? 'رقم المتابعة المرجعي: ' : 'Tracking Code: '}
                <span dir="ltr" className="font-mono font-black text-[#68005F] underline tabular-nums">
                  {lastSubmitted.id}
                </span>
              </p>
              <p>
                {isRtl
                  ? `الجهة: ${lastSubmitted.organizationOrKitchenName} · المسؤول: ${lastSubmitted.contactName} (${lastSubmitted.dialCode} ${lastSubmitted.phone})`
                  : `Entity: ${lastSubmitted.organizationOrKitchenName} · Contact: ${lastSubmitted.contactName}`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTrackQuery(lastSubmitted.id);
                  setHasSearchedTrack(true);
                  setClientFlowTab('pending_review');
                }}
                className="min-h-[40px] mt-1 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                {isRtl ? 'متابعة حالة الطلب الآن ←' : 'Track Request Status'}
              </button>
            </div>
          </div>
        )}

        {/* Pre-Send Review & Edit Screen */}
        {isReviewingBeforeSend ? (
          <div className="p-6 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-[#D000A8]/20 pb-3">
              <h3 className="text-base font-black text-[#68005F]">
                {isRtl
                  ? 'مراجعة وتعديل بيانات الطلب قبل الإرسال النهائي'
                  : 'Review & Edit Request Before Sending'}
              </h3>
              <button
                type="button"
                onClick={() => setIsReviewingBeforeSend(false)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-xs font-extrabold text-[#111111] flex items-center gap-1.5 cursor-pointer hover:border-[#68005F]"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#68005F]" />
                <span>{isRtl ? 'تعديل البيانات' : 'Edit Fields'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18">
                <div className="text-[#68005F] font-bold">
                  {isRtl ? 'الجهة / المطبخ' : 'Organization / Kitchen'}
                </div>
                <div className="font-black text-[#111111] mt-0.5">{orgName}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18">
                <div className="text-[#68005F] font-bold">
                  {isRtl ? 'المسؤول والهاتف' : 'Contact & Phone'}
                </div>
                <div className="font-black text-[#111111] mt-0.5">
                  {contactName} · <span dir="ltr" className="tabular-nums">{selectedCountryObj.dialCode} {phone}</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18">
                <div className="text-[#68005F] font-bold">
                  {isRtl ? 'نطاق الخدمة' : 'Service Scope'}
                </div>
                <div className="font-black text-[#111111] mt-0.5">
                  {isTestSampleMode
                    ? isRtl
                      ? `عينة تذوق Test (${testDate} · ${testShift})`
                      : `Test Sample (${testDate})`
                    : serviceCat}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18">
                <div className="text-[#68005F] font-bold">
                  {isRtl ? 'الكمية / المطبخ' : 'Capacity / Kitchen'}
                </div>
                <div className="font-black text-[#111111] mt-0.5">
                  {mealsPerDay || '—'} · {targetKitchen || (isRtl ? 'حسب النطاق' : 'Auto')}
                </div>
              </div>
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 space-y-2.5">
                <div className="flex items-start gap-2 text-xs font-bold text-rose-900 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
                {formNeedsAuth && onOpenAuthGate && (
                  <button
                    type="button"
                    onClick={onOpenAuthGate}
                    className="min-h-[40px] px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                  >
                    {isRtl ? 'تسجيل الدخول لإرسال الطلب سحابياً ←' : 'Sign In & Submit via Cloud'}
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={submittingRfq}
                onClick={() => void handleConfirmSendRfq()}
                className="min-h-[48px] flex-1 py-3 px-6 rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submittingRfq
                    ? isRtl
                      ? 'جاري الحفظ والإرسال...'
                      : 'Submitting...'
                    : isRtl
                      ? 'تأكيد وإرسال الطلب الآن'
                      : 'Confirm & Submit Request'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsReviewingBeforeSend(false)}
                className="min-h-[48px] py-3 px-5 rounded-full bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-extrabold cursor-pointer hover:border-[#68005F]"
              >
                {isRtl ? 'العودة للتعديل' : 'Back to Edit'}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleValidateAndPreview}
            className="p-5 sm:p-7 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D000A8]/20 pb-4">
              <div className="flex items-start gap-4">
                <Service3DIcon iconKey={formType === 'join_kitchen' ? 'chef' : 'file'} size="md" />
                <div>
                  <h2 className="text-lg font-black text-[#68005F]">
                    {formType === 'join_kitchen' ? t.joinKitchenTitle : t.quoteModalTitle}
                  </h2>
                </div>
              </div>

              {formType === 'quotation' && (
                <button
                  type="button"
                  onClick={() => setIsTestSampleMode((p) => !p)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-black flex items-center gap-1.5 cursor-pointer border transition-colors ${
                    isTestSampleMode
                      ? 'basit-glass-btn-primary text-white border-[#D000A8]'
                      : 'bg-[#FAF9F6] text-[#68005F] border-[#D000A8]/25 hover:border-[#68005F]'
                  }`}
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>
                    {isTestSampleMode
                      ? isRtl
                        ? 'وضع عينة Test مفعّل ✓'
                        : 'Test Sample Mode On ✓'
                      : isRtl
                        ? 'تفعيل طلب عينة Test'
                        : 'Request Test Sample'}
                  </span>
                </button>
              )}
            </div>

            {/* Test Sample Scheduling Block */}
            {formType === 'quotation' && isTestSampleMode && (
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/22 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
                  <CalendarClock className="w-4 h-4" />
                  <span>
                    {isRtl
                      ? 'تحديد موعد وتجربة عينة التذوق والاختبار الميداني (Test Sample):'
                      : 'Schedule Test Sample Tasting Date & Shift:'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1 text-[#111111]">
                      {isRtl ? 'التاريخ المفضل للتجربة *' : 'Preferred Tasting Date *'}
                    </label>
                    <input
                      type="date"
                      value={testDate}
                      onChange={(e) => setTestDate(e.target.value)}
                      className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] focus:outline-none focus:border-[#68005F]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-[#111111]">
                      {isRtl ? 'الوردية / التوقيت المفضل *' : 'Preferred Shift *'}
                    </label>
                    <select
                      value={testShift}
                      onChange={(e) => setTestShift(e.target.value)}
                      className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-white border border-[#D000A8]/25 font-bold text-[#111111] focus:outline-none focus:border-[#68005F]"
                    >
                      <option value="وردية الصباح (08:00 - 11:00)">
                        {isRtl ? 'وردية الصباح (08:00 - 11:00)' : 'Morning Shift (08:00 - 11:00)'}
                      </option>
                      <option value="وردية النهار (12:00 - 15:00)">
                        {isRtl ? 'وردية النهار (12:00 - 15:00)' : 'Day Shift (12:00 - 15:00)'}
                      </option>
                      <option value="الوردية المسائية (18:00 - 21:00)">
                        {isRtl ? 'الوردية المسائية (18:00 - 21:00)' : 'Evening Shift (18:00 - 21:00)'}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {cartItems.length > 0 && formType === 'quotation' && (
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/22 text-xs text-[#111111] space-y-1">
                <div className="font-black text-[#68005F]">
                  {isRtl
                    ? `سيتم إرفاق بنود سلة الطلبات الحالية (${cartItems.length} أصناف):`
                    : `Current Cart Items Included (${cartItems.length} items):`}
                </div>
                <div className="text-[11px] font-bold text-[#111111]">
                  {cartItems
                    .map((c) => `${isRtl ? c.nameAr : c.nameEn} (×${c.quantity})`)
                    .join(' · ')}
                </div>
              </div>
            )}

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {formType === 'join_kitchen'
                    ? isRtl
                      ? 'اسم المطبخ / الشركة *'
                      : 'Kitchen / Company Name *'
                    : isRtl
                      ? 'اسم الشركة / الجهة / العميل *'
                      : 'Organization / Client Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder={isRtl ? 'مثال: مصنع النيل الهندسي' : 'e.g. Nile Engineering Co.'}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'اسم المسؤول المباشر *' : 'Contact Person *'}
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={isRtl ? 'الاسم الكامل' : 'Full name'}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'رقم الهاتف *' : 'Phone Number *'}
                </label>
                <div className="flex items-center rounded-xl bg-white border border-[#D000A8]/25 focus-within:border-[#68005F] overflow-hidden">
                  <div className="px-3 py-2.5 bg-[#FAF9F6] border-e border-[#D000A8]/20 flex items-center gap-1.5 shrink-0">
                    <OfficialCountryFlag country={selectedCountryObj.code} className="w-5 h-3.5" />
                    <span className="text-xs font-mono font-bold text-[#111111] tabular-nums" dir="ltr">
                      {selectedCountryObj.dialCode}
                    </span>
                  </div>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10XXXXXXXX"
                    className="min-h-[44px] flex-1 px-3 py-2.5 text-xs text-[#111111] placeholder:text-[#4A4A4A] bg-transparent focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@company.com"
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'نطاق الخدمة المطلوب' : 'Service Type'}
                </label>
                <select
                  value={serviceCat}
                  onChange={(e) => setServiceCat(e.target.value)}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs font-bold text-[#111111] focus:outline-none"
                >
                  <option value="إعاشة شركات ومصانع">{isRtl ? 'إعاشة شركات ومصانع' : 'Factory & Corporate Catering'}</option>
                  <option value="وجبات يومية">{isRtl ? 'وجبات يومية' : 'Daily Meals'}</option>
                  <option value="بوفيهات وأفراح ومناسبات">{isRtl ? 'بوفيهات وأفراح ومناسبات' : 'Banquets & Weddings'}</option>
                  <option value="بطاقات هدايا ومجالس">{isRtl ? 'بطاقات هدايا ومجالس' : 'Gift Cards & Majlis'}</option>
                  <option value="تأهيل مطبخ مركزي">{isRtl ? 'تأهيل مطبخ مركزي' : 'Central Kitchen Partnership'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'المطبخ المركزي المفضل' : 'Preferred Central Kitchen'}
                </label>
                <select
                  value={targetKitchen}
                  onChange={(e) => setTargetKitchen(e.target.value)}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs font-bold text-[#111111] focus:outline-none"
                >
                  <option value="">{isRtl ? 'تحديد تلقائي حسب المنطقة' : 'Auto-assign by coverage'}</option>
                  {THREE_CENTRAL_KITCHENS.map((k) => (
                    <option key={k.id} value={isRtl ? k.nameAr : k.nameEn}>
                      {isRtl ? `${k.nameAr} (${k.locationAr})` : `${k.nameEn} (${k.locationEn})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {formType === 'join_kitchen'
                    ? isRtl
                      ? 'الطاقة الإنتاجية اليومية (وجبة/يوم)'
                      : 'Daily Capacity (meals/day)'
                    : isRtl
                      ? 'عدد الوجبات المتوقع يومياً / للمناسبة'
                      : 'Estimated Daily Meals / Guests'}
                </label>
                <input
                  type="text"
                  value={mealsPerDay}
                  onChange={(e) => setMealsPerDay(e.target.value)}
                  placeholder={isRtl ? 'مثال: 250 وجبة' : 'e.g. 250 meals'}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#111111]">
                  {isRtl ? 'ملاحظات ومواصفات إضافية' : 'Additional Specifications & Notes'}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isRtl ? 'الموقع، مواعيد الورديات، متطلبات خاصة' : 'Address, shifts, dietary specs'}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-xs text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none"
                />
              </div>
            </div>

            {/* Mandatory Supplier / Kitchen Compliance Gates */}
            {formType === 'join_kitchen' && (
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/22 space-y-3 text-xs">
                <div className="space-y-1.5">
                  <label className="block font-black text-[#68005F]">
                    {isRtl
                      ? 'خيار المنيو والتسعير (بمراجعة مالك المنصة):'
                      : 'Menu Track (Reviewed by Platform Owner):'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setKitchenMenuOption('own_menu')}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-start font-bold cursor-pointer transition-all ${
                        kitchenMenuOption === 'own_menu'
                          ? 'basit-glass-btn-primary text-white border-[#D000A8]'
                          : 'bg-white text-[#111111] border-[#D000A8]/25 hover:border-[#68005F]'
                      }`}
                    >
                      {isRtl
                        ? 'العمل بقائمة المطبخ الخاصة'
                        : "Use Kitchen's Own Menu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setKitchenMenuOption('worker_catering')}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-start font-bold cursor-pointer transition-all ${
                        kitchenMenuOption === 'worker_catering'
                          ? 'basit-glass-btn-primary text-white border-[#D000A8]'
                          : 'bg-white text-[#111111] border-[#D000A8]/25 hover:border-[#68005F]'
                      }`}
                    >
                      {isRtl
                        ? 'منيو إعاشة عاملين مقترح'
                        : 'Proposed Worker Catering Menu'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-black text-[#68005F]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isRtl
                      ? 'الالتزام باشتراطات النظافة وHACCP للشركة الوطنية اللوجستية:'
                      : 'National Logistics Hygiene & HACCP Gates:'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    [
                      gateHaccp,
                      setGateHaccp,
                      isRtl ? 'تطبيق اشتراطات الهاسب وسلامة الغذاء (HACCP)' : 'HACCP & Food Safety Certified',
                    ],
                    [
                      gateEta,
                      setGateEta,
                      isRtl ? 'الربط مع الفاتورة الإلكترونية المصرية (ETA)' : 'ETA E-Invoice Ready',
                    ],
                    [
                      gateTaxRegistry,
                      setGateTaxRegistry,
                      isRtl ? 'سجل تجاري وبطاقة ضريبية سارية' : 'Valid Commercial & Tax Registry',
                    ],
                    [
                      gateInspection,
                      setGateInspection,
                      isRtl ? 'جاهزية المعاينة الميدانية وسحب العينات' : 'Field Inspection & Sampling Ready',
                    ],
                  ].map(([checked, setter, lbl], idx) => (
                    <label
                      key={idx}
                      className="min-h-[44px] p-2.5 rounded-xl bg-white border border-[#D000A8]/25 flex items-center gap-2 font-bold text-[#111111] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked as boolean}
                        onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)}
                        className="w-4 h-4 accent-[#68005F]"
                      />
                      <span>{lbl as string}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[48px] w-full py-3.5 px-6 rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black transition-all cursor-pointer"
            >
              {isRtl ? 'مراجعة الطلب قبل الإرسال ←' : 'Review Before Submitting →'}
            </button>
          </form>
        )}

        {/* Saved Requests History */}
        {rfqSubmissions.length > 0 && (
          <div className="p-5 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-[#68005F]">
              {isRtl ? 'الطلبات المحفوظة' : 'Saved Requests Log'}
            </h3>
            <div className="space-y-2">
              {rfqSubmissions.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span dir="ltr" className="font-mono font-black text-[#68005F] me-2 tabular-nums">
                      {r.id}
                    </span>
                    <span className="font-extrabold text-[#111111]">
                      {r.organizationOrKitchenName}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
          </>
        )}
      </div>
    );
  }

  // 2) Invoices Section (RBAC Guarded & Honest No-Fake-Payment State)
  if (activeSection === 'service_invoices') {
    const invoiceTabs = [
      { id: 'my' as const, ar: 'فواتيري', en: 'My Invoices' },
      { id: 'due' as const, ar: 'المستحقة', en: 'Due' },
      { id: 'paid' as const, ar: 'المدفوعة', en: 'Paid' },
      { id: 'history' as const, ar: 'سجل المدفوعة', en: 'Payment History' },
    ];

    return (
      <div className="space-y-5 pb-10">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigateSection('home')}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-xs font-extrabold text-[#111111] cursor-pointer shadow-xs"
          >
            <BackIcon className="w-4 h-4 text-[#68005F]" />
            <span>{t.nav.home}</span>
          </button>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-5">
          <div className="flex items-center gap-4">
            <Service3DIcon iconKey="receipt" size="md" />
            <div>
              <h2 className="text-lg font-black text-[#68005F]">
                {isRtl ? 'بوابة الفواتير والسداد الإلكتروني' : 'Invoices & Payments Portal'}
              </h2>
              <p className="text-xs font-medium text-[#4A4A4A]">
                {isRtl
                  ? 'معزولة بالكامل وفق صلاحية الحساب الحالي'
                  : 'Strictly scoped to the active account permissions'}
              </p>
            </div>
          </div>

          {!roleConfig.canViewInvoices ? (
            <div className="p-6 rounded-2xl bg-rose-50 border border-rose-300 text-center space-y-3">
              <Lock className="w-8 h-8 text-rose-600 mx-auto" />
              <h3 className="text-sm font-black text-[#111111]">
                {isRtl
                  ? 'يتطلب عرض الفواتير تسجيل الدخول بحساب أفراد أو شركات'
                  : 'Invoices Access Requires Individual or Corporate Login'}
              </h3>
              <p className="text-xs font-medium text-[#4A4A4A] max-w-md mx-auto leading-relaxed">
                {isRtl
                  ? 'يمكنك التصفح بحرية كزائر، وعند طلب استعراض الفواتير يرجى الدخول أو اختيار حسابك من تبويب الحساب والصلاحيات.'
                  : 'Browsing as Visitor is open everywhere; sign in via the Account tab to inspect invoices.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigateSection('admin')}
                className="min-h-[44px] px-6 py-2.5 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold cursor-pointer"
              >
                {isRtl ? 'الانتقال لتسجيل الدخول والصلاحيات' : 'Go to Account & Permissions'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 border-b border-[#D000A8]/20 pb-3">
                {invoiceTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setInvoiceTab(tab.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                      invoiceTab === tab.id
                        ? 'basit-glass-btn-primary text-white'
                        : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#68005F]'
                    }`}
                  >
                    {isRtl ? tab.ar : tab.en}
                  </button>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/22 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <ShieldAlert className="w-8 h-8 text-[#68005F] shrink-0" />
                <div className="space-y-1">
                  <div className="text-sm font-black text-[#68005F]">
                    {isRtl
                      ? 'بانتظار الربط المحاسبي وبوابة الدفع الحقيقية'
                      : 'Awaiting Accounting & Live Payment Gateway Integration'}
                  </div>
                  <p className="text-xs font-medium text-[#111111] leading-relaxed">
                    {isRtl
                      ? 'لا يتم عرض فواتير مالية وهمية أو إتمام عمليات دفع صورية. سيظهر هنا رصيد وفواتير منشأتك بمجرد اعتماد الربط البنكي أو استخدام بوابة التجار.'
                      : 'No simulated payments are processed in Phase 1. Real invoices populate once payment gateway integration is activated.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3) All 12 Services & Filtered Meals/Offers/Gift Cards/Hygiene Workspace
  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigateSection('home')}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-xs font-extrabold text-[#111111] cursor-pointer shadow-xs"
        >
          <BackIcon className="w-4 h-4 text-[#68005F]" />
          <span>{t.nav.home}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('quotation')}
          className="min-h-[44px] px-5 py-2.5 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
        >
          <FileText className="w-4 h-4 text-white" />
          <span>{t.heroPrimaryCta}</span>
        </button>
      </div>

      {/* Active Service Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-3">
        <div className="flex items-center gap-4">
          <Service3DIcon iconKey={currentServiceInfo?.iconKey || 'utensils'} size="md" />
          <div>
            <span className="text-[11px] font-extrabold text-[#68005F]">
              {t.brandName} — {t.servicesHeading}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-[#68005F]">
              {currentServiceInfo
                ? isRtl
                  ? currentServiceInfo.titleAr
                  : currentServiceInfo.titleEn
                : isRtl
                  ? 'كتالوج الوجبات والخدمات الموحد'
                  : 'Unified Meals & Services Catalog'}
            </h2>
            <p className="text-xs font-medium text-[#111111] mt-0.5">
              {currentServiceInfo
                ? isRtl
                  ? currentServiceInfo.subtitleAr
                  : currentServiceInfo.subtitleEn
                : isRtl
                  ? 'استعرض الأقسام الغذائية الـ 15 واطلب عرض سعر فوري لأي خدمة'
                  : 'Browse the 15 food categories and request an official quote'}
            </p>
          </div>
        </div>

        {activeSection === 'service_gifts' && (
          <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 text-xs font-semibold text-[#111111] leading-relaxed">
            {isRtl
              ? 'تشمل فئة بطاقات الهدايا: الهدايا المؤسسية، منتجات البن المحمص، العسل الطبيعي، العطارة المختارة، والتمور الفاخرة. الأسعار والتوافر لكل باقة: بانتظار اعتماد البيانات.'
              : 'Gift Cards include corporate gift boxes, coffee, natural honey, spices, and premium dates. Final package pricing: Awaiting Data Approval.'}
          </div>
        )}
        {activeSection === 'service_hygiene' && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-950 leading-relaxed flex flex-wrap items-center justify-between gap-3">
            <span>
              {isRtl
                ? 'يتم تطبيق معايير HACCP وISO 22000 وفحوصات السحب الحراري والعينات داخل المطابخ المركزية الثلاثة بإشراف إدارات الجودة والسلامة الغذائية.'
                : 'HACCP & ISO 22000 hygiene protocols, temperature tracking, and lab sampling are enforced across all 3 Central Kitchens.'}
            </span>
            {onOpenHaccpHub && (
              <button
                type="button"
                onClick={onOpenHaccpHub}
                className="min-h-[44px] px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs shrink-0 cursor-pointer"
              >
                {isRtl ? 'فتح منظومة التفتيش والهاسب HACCP' : 'Open HACCP Inspection Hub'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filters & Sorting Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
            <SlidersHorizontal className="w-4 h-4 text-[#68005F]" />
            <span>
              {isRtl ? 'الفلاتر والتصنيفات الغذائية (15 تصنيف)' : 'Filters & Food Categories (15)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLocationFilter}
              onChange={(e) => setSelectedLocationFilter(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#68005F]"
            >
              <option value="all">{isRtl ? 'كل المناطق والمطابخ' : 'All Kitchens & Locations'}</option>
              {THREE_CENTRAL_KITCHENS.map((k) => (
                <option key={k.id} value={k.id}>
                  {isRtl ? k.locationAr : k.locationEn}
                </option>
              ))}
            </select>

            <select
              value={fulfillmentFilter}
              onChange={(e) => setFulfillmentFilter(e.target.value as 'all' | 'delivery' | 'pickup')}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#68005F]"
            >
              <option value="all">{isRtl ? 'الكل (توصيل واستلام)' : 'Delivery & Pickup'}</option>
              <option value="delivery">{isRtl ? 'التوصيل للموقع' : 'Site Delivery'}</option>
              <option value="pickup">{isRtl ? 'الاستلام من المطبخ' : 'Kitchen Pickup'}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'most_ordered' | 'nearest')}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#68005F]"
            >
              <option value="default">{isRtl ? 'الترتيب الافتراضي' : 'Default Sort'}</option>
              <option value="most_ordered">{isRtl ? 'الأكثر طلباً' : 'Most Ordered'}</option>
              <option value="nearest">{isRtl ? 'الأقرب لنطاق الخدمة' : 'Nearest Coverage'}</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[44px] shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'basit-glass-btn-primary text-white'
                : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#68005F]'
            }`}
          >
            {isRtl ? 'كل التصنيفات' : 'All Categories'}
          </button>
          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[44px] shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'basit-glass-btn-primary text-white'
                  : 'bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] hover:border-[#68005F]'
              }`}
            >
              {isRtl ? cat.ar : cat.en}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Results Grid */}
      {catalogEntries.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-[#D000A8]/22 shadow-sm text-center space-y-3">
          <Filter className="w-8 h-8 text-[#68005F] mx-auto" />
          <p className="text-sm font-black text-[#68005F]">
            {isRtl
              ? 'الأصناف التفصيلية لهذا التصنيف بانتظار اعتماد البيانات والأسعار'
              : 'Detailed items for this category are Awaiting Data Approval'}
          </p>
          <p className="text-xs font-medium text-[#111111]">
            {isRtl
              ? 'يمكنك طلب عرض سعر مخصص لهذا التصنيف مباشرةً وسيتولى فريق التشغيل إعداد القائمة المعتمدة.'
              : 'You can submit an official Quotation Request for this category directly.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigateSection('quotation')}
            className="min-h-[44px] mt-2 px-6 py-3 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold cursor-pointer"
          >
            {t.heroPrimaryCta}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalogEntries.map((item) => (
            <div
              key={item.id}
              className="rounded-[18px] p-0 overflow-hidden bg-white border border-[#D000A8]/22 shadow-sm flex flex-col justify-between"
            >
              <div>
                {item.dishImageUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#FAF9F6]">
                    <img
                      src={item.dishImageUrl}
                      alt={isRtl ? item.nameAr : item.nameEn}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-black text-[#68005F]">
                      {isRtl ? item.nameAr : item.nameEn}
                    </h4>
                    <span className="text-[10px] font-bold text-[#68005F] bg-[#FAF9F6] border border-[#D000A8]/25 px-2.5 py-0.5 rounded-full shrink-0">
                      {t.awaitingApproval}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-[#4A4A4A]">
                    {isRtl ? item.kitchenNameAr : item.kitchenNameEn}
                  </p>
                  <p className="text-xs font-medium text-[#111111] leading-relaxed">
                    {isRtl ? item.descAr : item.descEn}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-3 border-t border-[#D000A8]/15 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4A4A4A] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-[#68005F]" />
                  <span>{isRtl ? 'السعر عند الاعتماد' : 'Price on approval'}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAddToCart({
                      id: item.id,
                      nameAr: item.nameAr,
                      nameEn: item.nameEn,
                      kitchenNameAr: item.kitchenNameAr,
                      kitchenNameEn: item.kitchenNameEn,
                      approvedPrice: item.approvedPrice,
                      imageUrl: item.dishImageUrl,
                    })
                  }
                  className="min-h-[44px] px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-white" />
                  <span>{t.addToCartTest}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
