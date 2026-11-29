import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  FileText,
  ChefHat,
  Truck,
  PartyPopper,
  ClipboardList,
  ShieldCheck,
  UtensilsCrossed,
  Sparkles,
  Mail,
  Lock,
  Siren,
  Zap,
  MapPin,
} from 'lucide-react';
import {
  CountryCode,
  LanguageCode,
  OrganizedCateringMenu,
  SUPPORTED_COUNTRIES,
  THREE_CENTRAL_KITCHENS,
  EIGHT_CATERING_MENUS,
} from '../data/phase1Data';
import type { Phase1RfqSubmission } from './Phase1ServicesHub';

export type AndroidModalType =
  | 'emergency_catering'
  | 'quote_tasting'
  | 'events_conference_quote'
  | 'client_supply_order'
  | 'courier_apply'
  | 'kitchen_partner_apply'
  | null;

interface AndroidCateringModalsProps {
  lang: LanguageCode;
  country: CountryCode;
  activeModal: AndroidModalType;
  selectedMenu: OrganizedCateringMenu | null;
  preselectedKitchenName?: string;
  isGuestMode: boolean;
  onCloseModal: () => void;
  onCloseMenu: () => void;
  onSubmitRfq: (rfq: Phase1RfqSubmission) => void;
  onOpenAuthGate?: () => void;
  onShowToast?: (msg: string) => void;
}

const COVERAGE_ZONES = [
  'العاصمة الإدارية',
  'مدينة بدر',
  'مصانع مدينة بدر',
  'الشروق',
  'مدينتي',
  'أخرى (داخل مصر)',
];

const EVENT_TYPES_AR = [
  'مؤتمر / منتدى مؤسسي',
  'حفل زفاف / فرح',
  'عيد ميلاد / احتفال عائلي',
  'مناسبة خاصة / عزومة كبرى',
  'افتتاح شركة / خط إنتاج',
];

const EMERGENCY_REASONS_AR = [
  'عطل أو توقف مفاجئ بمطبخ مركزي',
  'اعتذار المورد الأساسي / عدم التوريد اليوم',
  'وردية عمل إضافية عاجلة بالمصنع أو الموقع',
  'حالة طوارئ أو التزام فوري للشركة / المستشفى',
];

const NATIONWIDE_GOVERNORATES_AR = [
  'القاهرة الكبرى والعاصمة الإدارية',
  'الجيزة والسادس من أكتوبر والشيخ زايد',
  'العاشر من رمضان والشرقية',
  'مدينة بدر والشروق والعبور',
  'الإسكندرية وبرج العرب',
  'السويس والعين السخنة والبحر الأحمر',
  'الدلتا (المنصورة / طنطا / المنوفية / كفر الشيخ)',
  'مدن القناة (الإسماعيلية / بورسعيد / دمياط)',
  'الصعيد (المنيا / أسيوط / سوهاج / قنا / أسوان)',
  'موقع آخر داخل جمهورية مصر العربية',
];

const EMERGENCY_DISPATCH_WINDOWS_AR = [
  'طوارئ قصوى — خلال ساعتين',
  'عاجل جداً — خلال 4 ساعات اليوم',
  'تغطية الوردية المسائية اليوم',
  'توريد بديل مبكر غداً صباحاً',
];

