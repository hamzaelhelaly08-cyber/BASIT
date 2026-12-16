import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  ShoppingCart,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Plus,
  Minus,
  Trash2,
  Send,
  ShieldCheck,
  Globe,
  Calculator,
  Ship,
  Plane,
  Sprout,
  FileCheck2,
  Award,
  Sparkles,
  CheckCircle2,
  Calendar,
  MapPin,
  Package,
  CreditCard,
  Headset,
  Microscope,
  FileSpreadsheet,
} from 'lucide-react';
import type { Phase1RfqSubmission } from './Phase1ServicesHub';
import { submitClientRequestHybrid } from '../services/clientRequestFirestoreService';

export interface GreenNileHarvestExportViewProps {
  isRtl: boolean;
  onShowToast: (msg: string) => void;
  onBackHome: () => void;
  onOpenAccount?: () => void;
  onSubmittedRfq?: (req: Phase1RfqSubmission) => void;
  userDisplayName?: string;
  userEmail?: string;
}

type GnhServiceModalId =
  | 'rep'
  | 'assistant'
  | 'logistics'
  | 'agronomy'
  | 'packaging'
  | 'price_list'
  | 'documents'
  | 'egypt_export'
  | 'membership'
  | 'cart'
  | 'notifications'
  | null;

interface GnhCropProduct {
  id: string;
  titleAr: string;
  titleEn: string;
  hsCode: string;
  seasonAr: string;
  seasonEn: string;
  tempC: string;
  packSpecAr: string;
  packSpecEn: string;
  fobUsdPerTon: number;
  image: string;
}

interface GnhQuoteCartItem {
  cropId: string;
  titleAr: string;
  titleEn: string;
  tons: number;
  fobUsdPerTon: number;
  image: string;
}

const GNH_OFFICIAL_LOGO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png';

const GNH_PACKAGING_CATALOG: GnhCropProduct[] = [
  {
    id: 'gnh-strawberry',
    titleAr: 'فراولة مصرية فاخرة للتصدير (فريش / IQF)',
    titleEn: 'Egyptian Export Strawberries (Fresh / IQF)',
    hsCode: '0810.10.00',
    seasonAr: 'نوفمبر — مارس',
    seasonEn: 'Nov — Mar',
    tempC: '+0.5°C / -18°C IQF',
    packSpecAr: 'بانيت 250 جم / كرتون 2 كجم · بالتة مبردة',
    packSpecEn: '250g punnets / 2kg carton · Chilled Pallet',
    fobUsdPerTon: 1850,
    image: '/assets/aistudio/image_e211acb4.png',
  },
  {
    id: 'gnh-grapes',
    titleAr: 'عنب مصري تصدير (فليم / طومسون / سوبيريور)',
    titleEn: 'Egyptian Export Grapes (Flame / Thompson / Superior)',
    hsCode: '0806.10.00',
    seasonAr: 'مايو — أغسطس',
    seasonEn: 'May — Aug',
    tempC: '0.0°C — +1.0°C',
    packSpecAr: '5 كجم كرتون تصدير / بانيت 500 جم · GlobalG.A.P',
    packSpecEn: '5kg export carton / 500g punnets · GlobalG.A.P',
    fobUsdPerTon: 1480,
    image: '/assets/aistudio/Gemini_Generated_Image_u3s430u3s430u3s4_0e092ebb.jpg',
  },
  {
    id: 'gnh-watermelon',
    titleAr: 'بطيخ مصري تصدير (سكاتا / بذور قليلة)',
    titleEn: 'Egyptian Export Watermelon (Seedless / Scata)',
    hsCode: '0807.11.00',
    seasonAr: 'أبريل — يوليو',
    seasonEn: 'Apr — Jul',
    tempC: '+8.0°C — +10.0°C',
    packSpecAr: 'صناديق بينز 400 كجم أو كراتين 18 كجم',
    packSpecEn: '400kg Octabins or 18kg Heavy Cartons',
    fobUsdPerTon: 620,
    image: '/assets/aistudio/Gemini_Generated_Image_7wpk7i7wpk7i7wpk_1e177e4b.jpg',
  },
  {
    id: 'gnh-banana',
    titleAr: 'موز مصري فرز أول للتصدير',
    titleEn: 'Grade-A Egyptian Export Bananas',
    hsCode: '0803.90.00',
    seasonAr: 'أكتوبر — أبريل',
    seasonEn: 'Oct — Apr',
    tempC: '+13.5°C',
    packSpecAr: 'كرتون تصدير مبطن 18.14 كجم صافي',
    packSpecEn: '18.14kg Net Vacuum-Lined Export Carton',
    fobUsdPerTon: 790,
    image: '/assets/aistudio/image_97173bfc.png',
  },
  {
    id: 'gnh-corn',
    titleAr: 'ذرة حلوة مصرية للتصدير',
    titleEn: 'Egyptian Export Sweet Corn',
    hsCode: '0709.99.90',
    seasonAr: 'أبريل — نوفمبر',
    seasonEn: 'Apr — Nov',
    tempC: '+1.0°C',
    packSpecAr: 'عبوات 4 كجم مبردة بالثلج المائي (Hydro-cooled)',
    packSpecEn: '4kg Hydro-Cooled Export Trays',
    fobUsdPerTon: 940,
    image: '/assets/aistudio/Gemini_Generated_Image_vqv7srvqv7srvqv7_80520a68.jpg',
  },
  {
    id: 'gnh-citrus',
    titleAr: 'برتقال وموالح مصرية (بصرة / فالنسيا)',
    titleEn: 'Egyptian Export Citrus (Navel / Valencia)',
    hsCode: '0805.10.00',
    seasonAr: 'ديسمبر — يونيو',
    seasonEn: 'Dec — Jun',
    tempC: '+4.5°C — +6.0°C',
    packSpecAr: 'كرتون تلسكوبي 15 كجم · معايرة 48 إلى 105',
    packSpecEn: '15kg Telescopic Carton · Sizes 48 to 105',
    fobUsdPerTon: 580,
    image: '/assets/aistudio/Gemini_Generated_Image_jtb9e7jtb9e7jtb9_53f0d71c.jpg',
  },
  {
    id: 'gnh-broccoli',
    titleAr: 'بروكلي مصري تصدير مبرد',
    titleEn: 'Chilled Egyptian Export Broccoli',
    hsCode: '0704.10.00',
    seasonAr: 'نوفمبر — مارس',
    seasonEn: 'Nov — Mar',
    tempC: '+0.5°C',
    packSpecAr: 'صناديق فوم مبردة 6 كجم · تحاليل MRL أوروبية',
    packSpecEn: '6kg Iced Styrofoam Boxes · EU MRL Lab Tested',
    fobUsdPerTon: 1320,
    image: '/assets/aistudio/image_78b228a6.png',
  },
  {
    id: 'gnh-chili',
    titleAr: 'فلفل مصري ألوان وحار للتصدير',
    titleEn: 'Egyptian Export Chili & Bell Peppers',
    hsCode: '0709.60.10',
    seasonAr: 'طوال العام (بيوت محمية)',
    seasonEn: 'Year-Round (Greenhouse)',
    tempC: '+7.5°C',
    packSpecAr: 'كرتون 5 كجم فرز أوربي وأسواق الخليج',
    packSpecEn: '5kg EU & GCC Grade Cartons',
    fobUsdPerTon: 1180,
    image: '/assets/aistudio/Gemini_Generated_Image_7jqblc7jqblc7jqb_2722c240.jpg',
  },
  {
    id: 'gnh-lineup',
    titleAr: 'منظومة عبوات حصاد النيل الأخضر المتكاملة',
    titleEn: 'Green Nile Harvest Branded Packaging Lineup',
    hsCode: 'Mixed Container',
    seasonAr: 'تجهيز فوري طوال العام',
    seasonEn: 'Year-Round Dispatch',
    tempC: 'Custom Cold-Chain',
    packSpecAr: 'طباعة اسم المستورد + باركود التتبع + شهادة منشأ',
    packSpecEn: 'Private Label + Traceability QR + Origin Cert',
    fobUsdPerTon: 1250,
    image: '/assets/aistudio/Gemini_Generated_Image_dsvdspdsvdspdsvd_4a49afbc.jpg',
  },
];

const SEASONAL_EXPORT_CALENDAR = [
  { cropAr: 'الفراولة الفريش والمجمدة', cropEn: 'Fresh & IQF Strawberries', months: 'Nov – Mar', ports: 'Cairo Air / Alexandria' },
  { cropAr: 'الموالح والبرتقال فالنسيا', cropEn: 'Navel & Valencia Oranges', months: 'Dec – Jun', ports: 'Alexandria / Damietta' },
  { cropAr: 'العنب (فليم وطومسون)', cropEn: 'Grapes (Flame & Thompson)', months: 'May – Aug', ports: 'Port Said / Alexandria' },
  { cropAr: 'البطاطس والبصل التصديري', cropEn: 'Export Potatoes & Onions', months: 'Feb – Jul', ports: 'Damietta / Alexandria' },
  { cropAr: 'تمور سيوة والوادي الجديد', cropEn: 'Siwa & New Valley Dates', months: 'Year-Round', ports: 'Safaga / Alexandria' },
  { cropAr: 'الفلفل والخضار المحمي', cropEn: 'Greenhouse Peppers & Veg', months: 'Oct – May', ports: 'Cairo Air / Safaga' },
];

