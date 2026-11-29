import React, { useCallback, useEffect, useState } from 'react';
import {
  Landmark,
  ShieldAlert,
  Lock,
  KeyRound,
  ShieldCheck,
  FileText,
  Vault,
  Users,
  Ticket,
  Plus,
  Copy,
  Trash2,
  Power,
  Crown,
  ClipboardCheck,
  Gift,
  Bell,
} from 'lucide-react';
import ownerFinanceHeroImg from '../../assets/images/sector_owner_finance_1795835811089.jpg';
import type { LanguageCode } from '../../data/phase1Data';
import { getAccessToken } from '../../lib/firebase';
import type { Phase1RfqSubmission } from '../Phase1ServicesHub';
import type { ActiveClientOfferClaim } from '../ActiveContractedClientPortal';

export interface OwnerActivationCodeItem {
  codeId: string;
  code: string;
  label: string;
  assignedRole: 'customer' | 'basit_admin';
  grantBasitCard: boolean;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
  lastRedeemedAt?: string | null;
  redeemedByLabels: string[];
}

interface OwnerFinanceSectorGateViewProps {
  lang: LanguageCode;
  isOwnerAdmin: boolean;
  ownerEmail?: string;
  onOpenAuthGate: () => void;
  onOpenOwnerDashboard: () => void;
  onBackHome: () => void;
  onShowToast?: (msg: string) => void;
}

const PROTECTED_MODULES_SUMMARY = [
  {
    id: 'mod_ledger',
    titleAr: 'المركز المالي للمؤسسة',
    descAr: 'متابعة السيولة والتسويات المعتمدة (محجوب حتى التحقق)',
    icon: Landmark,
  },
  {
    id: 'mod_vault',
    titleAr: 'الخزينة المغلقة ونسبة 10%',
    descAr: 'حوكمة المخصصات والاحتياطيات (مقفلة بالصلاحيات)',
    icon: Vault,
  },
  {
    id: 'mod_managers',
    titleAr: 'اعتمادات المدير المالي',
    descAr: 'سجل مراجعة الصلاحيات والقيود غير القابلة للتعديل',
    icon: Users,
  },
  {
    id: 'mod_bol',
    titleAr: 'كشوف الإيرادات والمصروفات',
    descAr: 'البيانات المالية الفعلية محجوبة تماماً عن الزوار وتُعرض للمالك فقط',
    icon: FileText,
  },
];

export const OwnerFinanceSectorGateView: React.FC<
  OwnerFinanceSectorGateViewProps
