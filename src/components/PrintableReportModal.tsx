import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  X,
  Printer,
  Download,
  CheckCircle2,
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
  Maximize2,
  Minimize2,
  Sparkles,
  Eye,
} from 'lucide-react';
import { PrintableDocData, PrintableDocType } from '../types/dashboard';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import { SmartVoiceMicButton } from './SmartVoiceMicButton';
import { ResponsiveA4SheetScaler } from './ResponsiveA4SheetScaler';
import { GeminiAssistantModal } from './GeminiAssistantModal';
import type { GeminiAssistantResponse } from '../services/aiAssistantService';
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
  seaFreight: number;
  marineInsurance: number;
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

  const isPureNumeric = /^-?\d+(?:\.\d+)?$/.test(normTotal);
  const hasCurrencyHint = /(ج\.م|EGP|SAR|AED|QAR|OMR|USD|EUR|ر\.س|د\.إ|ر\.ق|ر\.ع|\$|€)/i.test(
    totalRaw
  );
  if (isPureNumeric || hasCurrencyHint) {
    const parsed = parseNumericValue(normTotal);
    if (parsed !== null) return parsed;
  }

  if (qty !== null && price !== null) {
    return qty * price;
  }

  return null;
}

function formatMoney(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(safe) && currency !== '$' ? 0 : 2,
    maximumFractionDigits: 2,
  });
  if (currency === '$') return `$${formatted}`;
  if (currency === '€') return `€${formatted}`;
  return `${formatted} ${currency}`;
}

function numberToEnglishWords(num: number): string {
  const whole = Math.floor(Math.max(0, num));
  if (whole === 0) return 'ZERO';
  const ones = [
    '',
    'ONE',
    'TWO',
    'THREE',
    'FOUR',
    'FIVE',
    'SIX',
    'SEVEN',
    'EIGHT',
    'NINE',
    'TEN',
    'ELEVEN',
    'TWELVE',
    'THIRTEEN',
    'FOURTEEN',
    'FIFTEEN',
    'SIXTEEN',
    'SEVENTEEN',
    'EIGHTEEN',
    'NINETEEN',
  ];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const scales = ['', 'THOUSAND', 'MILLION', 'BILLION'];

  const chunkToWords = (n: number): string => {
    const parts: string[] = [];
    if (n >= 100) {
      parts.push(`${ones[Math.floor(n / 100)]} HUNDRED`);
      n %= 100;
    }
    if (n >= 20) {
      parts.push(tens[Math.floor(n / 10)] + (n % 10 ? ` ${ones[n % 10]}` : ''));
    } else if (n > 0) {
      parts.push(ones[n]);
    }
    return parts.join(' ');
  };

  let remaining = whole;
  let scaleIdx = 0;
  const chunks: string[] = [];
  while (remaining > 0 && scaleIdx < scales.length) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const w = chunkToWords(chunk);
      chunks.unshift(scales[scaleIdx] ? `${w} ${scales[scaleIdx]}` : w);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIdx += 1;
  }
  return chunks.join(' ').trim();
}

function currencyWordsLabel(currency: string): string {
  switch (currency) {
    case '$':
      return 'US DOLLARS';
    case '€':
      return 'EUROS';
    case 'ر.س':
      return 'SAUDI RIYALS';
    case 'د.إ':
      return 'UAE DIRHAMS';
    case 'ر.ق':
      return 'QATARI RIYALS';
    case 'ر.ع':
      return 'OMANI RIALS';
    default:
      return 'EGYPTIAN POUNDS';
  }
}

function getEnglishHeadline(docType: PrintableDocType): string {
  switch (docType) {
    case 'commercial_invoice':
      return 'COMMERCIAL INVOICE';
    case 'quotation':
      return 'OFFICIAL COMMERCIAL QUOTATION';
    case 'haccp_certificate':
      return 'HACCP & FOOD SAFETY REPORT';
    case 'test_sample':
      return 'TECHNICAL TEST SAMPLE DISPATCH';
    case 'menu_catalog':
      return 'CORPORATE MENU CATALOG';
    case 'charity_delegation':
      return 'CHARITY DELEGATION CERTIFICATE';
    case 'operations_order':
    default:
      return 'OPERATIONS & DISPATCH ORDER';
  }
}

