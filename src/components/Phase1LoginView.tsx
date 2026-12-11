import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Eye, EyeOff, KeyRound, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import type { CanonicalRole } from '../types/rbac';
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
import { saveStaticBasetCard, type BasetCardRecord } from '../services/basetBenefitsService';

export interface OtpCustomerSession {
  email: string;
  uid?: string;
  username?: string;
  employeeCode?: string;
  canApproveHabe?: boolean;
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
  isOwnerAdmin?: boolean;
  canManageBasitOps?: boolean;
  canApproveHabePurchases?: boolean;
  otpSession: OtpCustomerSession | null;
  isAuthGateMode?: boolean;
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
  onOpenTenantWorkspace?: () => void;
  onShowToast: (msg: string) => void;
}

type AuthScreenMode = 'signin' | 'signup' | 'forgot' | 'code';

function buildSessionFromServerUser(
  user: Record<string, unknown>,
  isRtl: boolean
): OtpCustomerSession {
  return {
    email: String(user.email || ''),
    uid: user.uid ? String(user.uid) : undefined,
    username: user.username ? String(user.username) : undefined,
    employeeCode: user.employeeCode ? String(user.employeeCode) : undefined,
    canApproveHabe: Boolean(user.canApproveHabe),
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

export const Phase1LoginView: React.FC<Phase1LoginViewProps> = ({
  lang,
  isGoogleAuthenticated,
  googleDisplayName,
  googleEmail,
  isOwnerAdmin = false,
  otpSession,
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
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const [mode, setMode] = useState<AuthScreenMode>('signin');

  // Sign In form state (zero pre-filled owner emails or leaked hints)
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

  const isAuthenticated = Boolean(isGoogleAuthenticated || otpSession);
  const activeDisplayName =
    otpSession?.fullName || googleDisplayName || (isRtl ? 'عضو باسط' : 'BASIT Member');
  const activeEmail = otpSession?.email || googleEmail || '';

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
      // 1) Standard email login via Firebase Auth directly (works on both Vercel & Express)
      if (identifier.includes('@')) {
        try {
          const user = await firebaseEmailSignIn(identifier, passwordInput);
          setPasswordInput('');
          onFirebaseAuthSuccess?.(user);
          return;
        } catch (firebaseErr) {
          // Optional server fallback only if Node API exists and returns JSON (e.g., server-only accounts)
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

      // 2) Username/phone fallback if running with Express backend
      const res = await safeFetchJson<{
        ok?: boolean;
        user?: Record<string, unknown>;
        messageAr?: string;
      }>('/api/auth/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password: passwordInput }),
      });

      if (res.ok && res.data?.ok && res.data.user) {
        setPasswordInput('');
        onOtpVerified(buildSessionFromServerUser(res.data.user, isRtl));
        return;
      }

      if (res.isJson && res.data?.messageAr) {
        setErrorMessage(res.data.messageAr);
      } else {
        setErrorMessage(
          isRtl
            ? 'يرجى إدخال البريد الإلكتروني الصحيح للدخول.'
            : 'Please enter a valid email address to sign in.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!regName.trim() || !regEmail.trim().includes('@') || regPassword.length < 6) {
      setErrorMessage(
        isRtl
          ? 'يرجى إدخال الاسم، بريد إلكتروني صحيح، وكلمة مرور من 6 أحرف على الأقل.'
          : 'Please enter your name, a valid email, and a password of at least 6 characters.'
      );
      return;
    }

    setBusy(true);
    try {
      const user = await firebaseEmailSignUp(regEmail.trim(), regPassword, regName.trim());

      // Silent optional sync with Express backend when running in full-stack mode
      void safeFetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          accountKind: 'customer',
        }),
      });

      setRegPassword('');
      onFirebaseAuthSuccess?.(user);
    } catch (err) {
      setErrorMessage(
        formatFirebaseAuthError(
          err,
          lang,
          isRtl ? 'البريد وكلمة المرور' : 'Email / Password'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetEmail.trim().includes('@')) {
      setErrorMessage(
        isRtl ? 'يرجى إدخال البريد الإلكتروني المسجل.' : 'Please enter your registered email.'
      );
      return;
    }

    setBusy(true);
    try {
      await firebaseSendPasswordReset(resetEmail.trim());
      setSuccessMessage(
        isRtl
          ? 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني بنجاح.'
          : 'Password reset link sent to your email.'
      );
    } catch (err) {
      setErrorMessage(
        formatFirebaseAuthError(
          err,
          lang,
          isRtl ? 'البريد وكلمة المرور' : 'Email / Password'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleActivationCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const normalizedCode = normalizeActivationCodeId(activationCode);
    if (normalizedCode.length < 4) {
      setErrorMessage(isRtl ? 'يرجى إدخال رمز تفعيل صحيح.' : 'Please enter your activation code.');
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

      // Static hosting fallback (e.g. Vercel without Express `/api/*`): verify code directly via Firestore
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

  // Signed-in status screen (only seen if an authenticated user visits auth_gate manually)
  if (isAuthenticated) {
    return (
      <div
        dir="ltr"
        className="min-h-dvh w-full basit-app-islamic-canvas flex flex-col justify-center px-5 py-10"
      >
        <div className="w-full max-w-[368px] mx-auto basit-royale-card basit-signature-gold-edge rounded-[26px] p-6 space-y-6 text-center">
          <div
            data-no-islamic
            className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border-2 border-[#D9A62E]/70 shadow-md bg-white"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[#1F1F24] dark:text-white tracking-tight">
              Welcome <span className="text-[#E91E79]">BASIT</span>
            </h1>
            <p className="text-xs font-medium text-[#5C5C66] dark:text-[#C5B8D9]">
              National Logistics for Agricultural Crops Export
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F9F9FB] dark:bg-[#261D30] border border-[#ECECF2] dark:border-[#3D2E4F] space-y-1">
            <div className="text-sm font-bold text-[#1F1F24] dark:text-white truncate">
              {activeDisplayName}
            </div>
            {activeEmail && (
              <div className="text-xs font-medium text-[#5C5C66] dark:text-[#C5B8D9] truncate">
                {activeEmail}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="w-full h-12 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(233,30,121,0.5)] cursor-pointer active:scale-[0.99] transition-transform"
            >
              {isRtl ? 'الدخول إلى المنصة' : 'Continue to BASIT'}
            </button>

            {isOwnerAdmin && (
              <button
                type="button"
                onClick={onOpenAdminHub}
                className="w-full h-12 rounded-xl bg-[#52B714] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.99] transition-transform"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isRtl ? 'لوحة تحكم المالك' : 'Owner Control Portal'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClearOtpSession();
                onSignOutGoogle();
                onShowToast(isRtl ? 'تم تسجيل الخروج بنجاح' : 'Signed out');
              }}
              className="w-full h-11 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] text-[#5C5C66] dark:text-[#E2D9F3] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#ECECF2]"
            >
              <LogOut className="w-4 h-4" />
              <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      className="min-h-dvh w-full basit-app-islamic-canvas flex flex-col justify-center px-4 py-8"
    >
      <div className="w-full max-w-[374px] mx-auto basit-royale-card basit-signature-gold-edge rounded-[26px] p-5 sm:p-6 space-y-5">
        {/* Clean Brand Logo + Welcome BASIT Header */}
        <div className="text-center space-y-3">
          <div
            data-no-islamic
            className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border-2 border-[#D9A62E]/75 shadow-[0_10px_24px_-8px_rgba(233,30,121,0.35)] bg-white"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-[26px] leading-tight font-extrabold text-[#1F1F24] dark:text-white tracking-tight">
              {mode === 'signup' ? (
                <>
                  Join <span className="text-[#E91E79]">BASIT</span>
                </>
              ) : mode === 'forgot' ? (
                <>
                  Reset <span className="text-[#E91E79]">Password</span>
                </>
              ) : (
                <>
                  Welcome <span className="text-[#E91E79]">BASIT</span>
                </>
              )}
            </h1>
            <p className="text-[12.5px] font-medium text-[#5C5C66] dark:text-[#C5B8D9]">
              National Logistics for Agricultural Crops Export
            </p>
          </div>
        </div>

        {/* Inline Error / Success Feedback */}
        {errorMessage && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="px-3.5 py-2.5 rounded-xl bg-[#FFF1F5] border border-[#FECDD3] text-[#BE123C] text-xs font-semibold text-center leading-relaxed"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold text-center leading-relaxed"
          >
            {successMessage}
          </div>
        )}

        {/* MODE 1: SIGN IN (Matches clean Layout B reference) */}
        {mode === 'signin' && (
          <div className="space-y-4">
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Email"
                  aria-label="Email"
                  className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none transition-colors"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="w-full h-12 pl-4 pr-11 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#8E8E98] hover:text-[#1F1F24] dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-semibold text-[#5C5C66] dark:text-[#C5B8D9] hover:text-[#E91E79] cursor-pointer"
                >
                  Forgot Your Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(233,30,121,0.5)] cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {busy ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-1">
              <div className="h-px w-full bg-[#ECECF2] dark:bg-[#342845]" />
              <span className="px-3 rounded-full bg-white/85 dark:bg-[#1A0F24]/90 text-xs font-medium text-[#6E6E77] dark:text-[#A89BBF] whitespace-nowrap">
                Or login with
              </span>
              <div className="h-px w-full bg-[#ECECF2] dark:bg-[#342845]" />
            </div>

            {/* Stacked Social Login Buttons matching Reference B */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('google')}
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] hover:bg-[#ECECF2] dark:hover:bg-[#31253E] text-[#1F1F24] dark:text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <GoogleIcon />
                <span>{socialBusy === 'google' ? 'Connecting...' : 'Google'}</span>
              </button>

              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('facebook')}
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] hover:bg-[#ECECF2] dark:hover:bg-[#31253E] text-[#1F1F24] dark:text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <FacebookIcon />
                <span>{socialBusy === 'facebook' ? 'Connecting...' : 'Facebook'}</span>
              </button>

              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => void handleSocialClick('apple')}
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] hover:bg-[#ECECF2] dark:hover:bg-[#31253E] text-[#1F1F24] dark:text-white text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                <AppleIcon />
                <span>{socialBusy === 'apple' ? 'Connecting...' : 'Apple'}</span>
              </button>
            </div>

            {/* Bottom Sign Up Prompt */}
            <div className="pt-2 text-center text-xs font-medium text-[#5C5C66] dark:text-[#C5B8D9]">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-bold text-[#E91E79] hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </div>

            {/* Quiet unobtrusive utility text links */}
            <div className="flex items-center justify-center gap-3 pt-1 text-[11px] font-medium text-[#8E8E98]">
              <button
                type="button"
                onClick={() => switchMode('code')}
                className="inline-flex items-center gap-1 hover:text-[#52B714] cursor-pointer"
              >
                <KeyRound className="w-3 h-3" />
                <span>{isRtl ? 'رمز التفعيل' : 'Activation Code'}</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onContinueAsGuest || onBackHome}
                className="hover:text-[#1F1F24] dark:hover:text-white cursor-pointer"
              >
                {isRtl ? 'تصفح كزائر' : 'Continue as Guest'}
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
                placeholder="Full Name"
                aria-label="Full Name"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
              />
              <input
                type="email"
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
              />
              <div className="relative">
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Password (6+ characters)"
                  aria-label="Password"
                  className="w-full h-12 pl-4 pr-11 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((prev) => !prev)}
                  aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#8E8E98] hover:text-[#1F1F24] cursor-pointer"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-[linear-gradient(135deg,#65C41C,#52B714)] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(82,183,20,0.45)] cursor-pointer active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {busy ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            <div className="text-center text-xs font-medium text-[#5C5C66] dark:text-[#C5B8D9]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-bold text-[#E91E79] hover:underline cursor-pointer"
              >
                Sign In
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
                autoComplete="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Registered Email"
                aria-label="Registered Email"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white dark:focus:bg-[#1F1F24] text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-xs font-bold text-[#E91E79] hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        )}

        {/* MODE 4: ACTIVATION CODE */}
        {mode === 'code' && (
          <div className="space-y-4">
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className="px-3 py-2 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] text-[11.5px] font-semibold text-[#5C5C66] dark:text-[#C5B8D9] text-center leading-relaxed"
            >
              {isRtl
                ? 'رمز التفعيل الموحد من المالك يمنحك دخولاً فورياً ويُفعّل كارت باسط (خصم 10%) تلقائياً.'
                : 'Owner-issued unified activation code signs you in and activates your BASIT Card (10% OFF).'}
            </div>
            <form onSubmit={handleActivationCodeSubmit} className="space-y-3">
              <div className="relative">
                <Ticket className="w-4 h-4 text-[#8E8E98] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                  placeholder="BST-XXXX-XXXX"
                  aria-label="Activation Code"
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white text-sm font-mono font-bold tracking-wider text-[#1F1F24] dark:text-white placeholder:font-sans placeholder:tracking-normal placeholder:font-medium placeholder:text-[#8E8E98] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={activationName}
                onChange={(e) => setActivationName(e.target.value)}
                placeholder="Full Name (optional)"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
              />
              <input
                type="tel"
                value={activationPhone}
                onChange={(e) => setActivationPhone(e.target.value)}
                placeholder="Phone Number (optional)"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F4F6] dark:bg-[#261D30] border border-transparent focus:border-[#E91E79] focus:bg-white text-sm font-medium text-[#1F1F24] dark:text-white placeholder:text-[#8E8E98] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-xl bg-[linear-gradient(135deg,#65C41C,#52B714)] text-white text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Activating...' : 'Activate Code'}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="text-xs font-bold text-[#E91E79] hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
