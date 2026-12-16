import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  browserPopupRedirectResolver,
  User,
  onAuthStateChanged,
  signOut,
  type AuthProvider,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  setLogLevel,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

setLogLevel('silent');

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Force HTTP long-polling so Cloud Run reverse proxies, iframes, and mobile LTE networks
// never fail WebChannel HTTP/2 streaming Listen RPCs.
function createResilientFirestore(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId
    );
  } catch {
    const customDbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
    return customDbId ? getFirestore(app, customDbId) : getFirestore(app);
  }
}

export const db = createResilientFirestore();
export const auth = getAuth(app);
try {
  auth.useDeviceLanguage();
} catch {
  // ignore in SSR
}

let lastSocialAuthError: string | null = null;
let lastSocialProviderLabel = 'Google';

export const redirectAuthResultPromise: Promise<User | null> =
  typeof window !== 'undefined'
    ? getRedirectResult(auth)
        .then((res) => res?.user || null)
        .catch((err) => {
          const code =
            typeof err === 'object' && err !== null && 'code' in err
              ? String((err as { code?: unknown }).code || '')
              : '';
          const providerId =
            typeof err === 'object' && err !== null && 'customData' in err
              ? String(((err as { customData?: { providerId?: string } }).customData?.providerId) || '')
              : '';
          if (providerId.includes('facebook')) lastSocialProviderLabel = 'Facebook';
          else if (providerId.includes('apple')) lastSocialProviderLabel = 'Apple';
          else lastSocialProviderLabel = 'Google';
          lastSocialAuthError = code || (err instanceof Error ? err.message : 'redirect_auth_failed');
          return null;
        })
    : Promise.resolve(null);

export const ecosystemGoogleProvider = new GoogleAuthProvider();
ecosystemGoogleProvider.addScope('email');
ecosystemGoogleProvider.addScope('profile');
ecosystemGoogleProvider.setCustomParameters({ prompt: 'select_account' });

export const ecosystemFacebookProvider = new FacebookAuthProvider();
ecosystemFacebookProvider.addScope('email');
ecosystemFacebookProvider.addScope('public_profile');
ecosystemFacebookProvider.setCustomParameters({ display: 'popup' });

export const ecosystemAppleProvider = new OAuthProvider('apple.com');
ecosystemAppleProvider.addScope('email');
ecosystemAppleProvider.addScope('name');

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function isTransientFirestoreOrNetworkError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();

  if (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    code === 'auth/network-request-failed' ||
    code === 'cancelled'
  ) {
    return true;
  }

  return (
    msg.includes('client is offline') ||
    msg.includes('failed to get document') ||
    msg.includes('network-request-failed') ||
    msg.includes('fetching auth token failed') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('transport errored')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  if (isTransientFirestoreOrNetworkError(error)) {
    console.warn(`Firestore offline (${operationType} ${path || ''}): continuing in resilient local mode.`);
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const probe = async (): Promise<boolean> => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      setLogLevel('error');
      return true;
    } catch (error) {
      if (isTransientFirestoreOrNetworkError(error)) {
        return false;
      }
      setLogLevel('error');
      return true;
    }
  };
  const timeout = new Promise<boolean>((resolve) => {
    setTimeout(() => resolve(false), 3000);
  });
  return Promise.race([probe(), timeout]);
}

let cachedAccessToken: string | null = null;
let isSigningIn = false;
let activeEcosystemSignInPromise: Promise<User | null> | null = null;

