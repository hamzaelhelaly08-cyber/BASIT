import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  X,
  Printer,
  Download,
  CheckCircle2,
  Eye,
  AlertCircle,
  Loader2,
  Layers,
  Pencil,
  Calculator,
  Plus,
  Trash2,
  RotateCcw,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { PrintableDocData, PrintableDocType } from '../types/dashboard';
import { BasitBrandMark } from './BasitBrandMark';
import { SmartVoiceMicButton } from './SmartVoiceMicButton';
import {
  buildOfficialPdfFilename,
  exportElementsToA4Pdf,
  paginateRowsForA4,
  triggerCleanA4Print,
} from '../lib/pdfExport';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: PrintableDocType;
  customData?: Partial<PrintableDocData>;
}

interface AccountingConfig {
  showSummary: boolean;
  currency: string;
  discountPct: number;
  taxPct: number;
  extraFees: number;
}

interface EditableDocState {
  doc: PrintableDocData;
  deliveryStatusLabel: string;
  accounting: AccountingConfig;
}

const ARABIC_TO_LATIN_DIGITS: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

function normalizeDigits(raw: string | number | undefined): string {
  return String(raw ?? '')
    .replace(/[٠-٩]/g, (d) => ARABIC_TO_LATIN_DIGITS[d] || d)
    .replace(/٫/g, '.')
    .replace(/,/g, '');
}

function parseNumericValue(raw: string | number | undefined): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const normalized = normalizeDigits(raw).trim();
  if (!normalized) return null;
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : null;
}

function parseMonetaryLineTotal(
  item: PrintableDocData['items'][number]
): number | null {
  const qty = parseNumericValue(item.quantity);
  const price = parseNumericValue(item.unitPrice);
  const totalRaw = String(item.totalPrice ?? '').trim();
  const normTotal = normalizeDigits(totalRaw);

  // Exclude stage/label markers or percentages like "المرحلة 01", "البند 03", "100%"
  if (
    totalRaw.includes('المرحلة') ||
    totalRaw.includes('البند') ||
    totalRaw.includes('%') ||
    totalRaw.includes('سعر اختبار') ||
    totalRaw.includes('شهادة')
  ) {
    if (qty !== null && price !== null && !String(item.unitPrice || '').includes('%')) {
      return qty * price;
    }
    return null;
  }

  // If totalPrice is a pure number or includes a currency unit, trust its numeric value
  const isPureNumeric = /^-?\d+(?:\.\d+)?$/.test(normTotal);
  const hasCurrencyHint = /(ج\.م|EGP|SAR|AED|QAR|OMR|USD|ر\.س|د\.إ|ر\.ق|ر\.ع|\$)/i.test(
    totalRaw
  );
  if (isPureNumeric || hasCurrencyHint) {
    const parsed = parseNumericValue(normTotal);
    if (parsed !== null) return parsed;
  }

  // Otherwise fallback to qty * unitPrice when both are numeric
  if (qty !== null && price !== null) {
    return qty * price;
  }

  return null;
}

