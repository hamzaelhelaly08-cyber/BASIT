import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  Info,
  KeyRound,
  LogOut,
  MapPin,
  Plus,
  Settings,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
  UserRound,
  X,
  Gift,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import type { CanonicalRole } from '../types/rbac';
import type { RewardNotificationItem } from '../types/dailyRewards';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import {
  clearLastSocialAuthError,
  firebaseEmailSignIn,
  firebaseEmailSignUp,
  firebaseSendPasswordReset,
  formatFirebaseAuthError,
  getLastSocialAuthErrorMessage,
} from '../lib/firebase';
import { safeFetchJson } from '../lib/safeFetch';
import {
  normalizeActivationCodeId,
  verifyActivationCodeInFirestore,
} from '../services/activationCodeFirestoreService';
import {
  saveStaticBasetCard,
  type BasetCardRecord,
  type BasetRedemptionRecord,
} from '../services/basetBenefitsService';

export interface OtpCustomerSession {
  email: string;
  uid?: string;
  username?: string;
  employeeCode?: string;
  fullName: string;
  verifiedAt: string;
  role?: 'customer' | 'basit_admin' | 'finance_admin' | 'owner';
  canonicalRole?: CanonicalRole;
  tenantId?: string;
  tenantName?: string;
  tenantKind?: 'client_company' | 'central_kitchen' | 'merchant';
  contractedKitchenIds?: string[];
  permissions?: string[];
  approvalStatus?: 'approved' | 'pending_review' | 'rejected' | 'suspended';
  authKind?: 'email_otp' | 'google_firebase' | 'password';
  ownerPinVerified?: boolean;
}

interface Phase1LoginViewProps {
  lang: LanguageCode;
  onToggleLang?: () => void;
  isGoogleAuthenticated: boolean;
  googleDisplayName?: string;
  googleEmail?: string;
  googlePhotoUrl?: string;
  isOwnerAdmin?: boolean;
  canManageBasitOps?: boolean;
  otpSession: OtpCustomerSession | null;
  isAuthGateMode?: boolean;
  initialViewMode?: 'profile' | 'login';
  redemptionsCount?: number;
  redemptions?: BasetRedemptionRecord[];
  rfqCount?: number;
  cardRecord?: BasetCardRecord | null;
  rewardPoints?: number;
  rewardCashbackEgp?: number;
  rewardNotifications?: RewardNotificationItem[];
  onOpenDailyRewards?: () => void;
  onOtpVerified: (session: OtpCustomerSession) => void;
  onFirebaseAuthSuccess?: (user: User) => void;
  onActivationCodeRedeemed?: (card: BasetCardRecord | null) => void;
  onClearOtpSession: () => void;
  onGoogleSignIn: () => Promise<string | void> | void;
  onFacebookSignIn?: () => Promise<string | void> | void;
  onAppleSignIn?: () => Promise<string | void> | void;
  onSignOutGoogle: () => void;
  onBackHome: () => void;
  onContinueAsGuest?: () => void;
  onOpenAdminHub: () => void;
  onOpenAbout?: () => void;
  onOpenCardView?: () => void;
  onOpenTenantWorkspace?: () => void;
  onShowToast: (msg: string) => void;
}

type AuthScreenMode = 'signin' | 'signup' | 'forgot' | 'code';
type AccountSheetType =
  | null
  | 'profile'
  | 'orders'
  | 'addresses'
  | 'notifications'
  | 'support'
  | 'settings';

function buildSessionFromServerUser(
  user: Record<string, unknown>,
  isRtl: boolean
): OtpCustomerSession {
  return {
    email: String(user.email || ''),
    uid: user.uid ? String(user.uid) : undefined,
    username: user.username ? String(user.username) : undefined,
    employeeCode: user.employeeCode ? String(user.employeeCode) : undefined,
    fullName: String(user.fullName || 'عضو باسط'),
    verifiedAt: String(
      user.verifiedAt || new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US')
    ),
    role: user.role as OtpCustomerSession['role'],
    canonicalRole: user.canonicalRole as CanonicalRole | undefined,
    tenantId: user.tenantId ? String(user.tenantId) : undefined,
    tenantName: user.tenantName ? String(user.tenantName) : undefined,
    tenantKind: user.tenantKind as OtpCustomerSession['tenantKind'],
    contractedKitchenIds: Array.isArray(user.contractedKitchenIds)
      ? (user.contractedKitchenIds as string[])
      : undefined,
    permissions: Array.isArray(user.permissions)
      ? (user.permissions as string[])
      : undefined,
    approvalStatus: user.approvalStatus as OtpCustomerSession['approvalStatus'],
    authKind: user.authKind as OtpCustomerSession['authKind'],
    ownerPinVerified: Boolean(user.ownerPinVerified),
  };
}

const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#1877F2" />
    <path
      fill="#FFFFFF"
      d="M15.36 15.32l.53-3.44h-3.3V9.65c0-.94.46-1.86 1.94-1.86h1.5V4.86s-1.36-.23-2.66-.23c-2.72 0-4.49 1.65-4.49 4.63v2.62H5.87v3.44h3.01v8.32a12.1 12.1 0 0 0 3.71 0v-8.32h2.77Z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
  </svg>
);

const SAVED_ADDRESSES_KEY = 'basit_saved_addresses_v1';

