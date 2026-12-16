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
} from 'lucide-react';
import ownerFinanceHeroImg from '../../assets/images/sector_owner_finance_1795835811089.jpg';
import type { LanguageCode } from '../../data/phase1Data';
import { getAccessToken } from '../../lib/firebase';
import { SmartVoiceMicButton } from '../SmartVoiceMicButton';
import type { GeminiAssistantResponse } from '../../services/aiAssistantService';
import { safeFetchJson } from '../../lib/safeFetch';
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
      {/* Executive Security Header */}
      <section className="relative rounded-[24px] overflow-hidden bg-[#4A004F] border border-[#F5B335]/70 shadow-md min-h-[210px] flex flex-col justify-end">
        <img
          src={ownerFinanceHeroImg}
          alt={isRtl ? 'إدارة المالك والتحكم' : 'Owner Control Portal'}
          loading="eager"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(37,0,39,0.95),rgba(208,0,168,0.28),rgba(37,0,39,0.48))]"
        />
        <div className="relative z-10 p-4 text-[#FFFFFF] space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFD966]">
            <Lock className="w-4 h-4 text-[#FFD966] shrink-0" />
            <span className="font-latin tracking-wide">
              OWNER PORTAL & ACCESS CONTROL
            </span>
          </div>
          <h2 className="text-xl font-black leading-tight text-[#FFFFFF]">
            {isRtl
              ? 'إدارة المالك والتحكم — وصول مقيد بالصلاحيات'
              : 'Owner Control Portal — Restricted Access'}
          </h2>
          <p className="text-xs text-white/90 leading-relaxed">
            {isRtl
              ? 'مساحة حصرية لحساب المالك حمزة لإصدار رموز التفعيل للمستخدمين ومراجعة طلبات التعاقد وإدارة الدخول المباشر.'
              : 'Exclusive Owner RBAC control center for issuing activation codes, approving client contracts, and managing access.'}
          </p>
        </div>
      </section>

      {/* Authorization Status Box */}
      {isOwnerAdmin ? (
        <>
          <section className="rounded-3xl basit-royale-card border border-emerald-400/55 p-4 space-y-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-950/65 border border-emerald-400/50 text-emerald-200 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-base font-black text-white">
                  {isRtl ? 'تم التحقق من صلاحية المالك (حمزة)' : 'Owner Authorization Verified'}
                </h3>
                <p className="text-xs text-white/85 leading-relaxed break-all">
                  {isRtl
                    ? `الحساب المعتمد: ${ownerEmail || 'حساب المالك المعتمد'}. يمكنك الآن إصدار رموز التفعيل واعتماد طلبات التعاقد.`
                    : `Verified account: ${ownerEmail || 'Owner Account'}.`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-emerald-400/30">
              <button
                type="button"
                onClick={handleExportExcel}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 border border-emerald-300/60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>{isRtl ? 'تصدير التقارير المالية والتشغيلية Excel (CSV)' : 'Export Excel Report'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPrintableReport?.()}
                className="min-h-[44px] px-4 py-2.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <FileText className="w-4 h-4 text-white" />
                <span>{isRtl ? 'الترويسة والفاتورة التجارية PDF' : 'Commercial Invoice & Letterhead PDF'}</span>
              </button>
              {onOpenDocBuilder && (
                <button
                  type="button"
                  onClick={onOpenDocBuilder}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#38003C] hover:bg-[#4A004F] border border-[#FFD966]/70 text-[#FFD966] text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Receipt className="w-4 h-4 text-[#FFD966]" />
                  <span>{isRtl ? 'منشئ الدفاتر والفواتير الضريبية' : 'Ledgers & Tax Invoices'}</span>
                </button>
              )}
              {onOpenRewardsAdmin && (
                <button
                  type="button"
                  onClick={onOpenRewardsAdmin}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] border border-[#FFD966] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Gift className="w-4 h-4 text-[#FFD966]" />
                  <span>{isRtl ? 'إدارة عجلة الجوائز والميزانية' : 'Daily Rewards Admin'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onBackHome}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/60 text-xs font-bold text-white cursor-pointer"
              >
                {isRtl ? 'العودة للرئيسية' : 'Back Home'}
              </button>
            </div>
          </section>

          {/* 0. OWNER EXCLUSIVE VOICE MIC & GEMINI SMART STUDIO FOR DOCUMENTS, LEDGERS & INVOICES */}
          <section className="rounded-3xl basit-royale-card border-2 border-[#FFD966]/75 p-4 space-y-3 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#FFD966]">
                    {isRtl
                      ? 'استوديو المالك الذكي — إنشاء الدفاتر والفواتير والترويسة بالصوت (Gemini)'
                      : 'Owner Smart Studio — Voice Invoices & Ledgers (Gemini)'}
                  </h3>
                  <p className="text-[11px] font-medium text-white/85 leading-snug">
                    {isRtl
                      ? 'حصري لحساب المالك: تحدث بالمايك لإملاء الفاتورة التجارية، ترويسة التصدير، أو قيود الدفاتر مباشرة.'
                      : 'Owner exclusive: speak to dictate commercial invoices, letterheads, and ledger items.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
              <SmartVoiceMicButton
                context="owner_finance_studio"
                mode="assistant"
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
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer hover:brightness-105"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isRtl ? 'فتح مساعد Gemini التفاعلي للمالك' : 'Open Owner Gemini Copilot'}</span>
                </button>
              )}
            </div>
          </section>

          {/* 1. OWNER ACTIVATION CODES MANAGER */}
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/65 p-4 space-y-4 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/70 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Ticket className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#FFD966]">
                    {isRtl ? 'منشئ رموز التفعيل الموحدة (للدخول + كارت باسط)' : 'Unified Activation Codes Generator'}
                  </h3>
                  <p className="text-[11px] font-medium text-white/80">
                    {isRtl
                      ? 'كل رمز يتم إنشاؤه هنا موحّد ويعمل في الجهتين: تسجيل الدخول للمنصة وتفعيل كارت باسط (خصم 10%)'
                      : 'Unified codes work for both platform sign-in and BASIT Card activation (10% OFF)'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] text-[10px] font-black shrink-0 tabular-nums">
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
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                  placeholder={isRtl ? 'رمز مخصص (أو اتركه تلقائياً)' : 'Custom code (optional)'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 font-mono text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
                />
                <select
                  value={newMaxUses}
                  onChange={(e) => setNewMaxUses(Number(e.target.value))}
                  aria-label={isRtl ? 'عدد مرات الاستخدام' : 'Max uses'}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white focus:border-[#FFD966] focus:outline-none"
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white focus:border-[#FFD966] focus:outline-none"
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
                      ? 'bg-emerald-950/65 text-emerald-200 border-emerald-400/50'
                      : 'bg-rose-950/65 text-rose-200 border-rose-400/55'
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
                <div className="text-xs font-bold text-center py-4 text-[#FFD966]">
                  {isRtl ? 'جاري تحميل رموز التفعيل...' : 'Loading activation codes...'}
                </div>
              ) : codes.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-[#38003C] border border-dashed border-[#F5B335]/55 text-center text-xs font-bold text-white/75">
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
                        ? 'bg-[#38003C] border-[#F5B335]/55'
                        : 'bg-[#250027]/85 border-[#F5B335]/30 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-mono text-sm font-black tracking-wider text-[#FFD966]" dir="ltr">
                          {item.code}
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          {item.label}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                          item.active
                            ? 'bg-emerald-950/65 text-emerald-200 border-emerald-400/50'
                            : 'bg-rose-950/65 text-rose-200 border-rose-400/50'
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
                      <div className="text-[10.5px] font-medium text-white/75">
                        {isRtl ? 'المستفيدون: ' : 'Redeemed by: '}
                        {item.redeemedByLabels.slice(0, 3).join('، ')}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, false)}
                        className="min-h-[44px] px-3 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-white" />
                        <span>{isRtl ? 'نسخ الرمز' : 'Copy Code'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyCode(item, true)}
                        className="min-h-[44px] px-3 rounded-xl bg-[#4A004F] hover:bg-[#5E0064] border border-[#F5B335]/60 text-[#FFD966] text-[11px] font-black cursor-pointer"
                      >
                        {isRtl ? 'نسخ رسالة الدعوة' : 'Copy Invite'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleToggleCode(item)}
                        aria-label={item.active ? 'تعطيل الرمز' : 'تفعيل الرمز'}
                        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[#4A004F] hover:bg-[#5E0064] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer"
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteCode(item)}
                        aria-label="حذف الرمز"
                        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-rose-950/65 hover:bg-rose-900/75 border border-rose-400/55 text-rose-200 flex items-center justify-center cursor-pointer"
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
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/65 p-4 space-y-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#38003C] border border-[#F5B335]/65 flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4 text-[#FFD966]" />
              </div>
              <div>
                <h3 className="text-xs font-black text-[#FFD966]">
                  {isRtl
                    ? 'كلمة مرور الدخول المباشر للمالك (حمزة)'
                    : 'Owner Direct Login Password'}
                </h3>
                <p className="text-[11px] font-medium text-white/75" dir="ltr">
                  {ownerEmail || 'Owner Account'}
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 font-mono text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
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
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 font-mono text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
                />
              </div>
              {directPwFeedback && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] font-bold border ${
                    directPwFeedback.kind === 'ok'
                      ? 'bg-emerald-950/65 text-emerald-200 border-emerald-400/50'
                      : 'bg-rose-950/65 text-rose-200 border-rose-400/55'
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
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/65 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ClipboardCheck className="w-4 h-4 text-[#FFD966] shrink-0" />
                <h3 className="text-xs font-black text-[#FFD966] truncate">
                  {isRtl
                    ? 'طلبات التعاقد والانضمام الواردة (تعاقد قيد المراجعة)'
                    : 'Incoming Client Requests & Contracting Queue'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-0.5 rounded-full bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] text-[10px] font-black tabular-nums">
                  {clientRequests.length}
                </span>
                <button
                  type="button"
                  onClick={() => void loadCodes()}
                  disabled={codesLoading}
                  aria-label={isRtl ? 'تحديث الطلبات الواردة' : 'Refresh incoming requests'}
                  className="min-h-[34px] min-w-[34px] rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${codesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {clientRequests.length === 0 ? (
              <p className="text-xs font-medium text-white/75">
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
                    className="p-3 rounded-2xl bg-[#38003C] border border-[#F5B335]/55 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-mono text-[11px] font-black text-[#FFD966]" dir="ltr">
                          {reqItem.id}
                        </div>
                        <div className="font-black text-white truncate">
                          {reqItem.organizationOrKitchenName}
                        </div>
                        <div className="text-[11px] text-white/75">
                          {reqItem.contactName} · <span dir="ltr">{reqItem.dialCode} {reqItem.phone}</span>
                          {reqItem.email ? ` · ${reqItem.email}` : ''}
                        </div>
                        <div className="text-[10.5px] font-bold text-[#FFD966]/90">
                          {reqItem.serviceCategory}
                          {reqItem.estimatedMealsPerDay ? ` · ${reqItem.estimatedMealsPerDay}` : ''}
                        </div>
                        {reqItem.notes && (
                          <div className="text-[10.5px] text-white/75 line-clamp-2">
                            {reqItem.notes}
                          </div>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#4A004F] border border-[#F5B335]/55 text-[#FFD966] text-[10px] font-black shrink-0">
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
                        className="min-h-[38px] px-2.5 rounded-lg bg-[#4A004F] border border-[#FF3BCF]/55 text-[#FFD966] text-[11px] font-black cursor-pointer"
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
                        className="min-h-[38px] px-2.5 rounded-lg bg-[#F5B335]/20 border border-[#FFD966]/60 text-[#FFD966] text-[11px] font-black cursor-pointer"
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
                        className="min-h-[38px] px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 border border-emerald-300/60 text-white text-[11px] font-black cursor-pointer"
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
          <section className="rounded-3xl basit-royale-card border border-[#F5B335]/65 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#FFD966]" />
                <h3 className="text-xs font-black text-[#FFD966]">
                  {isRtl ? 'طلبات العروض من العملاء النشطين + نشر تحديث جديد' : 'Active Client Offer Claims & Bulletins'}
                </h3>
              </div>
              <span className="text-[11px] font-black text-[#FFD966] tabular-nums">
                {offerClaims.length}
              </span>
            </div>

            {offerClaims.length > 0 && (
              <div className="space-y-2 max-h-[240px] overflow-y-auto pe-1">
                {offerClaims.map((cl) => (
                  <div
                    key={cl.claimId}
                    className="p-3 rounded-2xl bg-[#38003C] border border-[#F5B335]/55 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-white">
                        {cl.offerTitle}
                      </span>
                      <span className="text-[10px] font-black text-[#FFD966]">
                        {cl.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-white/80">
                      {cl.requestedQtyOrScope}
                    </div>
                    {cl.status === 'pending_review' && (
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'approved')}
                          className="min-h-[36px] px-3 rounded-lg bg-emerald-600 border border-emerald-300/60 text-white text-[11px] font-black cursor-pointer"
                        >
                          اعتماد العرض
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDecideOfferClaim(cl.claimId, 'rejected')}
                          className="min-h-[36px] px-3 rounded-lg bg-rose-950/65 border border-rose-400/55 text-rose-200 text-[11px] font-black cursor-pointer"
                        >
                          رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handlePublishAnnouncement} className="space-y-2 pt-2 border-t border-[#F5B335]/35">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#FFD966]">
                <Bell className="w-3.5 h-3.5" />
                <span>{isRtl ? 'نشر تحديث أو عرض جديد في تبويب (كل جديد) للعملاء:' : 'Publish Bulletin to Active Clients:'}</span>
              </div>
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder={isRtl ? 'عنوان العرض أو التحديث الجديد' : 'Announcement title'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
              />
              <input
                type="text"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder={isRtl ? 'تفاصيل العرض أو التحديث للشركات المتعاقدة' : 'Details'}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-xs font-bold text-white placeholder:text-white/55 focus:border-[#FFD966] focus:outline-none"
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
        <section className="rounded-3xl basit-royale-card border border-[#F5B335]/65 p-4 space-y-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#38003C] border border-[#F5B335]/65 text-[#FFD966] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-[#FFD966]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">
                {isRtl
                  ? 'بوابة محمية — يتطلب الدخول بصلاحية المالك'
                  : 'Protected Portal — Owner Sign-In Required'}
              </h3>
              <p className="text-xs text-white/85 leading-relaxed">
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
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#38003C] hover:bg-[#4A004F] border border-[#F5B335]/60 text-xs font-bold text-white cursor-pointer"
            >
              {isRtl ? 'العودة للرئيسية' : 'Back Home'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