function formatMoney(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${currency}`;
}

function buildDefaultDoc(
  docType: PrintableDocType,
  customData?: Partial<PrintableDocData>
): PrintableDocData {
  const todayStr = new Date().toISOString().slice(0, 10);
  const dateSeqCode = todayStr.replace(/-/g, '');

  switch (docType) {
    case 'quotation':
      return {
        type: 'quotation',
        titleAr: 'عرض سعر توريد وجبات إعاشة رسمية ومعتمدة (بوالص الشحن البحري والتصدير)',
        documentNumber: `BASIT-EXP-${dateSeqCode}-01`,
        issueDate: todayStr,
        recipientName: 'السادة / لجنة إدارة الخدمات والمشتريات والتصدير البحري',
        recipientOrg:
          customData?.recipientOrg || 'منشأة عملاء تجريبية — مستشفى / شركة صناعية / موانئ التصدير',
        recipientLocation: 'القاهرة الكبرى — موانئ الإسكندرية والعين السخنة (بوالص الشحن البحري)',
        items: [
          {
            description:
              'وجبة غداء مطبوخة ساخنة معقمة للتصدير البحري (بروتين 180 جم + أرز بسمتي + خضار + سلطة + خبز)',
            portionSpec: 'عبوة تصديرية محكمة 450 جم',
            quantity: '1,200 وجبة/يوم',
            unitPrice: '145.00 ج.م',
            totalPrice: '174,000 ج.م/يوم',
          },
          {
            description:
              'وجبة علاجية مقيدة للمرضى (قليلة الصوديوم والدهون مع بطاقة تتبع حراري للتصدير)',
            portionSpec: '400 جم موزونة بالجرام',
            quantity: '600 وجبة/يوم',
            unitPrice: '135.00 ج.م',
            totalPrice: '81,000 ج.م/يوم',
          },
          {
            description:
              'وجبة إفطار صباحي متكامل (جبن معقم، بيض، عسل، زبادي، عيش بلدي ساخن)',
            portionSpec: 'عبوة معقمة مفرغة',
            quantity: '800 وجبة/يوم',
            unitPrice: '65.00 ج.م',
            totalPrice: '52,000 ج.م/يوم',
          },
        ],
        notes: [
          'بوليصة الشحن البحري وتصدير الإعاشة خاضعة للمعايير الدولية وتتبع الحاويات المبردة (+1° إلى +4° م).',
          'التوريد خاضع لرقابة صارمة وفق معايير سلامة الغذاء ومراقبة الهايجين اليومية HACCP.',
          'فترة سريان العرض: 30 يوماً من تاريخ الإصدار المعتمد.',
        ],
        preparedBy: 'مستر / أحمد ديب (مدير التشغيل والمحتوى والتصدير البحري)',
        approvedBy: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
      };

    case 'test_sample':
      return {
        type: 'test_sample',
        titleAr: 'إذن صرف وتوريد عينة تذوق فنية وبوليصة شحن بحري (TEST SAMPLE)',
        documentNumber: `BASIT-EXP-${dateSeqCode}-02`,
        issueDate: todayStr,
        recipientName: 'م/ إبراهيم حلمي (مسؤول الخدمات الإدارية والتصدير)',
        recipientOrg:
          customData?.recipientOrg || 'شركة عملاء صناعية — موانئ التصدير والخدمات اللوجستية',
        recipientLocation: 'المنطقة الصناعية الثالثة — بوالص الشحن البحري',
        items: [
          {
            description:
              'عينة وجبة دجاج جريل مشوي مع أرز بسمتي بالخلطة وخضار سوتيه (مخصصة للتصدير البحري)',
            portionSpec: 'عبوة فحص معقمة',
            quantity: '5 عينات',
            unitPrice: 'مجاني للتذوق',
            totalPrice: '0.00 ج.م',
          },
          {
            description:
              'عينة وجبة كفتة بلدي مشوية على الفحم مع طحينة وسلطة خضراء',
            portionSpec: 'عبوة حرارية ساخنة',
            quantity: '5 عينات',
            unitPrice: 'مجاني للتذوق',
            totalPrice: '0.00 ج.م',
          },
        ],
        notes: [
          'هذه العينة مخصصة لأغراض التذوق والتقييم الفني الداخلي لبوالص الشحن البحري.',
          'تسلم الوجبات بدرجة حرارة لا تقل عن +68° م في حافظات طعام حرارية مختومة.',
        ],
        preparedBy: 'شيف / عصام الدسوقي (رئيس مطبخ هنجر استيشن)',
        approvedBy: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
      };

    case 'haccp_certificate':
      return {
        type: 'haccp_certificate',
        titleAr: 'تقرير التفتيش ومطابقة سلامة الغذاء وبوالص الشحن البحري HACCP',
        documentNumber: `BASIT-EXP-${dateSeqCode}-03`,
        issueDate: todayStr,
        recipientName: 'إدارة مراقبة الجودة والمنشآت الصحية والتصدير',
        recipientOrg:
          customData?.recipientOrg ||
          'الشركة الوطنية اللوجستية — المطابخ المركزية ومحطات الشحن البحري',
        recipientLocation:
          'المطابخ المركزية وخطوط الشحن البحري والتصدير الدولي',
        items: [
          {
            description:
              'معايرة ثلاجات الحفظ وسيارات النقل المبرد وبحري الحاويات (+1° إلى +4° م)',
            portionSpec: 'تتبع حراري رقمي',
            quantity: '18 جهاز فحص',
            unitPrice: 'مطابق للمعايير',
            totalPrice: 'نسبة الالتزام 100%',
          },
          {
            description:
              'فحص درجات الطهي المركزي بالمسابر الإلكترونية وبوالص الشحن الدولي',
            portionSpec: 'فحص لكل دفعة طهي',
            quantity: '42 وجبة مفحوصة',
            unitPrice: 'مطابق للمعايير',
            totalPrice: 'درجة أمان قصوى',
          },
        ],
        notes: [
          'تمت مراجعة الاشتراطات الصحية لجميع العاملين وثبوت سريان الشهادات الصحية.',
          'التخزين والتبريد والتعبئة تمت وفق متطلبات سلامة الغذاء والشحن البحري المعتمدة.',
        ],
        preparedBy: 'د/ ريهام السعدني (مسؤول الهايجين وسلامة الغذاء)',
        approvedBy: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
      };

    case 'menu_catalog':
      return {
        type: 'menu_catalog',
        titleAr: 'كتالوج قائمة الوجبات والمنيوهات المؤسسية وبوالص الشحن البحري',
        documentNumber: `BASIT-EXP-${dateSeqCode}-04`,
        issueDate: todayStr,
        recipientName: 'السادة / مسؤولو المشتريات والتصدير البحري',
        recipientOrg:
          customData?.recipientOrg || 'كافة المنشآت والشركات المتعاقدة في التصدير البحري',
        recipientLocation: 'القاهرة الكبرى · أرض المعارض · موانئ التصدير البحري',
        items: [
          {
            description:
              'وجبة دجاج شواية متبل (220 جم) + أرز بسمتي + خضار + سلطة + خبز',
            portionSpec: '480 جم صافي معقمة',
            quantity: 'توريد يومي',
            unitPrice: '135.00 ج.م',
            totalPrice: 'سعر اختبار',
          },
          {
            description:
              'وجبة كفتة مشوية على الفحم (180 جم) + مكرونة + طحينة + خبز',
            portionSpec: '450 جم حرارية',
            quantity: 'توريد يومي',
            unitPrice: '140.00 ج.م',
            totalPrice: 'سعر اختبار',
          },
        ],
        notes: [
          'الأسعار المعروضة هي أسعار تجريبية لاختبار نظام PDF وبوالص الشحن البحري.',
          'التعبئة بنظام الإغلاق الحراري السريع لضمان الجودة وسلامة التوصيل البحري والتصدير.',
        ],
        preparedBy: 'شيف / عصام الدسوقي (رئيس المطبخ المركزي)',
        approvedBy: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
      };

    case 'charity_delegation':
      return {
        type: 'charity_delegation',
        titleAr: 'شهادة توكيل إطعام شرعي وتوزيع وجبات إغاثة وبوالص التصدير',
        documentNumber: `BASIT-EXP-${dateSeqCode}-05`,
        issueDate: todayStr,
        recipientName: 'المتبرع الكريم',
        recipientOrg:
          customData?.recipientOrg ||
          'قطاع الإطعام الخيري والإغاثة — الوطنية اللوجستية',
        recipientLocation: 'نطاق التوزيع الميداني المعتمد',
        items: [
          {
            description:
              'وجبات إطعام ساخنة متكاملة (أرز بسمتي + ربع دجاجة + خضار + خبز + فاكهة)',
            portionSpec: 'وجبة طعام مشبعة',
            quantity: '10 وجبات',
            unitPrice: 'تجهيز كامل',
            totalPrice: 'شهادة توكيل معتمدة',
          },
        ],
        notes: [
          'تم إعداد وطبخ الوجبات في المطابخ المركزية المعتمدة بمنصة BASIT | باسط وفق اشتراطات سلامة الغذاء.',
        ],
        preparedBy: 'لجنة الإطعام الخيري والإغاثة',
        approvedBy: 'م/ مصطفى شعبان (المسؤول الأعلى للعمليات)',
      };

    case 'commercial_invoice':
      return {
        type: 'commercial_invoice',
        titleAr: 'COMMERCIAL INVOICE — فاتورة تجارية رسمية (الشحن البحري والتصدير)',
        documentNumber: `INV-${dateSeqCode}-8842`,
        issueDate: todayStr,
        recipientName: 'HAMBURG GLOBAL TRADING GMBH',
        recipientOrg: customData?.recipientOrg || 'Speicherstadt, Brooktorkai 18, 20457 Hamburg, Germany',
        recipientLocation: 'Port Said East Port, Egypt — Port of Hamburg, Germany',
        items: [
          {
            description: 'Premium PET Plastic Bottles 500ml (عبوات بلاستيكية سعة 500 مل - للاستخدام الغذائي)',
            portionSpec: '3923.30.00 | 500 CTNS (50,000 Pcs)',
            quantity: '500 CTNS',
            unitPrice: '$10.00',
            totalPrice: '$5,000.00',
          },
          {
            description: 'Screw Caps & Tamper-Evident Closures 28mm (أغطية بلاستيكية مقلوبة 28 مم - كرتونة تصدير)',
            portionSpec: '3923.50.10 | 200 CTNS (100,000 Pcs)',
            quantity: '200 CTNS',
            unitPrice: '$8.50',
            totalPrice: '$1,700.00',
          },
        ],
        notes: [
          'TOTAL PACKAGES: 700 Cartons / 10 Pallets · GROSS WEIGHT: 6,450.00 KGS · NET WEIGHT: 5,980.00 KGS',
          'MEASUREMENT: 36.50 CBM · CONTAINER NO.: OOCU-482910-3 / 1x40\' HC · SEAL NO.: EMCS-094125',
          'BANKING DETAILS: Beneficiary: BASIT INTERNATIONAL EXPORT CO. · Bank: National Bank of Egypt, Main Branch Cairo · IBAN: EG420002001000000123456789012 · SWIFT: NBEGEGXX',
          'We hereby certify that this invoice is true and correct, and that the goods are of Egyptian origin.'
        ],
        preparedBy: 'Authorized Export Officer — BASIT | باسط',
        approvedBy: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
      };

    case 'operations_order':
    default:
      return {
        type: 'operations_order',
        titleAr: 'أمر التشغيل النهائي وبوليصة الشحن البحري والتصدير اللوجستي',
        documentNumber: `BASIT-EXP-${dateSeqCode}-06`,
        issueDate: todayStr,
        recipientName: 'عناية: مستر / أحمد شوقي',
        recipientOrg: customData?.recipientOrg || 'إدارة التشغيل والتوريد والتصدير البحري',
        recipientLocation: 'تسليم مباشر — بوالص الشحن البحري وحاويات التصدير',
        items: [
          {
            description:
              'وجبات الإفطار الصباحية القياسية (فول بالزيت والطحينة + بيض مسلوق + خبز بلدي طازج)',
            portionSpec: 'عبوة صباحية محكمة',
            quantity: 'حسب خطة الوردية',
            unitPrice: 'توريد معتمد',
            totalPrice: 'المرحلة 01',
          },
          {
            description:
              'وجبات الغداء الحرارية الساخنة (بروتين مطهو + أرز بسمتي + خضار سوتيه + سلطة)',
            portionSpec: 'عبوة حرارية +68° م',
            quantity: 'حسب خطة الوردية',
            unitPrice: 'توريد معتمد',
            totalPrice: 'المرحلة 02',
          },
          {
            description:
              'جبنة نستون — مرفق المواصفات: علبة جبنة نستون معتمدة مغلفة صحياً ومؤمّنة بالكامل ضمن البند (تغليف محكم الغلق وحفظ مبرد ضمن البند 3 فقط دون تكرار)',
            portionSpec: 'علبة جبنة نستون قياسية مبردة',
            quantity: 'بند موحد',
            unitPrice: 'معتمد نهائياً',
            totalPrice: 'البند 03',
          },
          {
            description:
              'التعبئة النهائية وسلسلة التبريد والنقل المبرد وبوالص الشحن البحري حتى بوابة التسليم',
            portionSpec: '+1° إلى +4° م',
            quantity: 'تشغيل يومي',
            unitPrice: 'جاهز للتنفيذ',
            totalPrice: 'المرحلة 04',
          },
        ],
        notes: [
          'يُنفّذ أمر التشغيل النهائي وبوليصة الشحن البحري فوراً بالبنود الأربعة المعتمدة فقط، مع دمج شرح ومواصفات علبة جبنة نستون داخل البند (3) وإلغاء البند (5) نهائياً.',
          'الالتزام التام بمعايير السلامة الغذائية وحفظ الشحن البحري أثناء التعبئة والتسليم.',
        ],
        preparedBy: '',
        approvedBy: '',
      };
  }
}

function buildInitialEditableState(
  docType: PrintableDocType,
  customData?: Partial<PrintableDocData>
): EditableDocState {
  const doc = buildDefaultDoc(docType, customData);
  return {
    doc,
    deliveryStatusLabel: 'جاهز للتشغيل الفوري',
    accounting: {
      showSummary: docType === 'quotation',
      currency: 'ج.م',
      discountPct: 0,
      taxPct: 0,
      extraFees: 0,
    },
  };
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  initialType = 'quotation',
  customData,
}) => {
  const [docType, setDocType] = useState<PrintableDocType>(initialType);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [includeExtendedTestRows, setIncludeExtendedTestRows] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [draftsByType, setDraftsByType] = useState<
    Partial<Record<PrintableDocType, EditableDocState>>
  >({});

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setDocType(initialType);
      setPdfFeedback(null);
    }
  }, [isOpen, initialType]);

  const activeState: EditableDocState = useMemo(() => {
    const saved = draftsByType[docType];
    if (saved) return saved;
    return buildInitialEditableState(docType, customData);
  }, [draftsByType, docType, customData]);

  const doc: PrintableDocData = useMemo(() => {
    if (!includeExtendedTestRows) return activeState.doc;
    const extraRows = Array.from({ length: 12 }, (_, idx) => ({
      description: `بند اختبار إضافي (${idx + 1}) للتحقق من تعدد صفحات A4 وعدم قص الجدول`,
      portionSpec: 'حصة قياسية 420 جم',
      quantity: `${(idx + 2) * 50} وحدة`,
      unitPrice: `${95 + idx * 5}.00 ج.م`,
      totalPrice: `${((idx + 2) * 50 * (95 + idx * 5)).toLocaleString()} ج.م`,
    }));
    return {
      ...activeState.doc,
      items: [...activeState.doc.items, ...extraRows],
    };
  }, [activeState.doc, includeExtendedTestRows]);

  const accountingTotals = useMemo(() => {
    let subtotal = 0;
    let numericRowsCount = 0;
    for (const item of doc.items) {
      const val = parseMonetaryLineTotal(item);
      if (val !== null) {
        subtotal += val;
        numericRowsCount += 1;
      }
    }
    const { discountPct, taxPct, extraFees } = activeState.accounting;
    const discountAmount = subtotal * (Math.max(0, discountPct) / 100);
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const taxAmount = afterDiscount * (Math.max(0, taxPct) / 100);
    const grandTotal = afterDiscount + taxAmount + Math.max(0, extraFees);
    return {
      numericRowsCount,
      subtotal,
      discountAmount,
      taxAmount,
      extraFees: Math.max(0, extraFees),
      grandTotal,
    };
  }, [doc.items, activeState.accounting]);

  const itemPages = useMemo(
    () => paginateRowsForA4(doc.items, 7, 11),
    [doc.items]
  );

  useEffect(() => {
    pageRefs.current = pageRefs.current.slice(0, itemPages.length);
  }, [itemPages.length]);

  const updateActiveState = useCallback(
    (updater: (prev: EditableDocState) => EditableDocState) => {
      setDraftsByType((prev) => {
        const current =
          prev[docType] || buildInitialEditableState(docType, customData);
        return {
          ...prev,
          [docType]: updater(current),
        };
      });
    },
    [docType, customData]
  );

  const handleUpdateDocField = <K extends keyof PrintableDocData>(
    field: K,
    value: PrintableDocData[K]
  ) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        [field]: value,
      },
    }));
  };

  const handleUpdateItem = (
    idx: number,
    field: 'description' | 'portionSpec' | 'quantity' | 'unitPrice' | 'totalPrice',
    value: string,
    autoCompute = true
  ) => {
    updateActiveState((prev) => {
      const nextItems = prev.doc.items.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [field]: value };
        if (autoCompute && (field === 'quantity' || field === 'unitPrice')) {
          const qty = parseNumericValue(updated.quantity);
          const price = parseNumericValue(updated.unitPrice);
          if (qty !== null && price !== null && !String(updated.unitPrice || '').includes('%')) {
            updated.totalPrice = formatMoney(qty * price, prev.accounting.currency);
          }
        }
        return updated;
      });
      const autoEnableSummary =
        prev.accounting.showSummary ||
        (field === 'unitPrice' && parseNumericValue(value) !== null);
      return {
        ...prev,
        doc: { ...prev.doc, items: nextItems },
        accounting: {
          ...prev.accounting,
          showSummary: autoEnableSummary,
        },
      };
    });
  };

  const handleRecalculateAll = () => {
    updateActiveState((prev) => {
      const nextItems = prev.doc.items.map((row) => {
        const qty = parseNumericValue(row.quantity);
        const price = parseNumericValue(row.unitPrice);
        if (qty !== null && price !== null && !String(row.unitPrice || '').includes('%')) {
          return {
            ...row,
            totalPrice: formatMoney(qty * price, prev.accounting.currency),
          };
        }
        return row;
      });
      return {
        ...prev,
        doc: { ...prev.doc, items: nextItems },
        accounting: {
          ...prev.accounting,
          showSummary: true,
        },
      };
    });
    setPdfFeedback({
      type: 'success',
      text: 'تم إعادة احتساب جميع البنود والإجماليات الحسابية بنجاح.',
    });
  };

  const handleAddItemRow = () => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        items: [
          ...prev.doc.items,
          {
            description: 'بند جديد — وجبة / خدمة توريد إضافية',
            portionSpec: '450 جم قياسي',
            quantity: '100',
            unitPrice: '0',
            totalPrice: `0 ${prev.accounting.currency}`,
          },
        ],
      },
      accounting: {
        ...prev.accounting,
        showSummary: true,
      },
    }));
  };

  const handleRemoveItemRow = (idx: number) => {
    updateActiveState((prev) => {
      if (prev.doc.items.length <= 1) return prev;
      return {
        ...prev,
        doc: {
          ...prev.doc,
          items: prev.doc.items.filter((_, i) => i !== idx),
        },
      };
    });
  };

  const handleMoveItemRow = (idx: number, direction: -1 | 1) => {
    updateActiveState((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev.doc.items.length) return prev;
      const nextItems = [...prev.doc.items];
      const [moved] = nextItems.splice(idx, 1);
      nextItems.splice(target, 0, moved);
      return {
        ...prev,
        doc: { ...prev.doc, items: nextItems },
      };
    });
  };

  const handleUpdateNote = (idx: number, text: string) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        notes: prev.doc.notes.map((n, i) => (i === idx ? text : n)),
      },
    }));
  };

  const handleAddNote = () => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        notes: [...prev.doc.notes, 'ملاحظة فنية أو مالية إضافية...'],
      },
    }));
  };

  const handleRemoveNote = (idx: number) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        notes: prev.doc.notes.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleResetCurrentTemplate = () => {
    setDraftsByType((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
    setPdfFeedback({
      type: 'success',
      text: 'تمت استعادة البيانات الافتراضية لهذا المستند بنجاح.',
    });
  };

  if (!isOpen) return null;

  const getValidPageElements = (): HTMLElement[] =>
    pageRefs.current
      .slice(0, itemPages.length)
      .filter((el): el is HTMLDivElement => el !== null);

  const handlePrint = () => {
    setPdfFeedback(null);
    const els = getValidPageElements();
    if (els.length === 0) {
      setPdfFeedback({
        type: 'error',
        text: 'تعذر العثور على صفحات المستند للطباعة. تأكد من تفعيل المعاينة أولاً.',
      });
      return;
    }
    triggerCleanA4Print(els);
  };

  const handleDownloadPdf = async () => {
    setPdfFeedback(null);
    const els = getValidPageElements();
    if (els.length === 0) {
      setPdfFeedback({
        type: 'error',
        text: 'يرجى تفعيل المعاينة أولاً لتصدير ملف PDF.',
      });
      return;
    }
    setIsExportingPdf(true);
    try {
      const filename = buildOfficialPdfFilename(
        doc.type,
        doc.documentNumber,
        doc.issueDate
      );
      const res = await exportElementsToA4Pdf({
        pageElements: els,
        filename,
      });

      if (res.success) {
        setPdfFeedback({
          type: 'success',
          text: `تم إنشاء وتنزيل ملف PDF بنجاح: ${res.filename} (${res.pageCount} صفحة A4)`,
        });
      } else {
        setPdfFeedback({
          type: 'error',
          text: res.errorMessage || 'حدث خطأ أثناء توليد ملف PDF.',
        });
      }
    } finally {
      setIsExportingPdf(false);
    }
  };

  const isFinancialCols =
    activeState.accounting.showSummary ||
    doc.type === 'quotation' ||
    doc.type === 'menu_catalog';

  const hasCustomEdits = Boolean(draftsByType[docType]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#250027]/85 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-6xl rounded-2xl basit-royale-card border border-[#F5B335] shadow-2xl flex flex-col max-h-[95vh] text-white overflow-hidden">
        {/* Controls Toolbar */}
        <div className="p-3 sm:p-4 border-b border-[#F5B335]/35 flex flex-wrap items-center justify-between gap-2.5 bg-[#38003C] print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#FFD966]">
              {doc.documentNumber}
            </span>
            <span className="text-sm font-black text-white">
              معاينة وتعديل وحسابات المستند (A4 RTL)
            </span>
          </div>

          {/* Template Switcher */}
          <div className="flex items-center gap-1 bg-[#250027] border border-[#F5B335]/40 p-1 rounded-xl text-xs font-bold overflow-x-auto max-w-full">
            {(
              [
                ['quotation', 'عرض سعر رسمي'],
                ['commercial_invoice', 'فاتورة تجارية (Invoice)'],
                ['haccp_certificate', 'تقرير HACCP'],
                ['test_sample', 'إذن عينة TEST'],
                ['menu_catalog', 'كتالوج المنيوهات'],
                ['charity_delegation', 'شهادة إطعام'],
                ['operations_order', 'أمر تشغيل'],
              ] as [PrintableDocType, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDocType(key);
                  setPdfFeedback(null);
                }}
                className={`px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  docType === key
                    ? 'basit-glass-btn-primary text-white shadow-xs'
                    : 'text-[#F8D7EA] hover:bg-[#4A004F] hover:text-[#FFD966]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditMode((p) => !p)}
              className={`px-3.5 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer border transition-all ${
                isEditMode
                  ? 'basit-glass-btn-primary text-white shadow-md'
                  : 'bg-[#4A004F] border-[#F5B335]/70 text-[#FFD966] hover:bg-[#750068]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{isEditMode ? 'إغلاق أداة التعديل ✓' : 'تعديل وإنشاء الحسابات'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewExpanded((p) => !p)}
              className="px-3 py-2 rounded-xl bg-[#4A004F] border border-[#F5B335]/50 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:bg-[#750068]"
            >
              <Eye className="w-3.5 h-3.5 text-[#FFD966]" />
              <span>{isPreviewExpanded ? 'المعاينة مفعّلة' : 'إظهار المعاينة'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIncludeExtendedTestRows((p) => !p)}
              className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer border ${
                includeExtendedTestRows
                  ? 'basit-glass-btn-yellow text-[#250027] border-[#FFE89E]'
                  : 'bg-[#4A004F] border-[#F5B335]/50 text-white hover:bg-[#750068]'
              }`}
              title="تفعيل صفوف اختبارية متعددة لاختبار تعدد صفحات A4"
            >
              <Layers className={`w-3.5 h-3.5 ${includeExtendedTestRows ? 'text-[#250027]' : 'text-[#FFD966]'}`} />
              <span>
                {includeExtendedTestRows
                  ? `متعدد الصفحات (${itemPages.length} صفحة)`
                  : 'اختبار تعدد الصفحات'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 rounded-xl basit-green-pill disabled:opacity-60 text-white font-black text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              {isExportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{isExportingPdf ? 'جاري التجهيز...' : 'تنزيل PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white font-black text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#FFD966]" />
              <span>طباعة A4</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="p-2 rounded-xl bg-[#4A004F] text-[#FFD966] hover:text-white hover:bg-[#750068] border border-[#F5B335]/50 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status / Error Banner */}
        {pdfFeedback && (
          <div
            className={`px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-3 border-b print:hidden ${
              pdfFeedback.type === 'success'
                ? 'bg-emerald-950/85 text-emerald-200 border-[#52B714]'
                : 'bg-rose-950/85 text-rose-200 border-rose-500'
            }`}
          >
            <div className="flex items-center gap-2">
              {pdfFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#65C41C] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{pdfFeedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setPdfFeedback(null)}
              className="text-xs underline cursor-pointer text-[#FFD966]"
            >
              إخفاء
            </button>
          </div>
        )}

        {/* Main Scrollable Content: Interactive Edit & Accounting Panel + Live A4 Pages */}
        <div className="flex-1 overflow-y-auto bg-[#250027]">
          {isEditMode && (
            <div
              dir="rtl"
              className="p-3 sm:p-5 bg-[#2D0030] border-b-2 border-[#F5B335]/50 space-y-5 print:hidden text-white"
            >
              {/* Editor Header + Quick Accounting Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#F5B335]/30">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl basit-islamic-royal-surface text-white flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4 text-[#FFD966]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">
                      أداة تعديل المستند وإنشاء الحسابات المباشرة
                    </h3>
                    <p className="text-[11px] font-medium text-[#F8D7EA]">
                      عدّل أي بيان أو أضف بنوداً وكميات وأسعاراً وسيتم تحديث المعاينة وملف PDF فوراً.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-44">
                    <SmartVoiceMicButton
                      context="printable_report_dictation"
                      labelAr="المايك الذكي للأمر الصوتي"
                      onParsed={(parsed) => {
                        const desc = parsed.purpose || parsed.partyName || 'بند تم إملاؤه صوتياً (بوليصة شحن بحري)';
                        const amt = parsed.amountEGP || 150;
                        updateActiveState((prev) => ({
                          ...prev,
                          doc: {
                            ...prev.doc,
                            items: [
                              ...prev.doc.items,
                              {
                                description: desc,
                                portionSpec: 'تصدير بحري قياسي',
                                quantity: '100',
                                unitPrice: `${amt} ج.م`,
                                totalPrice: `${amt * 100} ج.م`,
                              },
                            ],
                          },
                          accounting: { ...prev.accounting, showSummary: true },
                        }));
                        setPdfFeedback({
                          type: 'success',
                          text: `تمت إضافة بند بوليصة الشحن البحري صوتياً: «${desc}»`,
                        });
                      }}
                      onError={(msg) => setPdfFeedback({ type: 'error', text: msg })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRecalculateAll}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl basit-green-pill text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>احتساب كل الصفوف والإجمالي</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#FFD966]" />
                    <span>إضافة بند جديد</span>
                  </button>
                  {hasCustomEdits && (
                    <button
                      type="button"
                      onClick={handleResetCurrentTemplate}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#4A004F]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>استعادة الافتراضي</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Section 1: Document Header & Recipient Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-black text-[#FFD966] mb-1">
                    عنوان المستند الرئيسي
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.titleAr}
                    onChange={(e) => handleUpdateDocField('titleAr', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    رقم المستند
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activeState.doc.documentNumber}
                    onChange={(e) => handleUpdateDocField('documentNumber', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    تاريخ الإصدار
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={activeState.doc.issueDate}
                    onChange={(e) => handleUpdateDocField('issueDate', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    الموجه إليه / عناية
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.recipientName}
                    onChange={(e) => handleUpdateDocField('recipientName', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    الجهة / الإدارة
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.recipientOrg}
                    onChange={(e) => handleUpdateDocField('recipientOrg', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    نطاق التشغيل والتسليم
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.recipientLocation}
                    onChange={(e) => handleUpdateDocField('recipientLocation', e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#FFD966] mb-1">
                    حالة التنفيذ / الاعتماد
                  </label>
                  <input
                    type="text"
                    value={activeState.deliveryStatusLabel}
                    onChange={(e) =>
                      updateActiveState((prev) => ({
                        ...prev,
                        deliveryStatusLabel: e.target.value,
                      }))
                    }
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-black text-[#FFD966] mb-1">
                    إعداد ومراجعة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.preparedBy}
                    onChange={(e) => handleUpdateDocField('preparedBy', e.target.value)}
                    placeholder="مثال: م/ أحمد ديب — مدير التشغيل"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-black text-[#FFD966] mb-1">
                    اعتماد الإدارة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={activeState.doc.approvedBy}
                    onChange={(e) => handleUpdateDocField('approvedBy', e.target.value)}
                    placeholder="مثال: م/ مصطفى شعبان — مدير العمليات المركزية"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                  />
                </div>
              </div>

              {/* Section 2: Editable Line Items + Auto Calculation */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-[#FFD966]">
                    جدول البنود والحسابات ({activeState.doc.items.length} بند — أدخل رقماً في الكمية والسعر ليتم الحساب تلقائياً)
                  </h4>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pe-1">
                  {activeState.doc.items.map((item, idx) => (
                    <div
                      key={`edit-row-${idx}`}
                      className="p-2.5 rounded-xl basit-glass-tile border border-[#F5B335]/45 grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs"
                    >
                      <div className="md:col-span-4 space-y-1">
                        <span className="text-[10px] font-bold text-[#FFD966]">
                          #{idx + 1} بيان الصنف / البند
                        </span>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-[#38003C] text-white border border-[#F5B335]/50 font-bold"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#FFD966]">
                          المعيار / الوزن
                        </span>
                        <input
                          type="text"
                          value={item.portionSpec || ''}
                          onChange={(e) => handleUpdateItem(idx, 'portionSpec', e.target.value)}
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-[#38003C] text-white border border-[#F5B335]/50 font-medium"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#FFD966]">
                          الكمية
                        </span>
                        <input
                          type="text"
                          value={String(item.quantity ?? '')}
                          onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-[#38003C] text-white border border-[#F5B335]/50 font-bold tabular-nums"
                        />
                      </div>

                      <div className="md:col-span-1 space-y-1">
                        <span className="text-[10px] font-bold text-[#FFD966]">
                          السعر/الحالة
                        </span>
                        <input
                          type="text"
                          value={String(item.unitPrice ?? '')}
                          onChange={(e) => handleUpdateItem(idx, 'unitPrice', e.target.value)}
                          className="w-full min-h-[36px] px-2 rounded-lg bg-[#38003C] text-white border border-[#F5B335]/50 font-bold tabular-nums"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#FFD966]">
                          الإجمالي/المرجع
                        </span>
                        <input
                          type="text"
                          value={String(item.totalPrice ?? '')}
                          onChange={(e) =>
                            handleUpdateItem(idx, 'totalPrice', e.target.value, false)
                          }
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-[#38003C] border border-[#FFD966]/70 font-black text-[#FFD966] tabular-nums"
                        />
                      </div>

                      <div className="md:col-span-1 flex items-center justify-end gap-1 pt-3 md:pt-4">
                        <button
                          type="button"
                          onClick={() => handleMoveItemRow(idx, -1)}
                          disabled={idx === 0}
                          aria-label="تحريك لأعلى"
                          className="p-1.5 rounded-lg bg-[#38003C] border border-[#F5B335]/50 text-[#FFD966] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItemRow(idx, 1)}
                          disabled={idx === activeState.doc.items.length - 1}
                          aria-label="تحريك لأسفل"
                          className="p-1.5 rounded-lg bg-[#38003C] border border-[#F5B335]/50 text-[#FFD966] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          disabled={activeState.doc.items.length <= 1}
                          aria-label="حذف البند"
                          className="p-1.5 rounded-lg bg-rose-950/80 border border-rose-500/70 text-rose-300 disabled:opacity-35 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: Financial Calculator Summary & Tax/Discount Controls */}
              <div className="p-3.5 rounded-2xl basit-glass-tile border border-[#F5B335]/60 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 font-black text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeState.accounting.showSummary}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: {
                            ...prev.accounting,
                            showSummary: e.target.checked,
                          },
                        }))
                      }
                      className="w-4 h-4 accent-[#FF3BCF] rounded"
                    />
                    <span>إدراج ملخص الحسابات المالية داخل المستند المطبوع وPDF</span>
                  </label>

                  <div className="font-black text-[#FFD966] tabular-nums">
                    الإجمالي الصافي المحسوب: {formatMoney(accountingTotals.grandTotal, activeState.accounting.currency)}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                      العملة
                    </label>
                    <select
                      value={activeState.accounting.currency}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, currency: e.target.value },
                        }))
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-bold"
                    >
                      <option value="ج.م">جنيه مصري (ج.م)</option>
                      <option value="ر.س">ريال سعودي (ر.س)</option>
                      <option value="د.إ">درهم إماراتي (د.إ)</option>
                      <option value="ر.ق">ريال قطري (ر.ق)</option>
                      <option value="ر.ع">ريال عماني (ر.ع)</option>
                      <option value="$">دولار ($)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                      نسبة الخصم (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      dir="ltr"
                      value={activeState.accounting.discountPct}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: {
                            ...prev.accounting,
                            discountPct: Number(e.target.value) || 0,
                          },
                        }))
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                      ضريبة القيمة المضافة (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      dir="ltr"
                      value={activeState.accounting.taxPct}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: {
                            ...prev.accounting,
                            taxPct: Number(e.target.value) || 0,
                          },
                        }))
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                      رسوم / نقل إضافي
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      dir="ltr"
                      value={activeState.accounting.extraFees}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: {
                            ...prev.accounting,
                            extraFees: Number(e.target.value) || 0,
                          },
                        }))
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Editable Notes */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#FFD966]">
                    الملاحظات والاشتراطات الفنية
                  </span>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="px-2.5 py-1 rounded-lg bg-emerald-950/75 border border-[#52B714] text-emerald-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة ملاحظة</span>
                  </button>
                </div>
                <div className="space-y-1.5">
                  {activeState.doc.notes.map((note, idx) => (
                    <div key={`edit-note-${idx}`} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => handleUpdateNote(idx, e.target.value)}
                        className="flex-1 min-h-[36px] px-3 rounded-xl bg-[#38003C] text-white border border-[#F5B335]/55 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNote(idx)}
                        aria-label="حذف الملاحظة"
                        className="p-2 rounded-xl bg-rose-950/80 border border-rose-500/70 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Paginated A4 Canvas Area (Protected via data-no-islamic so PDF/Print remains crisp black-on-white) */}
          <div data-no-islamic="true" className={`p-3 sm:p-6 space-y-6 ${!isPreviewExpanded ? 'hidden' : ''}`}>
            {itemPages.map((pageRows, pageIndex) => {
              const isFirstPage = pageIndex === 0;
              const isLastPage = pageIndex === itemPages.length - 1;
              const startingRowNumber =
                pageIndex === 0 ? 1 : 8 + (pageIndex - 1) * 11;

              return (
                <div
                  key={`a4-page-${pageIndex}`}
                  ref={(el) => {
                    pageRefs.current[pageIndex] = el;
                  }}
                  dir="rtl"
                  className="ce-a4-page mx-auto w-full max-w-[210mm] bg-white text-slate-900 p-7 sm:p-10 shadow-xl border border-slate-300 rounded-lg relative flex flex-col justify-between"
                  style={{ minHeight: '296mm', fontFamily: 'Cairo, sans-serif' }}
                >
                  <div>
                    {/* Repeating Official Header on Every A4 Page */}
                    <div
                      className={`flex items-center justify-between pb-4 mb-5 ${
                        doc.type === 'operations_order'
                          ? 'rounded-2xl bg-[linear-gradient(135deg,#D000A8,#750068,#4A004F)] text-white p-4 border-b-4 border-[#F5B335]'
                          : 'border-b-2 border-[#D000A8]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <BasitBrandMark size="md" isRtl />
                        <div>
                          <div
                            className={`text-lg sm:text-xl font-black leading-tight ${
                              doc.type === 'operations_order' ? 'text-[#FFD966]' : 'text-[#250027]'
                            }`}
                          >
                            BASIT | باسط
                          </div>
                          {doc.type !== 'operations_order' ? (
                            <>
                              <div className="text-xs font-extrabold text-[#D000A8]">
                                الشركة الوطنية اللوجستية — منظومة الإعاشة والمطابخ المركزية
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                س.ت: 19132 · ب.ض: 725-995-758 · ISO 22000 & HACCP
                              </div>
                            </>
                          ) : (
                            <div className="text-xs font-extrabold text-white/90 mt-0.5">
                              أمر التشغيل النهائي المعتمد للتنفيذ الفوري
                            </div>
                          )}
                        </div>
                      </div>

                      <div
                        className={`text-end text-xs space-y-1 ${
                          doc.type === 'operations_order' ? 'text-white' : ''
                        }`}
                      >
                        <div className="font-bold">
                          رقم المستند:{' '}
                          <span
                            className={`font-mono ${
                              doc.type === 'operations_order' ? 'text-[#FFD966]' : 'text-[#D000A8]'
                            }`}
                          >
                            {doc.documentNumber}
                          </span>
                        </div>
                        <div
                          className={`font-mono ${
                            doc.type === 'operations_order' ? 'text-white/85' : 'text-slate-600'
                          }`}
                        >
                          التاريخ: {doc.issueDate}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            doc.type === 'operations_order' ? 'text-[#FFD966]/90' : 'text-slate-500'
                          }`}
                        >
                          صفحة {pageIndex + 1} من {itemPages.length}
                        </div>
                      </div>
                    </div>

                    {/* Document Title & Recipient on Page 1 (or Continuation Banner on Page 2+) */}
                    {isFirstPage ? (
                      <>
                        <div
                          className={`rounded-xl p-3.5 text-center mb-5 border ${
                            doc.type === 'operations_order'
                              ? 'bg-[linear-gradient(135deg,#FFFDF5,#FFEFA8)] border-[#F5B335] text-[#250027]'
                              : 'bg-[#FAF5FC] border-[#D000A8]/25 text-slate-900'
                          }`}
                        >
                          <h2 className="text-base sm:text-lg font-black">
                            {doc.titleAr}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-5 bg-[#FAF5FC] p-3.5 rounded-xl border border-[#D000A8]/20">
                          <div>
                            <span className="text-[#D000A8] font-bold block">
                              {doc.type === 'operations_order' ? 'الموجه إليه:' : 'الجهة الموجه إليها:'}
                            </span>
                            <div className="font-black text-[#250027] text-sm mt-0.5">
                              {doc.recipientName}
                            </div>
                            <div className="text-slate-700 font-bold mt-0.5">
                              {doc.recipientOrg}
                            </div>
                          </div>
                          <div className="sm:text-end">
                            <span className="text-[#D000A8] font-bold block">
                              نطاق التشغيل والتسليم:
                            </span>
                            <div className="font-bold text-slate-900 mt-0.5">
                              {doc.recipientLocation}
                            </div>
                            <div className="text-emerald-700 font-bold mt-0.5">
                              {activeState.deliveryStatusLabel}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-xs font-bold text-slate-700 mb-4 flex items-center justify-between">
                        <span>تابع: {doc.titleAr}</span>
                        <span className="font-mono text-[#D000A8]">
                          {doc.documentNumber}
                        </span>
                      </div>
                    )}

                    {/* Line Items Table (Zero horizontal overflow / never clipped) */}
                    <div className="border border-slate-300 rounded-xl overflow-hidden mb-5">
                      <table className="w-full text-start text-xs border-collapse table-fixed">
                        <thead
                          className={`text-white font-bold ${
                            doc.type === 'operations_order'
                              ? 'bg-[linear-gradient(135deg,#250027,#750068,#D000A8)]'
                              : 'bg-[#4A004F]'
                          }`}
                        >
                          <tr>
                            <th className="p-2.5 w-10 text-center">م</th>
                            <th className="p-2.5 w-[38%] text-start">
                              بيان الصنف والمواصفات الفنية
                            </th>
                            <th className="p-2.5 w-[18%] text-start">
                              المعيار / الوزن
                            </th>
                            <th className="p-2.5 w-[14%] text-center">الكمية</th>
                            <th className="p-2.5 w-[14%] text-end">
                              {isFinancialCols ? 'السعر / الحالة' : 'الحالة'}
                            </th>
                            <th className="p-2.5 w-[16%] text-end">
                              {isFinancialCols ? 'الإجمالي / المرجع' : 'المرجع'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {pageRows.map((item, idx) => (
                            <tr
                              key={`row-${pageIndex}-${idx}`}
                              className="even:bg-[#FAF5FC]/70"
                            >
                              <td className="p-2.5 text-center font-mono font-bold text-[#D000A8] tabular-nums">
                                {startingRowNumber + idx}
                              </td>
                              <td className="p-2.5 font-bold text-slate-900 leading-relaxed break-words">
                                {item.description}
                              </td>
                              <td className="p-2.5 text-slate-700 font-medium break-words">
                                {item.portionSpec || 'معياري'}
                              </td>
                              <td className="p-2.5 text-center font-bold text-slate-900 tabular-nums">
                                {item.quantity}
                              </td>
                              <td className="p-2.5 text-end font-bold text-emerald-700 tabular-nums">
                                {item.unitPrice || '—'}
                              </td>
                              <td className="p-2.5 text-end font-extrabold text-[#D000A8] tabular-nums">
                                {item.totalPrice || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Financial Accounting Summary + Notes & Signatures on Last Page */}
                    {isLastPage && (
                      <div className="ce-keep-together space-y-5">
                        {activeState.accounting.showSummary && (
                          <div className="rounded-xl border border-[#D000A8]/35 bg-[#FDF5FC] p-4 text-xs space-y-2">
                            <div className="flex items-center justify-between border-b border-[#D000A8]/20 pb-1.5">
                              <span className="font-black text-[#750068]">
                                ملخص الحسابات والتكلفة الإجمالية
                              </span>
                              <span className="font-mono text-[11px] font-bold text-slate-500">
                                {accountingTotals.numericRowsCount} بنود محسوبة
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                              <div>
                                <div className="text-slate-500 font-bold">المجموع الفرعي</div>
                                <div className="font-black text-slate-900 tabular-nums mt-0.5">
                                  {formatMoney(accountingTotals.subtotal, activeState.accounting.currency)}
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-500 font-bold">
                                  الخصم ({activeState.accounting.discountPct}%)
                                </div>
                                <div className="font-black text-emerald-700 tabular-nums mt-0.5">
                                  - {formatMoney(accountingTotals.discountAmount, activeState.accounting.currency)}
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-500 font-bold">
                                  الضريبة ({activeState.accounting.taxPct}%)
                                  {accountingTotals.extraFees > 0 ? ' + إضافي' : ''}
                                </div>
                                <div className="font-black text-slate-900 tabular-nums mt-0.5">
                                  + {formatMoney(accountingTotals.taxAmount + accountingTotals.extraFees, activeState.accounting.currency)}
                                </div>
                              </div>
                              <div className="rounded-lg bg-[linear-gradient(135deg,#D000A8,#750068,#4A004F)] text-white p-2 text-center border border-[#F5B335]">
                                <div className="text-[10px] font-bold text-[#FFD966]">
                                  الصافي الإجمالي المستحق
                                </div>
                                <div className="text-sm font-black tabular-nums mt-0.5">
                                  {formatMoney(accountingTotals.grandTotal, activeState.accounting.currency)}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {doc.notes.length > 0 && (
                          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
                            <h4 className="text-xs font-black text-emerald-950 mb-1.5">
                              الملاحظات والاشتراطات الفنية:
                            </h4>
                            <ul className="space-y-1 text-xs text-emerald-900 list-disc list-inside">
                              {doc.notes.map((note, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {note}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {(doc.type !== 'operations_order' ||
                          Boolean(doc.preparedBy.trim() || doc.approvedBy.trim())) && (
                          <div className="border-t-2 border-slate-200 pt-4 grid grid-cols-2 gap-8 text-xs text-center">
                            <div className="space-y-2">
                              <div className="font-bold text-slate-600">
                                إعداد ومراجعة:
                              </div>
                              <div className="text-slate-900 font-black">
                                {doc.preparedBy || '—'}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                توقيع تشغيلي معتمد
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="font-bold text-slate-600">
                                اعتماد إدارة العمليات المركزية:
                              </div>
                              <div className="text-[#D000A8] font-black">
                                {doc.approvedBy || '—'}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                BASIT | باسط — الشركة الوطنية اللوجستية
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Official Footer on Every Page */}
                  <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                    <span>
                      {doc.type === 'operations_order'
                        ? `BASIT | باسط — أمر التشغيل النهائي | ${doc.documentNumber}`
                        : `BASIT | باسط — الشركة الوطنية اللوجستية | ${doc.documentNumber}`}
                    </span>
                    <span>
                      تاريخ الإصدار: {doc.issueDate} · صفحة {pageIndex + 1} من{' '}
                      {itemPages.length}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
