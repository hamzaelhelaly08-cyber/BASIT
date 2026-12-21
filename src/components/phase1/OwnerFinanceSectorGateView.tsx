import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldAlert,
  Lock,
  KeyRound,
  ShieldCheck,
  Ticket,
  Plus,
  Copy,
  Trash2,
  Power,
  Crown,
  ClipboardCheck,
  Gift,
  Bell,
  FileSpreadsheet,
  FileText,
  Download,
  RefreshCw,
  Sparkles,
  Receipt,
  Home,
  Share2,
  Check,
  Clock,
  BadgeDollarSign,
  X,
} from 'lucide-react';
import ownerFinanceHeroImg from '../../assets/images/sector_owner_finance_1795835811089.jpg';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';
import type { LanguageCode } from '../../data/phase1Data';
import { getAccessToken } from '../../lib/firebase';
import { SmartVoiceMicButton } from '../SmartVoiceMicButton';
import type { GeminiAssistantResponse } from '../../services/aiAssistantService';
import { safeFetchJson } from '../../lib/safeFetch';
import { PasswordInputWithEyelash } from '../PasswordInputWithEyelash';
import {
  deleteActivationCodeInFirestore,
  generateClientActivationCode,
  listOwnerActivationCodesFromFirestore,
  normalizeActivationCodeId,
  toggleActivationCodeInFirestore,
  upsertActivationCodeToFirestore,
} from '../../services/activationCodeFirestoreService';
import {
  listOwnerClientRequestsFromFirestore,
  updateClientRequestStatusInFirestore,
} from '../../services/clientRequestFirestoreService';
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
  onBackHome: () => void;
  onShowToast?: (msg: string) => void;
  onOpenPrintableReport?: () => void;
  onOpenDocBuilder?: () => void;
  onOpenGeminiAssistant?: () => void;
  onOpenAiStudio?: () => void;
  onOpenRewardsAdmin?: () => void;
  onGeminiAction?: (res: GeminiAssistantResponse) => void;
}

export const OwnerFinanceSectorGateView: React.FC<
  OwnerFinanceSectorGateViewProps
