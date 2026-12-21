import React, { useEffect, useRef, useState } from 'react';
import {
  Store,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Phone,
  Mail,
  Bell,
  Image as ImageIcon,
  ShieldAlert,
} from 'lucide-react';
import type {
  BzNotification,
  BzRestaurant,
  BzVerificationStatus,
} from '../../types/basitZero';
import { registerBzRestaurant } from '../../services/basitZeroService';
import { BasitZeroServicesSection } from './BasitZeroServicesSection';
import type { BasitZeroServiceSpec } from './basitZeroServicesData';

interface BasitZeroRegisterViewProps {
  myRestaurants: BzRestaurant[];
  myNotifications?: BzNotification[];
  isAuthenticated: boolean;
  defaultOwnerName: string;
  defaultEmail: string;
  onRequireAuth: () => void;
  onReload: () => Promise<void>;
  onOpenPortal: (restaurantId: string) => void;
  onOpenGrow?: () => void;
  onOpenReports?: () => void;
  onToast: (msg: string) => void;
}

const VERIFICATION_LABELS: Record<BzVerificationStatus, { label: string; cls: string }> = {
  pending_review: { label: 'قيد المراجعة الأولية', cls: 'bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F]' },
  in_review: { label: 'جاري المراجعة والتدقيق', cls: 'bg-white border border-[#D000A8]/25 text-[#68005F]' },
  needs_info: { label: 'مطلوب استكمال مستندات', cls: 'bg-amber-50 border border-amber-200 text-amber-800' },
  approved: { label: 'معتمد ومنشور للعملاء', cls: 'bg-emerald-50 border border-emerald-200 text-emerald-800' },
  rejected: { label: 'مرفوض', cls: 'bg-rose-50 border border-rose-200 text-rose-800' },
  suspended: { label: 'موقوف مؤقتاً', cls: 'bg-rose-50 border border-rose-200 text-rose-800' },
};

const STEP_TITLES = [
  'اسم المطعم أو المطبخ',
  'اسم المسؤول',
  'رقم التواصل',
  'عنوان المطعم',
  'نوع النشاط',
  'بيانات الفرع',
  'صور المطعم والوجبات',
  'أوقات العمل ومناطق التوصيل',
  'بيانات المنيو',
  'مراجعة وإرسال الطلب',
];

const DRAFT_STORAGE_KEY = 'basit_zero_register_draft_v1';

interface RegisterDraftState {
  step: number;
  nameAr: string;
  nameEn: string;
  ownerName: string;
  email: string;
  contactPhone: string;
  city: string;
  addressAr: string;
  cuisineCategory: string;
  licenseRef: string;
  branchNameAr: string;
  branchCity: string;
  branchAddress: string;
  branchPhone: string;
  coverImageUrl: string;
  hoursText: string;
  zones: Array<{ zoneNameAr: string; feeEGP: number; minOrderEGP: number; etaMinutes: number }>;
  menuDrafts: Array<{ categoryNameAr: string; nameAr: string; descriptionAr: string; imageUrl: string; priceEGP: number }>;
}

function buildInitialDraft(defaultOwnerName: string, defaultEmail: string): RegisterDraftState {
  const empty: RegisterDraftState = {
    step: 1,
    nameAr: '',
    nameEn: '',
    ownerName: defaultOwnerName,
    email: defaultEmail,
    contactPhone: '',
    city: '',
    addressAr: '',
    cuisineCategory: '',
    licenseRef: '',
    branchNameAr: '',
    branchCity: '',
    branchAddress: '',
    branchPhone: '',
    coverImageUrl: '',
    hoursText: '',
    zones: [{ zoneNameAr: '', feeEGP: 25, minOrderEGP: 100, etaMinutes: 35 }],
    menuDrafts: [
      { categoryNameAr: 'أطباق رئيسية', nameAr: '', descriptionAr: '', imageUrl: '', priceEGP: 120 },
    ],
  };
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RegisterDraftState>;
      return {
        ...empty,
        ...parsed,
        ownerName: parsed.ownerName || defaultOwnerName,
        email: parsed.email || defaultEmail,
        zones: Array.isArray(parsed.zones) && parsed.zones.length > 0 ? parsed.zones : empty.zones,
        menuDrafts:
          Array.isArray(parsed.menuDrafts) && parsed.menuDrafts.length > 0
            ? parsed.menuDrafts
            : empty.menuDrafts,
      };
    }
  } catch {
    // ignore storage errors
  }
  return empty;
}