const DOCUMENT_BUNDLE_LIST = [
  { id: 'doc_mrl', ar: 'تحليل متبقيات المبيدات المعتمد (MRL Lab)', en: 'Accredited MRL Pesticide Lab Analysis' },
  { id: 'doc_phyto', ar: 'شهادة الصحة النباتية (الحجر الزراعي المصري)', en: 'Egyptian Phytosanitary Certificate' },
  { id: 'doc_origin', ar: 'شهادة المنشأ المعتمدة / EUR.1', en: 'Certificate of Origin / EUR.1' },
  { id: 'doc_coa', ar: 'شهادة التحليل والجودة والمطابقة (COA / SGS)', en: 'Certificate of Analysis & Pre-Shipment Inspection' },
  { id: 'doc_bl', ar: 'بوليصة الشحن البحري أو الجوي (B/L / AWB)', en: 'Ocean Bill of Lading / Air Waybill' },
  { id: 'doc_acid', ar: 'التسجيل الجمركي المسبق (ACID / Nafeza)', en: 'ACID / Nafeza Pre-Customs Filing' },
];

const DESTINATION_PORTS = [
  { id: 'rotterdam', nameAr: 'روتردام — هولندا (أوروبا)', nameEn: 'Rotterdam, NL (EU)', seaUsd: 2650, airUsdPerKg: 1.95, days: '8–10' },
  { id: 'jebel_ali', nameAr: 'جبل علي — الإمارات (الخليج)', nameEn: 'Jebel Ali, UAE (GCC)', seaUsd: 1950, airUsdPerKg: 1.45, days: '7–9' },
  { id: 'jeddah', nameAr: 'ميناء جدة الإسلامي — السعودية', nameEn: 'Jeddah Islamic Port, KSA', seaUsd: 1450, airUsdPerKg: 1.25, days: '3–4' },
  { id: 'london', nameAr: 'لندن جيتواي — المملكة المتحدة', nameEn: 'London Gateway, UK', seaUsd: 2850, airUsdPerKg: 2.05, days: '10–12' },
];