export const Phase1LoginView: React.FC<Phase1LoginViewProps> = ({
  lang,
  onToggleLang,
  isGoogleAuthenticated,
  googleDisplayName,
  googleEmail,
  googlePhotoUrl,
  isOwnerAdmin = false,
  otpSession,
  initialViewMode = 'login',
  redemptionsCount = 0,
  redemptions = [],
  rfqCount = 0,
  cardRecord = null,
  rewardPoints = 0,
  rewardCashbackEgp = 0,
  rewardNotifications = [],
  onOpenDailyRewards,
  onOtpVerified,
  onFirebaseAuthSuccess,
  onActivationCodeRedeemed,
  onClearOtpSession,
  onGoogleSignIn,
  onFacebookSignIn,
  onAppleSignIn,
  onSignOutGoogle,
  onBackHome,
  onContinueAsGuest,
  onOpenAdminHub,
  onOpenAbout,
  onOpenCardView,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const RowChevron = isRtl ? ChevronLeft : ChevronRight;

  const isAuthenticated = Boolean(isGoogleAuthenticated || otpSession);
  const [showProfileHub, setShowProfileHub] = useState<boolean>(
    isAuthenticated || initialViewMode === 'profile'
  );
  const [mode, setMode] = useState<AuthScreenMode>('signin');
  const [activeSheet, setActiveSheet] = useState<AccountSheetType>(null);
  const [avatarImgError, setAvatarImgError] = useState(false);

  useEffect(() => {
    setAvatarImgError(false);
  }, [googlePhotoUrl]);

  // Saved addresses persisted locally
  const [addresses, setAddresses] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_ADDRESSES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [newAddressInput, setNewAddressInput] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      setShowProfileHub(true);
    } else if (initialViewMode === 'profile') {
      setShowProfileHub(true);
    }
  }, [isAuthenticated, initialViewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(addresses));
    } catch {
      // ignore
    }
  }, [addresses]);

  // Sign In form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign Up form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Forgot Password form state
  const [resetEmail, setResetEmail] = useState('');

  // Activation Code form state
  const [activationCode, setActivationCode] = useState('');
  const [activationName, setActivationName] = useState('');
  const [activationPhone, setActivationPhone] = useState('');

  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<'google' | 'facebook' | 'apple' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const activeDisplayName =
    otpSession?.fullName ||
    googleDisplayName ||
    cardRecord?.holderName ||
    (isRtl ? 'عضو باسط' : 'BASIT Member');
  const activeEmail = otpSession?.email || googleEmail || '';
  const loyaltyPoints =
    (cardRecord?.status === 'active' ? 100 : 0) +
    redemptionsCount * 50 +
    rfqCount * 25 +
    rewardPoints;

  useEffect(() => {
    const pendingErr = getLastSocialAuthErrorMessage(lang);
    if (pendingErr) {
      setErrorMessage(pendingErr);
      clearLastSocialAuthError();
    }
  }, [lang]);

  const switchMode = (nextMode: AuthScreenMode) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setMode(nextMode);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const identifier = emailInput.trim();
    if (!identifier || !passwordInput) {
      setErrorMessage(
        isRtl
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter your email and password.'
      );
      return;
    }

    setBusy(true);
    try {
      if (identifier.includes('@')) {
        try {
          const user = await firebaseEmailSignIn(identifier, passwordInput);
          setPasswordInput('');
          onFirebaseAuthSuccess?.(user);
          return;
        } catch (firebaseErr) {
          const serverRes = await safeFetchJson<{
            ok?: boolean;
            user?: Record<string, unknown>;
            messageAr?: string;
          }>('/api/auth/login-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ identifier, password: passwordInput }),
          });
          if (serverRes.ok && serverRes.data?.ok && serverRes.data.user) {
            setPasswordInput('');
            onOtpVerified(buildSessionFromServerUser(serverRes.data.user, isRtl));
            return;
          }
          if (serverRes.isJson && serverRes.data?.messageAr) {
            setErrorMessage(serverRes.data.messageAr);
          } else {
            setErrorMessage(
              formatFirebaseAuthError(
                firebaseErr,
                lang,
                isRtl ? 'البريد وكلمة المرور' : 'Email / Password'
              )
            );
          }
          return;
        }
      }

      const serverRes = await safeFetchJson<{
        ok?: boolean;
        user?: Record<string, unknown>;
        messageAr?: string;
      }>('/api/auth/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password: passwordInput }),
      });

      if (serverRes.ok && serverRes.data?.ok && serverRes.data.user) {
        setPasswordInput('');
        onOtpVerified(buildSessionFromServerUser(serverRes.data.user, isRtl));
        return;
      }

      setErrorMessage(
        serverRes.data?.messageAr ||
          (isRtl
            ? 'يرجى إدخال البريد الإلكتروني أو استخدام زر تفعيل الكود.'
            : 'Please sign in with your email address or activation code.')
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!regName.trim() || !regEmail.trim() || regPassword.length < 6) {
      setErrorMessage(
        isRtl
          ? 'يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور لا تقل عن 6 أحرف.'
          : 'Please enter full name, valid email, and a 6+ character password.'
      );
      return;
    }

    setBusy(true);
    try {
      const user = await firebaseEmailSignUp(regName.trim(), regEmail.trim(), regPassword);
      setRegPassword('');
      onFirebaseAuthSuccess?.(user);
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err, lang, isRtl ? 'إنشاء الحساب' : 'Sign Up'));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetEmail.trim()) {
      setErrorMessage(
        isRtl ? 'يرجى إدخال البريد الإلكتروني.' : 'Please enter your email address.'
      );
      return;
    }

    setBusy(true);
    try {
      await firebaseSendPasswordReset(resetEmail.trim());
      setSuccessMessage(
        isRtl
          ? 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.'
          : 'Password reset link sent to your email.'
      );
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err, lang, 'Reset Password'));
    } finally {
      setBusy(false);
    }
  };

  const handleActivationCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const normalizedCode = normalizeActivationCodeId(activationCode);
    if (!normalizedCode) {
      setErrorMessage(
        isRtl ? 'يرجى إدخال رمز التفعيل الصحيح.' : 'Please enter a valid activation code.'
      );
      return;
    }

    setBusy(true);
    try {
      const res = await safeFetchJson<{
        ok?: boolean;
        user?: Record<string, unknown>;
        card?: BasetCardRecord | null;
        messageAr?: string;
      }>('/api/auth/activate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          code: normalizedCode,
          fullName: activationName.trim(),
          phone: activationPhone.trim(),
        }),
      });

      if (res.isJson) {
        if (res.ok && res.data?.ok && res.data.user) {
          if (res.data.card) {
            saveStaticBasetCard(res.data.card);
          }
          onActivationCodeRedeemed?.(res.data.card || null);
          onOtpVerified(buildSessionFromServerUser(res.data.user, isRtl));
          return;
        }
        setErrorMessage(
          res.data?.messageAr ||
            (isRtl
              ? 'تعذر التحقق من رمز التفعيل. تأكد من صحة الرمز مع إدارة المنصة.'
              : 'Invalid activation code.')
        );
        return;
      }

      const check = await verifyActivationCodeInFirestore(normalizedCode);
      if (!check.valid || !check.record) {
        setErrorMessage(
          check.reasonAr ||
            (isRtl
              ? 'رمز التفعيل غير صالح أو غير موجود. تأكد من الرمز مع المالك.'
              : 'Invalid or inactive activation code.')
        );
        return;
      }

      const effectiveName =
        activationName.trim().length >= 2 ? activationName.trim() : check.record.label;
      const nowIso = new Date().toISOString();
      const randA = String(1000 + Math.floor(Math.random() * 9000));
      const randB = String(1000 + Math.floor(Math.random() * 9000));
      const cardNumber = `BASET-FAM-${randA}-${randB}`;
      const issuedCard: BasetCardRecord | null = check.record.grantBasitCard
        ? {
            cardId: `BC-${Date.now().toString(36).toUpperCase()}`,
            subjectKey: `code:${check.record.code}`,
            cardNumber,
            holderName: effectiveName,
            phone: activationPhone.trim() || '01000000000',
            entityName: check.record.label || 'عضوية مفعلة برمز باسط',
            employeeCode: check.record.code,
            tier: 'family_benefits',
            discountPct: 10,
            status: 'active',
            qrPayload: `BASET:FAM:${cardNumber}:10PCT:VERIFIED`,
            activatedAt: nowIso,
            updatedAt: nowIso,
          }
        : null;

      if (issuedCard) {
        saveStaticBasetCard(issuedCard);
      }

      const memberSession: OtpCustomerSession = {
        email: `member_${check.record.code.toLowerCase()}@member.basit.local`,
        uid: `act_${check.record.code.toLowerCase()}`,
        employeeCode: check.record.code,
        fullName: effectiveName,
        verifiedAt: new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US'),
        role: check.record.assignedRole === 'basit_admin' ? 'basit_admin' : 'customer',
        canonicalRole: check.record.assignedRole === 'basit_admin' ? 'platform_admin' : 'customer',
        tenantName: check.record.label,
        approvalStatus: 'approved',
        authKind: 'password',
      };

      onActivationCodeRedeemed?.(issuedCard);
      onOtpVerified(memberSession);
    } finally {
      setBusy(false);
    }
  };

  const handleSocialClick = async (provider: 'google' | 'facebook' | 'apple') => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setSocialBusy(provider);
    try {
      let returnedError: string | void = undefined;
      if (provider === 'google') {
        returnedError = await onGoogleSignIn();
      } else if (provider === 'facebook') {
        returnedError = await onFacebookSignIn?.();
      } else if (provider === 'apple') {
        returnedError = await onAppleSignIn?.();
      }
      if (typeof returnedError === 'string' && returnedError.trim()) {
        setErrorMessage(returnedError);
      }
    } catch (err) {
      const label = provider === 'google' ? 'Google' : provider === 'facebook' ? 'Facebook' : 'Apple';
      setErrorMessage(formatFirebaseAuthError(err, lang, label));
    } finally {
      setSocialBusy(null);
    }
  };

  // =========================================================
  // PHONE 4 VIEW: "حسابي" (Account, Loyalty Points & 6 Interactive Rows)
  // =========================================================
  if (showProfileHub) {
    const accountMenuRows: {
      id: Exclude<AccountSheetType, null | 'settings'> | 'about';
      labelAr: string;
      labelEn: string;
      icon: React.ComponentType<{ className?: string }>;
      onClick: () => void;
    }[] = [
      {
        id: 'profile',
        labelAr: 'بياناتي الشخصية',
        labelEn: 'Personal Details',
        icon: UserRound,
        onClick: () => setActiveSheet('profile'),
      },
      {
        id: 'orders',
        labelAr: 'طلباتي السابقة',
        labelEn: 'Past Orders',
        icon: Briefcase,
        onClick: () => setActiveSheet('orders'),
      },
      {
        id: 'addresses',
        labelAr: 'عناويني',
        labelEn: 'Saved Addresses',
        icon: MapPin,
        onClick: () => setActiveSheet('addresses'),
      },
      {
        id: 'notifications',
        labelAr: 'الإشعارات',
        labelEn: 'Notifications',
        icon: Bell,
        onClick: () => setActiveSheet('notifications'),
      },
      {
        id: 'support',
        labelAr: 'الدعم والمساعدة',
        labelEn: 'Support & Help',
        icon: Headphones,
        onClick: () => setActiveSheet('support'),
      },
      {
        id: 'about',
        labelAr: 'عن باسط',
        labelEn: 'About BASIT',
        icon: Info,
        onClick: () => {
          if (onOpenAbout) {
            onOpenAbout();
          } else {
            onShowToast(isRtl ? 'باسط — الشركة الوطنية اللوجستية للإعاشة والتموين' : 'BASIT — National Logistics Catering');
          }
        },
      },
    ];

    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="min-h-dvh w-full basit-app-islamic-canvas pb-[calc(64px+24px+env(safe-area-inset-bottom,0px))]"
      >
        {/* PHONE 4 HEADER: Back + "حسابي" + Settings Gear */}
        <header
          data-no-islamic
          className="rounded-b-[28px] bg-[linear-gradient(135deg,#FF3BCF_0%,#D000A8_48%,#4A004F_100%)] border-b-2 border-[#FFD966] px-6 pt-6 pb-6 text-white shadow-[0_12px_30px_-8px_rgba(255,59,207,0.55)] flex items-center justify-between"
        >
          <button
            type="button"
            onClick={onBackHome}
            aria-label={isRtl ? 'العودة للرئيسية' : 'Back Home'}
            className="w-10 h-10 rounded-full bg-[#38003C]/50 hover:bg-[#38003C]/80 border border-[#FFD966]/60 flex items-center justify-center cursor-pointer"
          >
            <BackIcon className="w-5 h-5 text-white" />
          </button>

          <h1 className="text-lg font-black tracking-tight text-white">
            {isRtl ? 'حسابي' : 'My Account'}
          </h1>

          <button
            type="button"
            onClick={() => setActiveSheet('settings')}
            aria-label={isRtl ? 'إعدادات الحساب' : 'Account Settings'}
            className="w-10 h-10 rounded-full bg-[#38003C]/50 hover:bg-[#38003C]/80 border border-[#FFD966]/60 flex items-center justify-center cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#FFD966]" />
          </button>
        </header>

        <div className="px-6 -mt-4 space-y-4">
          {/* Avatar + Welcome Name */}
          <div className="flex flex-col items-center text-center space-y-1.5">
            <div className="w-20 h-20 rounded-full bg-[linear-gradient(145deg,#FFD966,#F5B335)] border-4 border-[#38003C] shadow-[0_12px_26px_-6px_rgba(255,59,207,0.45)] flex items-center justify-center">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[linear-gradient(145deg,#FF3BCF,#D000A8,#4A004F)] flex items-center justify-center text-white shadow-inner">
                {googlePhotoUrl && !avatarImgError ? (
                  <img
                    src={googlePhotoUrl}
                    alt={activeDisplayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserRound className="w-8 h-8 text-white" strokeWidth={2.2} />
                )}
              </div>
            </div>
            <div className="text-xs font-bold text-[#FFD966]">
              {isRtl ? 'مرحباً بك' : 'Welcome back'}
            </div>
            <div className="text-lg font-black text-white leading-tight">
              {activeDisplayName}
            </div>
            {activeEmail && (
              <div className="text-[11px] font-semibold text-[#FFD966]" dir="ltr">
                {activeEmail}
              </div>
            )}
          </div>

          {/* Dynamic Loyalty Points Banner */}
          <button
            type="button"
            onClick={() => (onOpenCardView ? onOpenCardView() : onBackHome())}
            className="w-full rounded-[22px] bg-[linear-gradient(135deg,#FF3BCF_0%,#D000A8_48%,#4A004F_100%)] border-2 border-[#FFD966] px-4 py-3 text-white shadow-[0_12px_28px_-6px_rgba(255,59,207,0.55)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="text-start space-y-1">
              <div className="text-xs font-black text-white">
                {isRtl ? 'رصيد نقاط المزايا' : 'Benefits Points Balance'}
              </div>
              <div className="inline-flex items-baseline gap-1 px-3 py-1 rounded-full bg-[#38003C]/85 border border-[#FFD966]/70">
                <span className="text-base font-black text-[#FFD966] tabular-nums">
                  {loyaltyPoints}
                </span>
                <span className="text-[11px] font-bold text-white">
                  {isRtl ? 'نقطة' : 'pts'}
                </span>
              </div>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#FFD966,#F5B335,#C88C16)] border border-white/75 flex items-center justify-center shadow-lg shrink-0">
              <Star className="w-7 h-7 text-[#4A004F] fill-[#4A004F]" />
            </div>
          </button>

          {onOpenDailyRewards && (
            <button
              type="button"
              onClick={onOpenDailyRewards}
              className="w-full rounded-[20px] bg-[#38003C] border border-[#FFD966]/70 hover:border-[#FFD966] px-4 py-2.5 text-white flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-all shadow-sm"
            >
              <div className="flex items-center gap-2.5 text-start min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] border border-[#FFD966]/70 text-[#FFD966] flex items-center justify-center shrink-0">
                  <Gift className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-[#FFD966]">
                    {isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel'}
                  </div>
                  <div className="text-[10.5px] font-bold text-white/80">
                    {rewardCashbackEgp > 0
                      ? isRtl
                        ? `كاش باك متاح: ${rewardCashbackEgp} ج.م · لف لربح المزيد`
                        : `Available Cashback: ${rewardCashbackEgp} EGP · Spin now`
                      : isRtl
                        ? 'احصل على نقاط، كاش باك، وقسائم يومية'
                        : 'Win daily points, cashback & vouchers'}
                  </div>
                </div>
              </div>
              <RowChevron className="w-4 h-4 text-[#FFD966] shrink-0" />
            </button>
          )}

          {/* PHONE 4 6 MENU LIST ROWS */}
          <section className="rounded-[24px] basit-royale-card border border-[#F5B335]/75 overflow-hidden divide-y divide-[#F5B335]/25 shadow-md">
            {accountMenuRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={row.onClick}
                  className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#750068]/50 transition-colors cursor-pointer text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#38003C] border border-[#F5B335]/55 flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5 text-[#FFD966]" />
                    </span>
                    <span className="text-sm font-black text-white leading-snug">
                      {isRtl ? row.labelAr : row.labelEn}
                    </span>
                  </div>
                  <RowChevron className="w-4.5 h-4.5 text-[#FFD966] shrink-0" />
                </button>
              );
            })}
          </section>

          {isOwnerAdmin && (
            <button
              type="button"
              onClick={onOpenAdminHub}
              className="w-full min-h-[46px] rounded-full basit-glass-btn-primary border border-[#FFD966]/70 text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isRtl ? 'الدخول إلى لوحة تحكم المالك' : 'Owner Control Portal'}</span>
            </button>
          )}

          {/* PHONE 4 BOTTOM BUTTON: "تسجيل الخروج" or Sign In */}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                onClearOtpSession();
                onSignOutGoogle();
                onShowToast(isRtl ? 'تم تسجيل الخروج بنجاح' : 'Signed out');
              }}
              className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(255,59,207,0.58)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5 text-[#FFD966]" />
              <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowProfileHub(false)}
              className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-sm font-black flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(255,59,207,0.58)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            >
              <KeyRound className="w-4.5 h-4.5 text-[#FFD966]" />
              <span>{isRtl ? 'تسجيل الدخول / تفعيل كود العضوية' : 'Sign In / Activate Code'}</span>
            </button>
          )}
        </div>

        {/* Interactive Account Drawers for the 6 Rows + Settings */}
        {activeSheet && (
          <div
            className="fixed inset-0 z-[130] bg-[#250027]/85 backdrop-blur-md flex items-center justify-center p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
            onClick={() => setActiveSheet(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] max-h-[82dvh] overflow-y-auto rounded-[26px] basit-royale-card border border-[#F5B335] p-4 space-y-3.5 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F5B335]/30">
                <h3 className="text-sm font-black text-[#FFD966]">
                  {activeSheet === 'profile' && (isRtl ? 'بياناتي الشخصية' : 'Personal Details')}
                  {activeSheet === 'orders' && (isRtl ? 'طلباتي السابقة والاستفادة' : 'Past Orders & Benefits')}
                  {activeSheet === 'addresses' && (isRtl ? 'عناويني المحفوظة' : 'Saved Addresses')}
                  {activeSheet === 'notifications' && (isRtl ? 'الإشعارات والتنبيهات' : 'Notifications')}
                  {activeSheet === 'support' && (isRtl ? 'الدعم والمساعدة' : 'Support & Help')}
                  {activeSheet === 'settings' && (isRtl ? 'إعدادات الحساب' : 'Account Settings')}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  aria-label={isRtl ? 'إغلاق' : 'Close'}
                  className="w-9 h-9 rounded-full bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeSheet === 'profile' && (
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-[#38003C] border border-[#F5B335]/45">
                    <div className="text-[10px] font-bold text-[#FFD966]">
                      {isRtl ? 'الاسم المسجل' : 'Full Name'}
                    </div>
                    <div className="font-black text-sm text-white">{activeDisplayName}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#38003C] border border-[#F5B335]/45">
                    <div className="text-[10px] font-bold text-[#FFD966]">
                      {isRtl ? 'حالة الحساب وكارت المزايا' : 'Account & Card Status'}
                    </div>
                    <div className="font-black text-white">
                      {cardRecord
                        ? `${isRtl ? 'كارت باسط مفعّل' : 'Active BASIT Card'} · ${cardRecord.cardNumber}`
                        : isAuthenticated
                          ? isRtl
                            ? 'عضو مسجل — جاهز لتفعيل الكارت'
                            : 'Signed in — ready for card activation'
                          : isRtl
                            ? 'تصفح كزائر'
                            : 'Guest Visitor'}
                    </div>
                  </div>
                  {!isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        setShowProfileHub(false);
                      }}
                      className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer"
                    >
                      {isRtl ? 'تسجيل الدخول لتحديث بياناتك' : 'Sign In to Sync Profile'}
                    </button>
                  )}
                </div>
              )}

              {activeSheet === 'orders' && (
                <div className="space-y-2 text-xs">
                  {redemptions.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#38003C] border border-[#F5B335]/45 text-center space-y-1.5">
                      <div className="font-black text-white">
                        {isRtl ? 'لا توجد حجوزات أو استخدامات مسجلة بعد' : 'No redemptions recorded yet'}
                      </div>
                      <p className="text-[11px] text-[#FFD966]">
                        {isRtl
                          ? `لديك ${rfqCount} طلبات عروض أسعار مسجلة في المنصة.`
                          : `You have ${rfqCount} RFQ submissions recorded.`}
                      </p>
                    </div>
                  ) : (
                    redemptions.slice(0, 8).map((r) => (
                      <div
                        key={r.redemptionId}
                        className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-black text-white">{r.offerTitle}</div>
                          <div className="text-[10px] text-[#FFD966]">
                            {r.partnerName} · {r.redemptionId}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white text-[10px] font-black">
                          -{r.discountAppliedPct}%
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeSheet === 'addresses' && (
                <div className="space-y-2.5 text-xs">
                  <div className="space-y-1.5">
                    {addresses.map((addr, idx) => (
                      <div
                        key={`${addr}-${idx}`}
                        className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center justify-between gap-2"
                      >
                        <span className="font-bold leading-snug text-white">{addr}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAddresses((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={isRtl ? 'حذف العنوان' : 'Remove address'}
                          className="text-rose-300 p-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newAddressInput}
                      onChange={(e) => setNewAddressInput(e.target.value)}
                      placeholder={isRtl ? 'أضف عنوان توصيل جديد...' : 'Add new delivery address...'}
                      className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-[#FFD966]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newAddressInput.trim()) return;
                        setAddresses((prev) => [newAddressInput.trim(), ...prev]);
                        setNewAddressInput('');
                        onShowToast(isRtl ? 'تم حفظ العنوان بنجاح.' : 'Address saved.');
                      }}
                      className="px-3 rounded-xl basit-glass-btn-primary text-white font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isRtl ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              )}

              {activeSheet === 'notifications' && (
                <div className="space-y-2 text-xs">
                  {rewardNotifications.slice(0, 8).map((notif) => (
                    <div
                      key={notif.notifId}
                      className={`p-3 rounded-xl border space-y-1 ${
                        notif.read
                          ? 'bg-[#38003C]/80 border-[#F5B335]/35'
                          : 'bg-[#4A004F] border-[#FFD966]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-[#FFD966]">
                          {isRtl ? notif.titleAr : notif.titleEn}
                        </span>
                        {!notif.read && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#FFD966] text-[#250027] text-[9px] font-black">
                            {isRtl ? 'جديد' : 'New'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-white/90">
                        {isRtl ? notif.bodyAr : notif.bodyEn}
                      </p>
                    </div>
                  ))}
                  <div className="p-3 rounded-xl bg-[#38003C] border border-[#F5B335]/45 space-y-1">
                    <div className="font-black text-[#FFD966]">
                      {isRtl ? 'عرض التمور والمزايا مفعل الآن' : 'Seasonal Dates & Card Perks Live'}
                    </div>
                    <p className="text-[11px] text-white/85">
                      {isRtl
                        ? 'خصم حتى 10% على ألعاب بارك إيجيبت، السيرك والسينما، ومنتجات التمور العائلية.'
                        : 'Save up to 10% across Park Egypt, Circus, Cinema, and Zadi Dates.'}
                    </p>
                  </div>
                </div>
              )}

              {activeSheet === 'support' && (
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#38003C] border border-[#F5B335]/45 space-y-1">
                    <div className="font-black text-white">
                      {isRtl ? 'مركز خدمة عملاء باسط — الشركة الوطنية اللوجستية' : 'BASIT Member Care Center'}
                    </div>
                    <p className="text-[11px] text-[#FFD966]">
                      {isRtl
                        ? 'فريق الدعم متاح يومياً لتفعيل الكروت، متابعة طلبات الإعاشة، وتنسيق الحجوزات التعاقدية.'
                        : 'Daily support for card activation, catering orders, and partner bookings.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      onShowToast(
                        isRtl
                          ? 'تم فتح تذكرة متابعة مع فريق الدعم الفني.'
                          : 'Support inquiry logged with BASIT Care.'
                      );
                    }}
                    className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer"
                  >
                    {isRtl ? 'إرسال طلب تواصل فوري' : 'Request Support Callback'}
                  </button>
                </div>
              )}

              {activeSheet === 'settings' && (
                <div className="space-y-2.5 text-xs">
                  {onToggleLang && (
                    <button
                      type="button"
                      onClick={onToggleLang}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 font-black text-white flex items-center justify-between cursor-pointer"
                    >
                      <span>{isRtl ? 'لغة التطبيق' : 'App Language'}</span>
                      <span className="text-[#FFD966]">
                        {isRtl ? 'العربية (تغيير لـ EN)' : 'English (Switch to AR)'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      setShowProfileHub(false);
                    }}
                    className="w-full min-h-[44px] px-4 rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer"
                  >
                    {isRtl ? 'إدارة الحساب / تبديل المستخدم' : 'Manage Account / Switch User'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-dvh w-full basit-app-islamic-canvas flex flex-col justify-center px-6 pt-6 pb-[calc(64px+24px+env(safe-area-inset-bottom,0px))]"
    >
      <div className="w-full max-w-[374px] mx-auto basit-royale-card basit-signature-gold-edge rounded-[26px] p-5 sm:p-6 space-y-5">
        {/* Clean Brand Logo + Welcome BASIT Header */}
        <div className="text-center space-y-3">
          <div
            data-no-islamic
            className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border-2 border-[#FFD966] shadow-[0_10px_24px_-8px_rgba(255,59,207,0.45)] bg-white"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-[24px] leading-tight font-extrabold text-white tracking-tight">
              {mode === 'signup' ? (
                isRtl ? (
                  <>
                    انضم إلى <span className="text-[#FFD966]">باسط · BASIT</span>
                  </>
                ) : (
                  <>
                    Join <span className="text-[#FFD966]">BASIT</span>
                  </>
                )
              ) : mode === 'forgot' ? (
                isRtl ? (
                  <>
                    استعادة <span className="text-[#FFD966]">كلمة المرور</span>
                  </>
                ) : (
                  <>
                    Reset <span className="text-[#FFD966]">Password</span>
                  </>
                )
              ) : mode === 'code' ? (
                isRtl ? (
                  <>
                    تفعيل <span className="text-[#FFD966]">كارت باسط</span>
                  </>
                ) : (
                  <>
                    Activate <span className="text-[#FFD966]">BASIT Card</span>
                  </>
                )
              ) : isRtl ? (
                <>
                  مرحباً في <span className="text-[#FFD966]">باسط · BASIT</span>
                </>
              ) : (
                <>
                  Welcome <span className="text-[#FFD966]">BASIT</span>
                </>
              )}
            </h1>
            <p className="text-[12px] font-medium text-[#FFD966]">
              {isRtl
                ? 'منظومة التموين المؤسسي وبرامج الغذاء والتصدير الزراعي'
                : 'Institutional Catering, Food Programs & Agricultural Export'}
            </p>
          </div>
        </div>

        {/* Inline Error / Success Feedback */}
        {errorMessage && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="px-3.5 py-2.5 rounded-xl bg-rose-950/75 border border-rose-400/60 text-rose-200 text-xs font-semibold text-center leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="px-3.5 py-2.5 rounded-xl bg-[#4A004F]/90 border border-[#FFD966]/75 text-[#FFD966] text-xs font-semibold text-center leading-relaxed"
          >
            {successMessage}
          </div>
        )}

        {/* MODE 1: SIGN IN */}
        {mode === 'signin' && (
          <div className="space-y-4">
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  dir="ltr"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={isRtl ? 'البريد الإلكتروني' : 'Email'}
                  aria-label={isRtl ? 'البريد الإلكتروني' : 'Email'}
                  className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none transition-colors"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={isRtl ? 'كلمة المرور' : 'Password'}
                  aria-label={isRtl ? 'كلمة المرور' : 'Password'}
                  className="w-full h-12 ps-4 pe-11 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? isRtl
                        ? 'إخفاء كلمة المرور'
                        : 'Hide password'
                      : isRtl
                        ? 'إظهار كلمة المرور'
                        : 'Show password'
                  }
                  className="absolute end-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#FFD966] hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-semibold text-[#FFD966] hover:text-white cursor-pointer"
                >
                  {isRtl ? 'نسيت كلمة المرور؟' : 'Forgot Your Password?'}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl basit-glass-btn-primary text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(255,59,207,0.55)] cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {busy
                  ? isRtl
                    ? 'جاري تسجيل الدخول...'
                    : 'Signing in...'
                  : isRtl
                    ? 'تسجيل الدخول'
                    : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-1">
              <div className="h-px w-full bg-[#F5B335]/35" />
              <span className="px-3 rounded-full bg-[#4A004F] text-xs font-medium text-[#FFD966] whitespace-nowrap">
                {isRtl ? 'أو سجّل الدخول عبر' : 'Or login with'}
              </span>
              <div className="h-px w-full bg-[#F5B335]/35" />
            </div>

            {/* Social Login Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('google')}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 hover:bg-[#750068] text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <GoogleIcon />
                <span>
                  {socialBusy === 'google'
                    ? isRtl
                      ? 'جاري الاتصال...'
                      : 'Connecting...'
                    : 'Google'}
                </span>
              </button>

              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('facebook')}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 hover:bg-[#750068] text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <FacebookIcon />
                <span>
                  {socialBusy === 'facebook'
                    ? isRtl
                      ? 'جاري الاتصال...'
                      : 'Connecting...'
                    : 'Facebook'}
                </span>
              </button>

              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('apple')}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 hover:bg-[#750068] text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <AppleIcon />
                <span>
                  {socialBusy === 'apple'
                    ? isRtl
                      ? 'جاري الاتصال...'
                      : 'Connecting...'
                    : 'Apple'}
                </span>
              </button>
            </div>

            {/* Bottom Sign Up Prompt */}
            <div className="pt-2 text-center text-xs font-medium text-white/80">
              {isRtl ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-bold text-[#FFD966] hover:underline cursor-pointer"
              >
                {isRtl ? 'إنشاء حساب' : 'Sign Up'}
              </button>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1 text-[11px] font-medium text-white/80">
              <button
                type="button"
                onClick={() => switchMode('code')}
                className="inline-flex items-center gap-1 hover:text-[#FFD966] cursor-pointer"
              >
                <KeyRound className="w-3 h-3 text-[#FFD966]" />
                <span>{isRtl ? 'رمز التفعيل' : 'Activation Code'}</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setShowProfileHub(true)}
                className="hover:text-[#FFD966] cursor-pointer"
              >
                {isRtl ? 'حسابي' : 'My Account'}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onContinueAsGuest || onBackHome}
                className="hover:text-[#FFD966] cursor-pointer"
              >
                {isRtl ? 'تصفح كزائر' : 'Guest'}
              </button>
            </div>
          </div>
        )}

        {/* MODE 2: SIGN UP */}
        {mode === 'signup' && (
          <div className="space-y-4">
            <form onSubmit={handleSignUpSubmit} className="space-y-3">
              <input
                type="text"
                autoComplete="name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder={isRtl ? 'الاسم الكامل' : 'Full Name'}
                aria-label={isRtl ? 'الاسم الكامل' : 'Full Name'}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
              />
              <input
                type="email"
                dir="ltr"
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder={isRtl ? 'البريد الإلكتروني' : 'Email'}
                aria-label={isRtl ? 'البريد الإلكتروني' : 'Email'}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
              />
              <div className="relative">
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder={isRtl ? 'كلمة المرور (6 أحرف فأكثر)' : 'Password (6+ characters)'}
                  aria-label={isRtl ? 'كلمة المرور' : 'Password'}
                  className="w-full h-12 ps-4 pe-11 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((prev) => !prev)}
                  aria-label={
                    showRegPassword
                      ? isRtl
                        ? 'إخفاء كلمة المرور'
                        : 'Hide password'
                      : isRtl
                        ? 'إظهار كلمة المرور'
                        : 'Show password'
                  }
                  className="absolute end-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#FFD966] hover:text-white cursor-pointer"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl basit-glass-btn-primary border border-[#FFD966]/70 hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(255,59,207,0.5)] cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {busy
                  ? isRtl
                    ? 'جاري إنشاء الحساب...'
                    : 'Creating Account...'
                  : isRtl
                    ? 'إنشاء حساب'
                    : 'Sign Up'}
              </button>
            </form>

            <div className="text-center text-xs font-medium text-white/80">
              {isRtl ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-bold text-[#FFD966] hover:underline cursor-pointer"
              >
                {isRtl ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            </div>
          </div>
        )}

        {/* MODE 3: FORGOT PASSWORD */}
        {mode === 'forgot' && (
          <div className="space-y-4">
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                dir="ltr"
                autoComplete="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder={isRtl ? 'البريد الإلكتروني المسجل' : 'Registered Email'}
                aria-label={isRtl ? 'البريد الإلكتروني المسجل' : 'Registered Email'}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl basit-glass-btn-primary text-white text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
              >
                {busy
                  ? isRtl
                    ? 'جاري الإرسال...'
                    : 'Sending...'
                  : isRtl
                    ? 'إرسال رابط الاستعادة'
                    : 'Send Reset Link'}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-xs font-bold text-[#FFD966] hover:underline cursor-pointer"
              >
                {isRtl ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}
              </button>
            </div>
          </div>
        )}

        {/* MODE 4: ACTIVATION CODE */}
        {mode === 'code' && (
          <div className="space-y-4">
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="px-3 py-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-[11.5px] font-semibold text-[#FFD966] text-center leading-relaxed"
            >
              {isRtl
                ? 'رمز التفعيل الموحد من المالك يمنحك دخولاً فورياً ويُفعّل كارت باسط (خصم 10%) تلقائياً.'
                : 'Owner-issued unified activation code signs you in and activates your BASIT Card (10% OFF).'}
            </div>
            <form onSubmit={handleActivationCodeSubmit} className="space-y-3">
              <div className="relative">
                <Ticket className="w-4 h-4 text-[#FFD966] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  dir="ltr"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                  placeholder="BST-XXXX-XXXX"
                  aria-label={isRtl ? 'رمز التفعيل' : 'Activation Code'}
                  className="w-full h-12 ps-10 pe-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-mono font-bold tracking-wider text-white placeholder:font-sans placeholder:tracking-normal placeholder:font-medium placeholder:text-white/55 focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={activationName}
                onChange={(e) => setActivationName(e.target.value)}
                placeholder={isRtl ? 'الاسم الكامل (اختياري)' : 'Full Name (optional)'}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
              />
              <input
                type="tel"
                dir="ltr"
                value={activationPhone}
                onChange={(e) => setActivationPhone(e.target.value)}
                placeholder={isRtl ? 'رقم الهاتف (اختياري)' : 'Phone Number (optional)'}
                className="w-full h-12 px-4 rounded-xl bg-[#38003C] border border-[#F5B335]/55 focus:border-[#FFD966] focus:bg-[#250027] text-sm font-medium text-white placeholder:text-white/55 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl basit-glass-btn-primary border border-[#FFD966]/70 text-white text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
              >
                {busy
                  ? isRtl
                    ? 'جاري التفعيل...'
                    : 'Activating...'
                  : isRtl
                    ? 'تفعيل الرمز'
                    : 'Activate Code'}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-xs font-bold text-[#FFD966] hover:underline cursor-pointer"
              >
                {isRtl ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
