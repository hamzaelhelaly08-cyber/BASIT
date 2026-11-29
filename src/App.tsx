import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { ArrowLeft, ArrowRight, CheckCircle2, ChefHat, KeyRound, ShieldCheck, Siren, Ticket } from 'lucide-react';
import { auth, ecosystemGoogleSignIn, logout } from './lib/firebase';
import { OwnerCmsProvider } from './context/OwnerCmsContext';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  PHASE1_SECTORS,
  getSectorById,
  type SectorId,
} from './data/phase1Sectors';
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
import { SplashScreenView } from './components/phase1/SplashScreenView';
import { AboutBasitModal } from './components/phase1/AboutBasitModal';
import {
  MobileHeader,
  type ExtendedAppRoute,
} from './components/phase1/MobileHeader';
import { BottomNavBar } from './components/phase1/BottomNavBar';
import { SectorsHubView } from './components/phase1/SectorsHubView';
import { SectorIcon } from './components/phase1/SectorIcon';
import { SectorMediaImage } from './components/phase1/SectorMediaImage';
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
import {
  Phase1LoginView,
  type OtpCustomerSession,
} from './components/Phase1LoginView';
import { GreenNileHarvestExportView } from './components/GreenNileHarvestExportView';
const OwnerFinancialDashboard = React.lazy(() =>
  import('./components/OwnerFinancialDashboard').then((m) => ({
    default: m.OwnerFinancialDashboard,
  }))
);
const PrintableReportModal = React.lazy(() =>
  import('./components/PrintableReportModal').then((m) => ({
    default: m.PrintableReportModal,
  }))
);

const STRICT_OWNER_EMAIL = 'hamzaelhelaly08@gmail.com';

const ROUTE_TITLES_AR: Record<ExtendedAppRoute, string> = {
  home: 'BASIT | باسط',
  sectors: 'القطاعات الستة',
  central_kitchens: 'المطابخ المركزية',
  business: 'تعاقدات العملاء',
  card: 'بطاقة باسط',
  healthy: 'باسط هيلثي',
  factory: 'نظام المصانع',
  owner_finance: 'إدارة المالك',
  al_ain: 'عالم الزوار',
  auth_gate: 'بوابة الدخول',
  owner_dashboard: 'مالية المالك',
  gnh_export: 'حصاد النيل الأخضر',
};

const ROUTE_TITLES_EN: Record<ExtendedAppRoute, string> = {
  home: 'BASIT | باسط',
  sectors: 'All 6 Sectors',
  central_kitchens: 'Central Kitchens',
  business: 'Client Contracting',
  card: 'BASIT Card',
  healthy: 'BASIT Healthy',
  factory: 'Factory System',
  owner_finance: 'Owner Finance',
  al_ain: 'Al Ain World',
  auth_gate: 'Access Gate',
  owner_dashboard: 'Owner Treasury',
  gnh_export: 'Green Nile Harvest',
};

const WELCOME_VIDEO_SEEN_KEY = 'basit_welcome_video_seen_v1';