export const GreenNileHarvestExportView: React.FC<GreenNileHarvestExportViewProps> = ({
  isRtl,
  onShowToast,
  onBackHome,
  onOpenAccount,
  onSubmittedRfq,
  userDisplayName,
  userEmail,
}) => {
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [activeModal, setActiveModal] = useState<GnhServiceModalId>(null);
  const [priceSearch, setPriceSearch] = useState('');
  const [quoteCart, setQuoteCart] = useState<GnhQuoteCartItem[]>([]);

  // Assistant / Logistics interactive calculator states
  const [calcCropId, setCalcCropId] = useState<string>('gnh-citrus');
  const [calcDestId, setCalcDestId] = useState<string>('rotterdam');
  const [calcTons, setCalcTons] = useState<number>(24);
  const [calcIncoterm, setCalcIncoterm] = useState<'FOB' | 'CIF'>('CIF');
  const [calcMode, setCalcMode] = useState<'sea_reefer' | 'air_cold'>('sea_reefer');

  // Agronomy / Representative booking form states
  const [repForm, setRepForm] = useState({
    companyName: userDisplayName || '',
    contactName: userDisplayName || '',
    phone: '',
    email: userEmail || '',
    countryDest: '',
    governorate: 'النوبارية ومزارع الطريق الصحراوي',
    notes: '',
  });
  const [selectedDocs, setSelectedDocs] = useState<string[]>([
    'doc_mrl',
    'doc_phyto',
    'doc_origin',
    'doc_coa',
  ]);
  const [submittingRfq, setSubmittingRfq] = useState(false);

  const [membershipCardForm, setMembershipCardForm] = useState({
    holderName: userDisplayName || '',
    company: '',
    country: 'EG / EU / GCC',
    tier: 'GOLD EXPORTER',
  });
  const [issuedMemberCode] = useState('GNH-EXP-2026-841');

  useEffect(() => {
    if (userDisplayName) {
      setRepForm((prev) => ({
        ...prev,
        companyName: prev.companyName || userDisplayName,
        contactName: prev.contactName || userDisplayName,
      }));
      setMembershipCardForm((prev) => ({
        ...prev,
        holderName: prev.holderName || userDisplayName,
      }));
    }
    if (userEmail) {
      setRepForm((prev) => ({
        ...prev,
        email: prev.email || userEmail,
      }));
    }
  }, [userDisplayName, userEmail]);

  const selectedCalcCrop = useMemo(
    () => GNH_PACKAGING_CATALOG.find((c) => c.id === calcCropId) || GNH_PACKAGING_CATALOG[0],
    [calcCropId]
  );
  const selectedDest = useMemo(
    () => DESTINATION_PORTS.find((d) => d.id === calcDestId) || DESTINATION_PORTS[0],
    [calcDestId]
  );

  const estimatedExportBudget = useMemo(() => {
    const goodsFob = selectedCalcCrop.fobUsdPerTon * Math.max(1, calcTons);
    if (calcIncoterm === 'FOB') return goodsFob;
    const freight =
      calcMode === 'sea_reefer'
        ? Math.ceil(Math.max(1, calcTons) / 24) * selectedDest.seaUsd
        : Math.max(1, calcTons) * 1000 * selectedDest.airUsdPerKg;
    return Math.round(goodsFob + freight);
  }, [calcIncoterm, calcMode, calcTons, selectedCalcCrop, selectedDest]);

  const filteredPriceList = useMemo(() => {
    const q = priceSearch.trim().toLowerCase();
    if (!q) return GNH_PACKAGING_CATALOG;
    return GNH_PACKAGING_CATALOG.filter(
      (c) =>
        c.titleAr.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.hsCode.toLowerCase().includes(q)
    );
  }, [priceSearch]);

  const totalCartCount = quoteCart.length;
  const totalCartTons = quoteCart.reduce((sum, i) => sum + i.tons, 0);
  const totalCartFob = quoteCart.reduce((sum, i) => sum + i.tons * i.fobUsdPerTon, 0);

  const addCropToCart = (crop: GnhCropProduct, customTons?: number) => {
    const addTons = Math.max(1, Math.round(customTons ?? 24));
    setQuoteCart((prev) => {
      const idx = prev.findIndex((i) => i.cropId === crop.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], tons: copy[idx].tons + (customTons ? addTons : 5) };
        return copy;
      }
      return [
        ...prev,
        {
          cropId: crop.id,
          titleAr: crop.titleAr,
          titleEn: crop.titleEn,
          tons: addTons,
          fobUsdPerTon: crop.fobUsdPerTon,
          image: crop.image,
        },
      ];
    });
    onShowToast(
      isRtl
        ? `تمت إضافة «${crop.titleAr}» (${addTons} طن) إلى سلة طلب التصدير`
        : `Added ${crop.titleEn} (${addTons}T) to export quote cart`
    );
  };

  const updateCartTons = (cropId: string, delta: number) => {
    setQuoteCart((prev) =>
      prev
        .map((i) => (i.cropId === cropId ? { ...i, tons: i.tons + delta } : i))
        .filter((i) => i.tons > 0)
    );
  };

  const removeCartItem = (cropId: string) => {
    setQuoteCart((prev) => prev.filter((i) => i.cropId !== cropId));
  };

  const handleSubmitGnhRequest = async (serviceTitleAr: string, extraSummary: string) => {
    const company = repForm.companyName.trim();
    const contact = repForm.contactName.trim() || company;
    const phone = repForm.phone.trim();
    if (company.length < 2) {
      onShowToast(
        isRtl
          ? 'يرجى إدخال اسم الشركة المستوردة أو الجهة أولاً.'
          : 'Please enter importer / company name.'
      );
      return;
    }
    if (phone.length < 6) {
      onShowToast(
        isRtl
          ? 'يرجى إدخال رقم هاتف / واتساب صحيح للتواصل مع ممثل التصدير'
          : 'Please enter a valid WhatsApp / phone number'
      );
      return;
    }

    setSubmittingRfq(true);
    try {
      const reqId = `GNH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const res = await submitClientRequestHybrid({
        id: reqId,
        type: 'quotation',
        organizationOrKitchenName: company,
        contactName: contact,
        country: 'EG',
        dialCode: '+20',
        phone,
        email: repForm.email || '',
        serviceCategory: `حصاد النيل الأخضر — ${serviceTitleAr}`,
        targetKitchen: repForm.governorate,
        estimatedMealsPerDay: `${totalCartTons || calcTons} طن تصدير`,
        notes: `${extraSummary}\nالوجهة: ${repForm.countryDest.trim() || (isRtl ? 'تُحدد لاحقاً' : 'TBD')}\nملاحظات: ${repForm.notes || 'لا توجد'}`,
        cartSnapshot: quoteCart.map((c) => ({
          id: c.cropId,
          nameAr: `${c.titleAr} (${c.tons} طن)`,
          nameEn: `${c.titleEn} (${c.tons} Tons)`,
          kitchenNameAr: 'حصاد النيل الأخضر للتصدير',
          kitchenNameEn: 'Green Nile Harvest Export',
          approvedPrice: c.fobUsdPerTon,
          quantity: c.tons,
          imageUrl: c.image,
        })),
      });

      if (res.ok && res.request) {
        onSubmittedRfq?.(res.request);
        onShowToast(
          isRtl
            ? `تم إرسال طلب «${serviceTitleAr}» بنجاح — رقم المرجع ${res.request.id}`
            : `Export request ${res.request.id} submitted successfully`
        );
        setActiveModal(null);
      } else {
        onShowToast(
          res.errorMessageAr ||
            (isRtl ? 'تعذر إرسال الطلب حالياً. تحقق من تسجيل الدخول.' : 'Unable to submit GNH request')
        );
        if (res.needsSignIn && onOpenAccount) {
          onOpenAccount();
        }
      }
    } finally {
      setSubmittingRfq(false);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-dvh w-full text-white overflow-x-clip pb-24 selection:bg-[#D4AF37] selection:text-[#031A0F]"
    >
      {/* Subtle Architectural / Botanical Emerald Lattice & Gold Bokeh Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
      >
        <div className="absolute -top-20 inset-x-0 h-72 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.22)_0%,transparent_70%)]" />
        <div className="absolute top-64 -start-16 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(245,208,97,0.16)_0%,transparent_65%)]" />
        <div className="absolute top-72 -end-16 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.2)_0%,transparent_65%)]" />
        {/* Fine geometric watermark pattern */}
        <svg className="w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="gnh-emerald-lattice" width="56" height="56" patternUnits="userSpaceOnUse">
              <path
                d="M28 0L56 28L28 56L0 28Z M28 10L46 28L28 46L10 28Z"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gnh-emerald-lattice)" />
        </svg>
      </div>

      {/* 1. OFFICIAL TOP APP BAR (Matches Screenshot) */}
      <header className="relative z-20 px-4 pt-[max(10px,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2">
        {/* Start side: Profile + Subtle Return to BASIT */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAccount?.()}
            aria-label={isRtl ? 'حساب المستورد والمصدر' : 'Exporter Profile'}
            className="w-10 h-10 rounded-full bg-[#0A3A21] border-2 border-[#D4AF37]/85 text-[#F5D061] flex items-center justify-center shadow-[0_0_12px_rgba(212,175,55,0.28)] cursor-pointer active:scale-95 transition-transform"
          >
            <UserRound className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onBackHome}
            aria-label={isRtl ? 'العودة لتطبيق باسط' : 'Back to BASIT'}
            title={isRtl ? 'رجوع لبسيط' : 'Back to BASIT'}
            className="h-8 px-2.5 rounded-full bg-[#062E1B]/90 border border-[#D4AF37]/40 hover:border-[#F5D061] text-[#E6F4EC] text-[10px] font-black inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
          >
            {isRtl ? <ArrowRight className="w-3 h-3 text-[#F5D061]" /> : <ArrowLeft className="w-3 h-3 text-[#F5D061]" />}
            <span>{isRtl ? 'باسط' : 'BASIT'}</span>
          </button>
        </div>

        {/* Center Brand Crest: GNH + حصاد النيل الأخضر */}
        <div className="flex flex-col items-center text-center min-w-0 px-1">
          <div className="w-12 h-9 flex items-center justify-center overflow-hidden">
            <img
              src={GNH_OFFICIAL_LOGO_SRC}
              alt="GNH — Green Nile Harvest"
              className="w-12 h-12 object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.45)]"
            />
          </div>
          <h1 className="text-[15px] font-black text-[#F5D061] tracking-tight leading-none drop-shadow-xs">
            {isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
          </h1>
          <p className="text-[8.5px] font-bold text-[#D9EFE2]/85 mt-0.5 truncate max-w-[180px]">
            {isRtl
              ? 'إحدى شركات الوطنية اللوجستية لتصدير الحاصلات الزراعية'
              : 'National Logistics Agricultural Export Co.'}
          </p>
        </div>

        {/* End side: Notifications Bell + Export Quote Cart with Gold Badge */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveModal('notifications')}
            aria-label={isRtl ? 'تنبيهات الشحن والتحاليل' : 'Export Alerts'}
            className="w-10 h-10 rounded-full bg-[#08351E] border border-[#D4AF37]/50 hover:border-[#F5D061] text-[#E6F4EC] flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-all"
          >
            <Bell className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('cart')}
            aria-label={isRtl ? 'سلة طلب عرض السعر التصديري' : 'Export Quote Cart'}
            className="relative w-10 h-10 rounded-full bg-[#08351E] border border-[#D4AF37]/50 hover:border-[#F5D061] text-[#E6F4EC] flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-all"
          >
            <ShoppingCart className="w-[18px] h-[18px]" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -end-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F5D061] text-[#031A0F] text-[10px] font-black flex items-center justify-center shadow-md tabular-nums">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* MAIN SCROLL BODY */}
      <div className="relative z-10 px-4 pt-2 space-y-4">
        {/* 2. HERO STATEMENT & GOLD BANNER */}
        <section className="text-center space-y-2">
          <h2 className="text-[22px] sm:text-[24px] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFF2B2] via-[#F5D061] to-[#C89B2B] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] leading-tight">
            🌍 {isRtl ? 'عينك وفريقك داخل مصر' : 'YOUR EYES & TEAM IN EGYPT'}
          </h2>

          <p className="text-[11.5px] font-bold text-[#E6F4EC] leading-relaxed max-w-[360px] mx-auto">
            {isRtl
              ? 'مهندسون زراعيون وخبراء تصدير يتابعون المنتج نيابة عنك من المزرعة حتى الشحن'
              : 'Agronomists & export specialists supervising every stage from farm to vessel'}
          </p>

          <div className="pt-0.5 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveModal('rep')}
              className="px-4 py-1.5 rounded-full bg-[linear-gradient(90deg,#C89B2B_0%,#F5D061_50%,#C89B2B_100%)] text-[#042112] text-[12px] font-black shadow-[0_6px_18px_rgba(212,175,55,0.35)] border border-[#FFF2B2]/60 inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
            >
              <span>🌍</span>
              <span>
                {isRtl
                  ? 'لم تعد بحاجة للسفر أو البحث بنفسك'
                  : 'No need to travel or search for suppliers yourself'}
              </span>
            </button>

            <p className="text-[11px] font-bold text-[#CBE7D6]">
              {isRtl ? 'فريق متخصص يعمل نيابة عنك داخل مصر' : 'A dedicated team working inside Egypt on your behalf'}
            </p>
          </div>
        </section>

        {/* 3. CENTER VISUAL SHOWCASE: MINI APP PREVIEW + EXPORT MEMBERSHIP CARD */}
        <section
          aria-label={isRtl ? 'منظومة مساعد التصدير وبطاقة مصدر معتمد' : 'Export Assistant & Membership Card'}
          className="relative py-2 flex items-center justify-center min-h-[210px]"
        >
          {/* Ambient gold sparkles glow behind showcase */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 inset-y-2 bg-[radial-gradient(ellipse_at_center,rgba(245,208,97,0.24)_0%,transparent_72%)] blur-xs"
          />

          <div className="relative w-full max-w-[380px] h-[204px] flex items-center justify-center">
            {/* Tilted Smartphone Preview (Left / Start in visual layout) */}
            <button
              type="button"
              onClick={() => setActiveModal('assistant')}
              className="group relative -translate-x-10 sm:-translate-x-12 -rotate-[7deg] w-[142px] h-[202px] rounded-[22px] bg-[#041E11] border-[3px] border-[#C8A24A] shadow-[0_18px_35px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col text-start cursor-pointer hover:scale-[1.03] active:scale-95 transition-transform z-10"
              title={isRtl ? 'افتح منظومة مساعد التصدير' : 'Open Export Assistant'}
            >
              {/* Phone Top Bar */}
              <div className="bg-[#052917] px-2 pt-2 pb-1.5 flex items-center justify-between border-b border-[#D4AF37]/30">
                <img src={GNH_OFFICIAL_LOGO_SRC} alt="GNH" className="w-7 h-5 object-contain" />
                <div className="w-6 h-1.5 rounded-full bg-black/50" />
                <span className="text-[7px] font-black text-[#F5D061]">GNH</span>
              </div>

              {/* Phone Hero Box */}
              <div className="relative bg-[linear-gradient(135deg,#083B22,#0E5B35)] p-2 text-white">
                <div className="text-[8px] font-black text-[#F5D061] leading-tight">
                  {isRtl ? 'منظومة مساعد التصدير' : 'Export Assistant'}
                </div>
                <div className="mt-1 inline-block px-1.5 py-0.5 rounded-full bg-[#F5D061] text-[#031A0F] text-[6.5px] font-black">
                  {isRtl ? 'الحاصلات الزراعية' : 'Fresh Produce'}
                </div>
              </div>

              {/* Phone 3 Quick Icons + Crop Thumbnails */}
              <div className="flex-1 bg-[#F5F8F6] text-[#052917] p-1.5 flex flex-col justify-between">
                <div className="grid grid-cols-3 gap-1 text-center">
                  <div className="rounded-md bg-white border border-emerald-200 p-1 shadow-2xs">
                    <ShieldCheck className="w-3 h-3 text-emerald-700 mx-auto" />
                    <div className="text-[5.5px] font-black mt-0.5 truncate">جودة</div>
                  </div>
                  <div className="rounded-md bg-white border border-emerald-200 p-1 shadow-2xs">
                    <FileCheck2 className="w-3 h-3 text-emerald-700 mx-auto" />
                    <div className="text-[5.5px] font-black mt-0.5 truncate">عقود</div>
                  </div>
                  <div className="rounded-md bg-white border border-emerald-200 p-1 shadow-2xs">
                    <Ship className="w-3 h-3 text-emerald-700 mx-auto" />
                    <div className="text-[5.5px] font-black mt-0.5 truncate">شحن</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  <img
                    src={GNH_PACKAGING_CATALOG[0].image}
                    alt="Strawberries"
                    className="w-full h-11 object-cover rounded-md"
                  />
                  <img
                    src={GNH_PACKAGING_CATALOG[2].image}
                    alt="Watermelon"
                    className="w-full h-11 object-cover rounded-md"
                  />
                </div>

                <div className="flex items-center justify-around pt-0.5 border-t border-emerald-200 text-[5.5px] font-black text-emerald-900">
                  <span>الرئيسية</span>
                  <span>الحاصلات</span>
                  <span>الطلبات</span>
                  <span>حسابي</span>
                </div>
              </div>
            </button>

            {/* Overlapping Emerald & Gold Export Membership Card (Right / Center-Front) */}
            <button
              type="button"
              onClick={() => setActiveModal('membership')}
              className="group relative translate-x-10 sm:translate-x-12 translate-y-2 w-[224px] h-[138px] rounded-[14px] overflow-hidden border border-[#F5D061]/90 shadow-[0_18px_36px_rgba(0,0,0,0.82)] cursor-pointer hover:scale-[1.03] active:scale-95 transition-transform z-20 text-start flex flex-col"
              title={isRtl ? 'عرض / إصدار بطاقة مصدر معتمد' : 'View Export Membership Card'}
            >
              {/* Top Half: Deep Emerald with Geometric Islamic/Botanical Lattice */}
              <div className="relative h-[58%] w-full bg-[linear-gradient(135deg,#052D19_0%,#0B4D2B_65%,#083B22_100%)] p-2.5 flex flex-col justify-between overflow-hidden">
                <svg
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern id="gnh-card-filigree" width="28" height="28" patternUnits="userSpaceOnUse">
                      <circle cx="14" cy="14" r="10" fill="none" stroke="#F5D061" strokeWidth="0.7" />
                      <path d="M14 0L28 14L14 28L0 14Z" fill="none" stroke="#F5D061" strokeWidth="0.7" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#gnh-card-filigree)" />
                </svg>

                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <img src={GNH_OFFICIAL_LOGO_SRC} alt="GNH" className="w-8 h-6 object-contain" />
                  </div>
                  <span className="text-[7.5px] font-black text-[#F5D061] tracking-wider uppercase">
                    GNH VERIFIED
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-1">
                  {/* Gold Metallic EMV Chip */}
                  <div className="w-7 h-5 rounded-[4px] bg-[linear-gradient(135deg,#FFF0A8_0%,#D4AF37_50%,#9B7419_100%)] border border-[#FFF5C8]/70 shadow-xs grid grid-cols-3 gap-[1px] p-[2px]">
                    <span className="border border-[#5A4109]/45 rounded-[1px]" />
                    <span className="border border-[#5A4109]/45 rounded-[1px]" />
                    <span className="border border-[#5A4109]/45 rounded-[1px]" />
                  </div>
                  <div className="w-7 h-7 rounded-full border border-[#F5D061]/70 bg-[#062E1B]/80 flex items-center justify-center">
                    <Award className="w-3.5 h-3.5 text-[#F5D061]" />
                  </div>
                </div>
              </div>

              {/* Bottom Half: Brushed Champagne Gold Strip */}
              <div className="h-[42%] w-full bg-[linear-gradient(135deg,#C89B2B_0%,#F3D478_52%,#B68920_100%)] px-3 py-1.5 flex flex-col justify-center items-center text-center text-[#052917]">
                <span className="text-[11px] font-black leading-tight drop-shadow-2xs">
                  {isRtl ? 'بطاقة مصدر معتمد' : 'Certified Exporter Card'}
                </span>
                <span className="text-[8.5px] font-extrabold tracking-wide text-[#052917]/90">
                  Export Membership Card
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Bilingual Concise Value Card */}
        <section className="rounded-2xl bg-[#052B17]/80 border border-[#D4AF37]/40 px-3.5 py-2.5 text-center space-y-0.5 shadow-sm">
          <div className="text-[10px] font-black text-[#F5D061] tracking-wide">
            🌍 YOUR EYES &amp; EXPORT TEAM IN EGYPT
          </div>
          <p className="text-[9.5px] font-medium text-[#D6EDE0]/90 leading-snug">
            No need to travel or search for suppliers yourself. We represent you from supplier verification to shipment supervision.
          </p>
        </section>

        {/* 4. FEATURED HORIZONTAL BANNER CARD: ممثل التصدير الخاص بك */}
        <section>
          <button
            type="button"
            onClick={() => setActiveModal('rep')}
            className="relative w-full rounded-2xl bg-[linear-gradient(135deg,#0B4428_0%,#062E1B_60%,#042213_100%)] border border-[#D4AF37]/80 hover:border-[#F5D061] px-4 py-3 flex items-center justify-between gap-3 text-start cursor-pointer shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75),0_0_20px_rgba(212,175,55,0.18)] active:scale-[0.99] transition-all overflow-hidden"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="text-[16px] sm:text-[17px] font-black text-[#F5D061] leading-tight">
                {isRtl ? 'ممثل التصدير الخاص بك' : 'Your Dedicated Export Rep'}
              </h3>
              <p className="text-[11px] font-bold text-[#EBF7F0] leading-snug">
                {isRtl
                  ? 'ممثلك الشخصي وخبيرك التقني لمتابعة كل مراحل التصدير من المزرعة للشحن'
                  : 'Your personal technical & commercial rep supervising every step from farm to vessel'}
              </p>
            </div>

            {/* Illustrated Representative Crest + GNH Gold Seal */}
            <div className="relative w-[78px] h-[74px] shrink-0 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(245,208,97,0.32)_0%,transparent_72%)]" />
              {/* Laurel & Agent Portrait Emblem */}
              <div className="relative w-16 h-16 rounded-full bg-[linear-gradient(180deg,#0F5733_0%,#052917_100%)] border-2 border-[#F5D061]/85 flex flex-col items-center justify-center shadow-lg">
                <Headset className="w-8 h-8 text-[#F5D061]" strokeWidth={2} />
                <span className="mt-0.5 px-1.5 py-[1px] rounded-full bg-[#D4AF37] text-[#031A0F] text-[7px] font-black">
                  GNH REP
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* 5. EXACT 7 CIRCULAR GOLD-GLOW ACTION ICONS (4 TOP ROW + 3 BOTTOM ROW) */}
        <section aria-label={isRtl ? 'خدمات حصاد النيل الأخضر' : 'Green Nile Harvest Services'} className="space-y-4 pt-1">
          {/* Top Row: 4 Circular Services */}
          <div className="grid grid-cols-4 gap-2 items-start">
            {/* 1. ممثل التصدير الخاص بك */}
            <button
              type="button"
              onClick={() => setActiveModal('rep')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center transition-all">
                <Headset className="w-7 h-7 text-[#F5D061]" strokeWidth={1.9} />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'ممثل التصدير الخاص بك' : 'Your Export Rep'}
              </span>
            </button>

            {/* 2. منظومة مساعد التصدير */}
            <button
              type="button"
              onClick={() => setActiveModal('assistant')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#167044_0%,#083B22_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center overflow-hidden transition-all">
                <Globe className="w-7 h-7 text-[#86EFAC]" strokeWidth={1.8} />
                <Plane className="w-4 h-4 text-[#F5D061] absolute top-2 end-2 -rotate-12" strokeWidth={2.2} />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'منظومة مساعد التصدير' : 'Export Assistant'}
              </span>
            </button>

            {/* 3. لوجستيات وشحن دولي */}
            <button
              type="button"
              onClick={() => setActiveModal('logistics')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center transition-all">
                <Ship className="w-7 h-7 text-[#F5D061]" strokeWidth={1.9} />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'لوجستيات وشحن دولي' : 'Global Logistics'}
              </span>
            </button>

            {/* 4. إشراف زراعي متخصص */}
            <button
              type="button"
              onClick={() => setActiveModal('agronomy')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center transition-all">
                <Sprout className="w-7 h-7 text-[#86EFAC]" strokeWidth={2} />
                <ShieldCheck className="w-3.5 h-3.5 text-[#F5D061] absolute bottom-2 end-2" />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'إشراف زراعي متخصص' : 'Agronomy Supervision'}
              </span>
            </button>
          </div>

          {/* Bottom Row: 3 Centered Circular Services */}
          <div className="grid grid-cols-3 gap-3 max-w-[310px] mx-auto items-start">
            {/* 5. فرز وتعبئة فائقة */}
            <button
              type="button"
              onClick={() => setActiveModal('packaging')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center overflow-hidden transition-all">
                <img
                  src={GNH_PACKAGING_CATALOG[8].image}
                  alt={isRtl ? 'فرز وتعبئة فائقة' : 'Sorting & Packaging'}
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'فرز وتعبئة فائقة' : 'Sorting & Packing'}
              </span>
            </button>

            {/* 6. الوثائق والتحاليل */}
            <button
              type="button"
              onClick={() => setActiveModal('documents')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center transition-all">
                <Microscope className="w-6 h-6 text-[#F5D061] -translate-x-1" strokeWidth={1.9} />
                <FileCheck2 className="w-4 h-4 text-[#86EFAC] absolute bottom-2.5 end-2.5" />
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'الوثائق والتحاليل' : 'Docs & Lab Tests'}
              </span>
            </button>

            {/* 7. التصدير الزراعي المصري */}
            <button
              type="button"
              onClick={() => setActiveModal('egypt_export')}
              className="flex flex-col items-center text-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
            >
              <div className="relative w-[62px] h-[62px] rounded-full bg-[radial-gradient(circle,#115835_0%,#062E1B_72%,#031A0F_100%)] border-2 border-[#F5D061]/90 shadow-[0_0_18px_rgba(245,208,97,0.35)] group-hover:shadow-[0_0_24px_rgba(245,208,97,0.6)] flex items-center justify-center transition-all">
                {/* Egyptian Flag Seal Inside Laurel Ring */}
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-md flex flex-col">
                  <div className="flex-1 bg-[#CE1126]" />
                  <div className="flex-1 bg-white flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C09300]" />
                  </div>
                  <div className="flex-1 bg-[#050505]" />
                </div>
              </div>
              <span className="text-[10.5px] font-black text-white leading-tight">
                {isRtl ? 'التصدير الزراعي المصري' : 'Egyptian Agro Export'}
              </span>
            </button>
          </div>
        </section>

        {/* 6. BOTTOM CHECKLIST SUMMARY CARD (Exact Text from Screenshot) */}
        <section className="pt-1">
          <div className="rounded-2xl bg-[#042414]/90 border border-[#D4AF37]/55 p-4 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.75)] space-y-2.5">
            <h3 className="text-[13.5px] font-black text-[#F5D061] leading-snug">
              {isRtl
                ? 'حصاد النيل الأخضر: ممثلك وفريقك التقني داخل مصر'
                : 'Green Nile Harvest: Your Representative & Technical Team in Egypt'}
            </h3>
            <ul className="space-y-1.5 text-[11.5px] font-bold text-[#EDF8F1]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F5D061] shrink-0" strokeWidth={3} />
                <span>
                  {isRtl
                    ? 'ممثل تصدير خاص بك يتابع نيابة عنك'
                    : 'Dedicated export representative acting on your behalf'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F5D061] shrink-0" strokeWidth={3} />
                <span>
                  {isRtl
                    ? 'فحص، إشراف، وتحاليل معملية معتمدة'
                    : 'Accredited inspection, field supervision & lab testing'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F5D061] shrink-0" strokeWidth={3} />
                <span>
                  {isRtl
                    ? 'توفير الوقت وتكاليف السفر للمستورد'
                    : 'Saves international importers travel time & sourcing costs'}
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* 7. ACTIVE EXPORT PRODUCE STRIP + EXPORT PRICE LIST TRIGGER */}
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-black text-[#F5D061]">
              {isRtl ? 'حاصلات التصدير المتاحة للتعاقد الفوري' : 'Ready-to-Export Egyptian Produce'}
            </h3>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal('price_list')}
                className="px-2.5 py-1 rounded-lg bg-[#0B4227] border border-[#D4AF37]/65 text-[10.5px] font-black text-[#F5D061] inline-flex items-center gap-1 cursor-pointer hover:border-[#F5D061]"
              >
                <FileSpreadsheet className="w-3 h-3" />
                <span>{isRtl ? 'قائمة الأسعار' : 'Price List'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('packaging')}
                className="text-[11px] font-black text-[#86EFAC] inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                <span>{isRtl ? 'عرض الكتالوج (9)' : 'View All (9)'}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {GNH_PACKAGING_CATALOG.slice(0, 6).map((crop) => (
              <button
                key={crop.id}
                type="button"
                onClick={() => setActiveModal('packaging')}
                className="w-[138px] shrink-0 rounded-2xl bg-[#07361F] border border-[#D4AF37]/50 hover:border-[#F5D061] overflow-hidden text-start cursor-pointer active:scale-95 transition-all shadow-md"
              >
                <div className="h-[84px] w-full overflow-hidden bg-[#042112]">
                  <img
                    src={crop.image}
                    alt={isRtl ? crop.titleAr : crop.titleEn}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-2 space-y-0.5">
                  <div className="text-[10.5px] font-black text-white truncate">
                    {isRtl ? crop.titleAr : crop.titleEn}
                  </div>
                  <div className="text-[9.5px] font-bold text-[#F5D061] tabular-nums">
                    ${crop.fobUsdPerTon} / {isRtl ? 'طن FOB' : 'Ton FOB'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* DEDICATED EMERALD & GOLD BOTTOM NAVIGATION BAR (Zero BASIT Purple) */}
      <nav
        aria-label={isRtl ? 'شريط تنقل حصاد النيل الأخضر' : 'Green Nile Harvest Navigation'}
        className="fixed bottom-0 inset-x-0 z-30 mx-auto max-w-[430px] bg-[#042112]/95 backdrop-blur-md border-t border-[#D4AF37]/55 px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(0,0,0,0.6)]"
      >
        <div className="grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeModal === null ? 'text-[#F5D061] bg-[#0B4227]' : 'text-[#CBE7D6] hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span className="text-[9.5px] font-black">{isRtl ? 'حصاد النيل' : 'GNH Hub'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('packaging')}
            className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeModal === 'packaging' ? 'text-[#F5D061] bg-[#0B4227]' : 'text-[#CBE7D6] hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span className="text-[9.5px] font-black">{isRtl ? 'الحاصلات' : 'Produce'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('assistant')}
            className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeModal === 'assistant' ? 'text-[#F5D061] bg-[#0B4227]' : 'text-[#CBE7D6] hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span className="text-[9.5px] font-black">{isRtl ? 'المساعد' : 'Assistant'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('cart')}
            className={`relative min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              activeModal === 'cart' ? 'text-[#F5D061] bg-[#0B4227]' : 'text-[#CBE7D6] hover:text-white'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="text-[9.5px] font-black">{isRtl ? 'طلب التصدير' : 'Quote Cart'}</span>
            {totalCartCount > 0 && (
              <span className="absolute top-1 end-2 min-w-[14px] h-[14px] px-1 rounded-full bg-[#F5D061] text-[#031A0F] text-[8px] font-black flex items-center justify-center">
                {totalCartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#F5D061] hover:bg-[#0B4227] cursor-pointer transition-colors"
          >
            {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span className="text-[9.5px] font-black">{isRtl ? 'رجوع لبسيط' : 'BASIT Home'}</span>
          </button>
        </div>
      </nav>

      {/* INTERACTIVE EMERALD & GOLD SERVICE MODALS FOR ALL 7 SERVICES + MEMBERSHIP + CART + ALERTS */}
      {activeModal && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[86dvh] rounded-t-[26px] sm:rounded-[26px] bg-[linear-gradient(180deg,#083B22_0%,#031A0F_100%)] border-t-2 sm:border-2 border-[#D4AF37]/80 shadow-2xl flex flex-col overflow-hidden text-white"
          >
            {/* Modal Header */}
            <div className="px-4 py-3 border-b border-[#D4AF37]/35 bg-[#052917] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <img src={GNH_OFFICIAL_LOGO_SRC} alt="GNH" className="w-8 h-6 object-contain shrink-0" />
                <h3 className="text-sm font-black text-[#F5D061] truncate">
                  {activeModal === 'rep' && (isRtl ? 'ممثل التصدير الخاص بك داخل مصر' : 'Dedicated Export Representative')}
                  {activeModal === 'assistant' && (isRtl ? 'منظومة مساعد التصدير والحاسبة' : 'Export Assistant & FOB/CIF Calculator')}
                  {activeModal === 'logistics' && (isRtl ? 'لوجستيات وشحن دولي مبرد' : 'Reefer Sea & Air Cold-Chain Logistics')}
                  {activeModal === 'agronomy' && (isRtl ? 'إشراف زراعي متخصص واعتماد المزارع' : 'Specialized Agronomy & Farm Inspection')}
                  {activeModal === 'packaging' && (isRtl ? 'فرز وتعبئة فائقة — كتالوج الحاصلات' : 'Precision Sorting & Export Packaging Catalog')}
                  {activeModal === 'price_list' && (isRtl ? 'قائمة الأسعار التصديرية المعتمدة (FOB / حاويات)' : 'Official Export Price List (FOB / Container)')}
                  {activeModal === 'documents' && (isRtl ? 'الوثائق الرسمية والتحاليل المعملية' : 'Export Documents & Accredited Lab Tests')}
                  {activeModal === 'egypt_export' && (isRtl ? 'التصدير الزراعي المصري ومواسم الحصاد' : 'Egyptian Agricultural Export Calendar')}
                  {activeModal === 'membership' && (isRtl ? 'بطاقة مصدر معتمد — Export Membership Card' : 'GNH Certified Export Membership Card')}
                  {activeModal === 'cart' && (isRtl ? 'سلة عرض السعر التصديري الرسمي' : 'Export Quotation Cart & RFQ')}
                  {activeModal === 'notifications' && (isRtl ? 'تنبيهات الشحن والتحاليل المعملية' : 'Export Alerts & Lab Updates')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-xl bg-[#0B4227] border border-[#D4AF37]/60 text-[#F5D061] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <div className="p-4 overflow-y-auto space-y-4">
              {/* 1. EXPORT REP / AGRONOMY REQUEST WORKSPACE */}
              {(activeModal === 'rep' || activeModal === 'agronomy') && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B4227]/75 border border-[#D4AF37]/45 p-3 space-y-1.5">
                    <div className="text-xs font-black text-[#F5D061]">
                      {activeModal === 'rep'
                        ? isRtl
                          ? 'تعيين ممثل تصدير شخصي وخبير تقني داخل مصر'
                          : 'Assign Your Personal Export Representative in Egypt'
                        : isRtl
                          ? 'إشراف ميداني، معاينة مزارع GlobalG.A.P، وفحص Brix/Caliber'
                          : 'Field Agronomy, GlobalG.A.P Farm Audit & Brix Inspection'}
                    </div>
                    <p className="text-[11px] text-[#E6F4EC] leading-relaxed">
                      {isRtl
                        ? 'يتولى فريق المهندسين الزراعيين التابع لحصاد النيل الأخضر فحص المزرعة والمورد، الإشراف على الفرز والتعبئة، ومراقبة التحميل بالميناء لحظة بلحظة.'
                        : 'Our agronomists verify suppliers, supervise farm harvesting & packhouse sorting, and oversee reefer container loading.'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-[#CBE7D6]">
                      {isRtl ? 'اسم الشركة المستوردة / الجهة' : 'Importer / Company Name'}
                      <input
                        type="text"
                        value={repForm.companyName}
                        onChange={(e) => setRepForm((p) => ({ ...p, companyName: e.target.value }))}
                        placeholder={isRtl ? 'مثال: شركة النيل الأوروبية للاستيراد' : 'e.g. EuroFresh Imports GmbH'}
                        className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'اسم المسؤول' : 'Contact Person'}
                        <input
                          type="text"
                          value={repForm.contactName}
                          onChange={(e) => setRepForm((p) => ({ ...p, contactName: e.target.value }))}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                        />
                      </label>
                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'هاتف / واتساب' : 'WhatsApp / Phone'}
                        <input
                          type="tel"
                          value={repForm.phone}
                          onChange={(e) => setRepForm((p) => ({ ...p, phone: e.target.value }))}
                          placeholder="+20 / +971 / +49..."
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'نطاق المزارع والمحطات في مصر' : 'Target Farm Zone in Egypt'}
                        <select
                          value={repForm.governorate}
                          onChange={(e) => setRepForm((p) => ({ ...p, governorate: e.target.value }))}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                        >
                          <option value="النوبارية ومزارع الطريق الصحراوي">النوبارية ومزارع الطريق الصحراوي</option>
                          <option value="الصالحية الجديدة والإسماعيلية">الصالحية الجديدة والإسماعيلية</option>
                          <option value="البحيرة والمنوفية (الموالح والفراولة)">البحيرة والمنوفية (الموالح والفراولة)</option>
                          <option value="الوادي الجديد وسيوة (التمور والزيتون)">الوادي الجديد وسيوة (التمور والزيتون)</option>
                          <option value="المنيا وبني سويف (محاصيل العنب والخضر)">المنيا وبني سويف (العنب والخضر)</option>
                        </select>
                      </label>

                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'الدولة / ميناء الوصول المستهدف' : 'Destination Country / Port'}
                        <input
                          type="text"
                          value={repForm.countryDest}
                          onChange={(e) => setRepForm((p) => ({ ...p, countryDest: e.target.value }))}
                          placeholder={isRtl ? 'مثال: ألمانيا / الإمارات / السعودية' : 'e.g. Germany / UAE / KSA'}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                        />
                      </label>
                    </div>

                    <label className="block text-[11px] font-bold text-[#CBE7D6]">
                      {isRtl ? 'تفاصيل الفحص أو المحاصيل المطلوبة' : 'Inspection / Crop Requirements'}
                      <textarea
                        rows={2}
                        value={repForm.notes}
                        onChange={(e) => setRepForm((p) => ({ ...p, notes: e.target.value }))}
                        placeholder={isRtl ? 'أدخل الكمية بالطن، المعايرة المطلوبة، وميناء الوصول...' : 'Tonnage, caliber, destination port...'}
                        className="mt-1 w-full p-2.5 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white focus:outline-none focus:border-[#F5D061]"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={submittingRfq}
                    onClick={() =>
                      void handleSubmitGnhRequest(
                        activeModal === 'rep' ? 'تعيين ممثل التصدير الشخصي' : 'طلب إشراف زراعي ومعاينة مزرعة',
                        `نطاق العمل: ${repForm.governorate}`
                      )
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submittingRfq
                        ? isRtl ? 'جارٍ الإرسال...' : 'Submitting...'
                        : isRtl ? 'تأكيد وتعيين الفريق الميداني الآن' : 'Assign Dedicated Egypt Team'}
                    </span>
                  </button>
                </div>
              )}

              {/* 2. EXPORT ASSISTANT & FOB/CIF CALCULATOR */}
              {activeModal === 'assistant' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B4227]/75 border border-[#D4AF37]/45 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#F5D061]">
                        {isRtl ? 'حاسبة تكلفة التصدير والرمز الجمركي (HS Code)' : 'FOB/CIF Estimator & HS Code Lookup'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#042112] border border-[#D4AF37]/50 text-[10px] font-black text-[#86EFAC]">
                        HS: {selectedCalcCrop.hsCode}
                      </span>
                    </div>

                    <label className="block text-[11px] font-bold text-[#CBE7D6]">
                      {isRtl ? 'اختر المحصول التصديري' : 'Select Crop'}
                      <select
                        value={calcCropId}
                        onChange={(e) => setCalcCropId(e.target.value)}
                        className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                      >
                        {GNH_PACKAGING_CATALOG.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isRtl ? c.titleAr : c.titleEn} (${c.fobUsdPerTon}/Ton FOB)
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'ميناء الوصول' : 'Destination Port'}
                        <select
                          value={calcDestId}
                          onChange={(e) => setCalcDestId(e.target.value)}
                          className="mt-1 w-full h-10 px-2.5 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                        >
                          {DESTINATION_PORTS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {isRtl ? d.nameAr : d.nameEn}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-[11px] font-bold text-[#CBE7D6]">
                        {isRtl ? 'الكمية بالطن (حاوية 40 قدم ≈ 24 طن)' : 'Quantity (Tons)'}
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={calcTons}
                          onChange={(e) => setCalcTons(Math.max(1, Number(e.target.value) || 1))}
                          className="mt-1 w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white tabular-nums"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex rounded-xl bg-[#042112] p-1 border border-[#D4AF37]/35">
                        {(['FOB', 'CIF'] as const).map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setCalcIncoterm(term)}
                            className={`flex-1 py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                              calcIncoterm === term ? 'bg-[#F5D061] text-[#031A0F]' : 'text-[#CBE7D6]'
                            }`}
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                      <div className="flex rounded-xl bg-[#042112] p-1 border border-[#D4AF37]/35">
                        <button
                          type="button"
                          onClick={() => setCalcMode('sea_reefer')}
                          className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-black cursor-pointer ${
                            calcMode === 'sea_reefer' ? 'bg-[#10B981] text-[#031A0F]' : 'text-[#CBE7D6]'
                          }`}
                        >
                          {isRtl ? 'بحري مبرد' : 'Reefer Sea'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalcMode('air_cold')}
                          className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-black cursor-pointer ${
                            calcMode === 'air_cold' ? 'bg-[#10B981] text-[#031A0F]' : 'text-[#CBE7D6]'
                          }`}
                        >
                          {isRtl ? 'شحن جوي' : 'Air Cargo'}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#042112] border border-[#F5D061]/55 p-3 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-bold text-[#CBE7D6]">
                          {isRtl ? `التكلفة التقديرية (${calcIncoterm})` : `Estimated ${calcIncoterm} Total`}
                        </div>
                        <div className="text-[10px] text-[#86EFAC]">
                          {isRtl ? `درجة التبريد: ${selectedCalcCrop.tempC} · مدة العبور: ${selectedDest.days} يوم` : `Temp: ${selectedCalcCrop.tempC} · Transit: ${selectedDest.days}d`}
                        </div>
                      </div>
                      <div className="text-lg font-black text-[#F5D061] tabular-nums">
                        ${estimatedExportBudget.toLocaleString('en-US')}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addCropToCart(selectedCalcCrop, calcTons);
                      setActiveModal('cart');
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      {isRtl
                        ? `اعتماد ${calcTons} طن وإضافتها لطلب التصدير`
                        : `Add ${calcTons}T Estimate to Export Quote`}
                    </span>
                  </button>
                </div>
              )}

              {/* 3. GLOBAL LOGISTICS & COLD CHAIN */}
              {activeModal === 'logistics' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B4227]/75 border border-[#D4AF37]/45 p-3 space-y-2">
                    <h4 className="text-xs font-black text-[#F5D061]">
                      {isRtl ? 'خطوط الشحن البحري المبرد والجوي المباشر من مصر' : 'Direct Cold-Chain Sea & Air Corridors from Egypt'}
                    </h4>
                    <div className="space-y-2">
                      {DESTINATION_PORTS.map((port) => (
                        <div
                          key={port.id}
                          className="rounded-xl bg-[#042112] border border-[#D4AF37]/35 p-2.5 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-black text-white">
                              {isRtl ? port.nameAr : port.nameEn}
                            </div>
                            <div className="text-[10px] text-[#86EFAC]">
                              {isRtl ? `عبور بحري: ${port.days} أيام · حاوية 40ft HC Reefer` : `Sea Transit: ${port.days}d · 40ft HC Reefer`}
                            </div>
                          </div>
                          <div className="text-end">
                            <div className="text-xs font-black text-[#F5D061] tabular-nums">
                              ${port.seaUsd.toLocaleString()}
                            </div>
                            <div className="text-[9.5px] text-[#CBE7D6] tabular-nums">
                              Air ${port.airUsdPerKg}/kg
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal('rep')}
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Ship className="w-4 h-4" />
                    <span>{isRtl ? 'حجز حاوية مبردة مع ممثل التصدير' : 'Book Reefer Container with GNH Rep'}</span>
                  </button>
                </div>
              )}

              {/* 4. SORTING & PACKAGING FULL CATALOG (ACTIVE — NO SOON) */}
              {activeModal === 'packaging' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2.5">
                    {GNH_PACKAGING_CATALOG.map((crop) => (
                      <div
                        key={crop.id}
                        className="rounded-2xl bg-[#07361F] border border-[#D4AF37]/45 p-2.5 flex items-center gap-3 shadow-sm"
                      >
                        <img
                          src={crop.image}
                          alt={isRtl ? crop.titleAr : crop.titleEn}
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#D4AF37]/40"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <h4 className="text-xs font-black text-white leading-snug">
                            {isRtl ? crop.titleAr : crop.titleEn}
                          </h4>
                          <p className="text-[10px] text-[#CBE7D6] truncate">
                            {isRtl ? crop.packSpecAr : crop.packSpecEn}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-[10.5px] font-black text-[#F5D061] tabular-nums">
                              ${crop.fobUsdPerTon} / {isRtl ? 'طن' : 'Ton'} · {crop.tempC}
                            </span>
                            <button
                              type="button"
                              onClick={() => addCropToCart(crop)}
                              className="px-2.5 py-1 rounded-lg bg-[#F5D061] text-[#031A0F] text-[10px] font-black inline-flex items-center gap-1 cursor-pointer active:scale-95"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{isRtl ? 'أضف لطلب السعر' : 'Add RFQ'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4B. OFFICIAL EXPORT PRICE LIST (Section #12) */}
              {activeModal === 'price_list' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B4227]/75 border border-[#D4AF37]/45 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#F5D061]">
                        {isRtl ? 'أسعار التصدير الاسترشادية المعتمدة (FOB مصر)' : 'Reference Export Price List (FOB Egypt)'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#042112] border border-[#D4AF37]/45 text-[10px] font-black text-[#86EFAC]">
                        USD / Ton
                      </span>
                    </div>
                    <input
                      type="search"
                      value={priceSearch}
                      onChange={(e) => setPriceSearch(e.target.value)}
                      placeholder={isRtl ? 'ابحث باسم المحصول أو رمز HS...' : 'Filter by crop or HS Code...'}
                      className="w-full h-9 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white placeholder:text-[#CBE7D6]/50 focus:outline-none focus:border-[#F5D061]"
                    />
                  </div>

                  <div className="space-y-2">
                    {filteredPriceList.map((crop) => {
                      const containerFob = crop.fobUsdPerTon * 24;
                      return (
                        <div
                          key={crop.id}
                          className="rounded-2xl bg-[#07361F] border border-[#D4AF37]/45 p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-black text-white leading-snug">
                                {isRtl ? crop.titleAr : crop.titleEn}
                              </div>
                              <div className="text-[10px] text-[#86EFAC] mt-0.5">
                                HS: {crop.hsCode} · {isRtl ? crop.seasonAr : crop.seasonEn} · {crop.tempC}
                              </div>
                            </div>
                            <div className="text-end shrink-0">
                              <div className="text-sm font-black text-[#F5D061] tabular-nums">
                                ${crop.fobUsdPerTon.toLocaleString()}
                              </div>
                              <div className="text-[9.5px] text-[#CBE7D6]">
                                {isRtl ? 'للطن FOB' : 'per Ton FOB'}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#D4AF37]/20">
                            <span className="text-[10px] font-bold text-[#CBE7D6] tabular-nums">
                              {isRtl
                                ? `حاوية 40ft (24 طن): $${containerFob.toLocaleString()}`
                                : `40ft (24T): $${containerFob.toLocaleString()}`}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setCalcCropId(crop.id);
                                  setCalcTons(24);
                                  setActiveModal('assistant');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#042112] border border-[#D4AF37]/50 text-[#86EFAC] text-[10px] font-black cursor-pointer"
                              >
                                {isRtl ? 'حاسبة CIF' : 'CIF Calc'}
                              </button>
                              <button
                                type="button"
                                onClick={() => addCropToCart(crop, 24)}
                                className="px-2.5 py-1 rounded-lg bg-[#F5D061] text-[#031A0F] text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>{isRtl ? 'أضف للطلب' : 'Add'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 5. DOCUMENTS & LAB TESTS BUNDLE BUILDER */}
              {activeModal === 'documents' && (
                <div className="space-y-3">
                  <p className="text-[11px] font-bold text-[#CBE7D6]">
                    {isRtl
                      ? 'حدد حزمة الشهادات والتحاليل المعملية المطلوبة لشحنتك:'
                      : 'Select accredited certificates & lab tests required for your shipment:'}
                  </p>
                  <div className="space-y-2">
                    {DOCUMENT_BUNDLE_LIST.map((docItem) => {
                      const checked = selectedDocs.includes(docItem.id);
                      return (
                        <button
                          key={docItem.id}
                          type="button"
                          onClick={() =>
                            setSelectedDocs((prev) =>
                              checked ? prev.filter((id) => id !== docItem.id) : [...prev, docItem.id]
                            )
                          }
                          className={`w-full p-2.5 rounded-xl border text-start flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#0D4D2D] border-[#F5D061] text-white'
                              : 'bg-[#042112] border-[#D4AF37]/30 text-[#CBE7D6]'
                          }`}
                        >
                          <span className="text-xs font-bold">{isRtl ? docItem.ar : docItem.en}</span>
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              checked ? 'bg-[#F5D061] text-[#031A0F]' : 'border border-[#D4AF37]/50'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onShowToast(
                        isRtl
                          ? `تم حفظ حزمة (${selectedDocs.length}) وثائق وتحاليل — أرسل طلبك عبر ممثل التصدير`
                          : `Selected ${selectedDocs.length} export documents`
                      );
                      setActiveModal('rep');
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>{isRtl ? 'متابعة وتوثيق الشحنة' : 'Proceed with Selected Docs'}</span>
                  </button>
                </div>
              )}

              {/* 6. EGYPTIAN AGRO EXPORT CALENDAR & PORTS */}
              {activeModal === 'egypt_export' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#0B4227]/75 border border-[#D4AF37]/45 p-3 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-black text-[#F5D061]">
                      <Calendar className="w-4 h-4" />
                      <span>{isRtl ? 'تقويم مواسم التصدير الزراعي المصري' : 'Egyptian Agricultural Export Calendar'}</span>
                    </div>
                    <div className="space-y-1.5">
                      {SEASONAL_EXPORT_CALENDAR.map((row) => (
                        <div
                          key={row.cropEn}
                          className="rounded-xl bg-[#042112] border border-[#D4AF37]/30 p-2.5 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-black text-white">{isRtl ? row.cropAr : row.cropEn}</div>
                            <div className="text-[10px] text-[#86EFAC] flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{row.ports}</span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-[#0B4227] border border-[#F5D061]/50 text-[10px] font-black text-[#F5D061]">
                            {row.months}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal('packaging')}
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Package className="w-4 h-4" />
                    <span>{isRtl ? 'تصفح المحاصيل المتاحة حالياً' : 'Browse Active Crops'}</span>
                  </button>
                </div>
              )}

              {/* 7. CERTIFIED EXPORT MEMBERSHIP CARD ISSUANCE */}
              {activeModal === 'membership' && (
                <div className="space-y-3">
                  <div className="rounded-2xl overflow-hidden border-2 border-[#F5D061] shadow-xl">
                    <div className="bg-[linear-gradient(135deg,#052D19_0%,#0B4D2B_100%)] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <img src={GNH_OFFICIAL_LOGO_SRC} alt="GNH" className="w-10 h-8 object-contain" />
                        <span className="text-[10px] font-black text-[#F5D061]">{membershipCardForm.tier}</span>
                      </div>
                      <div className="text-sm font-black text-white">{membershipCardForm.holderName}</div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#CBE7D6]">
                        <span>{membershipCardForm.company}</span>
                        <span className="text-[#F5D061] tabular-nums">{issuedMemberCode}</span>
                      </div>
                    </div>
                    <div className="bg-[linear-gradient(135deg,#C89B2B,#F5D061)] px-4 py-2 text-[#031A0F] flex items-center justify-between text-xs font-black">
                      <span>{isRtl ? 'بطاقة مصدر معتمد' : 'Export Membership Card'}</span>
                      <CreditCard className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={membershipCardForm.holderName}
                      onChange={(e) => setMembershipCardForm((p) => ({ ...p, holderName: e.target.value }))}
                      placeholder={isRtl ? 'اسم صاحب البطاقة / المستورد' : 'Cardholder Name'}
                      className="w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={membershipCardForm.company}
                      onChange={(e) => setMembershipCardForm((p) => ({ ...p, company: e.target.value }))}
                      placeholder={isRtl ? 'اسم الشركة' : 'Company Name'}
                      className="w-full h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onShowToast(
                        isRtl
                          ? `تم تفعيل بطاقة مصدر معتمد (${issuedMemberCode}) لحسابك`
                          : `Export Membership Card ${issuedMemberCode} activated`
                      );
                      setActiveModal(null);
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isRtl ? 'تأكيد وإصدار العضوية المعتمدة' : 'Issue Certified Exporter Card'}</span>
                  </button>
                </div>
              )}

              {/* 8. EXPORT QUOTE CART & SUBMISSION */}
              {activeModal === 'cart' && (
                <div className="space-y-3">
                  {quoteCart.length === 0 ? (
                    <div className="rounded-2xl bg-[#042112] border border-[#D4AF37]/30 p-5 text-center space-y-2">
                      <p className="text-xs font-bold text-[#CBE7D6]">
                        {isRtl ? 'سلة التصدير فارغة حالياً' : 'Your export RFQ cart is empty'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveModal('packaging')}
                        className="px-4 py-2 rounded-xl bg-[#F5D061] text-[#031A0F] text-xs font-black cursor-pointer"
                      >
                        {isRtl ? 'تصفح الحاصلات الزراعية' : 'Browse Crops'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        {quoteCart.map((item) => (
                          <div
                            key={item.cropId}
                            className="rounded-xl bg-[#042112] border border-[#D4AF37]/40 p-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={item.image}
                                alt={item.titleAr}
                                className="w-11 h-11 rounded-lg object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-black text-white truncate">
                                  {isRtl ? item.titleAr : item.titleEn}
                                </div>
                                <div className="text-[10px] text-[#F5D061] tabular-nums">
                                  ${(item.tons * item.fobUsdPerTon).toLocaleString()} FOB ({item.tons}{' '}
                                  {isRtl ? 'طن' : 'T'})
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => updateCartTons(item.cropId, -4)}
                                aria-label={isRtl ? 'إنقاص الكمية' : 'Decrease tons'}
                                className="w-7 h-7 rounded-lg bg-[#0B4227] text-white flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-black tabular-nums">
                                {item.tons}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartTons(item.cropId, 4)}
                                aria-label={isRtl ? 'زيادة الكمية' : 'Increase tons'}
                                className="w-7 h-7 rounded-lg bg-[#0B4227] text-[#F5D061] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeCartItem(item.cropId)}
                                aria-label={isRtl ? 'حذف الصنف' : 'Remove item'}
                                className="w-7 h-7 rounded-lg bg-rose-950/75 text-rose-300 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-xl bg-[#0B4227] border border-[#F5D061]/60 p-3 flex items-center justify-between text-xs font-black">
                        <span>{isRtl ? `الإجمالي التقديري (${totalCartTons} طن FOB)` : `Est. Total (${totalCartTons}T FOB)`}</span>
                        <span className="text-base text-[#F5D061] tabular-nums">
                          ${totalCartFob.toLocaleString('en-US')}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={repForm.companyName}
                          onChange={(e) => setRepForm((p) => ({ ...p, companyName: e.target.value }))}
                          placeholder={isRtl ? 'اسم الشركة المستوردة' : 'Company Name'}
                          className="h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                        />
                        <input
                          type="tel"
                          value={repForm.phone}
                          onChange={(e) => setRepForm((p) => ({ ...p, phone: e.target.value }))}
                          placeholder={isRtl ? 'رقم الواتساب / الهاتف' : 'WhatsApp / Phone'}
                          className="h-10 px-3 rounded-xl bg-[#042112] border border-[#D4AF37]/45 text-xs text-white"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={submittingRfq}
                        onClick={() =>
                          void handleSubmitGnhRequest(
                            'طلب عرض سعر تصدير حاويات',
                            `الأصناف: ${quoteCart.map((c) => `${c.titleAr} (${c.tons} طن)`).join(' + ')} | إجمالي FOB $${totalCartFob}`
                          )
                        }
                        className="w-full min-h-[44px] rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {submittingRfq
                            ? isRtl ? 'جارٍ الإرسال...' : 'Submitting...'
                            : isRtl ? 'إرسال عرض السعر التصديري الآن' : 'Submit Export RFQ'}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* 9. LIVE EXPORT NOTIFICATIONS */}
              {activeModal === 'notifications' && (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#042112] border border-[#F5D061]/45 p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#F5D061]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'موسم تصدير الفراولة والموالح نشط الآن' : 'Strawberries & Citrus Season Live'}</span>
                    </div>
                    <p className="text-[11px] text-[#CBE7D6]">
                      {isRtl
                        ? 'فريق حصاد النيل الأخضر جاهز لاستلام طلبات المعاينة وتحاليل MRL بالمزارع والمحطات المعتمدة.'
                        : 'Agronomy & MRL lab inspection slots open for partner packhouses across Egypt.'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#042112] border border-[#D4AF37]/30 p-3 space-y-1">
                    <div className="text-xs font-black text-white">
                      {isRtl ? 'حاويات 40ft Reefer متاحة أسبوعياً' : 'Weekly 40ft Reefer Sailings'}
                    </div>
                    <p className="text-[11px] text-[#86EFAC]">
                      {isRtl
                        ? 'إبحار منتظم من الإسكندرية ودمياط وبورسعيد إلى موانئ أوروبا والخليج.'
                        : 'Weekly reefer departures from Alexandria, Damietta & Port Said.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
