import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Printer,
  Download,
  Receipt,
  Plus,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Maximize2,
  Minimize2,
  Sparkles,
  FileText,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import { RealQrCode } from './RealQrCode';
import { ResponsiveA4SheetScaler } from './ResponsiveA4SheetScaler';
import { SmartVoiceMicButton } from './SmartVoiceMicButton';
import { GeminiAssistantModal } from './GeminiAssistantModal';
import type { GeminiAssistantResponse } from '../services/aiAssistantService';
import {
  buildOfficialPdfFilename,
  exportElementsToA4Pdf,
  paginateRowsForA4,
  triggerCleanA4Print,
} from '../lib/pdfExport';

export type UniversalDocType =
  | 'quotation'
  | 'delivery_statement'
  | 'commercial_invoice'
  | 'e_invoice';

export interface DocItem {
  id: string;
  description: string;
  portionSpec: string;
  quantity: number;
  unitPrice: number;
}

interface UniversalDocumentBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: UniversalDocType;
  recipientCompany?: string;
  initialItems?: DocItem[];
  initialOrderRef?: string;
  initialNotes?: string;
  initialContact?: string;
  initialAddress?: string;
  initialDiscountRate?: number;
  isRtl?: boolean;
  onShowToast: (msg: string) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
}

export const UniversalDocumentBuilderModal: React.FC<
  UniversalDocumentBuilderModalProps
