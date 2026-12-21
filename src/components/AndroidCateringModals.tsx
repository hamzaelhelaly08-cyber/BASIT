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
  { ar: 'العاصمة الإدارية', en: 'New Administrative Capital' },
  { ar: 'مدينة بدر', en: 'Badr City' },
  { ar: 'مصانع مدينة بدر', en: 'Badr Industrial Zone' },
  { ar: 'الشروق', en: 'El Shorouk' },
  { ar: 'مدينتي', en: 'Madinaty' },
  { ar: 'أخرى (داخل مصر)', en: 'Other (Within Egypt)' },
];

const EVENT_TYPES = [
  { ar: 'مؤتمر / منتدى مؤسسي', en: 'Corporate Conference / Forum' },
  { ar: 'حفل زفاف / فرح', en: 'Wedding Reception' },
  { ar: 'عيد ميلاد / احتفال عائلي', en: 'Birthday / Family Celebration' },
  { ar: 'مناسبة خاصة / عزومة كبرى', en: 'Private Banquet / Grand Gathering' },
  { ar: 'افتتاح شركة / خط إنتاج', en: 'Company / Production Line Launch' },
];

const EMERGENCY_REASONS = [
  { ar: 'عطل أو توقف مفاجئ بمطبخ مركزي', en: 'Sudden Central Kitchen Outage' },
  { ar: 'اعتذار المورد الأساسي / عدم التوريد اليوم', en: 'Primary Supplier Cancellation Today' },
  { ar: 'وردية عمل إضافية عاجلة بالمصنع أو الموقع', en: 'Urgent Extra Factory / Site Shift' },
  { ar: 'حالة طوارئ أو التزام فوري للشركة / المستشفى', en: 'Immediate Corporate / Hospital Emergency' },
];

const NATIONWIDE_GOVERNORATES = [
  { ar: 'القاهرة الكبرى والعاصمة الإدارية', en: 'Greater Cairo & New Capital' },
  { ar: 'الجيزة والسادس من أكتوبر والشيخ زايد', en: 'Giza, 6th of October & Sheikh Zayed' },
  { ar: 'العاشر من رمضان والشرقية', en: '10th of Ramadan & Sharqia' },
  { ar: 'مدينة بدر والشروق والعبور', en: 'Badr City, Shorouk & Obour' },
  { ar: 'الإسكندرية وبرج العرب', en: 'Alexandria & Borg El Arab' },
  { ar: 'السويس والعين السخنة والبحر الأحمر', en: 'Suez, Ain Sokhna & Red Sea' },
  { ar: 'الدلتا (المنصورة / طنطا / المنوفية / كفر الشيخ)', en: 'Delta (Mansoura, Tanta, Monufia)' },
  { ar: 'مدن القناة (الإسماعيلية / بورسعيد / دمياط)', en: 'Canal Cities (Ismailia, Port Said, Damietta)' },
  { ar: 'الصعيد (المنيا / أسيوط / سوهاج / قنا / أسوان)', en: 'Upper Egypt (Minya, Asyut, Sohag, Aswan)' },
  { ar: 'موقع آخر داخل جمهورية مصر العربية', en: 'Other Location in Egypt' },
];

const EMERGENCY_DISPATCH_WINDOWS = [
  { ar: 'طوارئ قصوى — خلال ساعتين', en: 'Critical Emergency — Within 2 Hours' },
  { ar: 'عاجل جداً — خلال 4 ساعات اليوم', en: 'High Priority — Within 4 Hours Today' },
  { ar: 'تغطية الوردية المسائية اليوم', en: 'Evening Shift Coverage Today' },
  { ar: 'توريد بديل مبكر غداً صباحاً', en: 'Early Replacement Supply Tomorrow AM' },
];

const COURIER_VEHICLES = [
  { ar: 'دراجة نارية / سكوتر حراري', en: 'Thermal Motorcycle / Scooter' },
  { ar: 'سيارة ربع نقل / فان مبرد', en: 'Refrigerated Pickup / Van' },
  { ar: 'سيارة ملاكي لنقل بوكسات الشركات', en: 'Sedan for Corporate Meal Boxes' },
];