function buildDefaultDoc(
  docType: PrintableDocType,
  customData?: Partial<PrintableDocData>
): PrintableDocData {
  const todayStr = new Date().toISOString().slice(0, 10);
  const dateSeqCode = todayStr.replace(/-/g, '');

  const baseExporter = {
    exporterName: customData?.exporterName || 'BASIT | باسط — WATANIYA LOGISTICS CO.',
    exporterAddress: customData?.exporterAddress || 'Badr Industrial Zone & Cairo Export Hub, Egypt',
    exporterTaxId: customData?.exporterTaxId || 'Tax ID: 725-995-758 · CR: 19132',
    exporterTel: customData?.exporterTel || '+20 100 000 0000',
    exporterEmail: customData?.exporterEmail || 'export@basit-logistics.com',
  };

  const baseBanking = {
    beneficiary: customData?.bankingDetails?.beneficiary || 'BASIT — WATANIYA LOGISTICS CO.',
    bankName: customData?.bankingDetails?.bankName || 'National Bank of Egypt, Main Branch Cairo',
    iban: customData?.bankingDetails?.iban || 'EG420002001000000123456789012',
    swiftCode: customData?.bankingDetails?.swiftCode || 'NBEGEGXX',
  };

  switch (docType) {
    case 'commercial_invoice':
      return {
        type: 'commercial_invoice',
        titleAr: 'فاتورة تجارية معتمدة',
        documentNumber: customData?.documentNumber || `BASIT-INV-${dateSeqCode}-01`,
        issueDate: customData?.issueDate || todayStr,
        blNumber: customData?.blNumber || 'OOCL-98273410',
        bookingRef: customData?.bookingRef || 'BK-99420',
        acidNumber: customData?.acidNumber || '9847120394',
        ...baseExporter,
        recipientName: customData?.recipientName || 'HAMBURG GLOBAL TRADING GMBH',
        recipientOrg:
          customData?.recipientOrg || 'Speicherstadt, Brooktorkai 18, 20457 Hamburg, Germany',
        recipientLocation:
          customData?.recipientLocation || 'Port Said East Port, Egypt — Port of Hamburg, Germany',
        consigneeVat: customData?.consigneeVat || 'VAT / Tax ID: DE-812345678',
        consigneeTel: customData?.consigneeTel || '+49 40 334455',
        consigneeEmail: customData?.consigneeEmail || 'import@hamburg-trade.de',
        notifyPartyName: customData?.notifyPartyName || 'EUROPE LOGISTICS FORWARDING GMBH',
        notifyPartyAddress: customData?.notifyPartyAddress || 'Altenwerder Damm 1, Hamburg Port, Germany',
        notifyPartyTel: customData?.notifyPartyTel || '+49 40 9876543',
        shippingDetails: {
          modeOfTransport: customData?.shippingDetails?.modeOfTransport || 'SEA FREIGHT (شحن بحري)',
          vesselVoyage: customData?.shippingDetails?.vesselVoyage || 'MV OCEAN VOYAGER / V-042W',
          portOfLoading: customData?.shippingDetails?.portOfLoading || 'Port Said East Port, Egypt',
          portOfDischarge: customData?.shippingDetails?.portOfDischarge || 'Port of Hamburg, Germany',
          countryOfOrigin: customData?.shippingDetails?.countryOfOrigin || 'EGYPT (جمهورية مصر العربية)',
          incoterms: customData?.shippingDetails?.incoterms || 'CIF Hamburg (Incoterms 2020)',
          paymentTerms: customData?.shippingDetails?.paymentTerms || 'Letter of Credit (L/C) at sight',
        },
        cargoSummary: {
          totalPackages: customData?.cargoSummary?.totalPackages || '700 Cartons / 10 Pallets',
          grossWeight: customData?.cargoSummary?.grossWeight || '6,450.00 KGS',
          netWeight: customData?.cargoSummary?.netWeight || '5,980.00 KGS',
          measurement: customData?.cargoSummary?.measurement || '36.50 CBM',
          containerNo: customData?.cargoSummary?.containerNo || "OOCU-482910-3 / 1x40' HC",
          sealNo: customData?.cargoSummary?.sealNo || 'EMCS-094125',
        },
        bankingDetails: baseBanking,
        seaFreightAmount: customData?.seaFreightAmount ?? 1450,
        marineInsuranceAmount: customData?.marineInsuranceAmount ?? 150,
        declarationTextEn:
          customData?.declarationTextEn ||
          'We hereby certify that this invoice is true and correct, and that the goods are of Egyptian origin.',
        declarationTextAr:
          customData?.declarationTextAr ||
          'نقر بأن هذه الفاتورة صحيحة وأن البضاعة ذات منشأ مصري صادر عن منظومة باسط الوطنية.',
        items: customData?.items || [
          {
            marksAndNos: 'M/E-HMB-01/500 CTNS 1-500',
            hsCode: '3923.30.00',
            description:
              'Premium Export Food Containers 500ml (عبوات غذائية تصديرية سعة 500 مل - معتمدة HACCP) — Packaged in heavy-duty export seaworthy cartons',
            portionSpec: '500 CTNS (50,000 Pcs)',
            quantity: '500',
            unitPrice: '$10.00',
            totalPrice: '$5,000.00',
          },
          {
            marksAndNos: 'M/E-HMB-02/700 CTNS 501-700',
            hsCode: '3923.50.10',
            description:
              'Tamper-Evident Export Closures 28mm (أغطية محكمة الإغلاق 28 مم - كرتونة تصدير) — Palletized and stretch-wrapped on ISPM-15 wooden pallets',
            portionSpec: '200 CTNS (100,000 Pcs)',
            quantity: '200',
            unitPrice: '$8.50',
            totalPrice: '$1,700.00',
          },
        ],
        notes: customData?.notes || [
          'تمت المراجعة وفق المعايير الدولية للتصدير البحري وتتبع الحاويات المبردة (Green Nile Harvest · BASIT).',
        ],
        preparedBy: customData?.preparedBy || 'أ/ عبد المجيد الرخاوي — الإدارة المالية',
        approvedBy: customData?.approvedBy || 'م/ مصطفى شعبان — المدير التنفيذي للعمليات',
      };

    case 'quotation':
      return {
        type: 'quotation',
        titleAr: 'عرض سعر توريد وجبات إعاشة رسمية ومعتمدة',
        documentNumber: customData?.documentNumber || `BASIT-EXP-${dateSeqCode}-01`,
        issueDate: customData?.issueDate || todayStr,
        blNumber: 'N/A (توريد محلي معتمد)',
        bookingRef: `QT-${dateSeqCode.slice(-4)}`,
        acidNumber: 'HACCP-ISO-22000',
        ...baseExporter,
        recipientName: customData?.recipientName || 'السادة / لجنة إدارة الخدمات والمشتريات',
        recipientOrg:
          customData?.recipientOrg || 'منشأة عملاء تجريبية — مستشفى / شركة صناعية',
        recipientLocation: customData?.recipientLocation || 'القاهرة الكبرى — مدينة بدر / العاشر / الشروق',
        consigneeVat: 'س.ت / ب.ض معتمد',
        notifyPartyName: 'إدارة التغذية والخدمات المساندة',
        notifyPartyAddress: 'نطاق التسليم المركزي للمنشأة',
        notifyPartyTel: '+20 100 000 0000',
        shippingDetails: {
          modeOfTransport: 'نقل مبرد حراري (+1° إلى +4° / +68° ساخن)',
          vesselVoyage: 'أسطول باسط المبرد (GPS Live)',
          portOfLoading: 'المطبخ المركزي — مدينة بدر / هنجر ستيشن',
          portOfDischarge: 'موقع العميل المعتمد',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'تسليم موقع العميل (DDP)',
          paymentTerms: 'توريد شهري / تحويل بنكي معتمد',
        },
        bankingDetails: baseBanking,
        items: customData?.items || [
          {
            marksAndNos: 'QT-01',
            hsCode: '2106.90',
            description:
              'وجبة غداء مطبوخة ساخنة (بروتين 180 جم + أرز بسمتي + خضار + سلطة + خبز)',
            portionSpec: 'عبوة محكمة 450 جم',
            quantity: '1200',
            unitPrice: '145.00 ج.م',
            totalPrice: '174,000 ج.م',
          },
          {
            marksAndNos: 'QT-02',
            hsCode: '2106.90',
            description:
              'وجبة علاجية مقيدة للمرضى (قليلة الصوديوم والدهون مع بطاقة تتبع حراري)',
            portionSpec: '400 جم موزونة بالجرام',
            quantity: '600',
            unitPrice: '135.00 ج.م',
            totalPrice: '81,000 ج.م',
          },
          {
            marksAndNos: 'QT-03',
            hsCode: '1905.90',
            description:
              'وجبة إفطار صباحي متكامل (جبن معقم، بيض، عسل، زبادي، عيش بلدي ساخن)',
            portionSpec: 'عبوة معقمة مفرغة',
            quantity: '800',
            unitPrice: '65.00 ج.م',
            totalPrice: '52,000 ج.م',
          },
        ],
        notes: [
          'التوريد خاضع لرقابة صارمة وفق معايير سلامة الغذاء ومراقبة الهايجين اليومية HACCP.',
          'فترة سريان العرض: 30 يوماً من تاريخ الإصدار المعتمد.',
        ],
        preparedBy: 'م/ أحمد ديب — مدير التشغيل',
        approvedBy: 'م/ مصطفى شعبان — مدير العمليات المركزية',
      };

    case 'test_sample':
      return {
        type: 'test_sample',
        titleAr: 'إذن صرف وتوريد عينة تذوق فنية معتمدة (TEST SAMPLE)',
        documentNumber: `BASIT-EXP-${dateSeqCode}-02`,
        issueDate: todayStr,
        blNumber: 'SAMPLE-DISPATCH',
        bookingRef: `TS-${dateSeqCode.slice(-4)}`,
        acidNumber: 'QA-HACCP-02',
        ...baseExporter,
        recipientName: 'م/ إبراهيم حلمي — مسؤول الخدمات الإدارية',
        recipientOrg:
          customData?.recipientOrg || 'شركة عملاء صناعية — خدمات لوجستية',
        recipientLocation: 'المنطقة الصناعية الثالثة',
        notifyPartyName: 'فريق تذوق وتقييم الجودة',
        notifyPartyAddress: 'مقر العميل — قاعة الضيافة',
        shippingDetails: {
          modeOfTransport: 'حافظات حرارية مختومة (+68° م)',
          portOfLoading: 'مطبخ هنجر ستيشن المركزي',
          portOfDischarge: 'موقع التذوق الفني',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'مجاني للتذوق الفني',
          paymentTerms: 'بدون مقابل — عينة اختبار',
        },
        bankingDetails: baseBanking,
        items: [
          {
            marksAndNos: 'SMP-01',
            hsCode: 'TEST-A',
            description:
              'عينة وجبة دجاج جريل مشوي مع أرز بسمتي بالخلطة وخضار سوتيه',
            portionSpec: 'عبوة فحص معقمة',
            quantity: '5 عينات',
            unitPrice: 'مجاني للتذوق',
            totalPrice: '0.00 ج.م',
          },
          {
            marksAndNos: 'SMP-02',
            hsCode: 'TEST-B',
            description:
              'عينة وجبة كفتة بلدي مشوية على الفحم مع طحينة وسلطة خضراء',
            portionSpec: 'عبوة حرارية ساخنة',
            quantity: '5 عينات',
            unitPrice: 'مجاني للتذوق',
            totalPrice: '0.00 ج.م',
          },
        ],
        notes: [
          'هذه العينة مخصصة لأغراض التذوق والتقييم الفني الداخلي فقط.',
          'تسلم الوجبات بدرجة حرارة لا تقل عن +68° م في حافظات طعام حرارية مختومة.',
        ],
        preparedBy: 'شيف / عصام الدسوقي — رئيس المطبخ المركزي',
        approvedBy: 'م/ مصطفى شعبان — مدير العمليات المركزية',
      };

    case 'haccp_certificate':
      return {
        type: 'haccp_certificate',
        titleAr: 'تقرير التفتيش ومطابقة سلامة الغذاء HACCP',
        documentNumber: `BASIT-EXP-${dateSeqCode}-03`,
        issueDate: todayStr,
        blNumber: 'ISO-22000-CERT',
        bookingRef: `QC-${dateSeqCode.slice(-4)}`,
        acidNumber: 'NFSA-EGY-HACCP',
        ...baseExporter,
        recipientName: 'إدارة مراقبة الجودة والمنشآت الصحية',
        recipientOrg:
          customData?.recipientOrg || 'الشركة الوطنية اللوجستية — المطابخ المركزية',
        recipientLocation: 'المطابخ المركزية وخطوط النقل المبرد',
        notifyPartyName: 'هيئة سلامة الغذاء والجودة',
        notifyPartyAddress: 'إدارة التفتيش المركزي — باسط',
        shippingDetails: {
          modeOfTransport: 'مراقبة حرارية رقمية مستمرة',
          portOfLoading: 'كافة المطابخ المركزية المعتمدة',
          portOfDischarge: 'منافذ التسليم والتصدير',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'معيار ISO 22000 / HACCP',
          paymentTerms: 'فحص دوري معتمد',
        },
        bankingDetails: baseBanking,
        items: [
          {
            marksAndNos: 'QC-01',
            hsCode: 'TEMP-LOG',
            description:
              'معايرة ثلاجات الحفظ وسيارات النقل المبرد والحاويات (+1° إلى +4° م)',
            portionSpec: 'تتبع حراري رقمي',
            quantity: '18 جهاز فحص',
            unitPrice: 'مطابق للمعايير',
            totalPrice: 'نسبة الالتزام 100%',
          },
          {
            marksAndNos: 'QC-02',
            hsCode: 'CORE-TEMP',
            description:
              'فحص درجات الطهي المركزي بالمسابر الإلكترونية وخطوط التغليف',
            portionSpec: 'فحص لكل دفعة طهي',
            quantity: '42 وجبة مفحوصة',
            unitPrice: 'مطابق للمعايير',
            totalPrice: 'درجة أمان قصوى',
          },
        ],
        notes: [
          'تمت مراجعة الاشتراطات الصحية لجميع العاملين وثبوت سريان الشهادات الصحية.',
          'التخزين والتبريد والتعبئة تمت وفق متطلبات سلامة الغذاء المعتمدة.',
        ],
        preparedBy: 'د/ ريهام السعدني — مسؤول الهايجين وسلامة الغذاء',
        approvedBy: 'م/ مصطفى شعبان — مدير العمليات المركزية',
      };

    case 'menu_catalog':
      return {
        type: 'menu_catalog',
        titleAr: 'كتالوج قائمة الوجبات والمنيوهات المؤسسية المعتمدة',
        documentNumber: `BASIT-EXP-${dateSeqCode}-04`,
        issueDate: todayStr,
        blNumber: 'MENU-CAT-2026',
        bookingRef: `MN-${dateSeqCode.slice(-4)}`,
        acidNumber: 'BASIT-CAT',
        ...baseExporter,
        recipientName: 'السادة / مسؤولو المشتريات والتعاقدات',
        recipientOrg: customData?.recipientOrg || 'كافة المنشآت والشركات المتعاقدة',
        recipientLocation: 'القاهرة الكبرى · أرض المعارض · مدينة بدر',
        notifyPartyName: 'إدارة المنيوهات المؤسسية — باسط',
        shippingDetails: {
          modeOfTransport: 'توريد يومي طازج ومعقم',
          portOfLoading: 'المطبخ المركزي — باسط',
          portOfDischarge: 'كافة مواقع العملاء',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'توصيل يومي مجدول',
          paymentTerms: 'تعاقد شهري / سنوي',
        },
        bankingDetails: baseBanking,
        items: [
          {
            marksAndNos: 'MN-01',
            hsCode: '2106.90',
            description: 'وجبة دجاج شواية متبل (220 جم) + أرز بسمتي + خضار + سلطة + خبز',
            portionSpec: '480 جم صافي معقمة',
            quantity: '100',
            unitPrice: '135.00 ج.م',
            totalPrice: '13,500 ج.م',
          },
          {
            marksAndNos: 'MN-02',
            hsCode: '2106.90',
            description: 'وجبة كفتة مشوية على الفحم (180 جم) + مكرونة + طحينة + خبز',
            portionSpec: '450 جم حرارية',
            quantity: '100',
            unitPrice: '140.00 ج.م',
            totalPrice: '14,000 ج.م',
          },
        ],
        notes: [
          'التعبئة بنظام الإغلاق الحراري السريع لضمان الجودة وسلامة التوصيل.',
        ],
        preparedBy: 'شيف / عصام الدسوقي — رئيس المطبخ المركزي',
        approvedBy: 'م/ مصطفى شعبان — مدير العمليات المركزية',
      };

    case 'charity_delegation':
      return {
        type: 'charity_delegation',
        titleAr: 'شهادة توكيل إطعام وتوزيع وجبات إغاثة معتمدة',
        documentNumber: `BASIT-EXP-${dateSeqCode}-05`,
        issueDate: todayStr,
        blNumber: 'RELIEF-CERT-05',
        bookingRef: `CH-${dateSeqCode.slice(-4)}`,
        acidNumber: 'CHARITY-OPS',
        ...baseExporter,
        recipientName: 'المتبرع / الجهة الخيرية الكريمة',
        recipientOrg:
          customData?.recipientOrg || 'قطاع الإطعام الخيري والإغاثة — الوطنية اللوجستية',
        recipientLocation: 'نطاق التوزيع الميداني المعتمد',
        notifyPartyName: 'لجنة الإطعام والإغاثة السريعة',
        shippingDetails: {
          modeOfTransport: 'أسطول باسط للإغاثة والطوارئ 24/7',
          portOfLoading: 'المطابخ المركزية — باسط',
          portOfDischarge: 'نقاط التوزيع الميداني',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'إشراف ميداني موثق',
          paymentTerms: 'مسدد / توكيل خيري',
        },
        bankingDetails: baseBanking,
        items: [
          {
            marksAndNos: 'CH-01',
            hsCode: 'RELIEF',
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
        approvedBy: 'م/ مصطفى شعبان — المسؤول الأعلى للعمليات',
      };

    case 'operations_order':
    default:
      return {
        type: 'operations_order',
        titleAr: 'أمر التشغيل النهائي المعتمد للتنفيذ الفوري',
        documentNumber: customData?.documentNumber || `BASIT-EXP-${dateSeqCode}-06`,
        issueDate: customData?.issueDate || todayStr,
        blNumber: customData?.blNumber || 'OPS-DISPATCH-06',
        bookingRef: customData?.bookingRef || `OP-${dateSeqCode.slice(-4)}`,
        acidNumber: customData?.acidNumber || 'ISO-HACCP-OPS',
        ...baseExporter,
        recipientName: customData?.recipientName || 'عناية: مستر / أحمد شوقي',
        recipientOrg: customData?.recipientOrg || 'إدارة التشغيل والتوريد والتصدير',
        recipientLocation: customData?.recipientLocation || 'تسليم مباشر — نطاق التشغيل المركزي',
        notifyPartyName: 'غرفة العمليات المركزية — باسط',
        shippingDetails: {
          modeOfTransport: 'نقل مبرد وحراري مباشر 24/7',
          vesselVoyage: 'وردية التشغيل الصباحية والمسائية',
          portOfLoading: 'المطبخ المركزي المعتمد',
          portOfDischarge: 'بوابة التسليم المحددة',
          countryOfOrigin: 'جمهورية مصر العربية',
          incoterms: 'تنفيذ فوري معتمد',
          paymentTerms: 'أمر تشغيل داخلي / تعاقدي',
        },
        bankingDetails: baseBanking,
        items: customData?.items || [
          {
            marksAndNos: 'OP-01',
            hsCode: 'BREAKFAST',
            description:
              'وجبات الإفطار الصباحية القياسية (فول بالزيت والطحينة + بيض مسلوق + خبز بلدي طازج)',
            portionSpec: 'عبوة صباحية محكمة',
            quantity: 'حسب خطة الوردية',
            unitPrice: 'توريد معتمد',
            totalPrice: 'المرحلة 01',
          },
          {
            marksAndNos: 'OP-02',
            hsCode: 'LUNCH-HOT',
            description:
              'وجبات الغداء الحرارية الساخنة (بروتين مطهو + أرز بسمتي + خضار سوتيه + سلطة)',
            portionSpec: 'عبوة حرارية +68° م',
            quantity: 'حسب خطة الوردية',
            unitPrice: 'توريد معتمد',
            totalPrice: 'المرحلة 02',
          },
          {
            marksAndNos: 'OP-03',
            hsCode: 'PACKED-STD',
            description:
              'جبنة نستون — مرفق المواصفات: علبة جبنة نستون معتمدة مغلفة صحياً ومؤمّنة بالكامل ضمن البند (تغليف محكم الغلق وحفظ مبرد ضمن البند 3 فقط دون تكرار)',
            portionSpec: 'علبة جبنة نستون قياسية مبردة',
            quantity: 'بند موحد',
            unitPrice: 'معتمد نهائياً',
            totalPrice: 'البند 03',
          },
          {
            marksAndNos: 'OP-04',
            hsCode: 'COLD-CHAIN',
            description:
              'التعبئة النهائية وسلسلة التبريد والنقل المبرد حتى بوابة التسليم',
            portionSpec: '+1° إلى +4° م',
            quantity: 'تشغيل يومي',
            unitPrice: 'جاهز للتنفيذ',
            totalPrice: 'المرحلة 04',
          },
        ],
        notes: [
          'يُنفّذ أمر التشغيل النهائي فوراً بالبنود المعتمدة مع الالتزام الكامل بسلسلة التبريد والسلامة الغذائية.',
        ],
        preparedBy: 'م/ أحمد ديب — مدير التشغيل',
        approvedBy: 'م/ مصطفى شعبان — مدير العمليات المركزية',
      };
  }
}

function buildInitialEditableState(
  docType: PrintableDocType,
  customData?: Partial<PrintableDocData>
): EditableDocState {
  const doc = buildDefaultDoc(docType, customData);
  const isExportInvoice = docType === 'commercial_invoice';
  return {
    doc,
    deliveryStatusLabel: isExportInvoice ? 'APPROVED FOR SHIPMENT' : 'جاهز للتشغيل الفوري',
    accounting: {
      showSummary: docType === 'quotation' || docType === 'commercial_invoice' || docType === 'menu_catalog',
      currency: isExportInvoice ? '$' : 'ج.م',
      discountPct: 0,
      taxPct: 0,
      extraFees: 0,
      seaFreight: isExportInvoice ? (doc.seaFreightAmount ?? 1450) : 0,
      marineInsurance: isExportInvoice ? (doc.marineInsuranceAmount ?? 150) : 0,
    },
  };
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  initialType = 'commercial_invoice',
  customData,
}) => {
  const [docType, setDocType] = useState<PrintableDocType>(initialType);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [includeExtendedTestRows, setIncludeExtendedTestRows] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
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
      if (customData && Object.keys(customData).length > 0) {
        setDraftsByType((prev) => ({
          ...prev,
          [initialType]: buildInitialEditableState(initialType, customData),
        }));
      }
    }
  }, [isOpen, initialType, customData]);

  const activeState: EditableDocState = useMemo(() => {
    const saved = draftsByType[docType];
    if (saved) return saved;
    return buildInitialEditableState(docType, customData);
  }, [draftsByType, docType, customData]);

  const doc: PrintableDocData = useMemo(() => {
    if (!includeExtendedTestRows) return activeState.doc;
    const extraRows = Array.from({ length: 10 }, (_, idx) => ({
      marksAndNos: `M/E-EXT-${idx + 1}`,
      hsCode: `3923.${30 + idx}.00`,
      description: `بند تصدير/تشغيل اختباري رقم (${idx + 1}) للتحقق من تعدد صفحات A4 وعدم قص الجدول`,
      portionSpec: 'عبوة تصدير 450 جم',
      quantity: String((idx + 2) * 50),
      unitPrice: formatMoney(10 + idx * 2, activeState.accounting.currency),
      totalPrice: formatMoney((idx + 2) * 50 * (10 + idx * 2), activeState.accounting.currency),
    }));
    return {
      ...activeState.doc,
      items: [...activeState.doc.items, ...extraRows],
    };
  }, [activeState.doc, activeState.accounting.currency, includeExtendedTestRows]);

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
    const { discountPct, taxPct, extraFees, seaFreight, marineInsurance } = activeState.accounting;
    const discountAmount = subtotal * (Math.max(0, discountPct) / 100);
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const taxAmount = afterDiscount * (Math.max(0, taxPct) / 100);
    const freight = Math.max(0, seaFreight || 0);
    const insurance = Math.max(0, marineInsurance || 0);
    const fees = Math.max(0, extraFees || 0);
    const grandTotal = afterDiscount + taxAmount + freight + insurance + fees;
    return {
      numericRowsCount,
      subtotal,
      discountAmount,
      taxAmount,
      seaFreight: freight,
      marineInsurance: insurance,
      extraFees: fees,
      grandTotal,
    };
  }, [doc.items, activeState.accounting]);

  const itemPages = useMemo(
    () => paginateRowsForA4(doc.items, 6, 11),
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

  const handleUpdateShipping = (
    field: keyof NonNullable<PrintableDocData['shippingDetails']>,
    value: string
  ) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        shippingDetails: {
          ...(prev.doc.shippingDetails || {}),
          [field]: value,
        },
      },
    }));
  };

  const handleUpdateCargo = (
    field: keyof NonNullable<PrintableDocData['cargoSummary']>,
    value: string
  ) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        cargoSummary: {
          ...(prev.doc.cargoSummary || {}),
          [field]: value,
        },
      },
    }));
  };

  const handleUpdateBanking = (
    field: keyof NonNullable<PrintableDocData['bankingDetails']>,
    value: string
  ) => {
    updateActiveState((prev) => ({
      ...prev,
      doc: {
        ...prev.doc,
        bankingDetails: {
          ...(prev.doc.bankingDetails || {}),
          [field]: value,
        },
      },
    }));
  };

  const handleUpdateItem = (
    idx: number,
    field: 'marksAndNos' | 'hsCode' | 'description' | 'portionSpec' | 'quantity' | 'unitPrice' | 'totalPrice',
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
            marksAndNos: `M/E-0${prev.doc.items.length + 1}`,
            hsCode: '0810.10.00',
            description: 'بند تصدير / توريد جديد — حاصلات زراعية أو وجبات معقمة',
            portionSpec: '100 CTNS',
            quantity: '100',
            unitPrice: prev.accounting.currency === '$' ? '$10.00' : '100',
            totalPrice: formatMoney(100 * (prev.accounting.currency === '$' ? 10 : 100), prev.accounting.currency),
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
        notes: [...prev.doc.notes, 'ملاحظة فنية أو اشتراط شحن إضافي...'],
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

  const applyGeminiActionToDocument = useCallback(
    (resp: GeminiAssistantResponse) => {
      const targetType =
        resp.docType &&
        [
          'commercial_invoice',
          'quotation',
          'haccp_certificate',
          'test_sample',
          'menu_catalog',
          'charity_delegation',
          'operations_order',
        ].includes(resp.docType)
          ? (resp.docType as PrintableDocType)
          : resp.intent === 'create_commercial_invoice'
            ? 'commercial_invoice'
            : docType;

      if (targetType !== docType) {
        setDocType(targetType);
      }

      const act = resp.invoiceAction;
      if (!act && !resp.parsed) return;

      setDraftsByType((prev) => {
        const current = prev[targetType] || buildInitialEditableState(targetType, customData);
        const curr = act?.currency || current.accounting.currency;
        const nextDoc: PrintableDocData = {
          ...current.doc,
          recipientName: act?.consigneeName || resp.parsed?.partyName || current.doc.recipientName,
          recipientOrg: act?.consigneeAddress || current.doc.recipientOrg,
          consigneeVat: act?.consigneeVat || current.doc.consigneeVat,
          notifyPartyName: act?.notifyPartyName || current.doc.notifyPartyName,
          blNumber: act?.blNumber || current.doc.blNumber,
          bookingRef: act?.bookingRef || current.doc.bookingRef,
          acidNumber: act?.acidNumber || current.doc.acidNumber,
          shippingDetails: {
            ...(current.doc.shippingDetails || {}),
            vesselVoyage: act?.vesselVoyage || current.doc.shippingDetails?.vesselVoyage,
            portOfLoading: act?.portOfLoading || current.doc.shippingDetails?.portOfLoading,
            portOfDischarge: act?.portOfDischarge || current.doc.shippingDetails?.portOfDischarge,
            incoterms: act?.incoterms || current.doc.shippingDetails?.incoterms,
            paymentTerms: act?.paymentTerms || current.doc.shippingDetails?.paymentTerms,
          },
        };

        const itemDesc = act?.itemDescription || (resp.intent === 'add_invoice_item' ? resp.parsed?.purpose : '');
        if (itemDesc) {
          const qty = act?.itemQty && act.itemQty > 0 ? act.itemQty : 100;
          const unitPriceNum =
            act?.itemUnitPrice && act.itemUnitPrice > 0
              ? act.itemUnitPrice
              : resp.parsed?.amountEGP > 0
                ? resp.parsed.amountEGP
                : 15;
          const newItem = {
            marksAndNos: act?.itemMarks || `M/E-0${nextDoc.items.length + 1}`,
            hsCode: act?.itemHsCode || '0810.10.00',
            description: itemDesc,
            portionSpec: act?.itemSpec || `${qty} CTNS`,
            quantity: String(qty),
            unitPrice: formatMoney(unitPriceNum, curr),
            totalPrice: formatMoney(qty * unitPriceNum, curr),
          };
          nextDoc.items =
            resp.intent === 'create_commercial_invoice'
              ? [newItem]
              : [...nextDoc.items, newItem];
        }

        return {
          ...prev,
          [targetType]: {
            ...current,
            doc: nextDoc,
            accounting: {
              ...current.accounting,
              currency: curr,
              showSummary: true,
              seaFreight:
                act?.seaFreight && act.seaFreight > 0
                  ? act.seaFreight
                  : current.accounting.seaFreight,
              marineInsurance:
                act?.marineInsurance && act.marineInsurance > 0
                  ? act.marineInsurance
                  : current.accounting.marineInsurance,
            },
          },
        };
      });

      setPdfFeedback({
        type: 'success',
        text: `تم تحديث المستند عبر Gemini AI: ${resp.replyText}`,
      });
    },
    [customData, docType]
  );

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

  const hasCustomEdits = Boolean(draftsByType[docType]);
  const isCommercialInvoice = doc.type === 'commercial_invoice';
  const currencyCodeLabel =
    activeState.accounting.currency === '$'
      ? 'USD'
      : activeState.accounting.currency === '€'
        ? 'EUR'
        : activeState.accounting.currency;
  const amountWords = `${numberToEnglishWords(accountingTotals.grandTotal)} ${currencyWordsLabel(activeState.accounting.currency)} ONLY.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-md overflow-hidden">
      <div className="w-full max-w-6xl h-dvh sm:h-auto sm:max-h-[96dvh] rounded-none sm:rounded-2xl bg-[#FFFFFF] border-0 sm:border sm:border-[#D000A8]/25 shadow-2xl flex flex-col text-[#111111] overflow-hidden">
        {/* Compact Header Title + Close Circle */}
        <div className="px-3.5 pt-3 pb-2 border-b border-[#D000A8]/12 flex items-center justify-between gap-2.5 bg-[#FFFFFF] print:hidden">
          <div className="min-w-0">
            <span className="block text-[10.5px] font-mono font-black text-[#D000A8] truncate">
              {doc.documentNumber}
            </span>
            <span className="block text-[13px] sm:text-sm font-black text-[#4A004F] truncate leading-tight">
              معاينة وتعديل وحسابات المستند (A4)
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            title="إغلاق"
            className="w-10 h-10 rounded-full bg-[#FFFFFF] text-[#4A004F] hover:border-[#68005F] border border-[#D000A8]/25 flex items-center justify-center cursor-pointer shrink-0 active:scale-95"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Circular Icon Action Dock */}
        <div className="px-2 sm:px-4 py-2.5 border-b border-[#D000A8]/12 bg-[#FFFFFF] print:hidden">
          <div className="grid grid-cols-7 gap-1 max-w-[540px] mx-auto">
            <button
              type="button"
              onClick={() => setGeminiModalOpen(true)}
              aria-label="مساعد Gemini الصوتي"
              title="مساعد Gemini الصوتي"
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span className="w-10 h-10 rounded-full basit-glass-btn-primary text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4 text-[#FFD966]" />
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none">Gemini</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditMode((p) => !p)}
              aria-label={isEditMode ? 'إغلاق التعديل' : 'تعديل الحسابات'}
              title={isEditMode ? 'إغلاق التعديل' : 'تعديل الحسابات'}
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                  isEditMode
                    ? 'basit-glass-btn-primary text-white border-transparent'
                    : 'bg-[#FFFFFF] border-[#D000A8]/30 text-[#68005F]'
                }`}
              >
                <Pencil className="w-4 h-4" />
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none">
                {isEditMode ? 'حفظ' : 'تعديل'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setZoomMultiplier((prev) => (prev < 1.3 ? 1.5 : prev < 1.85 ? 2 : 1))
              }
              aria-label={zoomMultiplier > 1.02 ? 'ملاءمة الشاشة' : 'تكبير الفاتورة'}
              title={zoomMultiplier > 1.02 ? 'ملاءمة الشاشة' : 'تكبير الفاتورة'}
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform focus:outline-none group"
            >
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#D000A8]/50 ${
                  zoomMultiplier > 1.02
                    ? 'bg-[#68005F] border-[#68005F] text-white'
                    : 'bg-[#FFFFFF] border-[#D000A8]/30 text-[#68005F]'
                }`}
              >
                {zoomMultiplier > 1.02 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none tabular-nums">
                {zoomMultiplier > 1.02 ? `${Math.round(zoomMultiplier * 100)}%` : 'تكبير'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIncludeExtendedTestRows((p) => !p)}
              aria-label="تعدد الصفحات"
              title="تعدد الصفحات"
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                  includeExtendedTestRows
                    ? 'basit-glass-btn-primary text-white border-transparent'
                    : 'bg-[#FFFFFF] border-[#D000A8]/30 text-[#68005F]'
                }`}
              >
                <Layers className="w-4 h-4" />
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none tabular-nums">
                {includeExtendedTestRows ? `${itemPages.length} ص` : 'صفحات'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewExpanded((p) => !p)}
              aria-label="إظهار أو إخفاء المعاينة"
              title="إظهار أو إخفاء المعاينة"
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                  isPreviewExpanded
                    ? 'bg-[#FFFFFF] border-[#D000A8]/30 text-[#68005F]'
                    : 'bg-[#68005F] border-[#68005F] text-white'
                }`}
              >
                <Eye className="w-4 h-4" />
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none">معاينة</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              aria-label="تنزيل PDF"
              title="تنزيل PDF"
              className="flex flex-col items-center gap-1 cursor-pointer disabled:opacity-60 active:scale-95 transition-transform"
            >
              <span className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-300/60 flex items-center justify-center shadow-xs">
                {isExportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              </span>
              <span className="text-[9.5px] font-black text-emerald-700 leading-none">PDF</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              aria-label="طباعة A4"
              title="طباعة A4"
              className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
            >
              <span className="w-10 h-10 rounded-full bg-[#4A004F] hover:bg-[#68005F] text-white border border-[#F5B335]/80 flex items-center justify-center shadow-xs">
                <Printer className="w-4 h-4" />
              </span>
              <span className="text-[9.5px] font-black text-[#4A004F] leading-none">طباعة</span>
            </button>
          </div>
        </div>

        {/* Scrollbar-Free Template Switcher Strip */}
        <div className="px-3 py-2 border-b border-[#D000A8]/12 bg-[#FFFFFF] print:hidden">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {(
              [
                ['commercial_invoice', 'فاتورة تجارية'],
                ['quotation', 'عرض سعر'],
                ['operations_order', 'أمر تشغيل'],
                ['haccp_certificate', 'HACCP'],
                ['test_sample', 'عينة TEST'],
                ['menu_catalog', 'المنيوهات'],
                ['charity_delegation', 'إطعام'],
              ] as [PrintableDocType, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDocType(key);
                  setPdfFeedback(null);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                  docType === key
                    ? 'basit-glass-btn-primary text-white border-transparent shadow-xs'
                    : 'bg-[#FFFFFF] border-[#D000A8]/22 text-[#4A004F] hover:border-[#68005F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Status / Error Banner */}
        {pdfFeedback && (
          <div
            className={`px-4 py-2 text-xs font-bold flex items-center justify-between gap-3 border-b print:hidden ${
              pdfFeedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-rose-50 text-rose-900 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {pdfFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{pdfFeedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setPdfFeedback(null)}
              className="text-xs underline cursor-pointer text-[#68005F]"
            >
              إخفاء
            </button>
          </div>
        )}

        {/* Main Scrollable Content: Interactive Edit Panel + Scaled A4 Sheets */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none bg-[#FFFFFF] pb-safe">
          {isEditMode && (
            <div
              dir="rtl"
              className="p-3 sm:p-5 bg-white border-b border-[#D000A8]/20 space-y-4 print:hidden text-[#111111]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#D000A8]/15">
                <div className="flex items-center gap-2">
                  <div className="basit-icon-frame-3d w-9 h-9 rounded-xl text-[#68005F] flex items-center justify-center shrink-0">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#68005F]">
                      محرر الفاتورة التجارية وبوالص الشحن والمستندات
                    </h3>
                    <p className="text-[11px] font-medium text-[#111111]">
                      استخدم المايك الصوتي أو عدّل البيانات وسيتم تحديث المعاينة وملف PDF فوراً.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-60">
                    <SmartVoiceMicButton
                      context={`printable_report_${docType}`}
                      mode="assistant"
                      labelAr="إملاء بند أو تعديل بالمايك"
                      onParsed={() => {}}
                      onAssistantResponse={applyGeminiActionToDocument}
                      onError={(msg) => setPdfFeedback({ type: 'error', text: msg })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRecalculateAll}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 hover:border-[#68005F] text-[#68005F] text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>احتساب الإجمالي</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-white" />
                    <span>إضافة صنف</span>
                  </button>
                  {hasCustomEdits && (
                    <button
                      type="button"
                      onClick={handleResetCurrentTemplate}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#111111] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:border-[#68005F]"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#68005F]" />
                      <span>الافتراضي</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Header & Maritime Refs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <label className="block font-black text-[#111111] mb-1">رقم الفاتورة / المستند</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activeState.doc.documentNumber}
                    onChange={(e) => handleUpdateDocField('documentNumber', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">تاريخ الإصدار (DATE)</label>
                  <input
                    type="date"
                    dir="ltr"
                    value={activeState.doc.issueDate}
                    onChange={(e) => handleUpdateDocField('issueDate', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">بوليصة الشحن (BL NO.)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={activeState.doc.blNumber || ''}
                    onChange={(e) => handleUpdateDocField('blNumber', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">ACID NO. / الحجز (BOOKING)</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="ACID"
                      value={activeState.doc.acidNumber || ''}
                      onChange={(e) => handleUpdateDocField('acidNumber', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Booking"
                      value={activeState.doc.bookingRef || ''}
                      onChange={(e) => handleUpdateDocField('bookingRef', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                    />
                  </div>
                </div>

                {/* Exporter & Consignee */}
                <div>
                  <label className="block font-black text-[#111111] mb-1">1. المُصدّر / الشاحن (Exporter)</label>
                  <input
                    type="text"
                    value={activeState.doc.exporterName || ''}
                    onChange={(e) => handleUpdateDocField('exporterName', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">4. المستورد / العميل (Consignee)</label>
                  <input
                    type="text"
                    value={activeState.doc.recipientName}
                    onChange={(e) => handleUpdateDocField('recipientName', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">عنوان المستورد / الجهة</label>
                  <input
                    type="text"
                    value={activeState.doc.recipientOrg}
                    onChange={(e) => handleUpdateDocField('recipientOrg', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">2. طرف الإخطار (Notify Party)</label>
                  <input
                    type="text"
                    value={activeState.doc.notifyPartyName || ''}
                    onChange={(e) => handleUpdateDocField('notifyPartyName', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>

                {/* Shipping Details */}
                <div>
                  <label className="block font-black text-[#111111] mb-1">ميناء الشحن (POL)</label>
                  <input
                    type="text"
                    value={activeState.doc.shippingDetails?.portOfLoading || ''}
                    onChange={(e) => handleUpdateShipping('portOfLoading', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">ميناء الوصول (POD)</label>
                  <input
                    type="text"
                    value={activeState.doc.shippingDetails?.portOfDischarge || ''}
                    onChange={(e) => handleUpdateShipping('portOfDischarge', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">السفينة / شروط الشحن (Incoterms)</label>
                  <input
                    type="text"
                    value={activeState.doc.shippingDetails?.incoterms || ''}
                    onChange={(e) => handleUpdateShipping('incoterms', e.target.value)}
                    className="w-full min-h-[36px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block font-black text-[#111111] mb-1">رقم الحاوية / الوزن القائم</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="Container"
                      value={activeState.doc.cargoSummary?.containerNo || ''}
                      onChange={(e) => handleUpdateCargo('containerNo', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                    />
                    <input
                      type="text"
                      placeholder="Gross Weight"
                      value={activeState.doc.cargoSummary?.grossWeight || ''}
                      onChange={(e) => handleUpdateCargo('grossWeight', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold focus:outline-none focus:border-[#68005F]"
                    />
                  </div>
                </div>
              </div>

              {/* Editable Goods / Line Items */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-[#68005F]">
                  بنود البضائع والخدمات ({activeState.doc.items.length} بند)
                </h4>
                <div className="space-y-2 max-h-[260px] overflow-y-auto pe-1">
                  {activeState.doc.items.map((item, idx) => (
                    <div
                      key={`edit-row-${idx}`}
                      className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs"
                    >
                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#4A4A4A]">العلامات / HS Code</span>
                        <div className="grid grid-cols-2 gap-1">
                          <input
                            type="text"
                            placeholder="Marks"
                            value={item.marksAndNos || ''}
                            onChange={(e) => handleUpdateItem(idx, 'marksAndNos', e.target.value)}
                            className="w-full min-h-[34px] px-1.5 rounded-lg bg-white text-[#111111] border border-[#D000A8]/25 font-mono text-[11px]"
                          />
                          <input
                            type="text"
                            placeholder="HS"
                            value={item.hsCode || ''}
                            onChange={(e) => handleUpdateItem(idx, 'hsCode', e.target.value)}
                            className="w-full min-h-[34px] px-1.5 rounded-lg bg-white text-[#111111] border border-[#D000A8]/25 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                      <div className="md:col-span-4 space-y-1">
                        <span className="text-[10px] font-bold text-[#4A4A4A]">#{idx + 1} وصف البضاعة / الصنف</span>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                          className="w-full min-h-[34px] px-2 rounded-lg bg-white text-[#111111] border border-[#D000A8]/25 font-bold"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#4A4A4A]">الكمية (Qty)</span>
                        <input
                          type="text"
                          value={String(item.quantity ?? '')}
                          onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                          className="w-full min-h-[34px] px-2 rounded-lg bg-white text-[#111111] border border-[#D000A8]/25 font-bold tabular-nums"
                        />
                      </div>
                      <div className="md:col-span-1 space-y-1">
                        <span className="text-[10px] font-bold text-[#4A4A4A]">السعر</span>
                        <input
                          type="text"
                          value={String(item.unitPrice ?? '')}
                          onChange={(e) => handleUpdateItem(idx, 'unitPrice', e.target.value)}
                          className="w-full min-h-[34px] px-2 rounded-lg bg-white text-[#111111] border border-[#D000A8]/25 font-bold tabular-nums"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold text-[#4A4A4A]">الإجمالي</span>
                        <input
                          type="text"
                          value={String(item.totalPrice ?? '')}
                          onChange={(e) => handleUpdateItem(idx, 'totalPrice', e.target.value, false)}
                          className="w-full min-h-[34px] px-2 rounded-lg bg-white border border-[#D000A8]/35 font-black text-[#68005F] tabular-nums"
                        />
                      </div>
                      <div className="md:col-span-1 flex items-center justify-end gap-1 pt-3 md:pt-4">
                        <button
                          type="button"
                          onClick={() => handleMoveItemRow(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItemRow(idx, 1)}
                          disabled={idx === activeState.doc.items.length - 1}
                          className="p-1 rounded-lg bg-white border border-[#D000A8]/25 text-[#68005F] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          disabled={activeState.doc.items.length <= 1}
                          className="p-1 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 disabled:opacity-35 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial & Banking Controls */}
              <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 font-black text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeState.accounting.showSummary}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, showSummary: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 accent-[#68005F] rounded"
                    />
                    <span>إدراج ملخص الحسابات (Subtotal + Freight + Insurance + Total)</span>
                  </label>
                  <div className="font-black text-[#68005F] tabular-nums">
                    الإجمالي المستحق: {formatMoney(accountingTotals.grandTotal, activeState.accounting.currency)}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">العملة</label>
                    <select
                      value={activeState.accounting.currency}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, currency: e.target.value },
                        }))
                      }
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-bold"
                    >
                      <option value="$">USD ($)</option>
                      <option value="€">EUR (€)</option>
                      <option value="ج.م">EGP (ج.م)</option>
                      <option value="ر.س">SAR (ر.س)</option>
                      <option value="د.إ">AED (د.إ)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">نولون الشحن البحري</label>
                    <input
                      type="number"
                      min={0}
                      dir="ltr"
                      value={activeState.accounting.seaFreight}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, seaFreight: Number(e.target.value) || 0 },
                        }))
                      }
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">التأمين البحري</label>
                    <input
                      type="number"
                      min={0}
                      dir="ltr"
                      value={activeState.accounting.marineInsurance}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, marineInsurance: Number(e.target.value) || 0 },
                        }))
                      }
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">الخصم (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      dir="ltr"
                      value={activeState.accounting.discountPct}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, discountPct: Number(e.target.value) || 0 },
                        }))
                      }
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">الضريبة (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      dir="ltr"
                      value={activeState.accounting.taxPct}
                      onChange={(e) =>
                        updateActiveState((prev) => ({
                          ...prev,
                          accounting: { ...prev.accounting, taxPct: Number(e.target.value) || 0 },
                        }))
                      }
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#111111] mb-1">حساب IBAN البنكي</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={activeState.doc.bankingDetails?.iban || ''}
                      onChange={(e) => handleUpdateBanking('iban', e.target.value)}
                      className="w-full min-h-[34px] px-2 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-mono text-[10px]"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#68005F]">الملاحظات والاشتراطات</span>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="px-2 py-1 rounded-lg bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] font-bold flex items-center gap-1 cursor-pointer hover:border-[#68005F]"
                  >
                    <Plus className="w-3 h-3" />
                    <span>إضافة</span>
                  </button>
                </div>
                {activeState.doc.notes.map((note, idx) => (
                  <div key={`edit-note-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => handleUpdateNote(idx, e.target.value)}
                      className="flex-1 min-h-[34px] px-2.5 rounded-xl bg-white text-[#111111] border border-[#D000A8]/25 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveNote(idx)}
                      className="p-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Paginated A4 Canvas Area — Responsive Auto-Scaled on Mobile so Columns NEVER Crush or Overlap */}
          <div
            data-no-islamic="true"
            className={`px-1.5 py-2.5 sm:p-6 space-y-5 ${!isPreviewExpanded ? 'hidden' : ''}`}
          >
            {itemPages.map((pageRows, pageIndex) => {
              const isFirstPage = pageIndex === 0;
              const isLastPage = pageIndex === itemPages.length - 1;
              const startingRowNumber = pageIndex === 0 ? 1 : 7 + (pageIndex - 1) * 11;

              return (
                <ResponsiveA4SheetScaler
                  key={`a4-page-scale-${pageIndex}`}
                  targetWidthPx={794}
                  zoomMultiplier={zoomMultiplier}
                  onZoomMultiplierChange={setZoomMultiplier}
                >
                  <div
                    ref={(el) => {
                      pageRefs.current[pageIndex] = el;
                    }}
                    dir="ltr"
                    className="ce-a4-page w-[794px] bg-white text-slate-900 px-8 py-7 shadow-lg border border-slate-200 relative flex flex-col justify-between"
                    style={{ minHeight: '1120px', fontFamily: 'Cairo, sans-serif' }}
                  >
                    <div>
                      {/* 1. OFFICIAL TOP DOCUMENT TITLE (IMAGE 1 STYLE WITH BASIT IDENTITY) */}
                      <div className="text-center pb-2.5">
                        <div className="text-[24px] font-black tracking-wide text-[#16365C] leading-tight uppercase">
                          {getEnglishHeadline(doc.type)}
                        </div>
                        <div className="text-[19px] font-black text-[#16365C] leading-snug mt-0.5">
                          {doc.titleAr}
                        </div>
                      </div>

                      {/* Gold Accent Bar */}
                      <div className="h-[3px] w-full bg-[#D4A438] mb-3 rounded-full" />

                      {/* 2. BRAND IDENTITY & DOCUMENT METADATA BAND (BASIT LOGO — NEVER EXTERNAL BRAND) */}
                      <div className="bg-[#F4F7FA] border border-[#CBD5E1] rounded-lg px-4 py-3 mb-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-14 h-14 rounded-xl border-2 border-[#16365C] bg-white p-1 flex items-center justify-center shrink-0 shadow-xs">
                            <img
                              src={BASIT_OFFICIAL_LOGO_PNG}
                              alt="BASIT Official Logo"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[15px] font-black text-[#16365C] tracking-tight leading-tight">
                              BASIT INTERNATIONAL LOGISTICS &amp; EXPORT CO.
                            </div>
                            <div className="text-[12px] font-extrabold text-[#750068] mt-0.5">
                              باسط | الشركة الوطنية اللوجستية — الشحن البحري والإعاشة وحصاد النيل الأخضر
                            </div>
                            <div className="text-[10px] font-mono text-slate-600 mt-0.5">
                              {doc.exporterTaxId || 'Tax ID: 725-995-758 · CR: 19132'} · ISO 22000 &amp; HACCP
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] leading-[1.55] text-slate-900 shrink-0 min-w-[235px] border-l border-[#CBD5E1] pl-3.5">
                          <div>
                            <span className="font-black text-[#16365C]">
                              {isCommercialInvoice ? 'INVOICE NO.:' : 'DOC NO.:'}
                            </span>{' '}
                            <span className="font-mono font-bold">{doc.documentNumber}</span>
                          </div>
                          <div>
                            <span className="font-black text-[#16365C]">DATE:</span>{' '}
                            <span className="font-mono font-bold">{doc.issueDate}</span>
                          </div>
                          <div>
                            <span className="font-black text-[#16365C]">BL NO. (بوليصة الشحن البحري):</span>{' '}
                            <span className="font-mono font-bold">{doc.blNumber || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="font-black text-[#16365C]">BOOKING REF:</span>{' '}
                            <span className="font-mono font-bold">{doc.bookingRef || '—'}</span>
                          </div>
                          <div>
                            <span className="font-black text-[#16365C]">ACID NO. (رقم التسجيل المسبق):</span>{' '}
                            <span className="font-mono font-bold">{doc.acidNumber || '—'}</span>
                          </div>
                        </div>
                      </div>

                      {/* 3. 2x2 PARTIES & SHIPPING METADATA GRID (PAGE 1) */}
                      {isFirstPage ? (
                        <div className="grid grid-cols-2 gap-3 mb-3.5 text-[11px]">
                          {/* Box 1: Exporter / Shipper */}
                          <div className="border border-[#16365C]/40 rounded-md overflow-hidden bg-white">
                            <div className="bg-[#16365C] text-white px-3 py-1.5 font-black text-[11px] flex items-center justify-between">
                              <span>1. EXPORTER / SHIPPER</span>
                              <span>(المُصدّر / الشاحن)</span>
                            </div>
                            <div className="p-2.5 leading-[1.5] text-slate-800 space-y-0.5">
                              <div className="font-black text-[#0F172A]">
                                {doc.exporterName || 'BASIT | باسط — WATANIYA LOGISTICS CO.'}
                              </div>
                              <div>{doc.exporterAddress || 'Badr Industrial Zone & Cairo Export Hub, Egypt'}</div>
                              <div>{doc.exporterTaxId || 'Tax ID: 725-995-758 · CR: 19132'}</div>
                              <div>Tel: {doc.exporterTel || '+20 100 000 0000'}</div>
                              <div>Email: {doc.exporterEmail || 'export@basit-logistics.com'}</div>
                            </div>
                          </div>

                          {/* Box 4: Consignee / Importer */}
                          <div className="border border-[#16365C]/40 rounded-md overflow-hidden bg-white">
                            <div className="bg-[#16365C] text-white px-3 py-1.5 font-black text-[11px] flex items-center justify-between">
                              <span>4. CONSIGNEE / IMPORTER</span>
                              <span>(المستورد / المرسل إليه)</span>
                            </div>
                            <div className="p-2.5 leading-[1.5] text-slate-800 space-y-0.5">
                              <div className="font-black text-[#0F172A]">{doc.recipientName}</div>
                              <div>{doc.recipientOrg}</div>
                              <div>{doc.consigneeVat || doc.recipientLocation}</div>
                              {doc.consigneeTel && <div>Tel: {doc.consigneeTel}</div>}
                              {doc.consigneeEmail && <div>Email: {doc.consigneeEmail}</div>}
                            </div>
                          </div>

                          {/* Box 2: Notify Party */}
                          <div className="border border-[#94A3B8] rounded-md overflow-hidden bg-white">
                            <div className="bg-[#E6EEF5] text-[#16365C] px-3 py-1.5 font-black text-[11px] border-b border-[#CBD5E1] flex items-center justify-between">
                              <span>2. NOTIFY PARTY</span>
                              <span>(طرف الإخطار)</span>
                            </div>
                            <div className="p-2.5 leading-[1.5] text-slate-800 space-y-0.5">
                              <div className="font-black text-[#0F172A]">
                                {doc.notifyPartyName || doc.recipientName}
                              </div>
                              <div>{doc.notifyPartyAddress || doc.recipientLocation}</div>
                              <div>Tel: {doc.notifyPartyTel || doc.consigneeTel || '+20 100 000 0000'}</div>
                              <div className="text-emerald-700 font-bold pt-0.5">
                                Status: {activeState.deliveryStatusLabel}
                              </div>
                            </div>
                          </div>

                          {/* Box 5: Shipping & Transport Details */}
                          <div className="border border-[#94A3B8] rounded-md overflow-hidden bg-white">
                            <div className="bg-[#E6EEF5] text-[#16365C] px-3 py-1.5 font-black text-[11px] border-b border-[#CBD5E1] flex items-center justify-between">
                              <span>5. SHIPPING &amp; TRANSPORT DETAILS</span>
                              <span>(تفاصيل الشحن والنقل)</span>
                            </div>
                            <div className="p-2.5 leading-[1.45] text-slate-800 space-y-0.5">
                              <div>
                                <span className="font-black">Mode of Transport:</span>{' '}
                                {doc.shippingDetails?.modeOfTransport || 'SEA FREIGHT (شحن بحري)'}
                              </div>
                              <div>
                                <span className="font-black">Vessel / Voyage:</span>{' '}
                                {doc.shippingDetails?.vesselVoyage || 'BASIT LOGISTICS FLEET'}
                              </div>
                              <div>
                                <span className="font-black">Port of Loading (POL):</span>{' '}
                                {doc.shippingDetails?.portOfLoading || 'Cairo / Badr Hub, Egypt'}
                              </div>
                              <div>
                                <span className="font-black">Port of Discharge (POD):</span>{' '}
                                {doc.shippingDetails?.portOfDischarge || doc.recipientLocation}
                              </div>
                              <div>
                                <span className="font-black">Country of Origin:</span>{' '}
                                {doc.shippingDetails?.countryOfOrigin || 'EGYPT (جمهورية مصر العربية)'}
                              </div>
                              <div>
                                <span className="font-black">Incoterms:</span>{' '}
                                {doc.shippingDetails?.incoterms || 'CIF / DDP'}
                              </div>
                              <div>
                                <span className="font-black">Payment Terms:</span>{' '}
                                {doc.shippingDetails?.paymentTerms || 'Letter of Credit (L/C) / Wire'}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#F4F7FA] border border-[#CBD5E1] rounded-md px-3.5 py-2 text-[11px] font-bold text-[#16365C] mb-3.5 flex items-center justify-between">
                          <span>CONTINUATION SHEET — {doc.titleAr}</span>
                          <span className="font-mono">
                            {doc.documentNumber} · Page {pageIndex + 1} / {itemPages.length}
                          </span>
                        </div>
                      )}

                      {/* 4. COMMERCIAL GOODS / LINE ITEMS TABLE */}
                      <div className="border border-[#94A3B8] rounded-md overflow-hidden mb-3.5">
                        <table className="w-full text-[11px] border-collapse table-fixed">
                          <thead className="bg-[#16365C] text-white font-black">
                            <tr>
                              <th className="py-2 px-2 w-[14%] text-center border-r border-white/20 leading-tight">
                                <div>MARKS &amp; NOS.</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">العلامات والأرقام</div>
                              </th>
                              <th className="py-2 px-2 w-[11%] text-center border-r border-white/20 leading-tight">
                                <div>HS CODE</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">البند الجمركي</div>
                              </th>
                              <th className="py-2 px-2.5 w-[38%] text-left border-r border-white/20 leading-tight">
                                <div>DESCRIPTION OF GOODS</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">بيان ووصف البضائع</div>
                              </th>
                              <th className="py-2 px-2 w-[13%] text-center border-r border-white/20 leading-tight">
                                <div>QUANTITY</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">الكمية</div>
                              </th>
                              <th className="py-2 px-2 w-[11%] text-center border-r border-white/20 leading-tight">
                                <div>UNIT PRICE</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">سعر الوحدة</div>
                              </th>
                              <th className="py-2 px-2 w-[13%] text-center leading-tight">
                                <div>TOTAL AMOUNT ({currencyCodeLabel})</div>
                                <div className="text-[10px] font-bold text-[#FFE89E]">الإجمالي</div>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#CBD5E1]">
                            {pageRows.map((item, idx) => (
                              <tr key={`row-${pageIndex}-${idx}`} className="even:bg-[#F4F7FA]">
                                <td className="p-2 text-center font-mono font-bold text-slate-800 border-r border-[#CBD5E1] break-words">
                                  {item.marksAndNos || `#${String(startingRowNumber + idx).padStart(2, '0')}`}
                                </td>
                                <td className="p-2 text-center font-mono font-bold text-[#16365C] border-r border-[#CBD5E1] break-words">
                                  {item.hsCode || item.portionSpec || 'STD'}
                                </td>
                                <td className="p-2.5 text-left text-slate-900 border-r border-[#CBD5E1] leading-snug break-words" dir="auto">
                                  <div className="font-bold">{item.description}</div>
                                  {item.portionSpec && (
                                    <div className="text-[10px] text-slate-600 mt-0.5">{item.portionSpec}</div>
                                  )}
                                </td>
                                <td className="p-2 text-center font-bold text-slate-900 border-r border-[#CBD5E1] tabular-nums break-words">
                                  {item.quantity}
                                </td>
                                <td className="p-2 text-center font-bold text-slate-900 border-r border-[#CBD5E1] tabular-nums">
                                  {item.unitPrice || '—'}
                                </td>
                                <td className="p-2 text-center font-black text-[#16365C] tabular-nums">
                                  {item.totalPrice || '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* 5. CARGO SUMMARY & FINANCIAL TOTALS + BANKING & DECLARATION (LAST PAGE) */}
                      {isLastPage && (
                        <div className="ce-keep-together space-y-3">
                          <div className="grid grid-cols-2 gap-3 items-stretch text-[11px]">
                            {/* Cargo Packages & Weights Box */}
                            <div className="bg-[#F4F7FA] border border-[#94A3B8] rounded-md p-3 leading-[1.6] text-slate-800">
                              <div>
                                <span className="font-black text-[#16365C]">TOTAL PACKAGES:</span>{' '}
                                {doc.cargoSummary?.totalPackages || `${doc.items.length} Line Items / Verified`}
                              </div>
                              <div>
                                <span className="font-black text-[#16365C]">GROSS WEIGHT (الوزن القائم):</span>{' '}
                                {doc.cargoSummary?.grossWeight || 'Verified at Dispatch Gate'}
                              </div>
                              <div>
                                <span className="font-black text-[#16365C]">NET WEIGHT (الوزن الصافي):</span>{' '}
                                {doc.cargoSummary?.netWeight || 'Standard Weight Spec'}
                              </div>
                              <div>
                                <span className="font-black text-[#16365C]">MEASUREMENT (الحجم):</span>{' '}
                                {doc.cargoSummary?.measurement || 'Standard CBM'}
                              </div>
                              <div>
                                <span className="font-black text-[#16365C]">CONTAINER NO.:</span>{' '}
                                <span className="font-mono">{doc.cargoSummary?.containerNo || 'BASIT-REEFER-FLEET'}</span>
                              </div>
                              <div>
                                <span className="font-black text-[#16365C]">SEAL NO.:</span>{' '}
                                <span className="font-mono">{doc.cargoSummary?.sealNo || 'HACCP-SEALED'}</span>
                              </div>
                            </div>

                            {/* Totals Box with Signature Yellow Total Highlight */}
                            <div className="border border-[#94A3B8] rounded-md overflow-hidden bg-white flex flex-col justify-between">
                              <div className="divide-y divide-[#CBD5E1]">
                                <div className="px-3 py-1.5 flex items-center justify-between">
                                  <span className="font-black text-[#16365C]">SUBTOTAL:</span>
                                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                                    {formatMoney(accountingTotals.subtotal, activeState.accounting.currency)}
                                  </span>
                                </div>
                                {accountingTotals.discountAmount > 0 && (
                                  <div className="px-3 py-1.5 flex items-center justify-between text-emerald-700">
                                    <span className="font-black">DISCOUNT ({activeState.accounting.discountPct}%):</span>
                                    <span className="font-mono font-bold tabular-nums">
                                      -{formatMoney(accountingTotals.discountAmount, activeState.accounting.currency)}
                                    </span>
                                  </div>
                                )}
                                <div className="px-3 py-1.5 flex items-center justify-between">
                                  <span className="font-black text-[#16365C]">SEA FREIGHT (نولون الشحن البحري):</span>
                                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                                    {formatMoney(accountingTotals.seaFreight, activeState.accounting.currency)}
                                  </span>
                                </div>
                                <div className="px-3 py-1.5 flex items-center justify-between">
                                  <span className="font-black text-[#16365C]">
                                    {accountingTotals.taxAmount > 0
                                      ? `TAX (${activeState.accounting.taxPct}%) & INSURANCE:`
                                      : 'MARINE INSURANCE (التأمين البحري):'}
                                  </span>
                                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                                    {formatMoney(
                                      accountingTotals.marineInsurance + accountingTotals.taxAmount + accountingTotals.extraFees,
                                      activeState.accounting.currency
                                    )}
                                  </span>
                                </div>
                                <div className="px-3 py-2 flex items-center justify-between bg-[#FFF3BF] border-t-2 border-[#D4A438]">
                                  <span className="font-black text-[#16365C] text-[12px]">
                                    TOTAL INVOICE VALUE:
                                  </span>
                                  <span className="font-mono font-black text-[#0F172A] text-[13px] tabular-nums">
                                    {formatMoney(accountingTotals.grandTotal, activeState.accounting.currency)}
                                  </span>
                                </div>
                              </div>
                              <div className="px-3 py-1.5 bg-[#FFFFFF] border-t border-[#CBD5E1] text-[10px] font-bold text-slate-800">
                                <span className="font-black text-[#16365C]">SAY:</span> {amountWords}
                              </div>
                            </div>
                          </div>

                          {/* Bottom 2-Col: Banking Details & Declaration + BASIT Official Stamp */}
                          <div className="grid grid-cols-2 gap-3 items-stretch text-[11px]">
                            <div className="bg-[#F4F7FA] border border-[#94A3B8] rounded-md p-3 leading-[1.6] text-slate-800">
                              <div className="font-black text-[#16365C] mb-1">
                                BANKING DETAILS FOR WIRE TRANSFER (بيانات الحساب البنكي):
                              </div>
                              <div>
                                <span className="font-bold">Beneficiary:</span>{' '}
                                {doc.bankingDetails?.beneficiary || 'BASIT — WATANIYA LOGISTICS CO.'}
                              </div>
                              <div>
                                <span className="font-bold">Bank:</span>{' '}
                                {doc.bankingDetails?.bankName || 'National Bank of Egypt, Main Branch Cairo'}
                              </div>
                              <div>
                                <span className="font-bold">IBAN:</span>{' '}
                                <span className="font-mono">{doc.bankingDetails?.iban || 'EG420002001000000123456789012'}</span>
                              </div>
                              <div>
                                <span className="font-bold">SWIFT Code:</span>{' '}
                                <span className="font-mono">{doc.bankingDetails?.swiftCode || 'NBEGEGXX'}</span>
                              </div>
                              {doc.notes.length > 0 && (
                                <div className="mt-1.5 pt-1.5 border-t border-[#CBD5E1] text-[10px] text-slate-600" dir="auto">
                                  {doc.notes[0]}
                                </div>
                              )}
                            </div>

                            <div className="bg-[#F4F7FA] border border-[#94A3B8] rounded-md p-3 flex flex-col justify-between text-slate-800">
                              <div>
                                <div className="font-black text-[#16365C] mb-1">
                                  DECLARATION &amp; SIGNATURE (الإقرار والتوقيع):
                                </div>
                                <div className="text-[10.5px] leading-snug">
                                  {doc.declarationTextEn ||
                                    'We hereby certify that this document is true and correct, and that the goods/services comply with BASIT standards.'}
                                </div>
                                <div className="text-[10.5px] font-bold text-[#16365C] text-right mt-1" dir="rtl">
                                  {doc.declarationTextAr ||
                                    'نقر بأن هذه الفاتورة صحيحة ومعتمدة من منظومة باسط الوطنية.'}
                                </div>
                              </div>

                              <div className="flex items-end justify-between gap-2 pt-2">
                                {/* Official BASIT Circular Stamp SVG */}
                                <svg
                                  viewBox="0 0 110 110"
                                  className="w-16 h-16 shrink-0 text-[#16365C]"
                                  aria-label="BASIT Official Stamp"
                                >
                                  <circle cx="55" cy="55" r="48" fill="none" stroke="currentColor" strokeWidth="2.5" />
                                  <circle cx="55" cy="55" r="40" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
                                  <text x="55" y="34" textAnchor="middle" fontSize="8" fontWeight="900" fill="currentColor">
                                    BASIT LOGISTICS
                                  </text>
                                  <text x="55" y="57" textAnchor="middle" fontSize="12" fontWeight="900" fill="#750068">
                                    باسط
                                  </text>
                                  <text x="55" y="72" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="currentColor">
                                    EXPORT &amp; OPS DEPT
                                  </text>
                                  <text x="55" y="84" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="currentColor">
                                    CAIRO · EGYPT
                                  </text>
                                </svg>

                                <div className="flex-1 text-center">
                                  <svg viewBox="0 0 140 38" className="w-28 h-8 mx-auto text-[#16365C]">
                                    <path
                                      d="M10 28 C 22 6, 36 30, 48 16 C 58 5, 65 29, 78 21 C 92 14, 110 17, 130 12"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                  <div className="border-t border-slate-500 pt-1 text-[10px] font-black text-[#16365C]">
                                    Authorized Signature
                                  </div>
                                  <div className="text-[9.5px] font-bold text-slate-600 truncate" dir="auto">
                                    {doc.approvedBy || 'م/ مصطفى شعبان — المدير التنفيذي'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Official A4 Footer */}
                    <div className="mt-4 pt-2 border-t border-[#CBD5E1] flex items-center justify-between text-[10px] text-slate-600 font-bold">
                      <span>BASIT | باسط — الشحن البحري والإعاشة والتصدير الدولي | {doc.documentNumber}</span>
                      <span>
                        Issue Date: {doc.issueDate} · Page {pageIndex + 1} of {itemPages.length}
                      </span>
                    </div>
                  </div>
                </ResponsiveA4SheetScaler>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Gemini Copilot inside Document Studio */}
      <GeminiAssistantModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        lang="ar"
        contextLabel={`document_studio_${doc.type}`}
        activeDocumentSummary={`DocType: ${doc.type}, Number: ${doc.documentNumber}, Consignee: ${doc.recipientName}, Items: ${doc.items.length}, Total: ${formatMoney(accountingTotals.grandTotal, activeState.accounting.currency)}`}
        onExecuteAction={(resp) => {
          applyGeminiActionToDocument(resp);
        }}
      />
    </div>
  );
};
