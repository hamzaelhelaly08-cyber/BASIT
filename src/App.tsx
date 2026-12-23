import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import { REAL_ICON_IMAGES } from './data/realisticIcons';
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
import {
  MobileHeader,
  type ExtendedAppRoute,
} from './components/phase1/MobileHeader';
import { BottomNavBar } from './components/phase1/BottomNavBar';
import type { FactoryTab } from './components/phase1/FactorySystemSectorView';
import { Phase1HomeView } from './components/Phase1HomeView';
import type { Phase1RfqSubmission } from './components/Phase1ServicesHub';
import type { BasetProgramTab } from './components/BasetBenefitsHeaderNav';
import type { Phase1CartItem } from './components/Phase1CartDrawer';
import type { AndroidModalType } from './components/AndroidCateringModals';
import type { OtpCustomerSession } from './components/Phase1LoginView';
import type { BzCartItem } from './components/basitZero/BasitZeroCustomerView';
import { MealReminderFloatingBanner } from './components/MealReminderFloatingBanner';
import { FRIDAY_EXCLUSIVE_OFFER_META } from './data/basetBenefitsData';

const AboutBasitModal = React.lazy(() =>
  import('./components/phase1/AboutBasitModal').then((m) => ({ default: m.AboutBasitModal }))
);
const SectorsHubView = React.lazy(() =>
  import('./components/phase1/SectorsHubView').then((m) => ({ default: m.SectorsHubView }))
);
const BasitHealthySectorView = React.lazy(() =>
  import('./components/phase1/BasitHealthySectorView').then((m) => ({
    default: m.BasitHealthySectorView,
  }))
);
const FactorySystemSectorView = React.lazy(() =>
  import('./components/phase1/FactorySystemSectorView').then((m) => ({
    default: m.FactorySystemSectorView,
  }))
);
const OwnerFinanceSectorGateView = React.lazy(() =>
  import('./components/phase1/OwnerFinanceSectorGateView').then((m) => ({
    default: m.OwnerFinanceSectorGateView,
  }))
);
const Phase1KitchensView = React.lazy(() =>
  import('./components/Phase1KitchensView').then((m) => ({ default: m.Phase1KitchensView }))
);
const Phase1ServicesHub = React.lazy(() =>
  import('./components/Phase1ServicesHub').then((m) => ({ default: m.Phase1ServicesHub }))
);
const MenusHubView = React.lazy(() =>
  import('./components/MenusHubView').then((m) => ({ default: m.MenusHubView }))
);
const BasetMealsView = React.lazy(() =>
  import('./components/BasetMealsView').then((m) => ({ default: m.BasetMealsView }))
);
const BasetCardShowcaseView = React.lazy(() =>
  import('./components/BasetCardShowcaseView').then((m) => ({ default: m.BasetCardShowcaseView }))
);
const BasetFoodBenefitsView = React.lazy(() =>
  import('./components/BasetFoodBenefitsView').then((m) => ({ default: m.BasetFoodBenefitsView }))
);
const BasetFamilyEntertainmentView = React.lazy(() =>
  import('./components/BasetFamilyEntertainmentView').then((m) => ({
    default: m.BasetFamilyEntertainmentView,
  }))
);
const AlAinVisitorWorldView = React.lazy(() =>
  import('./components/AlAinVisitorWorldView').then((m) => ({ default: m.AlAinVisitorWorldView }))
);
const Phase1CartDrawer = React.lazy(() =>
  import('./components/Phase1CartDrawer').then((m) => ({ default: m.Phase1CartDrawer }))
);
const AndroidCateringModals = React.lazy(() =>
  import('./components/AndroidCateringModals').then((m) => ({ default: m.AndroidCateringModals }))
);
const InteractivePaymentModal = React.lazy(() =>
  import('./components/InteractivePaymentModal').then((m) => ({
    default: m.InteractivePaymentModal,
  }))
);
const Phase1LoginView = React.lazy(() =>
  import('./components/Phase1LoginView').then((m) => ({ default: m.Phase1LoginView }))
);
const GreenNileHarvestExportView = React.lazy(() =>
  import('./components/GreenNileHarvestExportView').then((m) => ({
    default: m.GreenNileHarvestExportView,
  }))
);
const BasitZeroHub = React.lazy(() =>
  import('./components/basitZero/BasitZeroHub').then((m) => ({ default: m.BasitZeroHub }))
);
const ExclusivePromoModule = React.lazy(() =>
  import('./components/promo/ExclusivePromoModule').then((m) => ({
    default: m.ExclusivePromoModule,
  }))
);
const OrdersHubView = React.lazy(() =>
  import('./components/OrdersHubView').then((m) => ({ default: m.OrdersHubView }))
);
const GeminiAssistantModal = React.lazy(() =>
  import('./components/GeminiAssistantModal').then((m) => ({ default: m.GeminiAssistantModal }))
);
const BasitDailyRewardsView = React.lazy(() =>
  import('./components/rewards/BasitDailyRewardsView').then((m) => ({
    default: m.BasitDailyRewardsView,
  }))
);
const SmartNotificationsCenterView = React.lazy(() =>
  import('./components/SmartNotificationsCenterView').then((m) => ({
    default: m.SmartNotificationsCenterView,
  }))
);
const OffersZoneView = React.lazy(() =>
  import('./components/OffersZoneView').then((m) => ({ default: m.OffersZoneView }))
);
import { fetchDailyRewardsState } from './services/dailyRewardsService';
import {
  addMinutesToHHMM,
  buildSmartAlertsFeed,
  clearSnoozedMealAlertMap,
  computeDailyMealSlots,
  computeMinutesUntilReminder,
  createSmartReminder,
  DEFAULT_MEAL_REMINDER_SETTINGS,
  deleteSmartReminder,
  dispatchBrowserNotification,
  getBrowserPushPermissionState,
  getTodayDateStr,
  hasFiredAlertKey,
  loadMealReminderSettings,
  loadSmartReminders,
  loadUserFirestoreNotifications,
  markAlertKeyFired,
  markFirestoreNotificationStatus,
  readDismissedSmartAlertIds,
  readLocalReminderSettings,
  readLocalSmartReminders,
  readSnoozedMealAlerts,
  requestBrowserPushPermission,
  saveMealReminderSettings,
  snoozeMealAlertMap,
  updateSmartReminderStatus,
  writeDismissedSmartAlertIds,
  type FloatingMealBannerItem,
  type MealReminderSettings,
  type SmartCateringReminder,
} from './services/smartNotificationsService';
import type { PublicDailyRewardsStateResponse } from './types/dailyRewards';
import type { NotificationDoc, NotificationStatus } from './types/faydEcosystem';
import {
  buildFactoryVoiceAnnouncementText,
  setFactoryVoiceAlertEnabled,
  triggerFactoryVoiceAnnouncement,
} from './utils/factoryVoiceAlerts';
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
  notifications: 'الإشعارات والتذكيرات الذكية',
  offers: 'منطقة العروض الأسبوعية',
  entertainment: 'ترفيه العائلة والرحلات',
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
  notifications: 'Smart Alerts & Reminders',
  offers: 'Weekly Offers Zone',
  entertainment: 'Family Entertainment',
};

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [replayingWelcome, setReplayingWelcome] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [lang, setLang] = useState<LanguageCode>('ar');
  const [country] = useState<CountryCode>('EG');
  const [darkMode, setDarkMode] = useState(false);

  const [routeHistory, setRouteHistory] = useState<ExtendedAppRoute[]>(['home']);
  const activeRoute = routeHistory[routeHistory.length - 1] || 'home';
  const [routeTransitionDir, setRouteTransitionDir] = useState<'forward' | 'back' | 'fade'>('fade');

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

  // Smart Notifications & Daily Meal / Catering Reminders State
  const [reminderSettings, setReminderSettings] = useState<MealReminderSettings>(() =>
    readLocalReminderSettings() || DEFAULT_MEAL_REMINDER_SETTINGS
  );
  const [customReminders, setCustomReminders] = useState<SmartCateringReminder[]>(() =>
    readLocalSmartReminders()
  );
  const [firestoreNotifications, setFirestoreNotifications] = useState<NotificationDoc[]>([]);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>(() =>
    readDismissedSmartAlertIds()
  );
  const [browserPushState, setBrowserPushState] = useState<
    NotificationPermission | 'unsupported'
  >(() => getBrowserPushPermissionState());
  const [reminderTickNow, setReminderTickNow] = useState<number>(() => Date.now());
  const [snoozedMealMap, setSnoozedMealMap] = useState<Record<string, number>>(() =>
    readSnoozedMealAlerts()
  );
  const [activeMealBanners, setActiveMealBanners] = useState<FloatingMealBannerItem[]>([]);
  const shownBannerIdsRef = useRef<Set<string>>(new Set());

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

  const canAccessSmartStudio = useMemo(
    () => isOwnerAdmin || (cardActivated && Boolean(cardRecord)),
    [isOwnerAdmin, cardActivated, cardRecord]
  );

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

  // Sync Smart Notification Settings, Custom Reminders & Firestore Notifications
  useEffect(() => {
    let active = true;
    void Promise.all([
      loadMealReminderSettings(),
      loadSmartReminders(),
      loadUserFirestoreNotifications(),
    ]).then(([loadedSettings, loadedReminders, loadedNotifs]) => {
      if (!active) return;
      setReminderSettings(loadedSettings);
      setCustomReminders(loadedReminders);
      setFirestoreNotifications(loadedNotifs);
    });
    return () => {
      active = false;
    };
  }, [firebaseUser?.uid, firebaseUser?.emailVerified, otpSession?.uid]);

  const smartAlerts = useMemo(
    () =>
      buildSmartAlertsFeed({
        settings: reminderSettings,
        customReminders,
        rfqSubmissions,
        cartItems,
        bzCartCount: bzCart.items.reduce((sum, i) => sum + i.quantity, 0),
        firestoreNotifications,
        dismissedIds: dismissedAlertIds,
        now: new Date(reminderTickNow),
      }),
    [
      reminderSettings,
      customReminders,
      rfqSubmissions,
      cartItems,
      bzCart.items,
      firestoreNotifications,
      dismissedAlertIds,
      reminderTickNow,
    ]
  );

  const unreadSmartAlertsCount = useMemo(
    () =>
      smartAlerts.filter((a) => a.isUnread || a.urgency === 'urgent').length +
      (rewardsState?.userSummary.unreadNotificationsCount || 0),
    [smartAlerts, rewardsState?.userSummary.unreadNotificationsCount]
  );

  const enqueueMealBanner = useCallback((item: FloatingMealBannerItem, forceReplace = false) => {
    setActiveMealBanners((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      if (exists && !forceReplace) return prev;
      if (forceReplace) {
        return [item, ...prev.filter((x) => x.id !== item.id)];
      }
      return [...prev, item];
    });
  }, []);

  // Live 30s ticker for due meal slots, snooze wake-ups, and upcoming scheduled catering reminders
  useEffect(() => {
    const checkDueReminders = () => {
      const now = new Date();
      const nowMs = now.getTime();
      setReminderTickNow(nowMs);
      const todayKey = getTodayDateStr(now);

      let nextSnoozeMap = snoozedMealMap;
      let snoozeMapChanged = false;

      const slots = computeDailyMealSlots(reminderSettings, now);
      for (const slot of slots) {
        if (!slot.isDueNow) continue;
        const alertId = `meal_${slot.slotId}_${todayKey}`;
        if (dismissedAlertIds.includes(alertId)) continue;

        const snoozeUntil = nextSnoozeMap[alertId];
        if (snoozeUntil && snoozeUntil > nowMs) continue;

        const isSnoozeWakeup = Boolean(snoozeUntil && snoozeUntil <= nowMs);
        if (isSnoozeWakeup) {
          nextSnoozeMap = clearSnoozedMealAlertMap(nextSnoozeMap, alertId);
          snoozeMapChanged = true;
          shownBannerIdsRef.current.delete(alertId);
        }

        const titleAr = slot.labelAr;
        const titleEn = slot.labelEn;
        const bodyAr = `اقترب موعد الوجبة (${slot.time}) — يمكنك التأكيد الفوري أو التأجيل الآن.`;
        const bodyEn = `Meal window (${slot.time}) is coming up — confirm now or snooze.`;

        if (!shownBannerIdsRef.current.has(alertId)) {
          shownBannerIdsRef.current.add(alertId);
          enqueueMealBanner(
            {
              id: alertId,
              sourceType: 'meal_slot',
              slotId: slot.slotId,
              titleAr,
              titleEn,
              bodyAr,
              bodyEn,
              timeLabel: slot.time,
              badgeAr: 'تذكير الوجبة اليومية',
              badgeEn: 'Daily Meal Reminder',
              targetRoute: slot.targetRoute,
              createdAtMs: nowMs,
              isSnoozeWakeup,
            },
            isSnoozeWakeup
          );
        }

        const fireKey = `meal_${slot.slotId}_${todayKey}_${slot.time}`;
        if (isSnoozeWakeup || !hasFiredAlertKey(fireKey)) {
          markAlertKeyFired(fireKey);
          if (reminderSettings.browserPushEnabled) {
            dispatchBrowserNotification(
              lang === 'ar' ? titleAr : titleEn,
              lang === 'ar' ? bodyAr : bodyEn
            );
          }
        }
      }

      for (const rem of customReminders) {
        if (rem.status !== 'active' && rem.status !== 'snoozed') continue;
        const mins = computeMinutesUntilReminder(rem, now);
        const leadWindow =
          rem.kind === 'catering_order' || rem.kind === 'factory_shift'
            ? reminderSettings.cateringLeadHours * 60
            : reminderSettings.leadMinutesBefore;
        if (mins > leadWindow || mins < -60) continue;

        const alertId = `custom_${rem.reminderId}`;
        if (dismissedAlertIds.includes(alertId) || dismissedAlertIds.includes(rem.reminderId)) continue;

        const snoozeUntil = nextSnoozeMap[alertId];
        if (snoozeUntil && snoozeUntil > nowMs) continue;

        const isSnoozeWakeup = Boolean(snoozeUntil && snoozeUntil <= nowMs);
        if (isSnoozeWakeup) {
          nextSnoozeMap = clearSnoozedMealAlertMap(nextSnoozeMap, alertId);
          snoozeMapChanged = true;
          shownBannerIdsRef.current.delete(alertId);
        }

        const bodyAr = rem.notes || `موعد مجدول الساعة ${rem.scheduledTime} — أكّد الاستلام أو أجّل التنبيه.`;
        const bodyEn = rem.notes || `Scheduled at ${rem.scheduledTime} — confirm or snooze.`;

        if (!shownBannerIdsRef.current.has(alertId)) {
          shownBannerIdsRef.current.add(alertId);
          enqueueMealBanner(
            {
              id: alertId,
              sourceType: 'custom_reminder',
              reminderId: rem.reminderId,
              titleAr: rem.titleAr,
              titleEn: rem.titleEn,
              bodyAr,
              bodyEn,
              timeLabel: rem.scheduledTime,
              badgeAr: rem.kind === 'factory_shift' ? 'وردية المصنع' : 'تذكير مجدول',
              badgeEn: rem.kind === 'factory_shift' ? 'Factory Shift' : 'Scheduled Reminder',
              targetRoute: rem.targetRoute,
              createdAtMs: nowMs,
              isSnoozeWakeup,
            },
            isSnoozeWakeup
          );
        }

        const fireKey = `custom_${rem.reminderId}_${rem.repeatDaily ? todayKey : rem.scheduledDate}_${rem.scheduledTime}`;
        if (isSnoozeWakeup || !hasFiredAlertKey(fireKey)) {
          markAlertKeyFired(fireKey);
          const title = lang === 'ar' ? rem.titleAr : rem.titleEn;
          const body = lang === 'ar' ? bodyAr : bodyEn;
          if (
            (rem.kind === 'factory_shift' || rem.kind === 'catering_order') &&
            reminderSettings.factoryVoiceAlertsEnabled
          ) {
            const spoken = buildFactoryVoiceAnnouncementText({
              lang,
              shiftName: title,
              deliveryTime: rem.scheduledTime,
              customMessage: rem.notes || undefined,
            });
            triggerFactoryVoiceAnnouncement({ lang, message: spoken });
          }
          if (reminderSettings.browserPushEnabled) {
            dispatchBrowserNotification(title, body);
          }
        }
      }

      if (snoozeMapChanged) {
        setSnoozedMealMap(nextSnoozeMap);
      }
    };

    checkDueReminders();
    const timer = window.setInterval(checkDueReminders, 30000);
    return () => window.clearInterval(timer);
  }, [reminderSettings, customReminders, dismissedAlertIds, snoozedMealMap, lang, enqueueMealBanner]);

  const handleSendFactoryVoiceAlert = useCallback(
    async (payload: {
      shiftNameAr: string;
      shiftNameEn: string;
      deliveryTime: string;
      gateOrFactory?: string;
      mealCount?: string;
      customMessage?: string;
      persistReminder?: boolean;
    }) => {
      const shiftLabel = lang === 'ar' ? payload.shiftNameAr : payload.shiftNameEn;
      const spokenText = buildFactoryVoiceAnnouncementText({
        lang,
        shiftName: shiftLabel,
        deliveryTime: payload.deliveryTime,
        gateOrFactory: payload.gateOrFactory,
        mealCount: payload.mealCount,
        customMessage: payload.customMessage,
      });

      triggerFactoryVoiceAnnouncement({
        lang,
        message: spokenText,
        forceSpeak: true,
      });

      const titleText =
        lang === 'ar'
          ? `تنبيه صوتي فوري: ${payload.shiftNameAr} (${payload.deliveryTime})`
          : `Instant Factory Voice Alert: ${payload.shiftNameEn} (${payload.deliveryTime})`;
      showToast(titleText);

      if (browserPushState === 'granted') {
        dispatchBrowserNotification(titleText, spokenText);
      }

      if (payload.persistReminder) {
        try {
          const created = await createSmartReminder({
            kind: 'factory_shift',
            titleAr: payload.shiftNameAr,
            titleEn: payload.shiftNameEn,
            notes: spokenText,
            scheduledDate: getTodayDateStr(),
            scheduledTime: payload.deliveryTime,
            repeatDaily: false,
            targetRoute: 'factory',
          });
          setCustomReminders((prev) => [created.reminder, ...prev]);
        } catch {
          // ignore invalid custom reminder persistence failures
        }
      }
    },
    [browserPushState, lang, showToast]
  );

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

  const getTabOrder = (route: ExtendedAppRoute): number | null => {
    if (route === 'home') return 0;
    if (route === 'card') return 1;
    if (route === 'orders') return 2;
    if (
      route === 'sectors' ||
      route === 'central_kitchens' ||
      route === 'menus' ||
      route === 'baset_meals' ||
      route === 'healthy' ||
      route === 'factory' ||
      route === 'business' ||
      route === 'al_ain' ||
      route === 'gnh_export' ||
      route === 'basit_zero'
    ) {
      return 3;
    }
    return 4;
  };

  const navigateTo = useCallback(
    (nextRoute: ExtendedAppRoute) => {
      if (nextRoute === 'ai_studio' && !canAccessSmartStudio) {
        showToast(
          lang === 'ar'
            ? 'الاستوديو الذكي متاح حصرياً لحاملي كارت باسط المفعّل أو لوحة المالك.'
            : 'Smart Studio is exclusively unlocked for active BASIT cardholders and Owner Portal.'
        );
        return;
      }
      if (nextRoute === 'basit_zero') {
        setBzLaunchTrigger((prev) => prev + 1);
      }
      if (activeRoute === nextRoute) return;
      const currTab = getTabOrder(activeRoute);
      const nextTab = getTabOrder(nextRoute);
      if (currTab !== null && nextTab !== null && currTab !== nextTab) {
        setRouteTransitionDir(nextTab > currTab ? 'forward' : 'back');
      } else {
        setRouteTransitionDir(nextRoute === 'home' ? 'back' : 'forward');
      }
      setRouteHistory((prev) => {
        const current = prev[prev.length - 1];
        if (current === nextRoute) return prev;
        if (nextRoute === 'home') return ['home'];
        return [...prev.slice(-10), nextRoute];
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeRoute, canAccessSmartStudio, lang, showToast]
  );

  useEffect(() => {
    if (activeRoute === 'ai_studio' && !canAccessSmartStudio) {
      setRouteHistory(['home']);
    }
  }, [activeRoute, canAccessSmartStudio]);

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
    setRouteTransitionDir('back');
    setRouteHistory((prev) => {
      if (prev.length <= 1) return ['home'];
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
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
      } else if (section === 'notifications') {
        navigateTo('notifications');
      } else if (section === 'offers' || section === 'friday_offers') {
        navigateTo('offers');
      } else if (section === 'entertainment') {
        navigateTo('entertainment');
      } else if (section === 'join_kitchen') {
        navigateTo('central_kitchens');
        setActiveCateringModal('kitchen_partner_apply');
      } else if (section === 'baset_card' || section === 'card') {
        setBasetTab('baset_card');
        navigateTo('card');
      } else if (section === 'baset_food_benefits') {
        setBasetTab('baset_food_benefits');
        navigateTo('card');
      } else if (section === 'baset_family_entertainment') {
        navigateTo('entertainment');
      } else if (section === 'quotation') {
        setRfqInitialSection('quotation');
        navigateTo('business');
      } else if (section === 'b2b_tracking' || section === 'factory') {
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

  return (
    <OwnerCmsProvider>
      {(showSplash || replayingWelcome) && (
        <SplashScreenView
          isReplayMode={replayingWelcome}
          onContinue={handleFinishWelcome}
          onEnterAuthGate={() => {
            handleFinishWelcome();
            openAuthGate();
          }}
        />
      )}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="basit-islamic-theme w-full bg-[#FFFFFF] min-h-dvh flex flex-col"
      >
        <div
          className="relative w-full max-w-[1180px] mx-auto bg-[#FFFFFF] text-[#111111] flex flex-col overflow-x-clip min-h-dvh"
        >
          {activeRoute !== 'home' && activeRoute !== 'auth_gate' && activeRoute !== 'gnh_export' && (
            <MobileHeader
              activeRoute={activeRoute}
              titleAr={ROUTE_TITLES_AR[activeRoute]}
              titleEn={ROUTE_TITLES_EN[activeRoute]}
              lang={lang}
              cartCount={totalCartCount}
              unreadAlertsCount={unreadSmartAlertsCount}
              darkMode={darkMode}
              onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
              onOpenCart={() => setCartOpen(true)}
              onOpenNotifications={() => navigateTo('notifications')}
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
            className={`flex-1 w-full overflow-x-clip ${
              activeRoute === 'auth_gate' || activeRoute === 'home' || activeRoute === 'gnh_export'
                ? 'px-0 pt-0 pb-0'
                : 'px-4 sm:px-6 pt-4 sm:pt-6 pb-8'
            }`}
          >
            <div
              key={activeRoute}
              className={`w-full ${
                routeTransitionDir === 'forward'
                  ? 'basit-route-forward'
                  : routeTransitionDir === 'back'
                    ? 'basit-route-back'
                    : 'basit-route-fade'
              }`}
            >
            {/* HOME SCREEN: Clean Single-Screen Mobile App Layout */}
            {activeRoute === 'home' && (
              <Phase1HomeView
                lang={lang}
                isOwnerAdmin={isOwnerAdmin}
                canAccessSmartStudio={canAccessSmartStudio}
                isAuthenticated={Boolean(firebaseUser || otpSession)}
                userDisplayName={otpSession?.fullName || firebaseUser?.displayName || undefined}
                cartCount={totalCartCount}
                unreadNotifCount={unreadSmartAlertsCount}
                nextSmartAlert={smartAlerts[0] || null}
                rewardUnreadCount={rewardsState?.userSummary.unreadNotificationsCount || 0}
                rewardPointsBalance={rewardsState?.userSummary.pointsBalance || 0}
                onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
                onNavigateSection={handleLegacySectionNavigate}
                onOpenAuthGate={openAuthGate}
                onOpenOwnerPortal={() => navigateTo('owner_finance')}
                onOpenCart={() => setCartOpen(true)}
                onOpenNotifications={() => navigateTo('notifications')}
                onOpenCateringModal={(modal, kitchenName) => {
                  setPreselectedKitchenName(kitchenName);
                  setActiveCateringModal(modal);
                }}
              />
            )}

            {/* SMART NOTIFICATIONS & DAILY MEAL / CATERING REMINDERS CENTER */}
            <React.Suspense
              fallback={
                <div className="min-h-[45dvh] bg-[#FFFFFF] flex flex-col items-center justify-center gap-2.5 p-6">
                  <div className="w-7 h-7 rounded-full border-2 border-[#D000A8]/25 border-t-[#68005F] animate-spin" />
                  <span className="text-[11px] font-bold text-[#68005F]">
                    {lang === 'ar' ? 'جارٍ التحميل...' : 'Loading...'}
                  </span>
                </div>
              }
            >
            {activeRoute === 'notifications' && (
              <SmartNotificationsCenterView
                lang={lang}
                isAuthenticated={Boolean(firebaseUser?.emailVerified)}
                settings={reminderSettings}
                customReminders={customReminders}
                alerts={smartAlerts}
                browserPushState={browserPushState}
                onSaveSettings={async (next) => {
                  const res = await saveMealReminderSettings(next);
                  setReminderSettings(res.settings);
                  showToast(
                    lang === 'ar'
                      ? res.syncedToCloud
                        ? 'تم حفظ ومزامنة جدول التذكيرات اليومية سحابياً.'
                        : 'تم حفظ جدول التذكيرات اليومية على جهازك.'
                      : 'Daily meal reminder schedule saved.'
                  );
                }}
                onCreateReminder={async (input) => {
                  const res = await createSmartReminder(input);
                  setCustomReminders((prev) => [res.reminder, ...prev]);
                  showToast(
                    lang === 'ar'
                      ? 'تمت جدولة تذكير الإعاشة القادم بنجاح.'
                      : 'Upcoming catering reminder scheduled.'
                  );
                }}
                onSnoozeReminder={async (reminderId, minutes = 30) => {
                  const target = customReminders.find((r) => r.reminderId === reminderId);
                  const nextTime = target
                    ? addMinutesToHHMM(target.scheduledTime, minutes)
                    : undefined;
                  const updated = await updateSmartReminderStatus(
                    reminderId,
                    'snoozed',
                    nextTime
                  );
                  setCustomReminders(updated);
                  showToast(
                    lang === 'ar'
                      ? `تم تأجيل التذكير ${minutes} دقيقة (${nextTime || ''}).`
                      : `Reminder snoozed by ${minutes} minutes.`
                  );
                }}
                onCompleteReminder={async (reminderId) => {
                  const updated = await updateSmartReminderStatus(reminderId, 'completed');
                  setCustomReminders(updated);
                  showToast(lang === 'ar' ? 'تم إتمام التذكير بنجاح.' : 'Reminder marked complete.');
                }}
                onDeleteReminder={async (reminderId) => {
                  const updated = await deleteSmartReminder(reminderId);
                  setCustomReminders(updated);
                  showToast(lang === 'ar' ? 'تم حذف التذكير.' : 'Reminder deleted.');
                }}
                onDismissAlert={(alertId) => {
                  const nextDismissed = Array.from(new Set([...dismissedAlertIds, alertId]));
                  setDismissedAlertIds(nextDismissed);
                  writeDismissedSmartAlertIds(nextDismissed);
                }}
                onMarkFirestoreNotifStatus={async (notifId: string, status: NotificationStatus) => {
                  await markFirestoreNotificationStatus(notifId, status);
                  setFirestoreNotifications((prev) =>
                    prev.map((n) => (n.notifId === notifId ? { ...n, status } : n))
                  );
                }}
                onEnableBrowserPush={async () => {
                  const perm = await requestBrowserPushPermission();
                  setBrowserPushState(perm);
                  if (perm === 'granted') {
                    const res = await saveMealReminderSettings({
                      ...reminderSettings,
                      browserPushEnabled: true,
                    });
                    setReminderSettings(res.settings);
                    dispatchBrowserNotification(
                      lang === 'ar' ? 'إشعارات باسط الذكية مفعّلة' : 'BASIT Smart Alerts Enabled',
                      lang === 'ar'
                        ? 'سيصلك تنبيه تلقائي قبل مواعيد وجباتك وطلبات الإعاشة القادمة.'
                        : 'You will receive alerts before daily meals and catering deliveries.'
                    );
                    showToast(
                      lang === 'ar'
                        ? 'تم تفعيل إشعارات المتصفح الفورية.'
                        : 'Browser notifications enabled.'
                    );
                  } else {
                    showToast(
                      lang === 'ar'
                        ? 'التنبيهات داخل التطبيق نشطة حتى بدون إذن المتصفح.'
                        : 'In-app smart alerts remain active.'
                    );
                  }
                }}
                onTestSmartAlert={() => {
                  const now = new Date();
                  const hh = String(now.getHours()).padStart(2, '0');
                  const mm = String(now.getMinutes()).padStart(2, '0');
                  const testId = `meal_test_${Date.now()}`;
                  const titleAr = 'تذكير وجبة الغداء اليومية';
                  const titleEn = 'Daily Lunch Meal Reminder';
                  const bodyAr = 'حان موعد تأكيد وجبتك اليومية من مطبخ باسط — يمكنك التأكيد الفوري أو التأجيل.';
                  const bodyEn = 'Time to confirm your daily BASIT meal — confirm now or snooze.';
                  enqueueMealBanner(
                    {
                      id: testId,
                      sourceType: 'test',
                      slotId: 'lunch',
                      titleAr,
                      titleEn,
                      bodyAr,
                      bodyEn,
                      timeLabel: `${hh}:${mm}`,
                      badgeAr: 'تنبيه وجبة تجريبي',
                      badgeEn: 'Meal Alert Preview',
                      targetRoute: 'menus',
                      createdAtMs: now.getTime(),
                    },
                    true
                  );
                  triggerFactoryVoiceAnnouncement({
                    lang,
                    message: lang === 'ar' ? bodyAr : bodyEn,
                    forceSpeak: true,
                  });
                  if (browserPushState === 'granted') {
                    dispatchBrowserNotification(
                      lang === 'ar' ? titleAr : titleEn,
                      lang === 'ar' ? bodyAr : bodyEn
                    );
                  }
                }}
                onSendFactoryVoiceAlert={handleSendFactoryVoiceAlert}
                onToggleFactoryVoice={async (enabled) => {
                  setFactoryVoiceAlertEnabled(enabled);
                  const res = await saveMealReminderSettings({
                    ...reminderSettings,
                    factoryVoiceAlertsEnabled: enabled,
                  });
                  setReminderSettings(res.settings);
                }}
                onNavigate={navigateTo}
                onOpenAuthGate={openAuthGate}
                onBackHome={() => navigateTo('home')}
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

            {/* BASIT SMART AI & 3D STUDIO (Strictly Owner Admin or Verified Active BASIT Card) */}
            {activeRoute === 'ai_studio' && canAccessSmartStudio && (
              <React.Suspense
                fallback={
                  <div className="p-6 text-center text-xs font-bold text-[#68005F]">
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
                canAccessSmartStudio={canAccessSmartStudio}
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
              <div className="space-y-5 pb-8">
                <section className="grid grid-cols-2 gap-3.5 items-stretch">
                  <button
                    type="button"
                    onClick={() => setActiveCateringModal('kitchen_partner_apply')}
                    className="basit-bento-card min-h-[68px] p-3.5 text-[#111111] flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <img
                      src={REAL_ICON_IMAGES.chefKitchen}
                      alt={lang === 'ar' ? 'انضم كمطبخ مركزي' : 'Join Kitchen'}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-black leading-tight text-start text-[#68005F]">
                      {lang === 'ar' ? 'انضم كمطبخ مركزي' : 'Join Kitchen'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedKitchenName(undefined);
                      setActiveCateringModal('quote_tasting');
                    }}
                    className="basit-bento-card min-h-[68px] p-3.5 text-[#111111] flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <img
                      src={REAL_ICON_IMAGES.basitMeals}
                      alt={lang === 'ar' ? 'طلب تسعير مطبخ' : 'Kitchen Quote'}
                      className="w-10 h-10 object-contain shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-black leading-tight text-start text-[#68005F]">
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
                  onOpenAiStudio={() => navigateTo('ai_studio')}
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

          {/* DEDICATED DESTINATION: WEEKLY FRIDAY EXCLUSIVE OFFERS ZONE */}
          {activeRoute === 'offers' && (
            <OffersZoneView
              lang={lang}
              cardActivated={cardActivated}
              card={cardRecord}
              onNavigate={navigateTo}
              onOpenCardTab={() => {
                setBasetTab('baset_card');
                navigateTo('card');
              }}
              onEnableFridayReminder={() => {
                const now = new Date();
                const day = now.getDay();
                const addDays = day === 5 ? 0 : (5 - day + 7) % 7;
                const nextFriday = new Date(now);
                nextFriday.setDate(now.getDate() + addDays);
                const fridayDate = nextFriday.toISOString().slice(0, 10);
                void createSmartReminder({
                  kind: 'catering_order',
                  titleAr: FRIDAY_EXCLUSIVE_OFFER_META.titleAr,
                  titleEn: FRIDAY_EXCLUSIVE_OFFER_META.titleEn,
                  notes: FRIDAY_EXCLUSIVE_OFFER_META.headlineAr,
                  scheduledDate: fridayDate,
                  scheduledTime: '10:00',
                  repeatDaily: false,
                  targetRoute: 'offers',
                })
                  .then((created) => {
                    setCustomReminders((prev) => [created.reminder, ...prev]);
                    showToast(
                      lang === 'ar'
                        ? 'تمت جدولة تذكير عروض يوم الجمعة الحصرية الساعة 10:00 صباحاً.'
                        : 'Weekly Friday Exclusive Offer reminder scheduled for 10:00 AM.'
                    );
                  })
                  .catch(() => {
                    showToast(
                      lang === 'ar'
                        ? 'تم تفعيل تنبيهات عروض يوم الجمعة في منطقة العروض.'
                        : 'Friday offer notifications active.'
                    );
                  });
              }}
              onRefreshCardStatus={refreshBasetCard}
              onToast={showToast}
            />
          )}

          {/* DEDICATED DESTINATION: FAMILY ENTERTAINMENT & TRAVEL */}
          {activeRoute === 'entertainment' && (
            <BasetFamilyEntertainmentView
              lang={lang}
              cardActivated={cardActivated}
              cardLoading={cardLoading}
              card={cardRecord}
              onNavigateTab={(tab) => {
                if (tab === 'baset_food_benefits') {
                  navigateTo('offers');
                  return;
                }
                setBasetTab(tab);
                navigateTo('card');
              }}
              onBackHome={() => navigateTo('home')}
              onOpenAccount={openAccountHub}
              onRefreshCardStatus={refreshBasetCard}
              onToast={showToast}
            />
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
              factoryVoiceEnabled={reminderSettings.factoryVoiceAlertsEnabled}
              factoryLeadMinutesBefore={reminderSettings.factoryLeadMinutesBefore}
              onToggleFactoryVoice={async (enabled) => {
                setFactoryVoiceAlertEnabled(enabled);
                const res = await saveMealReminderSettings({
                  ...reminderSettings,
                  factoryVoiceAlertsEnabled: enabled,
                });
                setReminderSettings(res.settings);
                showToast(
                  lang === 'ar'
                    ? enabled
                      ? 'تم تفعيل التنبيهات الصوتية الفورية لوجبات المصانع.'
                      : 'تم إيقاف التنبيهات الصوتية التلقائية للمصانع.'
                    : enabled
                      ? 'Factory voice alerts enabled.'
                      : 'Factory voice alerts muted.'
                );
              }}
              onSendFactoryVoiceAlert={handleSendFactoryVoiceAlert}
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
              onOpenAiStudio={() => navigateTo('ai_studio')}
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
            </React.Suspense>
            </div>
        </main>

        {/* Phase 1 Non-Transactional Cart Preview Drawer */}
        {cartOpen && (
          <React.Suspense fallback={null}>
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
          </React.Suspense>
        )}

        {/* Preserved Catering Menu & Quote Modals */}
        {(activeCateringModal || selectedMenu) && (
          <React.Suspense fallback={null}>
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
          </React.Suspense>
        )}

          {/* Floating Top Daily Meal Reminder Banner (Confirm Now / Snooze) */}
          {!showSplash && !replayingWelcome && activeMealBanners.length > 0 && (
            <MealReminderFloatingBanner
              items={activeMealBanners}
              lang={lang}
              onConfirm={(item) => {
                setActiveMealBanners((prev) => prev.filter((x) => x.id !== item.id));
                setSnoozedMealMap((prev) => clearSnoozedMealAlertMap(prev, item.id));

                if (item.sourceType === 'custom_reminder' && item.reminderId) {
                  void updateSmartReminderStatus(item.reminderId, 'completed').then((updated) => {
                    setCustomReminders(updated);
                  });
                } else if (item.sourceType === 'meal_slot' || item.sourceType === 'factory_delivery') {
                  setDismissedAlertIds((prev) => {
                    const next = Array.from(new Set([...prev, item.id]));
                    writeDismissedSmartAlertIds(next);
                    return next;
                  });
                }

                showToast(
                  lang === 'ar'
                    ? `تم تأكيد «${item.titleAr}» بنجاح.`
                    : `Confirmed "${item.titleEn}".`
                );
              }}
              onSnooze={(item, minutes) => {
                setActiveMealBanners((prev) => prev.filter((x) => x.id !== item.id));

                if (item.sourceType === 'test') {
                  showToast(
                    lang === 'ar'
                      ? `تم تأجيل التنبيه التجريبي ${minutes} دقيقة (تذكير فوري للمعاينة).`
                      : `Preview snoozed (${minutes}m).`
                  );
                  return;
                }

                if (item.sourceType === 'custom_reminder' && item.reminderId) {
                  const target = customReminders.find((r) => r.reminderId === item.reminderId);
                  const nextTime = target
                    ? addMinutesToHHMM(target.scheduledTime, minutes)
                    : undefined;
                  void updateSmartReminderStatus(item.reminderId, 'snoozed', nextTime).then(
                    (updated) => setCustomReminders(updated)
                  );
                }

                setSnoozedMealMap((prev) => snoozeMealAlertMap(prev, item.id, minutes));
                const minsLabel =
                  minutes >= 60
                    ? lang === 'ar'
                      ? 'ساعة واحدة'
                      : '1 hour'
                    : lang === 'ar'
                      ? `${minutes} دقيقة`
                      : `${minutes} minutes`;
                showToast(
                  lang === 'ar'
                    ? `تم تأجيل «${item.titleAr}» لمدة ${minsLabel}.`
                    : `Snoozed "${item.titleEn}" for ${minsLabel}.`
                );
              }}
              onDismiss={(item) => {
                setActiveMealBanners((prev) => prev.filter((x) => x.id !== item.id));
              }}
              onOpenRoute={(route, item) => {
                setActiveMealBanners((prev) => prev.filter((x) => x.id !== item.id));
                navigateTo(route);
              }}
            />
          )}

          {/* Toast Notification (Positioned safely below header or floating meal banner) */}
          {toastMsg && (
            <div
              className={`fixed inset-x-0 mx-auto max-w-[406px] px-3 z-50 pointer-events-none transition-all ${
                !showSplash && !replayingWelcome && activeMealBanners.length > 0
                  ? 'top-[calc(11.5rem+env(safe-area-inset-top,0px))]'
                  : 'top-[calc(4rem+env(safe-area-inset-top,0px))]'
              }`}
            >
              <div className="basit-toast-in pointer-events-auto rounded-2xl bg-white text-[#111111] px-4 py-3 shadow-[0_12px_28px_-8px_rgba(208,0,168,0.28)] border border-[#D000A8]/45 flex items-center gap-2.5 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D000A8]" />
                <span>{toastMsg}</span>
              </div>
            </div>
          )}

          {!showSplash && !replayingWelcome && activeRoute !== 'gnh_export' && (
            <React.Suspense fallback={null}>
              <ExclusivePromoModule
                lang={lang}
                isActiveShell
                isAuthGateActive={activeRoute === 'auth_gate'}
                firebaseUser={firebaseUser}
                otpSession={otpSession}
                isOwnerAdmin={isOwnerAdmin}
                cardActivated={cardActivated}
                cardRecord={cardRecord}
                onOpenAuthGate={openAuthGate}
                onShowToast={showToast}
              />
            </React.Suspense>
          )}

          <OfflineIndicator isRtl={lang === 'ar'} />
          {activeRoute !== 'gnh_export' && (
            <BottomNavBar
              activeRoute={activeRoute}
              lang={lang}
              canAccessSmartStudio={canAccessSmartStudio}
              isOwnerAdmin={isOwnerAdmin}
              onNavigate={navigateTo}
            />
          )}

          {aboutModalOpen && (
            <React.Suspense fallback={null}>
              <AboutBasitModal
                isOpen={aboutModalOpen}
                lang={lang}
                onClose={() => setAboutModalOpen(false)}
                onReplayWelcomeVideo={() => setReplayingWelcome(true)}
              />
            </React.Suspense>
          )}

          {paymentHubModalOpen && (
            <React.Suspense fallback={null}>
              <InteractivePaymentModal
                isOpen={paymentHubModalOpen}
                onClose={() => setPaymentHubModalOpen(false)}
                isRtl={lang === 'ar'}
                totalAmount={0}
                currencyLabel={currencyLabel}
              />
            </React.Suspense>
          )}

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

          {isOwnerAdmin && geminiModalOpen && (
            <React.Suspense fallback={null}>
              <GeminiAssistantModal
                isOpen={geminiModalOpen}
                onClose={() => setGeminiModalOpen(false)}
                lang={lang}
                contextLabel={`basit_route_${activeRoute}`}
                onExecuteAction={handleGeminiGlobalAction}
                onOpenAiStudio={() => navigateTo('ai_studio')}
              />
            </React.Suspense>
          )}
        </div>
      </div>
      <Analytics />
    </OwnerCmsProvider>
  );
}