function isPopupCancellationError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: string }).code || '';
  return (
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/popup-closed-by-user'
  );
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        try {
          const token = await user.getIdToken();
          cachedAccessToken = token;
          if (onAuthSuccess) onAuthSuccess(user, token);
        } catch {
          cachedAccessToken = null;
          if (onAuthFailure) onAuthFailure();
        }
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export function formatFirebaseAuthError(error: unknown, lang: 'ar' | 'en' = 'ar', providerName = 'BASIT'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : typeof error === 'string'
        ? error
        : '';

  if (code === 'POPUP_BLOCKED_IFRAME' || code === 'auth/popup-blocked') {
    return lang === 'ar'
      ? `تم حظر نافذة تسجيل الدخول عبر ${providerName}. يرجى السماح بالنوافذ المنبثقة (Pop-ups) لهذا الموقع وإعادة المحاولة.`
      : `${providerName} sign-in popup was blocked. Please allow popups for this site and try again.`;
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return lang === 'ar'
      ? `نطاق الموقع (${host}) غير مضاف بعد في قائمة النطاقات المعتمدة (Authorized domains) داخل Firebase Authentication. أضف "${host}" في إعدادات Firebase ثم أعد المحاولة.`
      : `Domain (${host}) is not listed under Authorized domains in Firebase Authentication settings. Add "${host}" in Firebase Console and retry.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return lang === 'ar'
      ? `طريقة الدخول عبر ${providerName} غير مفعّلة بعد في لوحة تحكم Firebase (Authentication → Sign-in method).`
      : `${providerName} sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method).`;
  }
  if (
    code === 'auth/invalid-oauth-client-id' ||
    code === 'auth/invalid-oauth-provider-id' ||
    code === 'auth/rejected-credential' ||
    code === 'auth/internal-error'
  ) {
    return lang === 'ar'
      ? `إعدادات الربط الخارجي لمزود ${providerName} (App ID / Secret أو Redirect URI) غير مكتملة في لوحة تحكم Firebase.`
      : `${providerName} OAuth client configuration (App ID/Secret or Redirect URI) is incomplete in Firebase Console.`;
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return lang === 'ar'
      ? 'هذا البريد مسجل بالفعل بطريقة دخول أخرى (مثل Google أو كلمة مرور). سجّل الدخول بالطريقة الأصلية أولاً.'
      : 'An account already exists with this email using another sign-in method.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return lang === 'ar'
      ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
      : 'Invalid email or password.';
  }
  if (code === 'auth/invalid-email') {
    return lang === 'ar'
      ? 'صيغة البريد الإلكتروني غير صحيحة.'
      : 'Please enter a valid email address.';
  }
  if (code === 'auth/email-already-in-use') {
    return lang === 'ar'
      ? 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول أو استعادة كلمة المرور.'
      : 'This email is already registered. Please sign in or reset your password.';
  }
  if (code === 'auth/weak-password') {
    return lang === 'ar'
      ? 'كلمة المرور ضعيفة — يرجى استخدام 6 أحرف أو أرقام على الأقل.'
      : 'Password should be at least 6 characters.';
  }
  if (code === 'auth/user-disabled') {
    return lang === 'ar'
      ? 'تم تعطيل هذا الحساب من قبل الإدارة.'
      : 'This user account has been disabled.';
  }
  if (code === 'auth/too-many-requests') {
    return lang === 'ar'
      ? 'تم تنفيذ محاولات كثيرة مؤخراً. يرجى الانتظار دقيقة ثم إعادة المحاولة.'
      : 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return lang === 'ar'
      ? 'تعذر الاتصال بخوادم المصادقة. تحقق من اتصال الإنترنت وأعد المحاولة.'
      : 'Network error reaching Authentication servers. Check your connection and retry.';
  }
  const rawMessage = error instanceof Error ? error.message : String(error || '');
  return lang === 'ar'
    ? `تعذر إتمام تسجيل الدخول عبر ${providerName}${code ? ` (${code})` : rawMessage ? `: ${rawMessage}` : ''}.`
    : `Authentication failed via ${providerName}${code ? ` (${code})` : rawMessage ? `: ${rawMessage}` : ''}.`;
}

export function getLastGoogleAuthErrorMessage(lang: 'ar' | 'en' = 'ar'): string | null {
  if (!lastSocialAuthError) return null;
  return formatFirebaseAuthError(lastSocialAuthError, lang, lastSocialProviderLabel);
}

export function getLastSocialAuthErrorMessage(lang: 'ar' | 'en' = 'ar'): string | null {
  return getLastGoogleAuthErrorMessage(lang);
}

export function clearLastSocialAuthError(): void {
  lastSocialAuthError = null;
}

async function signInWithOAuthProvider(provider: AuthProvider, providerLabel: string): Promise<User | null> {
  if (activeEcosystemSignInPromise) {
    return activeEcosystemSignInPromise;
  }

  activeEcosystemSignInPromise = (async () => {
    lastSocialAuthError = null;
    lastSocialProviderLabel = providerLabel;
    try {
      isSigningIn = true;
      const result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      cachedAccessToken = await result.user.getIdToken();
      return result.user;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      const msg = error instanceof Error ? error.message : String(error || '');
      const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

      if (isPopupCancellationError(error)) {
        return null;
      }

      if (code === 'auth/popup-blocked' && !isInIframe) {
        try {
          await signInWithRedirect(auth, provider, browserPopupRedirectResolver);
          return null;
        } catch (redirectErr) {
          const redirectCode =
            typeof redirectErr === 'object' && redirectErr !== null && 'code' in redirectErr
              ? String((redirectErr as { code?: unknown }).code || '')
              : '';
          lastSocialAuthError = redirectCode || 'auth/popup-blocked';
          return null;
        }
      }

      if (msg.includes('Pending promise') || code === 'auth/network-request-failed') {
        try {
          const retryResult = await signInWithPopup(auth, provider);
          cachedAccessToken = await retryResult.user.getIdToken();
          return retryResult.user;
        } catch (retryErr) {
          const retryCode =
            typeof retryErr === 'object' && retryErr !== null && 'code' in retryErr
              ? String((retryErr as { code?: unknown }).code || '')
              : '';
          lastSocialAuthError = retryCode || code || 'auth/network-request-failed';
        }
      } else {
        lastSocialAuthError =
          code || (isInIframe ? 'POPUP_BLOCKED_IFRAME' : msg || `${providerLabel.toLowerCase()}_signin_failed`);
      }

      console.warn(`BASIT ${providerLabel} Sign-in network/popup error handled gracefully:`, error);
      if (auth.currentUser) return auth.currentUser;
      return null;
    } finally {
      isSigningIn = false;
      activeEcosystemSignInPromise = null;
    }
  })();

  return activeEcosystemSignInPromise;
}

export const ecosystemGoogleSignIn = async (): Promise<User | null> =>
  signInWithOAuthProvider(ecosystemGoogleProvider, 'Google');

export const ecosystemFacebookSignIn = async (): Promise<User | null> =>
  signInWithOAuthProvider(ecosystemFacebookProvider, 'Facebook');

export const ecosystemAppleSignIn = async (): Promise<User | null> =>
  signInWithOAuthProvider(ecosystemAppleProvider, 'Apple');

export async function firebaseEmailSignIn(email: string, password: string): Promise<User> {
  isSigningIn = true;
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    cachedAccessToken = await cred.user.getIdToken();
    return cred.user;
  } finally {
    isSigningIn = false;
  }
}

export async function firebaseEmailSignUp(
  email: string,
  password: string,
  fullName?: string
): Promise<User> {
  isSigningIn = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (fullName?.trim()) {
      await updateProfile(cred.user, { displayName: fullName.trim() }).catch(() => {});
    }
    void sendEmailVerification(cred.user).catch(() => {});
    cachedAccessToken = await cred.user.getIdToken();
    return cred.user;
  } finally {
    isSigningIn = false;
  }
}

export async function firebaseSendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  if (auth.currentUser) {
    cachedAccessToken = await auth.currentUser.getIdToken();
    return cachedAccessToken;
  }
  return null;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};