> = ({
  lang,
  isOwnerAdmin,
  ownerEmail,
  onOpenAuthGate,
  onOpenOwnerDashboard,
  onBackHome,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';

  // Owner Activation Codes Manager State
  const [codes, setCodes] = useState<OwnerActivationCodeItem[]>([]);
  const [codesLoading, setCodesLoading] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newCustomCode, setNewCustomCode] = useState('');
  const [newMaxUses, setNewMaxUses] = useState<number>(1);
  const [newExpiryDays, setNewExpiryDays] = useState<number>(0);
  const [creatingCode, setCreatingCode] = useState(false);
  const [codeMessage, setCodeMessage] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Owner Direct Password Quick Setter
  const [directPw, setDirectPw] = useState('');
  const [directPwConfirm, setDirectPwConfirm] = useState('');
  const [savingDirectPw, setSavingDirectPw] = useState(false);
  const [directPwFeedback, setDirectPwFeedback] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Owner Client Requests, Offer Claims & Announcements State
  const [clientRequests, setClientRequests] = useState<Phase1RfqSubmission[]>([]);
  const [offerClaims, setOfferClaims] = useState<ActiveClientOfferClaim[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [publishingAnn, setPublishingAnn] = useState(false);

  const buildOwnerHeaders = useCallback(async () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = await getAccessToken().catch(() => null);
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  }, []);

  const loadCodes = useCallback(async () => {
    if (!isOwnerAdmin) return;
    setCodesLoading(true);
    try {
      const headers = await buildOwnerHeaders();
      const [codesRes, reqsRes] = await Promise.all([
        fetch('/api/owner/activation-codes', { headers, credentials: 'include' }),
        fetch('/api/owner/client-requests', { headers, credentials: 'include' }),
      ]);
      if (codesRes.ok) {
        const data = (await codesRes.json()) as {
          ok?: boolean;
          codes?: OwnerActivationCodeItem[];
        };
        if (data.ok && Array.isArray(data.codes)) {
          setCodes(data.codes);
        }
      }
      if (reqsRes.ok) {
        const rData = (await reqsRes.json()) as {
          ok?: boolean;
          requests?: Phase1RfqSubmission[];
          offerClaims?: ActiveClientOfferClaim[];
        };
        if (rData.ok) {
          if (Array.isArray(rData.requests)) setClientRequests(rData.requests);
          if (Array.isArray(rData.offerClaims)) setOfferClaims(rData.offerClaims);
        }
      }
    } catch {
      // ignore transient fetch errors
    } finally {
      setCodesLoading(false);
    }
  }, [buildOwnerHeaders, isOwnerAdmin]);

  useEffect(() => {
    if (isOwnerAdmin) {
      void loadCodes();
    }
  }, [isOwnerAdmin, loadCodes]);

  const handleUpdateClientRequestStatus = async (
    requestId: string,
    status: Phase1RfqSubmission['status'],
    reviewNote: string
  ) => {
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch(`/api/owner/client-requests/${requestId}/status`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ status, reviewNote }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        request?: Phase1RfqSubmission;
        messageAr?: string;
      };
      if (res.ok && data.ok && data.request) {
        setClientRequests((prev) =>
          prev.map((r) => (r.id === requestId ? data.request! : r))
        );
        onShowToast?.(data.messageAr || `تم تحديث حالة الطلب ${requestId}`);
      }
    } catch {
      onShowToast?.('تعذر تحديث حالة الطلب.');
    }
  };

  const handleDecideOfferClaim = async (
    claimId: string,
    status: 'approved' | 'rejected'
  ) => {
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch(`/api/owner/client-offer-claims/${claimId}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        claim?: ActiveClientOfferClaim;
        messageAr?: string;
      };
      if (res.ok && data.ok && data.claim) {
        setOfferClaims((prev) =>
          prev.map((c) => (c.claimId === claimId ? data.claim! : c))
        );
        onShowToast?.(data.messageAr || 'تم تحديث طلب العرض.');
      }
    } catch {
      onShowToast?.('تعذر تحديث طلب العرض.');
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 3 || annBody.trim().length < 5) return;
    setPublishingAnn(true);
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch('/api/owner/client-announcements', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          titleAr: annTitle.trim(),
          bodyAr: annBody.trim(),
          category: 'offer',
          targetTenantId: 'all',
        }),
      });
      const data = (await res.json()) as { ok?: boolean; messageAr?: string };
      if (res.ok && data.ok) {
        setAnnTitle('');
        setAnnBody('');
        onShowToast?.(data.messageAr || 'تم نشر التحديث للعملاء النشطين.');
      }
    } catch {
      onShowToast?.('تعذر نشر التحديث.');
    } finally {
      setPublishingAnn(false);
    }
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeMessage(null);
    setCreatingCode(true);
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch('/api/owner/activation-codes', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          label: newLabel.trim() || 'عضوية مفعلة من المالك',
          customCode: newCustomCode.trim() || undefined,
          maxUses: newMaxUses,
          expiresInDays: newExpiryDays > 0 ? newExpiryDays : null,
          grantBasitCard: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        codeRecord?: OwnerActivationCodeItem;
        codes?: OwnerActivationCodeItem[];
        messageAr?: string;
      };
      if (!res.ok || !data.ok) {
        setCodeMessage({
          kind: 'err',
          text:
            data.messageAr ||
            (isRtl ? 'تعذر إنشاء رمز التفعيل.' : 'Failed to create code.'),
        });
        return;
      }
      if (Array.isArray(data.codes)) {
        setCodes(data.codes);
      }
      setNewLabel('');
      setNewCustomCode('');
      setCodeMessage({
        kind: 'ok',
        text:
          data.messageAr ||
          `تم إنشاء الرمز ${data.codeRecord?.code || ''} بنجاح.`,
      });
      onShowToast?.(
        `تم إنشاء رمز التفعيل ${data.codeRecord?.code || ''}`
      );
    } catch {
      setCodeMessage({
        kind: 'err',
        text: isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.',
      });
    } finally {
      setCreatingCode(false);
    }
  };

  const handleToggleCode = async (item: OwnerActivationCodeItem) => {
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch(`/api/owner/activation-codes/${item.codeId}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ active: !item.active }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        codes?: OwnerActivationCodeItem[];
      };
      if (res.ok && data.ok && Array.isArray(data.codes)) {
        setCodes(data.codes);
        onShowToast?.(
          !item.active
            ? `تم تفعيل الرمز ${item.code}`
            : `تم إيقاف الرمز ${item.code}`
        );
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteCode = async (item: OwnerActivationCodeItem) => {
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch(`/api/owner/activation-codes/${item.codeId}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      const data = (await res.json()) as {
        ok?: boolean;
        codes?: OwnerActivationCodeItem[];
      };
      if (res.ok && data.ok && Array.isArray(data.codes)) {
        setCodes(data.codes);
        onShowToast?.(`تم حذف الرمز ${item.code}`);
      }
    } catch {
      // ignore
    }
  };

  const handleCopyCode = async (item: OwnerActivationCodeItem, withInviteMsg = false) => {
    const shareText = withInviteMsg
      ? `أهلاً بك في منصة BASIT | باسط!\nافتح التطبيق واختر "رمز التفعيل" وأدخل الرمز:\n${item.code}`
      : item.code;
    try {
      await navigator.clipboard.writeText(shareText);
      onShowToast?.(
        withInviteMsg
          ? `تم نسخ رسالة الدعوة والرمز (${item.code})`
          : `تم نسخ الرمز (${item.code})`
      );
    } catch {
      onShowToast?.(item.code);
    }
  };

  const handleSaveDirectPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setDirectPwFeedback(null);
    if (directPw !== directPwConfirm) {
      setDirectPwFeedback({
        kind: 'err',
        text: isRtl ? 'كلمة المرور وتأكيدها غير متطابقين.' : 'Passwords do not match.',
      });
      return;
    }
    setSavingDirectPw(true);
    try {
      const headers = await buildOwnerHeaders();
      const res = await fetch('/api/auth/owner-set-direct-password', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ newPassword: directPw }),
      });
      const data = (await res.json()) as { ok?: boolean; messageAr?: string; messageEn?: string };
      if (!res.ok || !data.ok) {
        setDirectPwFeedback({
          kind: 'err',
          text: (isRtl ? data.messageAr : data.messageEn) || 'تعذر الحفظ.',
        });
        return;
      }
      setDirectPw('');
      setDirectPwConfirm('');
      setDirectPwFeedback({
        kind: 'ok',
        text:
          (isRtl ? data.messageAr : data.messageEn) ||
          'تم حفظ كلمة مرور الدخول المباشر للمالك بنجاح.',
      });
      onShowToast?.('تم حفظ كلمة مرور الدخول المباشر للمالك.');
    } catch {
      setDirectPwFeedback({
        kind: 'err',
        text: isRtl ? 'تعذر الاتصال بالخادم.' : 'Network error.',
      });
    } finally {
      setSavingDirectPw(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Executive Security Header */}
      <section className="relative rounded-[24px] overflow-hidden bg-[#240046] border border-[rgba(212,175,55,0.45)] shadow-md min-h-[228px] flex flex-col justify-end">
        <img
          src={ownerFinanceHeroImg}
          alt={isRtl ? 'الإدارة المالية للمالك' : 'Owner Financial Management'}
          loading="eager"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(26,5,46,0.96),rgba(36,0,70,0.82),rgba(26,5,46,0.45))]"
        />
        <div className="relative z-10 p-4 text-[#FFFFFF] space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFE875]">
            <Lock className="w-4 h-4 text-[#FFE875] shrink-0" />
            <span className="font-latin tracking-wide">
              OWNER PORTAL & ACCESS CONTROL
            </span>
          </div>
          <h2 className="text-xl font-black leading-tight text-[#FFFFFF]">
            {isRtl
              ? 'الإدارة والتحكم للمالك — وصول مقيد بالصلاحيات'
              : 'Owner Portal & Finance — Restricted Access'}
          </h2>
          <p className="text-xs text-[#FFFDF7]/90 leading-relaxed">
            {isRtl
              ? 'مساحة حصرية لحساب المالك حمزة لإصدار رموز التفعيل للمستخدمين وإدارة الدخول المباشر، مع حماية الخزينة المالية بالتحقق الثنائي.'
              : 'Exclusive Owner RBAC control center for issuing activation codes, managing direct login credentials, and 2FA-protected finance.'}
          </p>
        </div>
      </section>

      {/* Authorization Status Box */}
      {isOwnerAdmin ? (
        <>
          <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-emerald-500/45 p-4 space-y-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-base font-black text-[#240046] dark:text-[#FFFFFF]">
                  {isRtl ? 'تم التحقق من صلاحية المالك (حمزة)' : 'Owner Authorization Verified'}
                </h3>
                <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed break-all">
                  {isRtl
                    ? `الحساب المعتمد: ${ownerEmail || 'hamzaelhelaly08@gmail.com'}. يمكنك الآن إصدار رموز التفعيل للناس أو فتح الخزينة المالية.`
                    : `Verified account: ${ownerEmail || 'hamzaelhelaly08@gmail.com'}.`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenOwnerDashboard}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] border border-[rgba(212,175,55,0.45)] text-[#FFFFFF] text-xs font-black cursor-pointer"
              >
                {isRtl ? 'فتح بوابة الإدارة المالية للمالك' : 'Open Owner Dashboard'}
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-[#FFFDF7] cursor-pointer"
              >
                {isRtl ? 'العودة للرئيسية' : 'Back Home'}
              </button>
            </div>
          </section>

          {/* 1. OWNER ACTIVATION CODES MANAGER */}
          <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/90 border border-[rgba(212,175,55,0.55)] p-4 space-y-4 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] flex items-center justify-center shrink-0 shadow-xs">
                  <Ticket className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#240046] dark:text-[#FFE875]">
                    {isRtl ? 'منشئ رموز التفعيل للعملاء' : 'Activation Codes Generator'}
                  </h3>
                  <p className="text-[11px] font-medium text-[#3B123F] dark:text-[#FFFDF7]/80">
                    {isRtl
                      ? 'أنشئ رمزاً وأرسله لمن تريد ليدخل التطبيق ويُفعّل كارت باسط فوراً'
                      : 'Generate activation codes to onboard and activate users directly'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#5A189A] text-[#FFE875] text-[10px] font-black shrink-0 tabular-nums">
                {codes.length}
              </span>
            </div>

            <form onSubmit={handleCreateCode} className="space-y-2.5">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder={
                  isRtl
                    ? 'اسم المستلم أو الجهة (مثال: أحمد علي - عميل VIP)'
                    : 'Recipient or group label'
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-white focus:outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  placeholder={isRtl ? 'رمز مخصص (أو اتركه تلقائياً)' : 'Custom code (optional)'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] font-mono text-xs font-bold text-[#240046] dark:text-white focus:outline-none"
                />
                <select
                  value={newMaxUses}
                  onChange={(e) => setNewMaxUses(Number(e.target.value))}
                  aria-label={isRtl ? 'عدد مرات الاستخدام' : 'Max uses'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-white focus:outline-none"
                >
                  <option value={1}>{isRtl ? 'استخدام واحد (شخص واحد)' : '1 use'}</option>
                  <option value={5}>{isRtl ? 'حتى 5 أشخاص' : '5 uses'}</option>
                  <option value={25}>{isRtl ? 'حتى 25 شخصاً' : '25 uses'}</option>
                  <option value={100}>{isRtl ? 'حتى 100 شخص' : '100 uses'}</option>
                </select>
                <select
                  value={newExpiryDays}
                  onChange={(e) => setNewExpiryDays(Number(e.target.value))}
                  aria-label={isRtl ? 'مدة الصلاحية' : 'Validity'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-white focus:outline-none"
                >
                  <option value={0}>{isRtl ? 'صلاحية مفتوحة' : 'No expiry'}</option>
                  <option value={7}>{isRtl ? 'صالح 7 أيام' : '7 days'}</option>
                  <option value={30}>{isRtl ? 'صالح 30 يوماً' : '30 days'}</option>
                </select>
              </div>

              {codeMessage && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-bold border ${
                    codeMessage.kind === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {codeMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={creatingCode}
                className="w-full min-h-[46px] px-4 rounded-xl bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046] text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>
                  {creatingCode
                    ? isRtl
                      ? 'جاري الإنشاء...'
                      : 'Generating...'
                    : isRtl
                      ? 'إصدار رمز تفعيل جديد الآن'
                      : 'Generate Activation Code'}
                </span>
              </button>
            </form>

            {/* Generated Codes List */}
            <div className="space-y-2.5 pt-1">
              {codesLoading ? (
                <div className="text-xs font-bold text-center py-4 text-[#5A189A] dark:text-[#FFE875]">
                  {isRtl ? 'جاري تحميل رموز التفعيل...' : 'Loading activation codes...'}
                </div>
              ) : codes.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-dashed border-[rgba(212,175,55,0.45)] text-center text-xs font-bold text-[#3B123F] dark:text-[#FFFDF7]/75">
                  {isRtl
                    ? 'لم تُصدر رموز تفعيل بعد. اضغط "إصدار رمز تفعيل جديد" أعلاه لإنشاء أول رمز.'
                    : 'No activation codes yet.'}
                </div>
              ) : (
                codes.map((item) => (
                  <div
                    key={item.codeId}
                    className={`rounded-2xl p-3.5 border space-y-2.5 ${
                      item.active
                        ? 'bg-[#FFFDF7] dark:bg-[#1A052E] border-[rgba(212,175,55,0.5)]'
                        : 'bg-slate-100/75 dark:bg-[#140724] border-slate-300/60 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-mono text-sm font-black tracking-wider text-[#5A189A] dark:text-[#FFE875]" dir="ltr">
                          {item.code}
                        </div>
                        <div className="text-xs font-bold text-[#240046] dark:text-white truncate">
                          {item.label}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                          item.active
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {item.active
                          ? isRtl
                            ? 'نشط'
                            : 'Active'
                          : isRtl
                            ? 'موقوف'
                            : 'Paused'}
                        {' · '}
                        <span className="tabular-nums">
                          {item.usedCount}/{item.maxUses}
                        </span>
                      </span>
                    </div>

                    {item.redeemedByLabels.length > 0 && (
                      <div className="text-[10.5px] font-medium text-[#3B123F] dark:text-[#FFFDF7]/75">
                        {isRtl ? 'المستفيدون: ' : 'Redeemed by: '}
                        {item.redeemedByLabels.slice(0, 3).join('، ')}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, false)}
                        className="min-h-[44px] px-3 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C)] text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#FFE875]" />
                        <span>{isRtl ? 'نسخ الرمز' : 'Copy Code'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, true)}
                        className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] text-[#240046] dark:text-[#FFE875] text-[11px] font-black cursor-pointer"
                      >
                        {isRtl ? 'نسخ رسالة الدعوة' : 'Copy Invite'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleCode(item)}
                        aria-label={item.active ? 'تعطيل الرمز' : 'تفعيل الرمز'}
                        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white dark:bg-[#240046] border border-[rgba(212,175,55,0.4)] text-[#5A189A] dark:text-[#FFE875] flex items-center justify-center cursor-pointer"
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteCode(item)}
                        aria-label="حذف الرمز"
                        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 2. OWNER DIRECT LOGIN PASSWORD SETUP */}
          <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.45)] p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.45)] flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="text-xs font-black text-[#240046] dark:text-[#FFE875]">
                  {isRtl
                    ? 'كلمة مرور الدخول المباشر للمالك (حمزة)'
                    : 'Owner Direct Login Password'}
                </h3>
                <p className="text-[11px] font-medium text-[#3B123F] dark:text-[#FFFDF7]/75" dir="ltr">
                  hamzaelhelaly08@gmail.com / hamza
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDirectPassword} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  autoComplete="new-password"
                  value={directPw}
                  onChange={(e) => setDirectPw(e.target.value)}
                  placeholder={isRtl ? 'كلمة مرور جديدة (8+ أحرف)' : 'New password (8+ chars)'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] font-mono text-xs font-bold"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  autoComplete="new-password"
                  value={directPwConfirm}
                  onChange={(e) => setDirectPwConfirm(e.target.value)}
                  placeholder={isRtl ? 'تأكيد كلمة المرور' : 'Confirm password'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] font-mono text-xs font-bold"
                />
              </div>
              {directPwFeedback && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] font-bold border ${
                    directPwFeedback.kind === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {directPwFeedback.text}
                </div>
              )}
              <button
                type="submit"
                disabled={savingDirectPw}
                className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] text-white text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {savingDirectPw
                  ? isRtl
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : isRtl
                    ? 'تحديث كلمة مرور الدخول المباشر'
                    : 'Save Direct Login Password'}
              </button>
            </form>
          </section>

          {/* 3. PENDING CLIENT REQUESTS & CONTRACTING REVIEW QUEUE */}
          <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/90 border border-[rgba(212,175,55,0.45)] p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-xs font-black text-[#240046] dark:text-[#FFE875]">
                  {isRtl
                    ? 'طلبات التعاقد والانضمام الواردة (تعاقد قيد المراجعة)'
                    : 'Incoming Client Requests & Contracting Queue'}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#5A189A] text-[#FFE875] text-[10px] font-black tabular-nums">
                {clientRequests.length}
              </span>
            </div>

            {clientRequests.length === 0 ? (
              <p className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
                {isRtl ? 'لا توجد طلبات انضمام عملاء معلّقة حالياً.' : 'No client requests yet.'}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pe-1">
                {clientRequests.map((reqItem) => (
                  <div
                    key={reqItem.id}
                    className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-black text-[#5A189A] dark:text-[#FFE875]" dir="ltr">
                          {reqItem.id}
                        </div>
                        <div className="font-black text-[#240046] dark:text-white truncate">
                          {reqItem.organizationOrKitchenName}
                        </div>
                        <div className="text-[11px] text-[#3B123F] dark:text-[#FFFDF7]/75">
                          {reqItem.contactName} · <span dir="ltr">{reqItem.dialCode} {reqItem.phone}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#5A189A]/15 text-[#5A189A] dark:text-[#FFE875] text-[10px] font-black shrink-0">
                        {reqItem.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateClientRequestStatus(
                            reqItem.id,
                            'قيد المراجعة',
                            'جارٍ مراجعة البيانات وتجهيز عرض السعر التعاقدي من الإدارة.'
                          )
                        }
                        className="min-h-[38px] px-2.5 rounded-lg bg-[#5A189A]/10 text-[#5A189A] dark:text-[#FFE875] text-[11px] font-black cursor-pointer"
                      >
                        قيد المراجعة
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateClientRequestStatus(
                            reqItem.id,
                            'بانتظار اعتماد السعر',
                            'تم إعداد التسعير وجارٍ الاعتماد النهائي للتشغيل.'
                          )
                        }
                        className="min-h-[38px] px-2.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-black cursor-pointer"
                      >
                        اعتماد السعر
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateClientRequestStatus(
                            reqItem.id,
                            'تم الاعتماد',
                            'تم اعتماد التعاقد وتفعيل المنشأة في منصة باسط.'
                          )
                        }
                        className="min-h-[38px] px-2.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black cursor-pointer"
                      >
                        اعتماد التعاقد ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. CORPORATE OFFER CLAIMS + PUBLISH NEW UPDATES TO ACTIVE CLIENTS */}
          <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/90 border border-[rgba(212,175,55,0.45)] p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-xs font-black text-[#240046] dark:text-[#FFE875]">
                  {isRtl ? 'طلبات العروض من العملاء النشطين + نشر تحديث جديد' : 'Active Client Offer Claims & Bulletins'}
                </h3>
              </div>
              <span className="text-[11px] font-black text-[#5A189A] dark:text-[#FFE875] tabular-nums">
                {offerClaims.length}
              </span>
            </div>

            {offerClaims.length > 0 && (
              <div className="space-y-2 max-h-[240px] overflow-y-auto pe-1">
                {offerClaims.map((cl) => (
                  <div
                    key={cl.claimId}
                    className="p-3 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-[#240046] dark:text-white">
                        {cl.offerTitle}
                      </span>
                      <span className="text-[10px] font-black text-[#5A189A] dark:text-[#FFE875]">
                        {cl.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#3B123F] dark:text-[#FFFDF7]/80">
                      {cl.requestedQtyOrScope}
                    </div>
                    {cl.status === 'pending_review' && (
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'approved')}
                          className="min-h-[36px] px-3 rounded-lg bg-emerald-600 text-white text-[11px] font-black cursor-pointer"
                        >
                          اعتماد العرض
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'rejected')}
                          className="min-h-[36px] px-3 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-black cursor-pointer"
                        >
                          رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handlePublishAnnouncement} className="space-y-2 pt-2 border-t border-[rgba(212,175,55,0.3)]">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#5A189A] dark:text-[#FFE875]">
                <Bell className="w-3.5 h-3.5" />
                <span>{isRtl ? 'نشر تحديث أو عرض جديد في تبويب (كل جديد) للعملاء:' : 'Publish Bulletin to Active Clients:'}</span>
              </div>
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder={isRtl ? 'عنوان العرض أو التحديث الجديد' : 'Announcement title'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-white"
              />
              <input
                type="text"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder={isRtl ? 'تفاصيل العرض أو التحديث للشركات المتعاقدة' : 'Details'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-white"
              />
              <button
                type="submit"
                disabled={publishingAnn}
                className="w-full min-h-[42px] rounded-xl bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {publishingAnn ? 'جاري النشر...' : 'نشر التحديث للعملاء النشطين'}
              </button>
            </form>
          </section>
        </>
      ) : (
        <section className="rounded-3xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] p-4 space-y-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-[#5A189A] dark:text-[#FFE875] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-[#240046] dark:text-[#FFFFFF]">
                {isRtl
                  ? 'بوابة محمية — يتطلب الدخول بصلاحية المالك'
                  : 'Protected Portal — Owner Sign-In Required'}
              </h3>
              <p className="text-xs text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed">
                {isRtl
                  ? 'حفاظاً على السرية المالية وأمان النظام، يتم الدخول بحساب المالك المعتمد (hamzaelhelaly08@gmail.com) عبر كلمة المرور أو Google.'
                  : 'All financial figures and activation controls require verified Owner authentication.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenAuthGate}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C,#240046)] border border-[rgba(212,175,55,0.45)] text-[#FFFFFF] text-xs font-black inline-flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#FFE875]" />
              <span>{isRtl ? 'التحقق الأمني وتسجيل دخول المالك' : 'Owner Sign-In Gate'}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] text-xs font-bold text-[#240046] dark:text-[#FFFDF7] cursor-pointer"
            >
              {isRtl ? 'العودة للرئيسية' : 'Back Home'}
            </button>
          </div>
        </section>
      )}

      {/* Structural Capability Cards (Zero Real Figures Exposed) */}
      <section className="space-y-3">
        <h3 className="text-sm font-black text-[#240046] dark:text-[#FFFFFF]">
          {isRtl ? 'وحدات القطاع المحمية بصلاحيات المالك' : 'Protected Sector Modules'}
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {PROTECTED_MODULES_SUMMARY.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#240046]/85 border border-[rgba(212,175,55,0.4)] p-4 flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FFFDF7] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] text-[#5A189A] dark:text-[#FFE875] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#D4AF37]" strokeWidth={1.85} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-[#240046] dark:text-[#FFFFFF]">
                    {item.titleAr}
                  </h4>
                  <p className="text-[11px] text-[#3B123F] dark:text-[#FFFDF7]/85 leading-relaxed">
                    {item.descAr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