const PARTNER_CAPACITIES = [
  { ar: '500 - 1,500 وجبة يومياً', en: '500 - 1,500 meals / day' },
  { ar: '1,500 - 3,000 وجبة يومياً', en: '1,500 - 3,000 meals / day' },
  { ar: 'أكثر من 5,000 وجبة يومياً', en: '5,000+ meals / day' },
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
  const [area, setArea] = useState(COVERAGE_ZONES[2].ar);
  const [targetKitchen, setTargetKitchen] = useState(
    preselectedKitchenName || THREE_CENTRAL_KITCHENS[0].nameAr
  );
  const [selectedMenuTitle, setSelectedMenuTitle] = useState(EIGHT_CATERING_MENUS[0].titleAr);
  const [eventType, setEventType] = useState(EVENT_TYPES[0].ar);
  const [mealsOrGuests, setMealsOrGuests] = useState('100');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [includeTasting, setIncludeTasting] = useState(true);
  const [courierVehicle, setCourierVehicle] = useState(COURIER_VEHICLES[0].ar);
  const [partnerCapacity, setPartnerCapacity] = useState(PARTNER_CAPACITIES[1].ar);
  const [hasHaccpCert, setHasHaccpCert] = useState(true);
  const [emergencyReason, setEmergencyReason] = useState(EMERGENCY_REASONS[1].ar);
  const [emergencyGovernorate, setEmergencyGovernorate] = useState(NATIONWIDE_GOVERNORATES[0].ar);
  const [emergencyDispatchWindow, setEmergencyDispatchWindow] = useState(
    EMERGENCY_DISPATCH_WINDOWS[0].ar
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
        ? `الطاقة: ${partnerCapacity} | HACCP: ${hasHaccpCert ? 'معتمد' : 'قيد الاستخراج'} | توجيه الإدارة العليا`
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
      email: email.trim(),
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
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    });

    setSubmittedRef(refId);
  };

  return (
    <>
      {/* 1) Operational Action Sheet Modal */}
      {activeModal && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5"
        >
          <div className="w-full max-w-[406px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-[#D000A8]/25 text-[#111111] shadow-2xl">
            {/* Header */}
            <div className="sticky top-0 z-10 px-4 py-3.5 bg-[#FFFFFF] border-b border-[#D000A8]/18 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    activeModal === 'emergency_catering'
                      ? 'bg-rose-50 border border-rose-300 text-rose-600 shadow-xs'
                      : 'basit-icon-frame-3d text-[#68005F]'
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
                  <h3
                    className={`text-xs font-black leading-snug ${
                      activeModal === 'emergency_catering' ? 'text-rose-700' : 'text-[#68005F]'
                    }`}
                  >
                    {modalTitle}
                  </h3>
                  <p className="text-[10px] font-bold text-[#111111]">
                    {activeModal === 'emergency_catering'
                      ? isRtl
                        ? 'غرفة عمليات الطوارئ 24/7 — تغطية جميع أنحاء الجمهورية'
                        : '24/7 Emergency Catering Desk — Nationwide Coverage'
                      : activeModal === 'kitchen_partner_apply'
                        ? isRtl
                          ? 'مراجعة واعتماد الإدارة العليا — BASIT'
                          : 'Executive Review — BASIT'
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
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white hover:bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {submittedRef ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-black text-[#68005F]">
                    {isRtl ? 'تم تسجيل وإرسال الطلب بنجاح!' : 'Request Submitted Successfully!'}
                  </h4>
                  <p className="text-xs font-bold text-[#111111]">
                    {isRtl ? 'الرقم المرجعي للمتابعة:' : 'Tracking Reference:'}{' '}
                    <span dir="ltr" className="font-mono font-black text-[#68005F]">
                      {submittedRef}
                    </span>
                  </p>
                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="p-3 rounded-xl bg-white border border-[#D000A8]/22 text-[11px] font-bold text-[#68005F] flex items-center justify-center gap-1.5">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>
                        {isRtl
                          ? 'موجّه لإدارة الشراكات المركزية — BASIT'
                          : 'Routed to Executive Partner Desk — BASIT'}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onCloseModal}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                    >
                      {isRtl ? 'تم / إغلاق' : 'Done'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitModal} className="space-y-3 text-xs">
                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 text-[#111111] flex items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-black text-[#68005F] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#68005F]" />
                          <span>{isRtl ? 'قناة اعتماد المطابخ المركزية' : 'Central Kitchen Approval Channel'}</span>
                        </div>
                        <p className="text-[10px] font-bold text-[#111111]">
                          {isRtl ? 'مراجعة مباشرة من إدارة الجودة والتشغيل' : 'Direct Operations & Quality Desk Review'}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeModal === 'emergency_catering' && (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 space-y-2 text-[#111111]">
                      <div className="flex items-center gap-2 text-xs font-black text-rose-700">
                        <Zap className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>
                          {isRtl
                            ? 'تغطية فورية لاعتذار الموردين أو أعطال المطابخ المركزية أو الورديات الطارئة بكل المحافظات'
                            : 'Immediate backup supply for supplier no-shows, kitchen outages & extra shifts nationwide'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        <div>
                          <label className="block text-[11px] font-black text-[#111111] mb-1">
                            {isRtl ? 'سبب الحالة الطارئة *' : 'Emergency Reason *'}
                          </label>
                          <select
                            value={emergencyReason}
                            onChange={(e) => setEmergencyReason(e.target.value)}
                            className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-rose-300 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                          >
                            {EMERGENCY_REASONS.map((r) => (
                              <option key={r.ar} value={r.ar}>
                                {isRtl ? r.ar : r.en}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-black text-[#111111] mb-1">
                              {isRtl ? 'المحافظة (جميع أنحاء الجمهورية) *' : 'Governorate (Nationwide) *'}
                            </label>
                            <select
                              value={emergencyGovernorate}
                              onChange={(e) => setEmergencyGovernorate(e.target.value)}
                              className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-rose-300 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                            >
                              {NATIONWIDE_GOVERNORATES.map((gov) => (
                                <option key={gov.ar} value={gov.ar}>
                                  {isRtl ? gov.ar : gov.en}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-black text-[#111111] mb-1">
                              {isRtl ? 'سرعة التوريد المطلوبة *' : 'Required Dispatch Window *'}
                            </label>
                            <select
                              value={emergencyDispatchWindow}
                              onChange={(e) => setEmergencyDispatchWindow(e.target.value)}
                              className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-rose-300 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                            >
                              {EMERGENCY_DISPATCH_WINDOWS.map((win) => (
                                <option key={win.ar} value={win.ar}>
                                  {isRtl ? win.ar : win.en}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-black text-[#111111] mb-1">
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
                                    ? 'bg-rose-600 text-white border-rose-700'
                                    : 'bg-white text-[#111111] border-rose-300 hover:border-rose-500'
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
                            className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-rose-300 text-xs font-bold text-[#111111] tabular-nums focus:border-[#68005F] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-black text-[#111111] mb-1">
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
                        className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-[#111111] mb-1">
                        {isRtl ? 'اسم المسؤول / مقدم الطلب *' : 'Contact Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={isRtl ? 'الاسم الكامل' : 'Full name'}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-[#111111] mb-1">
                        {isRtl ? 'رقم الهاتف / الواتساب *' : 'Phone / WhatsApp *'}
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={`${countryObj.dialCode} 10XXXXXXXX`}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                      />
                    </div>

                    {activeModal !== 'emergency_catering' && (
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'منطقة الخدمة / النطاق' : 'Coverage Area'}
                        </label>
                        <select
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        >
                          {COVERAGE_ZONES.map((z) => (
                            <option key={z.ar} value={z.ar}>
                              {isRtl ? z.ar : z.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {activeModal === 'events_conference_quote' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'نوع المناسبة / الحفل' : 'Event Type'}
                        </label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        >
                          {EVENT_TYPES.map((ev) => (
                            <option key={ev.ar} value={ev.ar}>
                              {isRtl ? ev.ar : ev.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'عدد المدعوين / الوجبات المتوقع' : 'Estimated Guests'}
                        </label>
                        <input
                          type="number"
                          min="10"
                          value={mealsOrGuests}
                          onChange={(e) => setMealsOrGuests(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] tabular-nums focus:border-[#68005F] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {(activeModal === 'quote_tasting' || activeModal === 'client_supply_order') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'المطبخ المركزي' : 'Central Kitchen'}
                        </label>
                        <select
                          value={targetKitchen}
                          onChange={(e) => setTargetKitchen(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        >
                          {THREE_CENTRAL_KITCHENS.map((k) => (
                            <option key={k.id} value={isRtl ? k.nameAr : k.nameEn}>
                              {isRtl ? k.nameAr : k.nameEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'المنيو المطلوب (من الـ 8 منيوهات)' : 'Target Menu'}
                        </label>
                        <select
                          value={selectedMenuTitle}
                          onChange={(e) => setSelectedMenuTitle(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        >
                          {EIGHT_CATERING_MENUS.map((m) => (
                            <option key={m.id} value={isRtl ? m.titleAr : m.titleEn}>
                              {isRtl ? m.titleAr : m.titleEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'الكمية / عدد الوجبات' : 'Meals Quantity'}
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={mealsOrGuests}
                          onChange={(e) => setMealsOrGuests(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] tabular-nums focus:border-[#68005F] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'التاريخ المفضل للتست / التوريد' : 'Preferred Date'}
                        </label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {activeModal === 'quote_tasting' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/22 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeTasting}
                        onChange={(e) => setIncludeTasting(e.target.checked)}
                        className="w-4 h-4 accent-[#68005F]"
                      />
                      <span className="text-xs font-black text-[#111111]">
                        {isRtl
                          ? 'إدراج عينات تذوق (Tasting Box) مجاناً مع عرض السعر المعتمد'
                          : 'Include Free Tasting Box with Quotation'}
                      </span>
                    </label>
                  )}

                  {activeModal === 'courier_apply' && (
                    <div>
                      <label className="block text-[11px] font-black text-[#111111] mb-1">
                        {isRtl ? 'وسيلة التوصيل المتاحة' : 'Delivery Vehicle'}
                      </label>
                      <select
                        value={courierVehicle}
                        onChange={(e) => setCourierVehicle(e.target.value)}
                        className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                      >
                        {COURIER_VEHICLES.map((v) => (
                          <option key={v.ar} value={v.ar}>
                            {isRtl ? v.ar : v.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {activeModal === 'kitchen_partner_apply' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-black text-[#111111] mb-1">
                          {isRtl ? 'الطاقة الإنتاجية اليومية' : 'Daily Capacity'}
                        </label>
                        <select
                          value={partnerCapacity}
                          onChange={(e) => setPartnerCapacity(e.target.value)}
                          className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] focus:border-[#68005F] focus:outline-none"
                        >
                          {PARTNER_CAPACITIES.map((cap) => (
                            <option key={cap.ar} value={cap.ar}>
                              {isRtl ? cap.ar : cap.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-end">
                        <label className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/22 flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={hasHaccpCert}
                            onChange={(e) => setHasHaccpCert(e.target.checked)}
                            className="w-4 h-4 accent-[#68005F]"
                          />
                          <span className="text-[11px] font-black text-[#111111]">
                            {isRtl ? 'مرخص سلامة الغذاء / HACCP' : 'Food Safety / HACCP Certified'}
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-black text-[#111111] mb-1">
                      {isRtl ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-[#111111] mb-1">
                      {isRtl ? 'ملاحظات إضافية' : 'Notes'}
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isRtl ? 'أضف أي تفاصيل عن المنيو أو الورديات أو مواعيد التسليم...' : 'Additional requirements...'
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:border-[#68005F] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`min-h-[48px] w-full rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] ${
                      activeModal === 'emergency_catering'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'basit-glass-btn-primary text-white'
                    }`}
                  >
                    {activeModal === 'emergency_catering' ? (
                      <>
                        <Siren className="w-4 h-4" />
                        <span>
                          {isRtl
                            ? 'تفعيل طلب وجبات الطوارئ فوراً'
                            : 'Dispatch Emergency Meals Now'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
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
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5"
        >
          <div className="w-full max-w-[406px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-[#D000A8]/25 text-[#111111] shadow-2xl">
            <div className="relative h-44 w-full overflow-hidden bg-[#FFFFFF]">
              <img
                src={selectedMenu.imageUrl}
                alt={isRtl ? selectedMenu.titleAr : selectedMenu.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onCloseMenu}
                aria-label={isRtl ? 'إغلاق المنيو' : 'Close menu'}
                className="absolute top-3 end-3 min-h-[44px] min-w-[44px] rounded-full bg-white/95 border border-[#D000A8]/30 text-[#68005F] flex items-center justify-center cursor-pointer shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 pt-3.5 pb-2 border-b border-[#D000A8]/15 bg-white">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black mb-1">
                #{selectedMenu.order} · {isRtl ? selectedMenu.clientTierNoteAr : selectedMenu.clientTierNoteEn}
              </span>
              <h3 className="text-base font-black text-[#68005F]">
                {isRtl ? selectedMenu.titleAr : selectedMenu.titleEn}
              </h3>
            </div>

            <div className="p-4 space-y-4">
              {isGuestMode && (
                <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-[#111111]">
                    <Lock className="w-4 h-4 text-[#68005F] shrink-0" />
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
                      className="min-h-[44px] px-3 py-1.5 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black shrink-0 cursor-pointer"
                    >
                      {isRtl ? 'تسجيل' : 'Register'}
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-black text-[#68005F]">
                  {isRtl ? 'مكونات وبنود المنيو المعتمدة:' : 'Approved Menu Highlights:'}
                </h4>
                {(isRtl ? selectedMenu.sampleDishesAr : selectedMenu.sampleDishesEn).map((dish, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/18 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UtensilsCrossed className="w-4 h-4 text-[#68005F] shrink-0" />
                      <span className="text-xs font-extrabold text-[#111111] leading-snug">
                        {dish}
                      </span>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white text-[10px] font-black text-[#68005F] border border-[#D000A8]/25">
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
                  className="min-h-[46px] px-3 rounded-2xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{isRtl ? 'طلب عرض سعر' : 'Select for Quote'}</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseMenu}
                  className="min-h-[46px] px-3 rounded-2xl bg-white hover:bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/25 text-xs font-black cursor-pointer"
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
