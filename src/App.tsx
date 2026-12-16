import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { CheckCircle2, ChefHat, UtensilsCrossed } from 'lucide-react';
import {
  auth,
  ecosystemGoogleSignIn,
  ecosystemFacebookSignIn,
  ecosystemAppleSignIn,
  redirectAuthResultPromise,
  getLastSocialAuthErrorMessage,
  logout,
} from './lib/firebase';
import { safeFetchJson } from './lib/safeFetch';
import { OwnerCmsProvider } from './context/OwnerCmsContext';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  type CentralKitchenId,
  type CountryCode,
  type LanguageCode,
  type OrganizedCateringMenu,
  SUPPORTED_COUNTRIES,
} from './data/phase1Data';
import {
  fetchBasetCardStatus,
  type BasetCardRecord,
  type BasetRedemptionRecord,
} from './services/basetBenefitsService';
import { submitClientRequestHybrid } from './services/clientRequestFirestoreService';
import { SplashScreenView } from './components/phase1/SplashScreenView';
import { AboutBasitModal } from './components/phase1/AboutBasitModal';
import {
  MobileHeader,
  type ExtendedAppRoute,
} from './components/phase1/MobileHeader';
import { BottomNavBar } from './components/phase1/BottomNavBar';
import { SectorsHubView } from './components/phase1/SectorsHubView';
import { BasitHealthySectorView } from './components/phase1/BasitHealthySectorView';
import {
  FactorySystemSectorView,
  type FactoryTab,
} from './components/phase1/FactorySystemSectorView';
import { OwnerFinanceSectorGateView } from './components/phase1/OwnerFinanceSectorGateView';
import { Phase1HomeView } from './components/Phase1HomeView';
import { Phase1KitchensView } from './components/Phase1KitchensView';
import {
  Phase1ServicesHub,
  type Phase1RfqSubmission,
} from './components/Phase1ServicesHub';
import { MenusHubView } from './components/MenusHubView';
import { BasetMealsView } from './components/BasetMealsView';
import { BasetCardShowcaseView } from './components/BasetCardShowcaseView';
import { BasetFoodBenefitsView } from './components/BasetFoodBenefitsView';
import { BasetFamilyEntertainmentView } from './components/BasetFamilyEntertainmentView';
import type { BasetProgramTab } from './components/BasetBenefitsHeaderNav';
import { AlAinVisitorWorldView } from './components/AlAinVisitorWorldView';
import {
  Phase1CartDrawer,
  type Phase1CartItem,
} from './components/Phase1CartDrawer';
import {
  AndroidCateringModals,
  type AndroidModalType,
} from './components/AndroidCateringModals';
import { InteractivePaymentModal } from './components/InteractivePaymentModal';
import {
  Phase1LoginView,
  type OtpCustomerSession,
} from './components/Phase1LoginView';
import { GreenNileHarvestExportView } from './components/GreenNileHarvestExportView';
import { BasitZeroHub } from './components/basitZero/BasitZeroHub';
import type { BzCartItem } from './components/basitZero/BasitZeroCustomerView';
import { ExclusivePromoModule } from './components/promo/ExclusivePromoModule';
import { OrdersHubView } from './components/OrdersHubView';
import { GeminiAssistantModal } from './components/GeminiAssistantModal';
import { BasitDailyRewardsView } from './components/rewards/BasitDailyRewardsView';
import { fetchDailyRewardsState } from './services/dailyRewardsService';
import type { PublicDailyRewardsStateResponse } from './types/dailyRewards';
import type { PrintableDocData, PrintableDocType } from './types/dashboard';
import type { GeminiAssistantResponse } from './services/aiAssistantService';
const PrintableReportModal = React.lazy(() =>
  import('./components/PrintableReportModal').then((m) => ({
    default: m.PrintableReportModal,
  }))
);
const UniversalDocumentBuilderModal = React.lazy(() =>
  import('./components/UniversalDocumentBuilderModal').then((m) => ({
    default: m.UniversalDocumentBuilderModal,
  }))
);
const BasitAiWorkspaceView = React.lazy(() =>
  import('./components/ai/BasitAiWorkspaceView').then((m) => ({
    default: m.BasitAiWorkspaceView,
  }))
);

const STRICT_OWNER_EMAIL = 'hamzaelhelaly08@gmail.com';

const ROUTE_TITLES_AR: Record<ExtendedAppRoute, string> = {
  home: 'BASIT | باسط',
  sectors: 'الخدمات والقطاعات',
  central_kitchens: 'المطابخ المركزية',
  menus: 'المنيوهات',
  baset_meals: 'وجبات باسط',
  business: 'تعاقد العملاء',
  card: 'كارت المزايا',
  orders: 'طلباتي',
  healthy: 'البرامج الغذائية',
  factory: 'نظام المصانع',
  owner_finance: 'إدارة المالك',
  al_ain: 'عالم الزوار',
  auth_gate: 'حسابي',
  gnh_export: 'حصاد النيل الأخضر',
  basit_zero: 'BASIT ZERO',
  ai_studio: 'الاستوديو الذكي والـ 3D',
  daily_rewards: 'عجلة الجوائز اليومية',
};