export const BasitZeroRegisterView: React.FC<BasitZeroRegisterViewProps> = ({
  myRestaurants,
  myNotifications = [],
  isAuthenticated,
  defaultOwnerName,
  defaultEmail,
  onRequireAuth,
  onReload,
  onOpenPortal,
  onOpenGrow,
  onOpenReports,
  onToast,
}) => {
  const [draft, setDraft] = useState<RegisterDraftState>(() =>
    buildInitialDraft(defaultOwnerName, defaultEmail)
  );
  const [showNewWizard, setShowNewWizard] = useState<boolean>(myRestaurants.length === 0);
  const [submitting, setSubmitting] = useState(false);
  const registerFormRef = useRef<HTMLFormElement | null>(null);

  const handleRequestBasitZeroService = (svc: BasitZeroServiceSpec) => {
    const approved = myRestaurants.find((r) => r.verificationStatus === 'approved');
    if (approved) {
      if (svc.id === 'insights' && onOpenReports) {
        onOpenReports();
        onToast(`تم فتح «${svc.titleAr}» ضمن تقارير مطعمك المعتمد.`);
        return;
      }
      if (svc.id === 'discovery') {
        onOpenPortal(approved.restaurantId);
        onToast(`مطعمك مفعل في «${svc.titleAr}» — يمكنك تحديث الأصناف والمناطق من البوابة.`);
        return;
      }
      if (onOpenGrow) {
        onOpenGrow();
        onToast(`اختر «${svc.titleAr}» وراجع التفاصيل قبل الموافقة المسبقة.`);
        return;
      }
    }
    setShowNewWizard(true);
    onToast(`أكمل تسجيل مطعمك في النموذج أدناه لطلب وتفعيل «${svc.titleAr}».`);
    window.setTimeout(() => {
      registerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  useEffect(() => {
    setDraft((prev) => ({
      ...prev,
      ownerName: prev.ownerName || defaultOwnerName,
      email: prev.email || defaultEmail,
    }));
  }, [defaultOwnerName, defaultEmail]);

  const updateDraft = <K extends keyof RegisterDraftState>(key: K, value: RegisterDraftState[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const validateCurrentStep = (stepNum: number): string | null => {
    switch (stepNum) {
      case 1:
        if (draft.nameAr.trim().length < 2) return 'يرجى إدخال اسم المطعم أو المطبخ (حرفان على الأقل).';
        return null;
      case 2:
        if (draft.ownerName.trim().length < 2) return 'يرجى إدخال اسم المسؤول.';
        if (!draft.email.includes('@')) return 'يرجى إدخال بريد إلكتروني صحيح.';
        return null;
      case 3:
        if (draft.contactPhone.trim().length < 6) return 'يرجى إدخال رقم تواصل صحيح.';
        return null;
      case 4:
        if (draft.city.trim().length < 2 || draft.addressAr.trim().length < 3) {
          return 'يرجى إدخال المدينة وعنوان المطعم بالتفصيل.';
        }
        return null;
      case 5:
        if (draft.cuisineCategory.trim().length < 2 || draft.licenseRef.trim().length < 2) {
          return 'يرجى تحديد نوع النشاط ورقم السجل التجاري أو الرخصة.';
        }
        return null;
      case 6:
        if (draft.branchNameAr.trim().length < 2) return 'يرجى إدخال اسم الفرع.';
        return null;
      case 8:
        if (draft.hoursText.trim().length < 2) {
          return 'يرجى تحديد ساعات العمل اليومية للمطعم.';
        }
        if (draft.zones.every((z) => z.zoneNameAr.trim().length === 0)) {
          return 'يرجى إضافة منطقة توصيل واحدة على الأقل.';
        }
        return null;
      case 9: {
        const invalidDish = draft.menuDrafts.find(
          (m) =>
            m.nameAr.trim().length > 0 &&
            (m.nameAr.trim().length < 2 || !Number.isFinite(m.priceEGP) || m.priceEGP < 1)
        );
        if (invalidDish) {
          return 'يرجى إدخال اسم صحيح وسعر لا يقل عن 1 ج.م لكل صنف مضاف في المنيو.';
        }
        return null;
      }
      default:
        return null;
    }
  };

  const goStep = (targetStep: number) => {
    if (targetStep > draft.step) {
      const err = validateCurrentStep(draft.step);
      if (err) {
        onToast(err);
        return;
      }
    }
    const clamped = Math.max(1, Math.min(10, targetStep));
    updateDraft('step', clamped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    for (let s = 1; s <= 9; s++) {
      const err = validateCurrentStep(s);
      if (err) {
        updateDraft('step', s);
        onToast(err);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await registerBzRestaurant({
        nameAr: draft.nameAr.trim(),
        nameEn: draft.nameEn.trim() || undefined,
        ownerName: draft.ownerName.trim(),
        contactPhone: draft.contactPhone.trim(),
        email: draft.email.trim(),
        cuisineCategory: draft.cuisineCategory.trim(),
        city: draft.city.trim(),
        addressAr: draft.addressAr.trim(),
        hoursText: draft.hoursText.trim(),
        licenseRef: draft.licenseRef.trim(),
        coverImageUrl: draft.coverImageUrl.trim(),
        branchNameAr: draft.branchNameAr.trim(),
        branchCity: (draft.branchCity || draft.city).trim(),
        branchAddress: (draft.branchAddress || draft.addressAr).trim(),
        branchPhone: (draft.branchPhone || draft.contactPhone).trim(),
        initialZones: draft.zones.filter((z) => z.zoneNameAr.trim().length > 0),
        initialProducts: draft.menuDrafts.filter((m) => m.nameAr.trim().length >= 2 && m.priceEGP >= 1),
      });
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      setDraft(buildInitialDraft(defaultOwnerName, defaultEmail));
      setShowNewWizard(false);
      await onReload();
      onToast(res.messageAr || 'تم استلام طلب تسجيل المطعم وإرساله للمراجعة.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تسجيل المطعم.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.round((draft.step / 10) * 100);

  return (
    <div className="space-y-4">
      {/* Zero Commission & 90-Day Trial Policy Banner */}
      <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>نموذج BASIT ZERO — عمولة 0% على الطلبات + تجربة مجانية 90 يوماً</span>
        </div>
        <p className="text-[11px] font-medium text-[#111111] leading-relaxed">
          يحتفظ المطعم بـ 100% من قيمة الطلبات والتوصيل، ويُحفظ تقدمك تلقائياً بين الخطوات دون فقدان البيانات.
        </p>
      </div>

      {/* BASIT ZERO Approved 6 Services Section (Placed after 0% Intro Card & before Registration Form) */}
      <BasitZeroServicesSection onRequestService={handleRequestBasitZeroService} />

      {/* Live Status Notifications Feed */}
      {myNotifications.length > 0 && (
        <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#68005F]">
            <Bell className="w-4 h-4" />
            <span>إشعارات الطلبات والمراجعة ({myNotifications.length})</span>
          </div>
          <div className="space-y-1.5">
            {myNotifications.slice(0, 4).map((notif) => (
              <div
                key={notif.notificationId}
                className="rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 text-[11px] space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2 font-black text-[#111111]">
                  <span>{notif.titleAr}</span>
                  <span dir="ltr" className="text-[10px] text-[#68005F]">
                    {notif.createdAt.slice(0, 10)}
                  </span>
                </div>
                <div className="text-[#4A4A4A]">{notif.messageAr}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Submitted Restaurants Status Tracker & Suspended Support View */}
      {myRestaurants.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-[#68005F]">
              حالة طلبات المطاعم المسجلة ({myRestaurants.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowNewWizard((prev) => !prev)}
              className="min-h-[34px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#68005F] hover:border-[#68005F] text-[11px] font-black cursor-pointer"
            >
              {showNewWizard ? 'إخفاء نموذج التسجيل' : '+ تسجيل مطعم إضافي'}
            </button>
          </div>

          {myRestaurants.map((rest) => {
            const st = VERIFICATION_LABELS[rest.verificationStatus] || VERIFICATION_LABELS.pending_review;
            const isSuspended = rest.verificationStatus === 'suspended';
            return (
              <div key={rest.restaurantId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-black text-[#111111]">
                      {rest.nameAr}
                    </div>
                    <div className="text-[11px] text-[#4A4A4A]">
                      {rest.city} · ترخيص {rest.licenseRef}
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${st.cls}`}>
                    {st.label}
                  </span>
                </div>

                {isSuspended ? (
                  <div className="rounded-2xl bg-rose-50 border border-rose-300 p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-black text-rose-800">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>تم إيقاف حساب المطعم مؤقتاً</span>
                    </div>
                    <p className="text-[11px] text-[#111111] leading-relaxed">
                      <strong>سبب الإيقاف:</strong>{' '}
                      {rest.reviewNote || 'مخالفة تشغيلية أو مراجعة مستندات مطلوبة.'}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href="mailto:support@basit.eg?subject=BASIT%20ZERO%20Account%20Review"
                        className="min-h-[36px] px-3 rounded-xl bg-rose-600 text-white text-[11px] font-black inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>التواصل مع الدعم الفني</span>
                      </a>
                      <a
                        href="tel:+201000000000"
                        className="min-h-[36px] px-3 rounded-xl bg-white border border-rose-300 text-rose-800 text-[11px] font-black inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>خط دعم المطاعم</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  rest.reviewNote && (
                    <div className="text-[11px] text-[#111111] bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 rounded-xl flex items-start gap-1.5">
                      {rest.verificationStatus === 'approved' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      ) : rest.verificationStatus === 'rejected' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-700 shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-[#68005F] shrink-0 mt-0.5" />
                      )}
                      <span>{rest.reviewNote}</span>
                    </div>
                  )
                )}

                {rest.verificationStatus === 'approved' && (
                  <button
                    type="button"
                    onClick={() => onOpenPortal(rest.restaurantId)}
                    className="min-h-[40px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                  >
                    فتح لوحة تحكم المطعم
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 10-Step Interactive Registration Wizard */}
      {showNewWizard && (
        <form
          ref={registerFormRef}
          onSubmit={handleSubmit}
          className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-4 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-[#68005F]">
              <Store className="w-4 h-4 shrink-0" />
              <span>تسجيل مطعم جديد في BASIT ZERO</span>
            </div>
            <span className="text-[11px] font-black text-[#68005F] tabular-nums">
              الخطوة {draft.step} / 10
            </span>
          </div>

          {/* Progress Bar + Current Step Heading */}
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[#FFFFFF] border border-[#D000A8]/18 overflow-hidden">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#68005F,#D000A8,#F5B335)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-black text-[#111111]">
              <span>{draft.step}. {STEP_TITLES[draft.step - 1]}</span>
              <span className="text-[#68005F] tabular-nums">{progressPct}%</span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {STEP_TITLES.map((title, i) => {
                const n = i + 1;
                const active = n === draft.step;
                const completed = n < draft.step;
                return (
                  <button
                    key={n}
                    type="button"
                    title={title}
                    onClick={() => goStep(n)}
                    className={`h-9 sm:h-7 rounded-lg text-[11px] sm:text-[10px] font-black cursor-pointer transition-colors border ${
                      active
                        ? 'basit-glass-btn-primary text-white border-[#D000A8]/30'
                        : completed
                          ? 'bg-[#68005F] text-white border-[#68005F]'
                          : 'bg-[#FFFFFF] text-[#111111] border-[#D000A8]/20'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          {!isAuthenticated && (
            <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/22 text-xs font-bold text-[#111111] flex items-center justify-between gap-2">
              <span>بياناتك محفوظة محلياً، وسجّل الدخول بحساب باسط لإرسال الطلب.</span>
              <button
                type="button"
                onClick={onRequireAuth}
                className="px-3 py-1.5 rounded-lg basit-glass-btn-primary text-white text-[11px] font-black cursor-pointer shrink-0"
              >
                دخول
              </button>
            </div>
          )}

          {/* STEP 1: اسم المطعم أو المطبخ */}
          {draft.step === 1 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                الاسم التجاري للمطعم أو المطبخ (عربي) *
              </label>
              <input
                type="text"
                required
                value={draft.nameAr}
                onChange={(e) => updateDraft('nameAr', e.target.value)}
                placeholder="مثال: مطبخ ومشويات الأصيل"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <label className="block text-[11px] font-bold text-[#111111]">
                الاسم بالإنجليزية (اختياري)
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.nameEn}
                onChange={(e) => updateDraft('nameEn', e.target.value)}
                placeholder="e.g. Al-Aseel Grill Kitchen"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 2: اسم المسؤول */}
          {draft.step === 2 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                اسم المالك أو المدير المسؤول *
              </label>
              <input
                type="text"
                required
                value={draft.ownerName}
                onChange={(e) => updateDraft('ownerName', e.target.value)}
                placeholder="الاسم الثلاثي للمسؤول"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <label className="block text-[11px] font-bold text-[#111111]">
                البريد الإلكتروني الرسمي للإدارة والتقارير *
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={draft.email}
                onChange={(e) => updateDraft('email', e.target.value)}
                placeholder="owner@restaurant.eg"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 3: رقم التواصل */}
          {draft.step === 3 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                رقم الهاتف المباشر لاستقبال طلبات العملاء والتشغيل *
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={draft.contactPhone}
                onChange={(e) => updateDraft('contactPhone', e.target.value)}
                placeholder="010XXXXXXXX"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 4: عنوان المطعم */}
          {draft.step === 4 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                المدينة / المحافظة *
              </label>
              <input
                type="text"
                required
                value={draft.city}
                onChange={(e) => updateDraft('city', e.target.value)}
                placeholder="القاهرة / الجيزة / الإسكندرية..."
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <label className="block text-[11px] font-bold text-[#111111]">
                العنوان التفصيلي للمقر الرئيسي *
              </label>
              <input
                type="text"
                required
                value={draft.addressAr}
                onChange={(e) => updateDraft('addressAr', e.target.value)}
                placeholder="الشارع، رقم العقار، المنطقة..."
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 5: نوع النشاط */}
          {draft.step === 5 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                تصنيف النشاط ونوع المطبخ *
              </label>
              <input
                type="text"
                required
                value={draft.cuisineCategory}
                onChange={(e) => updateDraft('cuisineCategory', e.target.value)}
                placeholder="مشويات، مأكولات بحرية، أكل بيتي، حلويات..."
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <label className="block text-[11px] font-bold text-[#111111]">
                رقم السجل التجاري / الرخصة التشغيلية *
              </label>
              <input
                type="text"
                required
                value={draft.licenseRef}
                onChange={(e) => updateDraft('licenseRef', e.target.value)}
                placeholder="رقم السجل التجاري أو الرخصة"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 6: بيانات الفرع */}
          {draft.step === 6 && (
            <div className="space-y-2.5">
              <input
                type="text"
                required
                value={draft.branchNameAr}
                onChange={(e) => updateDraft('branchNameAr', e.target.value)}
                placeholder="اسم الفرع الأول (مثال: فرع مدينة نصر) *"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={draft.branchCity}
                  onChange={(e) => updateDraft('branchCity', e.target.value)}
                  placeholder="مدينة الفرع"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                />
                <input
                  type="tel"
                  dir="ltr"
                  value={draft.branchPhone}
                  onChange={(e) => updateDraft('branchPhone', e.target.value)}
                  placeholder="هاتف الفرع"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                />
              </div>
              <input
                type="text"
                value={draft.branchAddress}
                onChange={(e) => updateDraft('branchAddress', e.target.value)}
                placeholder="عنوان الفرع (اتركه فارغاً إذا كان نفس المقر الرئيسي)"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
            </div>
          )}

          {/* STEP 7: صور المطعم والوجبات */}
          {draft.step === 7 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-black text-[#68005F]">
                <ImageIcon className="w-4 h-4 text-[#68005F]" />
                <span>صورة شعار أو واجهة المطعم (رابط أو رفع من الجهاز)</span>
              </div>
              <input
                type="url"
                dir="ltr"
                value={draft.coverImageUrl}
                onChange={(e) => updateDraft('coverImageUrl', e.target.value)}
                placeholder="https://... (اختياري)"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <div className="flex items-center gap-2">
                <label className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#FFFFFF] border border-dashed border-[#D000A8]/45 text-[#68005F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer hover:border-[#68005F] transition-colors">
                  <ImageIcon className="w-4 h-4" />
                  <span>رفع صورة من الجهاز (يتم ضغطها تلقائياً)</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      if (!file.type.startsWith('image/')) {
                        onToast('يرجى اختيار ملف صورة صالح.');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        const img = new Image();
                        img.onload = () => {
                          const maxDim = 640;
                          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                          const canvas = document.createElement('canvas');
                          canvas.width = Math.max(1, Math.round(img.width * scale));
                          canvas.height = Math.max(1, Math.round(img.height * scale));
                          const ctx = canvas.getContext('2d');
                          if (!ctx) {
                            onToast('تعذر معالجة الصورة.');
                            return;
                          }
                          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                          const compressed = canvas.toDataURL('image/jpeg', 0.72);
                          if (compressed.length > 175_000) {
                            onToast('حجم الصورة كبير جداً بعد الضغط، اختر صورة أصغر.');
                            return;
                          }
                          updateDraft('coverImageUrl', compressed);
                          onToast('تم رفع وضغط صورة المطعم بنجاح.');
                        };
                        img.onerror = () => onToast('تعذر قراءة ملف الصورة.');
                        img.src = String(reader.result || '');
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {draft.coverImageUrl && (
                  <button
                    type="button"
                    onClick={() => updateDraft('coverImageUrl', '')}
                    className="min-h-[42px] px-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-black cursor-pointer"
                  >
                    حذف
                  </button>
                )}
              </div>
              {draft.coverImageUrl && (
                <img
                  src={draft.coverImageUrl}
                  alt="معاينة صورة المطعم"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 rounded-2xl object-cover border border-[#D000A8]/25"
                />
              )}
            </div>
          )}

          {/* STEP 8: أوقات العمل ومناطق التوصيل */}
          {draft.step === 8 && (
            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold text-[#111111]">
                ساعات العمل اليومية *
              </label>
              <input
                type="text"
                required
                value={draft.hoursText}
                onChange={(e) => updateDraft('hoursText', e.target.value)}
                placeholder="11:00 ص - 01:00 ص"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-black text-[#68005F]">
                  مناطق التوصيل وتكلفتها (توصيل المطعم)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft('zones', [
                      ...draft.zones,
                      { zoneNameAr: '', feeEGP: 25, minOrderEGP: 100, etaMinutes: 35 },
                    ])
                  }
                  className="text-[11px] font-black text-[#68005F] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة منطقة</span>
                </button>
              </div>
              {draft.zones.map((z, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_72px_72px_32px] gap-1.5 items-center">
                  <input
                    type="text"
                    value={z.zoneNameAr}
                    onChange={(e) =>
                      updateDraft(
                        'zones',
                        draft.zones.map((row, i) => (i === idx ? { ...row, zoneNameAr: e.target.value } : row))
                      )
                    }
                    placeholder="المنطقة"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={z.feeEGP}
                    onChange={(e) =>
                      updateDraft(
                        'zones',
                        draft.zones.map((row, i) => (i === idx ? { ...row, feeEGP: Number(e.target.value) } : row))
                      )
                    }
                    placeholder="توصيل"
                    className="min-h-[40px] px-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={z.minOrderEGP}
                    onChange={(e) =>
                      updateDraft(
                        'zones',
                        draft.zones.map((row, i) =>
                          i === idx ? { ...row, minOrderEGP: Number(e.target.value) } : row
                        )
                      )
                    }
                    placeholder="أدنى"
                    className="min-h-[40px] px-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      draft.zones.length > 1 &&
                      updateDraft(
                        'zones',
                        draft.zones.filter((_, i) => i !== idx)
                      )
                    }
                    className="h-9 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* STEP 9: بيانات المنيو */}
          {draft.step === 9 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-[#68005F]">
                  أصناف المنيو الأساسية
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft('menuDrafts', [
                      ...draft.menuDrafts,
                      { categoryNameAr: 'أطباق رئيسية', nameAr: '', descriptionAr: '', imageUrl: '', priceEGP: 120 },
                    ])
                  }
                  className="text-[11px] font-black text-[#68005F] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة صنف</span>
                </button>
              </div>
              {draft.menuDrafts.map((m, idx) => (
                <div key={idx} className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 space-y-1.5">
                  <div className="grid grid-cols-[1fr_84px_32px] gap-1.5 items-center">
                    <input
                      type="text"
                      value={m.nameAr}
                      onChange={(e) =>
                        updateDraft(
                          'menuDrafts',
                          draft.menuDrafts.map((row, i) => (i === idx ? { ...row, nameAr: e.target.value } : row))
                        )
                      }
                      placeholder="اسم الوجبة"
                      className="min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                    />
                    <input
                      type="number"
                      min={1}
                      value={m.priceEGP}
                      onChange={(e) =>
                        updateDraft(
                          'menuDrafts',
                          draft.menuDrafts.map((row, i) =>
                            i === idx ? { ...row, priceEGP: Number(e.target.value) } : row
                          )
                        )
                      }
                      placeholder="السعر"
                      className="min-h-[38px] px-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (draft.menuDrafts.length <= 1) {
                          updateDraft('menuDrafts', [
                            { categoryNameAr: 'أطباق رئيسية', nameAr: '', descriptionAr: '', imageUrl: '', priceEGP: 120 },
                          ]);
                          return;
                        }
                        updateDraft(
                          'menuDrafts',
                          draft.menuDrafts.filter((_, i) => i !== idx)
                        );
                      }}
                      className="h-9 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={m.categoryNameAr}
                      onChange={(e) =>
                        updateDraft(
                          'menuDrafts',
                          draft.menuDrafts.map((row, i) =>
                            i === idx ? { ...row, categoryNameAr: e.target.value } : row
                          )
                        )
                      }
                      placeholder="القسم (مثال: مشويات، مقبلات، حلويات)"
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-[11px] font-bold focus:outline-none focus:border-[#68005F]"
                    />
                    <input
                      type="text"
                      value={m.descriptionAr}
                      onChange={(e) =>
                        updateDraft(
                          'menuDrafts',
                          draft.menuDrafts.map((row, i) =>
                            i === idx ? { ...row, descriptionAr: e.target.value } : row
                          )
                        )
                      }
                      placeholder="وصف مختصر للصنف (اختياري)"
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-[11px] focus:outline-none focus:border-[#68005F]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 10: إرسال الطلب للمراجعة */}
          {draft.step === 10 && (
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 p-3.5 space-y-2 text-xs text-[#111111]">
              <div className="font-black text-[#68005F]">ملخص طلب الانضمام قبل الإرسال</div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A4A4A]">المطعم والنشاط</span>
                <span className="font-black">{draft.nameAr} · {draft.cuisineCategory}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A4A4A]">المسؤول والهاتف</span>
                <span className="font-black">{draft.ownerName} · {draft.contactPhone}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A4A4A]">العنوان والفرع</span>
                <span className="font-black">{draft.city} — {draft.branchNameAr}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A4A4A]">الترخيص</span>
                <span className="font-black">{draft.licenseRef}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A4A4A]">المناطق / الأصناف</span>
                <span className="font-black text-[#68005F]">
                  {draft.zones.filter((z) => z.zoneNameAr.trim()).length} مناطق ·{' '}
                  {draft.menuDrafts.filter((m) => m.nameAr.trim()).length} أصناف
                </span>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={draft.step <= 1}
              onClick={() => goStep(draft.step - 1)}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] hover:border-[#68005F] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>

            {draft.step < 10 ? (
              <button
                type="button"
                onClick={() => goStep(draft.step + 1)}
                className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>التالي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'جاري الإرسال...' : 'إرسال الطلب للمراجعة'}</span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