function readWelcomeVideoNeedsShow(): boolean {
  try {
    return window.localStorage.getItem(WELCOME_VIDEO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(readWelcomeVideoNeedsShow);
  const [replayingWelcome, setReplayingWelcome] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [lang, setLang] = useState<LanguageCode>('ar');
  const [country] = useState<CountryCode>('EG');
  const [darkMode, setDarkMode] = useState(false);

  const [routeHistory, setRouteHistory] = useState<ExtendedAppRoute[]>(['home']);
  const activeRoute = routeHistory[routeHistory.length - 1] || 'home';

  // Preserved sub-navigation states inside sectors
  const [businessTab, setBusinessTab] = useState<'kitchens' | 'rfq' | 'al_ain'>('rfq');
  const [rfqInitialSection, setRfqInitialSection] = useState<'quotation' | 'join_kitchen'>('quotation');
  const [factoryTab, setFactoryTab] = useState<FactoryTab>('lines');
  const [selectedKitchenId, setSelectedKitchenId] = useState<CentralKitchenId | null>(null);
  const [basetTab, setBasetTab] = useState<BasetProgramTab>('baset_card');

  // Auth & RBAC state (Strict Owner protection, zero automatic financial bypass)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [otpSession, setOtpSession] = useState<OtpCustomerSession | null>(null);

  // Cart, Modals & RFQ state (Preview-only in Phase 1 — no real payments executed)
  const [cartItems, setCartItems] = useState<Phase1CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCateringModal, setActiveCateringModal] = useState<AndroidModalType>(null);
  const [selectedMenu, setSelectedMenu] = useState<OrganizedCateringMenu | null>(null);
  const [preselectedKitchenName, setPreselectedKitchenName] = useState<string | undefined>(undefined);
  const [rfqSubmissions, setRfqSubmissions] = useState<Phase1RfqSubmission[]>([]);
  const [operationsOrderModalOpen, setOperationsOrderModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Baset Card non-transactional preview status
  const [cardActivated, setCardActivated] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const [cardRecord, setCardRecord] = useState<BasetCardRecord | null>(null);
  const [cardRedemptions, setCardRedemptions] = useState<BasetRedemptionRecord[]>([]);

  const currencyLabel = useMemo(
    () =>
      SUPPORTED_COUNTRIES.find((c) => c.code === country)?.currencyAr || 'ج.م',
    [country]
  );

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
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode, lang]);

  useEffect(() => {
    let active = true;
    void fetch('/api/auth/session', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; authenticated?: boolean; user?: Record<string, unknown> } | null) => {
        if (!active || !data?.ok || !data.authenticated || !data.user) return;
        const u = data.user;
        setOtpSession({
          email: String(u.email || ''),
          uid: u.uid ? String(u.uid) : undefined,
          username: u.username ? String(u.username) : undefined,
          employeeCode: u.employeeCode ? String(u.employeeCode) : undefined,
          canApproveHabe: Boolean(u.canApproveHabe),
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
      })
      .catch(() => {});

    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        void user
          .getIdToken()
          .then((idToken) =>
            fetch('/api/auth/oauth-session', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ idToken }),
            })
          )
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { ok?: boolean; user?: Record<string, unknown> } | null) => {
            if (!active || !data?.ok || !data.user) return;
            const u = data.user;
            setOtpSession((prev) => ({
              email: String(u.email || prev?.email || ''),
              uid: u.uid ? String(u.uid) : prev?.uid,
              username: u.username ? String(u.username) : prev?.username,
              employeeCode: u.employeeCode ? String(u.employeeCode) : prev?.employeeCode,
              canApproveHabe: Boolean(u.canApproveHabe),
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
          })
          .catch(() => {});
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
    if (activeRoute === 'card') {
      void refreshBasetCard();
    }
  }, [activeRoute, refreshBasetCard]);

  useEffect(() => {
    let active = true;
    void fetch('/api/client-requests', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; requests?: Phase1RfqSubmission[] } | null) => {
        if (!active || !data?.ok || !Array.isArray(data.requests)) return;
        setRfqSubmissions(data.requests);
      })
      .catch(() => {});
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
    setRouteHistory((prev) => {
      const current = prev[prev.length - 1];
      if (current === nextRoute) return prev;
      if (nextRoute === 'home') return ['home'];
      return [...prev.slice(-10), nextRoute];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
      } else if (section === 'join_kitchen') {
        setRfqInitialSection('join_kitchen');
        setBusinessTab('rfq');
        navigateTo('business');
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
        setBusinessTab('rfq');
        navigateTo('business');
      } else if (section === 'b2b_tracking') {
        navigateTo('factory');
      } else if (section.startsWith('al_ain')) {
        navigateTo('al_ain');
      } else {
        navigateTo('sectors');
      }
    },
    [navigateTo]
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
    try {
      window.localStorage.setItem(WELCOME_VIDEO_SEEN_KEY, '1');
    } catch {
      // ignore storage failure
    }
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
          navigateTo('auth_gate');
        }}
      />
    );
  }

  return (
    <OwnerCmsProvider>
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="min-h-dvh w-full bg-[linear-gradient(135deg,#240046,#4B148C,#1A052E)] flex justify-center"
      >
        <div className="relative w-full max-w-[430px] mx-auto min-h-dvh bg-[#FFFDF7] dark:bg-[#1A052E] text-[#240046] dark:text-[#FFFDF7] flex flex-col shadow-2xl sm:border-x sm:border-[rgba(212,175,55,0.4)] overflow-x-clip">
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
            onBack={activeRoute !== 'home' ? navigateBack : undefined}
            onNavigate={navigateTo}
          />

          <main className="flex-1 w-full px-3.5 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]">
            {/* HOME SCREEN: Quick Login/Activation/Install Strip + Real Phase1HomeView + All 6 Sectors Launcher */}
            {activeRoute === 'home' && (
              <div className="space-y-5">
                {/* Quick Access Strip: Account / Owner / Activation Code + Standalone App Install */}
                <section className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] p-3 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      id="basit-home-auth-btn"
                      onClick={() => navigateTo(isOwnerAdmin ? 'owner_finance' : 'auth_gate')}
                      className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-[linear-gradient(135deg,#240046,#4B148C)] border border-[rgba(212,175,55,0.45)] text-white text-xs font-black flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {isOwnerAdmin ? (
                          <ShieldCheck className="w-4 h-4 text-[#FFE875] shrink-0" />
                        ) : otpSession || firebaseUser ? (
                          <KeyRound className="w-4 h-4 text-[#FFE875] shrink-0" />
                        ) : (
                          <Ticket className="w-4 h-4 text-[#FFE875] shrink-0" />
                        )}
                        <span className="truncate">
                          {isOwnerAdmin
                            ? lang === 'ar'
                              ? 'لوحة المالك ورموز التفعيل'
                              : 'Owner & Activation Codes'
                            : otpSession || firebaseUser
                              ? `${otpSession?.fullName || firebaseUser?.displayName || 'حسابي'}`
                              : lang === 'ar'
                                ? 'تسجيل الدخول / رمز التفعيل'
                                : 'Sign In / Activation Code'}
                        </span>
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FFE875] text-[#240046] shrink-0">
                        {isOwnerAdmin
                          ? lang === 'ar'
                            ? 'المالك'
                            : 'Owner'
                          : otpSession || firebaseUser
                            ? lang === 'ar'
                              ? 'مفعّل'
                              : 'Active'
                            : lang === 'ar'
                              ? 'دخول'
                              : 'Open'}
                      </span>
                    </button>

                    {!isOwnerAdmin && (otpSession || firebaseUser) && (
                      <button
                        type="button"
                        onClick={() => navigateTo('auth_gate')}
                        className="min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] text-xs font-black text-[#5A189A] dark:text-[#FFE875] shrink-0 cursor-pointer"
                      >
                        {lang === 'ar' ? 'الحساب' : 'Account'}
                      </button>
                    )}
                  </div>

                  <PWAInstallButton isRtl={lang === 'ar'} className="w-full" />
                </section>

                <Phase1HomeView
                  lang={lang}
                  country={country}
                  customLogoDataUrl={null}
                  onUploadLogo={() => {}}
                  isOwnerAdmin={isOwnerAdmin}
                  isGuestMode={!firebaseUser && !otpSession}
                  onNavigateSection={handleLegacySectionNavigate}
                  onOpenCateringModal={(modal, kitchenName) => {
                    setPreselectedKitchenName(kitchenName);
                    setActiveCateringModal(modal);
                  }}
                  onSelectMenu={(menu) => setSelectedMenu(menu)}
                />

                {/* Direct Ha-Be Germany Factory Portal & Standalone App Launcher */}
                <section className="rounded-2xl bg-[linear-gradient(135deg,#240046,#4B148C)] text-white p-3.5 border border-[rgba(212,175,55,0.5)] shadow-md flex items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFactoryTab('habe_portal');
                      navigateTo('factory');
                    }}
                    className="flex-1 min-h-[44px] text-start flex items-center gap-2.5 cursor-pointer min-w-0"
                  >
                    <img
                      src="/habe-icon-192.png"
                      alt="Ha-Be Germany"
                      className="w-11 h-11 rounded-xl bg-white p-1 border border-[#FFE875]/60 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#FFE875] truncate">
                        {lang === 'ar' ? 'بوابة مصنع Ha-Be الألمانية' : 'Ha-Be Germany Portal'}
                      </div>
                      <div className="text-[11px] text-[#FFFDF7]/85 truncate">
                        {lang === 'ar' ? 'الوجبات والماركت واعتماد الموظفين' : 'Staff meals, market & payroll'}
                      </div>
                    </div>
                  </button>
                  <a
                    href="/habe"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-[11px] font-black flex items-center justify-center shrink-0 shadow-xs"
                  >
                    {lang === 'ar' ? 'فتح مستقل' : 'Standalone'}
                  </a>
                </section>

                {/* GNH Logo-Only Export Icon Entry with Red "قريباً" Ribbon (Zero Text on Home) */}
                <section className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => navigateTo('gnh_export')}
                    aria-label={lang === 'ar' ? 'الوطنية اللوجيستية لتصدير الحاصلات الزراعية المصرية — قريباً' : 'Green Nile Harvest Export — Coming Soon'}
                    className="relative w-28 h-28 rounded-3xl bg-white p-2.5 shadow-xl border-2 border-[#D4AF37] overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-transform flex items-center justify-center"
                  >
                    <img
                      src="/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png"
                      alt="Green Nile Harvest"
                      className="w-full h-full object-contain"
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-2.5 ${
                        lang === 'ar' ? '-left-8 -rotate-45' : '-right-8 rotate-45'
                      } w-28 py-0.5 bg-[#DC2626] text-white text-[10px] font-black text-center shadow-md border-y border-white/40`}
                    >
                      {lang === 'ar' ? 'قريباً' : 'SOON'}
                    </span>
                  </button>
                </section>

                {/* Direct Visual Launcher to All 6 Independent Sectors */}
                <section aria-labelledby="six-sectors-grid" className="space-y-3 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2
                        id="six-sectors-grid"
                        className="text-sm font-black text-[#240046] dark:text-[#FFFDF7]"
                      >
                        {lang === 'ar' ? 'قطاعات منصة BASIT | باسط الستة' : 'BASIT 6 Independent Sectors'}
                      </h2>
                      <p className="text-[11px] font-medium text-[#4B148C] dark:text-[#FFFDF7]/75">
                        {lang === 'ar' ? 'انتقال مباشر إلى الصفحة المستقلة لكل قطاع' : 'Direct access to each standalone sector'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('sectors')}
                      className="min-h-[44px] px-3 text-xs font-black text-[#5A189A] dark:text-[#FFE875] hover:underline cursor-pointer shrink-0 flex items-center"
                    >
                      {lang === 'ar' ? 'عرض الدليل' : 'Directory'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {PHASE1_SECTORS.map((sector) => (
                      <button
                        key={sector.id}
                        type="button"
                        onClick={() => navigateTo(sector.id as SectorId)}
                        className="group text-start rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] shadow-xs hover:shadow-md overflow-hidden flex flex-col cursor-pointer transition-all active:scale-[0.98]"
                      >
                        <SectorMediaImage
                          src={sector.imageUrl}
                          alt={sector.imageAltAr}
                          fallbackTitle={sector.titleAr}
                          iconName={sector.iconName}
                          aspectClass="aspect-[4/3]"
                        />
                        <div className="p-2.5 flex-1 flex flex-col justify-between gap-2 w-full">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-latin text-[9.5px] font-black text-[#5A189A] dark:text-[#FFE875] leading-tight">
                                {sector.codeEn}
                              </span>
                              <SectorIcon
                                name={sector.iconName}
                                className="w-4 h-4 text-[#D4AF37] shrink-0"
                              />
                            </div>
                            <h3 className="text-xs font-black text-[#240046] dark:text-[#FFFDF7] leading-snug">
                              {lang === 'ar' ? sector.titleAr : sector.codeEn}
                            </h3>
                            <p className="text-[10.5px] text-[#3B123F] dark:text-[#FFFDF7]/80 line-clamp-2 leading-snug">
                              {sector.subtitleAr}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-[rgba(212,175,55,0.25)] flex items-center justify-between text-[11px] font-black text-[#5A189A] dark:text-[#FFE875]">
                            <span>{lang === 'ar' ? 'فتح القطاع' : 'Open'}</span>
                            <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF37]" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* GREEN NILE HARVEST EXPORT SECTION */}
            {activeRoute === 'gnh_export' && (
              <GreenNileHarvestExportView
                isRtl={lang === 'ar'}
                onShowToast={showToast}
                onBackHome={() => navigateTo('home')}
              />
            )}

            {/* SECTORS HUB */}
            {activeRoute === 'sectors' && (
              <SectorsHubView
                onNavigate={navigateTo}
                onOpenAlAinWorld={() => navigateTo('al_ain')}
                onOpenAuthGate={() => navigateTo('auth_gate')}
                onOpenAbout={() => setAboutModalOpen(true)}
              />
            )}

            {/* SECTOR 1: CENTRAL KITCHENS NETWORK */}
            {activeRoute === 'central_kitchens' && (
              <div className="space-y-4 pb-6">
                <section className="rounded-3xl bg-[linear-gradient(135deg,#240046,#4B148C,#1A052E)] text-white p-4 border border-[rgba(212,175,55,0.45)] shadow-md space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-[#FFE875]">
                        <ChefHat className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>
                          {lang === 'ar'
                            ? 'شبكة المطابخ المركزية على مستوى الجمهورية'
                            : 'Nationwide Certified Central Kitchens'}
                        </span>
                      </span>
                      <h2 className="text-base font-black text-white">
                        {lang === 'ar'
                          ? 'استقطاب واعتماد وتشغيل المطابخ المركزية'
                          : 'Central Kitchens Contracting & Supply'}
                      </h2>
                      <p className="text-xs text-[#FFFDF7]/85 leading-relaxed">
                        {lang === 'ar'
                          ? 'مقرات الإنتاج المعتمدة لتنفيذ عقود الإعاشة اليومية للعملاء والمصانع بمعايير HACCP.'
                          : 'Certified production hubs executing daily catering contracts under HACCP compliance.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveCateringModal('kitchen_partner_apply')}
                      className="min-h-[44px] px-4 rounded-xl basit-glass-btn-yellow text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChefHat className="w-4 h-4 text-[#240046]" />
                      <span>
                        {lang === 'ar' ? 'انضم كمطبخ مركزي معتمد' : 'Apply as Central Kitchen'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRfqInitialSection('quotation');
                        setBusinessTab('rfq');
                        navigateTo('business');
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-[rgba(212,175,55,0.4)] text-white text-xs font-black cursor-pointer"
                    >
                      {lang === 'ar' ? 'تعاقد كعميل (توريد وجبات)' : 'Contract Meal Supply'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCateringModal('emergency_catering')}
                      className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] border border-[#FFE875]/60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Siren className="w-4 h-4 text-[#FFE875]" />
                      <span>
                        {lang === 'ar' ? 'وجبات الطوارئ (تغطية فورية)' : 'Emergency Meals'}
                      </span>
                    </button>
                  </div>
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

            {/* SECTOR 2: BASIT BUSINESS */}
            {activeRoute === 'business' && (
              <div className="space-y-5 pb-6">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] shadow-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setBusinessTab('kitchens');
                      setSelectedKitchenId(null);
                    }}
                    className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
                      businessTab === 'kitchens'
                        ? 'bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white shadow-xs'
                        : 'text-[#3B123F] dark:text-[#FFFDF7]/85'
                    }`}
                  >
                    {lang === 'ar' ? 'المطابخ المركزية' : 'Central Kitchens'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBusinessTab('rfq')}
                    className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
                      businessTab === 'rfq'
                        ? 'bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white shadow-xs'
                        : 'text-[#3B123F] dark:text-[#FFFDF7]/85'
                    }`}
                  >
                    {lang === 'ar' ? 'عروض الأسعار' : 'Quotations'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBusinessTab('al_ain')}
                    className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-[11px] leading-tight text-center font-black transition-colors cursor-pointer flex items-center justify-center ${
                      businessTab === 'al_ain'
                        ? 'bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white shadow-xs'
                        : 'text-[#3B123F] dark:text-[#FFFDF7]/85'
                    }`}
                  >
                    {lang === 'ar' ? 'مطاعم العين' : 'Al Ain Dining'}
                  </button>
                </div>

              {businessTab === 'kitchens' && (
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
              )}

              {businessTab === 'rfq' && (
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
                  onOpenAuthGate={() => navigateTo('auth_gate')}
                  onOpenOwnerFinance={() => navigateTo('owner_finance')}
                  onShowToast={showToast}
                />
              )}

              {businessTab === 'al_ain' && (
                <AlAinVisitorWorldView
                  lang={lang}
                  activeSection="al_ain_restaurants"
                  customLogoDataUrl={null}
                  onUploadLogo={() => {}}
                  onNavigateSection={handleLegacySectionNavigate}
                  firebaseUser={firebaseUser}
                  onRequireSignIn={() => navigateTo('auth_gate')}
                  onShowToast={showToast}
                  isOwnerAdmin={isOwnerAdmin}
                  isGuestMode={!firebaseUser && !otpSession}
                  onAddToCart={handleAddToCart}
                />
              )}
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
                  onNavigateTab={setBasetTab}
                  onBackHome={() => navigateTo('home')}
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
                  onOpenLegacyEntertainmentPortal={() => navigateTo('al_ain')}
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
            />
          )}

          {/* SECTOR 5: FACTORY SYSTEM */}
          {activeRoute === 'factory' && (
            <FactorySystemSectorView
              lang={lang}
              currencyLabel={currencyLabel}
              activeTab={factoryTab}
              onTabChange={setFactoryTab}
              isOwnerAdmin={isOwnerAdmin}
              canApproveHabePurchases={isOwnerAdmin || Boolean(otpSession?.canApproveHabe)}
              isAuthVerified={Boolean(firebaseUser || otpSession)}
              currentAuthUserEmail={firebaseUser?.email || otpSession?.email}
              currentUsername={otpSession?.username}
              currentEmployeeCode={otpSession?.employeeCode}
              onSessionAuthenticated={(u) => {
                if (u && typeof u === 'object') {
                  const rec = u as Record<string, unknown>;
                  setOtpSession((prev) => ({
                    ...prev,
                    email: String(rec.email || prev?.email || ''),
                    uid: rec.uid ? String(rec.uid) : prev?.uid,
                    username: rec.username ? String(rec.username) : prev?.username,
                    employeeCode: rec.employeeCode ? String(rec.employeeCode) : prev?.employeeCode,
                    canApproveHabe: Boolean(rec.canApproveHabe),
                    fullName: String(rec.fullName || prev?.fullName || ''),
                    verifiedAt: new Date().toLocaleTimeString('ar-EG'),
                    role: rec.role as OtpCustomerSession['role'],
                    canonicalRole: rec.canonicalRole as OtpCustomerSession['canonicalRole'],
                  }));
                }
              }}
              onGoogleSignIn={() => {
                void ecosystemGoogleSignIn().catch((err) => {
                  showToast(
                    err instanceof Error ? err.message : 'تعذر تسجيل الدخول بجوجل'
                  );
                });
              }}
              onSignOut={() => {
                void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
                void logout();
                setOtpSession(null);
              }}
              onSelectKitchen={(id) => {
                setSelectedKitchenId(id);
                navigateTo('central_kitchens');
              }}
              onSelectMenu={(menu) => setSelectedMenu(menu)}
              onRequestFactoryQuote={() => setActiveCateringModal('quote_tasting')}
              onOpenOperationsOrder={() => setOperationsOrderModalOpen(true)}
              onAddToCart={handleAddToCart}
              onShowToast={showToast}
            />
          )}

          {/* SECTOR 6: OWNER FINANCIAL MANAGEMENT (STRICT RBAC) */}
          {activeRoute === 'owner_finance' && (
            <OwnerFinanceSectorGateView
              lang={lang}
              isOwnerAdmin={isOwnerAdmin}
              ownerEmail={firebaseUser?.email || otpSession?.email}
              onOpenAuthGate={() => navigateTo('auth_gate')}
              onOpenOwnerDashboard={() => navigateTo('owner_dashboard')}
              onBackHome={() => navigateTo('home')}
              onShowToast={showToast}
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
              onRequireSignIn={() => navigateTo('auth_gate')}
              onShowToast={showToast}
              isOwnerAdmin={isOwnerAdmin}
              isGuestMode={!firebaseUser && !otpSession}
              onAddToCart={handleAddToCart}
            />
          )}

          {/* PRESERVED AUTH / RBAC LOGIN PORTAL */}
          {activeRoute === 'auth_gate' && (
            <Phase1LoginView
              lang={lang}
              isGoogleAuthenticated={Boolean(firebaseUser)}
              googleDisplayName={firebaseUser?.displayName || undefined}
              googleEmail={firebaseUser?.email || undefined}
              isOwnerAdmin={isOwnerAdmin}
              otpSession={otpSession}
              onOtpVerified={(session) => {
                setOtpSession(session);
                showToast(`مرحباً ${session.fullName}`);
                if (
                  session.role === 'owner' ||
                  session.canonicalRole === 'super_admin' ||
                  session.email.toLowerCase() === STRICT_OWNER_EMAIL
                ) {
                  navigateTo('owner_finance');
                }
              }}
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
              onGoogleSignIn={() => {
                void ecosystemGoogleSignIn().catch((err) => {
                  showToast(
                    err instanceof Error ? err.message : 'تعذر تسجيل الدخول بجوجل'
                  );
                });
              }}
              onSignOutGoogle={() => {
                void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
                void logout();
                setOtpSession(null);
              }}
              onBackHome={() => navigateTo('home')}
              onOpenAdminHub={() => navigateTo('owner_finance')}
              onShowToast={showToast}
            />
          )}

          {/* OWNER FINANCIAL DASHBOARD (Strictly locked behind verified isOwnerAdmin) */}
          {activeRoute === 'owner_dashboard' && (
            isOwnerAdmin ? (
              <React.Suspense
                fallback={
                  <div className="min-h-[40vh] flex items-center justify-center text-sm font-bold text-[#4C1D95] dark:text-[#F5C451]">
                    جاري تحميل لوحة الإدارة المالية...
                  </div>
                }
              >
                <OwnerFinancialDashboard
                  isRtl
                  isStrictAppOwner={isOwnerAdmin}
                  ownerEmail={firebaseUser?.email || otpSession?.email || STRICT_OWNER_EMAIL}
                  rfqSubmissions={rfqSubmissions}
                  onBackHome={() => navigateTo('owner_finance')}
                  onShowToast={showToast}
                />
              </React.Suspense>
            ) : (
              <OwnerFinanceSectorGateView
                lang={lang}
                isOwnerAdmin={false}
                onOpenAuthGate={() => navigateTo('auth_gate')}
                onOpenOwnerDashboard={() => navigateTo('owner_dashboard')}
                onBackHome={() => navigateTo('home')}
              />
            )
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
          onConvertToQuote={() => {
            setCartOpen(false);
            setBusinessTab('rfq');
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
            void fetch('/api/client-requests', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify(rfq),
            }).catch(() => {});
            showToast(
              rfq.id.startsWith('EMG-')
                ? 'تم تسجيل طلب وجبات الطوارئ وتوجيهه للتنفيذ الفوري بجميع المحافظات.'
                : 'تم إرسال وحفظ طلب عرض السعر بنجاح.'
            );
          }}
          onOpenAuthGate={() => navigateTo('auth_gate')}
          onShowToast={showToast}
        />

          {/* Toast Notification (Positioned safely below header inside 430px shell) */}
          {toastMsg && (
            <div className="fixed top-[calc(4rem+env(safe-area-inset-top,0px))] inset-x-0 mx-auto max-w-[406px] px-3 z-50 pointer-events-none">
              <div className="pointer-events-auto rounded-2xl bg-[linear-gradient(135deg,#240046,#4B148C,#1A052E)] text-white px-4 py-3 shadow-2xl border border-[rgba(212,175,55,0.55)] flex items-center gap-2.5 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#FFE875] shrink-0" />
                <span>{toastMsg}</span>
              </div>
            </div>
          )}

          <OfflineIndicator isRtl={lang === 'ar'} />
          <BottomNavBar activeRoute={activeRoute} lang={lang} onNavigate={navigateTo} />

          <AboutBasitModal
            isOpen={aboutModalOpen}
            onClose={() => setAboutModalOpen(false)}
            onReplayWelcomeVideo={() => setReplayingWelcome(true)}
          />

          {operationsOrderModalOpen && (
            <React.Suspense fallback={null}>
              <PrintableReportModal
                isOpen={operationsOrderModalOpen}
                onClose={() => setOperationsOrderModalOpen(false)}
                initialType="operations_order"
              />
            </React.Suspense>
          )}
        </div>
      </div>
    </OwnerCmsProvider>
  );
}