const ROUTE_TITLES_EN: Record<ExtendedAppRoute, string> = {
  home: 'BASIT | باسط',
  sectors: 'Services & Sectors',
  central_kitchens: 'Central Kitchens',
  menus: 'Catering Menus',
  baset_meals: 'BASIT Meals',
  business: 'Client Contracting',
  card: 'BASIT Benefits',
  orders: 'My Orders',
  healthy: 'Healthy Programs',
  factory: 'Factory System',
  owner_finance: 'Owner Control',
  al_ain: 'Al Ain World',
  auth_gate: 'My Account',
  gnh_export: 'Green Nile Harvest',
  basit_zero: 'BASIT ZERO',
  ai_studio: 'Smart AI & 3D Studio',
  daily_rewards: 'BASIT Daily Rewards',
};

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [replayingWelcome, setReplayingWelcome] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [lang, setLang] = useState<LanguageCode>('ar');
  const [country] = useState<CountryCode>('EG');
  const [darkMode, setDarkMode] = useState(true);

  const [routeHistory, setRouteHistory] = useState<ExtendedAppRoute[]>(['home']);
  const activeRoute = routeHistory[routeHistory.length - 1] || 'home';

  // Preserved sub-navigation states inside sectors
  const [rfqInitialSection, setRfqInitialSection] = useState<'quotation' | 'join_kitchen'>('quotation');
  const [factoryTab, setFactoryTab] = useState<FactoryTab>('lines');
  const [selectedKitchenId, setSelectedKitchenId] = useState<CentralKitchenId | null>(null);
  const [basetTab, setBasetTab] = useState<BasetProgramTab>('baset_card');
  const [authViewMode, setAuthViewMode] = useState<'profile' | 'login'>('login');

  // Auth & RBAC state (Strict Owner protection, zero automatic financial bypass)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [otpSession, setOtpSession] = useState<OtpCustomerSession | null>(null);

  // Cart, Modals & RFQ state (Preview-only in Phase 1 — no real payments executed)
  const [cartItems, setCartItems] = useState<Phase1CartItem[]>([]);
  const [bzCart, setBzCart] = useState<{
    restaurantId: string | null;
    branchId: string | null;
    items: BzCartItem[];
  }>(() => {
    try {
      const raw = window.sessionStorage.getItem('basit_zero_cart_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return { restaurantId: null, branchId: null, items: [] };
  });
  const [bzLaunchTrigger, setBzLaunchTrigger] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCateringModal, setActiveCateringModal] = useState<AndroidModalType>(null);
  const [selectedMenu, setSelectedMenu] = useState<OrganizedCateringMenu | null>(null);
  const [preselectedKitchenName, setPreselectedKitchenName] = useState<string | undefined>(undefined);
  const [rfqSubmissions, setRfqSubmissions] = useState<Phase1RfqSubmission[]>([]);
  const [operationsOrderModalOpen, setOperationsOrderModalOpen] = useState(false);
  const [docBuilderModalOpen, setDocBuilderModalOpen] = useState(false);
  const [reportModalType, setReportModalType] = useState<PrintableDocType>('commercial_invoice');
  const [reportModalCustomData, setReportModalCustomData] = useState<Partial<PrintableDocData> | undefined>(undefined);
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [paymentHubModalOpen, setPaymentHubModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Baset Card non-transactional preview status
  const [cardActivated, setCardActivated] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const [cardRecord, setCardRecord] = useState<BasetCardRecord | null>(null);
  const [cardRedemptions, setCardRedemptions] = useState<BasetRedemptionRecord[]>([]);

  // BASIT Daily Rewards state
  const [rewardsState, setRewardsState] = useState<PublicDailyRewardsStateResponse | null>(null);
  const [dailyRewardsInitialTab, setDailyRewardsInitialTab] = useState<
    'wheel' | 'wallet' | 'notifications' | 'admin'
  >('wheel');
  const [cartPrefilledCoupon, setCartPrefilledCoupon] = useState<string | null>(null);

  const currencyLabel = useMemo(() => {
    const matched = SUPPORTED_COUNTRIES.find((c) => c.code === country);
    return lang === 'en' ? matched?.currencyEn || 'EGP' : matched?.currencyAr || 'ج.م';
  }, [country, lang]);

  const isOwnerAdmin = useMemo(() => {
    const fbEmail = firebaseUser?.email?.toLowerCase() || '';
    const otpEmail = otpSession?.email?.toLowerCase() || '';
    return (
      (Boolean(firebaseUser?.emailVerified) && fbEmail === STRICT_OWNER_EMAIL) ||
      otpSession?.canonicalRole === 'super_admin' ||
      otpSession?.role === 'owner' ||
      otpEmail === STRICT_OWNER_EMAIL
    );
  }, [firebaseUser, otpSession]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('basit_zero_cart_v1', JSON.stringify(bzCart));
    } catch {
      // ignore storage errors
    }
  }, [bzCart]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode, lang]);

  useEffect(() => {
    let active = true;
    void safeFetchJson<{ ok?: boolean; authenticated?: boolean; user?: Record<string, unknown> }>(
      '/api/auth/session',
      { credentials: 'include' }
    ).then((res) => {
      const data = res.data;
      if (!active || !res.ok || !data?.ok || !data.authenticated || !data.user) return;
      const u = data.user;
      setOtpSession({
        email: String(u.email || ''),
        uid: u.uid ? String(u.uid) : undefined,
        username: u.username ? String(u.username) : undefined,
        employeeCode: u.employeeCode ? String(u.employeeCode) : undefined,
        fullName: String(u.fullName || ''),
        verifiedAt: new Date().toLocaleTimeString('ar-EG'),
        role: u.role as OtpCustomerSession['role'],
        canonicalRole: u.canonicalRole as OtpCustomerSession['canonicalRole'],
        tenantId: u.tenantId ? String(u.tenantId) : undefined,
        tenantName: u.tenantName ? String(u.tenantName) : undefined,
        tenantKind: u.tenantKind as OtpCustomerSession['tenantKind'],
        contractedKitchenIds: Array.isArray(u.contractedKitchenIds)
          ? (u.contractedKitchenIds as string[])
          : undefined,
        permissions: Array.isArray(u.permissions)
          ? (u.permissions as string[])
          : undefined,
        approvalStatus: u.approvalStatus as OtpCustomerSession['approvalStatus'],
        authKind: u.authKind as OtpCustomerSession['authKind'],
        ownerPinVerified: Boolean(u.ownerPinVerified),
      });
    });

    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        void user
          .getIdToken()
          .then((idToken) =>
            safeFetchJson<{ ok?: boolean; user?: Record<string, unknown> }>(
              '/api/auth/oauth-session',
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ idToken }),
              }
            )
          )
          .then((res) => {
            const data = res.data;
            if (!active || !res.ok || !data?.ok || !data.user) return;
            const u = data.user;
            setOtpSession((prev) => ({
              email: String(u.email || prev?.email || ''),
              uid: u.uid ? String(u.uid) : prev?.uid,
              username: u.username ? String(u.username) : prev?.username,
              employeeCode: u.employeeCode ? String(u.employeeCode) : prev?.employeeCode,
              fullName: String(u.fullName || prev?.fullName || ''),
              verifiedAt: prev?.verifiedAt || new Date().toLocaleTimeString('ar-EG'),
              role: (u.role as OtpCustomerSession['role']) || prev?.role,
              canonicalRole: (u.canonicalRole as OtpCustomerSession['canonicalRole']) || prev?.canonicalRole,
              tenantId: u.tenantId ? String(u.tenantId) : prev?.tenantId,
              tenantName: u.tenantName ? String(u.tenantName) : prev?.tenantName,
              tenantKind: (u.tenantKind as OtpCustomerSession['tenantKind']) || prev?.tenantKind,
              approvalStatus: u.approvalStatus as OtpCustomerSession['approvalStatus'],
              authKind: 'google_firebase',
              ownerPinVerified: Boolean(u.ownerPinVerified),
            }));
          });
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const refreshBasetCard = useCallback(async () => {
    setCardLoading(true);
    try {
      const res = await fetchBasetCardStatus();
      setCardActivated(Boolean(res.activated));
      setCardRecord(res.card || null);
      setCardRedemptions(res.redemptions || []);
    } catch {
      setCardActivated(false);
      setCardRecord(null);
      setCardRedemptions([]);
    } finally {
      setCardLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBasetCard();
  }, [refreshBasetCard, otpSession?.uid, firebaseUser?.uid]);

  useEffect(() => {
    if (activeRoute === 'card') {
      void refreshBasetCard();
    }
  }, [activeRoute, refreshBasetCard]);

  const refreshRewardsState = useCallback(async () => {
    try {
      const data = await fetchDailyRewardsState();
      setRewardsState(data);
    } catch {
      // ignore if temporarily offline
    }
  }, []);

  useEffect(() => {
    void refreshRewardsState();
  }, [refreshRewardsState, otpSession?.uid, firebaseUser?.uid]);

  useEffect(() => {
    let active = true;
    void safeFetchJson<{ ok?: boolean; requests?: Phase1RfqSubmission[] }>(
      '/api/client-requests',
      { credentials: 'include' }
    ).then((res) => {
      const data = res.data;
      if (!active || !res.ok || !data?.ok || !Array.isArray(data.requests)) return;
      setRfqSubmissions(data.requests);
    });
    return () => {
      active = false;
    };
  }, [otpSession?.uid, firebaseUser?.uid]);

  useEffect(() => {
    const handleOpenCateringModal = (ev: Event) => {
      const customEv = ev as CustomEvent<AndroidModalType>;
      if (customEv.detail) {
        setActiveCateringModal(customEv.detail);
      }
    };
    window.addEventListener('basit:open-catering-modal', handleOpenCateringModal);
    return () => {
      window.removeEventListener('basit:open-catering-modal', handleOpenCateringModal);
    };
  }, []);

  const navigateTo = useCallback((nextRoute: ExtendedAppRoute) => {
    if (nextRoute === 'basit_zero') {
      setBzLaunchTrigger((prev) => prev + 1);
    }
    setRouteHistory((prev) => {
      const current = prev[prev.length - 1];
      if (current === nextRoute) return prev;
      if (nextRoute === 'home') return ['home'];
      return [...prev.slice(-10), nextRoute];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthGate = useCallback(() => {
    setAuthViewMode(firebaseUser || otpSession ? 'profile' : 'login');
    navigateTo('auth_gate');
  }, [firebaseUser, navigateTo, otpSession]);

  const openAccountHub = useCallback(() => {
    setAuthViewMode('profile');
    navigateTo('auth_gate');
  }, [navigateTo]);

  const completeFirebaseSignIn = useCallback(
    (user: User) => {
      setFirebaseUser(user);
      const emailLower = (user.email || '').toLowerCase();
      const isVerifiedOwner = Boolean(user.emailVerified) && emailLower === STRICT_OWNER_EMAIL;
      const displayLabel = user.displayName || user.email || (lang === 'ar' ? 'عضو باسط' : 'BASIT Member');
      showToast(lang === 'ar' ? `مرحباً ${displayLabel}` : `Welcome ${displayLabel}`);
      navigateTo(isVerifiedOwner ? 'owner_finance' : 'home');
    },
    [lang, navigateTo, showToast]
  );

  useEffect(() => {
    let active = true;
    void redirectAuthResultPromise.then((redirectedUser) => {
      if (!active) return;
      if (redirectedUser) {
        completeFirebaseSignIn(redirectedUser);
      } else {
        const redirectErr = getLastSocialAuthErrorMessage(lang);
        if (redirectErr) {
          showToast(redirectErr);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [completeFirebaseSignIn, lang, showToast]);

  const navigateBack = useCallback(() => {
    if (activeRoute === 'business' && selectedKitchenId) {
      setSelectedKitchenId(null);
      return;
    }
    setRouteHistory((prev) => {
      if (prev.length <= 1) return ['home'];
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeRoute, selectedKitchenId]);

  const handleLegacySectionNavigate = useCallback(
    (section: string, kitchenId?: CentralKitchenId) => {
      if (section === 'central_kitchens' || section === 'kitchens' || section === 'kitchen_detail') {
        setSelectedKitchenId(kitchenId || null);
        navigateTo('central_kitchens');
      } else if (section === 'menus') {
        navigateTo('menus');
      } else if (section === 'baset_meals') {
        navigateTo('baset_meals');
      } else if (section === 'gnh_export') {
        navigateTo('gnh_export');
      } else if (section === 'basit_zero') {
        navigateTo('basit_zero');
      } else if (section === 'ai_studio') {
        navigateTo('ai_studio');
      } else if (section === 'daily_rewards') {
        setDailyRewardsInitialTab('wheel');
        navigateTo('daily_rewards');
      } else if (section === 'join_kitchen') {
        navigateTo('central_kitchens');
        setActiveCateringModal('kitchen_partner_apply');
      } else if (section === 'baset_card') {
        setBasetTab('baset_card');
        navigateTo('card');
      } else if (section === 'baset_food_benefits') {
        setBasetTab('baset_food_benefits');
        navigateTo('card');
      } else if (section === 'baset_family_entertainment') {
        setBasetTab('baset_family_entertainment');
        navigateTo('card');
      } else if (section === 'quotation') {
        setRfqInitialSection('quotation');
        navigateTo('business');
      } else if (section === 'b2b_tracking') {
        navigateTo('factory');
      } else if (section === 'healthy' || section === 'healthy_programs') {
        navigateTo('healthy');
      } else if (section.startsWith('al_ain')) {
        navigateTo('al_ain');
      } else {
        navigateTo('sectors');
      }
    },
    [navigateTo]
  );

  const handleGeminiGlobalAction = useCallback(
    (resp: GeminiAssistantResponse) => {
      if (resp.intent === 'navigate' && resp.route) {
        setGeminiModalOpen(false);
        handleLegacySectionNavigate(resp.route);
        return;
      }

      if (
        resp.intent === 'create_commercial_invoice' ||
        resp.intent === 'open_document' ||
        resp.intent === 'add_invoice_item' ||
        resp.intent === 'update_invoice_fields'
      ) {
        const docType: PrintableDocType =
          resp.docType &&
          [
            'commercial_invoice',
            'quotation',
            'haccp_certificate',
            'test_sample',
            'menu_catalog',
            'charity_delegation',
            'operations_order',
          ].includes(resp.docType)
            ? (resp.docType as PrintableDocType)
            : 'commercial_invoice';

        const act = resp.invoiceAction;
        const curr = act?.currency || (docType === 'commercial_invoice' ? '$' : 'ج.م');
        const customPayload: Partial<PrintableDocData> = {
          recipientName: act?.consigneeName || resp.parsed?.partyName || undefined,
          recipientOrg: act?.consigneeAddress || undefined,
          consigneeVat: act?.consigneeVat || undefined,
          notifyPartyName: act?.notifyPartyName || undefined,
          blNumber: act?.blNumber || undefined,
          bookingRef: act?.bookingRef || undefined,
          acidNumber: act?.acidNumber || undefined,
          seaFreightAmount: act?.seaFreight || undefined,
          marineInsuranceAmount: act?.marineInsurance || undefined,
          shippingDetails:
            act?.portOfLoading || act?.portOfDischarge || act?.vesselVoyage || act?.incoterms
              ? {
                  portOfLoading: act.portOfLoading || undefined,
                  portOfDischarge: act.portOfDischarge || undefined,
                  vesselVoyage: act.vesselVoyage || undefined,
                  incoterms: act.incoterms || undefined,
                  paymentTerms: act.paymentTerms || undefined,
                }
              : undefined,
          items: act?.itemDescription
            ? [
                {
                  marksAndNos: act.itemMarks || 'M/E-01',
                  hsCode: act.itemHsCode || '0810.10.00',
                  description: act.itemDescription,
                  portionSpec: act.itemSpec || `${act.itemQty || 100} Units`,
                  quantity: String(act.itemQty || 100),
                  unitPrice: `${curr === '$' ? '$' : ''}${act.itemUnitPrice || 15}${curr !== '$' ? ` ${curr}` : ''}`,
                  totalPrice: `${curr === '$' ? '$' : ''}${(act.itemQty || 100) * (act.itemUnitPrice || 15)}${curr !== '$' ? ` ${curr}` : ''}`,
                },
              ]
            : undefined,
        };

        setReportModalType(docType);
        setReportModalCustomData(customPayload);
        setGeminiModalOpen(false);
        setOperationsOrderModalOpen(true);
      }
    },
    [handleLegacySectionNavigate]
  );

  const handleAddToCart = useCallback(
    (item: Omit<Phase1CartItem, 'quantity'>) => {
      setCartItems((prev) => {
        const idx = prev.findIndex((x) => x.id === item.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
          return updated;
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      showToast(`تمت إضافة «${item.nameAr}» إلى سلة المعاينة`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleFinishWelcome = useCallback(() => {
    setShowSplash(false);
    setReplayingWelcome(false);
  }, []);

  if (showSplash || replayingWelcome) {
    return (
      <SplashScreenView
        isReplayMode={replayingWelcome}
        onContinue={handleFinishWelcome}
        onEnterAuthGate={() => {
          handleFinishWelcome();
          openAuthGate();
        }}
      />
    );
  }

  return (
    <OwnerCmsProvider>
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className={
          activeRoute === 'gnh_export'
            ? 'w-full bg-[#02160C] flex justify-center min-h-dvh'
            : 'basit-islamic-theme w-full basit-outer-stage flex justify-center min-h-dvh'
        }
      >
        <div
          className={
            activeRoute === 'gnh_export'
              ? 'relative w-full max-w-[430px] mx-auto bg-[radial-gradient(circle_at_top,#0C5733_0%,#062E1B_45%,#031A0F_100%)] text-[#FFFFFF] flex flex-col shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] sm:border-x sm:border-[#D4AF37]/50 overflow-x-clip min-h-dvh'
              : 'relative w-full max-w-[430px] mx-auto basit-app-islamic-canvas text-[#FFFFFF] flex flex-col shadow-[0_24px_64px_-12px_rgba(0,0,0,0.75)] sm:border-x sm:border-[#F5B335]/65 overflow-x-clip min-h-dvh'
          }
        >
          {activeRoute !== 'home' && activeRoute !== 'auth_gate' && activeRoute !== 'gnh_export' && (
            <MobileHeader
              activeRoute={activeRoute}
              titleAr={ROUTE_TITLES_AR[activeRoute]}
              titleEn={ROUTE_TITLES_EN[activeRoute]}
              lang={lang}
              cartCount={totalCartCount}
              darkMode={darkMode}
              onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              onOpenCart={() => setCartOpen(true)}
              onOpenAbout={() => setAboutModalOpen(true)}
              onBack={navigateBack}
              onNavigate={navigateTo}
              isOwnerAdmin={isOwnerAdmin}
              isAuthenticated={Boolean(firebaseUser || otpSession)}
              userDisplayName={otpSession?.fullName || firebaseUser?.displayName || undefined}
              onOpenAuthGate={openAuthGate}
              onOpenOwnerPortal={() => navigateTo('owner_finance')}
            />
          )}

          <main
            className={`flex-1 w-full ${
              activeRoute === 'auth_gate' || activeRoute === 'home' || activeRoute === 'gnh_export'
                ? 'px-0 pt-0 pb-0'
                : 'px-6 pt-6 pb-6'
            }`}
          >
            {/* HOME SCREEN: Clean Single-Screen Mobile App Layout */}
            {activeRoute === 'home' && (
              <Phase1HomeView
                lang={lang}
                isOwnerAdmin={isOwnerAdmin}
                isAuthenticated={Boolean(firebaseUser || otpSession)}
                userDisplayName={otpSession?.fullName || firebaseUser?.displayName || undefined}
                cartCount={totalCartCount}
                rewardUnreadCount={rewardsState?.userSummary.unreadNotificationsCount || 0}
                rewardPointsBalance={rewardsState?.userSummary.pointsBalance || 0}
                onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
                onNavigateSection={handleLegacySectionNavigate}
                onOpenAuthGate={openAuthGate}
                onOpenOwnerPortal={() => navigateTo('owner_finance')}
                onOpenCart={() => setCartOpen(true)}
                onOpenCateringModal={(modal, kitchenName) => {
                  setPreselectedKitchenName(kitchenName);
                  setActiveCateringModal(modal);
                }}
              />
            )}

            {/* MENUS HUB */}
            {activeRoute === 'menus' && (
              <MenusHubView
                lang={lang}
                onSelectMenu={(menu) => setSelectedMenu(menu)}
                onOpenHealthyPrograms={() => navigateTo('healthy')}
                onRequestQuote={(menuTitle) => {
                  setPreselectedKitchenName(menuTitle);
                  setActiveCateringModal('quote_tasting');
                }}
                onBackHome={() => navigateTo('home')}
              />
            )}

            {/* BASET MEALS (Charity, Relief & Disasters, Emergency) */}
            {activeRoute === 'baset_meals' && (
              <BasetMealsView
                lang={lang}
                user={firebaseUser}
                onRequireSignIn={openAuthGate}
                onOpenEmergencyModal={() => setActiveCateringModal('emergency_catering')}
                onOpenReliefQuoteModal={() => setActiveCateringModal('quote_tasting')}
                onBackHome={() => navigateTo('home')}
                onToast={showToast}
              />
            )}

            {/* GREEN NILE HARVEST EXPORT SECTION */}
            {activeRoute === 'gnh_export' && (
              <GreenNileHarvestExportView
                isRtl={lang === 'ar'}
                onShowToast={showToast}
                onBackHome={() => navigateTo('home')}
                onOpenAccount={openAuthGate}
                onSubmittedRfq={(req) => setRfqSubmissions((prev) => [req, ...prev])}
                userDisplayName={otpSession?.fullName || firebaseUser?.displayName || undefined}
                userEmail={otpSession?.email || firebaseUser?.email || undefined}
              />
            )}

            {/* BASIT ZERO: RESTAURANTS & GROWTH (0% COMMISSION) */}
            {activeRoute === 'basit_zero' && (
              <BasitZeroHub
                isAuthenticated={Boolean(firebaseUser || otpSession)}
                isOwnerAdmin={isOwnerAdmin}
                userDisplayName={otpSession?.fullName || firebaseUser?.displayName || ''}
                userEmail={otpSession?.email || firebaseUser?.email || ''}
                launchTrigger={bzLaunchTrigger}
                cart={bzCart}
                onChangeCart={setBzCart}
                onRequireAuth={openAuthGate}
                onOpenOwnerFinance={() => navigateTo('owner_finance')}
                onBackHome={() => navigateTo('home')}
                onToast={showToast}
              />
            )}

            {/* BASIT SMART AI & 3D STUDIO */}
            {activeRoute === 'ai_studio' && (
              <React.Suspense
                fallback={
                  <div className="p-6 text-center text-xs font-bold text-[#FFD966]">
                    {lang === 'ar' ? 'جارٍ تحميل الاستوديو الذكي...' : 'Loading Smart Studio...'}
                  </div>
                }
              >
                <BasitAiWorkspaceView
                  lang={lang}
                  onNavigateSection={handleLegacySectionNavigate}
                  onShowToast={showToast}
                />
              </React.Suspense>
            )}

            {/* BASIT DAILY REWARDS WHEEL & WALLET */}
            {activeRoute === 'daily_rewards' && (
              <BasitDailyRewardsView
                lang={lang}
                isAuthenticated={Boolean(firebaseUser || otpSession)}
                isOwnerAdmin={isOwnerAdmin}
                initialTab={dailyRewardsInitialTab}
                onRequireAuth={openAuthGate}
                onOpenCartWithCoupon={(code) => {
                  if (code) setCartPrefilledCoupon(code);
                  setCartOpen(true);
                }}
                onOpenCardView={() => {
                  setBasetTab('baset_card');
                  navigateTo('card');
                }}
                onRewardSettled={() => {
                  void refreshRewardsState();
                  void refreshBasetCard();
                }}
                onBackHome={() => navigateTo('home')}
                onToast={showToast}
              />
            )}

            {/* MY ORDERS HUB */}
            {activeRoute === 'orders' && (
              <OrdersHubView
                lang={lang}
                currencyLabel={currencyLabel}
                cartItems={cartItems}
                rfqSubmissions={rfqSubmissions}
                redemptions={cardRedemptions}
                bzCartCount={bzCart.items.reduce((sum, i) => sum + i.quantity, 0)}
                onUpdateCartQty={handleUpdateQty}
                onRemoveCartItem={(id) =>
                  setCartItems((prev) => prev.filter((item) => item.id !== id))
                }
                onConvertCartToQuote={() => {
                  navigateTo('business');
                  showToast('تم تحويل الأصناف لطلب عرض السعر الرسمي.');
                }}
                onNavigate={navigateTo}
                onOpenCateringModal={(modal) => setActiveCateringModal(modal)}
              />
            )}

            {/* SECTORS HUB */}
            {activeRoute === 'sectors' && (
              <SectorsHubView
                lang={lang}
                onNavigate={navigateTo}
                onOpenAlAinWorld={() => navigateTo('al_ain')}
                onOpenAuthGate={openAuthGate}
                onOpenPaymentMethods={() => setPaymentHubModalOpen(true)}
                onOpenCateringModal={(modal) => setActiveCateringModal(modal)}
                onOpenAbout={() => setAboutModalOpen(true)}
              />
            )}

            {/* SECTOR 1: CENTRAL KITCHENS NETWORK */}
            {activeRoute === 'central_kitchens' && (
              <div className="space-y-3.5 pb-6">
                <section className="grid grid-cols-2 gap-2.5 items-stretch">
                  <button
                    type="button"
                    onClick={() => setActiveCateringModal('kitchen_partner_apply')}
                    className="min-h-[64px] p-3 rounded-2xl basit-royale-card border border-[#F5B335]/75 hover:border-[#FFD966] text-white flex items-center justify-center gap-2.5 cursor-pointer shadow-md active:scale-[0.98] transition-all"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/75 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <ChefHat className="w-5 h-5 text-[#FFD966]" />
                    </span>
                    <span className="text-xs font-black leading-tight text-start text-white">
                      {lang === 'ar' ? 'انضم كمطبخ مركزي' : 'Join Kitchen'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedKitchenName(undefined);
                      setActiveCateringModal('quote_tasting');
                    }}
                    className="min-h-[64px] p-3 rounded-2xl basit-royale-card border border-[#F5B335]/75 hover:border-[#FFD966] text-white flex items-center justify-center gap-2.5 cursor-pointer shadow-md active:scale-[0.98] transition-all"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] border border-white/60 text-[#250027] flex items-center justify-center shrink-0 shadow-xs">
                      <UtensilsCrossed className="w-5 h-5 text-[#250027]" />
                    </span>
                    <span className="text-xs font-black leading-tight text-start text-white">
                      {lang === 'ar' ? 'طلب تسعير مطبخ' : 'Kitchen Quote'}
                    </span>
                  </button>
                </section>

                <Phase1KitchensView
                  lang={lang}
                  selectedKitchenId={selectedKitchenId}
                  onSelectKitchen={(id) => setSelectedKitchenId(id)}
                  onBackHome={() => navigateTo('home')}
                  onRequestQuoteForKitchen={(kName) => {
                    setPreselectedKitchenName(kName);
                    setActiveCateringModal('quote_tasting');
                  }}
                  onAddToCart={handleAddToCart}
                />
              </div>
            )}

            {/* SECTOR 2: BASIT BUSINESS (Client Contracting Only — Zero Duplicate Tabs) */}
            {activeRoute === 'business' && (
              <div className="space-y-4 pb-4">
                <Phase1ServicesHub
                  lang={lang}
                  country={country}
                  role={isOwnerAdmin ? 'system_admin' : firebaseUser || otpSession ? 'corporate_client' : 'visitor'}
                  activeSection={rfqInitialSection}
                  preselectedKitchenName={preselectedKitchenName}
                  cartItems={cartItems}
                  onNavigateSection={handleLegacySectionNavigate}
                  onAddToCart={handleAddToCart}
                  onSubmitRfq={(rfq) => {
                    setRfqSubmissions((prev) => [rfq, ...prev]);
                    showToast('تم إرسال وحفظ الطلب بنجاح.');
                  }}
                  rfqSubmissions={rfqSubmissions}
                  isOwnerAdmin={isOwnerAdmin}
                  onOpenAuthGate={openAuthGate}
                  onOpenOwnerFinance={() => navigateTo('owner_finance')}
                  onShowToast={showToast}
                />
              </div>
            )}

          {/* SECTOR 3: BASIT CARD */}
          {activeRoute === 'card' && (
            <>
              {basetTab === 'baset_card' && (
                <BasetCardShowcaseView
                  lang={lang}
                  cardActivated={cardActivated}
                  cardLoading={cardLoading}
                  card={cardRecord}
                  redemptions={cardRedemptions}
                  defaultName={firebaseUser?.displayName || otpSession?.fullName || ''}
                  isOwnerAdmin={isOwnerAdmin}
                  defaultActivationCode={otpSession?.employeeCode || ''}
                  rewardPoints={rewardsState?.userSummary.pointsBalance || 0}
                  rewardCashbackEgp={rewardsState?.userSummary.activeCashbackEgp || 0}
                  onOpenDailyRewards={() => {
                    setDailyRewardsInitialTab('wheel');
                    navigateTo('daily_rewards');
                  }}
                  onNavigateTab={setBasetTab}
                  onBackHome={() => navigateTo('home')}
                  onOpenAccount={openAccountHub}
                  onCardStateUpdated={(next) => {
                    setCardActivated(next.activated);
                    setCardRecord(next.card);
                    setCardRedemptions(next.redemptions);
                  }}
                  onToast={showToast}
                />
              )}

              {basetTab === 'baset_food_benefits' && (
                <BasetFoodBenefitsView
                  lang={lang}
                  currencyLabel={currencyLabel}
                  cardActivated={cardActivated}
                  cardLoading={cardLoading}
                  card={cardRecord}
                  onNavigateTab={setBasetTab}
                  onBackHome={() => navigateTo('home')}
                  onOpenAccount={openAccountHub}
                  onRefreshCardStatus={refreshBasetCard}
                  onAddToCart={handleAddToCart}
                  onToast={showToast}
                />
              )}

              {basetTab === 'baset_family_entertainment' && (
                <BasetFamilyEntertainmentView
                  lang={lang}
                  cardActivated={cardActivated}
                  cardLoading={cardLoading}
                  card={cardRecord}
                  onNavigateTab={setBasetTab}
                  onBackHome={() => navigateTo('home')}
                  onOpenAccount={openAccountHub}
                  onRefreshCardStatus={refreshBasetCard}
                  onToast={showToast}
                />
              )}
            </>
          )}

          {/* SECTOR 4: BASIT HEALTHY */}
          {activeRoute === 'healthy' && (
            <BasitHealthySectorView
              lang={lang}
              currencyLabel={currencyLabel}
              cartItems={cartItems}
              onAddProduct={handleAddToCart}
              onOpenCart={() => setCartOpen(true)}
              onSelectMenu={(menu) => setSelectedMenu(menu)}
              onRequestHealthyQuote={() => setActiveCateringModal('quote_tasting')}
              onBackHome={navigateBack}
              onOpenBasitCard={() => {
                setBasetTab('baset_card');
                navigateTo('card');
              }}
            />
          )}

          {/* SECTOR 5: FACTORY SYSTEM */}
          {activeRoute === 'factory' && (
            <FactorySystemSectorView
              lang={lang}
              currencyLabel={currencyLabel}
              activeTab={factoryTab}
              onTabChange={setFactoryTab}
              onSelectKitchen={(id) => {
                setSelectedKitchenId(id);
                navigateTo('central_kitchens');
              }}
              onSelectMenu={(menu) => setSelectedMenu(menu)}
              onRequestFactoryQuote={() => setActiveCateringModal('quote_tasting')}
              onOpenOperationsOrder={() => setOperationsOrderModalOpen(true)}
              onAddToCart={handleAddToCart}
            />
          )}

          {/* SECTOR 6: OWNER CONTROL PORTAL (STRICT RBAC) */}
          {activeRoute === 'owner_finance' && (
            <OwnerFinanceSectorGateView
              lang={lang}
              isOwnerAdmin={isOwnerAdmin}
              ownerEmail={firebaseUser?.email || otpSession?.email}
              onOpenAuthGate={openAuthGate}
              onBackHome={() => navigateTo('home')}
              onShowToast={showToast}
              onOpenPrintableReport={() => {
                setReportModalType('commercial_invoice');
                setReportModalCustomData(undefined);
                setOperationsOrderModalOpen(true);
              }}
              onOpenDocBuilder={() => setDocBuilderModalOpen(true)}
              onOpenGeminiAssistant={() => setGeminiModalOpen(true)}
              onGeminiAction={handleGeminiGlobalAction}
              onOpenRewardsAdmin={() => {
                setDailyRewardsInitialTab('admin');
                navigateTo('daily_rewards');
              }}
            />
          )}

          {/* PRESERVED AL AIN VISITOR WORLD */}
          {activeRoute === 'al_ain' && (
            <AlAinVisitorWorldView
              lang={lang}
              activeSection="al_ain_restaurants"
              customLogoDataUrl={null}
              onUploadLogo={() => {}}
              onNavigateSection={handleLegacySectionNavigate}
              firebaseUser={firebaseUser}
              onRequireSignIn={openAuthGate}
              onShowToast={showToast}
              isOwnerAdmin={isOwnerAdmin}
              isGuestMode={!firebaseUser && !otpSession}
              onAddToCart={handleAddToCart}
            />
          )}

          {/* CLEAN STANDALONE AUTH GATE + PHONE 4 ACCOUNT HUB */}
          {activeRoute === 'auth_gate' && (
            <Phase1LoginView
              lang={lang}
              onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              isAuthGateMode
              initialViewMode={authViewMode}
              isGoogleAuthenticated={Boolean(firebaseUser)}
              googleDisplayName={firebaseUser?.displayName || undefined}
              googleEmail={firebaseUser?.email || undefined}
              googlePhotoUrl={firebaseUser?.photoURL || undefined}
              isOwnerAdmin={isOwnerAdmin}
              otpSession={otpSession}
              redemptionsCount={cardRedemptions.length}
              redemptions={cardRedemptions}
              rfqCount={rfqSubmissions.length}
              cardRecord={cardRecord}
              rewardPoints={rewardsState?.userSummary.pointsBalance || 0}
              rewardCashbackEgp={rewardsState?.userSummary.activeCashbackEgp || 0}
              rewardNotifications={rewardsState?.userSummary.notifications || []}
              onOpenDailyRewards={() => {
                setDailyRewardsInitialTab('wheel');
                navigateTo('daily_rewards');
              }}
              onOtpVerified={(session) => {
                setOtpSession(session);
                showToast(`مرحباً ${session.fullName}`);
                if (
                  session.role === 'owner' ||
                  session.canonicalRole === 'super_admin' ||
                  session.email.toLowerCase() === STRICT_OWNER_EMAIL
                ) {
                  navigateTo('owner_finance');
                } else {
                  navigateTo('home');
                }
              }}
              onFirebaseAuthSuccess={completeFirebaseSignIn}
              onActivationCodeRedeemed={(card) => {
                if (card) {
                  setCardActivated(true);
                  setCardRecord(card);
                }
                void refreshBasetCard();
              }}
              onClearOtpSession={() => {
                void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
                setOtpSession(null);
                setCardActivated(false);
                setCardRecord(null);
              }}
              onGoogleSignIn={async () => {
                const user = await ecosystemGoogleSignIn();
                if (user) {
                  completeFirebaseSignIn(user);
                  return;
                }
                const errMsg = getLastSocialAuthErrorMessage(lang);
                if (errMsg) {
                  showToast(errMsg);
                  return errMsg;
                }
              }}
              onFacebookSignIn={async () => {
                const user = await ecosystemFacebookSignIn();
                if (user) {
                  completeFirebaseSignIn(user);
                  return;
                }
                const errMsg = getLastSocialAuthErrorMessage(lang);
                if (errMsg) {
                  showToast(errMsg);
                  return errMsg;
                }
              }}
              onAppleSignIn={async () => {
                const user = await ecosystemAppleSignIn();
                if (user) {
                  completeFirebaseSignIn(user);
                  return;
                }
                const errMsg = getLastSocialAuthErrorMessage(lang);
                if (errMsg) {
                  showToast(errMsg);
                  return errMsg;
                }
              }}
              onSignOutGoogle={() => {
                void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
                void logout();
                setOtpSession(null);
              }}
              onBackHome={() => navigateTo('home')}
              onContinueAsGuest={() => navigateTo('home')}
              onOpenAdminHub={() => navigateTo('owner_finance')}
              onOpenAbout={() => setAboutModalOpen(true)}
              onOpenCardView={() => {
                setBasetTab('baset_card');
                navigateTo('card');
              }}
              onShowToast={showToast}
            />
          )}
        </main>

        {/* Phase 1 Non-Transactional Cart Preview Drawer */}
        <Phase1CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          lang={lang}
          currencyLabel={currencyLabel}
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={(id) =>
            setCartItems((prev) => prev.filter((item) => item.id !== id))
          }
          onClearCart={() => setCartItems([])}
          onBrowseMenus={() => {
            setCartOpen(false);
            navigateTo('menus');
          }}
          prefilledCouponCode={cartPrefilledCoupon}
          onRewardBenefitChanged={() => {
            setCartPrefilledCoupon(null);
            void refreshRewardsState();
          }}
          onShowToast={showToast}
          onConvertToQuote={() => {
            setCartOpen(false);
            navigateTo('business');
            showToast('تم تحويل الأصناف لطلب عرض السعر الرسمي.');
          }}
        />

        {/* Preserved Catering Menu & Quote Modals */}
        <AndroidCateringModals
          lang={lang}
          country={country}
          activeModal={activeCateringModal}
          selectedMenu={selectedMenu}
          preselectedKitchenName={preselectedKitchenName}
          isGuestMode={!firebaseUser && !otpSession}
          onCloseModal={() => setActiveCateringModal(null)}
          onCloseMenu={() => setSelectedMenu(null)}
          onSubmitRfq={(rfq) => {
            setRfqSubmissions((prev) => [rfq, ...prev]);
            void submitClientRequestHybrid(rfq).then((res) => {
              if (res.ok) {
                showToast(
                  rfq.id.startsWith('EMG-')
                    ? 'تم تسجيل طلب وجبات الطوارئ وتوجيهه للتنفيذ الفوري بجميع المحافظات.'
                    : 'تم إرسال وحفظ طلب عرض السعر بنجاح.'
                );
              } else {
                showToast(res.errorMessageAr || 'تعذر إرسال الطلب.');
              }
            });
          }}
          onOpenAuthGate={openAuthGate}
          onShowToast={showToast}
        />

          {/* Toast Notification (Positioned safely below header inside 430px shell) */}
          {toastMsg && (
            <div className="fixed top-[calc(4rem+env(safe-area-inset-top,0px))] inset-x-0 mx-auto max-w-[406px] px-3 z-50 pointer-events-none">
              <div
                className={`pointer-events-auto rounded-2xl text-white px-4 py-3 shadow-2xl border flex items-center gap-2.5 text-xs font-bold ${
                  activeRoute === 'gnh_export'
                    ? 'bg-[linear-gradient(135deg,#083B22,#042112)] border-[#F5D061]'
                    : 'basit-islamic-royal-surface border-[#FFD966]'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    activeRoute === 'gnh_export' ? 'text-[#F5D061]' : 'text-[#FFD966]'
                  }`}
                />
                <span>{toastMsg}</span>
              </div>
            </div>
          )}

          <ExclusivePromoModule
            lang={lang}
            isActiveShell={!showSplash && !replayingWelcome && activeRoute !== 'gnh_export'}
            isAuthGateActive={activeRoute === 'auth_gate'}
            firebaseUser={firebaseUser}
            otpSession={otpSession}
            isOwnerAdmin={isOwnerAdmin}
            cardActivated={cardActivated}
            cardRecord={cardRecord}
            onOpenAuthGate={openAuthGate}
            onShowToast={showToast}
          />

          <OfflineIndicator isRtl={lang === 'ar'} />
          {activeRoute !== 'gnh_export' && (
            <BottomNavBar activeRoute={activeRoute} lang={lang} onNavigate={navigateTo} />
          )}

          <AboutBasitModal
            isOpen={aboutModalOpen}
            lang={lang}
            onClose={() => setAboutModalOpen(false)}
            onReplayWelcomeVideo={() => setReplayingWelcome(true)}
          />

          <InteractivePaymentModal
            isOpen={paymentHubModalOpen}
            onClose={() => setPaymentHubModalOpen(false)}
            isRtl={lang === 'ar'}
            totalAmount={0}
            currencyLabel={currencyLabel}
          />

          {operationsOrderModalOpen && (
            <React.Suspense fallback={null}>
              <PrintableReportModal
                isOpen={operationsOrderModalOpen}
                onClose={() => setOperationsOrderModalOpen(false)}
                initialType={reportModalType}
                customData={reportModalCustomData}
              />
            </React.Suspense>
          )}

          {docBuilderModalOpen && isOwnerAdmin && (
            <React.Suspense fallback={null}>
              <UniversalDocumentBuilderModal
                isOpen={docBuilderModalOpen}
                onClose={() => setDocBuilderModalOpen(false)}
                initialType="commercial_invoice"
                isRtl={lang === 'ar'}
                onShowToast={showToast}
                onAddAuditLog={() => {}}
              />
            </React.Suspense>
          )}

          {isOwnerAdmin && (
            <GeminiAssistantModal
              isOpen={geminiModalOpen}
              onClose={() => setGeminiModalOpen(false)}
              lang={lang}
              contextLabel={`basit_route_${activeRoute}`}
              onExecuteAction={handleGeminiGlobalAction}
              onOpenAiStudio={() => navigateTo('ai_studio')}
            />
          )}
        </div>
      </div>
    </OwnerCmsProvider>
  );
}