export const AndroidCateringModals: React.FC<AndroidCateringModalsProps> = ({
  lang,
  country,
  activeModal,
  selectedMenu,
  preselectedKitchenName,
  isGuestMode,
  onCloseModal,
  onCloseMenu,
  onSubmitRfq,
  onOpenAuthGate,
  onShowToast,
}) => {
  const isRtl = lang === 'ar';
  const countryObj = SUPPORTED_COUNTRIES.find((c) => c.code === country) || SUPPORTED_COUNTRIES[0];

  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState(COVERAGE_ZONES[2]);
  const [targetKitchen, setTargetKitchen] = useState(
    preselectedKitchenName || THREE_CENTRAL_KITCHENS[0].nameAr
  );
  const [selectedMenuTitle, setSelectedMenuTitle] = useState(EIGHT_CATERING_MENUS[0].titleAr);
  const [eventType, setEventType] = useState(EVENT_TYPES_AR[0]);
  const [mealsOrGuests, setMealsOrGuests] = useState('100');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [includeTasting, setIncludeTasting] = useState(true);
  const [courierVehicle, setCourierVehicle] = useState('دراجة نارية / سكوتر حراري');
  const [partnerCapacity, setPartnerCapacity] = useState('1,500 - 3,000 وجبة يومياً');
  const [hasHaccpCert, setHasHaccpCert] = useState(true);
  const [emergencyReason, setEmergencyReason] = useState(EMERGENCY_REASONS_AR[1]);
  const [emergencyGovernorate, setEmergencyGovernorate] = useState(NATIONWIDE_GOVERNORATES_AR[0]);
  const [emergencyDispatchWindow, setEmergencyDispatchWindow] = useState(
    EMERGENCY_DISPATCH_WINDOWS_AR[0]
  );
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedKitchenName) {
      setTargetKitchen(preselectedKitchenName);
    }
    setSubmittedRef(null);
  }, [activeModal, preselectedKitchenName]);

  const modalTitle = (() => {
    if (activeModal === 'emergency_catering') {
      return isRtl
        ? 'وجبات الطوارئ والحالة الطارئة للشركات'
        : 'Corporate & Factory Emergency Meals Dispatch';
    }
    if (activeModal === 'quote_tasting') {
      return isRtl ? 'طلب عرض سعر وتست (تذوق)' : 'Request Quote & Tasting';
    }
    if (activeModal === 'events_conference_quote') {
      return isRtl
        ? 'عروض أسعار المؤتمرات والحفلات وأعياد الميلاد والمناسبات والأفراح'
        : 'Conferences, Weddings & Events Quotations';
    }
    if (activeModal === 'client_supply_order') {
      return isRtl ? 'طلبات العملاء والتوريد اليومي' : 'Client Supply Order';
    }
    if (activeModal === 'courier_apply') {
      return isRtl ? 'الانضمام كمندوب توصيل (باسط)' : 'Join as BASIT Courier';
    }
    if (activeModal === 'kitchen_partner_apply') {
      return isRtl
        ? 'الانضمام كمطبخ مركزي / شريك بمطبخ مركزي'
        : 'Join as Central Kitchen / Partner';
    }
    return '';
  })();

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || phone.trim().length < 6) {
      onShowToast?.(
        isRtl
          ? 'يرجى كتابة الاسم ورقم الهاتف الصحيح.'
          : 'Please enter a valid contact name and phone.'
      );
      return;
    }

    const uniqueFour = Math.floor(1000 + Math.random() * 9000);
    const refId =
      activeModal === 'emergency_catering'
        ? `EMG-2026-${uniqueFour}`
        : activeModal === 'kitchen_partner_apply'
          ? `KTC-2026-${uniqueFour}`
          : activeModal === 'quote_tasting'
            ? `TST-2026-${uniqueFour}`
            : `QT-2026-${uniqueFour}`;

    const extraNotesParts = [
      activeModal === 'emergency_catering'
        ? `حالة طوارئ: ${emergencyReason} | المحافظة: ${emergencyGovernorate} | التوقيت المطلوب: ${emergencyDispatchWindow}`
        : `${isRtl ? 'النطاق' : 'Zone'}: ${area}`,
      activeModal === 'events_conference_quote'
        ? `${isRtl ? 'المناسبة' : 'Event'}: ${eventType} · ${preferredDate}`
        : activeModal !== 'emergency_catering'
          ? `${isRtl ? 'التاريخ' : 'Date'}: ${preferredDate}`
          : '',
      activeModal === 'quote_tasting'
        ? `${isRtl ? 'طلب تست' : 'Tasting'}: ${includeTasting ? (isRtl ? 'نعم' : 'Yes') : isRtl ? 'لا' : 'No'}`
        : '',
      activeModal === 'courier_apply' ? `${isRtl ? 'المركبة' : 'Vehicle'}: ${courierVehicle}` : '',
      activeModal === 'kitchen_partner_apply'
        ? `الطاقة: ${partnerCapacity} | HACCP: ${hasHaccpCert ? 'معتمد' : 'قيد الاستخراج'} | توجيه الإدارة: hamzaelhelaly08@gmail.com`
        : '',
      notes.trim(),
    ].filter(Boolean);

    onSubmitRfq({
      id: refId,
      type: activeModal === 'kitchen_partner_apply' ? 'join_kitchen' : 'quotation',
      organizationOrKitchenName:
        orgName.trim() || contactName.trim() || modalTitle,
      contactName: contactName.trim(),
      country,
      dialCode: countryObj.dialCode,
      phone: phone.trim(),
      email:
        activeModal === 'kitchen_partner_apply'
          ? email.trim() || 'hamzaelhelaly08@gmail.com'
          : email.trim(),
      serviceCategory:
        activeModal === 'emergency_catering'
          ? `وجبات طوارئ (${emergencyReason})`
          : activeModal === 'events_conference_quote'
            ? eventType
            : activeModal === 'courier_apply'
              ? 'مندوب توصيل'
              : activeModal === 'kitchen_partner_apply'
                ? 'شريك مطبخ مركزي'
                : selectedMenuTitle,
      targetKitchen:
        activeModal === 'emergency_catering'
          ? `أقرب مطبخ طوارئ — ${emergencyGovernorate}`
          : targetKitchen,
      estimatedMealsPerDay: mealsOrGuests || '100',
      notes: extraNotesParts.join(' · '),
      status: 'جديد',
      createdAt: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    });

    setSubmittedRef(refId);
  };

  return (
    <>
      {/* 1) Operational Action Sheet Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-[#1A052E]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5">
          <div className="w-full max-w-[406px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FFFDF7] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] shadow-2xl">
            {/* Header */}
            <div
              className={`sticky top-0 z-10 px-4 py-3.5 border-b border-[rgba(212,175,55,0.4)] text-[#FFFFFF] flex items-center justify-between gap-2 ${
                activeModal === 'emergency_catering'
                  ? 'bg-[linear-gradient(135deg,#991B1B,#7F1D1D,#240046)]'
                  : 'bg-[linear-gradient(135deg,#240046,#4B148C,#1A052E)]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    activeModal === 'emergency_catering'
                      ? 'bg-[#FFE875] text-[#991B1B] shadow-md'
                      : 'bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046]'
                  }`}
                >
                  {activeModal === 'emergency_catering' ? (
                    <Siren className="w-5 h-5" />
                  ) : activeModal === 'events_conference_quote' ? (
                    <PartyPopper className="w-5 h-5" />
                  ) : activeModal === 'courier_apply' ? (
                    <Truck className="w-5 h-5" />
                  ) : activeModal === 'kitchen_partner_apply' ? (
                    <ChefHat className="w-5 h-5" />
                  ) : activeModal === 'client_supply_order' ? (
                    <ClipboardList className="w-5 h-5" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-black text-[#FFFFFF] leading-snug">
                    {modalTitle}
                  </h3>
                  <p className="text-[10px] font-bold text-[#FFE875]">
                    {activeModal === 'emergency_catering'
                      ? isRtl
                        ? 'غرفة عمليات الطوارئ 24/7 — تغطية جميع أنحاء الجمهورية'
                        : '24/7 Emergency Catering Desk — Nationwide Coverage'
                      : activeModal === 'kitchen_partner_apply'
                        ? isRtl
                          ? 'مراجعة واعتماد الإدارة العليا: hamzaelhelaly08@gmail.com'
                          : 'Executive Review: hamzaelhelaly08@gmail.com'
                        : isRtl
                          ? 'استجابة سريعة من تشغيل باسط | BASIT'
                          : 'Fast BASIT Operations Desk'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-[#FFFFFF]" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {submittedRef ? (
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-700/60 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="text-base font-black text-[#292333] dark:text-white">
                    {isRtl ? 'تم تسجيل وإرسال الطلب بنجاح!' : 'Request Submitted Successfully!'}
                  </h4>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {isRtl ? 'الرقم المرجعي للمتابعة:' : 'Tracking Reference:'}{' '}
                    <span dir="ltr" className="font-mono font-black text-[#62339A] dark:text-[#FFC928]">
                      {submittedRef}
                    </span>
                  </p>
                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="p-3 rounded-xl bg-white dark:bg-[#1F172F] border border-[#62339A]/20 text-[11px] font-bold text-[#4A2378] dark:text-[#FFC928] flex items-center justify-center gap-1.5">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>
                        {isRtl
                          ? 'موجّه لإدارة الشراكات: hamzaelhelaly08@gmail.com'
                          : 'Routed to Executive Partner Desk: hamzaelhelaly08@gmail.com'}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onCloseModal}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFC928] text-[#22093A] text-xs font-black cursor-pointer"
                    >
                      {isRtl ? 'تم / إغلاق' : 'Done'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitModal} className="space-y-3 text-xs">
                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="p-3 rounded-2xl bg-[linear-gradient(135deg,#240046,#4B148C)] border border-[rgba(212,175,55,0.45)] text-[#FFFFFF] flex items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-black text-[#FFE875] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#FFE875]" />
                          <span>{isRtl ? 'قناة اعتماد المطابخ المركزية' : 'Central Kitchen Approval Channel'}</span>
                        </div>
                        <p className="text-[10px] font-bold text-[#FFFDF7]/90" dir="ltr">
                          hamzaelhelaly08@gmail.com
                        </p>
                      </div>
                    </div>
                  )}

                  {activeModal === 'emergency_catering' && (
                    <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-700/70 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-black text-red-800 dark:text-red-200">
                        <Zap className="w-4 h-4 text-red-600 dark:text-amber-300 shrink-0" />
                        <span>
                          {isRtl
                            ? 'تغطية فورية لاعتذار الموردين أو أعطال المطابخ المركزية أو الورديات الطارئة بكل المحافظات'
                            : 'Immediate backup supply for supplier no-shows, kitchen outages & extra shifts nationwide'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div>
                          <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                            {isRtl ? 'سبب الحالة الطارئة *' : 'Emergency Reason *'}
                          </label>
                          <select
                            value={emergencyReason}
                            onChange={(e) => setEmergencyReason(e.target.value)}
                            className="min-h-[44px] w-full px-3 rounded-xl bg-white dark:bg-[#221836] border border-red-300 dark:border-red-700/60 text-xs font-bold text-[#292333] dark:text-white"
                          >
                            {EMERGENCY_REASONS_AR.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                              {isRtl ? 'المحافظة (جميع أنحاء الجمهورية) *' : 'Governorate (Nationwide) *'}
                            </label>
                            <select
                              value={emergencyGovernorate}
                              onChange={(e) => setEmergencyGovernorate(e.target.value)}
                              className="min-h-[44px] w-full px-3 rounded-xl bg-white dark:bg-[#221836] border border-red-300 dark:border-red-700/60 text-xs font-bold text-[#292333] dark:text-white"
                            >
                              {NATIONWIDE_GOVERNORATES_AR.map((gov) => (
                                <option key={gov} value={gov}>
                                  {gov}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                              {isRtl ? 'سرعة التوريد المطلوبة *' : 'Required Dispatch Window *'}
                            </label>
                            <select
                              value={emergencyDispatchWindow}
                              onChange={(e) => setEmergencyDispatchWindow(e.target.value)}
                              className="min-h-[44px] w-full px-3 rounded-xl bg-white dark:bg-[#221836] border border-red-300 dark:border-red-700/60 text-xs font-bold text-[#292333] dark:text-white"
                            >
                              {EMERGENCY_DISPATCH_WINDOWS_AR.map((win) => (
                                <option key={win} value={win}>
                                  {win}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                            {isRtl ? 'عدد الوجبات الطارئة المطلوبة *' : 'Emergency Meals Quantity *'}
                          </label>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                            {['100', '250', '500', '1000'].map((qtyPreset) => (
                              <button
                                key={qtyPreset}
                                type="button"
                                onClick={() => setMealsOrGuests(qtyPreset)}
                                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black tabular-nums cursor-pointer border transition-colors ${
                                  mealsOrGuests === qtyPreset
                                    ? 'bg-red-700 text-white border-red-700'
                                    : 'bg-white dark:bg-[#1A052E] text-[#240046] dark:text-white border-red-200 dark:border-red-800'
                                }`}
                              >
                                {qtyPreset} {isRtl ? 'وجبة' : 'meals'}
                              </button>
                            ))}
                          </div>
                          <input
                            type="number"
                            min="20"
                            value={mealsOrGuests}
                            onChange={(e) => setMealsOrGuests(e.target.value)}
                            className="min-h-[44px] w-full px-3 rounded-xl bg-white dark:bg-[#221836] border border-red-300 dark:border-red-700/60 text-xs font-bold text-[#292333] dark:text-white tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                        {activeModal === 'kitchen_partner_apply'
                          ? isRtl
                            ? 'اسم المطبخ المركزي *'
                            : 'Central Kitchen Name *'
                          : activeModal === 'courier_apply'
                            ? isRtl
                              ? 'المدينة / المحافظة *'
                              : 'City / Governorate *'
                            : isRtl
                              ? 'اسم المصنع / الشركة / الجهة *'
                              : 'Organization / Company *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder={
                          activeModal === 'kitchen_partner_apply'
                            ? isRtl
                              ? 'مثال: مطبخ النخبة المركزي'
                              : 'Kitchen brand name'
                            : isRtl
                              ? 'مثال: مصنع النساجون / شركة...'
                              : 'Company / Factory name'
                        }
                        className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white focus:border-[#62339A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                        {isRtl ? 'اسم المسؤول / مقدم الطلب *' : 'Contact Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={isRtl ? 'الاسم الكامل' : 'Full name'}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white focus:border-[#62339A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                        {isRtl ? 'رقم الهاتف / الواتساب *' : 'Phone / WhatsApp *'}
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={`${countryObj.dialCode} 10XXXXXXXX`}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white focus:border-[#62339A] focus:outline-none"
                      />
                    </div>

                    {activeModal !== 'emergency_catering' && (
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'منطقة الخدمة / النطاق' : 'Coverage Area'}
                        </label>
                        <select
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white focus:border-[#62339A] focus:outline-none"
                        >
                          {COVERAGE_ZONES.map((z) => (
                            <option key={z} value={z}>
                              {z}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {activeModal === 'events_conference_quote' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'نوع المناسبة / الحفل' : 'Event Type'}
                        </label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                        >
                          {EVENT_TYPES_AR.map((ev) => (
                            <option key={ev} value={ev}>
                              {ev}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'عدد المدعوين / الوجبات المتوقع' : 'Estimated Guests'}
                        </label>
                        <input
                          type="number"
                          min="10"
                          value={mealsOrGuests}
                          onChange={(e) => setMealsOrGuests(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white tabular-nums"
                        />
                      </div>
                    </div>
                  )}

                  {(activeModal === 'quote_tasting' || activeModal === 'client_supply_order') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'المطبخ المركزي' : 'Central Kitchen'}
                        </label>
                        <select
                          value={targetKitchen}
                          onChange={(e) => setTargetKitchen(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                        >
                          {THREE_CENTRAL_KITCHENS.map((k) => (
                            <option key={k.id} value={isRtl ? k.nameAr : k.nameEn}>
                              {isRtl ? k.nameAr : k.nameEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'المنيو المطلوب (من الـ 8 منيوهات)' : 'Target Menu'}
                        </label>
                        <select
                          value={selectedMenuTitle}
                          onChange={(e) => setSelectedMenuTitle(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                        >
                          {EIGHT_CATERING_MENUS.map((m) => (
                            <option key={m.id} value={isRtl ? m.titleAr : m.titleEn}>
                              {isRtl ? m.titleAr : m.titleEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'الكمية / عدد الوجبات' : 'Meals Quantity'}
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={mealsOrGuests}
                          onChange={(e) => setMealsOrGuests(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'التاريخ المفضل للتست / التوريد' : 'Preferred Date'}
                        </label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  {activeModal === 'quote_tasting' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F0FF] dark:bg-[#221836] border border-[#62339A]/25 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeTasting}
                        onChange={(e) => setIncludeTasting(e.target.checked)}
                        className="w-4 h-4 accent-[#62339A]"
                      />
                      <span className="text-xs font-black text-[#4A2378] dark:text-[#FFC928]">
                        {isRtl
                          ? 'إدراج عينات تذوق (Tasting Box) مجاناً مع عرض السعر المعتمد'
                          : 'Include Free Tasting Box with Quotation'}
                      </span>
                    </label>
                  )}

                  {activeModal === 'courier_apply' && (
                    <div>
                      <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                        {isRtl ? 'وسيلة التوصيل المتاحة' : 'Delivery Vehicle'}
                      </label>
                      <select
                        value={courierVehicle}
                        onChange={(e) => setCourierVehicle(e.target.value)}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                      >
                        <option value="دراجة نارية / سكوتر حراري">دراجة نارية / سكوتر حراري</option>
                        <option value="سيارة ربع نقل / فان مبرد">سيارة ربع نقل / فان مبرد</option>
                        <option value="سيارة ملاكي لنقل بوكسات الشركات">سيارة ملاكي لنقل بوكسات الشركات</option>
                      </select>
                    </div>
                  )}

                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                          {isRtl ? 'الطاقة الإنتاجية اليومية' : 'Daily Capacity'}
                        </label>
                        <select
                          value={partnerCapacity}
                          onChange={(e) => setPartnerCapacity(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                        >
                          <option value="500 - 1,500 وجبة يومياً">500 - 1,500 وجبة يومياً</option>
                          <option value="1,500 - 3,000 وجبة يومياً">1,500 - 3,000 وجبة يومياً</option>
                          <option value="أكثر من 5,000 وجبة يومياً">أكثر من 5,000 وجبة يومياً</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <label className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F0FF] dark:bg-[#221836] border border-[#62339A]/25 flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={hasHaccpCert}
                            onChange={(e) => setHasHaccpCert(e.target.checked)}
                            className="w-4 h-4 accent-[#62339A]"
                          />
                          <span className="text-[11px] font-black text-[#4A2378] dark:text-[#FFC928]">
                            {isRtl ? 'مرخص سلامة الغذاء / HACCP' : 'Food Safety / HACCP Certified'}
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                      {isRtl ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="min-h-[44px] w-full px-3 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-[#292333] dark:text-[#E2D9F3] mb-1">
                      {isRtl ? 'ملاحظات إضافية' : 'Notes'}
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isRtl ? 'أضف أي تفاصيل عن المنيو أو الورديات أو مواعيد التسليم...' : 'Additional requirements...'
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F7F5FA] dark:bg-[#221836] border border-[#E6E0F5] dark:border-[#62339A]/40 text-xs font-bold text-[#292333] dark:text-white focus:border-[#62339A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`min-h-[48px] w-full rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] ${
                      activeModal === 'emergency_catering'
                        ? 'bg-[linear-gradient(135deg,#DC2626,#991B1B)] text-white border border-[#FFE875]/60'
                        : 'bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046]'
                    }`}
                  >
                    {activeModal === 'emergency_catering' ? (
                      <>
                        <Siren className="w-4 h-4 text-[#FFE875]" />
                        <span>
                          {isRtl
                            ? 'تفعيل طلب وجبات الطوارئ فوراً'
                            : 'Dispatch Emergency Meals Now'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#240046]" />
                        <span>{isRtl ? 'إرسال الطلب الآن' : 'Submit Request'}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2) Menu Detail Sheet (Strictly hides meal prices when isGuestMode === true) */}
      {selectedMenu && (
        <div className="fixed inset-0 z-50 bg-[#1A052E]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5">
          <div className="w-full max-w-[406px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FFFDF7] dark:bg-[#240046] border border-[rgba(212,175,55,0.45)] shadow-2xl">
            <div className="relative h-44 w-full overflow-hidden bg-[#1A052E]">
              <img
                src={selectedMenu.imageUrl}
                alt={isRtl ? selectedMenu.titleAr : selectedMenu.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#1A052E,rgba(26,5,46,0.45),transparent)]" />
              <button
                type="button"
                onClick={onCloseMenu}
                aria-label={isRtl ? 'إغلاق المنيو' : 'Close menu'}
                className="absolute top-3 end-3 min-h-[44px] min-w-[44px] rounded-full bg-[#1A052E]/70 border border-[rgba(212,175,55,0.45)] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 inset-x-4 text-[#FFFFFF]">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[linear-gradient(135deg,#FFE875,#D4AF37)] text-[#240046] text-[10px] font-black mb-1">
                  #{selectedMenu.order} · {isRtl ? selectedMenu.clientTierNoteAr : selectedMenu.clientTierNoteEn}
                </span>
                <h3 className="text-base font-black text-[#FFFFFF]">
                  {isRtl ? selectedMenu.titleAr : selectedMenu.titleEn}
                </h3>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {isGuestMode && (
                <div className="p-3 rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.4)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-[#5A189A] dark:text-[#FFE875]">
                    <Lock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>
                      {isRtl
                        ? 'الأسعار مخفية للزوار — سجّل أو اطلب عرض سعر مخصص'
                        : 'Prices hidden for visitors — Register or request quote'}
                    </span>
                  </div>
                  {onOpenAuthGate && (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseMenu();
                        onOpenAuthGate();
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[linear-gradient(135deg,#5A189A,#4B148C)] text-[#FFFFFF] text-[11px] font-black shrink-0 cursor-pointer"
                    >
                      {isRtl ? 'تسجيل' : 'Register'}
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-black text-[#5A189A] dark:text-[#FFE875]">
                  {isRtl ? 'مكونات وبنود المنيو المعتمدة:' : 'Approved Menu Highlights:'}
                </h4>
                {(isRtl ? selectedMenu.sampleDishesAr : selectedMenu.sampleDishesEn).map((dish, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#1A052E] border border-[rgba(212,175,55,0.35)] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UtensilsCrossed className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <span className="text-xs font-extrabold text-[#240046] dark:text-[#FFFFFF] leading-snug">
                        {dish}
                      </span>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#FFFDF7] dark:bg-[#240046] text-[10px] font-black text-[#5A189A] dark:text-[#FFE875] border border-[rgba(212,175,55,0.35)]">
                      {isGuestMode
                        ? isRtl
                          ? 'اطلب عرض سعر'
                          : 'Quote Only'
                        : isRtl
                          ? 'تسعير التعاقد'
                          : 'Contract Rate'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMenuTitle(isRtl ? selectedMenu.titleAr : selectedMenu.titleEn);
                    onCloseMenu();
                    onShowToast?.(
                      isRtl
                        ? `تم تحديد "${selectedMenu.titleAr}" لطلب عرض السعر.`
                        : `Selected "${selectedMenu.titleEn}" for quotation.`
                    );
                  }}
                  className="min-h-[46px] px-3 rounded-2xl bg-[linear-gradient(135deg,#FFE875,#FACC15,#D4AF37)] text-[#240046] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{isRtl ? 'طلب عرض سعر' : 'Select for Quote'}</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseMenu}
                  className="min-h-[46px] px-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#1A052E] text-[#240046] dark:text-[#FFFDF7] border border-[rgba(212,175,55,0.4)] text-xs font-black cursor-pointer"
                >
                  {isRtl ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