> = ({
  lang,
  isOwnerAdmin,
  ownerEmail,
  onOpenAuthGate,
  onBackHome,
  onShowToast,
  onOpenPrintableReport,
  onOpenDocBuilder,
  onOpenGeminiAssistant,
  onOpenAiStudio,
  onOpenRewardsAdmin,
  onGeminiAction,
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

  const handleExportExcel = () => {
    const csvRows = [
      ['BASIT Financial & Operational Executive Report'],
      ['Generated Date', new Date().toISOString().slice(0, 19)],
      ['Owner Account', ownerEmail || 'Hamza El-Helaly'],
      [],
      ['Metric', 'Value'],
      ['Total Activation Codes', codes.length],
      ['Active Activation Codes', codes.filter((c) => c.active).length],
      ['Total Client Contract Requests', clientRequests.length],
      ['Active Offer Claims', offerClaims.length],
      [],
      ['Code ID', 'Code String', 'Label', 'Usage Status', 'Active State', 'Created At'],
      ...codes.map((c) => [
        c.codeId,
        c.code,
        `"${c.label.replace(/"/g, '""')}"`,
        `${c.usedCount}/${c.maxUses}`,
        c.active ? 'Active' : 'Paused',
        c.createdAt,
      ]),
    ];
    const csvContent = csvRows.map((e) => e.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BASIT_Owner_Financial_Operational_Report_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast?.(isRtl ? 'تم تصدير التقارير المالية والتشغيلية بصيغة Excel بنجاح.' : 'Financial & Operational Excel report exported.');
  };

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
      const [codesRes, reqsRes, fsCodes, fsRequests] = await Promise.all([
        safeFetchJson<{
          ok?: boolean;
          codes?: OwnerActivationCodeItem[];
        }>('/api/owner/activation-codes', { headers, credentials: 'include' }),
        safeFetchJson<{
          ok?: boolean;
          requests?: Phase1RfqSubmission[];
          offerClaims?: ActiveClientOfferClaim[];
        }>('/api/owner/client-requests', { headers, credentials: 'include' }),
        listOwnerActivationCodesFromFirestore(),
        listOwnerClientRequestsFromFirestore(),
      ]);

      const mergedByCode = new Map<string, OwnerActivationCodeItem>();
      for (const fc of fsCodes) {
        mergedByCode.set(fc.code, {
          codeId: fc.codeId,
          code: fc.code,
          label: fc.label,
          assignedRole: fc.assignedRole,
          grantBasitCard: fc.grantBasitCard,
          maxUses: fc.maxUses,
          usedCount: fc.usedCount,
          active: fc.active,
          expiresAt: fc.expiresAt || null,
          createdAt: fc.createdAt,
          lastRedeemedAt: null,
          redeemedByLabels: [],
        });
      }

      if (codesRes.ok && codesRes.data?.ok && Array.isArray(codesRes.data.codes)) {
        for (const sc of codesRes.data.codes) {
          const existing = mergedByCode.get(sc.code);
          if (!existing) {
            mergedByCode.set(sc.code, sc);
            void upsertActivationCodeToFirestore({
              code: sc.code,
              label: sc.label,
              assignedRole: sc.assignedRole,
              grantBasitCard: sc.grantBasitCard,
              maxUses: sc.maxUses,
              expiresAt: sc.expiresAt,
            });
          } else {
            mergedByCode.set(sc.code, {
              ...sc,
              usedCount: Math.max(sc.usedCount, existing.usedCount),
            });
          }
        }
      }

      const combined = Array.from(mergedByCode.values()).sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );
      setCodes(combined);

      const mergedRequestsMap = new Map<string, Phase1RfqSubmission>();
      for (const fr of fsRequests) {
        mergedRequestsMap.set(fr.id, fr);
      }
      if (reqsRes.ok && reqsRes.data?.ok) {
        if (Array.isArray(reqsRes.data.requests)) {
          for (const sr of reqsRes.data.requests) {
            const existingReq = mergedRequestsMap.get(sr.id);
            if (!existingReq) {
              mergedRequestsMap.set(sr.id, sr);
            } else {
              const srvTs = Date.parse(sr.updatedAt || sr.createdAt || '') || 0;
              const fsTs = Date.parse(existingReq.updatedAt || existingReq.createdAt || '') || 0;
              if (srvTs >= fsTs) {
                mergedRequestsMap.set(sr.id, sr);
              }
            }
          }
        }
        if (Array.isArray(reqsRes.data.offerClaims)) {
          setOfferClaims(reqsRes.data.offerClaims);
        }
      }

      const combinedRequests = Array.from(mergedRequestsMap.values()).sort((a, b) => {
        const ta = Date.parse(a.updatedAt || a.createdAt || '') || 0;
        const tb = Date.parse(b.updatedAt || b.createdAt || '') || 0;
        return tb - ta;
      });
      setClientRequests(combinedRequests);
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
      const [srvRes, fsUpdated] = await Promise.all([
        safeFetchJson<{
          ok?: boolean;
          request?: Phase1RfqSubmission;
          messageAr?: string;
        }>(`/api/owner/client-requests/${requestId}/status`, {
          method: 'PATCH',
          headers,
          credentials: 'include',
          body: JSON.stringify({ status, reviewNote }),
        }),
        updateClientRequestStatusInFirestore(requestId, status, reviewNote),
      ]);

      if ((srvRes.ok && srvRes.data?.ok && srvRes.data.request) || fsUpdated) {
        setClientRequests((prev) =>
          prev.map((r) =>
            r.id === requestId
              ? {
                  ...(srvRes.data?.request || r),
                  status,
                  reviewNote,
                  updatedAt: new Date().toISOString(),
                }
              : r
          )
        );
        onShowToast?.(srvRes.data?.messageAr || `تم تحديث حالة الطلب ${requestId} إلى (${status})`);
      } else {
        onShowToast?.(srvRes.data?.messageAr || 'تعذر تحديث حالة الطلب.');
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
      const res = await safeFetchJson<{
        ok?: boolean;
        claim?: ActiveClientOfferClaim;
        messageAr?: string;
      }>(`/api/owner/client-offer-claims/${claimId}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (res.ok && res.data?.ok && res.data.claim) {
        setOfferClaims((prev) =>
          prev.map((c) => (c.claimId === claimId ? res.data!.claim! : c))
        );
        onShowToast?.(res.data.messageAr || 'تم تحديث طلب العرض.');
      } else {
        onShowToast?.(res.data?.messageAr || 'تعذر تحديث طلب العرض.');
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
      const res = await safeFetchJson<{ ok?: boolean; messageAr?: string }>(
        '/api/owner/client-announcements',
        {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            titleAr: annTitle.trim(),
            bodyAr: annBody.trim(),
            category: 'offer',
            targetTenantId: 'all',
          }),
        }
      );
      if (res.ok && res.data?.ok) {
        setAnnTitle('');
        setAnnBody('');
        onShowToast?.(res.data.messageAr || 'تم نشر التحديث للعملاء النشطين.');
      } else {
        onShowToast?.(res.data?.messageAr || 'تعذر نشر التحديث.');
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
      const label = newLabel.trim() || 'عضوية مفعلة من المالك';
      const customNormalized = newCustomCode.trim()
        ? normalizeActivationCodeId(newCustomCode)
        : '';
      if (newCustomCode.trim() && customNormalized.length < 4) {
        setCodeMessage({
          kind: 'err',
          text: isRtl
            ? 'رمز التفعيل المخصص يجب أن يتكون من 4 إلى 32 حرفاً أو رقماً إنجليزياً.'
            : 'Custom code must be at least 4 alphanumeric characters.',
        });
        return;
      }

      const headers = await buildOwnerHeaders();
      const serverRes = await safeFetchJson<{
        ok?: boolean;
        codeRecord?: OwnerActivationCodeItem;
        codes?: OwnerActivationCodeItem[];
        messageAr?: string;
      }>('/api/owner/activation-codes', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          label,
          customCode: customNormalized || undefined,
          maxUses: newMaxUses,
          expiresInDays: newExpiryDays > 0 ? newExpiryDays : null,
          grantBasitCard: true,
        }),
      });

      if (serverRes.isJson) {
        if (!serverRes.ok || !serverRes.data?.ok || !serverRes.data.codeRecord) {
          setCodeMessage({
            kind: 'err',
            text:
              serverRes.data?.messageAr ||
              (isRtl ? 'تعذر إنشاء رمز التفعيل.' : 'Failed to create code.'),
          });
          return;
        }
        const rec = serverRes.data.codeRecord;
        await upsertActivationCodeToFirestore({
          code: rec.code,
          label: rec.label,
          assignedRole: rec.assignedRole,
          grantBasitCard: rec.grantBasitCard,
          maxUses: rec.maxUses,
          expiresAt: rec.expiresAt,
        }).catch(() => null);

        setCodes((prev) => {
          const rest = prev.filter((c) => c.code !== rec.code);
          return [rec, ...rest];
        });
        setNewLabel('');
        setNewCustomCode('');
        setCodeMessage({
          kind: 'ok',
          text:
            serverRes.data.messageAr ||
            `تم إنشاء الرمز ${rec.code} وحفظه سحابياً بنجاح.`,
        });
        onShowToast?.(`تم إنشاء رمز التفعيل ${rec.code}`);
        return;
      }

      // Static hosting fallback (e.g. Vercel without Express): persist directly to Firestore
      let chosenCode = customNormalized;
      if (!chosenCode) {
        do {
          chosenCode = generateClientActivationCode();
        } while (codes.some((c) => c.code === chosenCode));
      } else if (codes.some((c) => c.code === chosenCode)) {
        setCodeMessage({
          kind: 'err',
          text: isRtl ? 'هذا الرمز موجود بالفعل. اختر رمزاً آخر.' : 'Code already exists.',
        });
        return;
      }

      const expiresAt =
        newExpiryDays > 0
          ? new Date(Date.now() + newExpiryDays * 24 * 60 * 60 * 1000).toISOString()
          : '';
      const createdFs = await upsertActivationCodeToFirestore({
        code: chosenCode,
        label,
        assignedRole: 'customer',
        grantBasitCard: true,
        maxUses: newMaxUses,
        expiresAt,
      });
      if (!createdFs) {
        setCodeMessage({
          kind: 'err',
          text: isRtl
            ? 'تعذر حفظ الرمز سحابياً. تأكد من تسجيل الدخول بحساب المالك.'
            : 'Could not save activation code to cloud.',
        });
        return;
      }
      const newItem: OwnerActivationCodeItem = {
        codeId: createdFs.codeId,
        code: createdFs.code,
        label: createdFs.label,
        assignedRole: createdFs.assignedRole,
        grantBasitCard: createdFs.grantBasitCard,
        maxUses: createdFs.maxUses,
        usedCount: createdFs.usedCount,
        active: createdFs.active,
        expiresAt: createdFs.expiresAt || null,
        createdAt: createdFs.createdAt,
        lastRedeemedAt: null,
        redeemedByLabels: [],
      };
      setCodes((prev) => [newItem, ...prev.filter((c) => c.code !== newItem.code)]);
      setNewLabel('');
      setNewCustomCode('');
      setCodeMessage({
        kind: 'ok',
        text: `تم إنشاء رمز التفعيل الموحد ${newItem.code} بنجاح (صالح للدخول وتفعيل كارت باسط).`,
      });
      onShowToast?.(`تم إنشاء رمز التفعيل ${newItem.code}`);
    } catch {
      setCodeMessage({
        kind: 'err',
        text: isRtl ? 'تعذر حفظ رمز التفعيل. أعد المحاولة.' : 'Could not save code.',
      });
    } finally {
      setCreatingCode(false);
    }
  };

  const handleToggleCode = async (item: OwnerActivationCodeItem) => {
    const nextActive = !item.active;
    try {
      const headers = await buildOwnerHeaders();
      const [res, fsOk] = await Promise.all([
        safeFetchJson<{ ok?: boolean; codes?: OwnerActivationCodeItem[] }>(
          `/api/owner/activation-codes/${item.codeId}`,
          {
            method: 'PATCH',
            headers,
            credentials: 'include',
            body: JSON.stringify({ active: nextActive }),
          }
        ),
        toggleActivationCodeInFirestore(item.code, nextActive),
      ]);
      if ((res.ok && res.data?.ok) || fsOk) {
        setCodes((prev) =>
          prev.map((c) => (c.code === item.code ? { ...c, active: nextActive } : c))
        );
        onShowToast?.(
          nextActive ? `تم تفعيل الرمز ${item.code}` : `تم إيقاف الرمز ${item.code}`
        );
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteCode = async (item: OwnerActivationCodeItem) => {
    try {
      const headers = await buildOwnerHeaders();
      const [res, fsOk] = await Promise.all([
        safeFetchJson<{ ok?: boolean; codes?: OwnerActivationCodeItem[] }>(
          `/api/owner/activation-codes/${item.codeId}`,
          {
            method: 'DELETE',
            headers,
            credentials: 'include',
          }
        ),
        deleteActivationCodeInFirestore(item.code),
      ]);
      if ((res.ok && res.data?.ok) || fsOk) {
        setCodes((prev) => prev.filter((c) => c.code !== item.code));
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
      {/* Executive Security Header (Untinted photo above milky white caption) */}
      <section className="rounded-[24px] overflow-hidden bg-white border border-[#D000A8]/22 shadow-sm">
        <div className="h-44 sm:h-52 w-full overflow-hidden bg-[#FFFFFF]">
          <img
            src={ownerFinanceHeroImg}
            alt={isRtl ? 'إدارة المالك والتحكم' : 'Owner Control Portal'}
            loading="eager"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#68005F]">
            <Lock className="w-4 h-4 text-[#68005F] shrink-0" />
            <span className="font-latin tracking-wide">
              OWNER PORTAL & ACCESS CONTROL
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black leading-tight text-[#68005F]">
            {isRtl
              ? 'إدارة المالك والتحكم — وصول مقيد بالصلاحيات'
              : 'Owner Control Portal — Restricted Access'}
          </h2>
          <p className="text-xs text-[#111111] leading-relaxed">
            {isRtl
              ? 'مساحة حصرية لحساب المالك حمزة لإصدار رموز التفعيل للمستخدمين ومراجعة طلبات التعاقد وإدارة الدخول المباشر.'
              : 'Exclusive Owner RBAC control center for issuing activation codes, approving client contracts, and managing access.'}
          </p>
        </div>
      </section>

      {/* Authorization Status Box */}
      {isOwnerAdmin ? (
        <>
          <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-base font-black text-[#68005F]">
                  {isRtl ? 'تم التحقق من صلاحية المالك (حمزة)' : 'Owner Authorization Verified'}
                </h3>
                <p className="text-xs text-[#111111] leading-relaxed break-all">
                  {isRtl
                    ? `الحساب المعتمد: ${ownerEmail || 'حساب المالك المعتمد'}. يمكنك الآن إصدار رموز التفعيل واعتماد طلبات التعاقد.`
                    : `Verified account: ${ownerEmail || 'Owner Account'}.`}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-3 border-t border-[#D000A8]/12">
              {onOpenAiStudio && (
                <button
                  type="button"
                  onClick={onOpenAiStudio}
                  aria-label={isRtl ? 'استوديو باسط الذكي والـ 3D' : 'Smart AI & 3D Studio'}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
                >
                  <span className="w-14 h-14 rounded-full bg-[#FFFFFF] border-2 border-[#D000A8]/35 group-hover:border-[#D000A8] shadow-sm flex items-center justify-center p-2 overflow-hidden">
                    <img
                      src={REAL_ICON_IMAGES.aiStudio}
                      alt="AI Studio"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <span className="text-[10.5px] font-black text-[#4A004F] text-center leading-tight">
                    {isRtl ? 'استوديو AI' : 'AI Studio'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExportExcel}
                aria-label={isRtl ? 'تصدير Excel' : 'Export Excel'}
                className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
              >
                <span className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-emerald-200 shadow-sm flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6" />
                </span>
                <span className="text-[10.5px] font-black text-emerald-700 text-center leading-tight">
                  {isRtl ? 'Excel' : 'Excel'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenPrintableReport?.()}
                aria-label={isRtl ? 'الترويسة والفاتورة التجارية PDF' : 'Invoice PDF'}
                className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
              >
                <span className="w-14 h-14 rounded-full basit-glass-btn-primary text-white shadow-sm flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </span>
                <span className="text-[10.5px] font-black text-[#4A004F] text-center leading-tight">
                  {isRtl ? 'فاتورة PDF' : 'PDF Invoice'}
                </span>
              </button>

              {onOpenDocBuilder && (
                <button
                  type="button"
                  onClick={onOpenDocBuilder}
                  aria-label={isRtl ? 'منشئ الدفاتر والفواتير الضريبية' : 'Ledgers & Tax Invoices'}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
                >
                  <span className="w-14 h-14 rounded-full bg-[#FFFFFF] border-2 border-[#D000A8]/35 group-hover:border-[#68005F] text-[#68005F] shadow-sm flex items-center justify-center">
                    <Receipt className="w-6 h-6" />
                  </span>
                  <span className="text-[10.5px] font-black text-[#4A004F] text-center leading-tight">
                    {isRtl ? 'الفواتير' : 'Builder'}
                  </span>
                </button>
              )}

              {onOpenRewardsAdmin && (
                <button
                  type="button"
                  onClick={onOpenRewardsAdmin}
                  aria-label={isRtl ? 'إدارة عجلة الجوائز والميزانية' : 'Rewards Admin'}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
                >
                  <span className="w-14 h-14 rounded-full bg-[#FFFFFF] border-2 border-[#F5B335]/70 group-hover:border-[#D000A8] shadow-sm flex items-center justify-center p-2 overflow-hidden">
                    <img
                      src={REAL_ICON_IMAGES.rewardsGift}
                      alt="Rewards"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <span className="text-[10.5px] font-black text-[#4A004F] text-center leading-tight">
                    {isRtl ? 'الجوائز' : 'Rewards'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onBackHome}
                aria-label={isRtl ? 'العودة للرئيسية' : 'Back Home'}
                className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
              >
                <span className="w-14 h-14 rounded-full bg-[#FFFFFF] border-2 border-[#68005F]/22 group-hover:border-[#68005F] text-[#68005F] shadow-sm flex items-center justify-center">
                  <Home className="w-6 h-6" />
                </span>
                <span className="text-[10.5px] font-black text-[#4A004F] text-center leading-tight">
                  {isRtl ? 'الرئيسية' : 'Home'}
                </span>
              </button>
            </div>
          </section>

          {/* 0. OWNER EXCLUSIVE VOICE MIC & GEMINI SMART STUDIO FOR DOCUMENTS, LEDGERS & INVOICES */}
          <section className="rounded-3xl bg-white border border-[#D000A8]/25 p-4 space-y-3.5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={REAL_ICON_IMAGES.aiStudio}
                  alt="Owner Smart Studio"
                  className="w-11 h-11 object-contain shrink-0 rounded-full border border-[#D000A8]/20 p-1 bg-white"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#68005F]">
                    {isRtl
                      ? 'استوديو المالك الذكي والـ 3D'
                      : 'Owner Smart AI & 3D Studio'}
                  </h3>
                  <p className="text-[11px] font-medium text-[#111111]/75 leading-snug">
                    {isRtl
                      ? 'محادثة ذكية، صوت حي، عرض 3D، وإملاء الفواتير مباشرة.'
                      : 'AI Chat, Live Voice, 3D Showcase & Voice Invoices.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-around gap-3 pt-1">
              {onOpenAiStudio && (
                <button
                  type="button"
                  onClick={onOpenAiStudio}
                  aria-label={isRtl ? 'دخول الاستوديو الذكي الكامل والـ 3D' : 'Open Smart AI Studio'}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                >
                  <span className="w-11 h-11 rounded-full basit-glass-btn-primary text-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-[#FFD966]" />
                  </span>
                  <span className="text-[10px] font-black text-[#4A004F]">
                    {isRtl ? 'استوديو 3D' : '3D Studio'}
                  </span>
                </button>
              )}

              <SmartVoiceMicButton
                context="owner_finance_studio"
                mode="assistant"
                iconOnly
                labelAr="تحدث بالمايك لإنشاء فاتورة أو مستند"
                onParsed={() => {}}
                onAssistantResponse={(res) => {
                  onGeminiAction?.(res);
                  if (res.replyText) onShowToast?.(res.replyText);
                }}
                onError={(msg) => onShowToast?.(msg)}
              />

              {onOpenGeminiAssistant && (
                <button
                  type="button"
                  onClick={onOpenGeminiAssistant}
                  aria-label={isRtl ? 'فتح مساعد Gemini السريع' : 'Open Gemini Copilot'}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                >
                  <span className="w-11 h-11 rounded-full bg-[#FFFFFF] border border-[#D000A8]/35 text-[#D000A8] flex items-center justify-center shadow-xs hover:border-[#68005F]">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] font-black text-[#4A004F]">
                    {isRtl ? 'مساعد Gemini' : 'Gemini'}
                  </span>
                </button>
              )}
            </div>
          </section>

          {/* 1. OWNER ACTIVATION CODES MANAGER */}
          <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={REAL_ICON_IMAGES.rewardsGift}
                  alt="Activation Codes"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#68005F]">
                    {isRtl ? 'منشئ رموز التفعيل الموحدة (للدخول + كارت باسط)' : 'Unified Activation Codes Generator'}
                  </h3>
                  <p className="text-[11px] font-medium text-[#111111]">
                    {isRtl
                      ? 'كل رمز يتم إنشاؤه هنا موحّد ويعمل في الجهتين: تسجيل الدخول للمنصة وتفعيل كارت باسط (خصم 10%)'
                      : 'Unified codes work for both platform sign-in and BASIT Card activation (10% OFF)'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black shrink-0 tabular-nums">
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
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  placeholder={isRtl ? 'رمز مخصص (أو اتركه تلقائياً)' : 'Custom code (optional)'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 font-mono text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                />
                <select
                  value={newMaxUses}
                  onChange={(e) => setNewMaxUses(Number(e.target.value))}
                  aria-label={isRtl ? 'عدد مرات الاستخدام' : 'Max uses'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                >
                  <option value={0}>{isRtl ? 'صلاحية دائمة' : 'Permanent'}</option>
                  <option value={7}>{isRtl ? 'صالح 7 أيام' : '7 days'}</option>
                  <option value={30}>{isRtl ? 'صالح 30 يوماً' : '30 days'}</option>
                </select>
              </div>

              {codeMessage && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-bold border ${
                    codeMessage.kind === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-rose-50 text-rose-800 border-rose-300'
                  }`}
                >
                  {codeMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={creatingCode}
                className="w-full min-h-[46px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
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
                <div className="text-xs font-bold text-center py-4 text-[#68005F]">
                  {isRtl ? 'جاري تحميل رموز التفعيل...' : 'Loading activation codes...'}
                </div>
              ) : codes.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-dashed border-[#D000A8]/25 text-center text-xs font-bold text-[#111111]">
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
                        ? 'bg-[#FFFFFF] border-[#D000A8]/22'
                        : 'bg-[#FFFFFF] border-[#D000A8]/15 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-mono text-sm font-black tracking-wider text-[#68005F]" dir="ltr">
                          {item.code}
                        </div>
                        <div className="text-xs font-bold text-[#111111] truncate">
                          {item.label}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                          item.active
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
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
                      <div className="text-[10.5px] font-medium text-[#4A4A4A]">
                        {isRtl ? 'المستفيدون: ' : 'Redeemed by: '}
                        {item.redeemedByLabels.slice(0, 3).join('، ')}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, false)}
                        aria-label={isRtl ? 'نسخ الرمز' : 'Copy Code'}
                        title={isRtl ? 'نسخ الرمز' : 'Copy Code'}
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full basit-glass-btn-primary text-white flex items-center justify-center shadow-xs">
                          <Copy className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-[#4A004F]">
                          {isRtl ? 'نسخ' : 'Copy'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, true)}
                        aria-label={isRtl ? 'نسخ رسالة الدعوة' : 'Copy Invite'}
                        title={isRtl ? 'نسخ رسالة الدعوة' : 'Copy Invite'}
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-[#FFFFFF] hover:border-[#68005F] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center">
                          <Share2 className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-[#4A004F]">
                          {isRtl ? 'دعوة' : 'Invite'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleCode(item)}
                        aria-label={item.active ? 'تعطيل الرمز' : 'تفعيل الرمز'}
                        title={item.active ? 'تعطيل الرمز' : 'تفعيل الرمز'}
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-[#FFFFFF] hover:border-[#68005F] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center">
                          <Power className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-[#4A004F]">
                          {item.active ? (isRtl ? 'إيقاف' : 'Pause') : isRtl ? 'تفعيل' : 'Enable'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteCode(item)}
                        aria-label="حذف الرمز"
                        title="حذف الرمز"
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 flex items-center justify-center">
                          <Trash2 className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-rose-700">
                          {isRtl ? 'حذف' : 'Delete'}
                        </span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 2. OWNER DIRECT LOGIN PASSWORD SETUP */}
          <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <img
                src={REAL_ICON_IMAGES.ownerFinance}
                alt="Owner Direct Login"
                className="w-10 h-10 rounded-lg object-cover shrink-0"
              />
              <div>
                <h3 className="text-xs font-black text-[#68005F]">
                  {isRtl
                    ? 'كلمة مرور الدخول المباشر للمالك (حمزة)'
                    : 'Owner Direct Login Password'}
                </h3>
                <p className="text-[11px] font-medium text-[#4A4A4A]" dir="ltr">
                  {ownerEmail || 'Owner Account'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDirectPassword} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <PasswordInputWithEyelash
                  required
                  minLength={8}
                  dir="ltr"
                  autoComplete="new-password"
                  value={directPw}
                  onChange={(e) => setDirectPw(e.target.value)}
                  placeholder={isRtl ? 'كلمة مرور جديدة (8+ أحرف)' : 'New password (8+ chars)'}
                  isRtl={isRtl}
                  inputClassName="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 font-mono text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                />
                <PasswordInputWithEyelash
                  required
                  minLength={8}
                  dir="ltr"
                  autoComplete="new-password"
                  value={directPwConfirm}
                  onChange={(e) => setDirectPwConfirm(e.target.value)}
                  placeholder={isRtl ? 'تأكيد كلمة المرور' : 'Confirm password'}
                  isRtl={isRtl}
                  inputClassName="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 font-mono text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                />
              </div>
              {directPwFeedback && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] font-bold border ${
                    directPwFeedback.kind === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-rose-50 text-rose-800 border-rose-300'
                  }`}
                >
                  {directPwFeedback.text}
                </div>
              )}
              <button
                type="submit"
                disabled={savingDirectPw}
                className="w-full min-h-[44px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer disabled:opacity-60"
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
          <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ClipboardCheck className="w-4 h-4 text-[#68005F] shrink-0" />
                <h3 className="text-xs font-black text-[#68005F] truncate">
                  {isRtl
                    ? 'طلبات التعاقد والانضمام الواردة (تعاقد قيد المراجعة)'
                    : 'Incoming Client Requests & Contracting Queue'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black tabular-nums">
                  {clientRequests.length}
                </span>
                <button
                  type="button"
                  onClick={() => void loadCodes()}
                  disabled={codesLoading}
                  aria-label={isRtl ? 'تحديث الطلبات الواردة' : 'Refresh incoming requests'}
                  className="min-h-[34px] min-w-[34px] rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${codesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {clientRequests.length === 0 ? (
              <p className="text-xs font-medium text-[#111111]">
                {codesLoading
                  ? isRtl
                    ? 'جاري تحميل الطلبات الواردة...'
                    : 'Loading incoming requests...'
                  : isRtl
                    ? 'لا توجد طلبات انضمام عملاء معلّقة حالياً.'
                    : 'No client requests yet.'}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pe-1">
                {clientRequests.map((reqItem) => (
                  <div
                    key={reqItem.id}
                    className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-mono text-[11px] font-black text-[#68005F]" dir="ltr">
                          {reqItem.id}
                        </div>
                        <div className="font-black text-[#111111] truncate">
                          {reqItem.organizationOrKitchenName}
                        </div>
                        <div className="text-[11px] text-[#4A4A4A]">
                          {reqItem.contactName} · <span dir="ltr">{reqItem.dialCode} {reqItem.phone}</span>
                          {reqItem.email ? ` · ${reqItem.email}` : ''}
                        </div>
                        <div className="text-[10.5px] font-bold text-[#68005F]">
                          {reqItem.serviceCategory}
                          {reqItem.estimatedMealsPerDay ? ` · ${reqItem.estimatedMealsPerDay}` : ''}
                        </div>
                        {reqItem.notes && (
                          <div className="text-[10.5px] text-[#111111] line-clamp-2">
                            {reqItem.notes}
                          </div>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black shrink-0">
                        {reqItem.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateClientRequestStatus(
                            reqItem.id,
                            'قيد المراجعة',
                            'جارٍ مراجعة البيانات وتجهيز عرض السعر التعاقدي من الإدارة.'
                          )
                        }
                        aria-label="قيد المراجعة"
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-white border border-[#D000A8]/28 text-[#68005F] flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-[#68005F]">مراجعة</span>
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
                        aria-label="اعتماد السعر"
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-amber-50 border border-amber-300 text-amber-800 flex items-center justify-center">
                          <BadgeDollarSign className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-amber-800">تسعير</span>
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
                        aria-label="اعتماد التعاقد"
                        className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <span className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xs">
                          <Check className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-black text-emerald-700">اعتماد</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. CORPORATE OFFER CLAIMS + PUBLISH NEW UPDATES TO ACTIVE CLIENTS */}
          <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#68005F]" />
                <h3 className="text-xs font-black text-[#68005F]">
                  {isRtl ? 'طلبات العروض من العملاء النشطين + نشر تحديث جديد' : 'Active Client Offer Claims & Bulletins'}
                </h3>
              </div>
              <span className="text-[11px] font-black text-[#68005F] tabular-nums">
                {offerClaims.length}
              </span>
            </div>

            {offerClaims.length > 0 && (
              <div className="space-y-2 max-h-[240px] overflow-y-auto pe-1">
                {offerClaims.map((cl) => (
                  <div
                    key={cl.claimId}
                    className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-[#111111]">
                        {cl.offerTitle}
                      </span>
                      <span className="text-[10px] font-black text-[#68005F]">
                        {cl.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#4A4A4A]">
                      {cl.requestedQtyOrScope}
                    </div>
                    {cl.status === 'pending_review' && (
                      <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'approved')}
                          aria-label="اعتماد العرض"
                          className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                        >
                          <span className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                            <Check className="w-4 h-4" />
                          </span>
                          <span className="text-[9.5px] font-black text-emerald-700">اعتماد</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'rejected')}
                          aria-label="رفض"
                          className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                        >
                          <span className="w-9 h-9 rounded-full bg-rose-50 border border-rose-300 text-rose-700 flex items-center justify-center">
                            <X className="w-4 h-4" />
                          </span>
                          <span className="text-[9.5px] font-black text-rose-700">رفض</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handlePublishAnnouncement} className="space-y-2 pt-2 border-t border-[#D000A8]/15">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
                <Bell className="w-3.5 h-3.5" />
                <span>{isRtl ? 'نشر تحديث أو عرض جديد في تبويب (كل جديد) للعملاء:' : 'Publish Bulletin to Active Clients:'}</span>
              </div>
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder={isRtl ? 'عنوان العرض أو التحديث الجديد' : 'Announcement title'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
              />
              <input
                type="text"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder={isRtl ? 'تفاصيل العرض أو التحديث للشركات المتعاقدة' : 'Details'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
              />
              <button
                type="submit"
                disabled={publishingAnn}
                className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {publishingAnn ? 'جاري النشر...' : 'نشر التحديث للعملاء النشطين'}
              </button>
            </form>
          </section>
        </>
      ) : (
        <section className="rounded-3xl bg-white border border-[#D000A8]/22 p-4 space-y-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl basit-icon-frame-3d text-[#68005F] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-[#68005F]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-[#68005F]">
                {isRtl
                  ? 'بوابة محمية — يتطلب الدخول بصلاحية المالك'
                  : 'Protected Portal — Owner Sign-In Required'}
              </h3>
              <p className="text-xs text-[#111111] leading-relaxed">
                {isRtl
                  ? 'لأمان النظام وإصدار رموز التفعيل واعتماد العقود، يرجى الدخول بحساب المالك المعتمد عبر بوابة الدخول.'
                  : 'Issuing activation codes and approving contracts require verified Owner authentication.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenAuthGate}
              className="min-h-[44px] px-5 py-2.5 rounded-xl basit-glass-btn-primary text-[#FFFFFF] text-xs font-black inline-flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-white" />
              <span>{isRtl ? 'التحقق الأمني وتسجيل دخول المالك' : 'Owner Sign-In Gate'}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/25 text-xs font-bold text-[#111111] cursor-pointer"
            >
              {isRtl ? 'العودة للرئيسية' : 'Back Home'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