> = ({
  isOpen,
  onClose,
  initialType = 'quotation',
  recipientCompany = 'جهة عملاء تجريبية — للاختبار',
  initialItems,
  initialOrderRef,
  initialNotes,
  initialContact,
  initialAddress,
  initialDiscountRate = 0,
  isRtl = true,
  onShowToast,
  onAddAuditLog,
}) => {
  const [docType, setDocType] = useState<UniversalDocType>(initialType);
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [isEditing, setIsEditing] = useState(false);
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Form Fields
  const [docNumber, setDocNumber] = useState(`QUOT-${Date.now().toString().slice(-6)}`);
  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [recipientOrg, setRecipientOrg] = useState(recipientCompany);
  const [recipientContact, setRecipientContact] = useState(
    'مسؤول المشتريات والخدمات (نموذج اختباري)'
  );
  const [recipientTaxId, setRecipientTaxId] = useState('624-918-350');
  const [recipientAddress, setRecipientAddress] = useState(
    'المنطقة الصناعية — مدينة بدر / طريق السويس'
  );
  const [contractReference, setContractReference] = useState(
    'طلب عرض سعر تجريبي — 2026'
  );
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [notes, setNotes] = useState<string>(
    'تنويه: الأسعار والكميات المذكورة أعلاه بيانات اختبارية للتحقق من الطباعة وتنزيل ملف PDF لحين اعتماد التسعير الرسمي من الإدارة.'
  );

  const defaultFallbackItems: DocItem[] = [
    {
      id: 'it-1',
      description:
        'وجبات غداء ساخنة متكاملة (بروتين + أرز بسمتي + خضار + سلطة + خبز)',
      portionSpec: 'حصة 550 جم معبأة حرارياً',
      quantity: 200,
      unitPrice: 110,
    },
    {
      id: 'it-2',
      description:
        'وجبات إفطار عمالي متكامل (بيض + جبن + مربى + عيش طازج)',
      portionSpec: 'علبة محكمة الإغلاق',
      quantity: 150,
      unitPrice: 65,
    },
    {
      id: 'it-3',
      description:
        'توريدات ضيافة ومشروبات ومخبوزات طازجة للاجتماعات',
      portionSpec: 'باقة ضيافة يومية',
      quantity: 80,
      unitPrice: 45,
    },
  ];

  const [items, setItems] = useState<DocItem[]>(
    initialItems && initialItems.length > 0 ? initialItems : defaultFallbackItems
  );

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const itemPages = useMemo(() => paginateRowsForA4(items, 7, 12), [items]);

  useEffect(() => {
    if (!isOpen) return;
    setDocType(initialType);
    setPdfFeedback(null);
    setIsEditing(false);
    setDocNumber(
      initialOrderRef
        ? initialOrderRef
        : `${
            initialType === 'quotation'
              ? 'QUOT'
              : initialType === 'e_invoice'
              ? 'ETA'
              : 'DOC'
          }-2026-${Math.floor(100 + Math.random() * 899)}`
    );
    if (recipientCompany) {
      setRecipientOrg(recipientCompany);
    }
    if (initialItems && initialItems.length > 0) {
      setItems(initialItems);
    } else {
      setItems(defaultFallbackItems);
    }
    setContractReference(initialOrderRef || 'طلب عرض سعر / فاتورة — 2026');
    setRecipientContact(initialContact || 'عميل منصة BASIT | باسط');
    setRecipientAddress(initialAddress || 'مدينة بدر — المنشية الصناعية / قطاع التشغيل');
    setNotes(
      initialNotes ||
        'وثيقة صادرة مباشرة من منصة BASIT | باسط وفق البنود المختارة فعلياً.'
    );
    setDiscountRate(initialDiscountRate || 0);
  }, [
    isOpen,
    initialType,
    recipientCompany,
    initialItems,
    initialOrderRef,
    initialNotes,
    initialContact,
    initialAddress,
    initialDiscountRate,
  ]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `it-${Date.now()}-${prev.length}`,
        description: `بند توريد إضافي رقم ${prev.length + 1}`,
        portionSpec: 'حصة قياسية معتمدة',
        quantity: 100,
        unitPrice: 50,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) {
      onShowToast('يجب وجود بند واحد على الأقل في الوثيقة.');
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateItem = (
    id: string,
    field: keyof DocItem,
    val: string | number
  ) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: val } : i))
    );
  };

  const applyGeminiActionToBuilder = (res: GeminiAssistantResponse) => {
    const action = res.invoiceAction;
    if (action?.bookingRef || action?.blNumber) {
      setDocNumber(action.bookingRef || action.blNumber || docNumber);
    }
    if (action?.consigneeName || res.parsed?.partyName) {
      setRecipientOrg(action?.consigneeName || res.parsed?.partyName || recipientOrg);
    }
    if (action?.consigneeAddress) setRecipientAddress(action.consigneeAddress);
    if (action?.consigneeVat) setRecipientTaxId(action.consigneeVat);
    if (action?.paymentTerms || res.parsed?.purpose) {
      setNotes(
        [action?.incoterms, action?.paymentTerms, res.parsed?.purpose]
          .filter(Boolean)
          .join(' · ')
      );
    }

    const itemDesc = action?.itemDescription || res.parsed?.purpose;
    if (itemDesc && (action?.itemUnitPrice || res.parsed?.amountEGP || action?.itemQty)) {
      const qty = Number(action?.itemQty) || 1;
      const unitPrice = Number(action?.itemUnitPrice) || Number(res.parsed?.amountEGP) || 0;
      const newItem: DocItem = {
        id: `gemini-${Date.now()}`,
        description: itemDesc,
        portionSpec:
          action?.itemSpec ||
          (action?.itemHsCode ? `بند جمركي ${action.itemHsCode}` : 'حصة / توريد قياسي'),
        quantity: qty,
        unitPrice,
      };
      setItems((prev) =>
        res.intent === 'add_invoice_item' ? [...prev, newItem] : [newItem]
      );
    }

    if (res.docType === 'quotation') setDocType('quotation');
    else if (res.docType === 'commercial_invoice') setDocType('commercial_invoice');
    else if (res.docType === 'delivery_order') setDocType('delivery_statement');

    setPdfFeedback({
      type: 'success',
      text: res.replyText || 'تم تحديث بنود المستند بالصوت عبر Gemini.',
    });
  };

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
    0
  );
  const discountAmount = Math.round((subtotal * discountRate) / 100);
  const afterDiscount = subtotal - discountAmount;
  const vatAmount =
    docType === 'commercial_invoice' || docType === 'e_invoice'
      ? Math.round(afterDiscount * 0.14)
      : 0;
  const grandTotal = afterDiscount + vatAmount;

  const isLandscapeMenu = false;

  const getValidPages = (): HTMLElement[] =>
    pageRefs.current.filter((el): el is HTMLDivElement => el !== null);

  const handlePrint = () => {
    setPdfFeedback(null);
    if (isEditing) {
      setIsEditing(false);
    }
    window.setTimeout(() => {
      const els = getValidPages();
      if (els.length === 0) {
        setPdfFeedback({
          type: 'error',
          text: 'تعذر تجهيز صفحات الطباعة. حاول التحويل لوضع المعاينة أولاً.',
        });
        return;
      }
      onAddAuditLog(
        `طباعة وثيقة A4: ${docType} [${docNumber}]`,
        `Printed A4 Document: ${docType} [${docNumber}]`,
        `الجهة: ${recipientOrg} · الاتجاه: ${isLandscapeMenu ? 'أفقي عريض' : 'طولي'}`
      );
      triggerCleanA4Print(els, isLandscapeMenu);
    }, 80);
  };

  const handleDownloadPDF = async () => {
    setPdfFeedback(null);
    if (isEditing) {
      setIsEditing(false);
    }
    setIsExportingPdf(true);

    // Let React render non-input static A4 preview cells first before rasterizing to PDF
    window.setTimeout(async () => {
      try {
        const els = getValidPages();
        const filename = buildOfficialPdfFilename(docType, docNumber, docDate);
        const res = await exportElementsToA4Pdf({
          pageElements: els,
          filename,
          orientation: isLandscapeMenu ? 'landscape' : 'portrait',
        });

        if (res.success) {
          onAddAuditLog(
            `تنزيل PDF حقيقي: ${docType} [${docNumber}]`,
            `Downloaded Real PDF: ${docType} [${docNumber}]`,
            `اسم الملف: ${res.filename}`
          );
          onShowToast(`تم تنزيل ملف PDF: ${res.filename}`);
          setPdfFeedback({
            type: 'success',
            text: `تم إنشاء وتنزيل الملف: ${res.filename} (${res.pageCount} صفحة A4 ${
              isLandscapeMenu ? 'عريض أفقي' : 'طولي'
            })`,
          });
        } else {
          setPdfFeedback({
            type: 'error',
            text: res.errorMessage || 'تعذر إنشاء ملف PDF.',
          });
        }
      } finally {
        setIsExportingPdf(false);
      }
    }, 120);
  };

  const titles: Record<
    UniversalDocType,
    { ar: string; en: string; badge: string }
  > = {
    quotation: {
      ar: 'عرض سعر تجاري ومواصفات توريد (نموذج PDF معتمد)',
      en: 'Official Commercial Quotation & Specifications',
      badge: 'عرض سعر PDF',
    },
    delivery_statement: {
      ar: 'بيان تشغيل وتوريد وجبات يومي (سند استلام)',
      en: 'Daily Meals Delivery Statement',
      badge: 'بيان تشغيل يومي',
    },
    commercial_invoice: {
      ar: 'فاتورة توريد تجارية ومطالبة مالية',
      en: 'Commercial Supply Invoice',
      badge: 'فاتورة تجارية',
    },
    e_invoice: {
      ar: 'فاتورة إلكترونية ضريبية معتمدة (ETA)',
      en: 'ETA Tax E-Invoice',
      badge: 'فاتورة إلكترونية ETA',
    },
  };

  const docMeta: Record<
    UniversalDocType,
    { labelAr: string; Icon: React.FC<{ className?: string }> }
  > = {
    quotation: { labelAr: 'عرض سعر', Icon: FileText },
    delivery_statement: { labelAr: 'تشغيل', Icon: Truck },
    commercial_invoice: { labelAr: 'فاتورة', Icon: Receipt },
    e_invoice: { labelAr: 'ETA', Icon: ShieldCheck },
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-hidden">
      <div className="w-full max-w-5xl bg-[#FFFFFF] h-dvh sm:h-auto sm:max-h-[96dvh] rounded-none sm:rounded-[26px] border-0 sm:border sm:border-[#D000A8]/22 shadow-2xl flex flex-col overflow-hidden">
        {/* Compact Header Title + Close Circle */}
        <div className="px-3.5 pt-3 pb-2 bg-[#FFFFFF] border-b border-[#D000A8]/12 flex items-center justify-between gap-2.5 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4A004F] via-[#9B0087] to-[#D000A8] text-white border border-[#F5B335] flex items-center justify-center shrink-0 shadow-xs">
              <Receipt className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-[13px] sm:text-sm text-[#4A004F] truncate leading-tight">
                منشئ عروض الأسعار والفواتير
              </h3>
              <p className="text-[10.5px] font-bold text-[#111111]/65 truncate tabular-nums">
                {docNumber} · A4 PDF · {itemPages.length} صفحة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            title="إغلاق"
            className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 hover:border-[#68005F] text-[#4A004F] flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Circular Icon Action Dock (Single clean row, zero stacked pill clutter) */}
        <div className="px-2.5 sm:px-5 py-2.5 bg-[#FFFFFF] border-b border-[#D000A8]/12 print:hidden">
          <div className="grid grid-cols-5 gap-1.5 max-w-[460px] mx-auto">
            <button
              type="button"
              onClick={() => setGeminiModalOpen(true)}
              aria-label="مساعد Gemini الصوتي"
              title="مساعد Gemini الصوتي"
              className="flex flex-col items-center gap-1 cursor-pointer group active:scale-95 transition-transform focus:outline-none"
            >
              <span className="w-11 h-11 rounded-full basit-glass-btn-primary text-white flex items-center justify-center shadow-xs group-focus-visible:ring-2 group-focus-visible:ring-[#D000A8]/50">
                <Sparkles className="w-4.5 h-4.5 text-[#FFD966]" />
              </span>
              <span className="text-[10px] font-black text-[#4A004F] leading-none">
                Gemini
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setZoomMultiplier((prev) => (prev < 1.3 ? 1.5 : prev < 1.85 ? 2 : 1))
              }
              aria-label={zoomMultiplier > 1.02 ? 'ملاءمة الشاشة' : 'تكبير الفاتورة'}
              title={zoomMultiplier > 1.02 ? 'ملاءمة الشاشة' : 'تكبير الفاتورة'}
              className="flex flex-col items-center gap-1 cursor-pointer group active:scale-95 transition-transform focus:outline-none"
            >
              <span
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#D000A8]/50 ${
                  zoomMultiplier > 1.02
                    ? 'bg-[#68005F] border-[#68005F] text-white'
                    : 'bg-[#FFFFFF] border-[#D000A8]/35 text-[#68005F]'
                }`}
              >
                {zoomMultiplier > 1.02 ? (
                  <Minimize2 className="w-4.5 h-4.5" />
                ) : (
                  <Maximize2 className="w-4.5 h-4.5" />
                )}
              </span>
              <span className="text-[10px] font-black text-[#4A004F] leading-none tabular-nums">
                {zoomMultiplier > 1.02 ? `${Math.round(zoomMultiplier * 100)}%` : 'تكبير'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditing((p) => !p)}
              aria-label={isEditing ? 'معاينة الوثيقة' : 'تعديل البنود والبيانات'}
              title={isEditing ? 'معاينة الوثيقة' : 'تعديل البنود والبيانات'}
              className="flex flex-col items-center gap-1 cursor-pointer group active:scale-95 transition-transform focus:outline-none"
            >
              <span
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#D000A8]/50 ${
                  isEditing
                    ? 'basit-glass-btn-primary text-white border-transparent'
                    : 'bg-[#FFFFFF] border-[#D000A8]/35 text-[#68005F]'
                }`}
              >
                {isEditing ? (
                  <Eye className="w-4.5 h-4.5" />
                ) : (
                  <Edit3 className="w-4.5 h-4.5" />
                )}
              </span>
              <span className="text-[10px] font-black text-[#4A004F] leading-none">
                {isEditing ? 'معاينة' : 'تعديل'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isExportingPdf}
              aria-label="تنزيل PDF"
              title="تنزيل PDF"
              className="flex flex-col items-center gap-1 cursor-pointer disabled:opacity-60 group active:scale-95 transition-transform focus:outline-none"
            >
              <span className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-300/60 flex items-center justify-center shadow-xs group-focus-visible:ring-2 group-focus-visible:ring-emerald-400">
                {isExportingPdf ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                ) : (
                  <Download className="w-4.5 h-4.5" />
                )}
              </span>
              <span className="text-[10px] font-black text-emerald-700 leading-none">
                PDF
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              aria-label="طباعة A4"
              title="طباعة A4"
              className="flex flex-col items-center gap-1 cursor-pointer group active:scale-95 transition-transform focus:outline-none"
            >
              <span className="w-11 h-11 rounded-full bg-[#4A004F] hover:bg-[#68005F] text-white border border-[#F5B335]/80 flex items-center justify-center shadow-xs group-focus-visible:ring-2 group-focus-visible:ring-[#D000A8]/50">
                <Printer className="w-4.5 h-4.5" />
              </span>
              <span className="text-[10px] font-black text-[#4A004F] leading-none">
                طباعة
              </span>
            </button>
          </div>
        </div>

        {/* Circular Document Type Selector (4 crisp even circles — zero horizontal scrollbar!) */}
        <div className="px-3 sm:px-5 py-2.5 bg-[#FFFFFF] border-b border-[#D000A8]/12 print:hidden space-y-2.5">
          <div className="grid grid-cols-4 gap-2 max-w-[420px] mx-auto">
            {(
              [
                'quotation',
                'delivery_statement',
                'commercial_invoice',
                'e_invoice',
              ] as UniversalDocType[]
            ).map((type) => {
              const { labelAr, Icon } = docMeta[type];
              const isActive = docType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setDocType(type);
                    setPdfFeedback(null);
                    setIsEditing(false);
                    setDocNumber(
                      `${
                        type === 'quotation'
                          ? 'QUOT'
                          : type === 'e_invoice'
                          ? 'ETA'
                          : 'DOC'
                      }-2026-${Math.floor(100 + Math.random() * 899)}`
                    );
                  }}
                  aria-pressed={isActive}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                >
                  <span
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                      isActive
                        ? 'basit-glass-btn-primary text-white border-transparent shadow-sm scale-105'
                        : 'bg-[#FFFFFF] border-[#D000A8]/25 text-[#68005F] hover:border-[#D000A8]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`text-[10px] leading-none whitespace-nowrap ${
                      isActive ? 'font-black text-[#68005F]' : 'font-bold text-[#111111]/75'
                    }`}
                  >
                    {labelAr}
                  </span>
                </button>
              );
            })}
          </div>

          {isEditing && (
            <div className="pt-2 border-t border-[#D000A8]/10 flex items-start justify-center gap-4">
              <SmartVoiceMicButton
                context={`doc_builder_${docType}`}
                mode="assistant"
                iconOnly
                labelAr="إملاء فاتورة أو بند بالمايك"
                onParsed={() => {}}
                onAssistantResponse={applyGeminiActionToBuilder}
                onError={(msg) => setPdfFeedback({ type: 'error', text: msg })}
              />

              <button
                type="button"
                onClick={handleAddItem}
                aria-label="إضافة بند جديد"
                title="إضافة بند جديد"
                className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform shrink-0"
              >
                <span className="relative w-11 h-11 rounded-full bg-[#FFFFFF] border border-[#D000A8]/35 text-[#68005F] hover:border-[#68005F] flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D000A8] text-white text-[9.5px] font-black flex items-center justify-center tabular-nums border border-white">
                    {items.length}
                  </span>
                </span>
                <span className="text-[10px] font-black text-[#4A004F] leading-none whitespace-nowrap">
                  إضافة بند
                </span>
              </button>
            </div>
          )}
        </div>

        {pdfFeedback && (
          <div
            className={`px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-3 border-b ${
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
              className="text-xs underline cursor-pointer"
            >
              إخفاء
            </button>
          </div>
        )}

        {/* Paginated A4 Sheets Viewport */}
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none px-1.5 py-2.5 sm:p-5 bg-[#FFFFFF] space-y-4 pb-safe"
        >
          {itemPages.map((pageRows, pageIndex) => {
            const isFirstPage = pageIndex === 0;
            const isLastPage = pageIndex === itemPages.length - 1;
            const rowOffset = pageIndex === 0 ? 1 : 8 + (pageIndex - 1) * 12;

            return (
              <ResponsiveA4SheetScaler
                key={`ub-a4-scale-${pageIndex}`}
                targetWidthPx={794}
                zoomMultiplier={zoomMultiplier}
                onZoomMultiplierChange={setZoomMultiplier}
              >
                <div
                  ref={(el) => {
                    pageRefs.current[pageIndex] = el;
                  }}
                  dir="rtl"
                  className="ce-a4-page w-[794px] bg-white text-slate-900 px-8 py-7 shadow-lg border border-slate-200 flex flex-col justify-between space-y-4"
                  style={{ minHeight: '1120px', fontFamily: 'Cairo, sans-serif' }}
                >
                  <div className="space-y-4">
                    {/* Official Image-1 Letterhead Title + Gold Bar */}
                    <div className="text-center pb-1">
                      <div className="text-[20px] font-black tracking-wide text-[#16365C] uppercase">
                        {titles[docType].en}
                      </div>
                      <div className="text-[16px] font-black text-[#16365C] mt-0.5">
                        {titles[docType].ar}
                      </div>
                      <div className="h-[3px] w-full bg-[#D4A438] mt-2 rounded-full" />
                    </div>

                    {/* Unified BASIT Brand & Metadata Band */}
                    <div className="bg-[#F4F7FA] border border-[#CBD5E1] rounded-lg px-4 py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl border-2 border-[#16365C] bg-white p-1 flex items-center justify-center shrink-0">
                          <img
                            src={BASIT_OFFICIAL_LOGO_PNG}
                            alt="BASIT"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="text-right">
                          <h2 className="font-black text-base text-[#16365C] leading-tight">
                            BASIT | باسط — الشركة الوطنية اللوجستية
                          </h2>
                          <div className="text-[11px] text-slate-600 font-bold mt-0.5">
                            سجل تجاري: <strong className="font-mono">19132</strong> · البطاقة الضريبية:{' '}
                            <strong className="font-mono">725-995-758</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="w-12 h-12 rounded-lg bg-white p-1 border border-[#CBD5E1] flex items-center justify-center overflow-hidden">
                          <RealQrCode
                            value={`BASIT|${docType}|${docNumber}|${docDate}|${grandTotal}`}
                            size={40}
                            darkColor="#16365C"
                            lightColor="#FFFFFF"
                            alt={`QR ${docNumber}`}
                          />
                        </div>
                        <div className="text-left text-[11px] leading-relaxed">
                          <div className="font-mono font-black text-[#16365C]">{docNumber}</div>
                          <div className="font-mono font-bold text-slate-700">{docDate}</div>
                          <div className="text-[10px] font-bold text-slate-500">
                            صفحة {pageIndex + 1} / {itemPages.length}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Metadata & Recipient only on Page 1 */}
                    {isFirstPage && (
                      <>
                        <div className="p-3 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] grid grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            رقم المستند:
                          </span>
                          {isEditing ? (
                            <input
                              type="text"
                              value={docNumber}
                              onChange={(e) => setDocNumber(e.target.value)}
                              className="font-mono font-black text-xs text-slate-900 bg-white px-2 py-1 rounded border w-full mt-0.5"
                            />
                          ) : (
                            <span className="font-mono font-black text-sm text-[#68005F]">
                              {docNumber}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            تاريخ الإصدار:
                          </span>
                          {isEditing ? (
                            <input
                              type="date"
                              value={docDate}
                              onChange={(e) => setDocDate(e.target.value)}
                              className="font-bold text-xs text-slate-900 bg-white px-2 py-1 rounded border w-full mt-0.5"
                            />
                          ) : (
                            <span className="font-mono font-bold text-xs text-slate-900">
                              {docDate}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            المرجع / الطلب:
                          </span>
                          {isEditing ? (
                            <input
                              type="text"
                              value={contractReference}
                              onChange={(e) => setContractReference(e.target.value)}
                              className="font-bold text-xs text-slate-900 bg-white px-2 py-1 rounded border w-full mt-0.5"
                            />
                          ) : (
                            <span className="font-bold text-xs text-slate-900">
                              {contractReference}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs bg-white">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            الجهة المستفيدة / العميل:
                          </span>
                          {isEditing ? (
                            <input
                              type="text"
                              value={recipientOrg}
                              onChange={(e) => setRecipientOrg(e.target.value)}
                              className="font-black text-xs text-slate-900 bg-slate-50 px-2 py-1 rounded border w-full mt-0.5"
                            />
                          ) : (
                            <span className="font-black text-sm text-slate-900">
                              {recipientOrg}
                            </span>
                          )}
                          {isEditing ? (
                            <input
                              type="text"
                              value={recipientContact}
                              onChange={(e) => setRecipientContact(e.target.value)}
                              className="text-xs text-slate-700 bg-slate-50 px-2 py-1 rounded border w-full mt-1"
                            />
                          ) : (
                            <span className="block text-xs text-slate-600 mt-0.5">
                              {recipientContact}
                            </span>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block">
                            السجل / الرقم الضريبي وعنوان التسليم:
                          </span>
                          <span className="font-mono font-bold text-xs text-slate-900 block mt-0.5">
                            {recipientTaxId}
                          </span>
                          {isEditing ? (
                            <input
                              type="text"
                              value={recipientAddress}
                              onChange={(e) => setRecipientAddress(e.target.value)}
                              className="text-xs text-slate-700 bg-slate-50 px-2 py-1 rounded border w-full mt-1"
                            />
                          ) : (
                            <span className="block text-xs text-slate-600 mt-0.5">
                              {recipientAddress}
                            </span>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Line Items Table (Fixed crisp desktop layout inside ResponsiveA4SheetScaler) */}
                  <div className="border border-[#94A3B8] rounded-md overflow-hidden">
                    <table className="w-full text-xs text-right border-collapse table-fixed">
                      <thead>
                        <tr className="bg-[#16365C] text-white font-bold">
                          <th className="p-2.5 w-9 text-center">م</th>
                          <th className="p-2.5 w-[38%]">بيان الصنف / الخدمة</th>
                          <th className="p-2.5 w-[20%]">المواصفة</th>
                          <th className="p-2.5 w-[11%] text-center">الكمية</th>
                          <th className="p-2.5 w-[13%] text-center">السعر</th>
                          <th className="p-2.5 w-[15%] text-left">الإجمالي (ج.م)</th>
                          {isEditing && <th className="p-2 w-10 text-center">حذف</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {pageRows.map((item, idx) => (
                          <tr key={item.id} className="even:bg-slate-50/70">
                            <td className="p-2.5 text-center font-mono text-slate-500 tabular-nums">
                              {rowOffset + idx}
                            </td>
                            <td className="p-2.5 break-words">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={item.description}
                                  onChange={(e) =>
                                    handleUpdateItem(
                                      item.id,
                                      'description',
                                      e.target.value
                                    )
                                  }
                                  className="w-full p-1 border rounded font-bold text-slate-900 text-xs"
                                />
                              ) : (
                                <span className="font-bold text-slate-900">
                                  {item.description}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 break-words">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={item.portionSpec}
                                  onChange={(e) =>
                                    handleUpdateItem(
                                      item.id,
                                      'portionSpec',
                                      e.target.value
                                    )
                                  }
                                  className="w-full p-1 border rounded text-slate-600 text-xs"
                                />
                              ) : (
                                <span className="text-slate-600">
                                  {item.portionSpec}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-center tabular-nums">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleUpdateItem(
                                      item.id,
                                      'quantity',
                                      Number(e.target.value)
                                    )
                                  }
                                  className="w-full p-1 border rounded text-center font-bold text-slate-900 text-xs"
                                />
                              ) : (
                                <span className="font-bold text-slate-900">
                                  {item.quantity}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-center tabular-nums">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min="0"
                                  value={item.unitPrice}
                                  onChange={(e) =>
                                    handleUpdateItem(
                                      item.id,
                                      'unitPrice',
                                      Number(e.target.value)
                                    )
                                  }
                                  className="w-full p-1 border rounded text-center font-bold text-slate-900 text-xs"
                                />
                              ) : (
                                <span className="font-bold text-slate-900">
                                  {item.unitPrice}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-left font-black text-slate-900 tabular-nums">
                              {(item.quantity * item.unitPrice).toLocaleString()}
                            </td>
                            {isEditing && (
                              <td className="p-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals & Signatures on Last Page */}
                  {isLastPage && (
                    <div className="ce-keep-together space-y-5">
                      <div className="flex flex-row justify-between items-start gap-4 pt-3 border-t border-slate-200">
                        <div className="w-[54%] p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                          <span className="font-bold text-slate-800 block">
                            ملاحظات وشروط التوريد:
                          </span>
                          {isEditing ? (
                            <textarea
                              rows={3}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              className="w-full p-2 bg-white rounded-lg border text-xs text-slate-700 outline-none"
                            />
                          ) : (
                            <p className="text-slate-600 leading-relaxed">{notes}</p>
                          )}
                        </div>

                        <div className="w-[42%] p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 tabular-nums">
                          <div className="flex justify-between">
                            <span className="text-slate-600">إجمالي البنود:</span>
                            <span className="font-bold text-slate-900">
                              {subtotal.toLocaleString()} ج.م
                            </span>
                          </div>
                          {isEditing ? (
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600">نسبة الخصم %:</span>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={discountRate}
                                onChange={(e) =>
                                  setDiscountRate(Number(e.target.value))
                                }
                                className="w-16 p-1 border rounded text-center bg-white"
                              />
                            </div>
                          ) : (
                            discountRate > 0 && (
                              <div className="flex justify-between text-emerald-700 font-bold">
                                <span>خصم ({discountRate}%):</span>
                                <span>- {discountAmount.toLocaleString()} ج.م</span>
                              </div>
                            )
                          )}
                          {(docType === 'commercial_invoice' ||
                            docType === 'e_invoice') && (
                            <div className="flex justify-between text-blue-700 font-bold">
                              <span>ضريبة القيمة المضافة (14%):</span>
                              <span>+ {vatAmount.toLocaleString()} ج.م</span>
                            </div>
                          )}
                          <div className="flex justify-between font-black text-sm text-[#16365C] p-2 bg-[#FFF3BF] border border-[#D4A438] rounded-md mt-2">
                            <span>الإجمالي المستحق (TOTAL):</span>
                            <span>
                              {grandTotal.toLocaleString()} ج.م
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 pt-4 border-t-2 border-[#16365C] text-center text-xs">
                        <div>
                          <span className="font-bold text-slate-500 block">
                            إعداد ومراجعة الحسابات
                          </span>
                          <span className="font-black text-slate-900 block mt-2">
                            أ/ عبد المجيد الرخاوي
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-500 block">
                            اعتماد الإدارة المركزية والتشغيل
                          </span>
                          <span className="font-black text-[#16365C] block mt-2">
                            م/ مصطفى شعبان عبد العليم
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Page Footer */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                  <span>
                    BASIT | باسط — الشركة الوطنية اللوجستية | {docNumber}
                  </span>
                  <span>
                    صفحة {pageIndex + 1} من {itemPages.length}
                  </span>
                </div>
              </div>
              </ResponsiveA4SheetScaler>
            );
          })}
        </div>
      </div>

      <GeminiAssistantModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        lang={isRtl ? 'ar' : 'en'}
        contextLabel={`doc_builder_${docType}`}
        onExecuteAction={applyGeminiActionToBuilder}
      />
    </div>
  );
};
