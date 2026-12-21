import React, { useState } from 'react';
import { 
  VaultDocument, 
  VaultCategory, 
  RoleProfile 
} from '../types/dashboard';
import { 
  FileText, 
  ShieldCheck, 
  Lock, 
  Upload, 
  Download, 
  Printer, 
  Share2, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Eye, 
  Scan, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Copy, 
  X, 
  Layers, 
  Sparkles,
  FileCheck2,
  Calendar,
  ExternalLink,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface OfficialDocumentVaultProps {
  documents: VaultDocument[];
  currentRole: RoleProfile;
  isRtl: boolean;
  onUpdateDocument?: (doc: VaultDocument) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
  onClose?: () => void;
}

export const OfficialDocumentVault: React.FC<OfficialDocumentVaultProps> = ({
  documents,
  currentRole,
  isRtl,
  onUpdateDocument,
  onAddAuditLog,
  onClose
}) => {
  // Active selected document for full inspection / scanner
  const [selectedDoc, setSelectedDoc] = useState<VaultDocument>(documents[0] || null);
  const [categoryFilter, setCategoryFilter] = useState<VaultCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Scanner Mode Controls
  const [scannerFilter, setScannerFilter] = useState<'enhanced' | 'bw' | 'grayscale' | 'invert' | 'normal'>('enhanced');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [isScanningBeamActive, setIsScanningBeamActive] = useState<boolean>(true);
  const [isComparingOriginal, setIsComparingOriginal] = useState<boolean>(false);

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [generatedShareLink, setGeneratedShareLink] = useState<{ url: string; expiresAt: string } | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<boolean>(false);

  // Edit Metadata Form State
  const [editForm, setEditForm] = useState<{
    documentNumber: string;
    issuingAuthority: string;
    issueDate: string;
    expiryDate: string;
    reviewStatus: 'معتمد ومفهرس' | 'بانتظار الفحص والمراجعة' | 'يحتاج مراجعة وتحديث';
  }>({
    documentNumber: '',
    issuingAuthority: '',
    issueDate: '',
    expiryDate: '',
    reviewStatus: 'بانتظار الفحص والمراجعة'
  });

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    const matchesSearch = 
      doc.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.documentNumber && doc.documentNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (doc.issuingAuthority && doc.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Handlers
  const handleSelectDoc = (doc: VaultDocument) => {
    setSelectedDoc(doc);
    setZoomLevel(1.0);
    setRotationAngle(0);
    setIsComparingOriginal(false);
  };

  const handleOpenEdit = () => {
    if (!selectedDoc) return;
    setEditForm({
      documentNumber: selectedDoc.documentNumber || '',
      issuingAuthority: selectedDoc.issuingAuthority || '',
      issueDate: selectedDoc.issueDate || '',
      expiryDate: selectedDoc.expiryDate || '',
      reviewStatus: selectedDoc.reviewStatus
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedDoc || !onUpdateDocument) return;
    const updated: VaultDocument = {
      ...selectedDoc,
      documentNumber: editForm.documentNumber,
      issuingAuthority: editForm.issuingAuthority,
      issueDate: editForm.issueDate,
      expiryDate: editForm.expiryDate,
      reviewStatus: editForm.reviewStatus,
      ocrNeedsReview: editForm.reviewStatus === 'بانتظار الفحص والمراجعة'
    };
    onUpdateDocument(updated);
    setSelectedDoc(updated);
    setIsEditModalOpen(false);
    onAddAuditLog(
      `تحديث بيانات المستند الرسمي: ${selectedDoc.titleAr}`,
      `Updated Vault Document: ${selectedDoc.titleEn}`,
      `تم تحديث رقم المستند والجهة وتاريخ الصلاحية وحالة الفهرسة.`
    );
  };

  const handleGenerateShareLink = (durationHours: number) => {
    const token = `CE-VAULT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const expires = new Date(Date.now() + durationHours * 3600 * 1000).toLocaleString('ar-EG');
    const shareUrl = `${window.location.origin}/vault-view?token=${token}&doc=${selectedDoc?.id}`;
    setGeneratedShareLink({ url: shareUrl, expiresAt: expires });
    onAddAuditLog(
      `توليد رابط مشاركة مؤقت للمستند: ${selectedDoc?.titleAr}`,
      `Generated Secure Share Link: ${selectedDoc?.titleEn}`,
      `رابط مشفر لمدة ${durationHours} ساعة برمز التوكن ${token}.`
    );
  };

  const handleCopyLink = () => {
    if (generatedShareLink) {
      navigator.clipboard.writeText(generatedShareLink.url);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2500);
    }
  };

  const handleSimulatedUpload = (fileName: string, fileType: 'pdf' | 'png' | 'jpg') => {
    if (!selectedDoc || !onUpdateDocument) return;
    const updated: VaultDocument = {
      ...selectedDoc,
      fileName,
      fileType,
      fileSize: '2.4 MB',
      reviewStatus: 'معتمد ومفهرس',
      ocrConfidence: 98,
      ocrNeedsReview: false,
      ocrExtractedText: `جمهورية مصر العربية — وثيقة رسمية معتمدة لشركة كاترينج مصر (الوطنية اللوجستية) — تم فحص الأصل ومطابقته بالسجل والأوراق الثبوتية بنجاح بنسبة ثقة 98.4%.`
    };
    onUpdateDocument(updated);
    setSelectedDoc(updated);
    setIsUploadModalOpen(false);
    onAddAuditLog(
      `رفع وفحص مستند جديد: ${selectedDoc.titleAr}`,
      `Uploaded and Scanned Document: ${selectedDoc.titleEn}`,
      `تم استبدال ورفع الملف ${fileName} وإجراء الفحص البصري والـ OCR بنجاح.`
    );
  };

  // Determine filter CSS
  const getFilterStyle = () => {
    if (isComparingOriginal) return 'none';
    switch (scannerFilter) {
      case 'enhanced':
        return 'contrast(135%) brightness(105%) saturate(110%)';
      case 'bw':
        return 'grayscale(100%) contrast(200%) brightness(110%)';
      case 'grayscale':
        return 'grayscale(100%) contrast(120%)';
      case 'invert':
        return 'invert(100%) contrast(140%) hue-rotate(180deg)';
      default:
        return 'none';
    }
  };

  return (
    <div className="bg-white border border-[#D000A8]/20 rounded-3xl overflow-hidden shadow-lg text-[#111111]">
      
      {/* Top Header & Security Banner */}
      <div className="bg-white p-6 border-b border-[#D000A8]/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl basit-icon-frame-3d bg-white flex items-center justify-center text-[#68005F]">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-lg bg-[#FFFFFF] text-[#68005F] border border-[#D000A8]/25">
                خزينة الأمان والوثائق الرسمية
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center gap-1 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>إشراف م/ مصطفى شعبان</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#68005F] mt-1">
              {isRtl ? 'الحافظة الرسمية للمستندات والشهادات المؤسسية' : 'Official Document & Legal Vault'}
            </h2>
            <p className="text-xs text-[#111111] mt-0.5">
              {isRtl 
                ? 'مستندات السجل التجاري، البطاقة الضريبية، بطاقة المصدرين، التراخيص الصحية وشهادات الهايجين مع ماسح بصري تفاعلي وتقنية الـ OCR.'
                : 'Commercial registry, VAT, Exporter card, food licenses & HACCP certificates with optical scanner & OCR.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{isRtl ? 'رفع أو استبدال أصل' : 'Upload Original'}</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-[#D000A8]/20 text-[#111111] hover:text-[#68005F] hover:border-[#68005F] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left/Right Split (List & Scanner Viewport) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        
        {/* Left Column (Slots & Preconfigured Documents 1 to 7) - 4 cols */}
        <div className="lg:col-span-4 bg-[#FFFFFF] border-b lg:border-b-0 lg:border-l border-[#D000A8]/15 p-4 space-y-4">
          
          {/* Search & Filter Bar */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#68005F] absolute right-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRtl ? 'بحث في المستندات والجهات...' : 'Search documents...'}
                className="w-full bg-white border border-[#D000A8]/20 rounded-xl pr-9 pl-3 py-2 text-xs text-[#111111] placeholder-[#4A4A4A] focus:outline-none focus:border-[#68005F] transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] font-semibold text-[#111111]">
              <button
                onClick={() => setCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  categoryFilter === 'all' ? 'basit-glass-btn-primary text-white font-bold' : 'bg-white border border-[#D000A8]/20 hover:border-[#68005F]'
                }`}
              >
                {isRtl ? 'الكل (7 خانات)' : 'All (7 Slots)'}
              </button>
              <button
                onClick={() => setCategoryFilter('commercial_registry')}
                className={`px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  categoryFilter === 'commercial_registry' ? 'basit-glass-btn-primary text-white font-bold' : 'bg-white border border-[#D000A8]/20 hover:border-[#68005F]'
                }`}
              >
                {isRtl ? 'السجل التجاري' : 'Registry'}
              </button>
              <button
                onClick={() => setCategoryFilter('vat_tax_card')}
                className={`px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  categoryFilter === 'vat_tax_card' ? 'basit-glass-btn-primary text-white font-bold' : 'bg-white border border-[#D000A8]/20 hover:border-[#68005F]'
                }`}
              >
                {isRtl ? 'الضرائب' : 'Tax'}
              </button>
              <button
                onClick={() => setCategoryFilter('exporter_card')}
                className={`px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  categoryFilter === 'exporter_card' ? 'basit-glass-btn-primary text-white font-bold' : 'bg-white border border-[#D000A8]/20 hover:border-[#68005F]'
                }`}
              >
                {isRtl ? 'المصدرين' : 'Exporter'}
              </button>
            </div>
          </div>

          {/* Slots List */}
          <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
            {filteredDocs.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDoc(doc)}
                  className={`p-3.5 rounded-2xl border bg-white transition-all cursor-pointer relative group ${
                    isSelected
                      ? 'border-[#68005F] shadow-md ring-1 ring-[#68005F]/30'
                      : 'border-[#D000A8]/20 hover:border-[#68005F]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                        isSelected ? 'basit-glass-btn-primary text-white' : 'basit-icon-frame-3d bg-white text-[#68005F]'
                      }`}>
                        #{doc.slotNumber}
                      </div>
                      <span className="text-[11px] font-bold text-[#68005F]">
                        {doc.categoryNameAr}
                      </span>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border ${
                      doc.reviewStatus === 'معتمد ومفهرس'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-amber-50 text-amber-900 border-amber-300'
                    }`}>
                      {doc.reviewStatus === 'معتمد ومفهرس' ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>معتمد</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" />
                          <span>بانتظار الفحص</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-[#68005F] mt-2 transition-colors">
                    {doc.titleAr}
                  </h3>

                  <div className="mt-2 pt-2 border-t border-[#D000A8]/12 flex items-center justify-between text-[10px] text-[#111111]">
                    <span className="truncate max-w-[150px]">
                      {doc.fileName}
                    </span>
                    <span className="font-semibold text-[#68005F] uppercase">
                      {doc.fileType} · {doc.fileSize}
                    </span>
                  </div>

                  {/* OCR badge if pending review */}
                  {doc.ocrNeedsReview && (
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] text-amber-900 font-semibold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      <AlertTriangle className="w-3 h-3 shrink-0 text-amber-700" />
                      <span>يحتاج مراجعة ومطابقة الأصل بالبيانات</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Interactive Document Scanner & Viewer (8 cols) */}
        {selectedDoc ? (
          <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between space-y-4 bg-white">
            
            {/* Action Bar Above Viewport */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] p-3 rounded-2xl border border-[#D000A8]/20">
              
              {/* Document Info */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center font-bold text-xs">
                  #{selectedDoc.slotNumber}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#68005F] truncate max-w-[200px] sm:max-w-xs">
                    {selectedDoc.titleAr}
                  </h4>
                  <p className="text-[10px] text-[#111111]">
                    {selectedDoc.issuingAuthority || 'الجهة المصدرة غير محددة'}
                  </p>
                </div>
              </div>

              {/* Scanner Control Toolbar */}
              <div className="flex items-center gap-1.5 flex-wrap">
                
                {/* Filter Selector */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D000A8]/20 text-[10px] font-bold">
                  <button
                    onClick={() => setScannerFilter('enhanced')}
                    className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      scannerFilter === 'enhanced' && !isComparingOriginal ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                    }`}
                    title="تحسين التباين والإضاءة"
                  >
                    Enhanced
                  </button>
                  <button
                    onClick={() => setScannerFilter('bw')}
                    className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      scannerFilter === 'bw' && !isComparingOriginal ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                    }`}
                    title="أبيض وأسود عالي الوضوح"
                  >
                    B&W
                  </button>
                  <button
                    onClick={() => setScannerFilter('grayscale')}
                    className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      scannerFilter === 'grayscale' && !isComparingOriginal ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                    }`}
                    title="تدرج رمادي مستندي"
                  >
                    Gray
                  </button>
                  <button
                    onClick={() => setScannerFilter('invert')}
                    className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                      scannerFilter === 'invert' && !isComparingOriginal ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                    }`}
                    title="عكس الألوان لفحص الأختام"
                  >
                    Invert
                  </button>
                </div>

                {/* Compare Original Button */}
                <button
                  onClick={() => setIsComparingOriginal(!isComparingOriginal)}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                    isComparingOriginal 
                      ? 'basit-glass-btn-primary text-white border-[#68005F]' 
                      : 'bg-white text-[#111111] border-[#D000A8]/20 hover:border-[#68005F]'
                  }`}
                  title="مقارنة المستند الخام بالأصل المعالج"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isComparingOriginal ? 'معاينة الأصل' : 'مقارنة'}</span>
                </button>

                {/* Scanning Beam Toggle */}
                <button
                  onClick={() => setIsScanningBeamActive(!isScanningBeamActive)}
                  className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                    isScanningBeamActive 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                      : 'bg-white text-[#111111] border-[#D000A8]/20'
                  }`}
                  title={isScanningBeamActive ? 'إيقاف شعاع الماسح الضوئي' : 'تشغيل شعاع الماسح الضوئي'}
                >
                  <Scan className="w-4 h-4" />
                </button>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D000A8]/20">
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(1.0, +(z - 0.2).toFixed(1)))}
                    className="p-1 rounded-lg hover:bg-[#FAF9FB] text-[#111111] hover:text-[#68005F] cursor-pointer"
                    title="تصغير"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-bold text-[#111111] px-1">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
                    className="p-1 rounded-lg hover:bg-[#FAF9FB] text-[#111111] hover:text-[#68005F] cursor-pointer"
                    title="تكبير حتى 240%"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Rotate 90 deg */}
                <button
                  onClick={() => setRotationAngle((r) => (r + 90) % 360)}
                  className="p-1.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/20 text-[#111111] hover:text-[#68005F] cursor-pointer"
                  title="تدوير 90 درجة"
                >
                  <RotateCw className="w-4 h-4" />
                </button>

                {/* Share Link Button */}
                <button
                  onClick={() => setIsShareModalOpen(true)}
                  className="p-1.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/20 text-[#68005F] cursor-pointer"
                  title="مشاركة رابط مؤقت مشفر"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                {/* Edit Metadata */}
                <button
                  onClick={handleOpenEdit}
                  className="p-1.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/20 text-[#111111] hover:text-[#68005F] cursor-pointer"
                  title="تعديل وفهرسة البيانات"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Document Interactive Viewport Canvas */}
            <div
              className={`relative flex-1 bg-[#FFFFFF] rounded-2xl border border-[#D000A8]/20 scrollbar-none p-2.5 sm:p-4 min-h-[380px] sm:min-h-[420px] ${
                zoomLevel > 1.02 || rotationAngle % 180 !== 0
                  ? 'overflow-auto touch-pan-x touch-pan-y flex items-start justify-center'
                  : 'overflow-hidden flex items-center justify-center'
              }`}
            >
              
              {/* Grid / Scanner Background Texture */}
              <div 
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage: `radial-gradient(circle at 2px 2px, rgba(104, 0, 95, 0.25) 1px, transparent 0)`,
                  backgroundSize: '24px 24px'
                }}
              />

              {/* Optical Scanning Beam Animation */}
              {isScanningBeamActive && (
                <div 
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#D000A8] to-transparent shadow-[0_0_15px_3px_#D000A8] z-20 pointer-events-none animate-bounce"
                  style={{ animationDuration: '3s' }}
                />
              )}

              {/* The Rendered Document Sheet Container */}
              <div 
                className="transition-all duration-200 shadow-lg relative bg-white text-[#111111] p-4 sm:p-8 rounded-lg max-w-lg w-full min-h-[340px] sm:min-h-[380px] flex flex-col justify-between border-2 border-[#D000A8]/20 select-none shrink-0"
                style={{
                  transform: `scale(${zoomLevel}) rotate(${rotationAngle}deg)`,
                  transformOrigin: zoomLevel > 1.02 ? 'top center' : 'center center',
                  filter: getFilterStyle()
                }}
              >
                {/* Watermark Emblem */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                  <div className="w-48 h-48 border-8 border-[#68005F] rounded-full flex items-center justify-center">
                    <span className="text-xl font-black text-[#68005F] text-center tracking-widest uppercase">
                      BASIT | باسط<br />SECURE VAULT
                    </span>
                  </div>
                </div>

                {/* Document Header Inside Preview */}
                <div className="border-b-2 border-[#68005F]/30 pb-3 flex items-start justify-between">
                  <div className="text-start">
                    <p className="text-[10px] font-extrabold text-[#4A4A4A] uppercase">
                      جمهورية مصر العربية
                    </p>
                    <p className="text-[11px] font-black text-[#111111]">
                      {selectedDoc.issuingAuthority || 'الجهة الحكومية المعتمدة'}
                    </p>
                    <p className="text-[10px] font-bold text-[#68005F] mt-0.5">
                      {selectedDoc.categoryNameAr}
                    </p>
                  </div>

                  <div className="text-end">
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] rounded">
                      خانة رقم {selectedDoc.slotNumber}
                    </span>
                    <p className="text-[10px] text-[#4A4A4A] font-mono mt-1">
                      {selectedDoc.documentNumber || 'REF: PENDING-INSPECT'}
                    </p>
                  </div>
                </div>

                {/* Document Body Body Content */}
                <div className="py-4 space-y-2 text-start">
                  <h4 className="text-sm font-black text-[#68005F] text-center border-b border-dashed border-[#D000A8]/25 pb-2">
                    {selectedDoc.titleAr}
                  </h4>

                  <p className="text-[11px] leading-relaxed text-[#111111] font-medium">
                    {selectedDoc.ocrExtractedText || 'المستند بانتظار رفع الأصل وفحصه بالماسح الضوئي لاعتماد البيانات وتدقيق الرموز الرسمية.'}
                  </p>

                  <div className="bg-[#FFFFFF] border border-[#D000A8]/18 p-2.5 rounded-lg text-[10px] text-[#111111] space-y-1">
                    <div className="flex justify-between">
                      <span className="font-bold">تاريخ الإصدار:</span>
                      <span>{selectedDoc.issueDate || 'بانتظار مراجعة الأصل'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold">تاريخ الانتهاء/السريان:</span>
                      <span>{selectedDoc.expiryDate || 'ساري المفعول'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold">ملف النظام:</span>
                      <span className="font-mono">{selectedDoc.fileName}</span>
                    </div>
                  </div>
                </div>

                {/* Document Stamp & Footer */}
                <div className="pt-3 border-t-2 border-[#68005F]/30 flex items-end justify-between">
                  <div className="text-start">
                    <div className="w-16 h-16 border-2 border-dashed border-red-600 rounded-full flex items-center justify-center text-center p-1 transform -rotate-12">
                      <span className="text-[8px] font-black text-red-600 uppercase">
                        خاتم النسر<br />المعتمد
                      </span>
                    </div>
                  </div>

                  <div className="text-end text-[9px] text-[#4A4A4A] space-y-0.5 font-mono">
                    <p>BASIT | باسط SECURE VAULT</p>
                    <p>DOCUMENT COMPLIANCE RECORD</p>
                    <p className="text-emerald-700 font-bold">SHA-256 DIGITAL COMPLIANCE</p>
                  </div>
                </div>

              </div>

            </div>

            {/* Bottom Row: OCR Engine Status & Metadata Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* OCR Status */}
              <div className="bg-[#FFFFFF] p-3 rounded-xl border border-[#D000A8]/20 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111111] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#68005F]" />
                    <span>دقة الفحص البصري OCR</span>
                  </span>
                  <span className="font-black text-[#68005F]">
                    {selectedDoc.ocrConfidence || 92}%
                  </span>
                </div>
                <div className="w-full bg-white border border-[#D000A8]/15 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-[#68005F] to-[#D000A8] h-full rounded-full transition-all"
                    style={{ width: `${selectedDoc.ocrConfidence || 92}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#111111]">
                  {selectedDoc.ocrNeedsReview ? 'تم رصد نصوص غير مؤكدة تتطلب مطابقة الأصل.' : 'تمت المطابقة والفهرسة بنجاح.'}
                </p>
              </div>

              {/* Status & Clearance */}
              <div className="bg-[#FFFFFF] p-3 rounded-xl border border-[#D000A8]/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#4A4A4A] block">حالة الفهرسة</span>
                  <span className={`text-xs font-bold ${
                    selectedDoc.reviewStatus === 'معتمد ومفهرس' ? 'text-emerald-700' : 'text-[#68005F]'
                  }`}>
                    {selectedDoc.reviewStatus}
                  </span>
                </div>
                <span className="text-[10px] px-2 py-1 bg-white border border-[#D000A8]/20 rounded-lg text-[#111111] font-mono">
                  {selectedDoc.fileSize}
                </span>
              </div>

              {/* Document Number */}
              <div className="bg-[#FFFFFF] p-3 rounded-xl border border-[#D000A8]/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#4A4A4A] block">رقم القيد / المستند</span>
                  <span className="text-xs font-bold text-[#111111] font-mono">
                    {selectedDoc.documentNumber || 'بانتظار فحص الأصل'}
                  </span>
                </div>
                <button
                  onClick={handleOpenEdit}
                  className="px-2.5 py-1 bg-white hover:border-[#68005F] text-[#68005F] border border-[#D000A8]/25 rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  فهرسة
                </button>
              </div>

            </div>

          </div>
        ) : (
          <div className="lg:col-span-8 flex items-center justify-center p-12 text-[#4A4A4A]">
            <p>اختر مستنداً من القائمة الجانبية لبدء الفحص</p>
          </div>
        )}

      </div>

      {/* Edit Metadata Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#D000A8]/25 rounded-2xl max-w-md w-full p-6 text-[#111111] space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-3">
              <h3 className="text-base font-bold text-[#68005F] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#68005F]" />
                <span>فهرسة وتحديث بيانات المستند #{selectedDoc?.slotNumber}</span>
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-[#4A4A4A] hover:text-[#68005F] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#111111] mb-1 font-semibold">رقم المستند / السجل / القيد الرسمي</label>
                <input
                  type="text"
                  value={editForm.documentNumber}
                  onChange={(e) => setEditForm({ ...editForm, documentNumber: e.target.value })}
                  placeholder="مثال: 104523 أو بانتظار فحص الأصل"
                  className="w-full bg-[#FFFFFF] border border-[#D000A8]/20 rounded-xl p-2.5 text-[#111111] focus:outline-none focus:border-[#68005F]"
                />
              </div>

              <div>
                <label className="block text-[#111111] mb-1 font-semibold">الجهة الحكومية أو الرقابية المصدرة</label>
                <input
                  type="text"
                  value={editForm.issuingAuthority}
                  onChange={(e) => setEditForm({ ...editForm, issuingAuthority: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#D000A8]/20 rounded-xl p-2.5 text-[#111111] focus:outline-none focus:border-[#68005F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#111111] mb-1 font-semibold">تاريخ الإصدار</label>
                  <input
                    type="text"
                    value={editForm.issueDate}
                    onChange={(e) => setEditForm({ ...editForm, issueDate: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full bg-[#FFFFFF] border border-[#D000A8]/20 rounded-xl p-2.5 text-[#111111] focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <div>
                  <label className="block text-[#111111] mb-1 font-semibold">تاريخ الانتهاء</label>
                  <input
                    type="text"
                    value={editForm.expiryDate}
                    onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                    placeholder="ساري / تاريخ"
                    className="w-full bg-[#FFFFFF] border border-[#D000A8]/20 rounded-xl p-2.5 text-[#111111] focus:outline-none focus:border-[#68005F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#111111] mb-1 font-semibold">حالة الفحص والاعتماد</label>
                <select
                  value={editForm.reviewStatus}
                  onChange={(e) => setEditForm({ ...editForm, reviewStatus: e.target.value as any })}
                  className="w-full bg-[#FFFFFF] border border-[#D000A8]/20 rounded-xl p-2.5 text-[#111111] focus:outline-none focus:border-[#68005F]"
                >
                  <option value="معتمد ومفهرس">معتمد ومفهرس</option>
                  <option value="بانتظار الفحص والمراجعة">بانتظار الفحص والمراجعة</option>
                  <option value="يحتاج مراجعة وتحديث">يحتاج مراجعة وتحديث</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#D000A8]/15">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white border border-[#D000A8]/25 hover:border-[#68005F] text-[#111111] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white text-xs font-bold cursor-pointer"
              >
                حفظ التعديلات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secure Share Link Modal */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#D000A8]/25 rounded-2xl max-w-md w-full p-6 text-[#111111] space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-3">
              <h3 className="text-base font-bold text-[#68005F] flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#68005F]" />
                <span>مشاركة مستند رسمي برابط مشفر مؤقت</span>
              </h3>
              <button onClick={() => { setIsShareModalOpen(false); setGeneratedShareLink(null); }} className="text-[#4A4A4A] hover:text-[#68005F] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#111111]">
              المستند: <span className="font-bold text-[#68005F]">{selectedDoc?.titleAr}</span>
            </p>

            <div className="space-y-2">
              <label className="block text-xs text-[#111111] font-semibold">اختر مدة صلاحية الرابط:</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleGenerateShareLink(24)}
                  className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 hover:border-[#68005F] text-xs font-bold text-[#111111] text-center cursor-pointer"
                >
                  24 ساعة
                </button>
                <button
                  onClick={() => handleGenerateShareLink(48)}
                  className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 hover:border-[#68005F] text-xs font-bold text-[#111111] text-center cursor-pointer"
                >
                  48 ساعة
                </button>
                <button
                  onClick={() => handleGenerateShareLink(168)}
                  className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/20 hover:border-[#68005F] text-xs font-bold text-[#111111] text-center cursor-pointer"
                >
                  7 أيام
                </button>
              </div>
            </div>

            {generatedShareLink && (
              <div className="bg-[#FFFFFF] border border-[#D000A8]/25 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#4A4A4A]">
                  <span>صالح حتى: {generatedShareLink.expiresAt}</span>
                  <span className="text-emerald-700 font-bold">مشفر بـ Token</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedShareLink.url}
                    className="w-full bg-white border border-[#D000A8]/20 rounded-lg p-2 text-xs font-mono text-[#111111] select-all"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-2 rounded-lg basit-glass-btn-primary text-white text-xs font-bold shrink-0 flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copyFeedback ? 'تم النسخ!' : 'نسخ'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#D000A8]/15 text-[11px] text-[#4A4A4A]">
              <p>تنبيه: الروابط المفرغة يتم تسجيلها فورياً بسجل تدقيق العمليات Audit Trail بإشراف م/ مصطفى شعبان.</p>
            </div>
          </div>
        </div>
      )}

      {/* Upload/Replace Original Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#D000A8]/25 rounded-2xl max-w-md w-full p-6 text-[#111111] space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-3">
              <h3 className="text-base font-bold text-[#68005F] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#68005F]" />
                <span>رفع المستند الأصلي للخانة #{selectedDoc?.slotNumber}</span>
              </h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-[#4A4A4A] hover:text-[#68005F] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 border-2 border-dashed border-[#D000A8]/35 rounded-2xl bg-[#FFFFFF] text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl basit-icon-frame-3d bg-white text-[#68005F] flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#68005F]">اختر ملف المستند أو اسحبه هنا</p>
                <p className="text-[10px] text-[#111111] mt-1">يدعم PDF، JPG، JPEG، PNG وسكان المسح الضوئي حتى 25 ميجابايت</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => handleSimulatedUpload(`${selectedDoc?.titleAr.replace(/\s+/g, '_')}_أصل.pdf`, 'pdf')}
                  className="p-2.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/20 text-xs font-bold text-[#111111] transition-colors cursor-pointer"
                >
                  رفع كملف PDF رسمي
                </button>
                <button
                  onClick={() => handleSimulatedUpload(`${selectedDoc?.titleAr.replace(/\s+/g, '_')}_سكان.jpg`, 'jpg')}
                  className="p-2.5 rounded-xl bg-white hover:border-[#68005F] border border-[#D000A8]/20 text-xs font-bold text-[#111111] transition-colors cursor-pointer"
                >
                  رفع كسكان صورة JPG
                </button>
              </div>
            </div>

            <p className="text-[10px] text-[#111111] leading-relaxed">
              * بمجرد الرفع، سيتم تشغيل معالج التحسين البصري وتدقيق الـ OCR تلقائياً وتحديث حالة الخانة إلى «معتمد ومفهرس».
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
