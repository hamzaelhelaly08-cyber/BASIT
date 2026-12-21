import React, { useState } from 'react';
import { 
  AccountRegistrationRequest, 
  RoleProfile 
} from '../types/dashboard';
import { 
  X, 
  UserPlus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  KeyRound, 
  ShieldCheck, 
  AlertCircle,
  Copy,
  Send
} from 'lucide-react';

interface RegistrationRequestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: AccountRegistrationRequest[];
  currentRole: RoleProfile;
  isRtl: boolean;
  onApproveRequest: (requestId: string, tempPassword: string) => void;
  onRejectRequest: (requestId: string, reason: string) => void;
  onRequestMoreInfo: (requestId: string, note: string) => void;
}

export const RegistrationRequestsModal: React.FC<RegistrationRequestsModalProps> = ({
  isOpen,
  onClose,
  requests,
  currentRole,
  isRtl,
  onApproveRequest,
  onRejectRequest,
  onRequestMoreInfo
}) => {
  const [selectedRequest, setSelectedRequest] = useState<AccountRegistrationRequest | null>(requests[0] || null);
  const [generatedTempPassword, setGeneratedTempPassword] = useState<string>('National@2026');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [isRejecting, setIsRejecting] = useState<boolean>(false);
  const [isRequestingInfo, setIsRequestingInfo] = useState<boolean>(false);
  const [infoNote, setInfoNote] = useState<string>('');
  const [copiedPass, setCopiedPass] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(generatedTempPassword);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  const pendingCount = requests.filter(r => r.status === 'بانتظار المراجعة').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-md overflow-hidden animate-in fade-in duration-200">
      <div className="w-full max-w-5xl h-dvh sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-3xl bg-white border-0 sm:border sm:border-[#D000A8]/25 shadow-2xl flex flex-col text-[#111111] overflow-hidden">
        
        {/* Header */}
        <div className="px-4 py-3 sm:p-6 bg-[#FFFFFF] border-b border-[#D000A8]/20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="basit-icon-frame-3d w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#68005F] shrink-0">
              <UserPlus className="w-6 h-6 text-[#68005F]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase font-extrabold px-2.5 py-0.5 rounded bg-white text-[#68005F] border border-[#D000A8]/25">
                  لوحة مراجعة الحسابات الجديدة
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  {pendingCount} بانتظار المراجعة
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[#68005F] mt-0.5">
                طلبات تسجيل الحسابات التعاقدية للشركات والمصانع
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#4A4A4A] hover:text-[#68005F] hover:bg-white border border-transparent hover:border-[#D000A8]/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden min-h-[460px]">
          
          {/* Requests List (4 cols) */}
          <div className="md:col-span-4 bg-[#FFFFFF] border-b md:border-b-0 md:border-l border-[#D000A8]/15 p-4 overflow-y-auto space-y-2">
            <h3 className="text-xs font-bold text-[#68005F] mb-2">قائمة الطلبات الواردة</h3>
            {requests.map((req) => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <div
                  key={req.id}
                  onClick={() => { setSelectedRequest(req); setIsRejecting(false); setIsRequestingInfo(false); }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#68005F] shadow-md shadow-[#68005F]/10 ring-1 ring-[#D000A8]/25'
                      : 'bg-white hover:border-[#D000A8]/40 border-[#D000A8]/15'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-[#4A4A4A]">{req.id}</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      req.status === 'بانتظار المراجعة' 
                        ? 'bg-amber-50 text-amber-800 border border-amber-200' 
                        : req.status === 'تمت الموافقة والتفعيل'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[#68005F] mt-1.5 truncate">{req.companyName}</h4>
                  <p className="text-[11px] text-[#111111] truncate">{req.fullName} · {req.jobTitle}</p>
                  <div className="mt-2 pt-2 border-t border-[#D000A8]/10 flex items-center justify-between text-[10px] text-[#4A4A4A]">
                    <span>{req.city}</span>
                    <span>{req.createdAt}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Details & Actions (8 cols) */}
          <div className="md:col-span-8 p-6 overflow-y-auto space-y-5 bg-white">
            {selectedRequest ? (
              <div className="space-y-5">
                
                {/* Applicant Summary */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#FFFFFF] p-4 rounded-2xl border border-[#D000A8]/20">
                  <div>
                    <h3 className="text-base font-black text-[#68005F]">{selectedRequest.companyName}</h3>
                    <p className="text-xs text-[#9B0087] font-bold mt-0.5">{selectedRequest.industryType}</p>
                    <p className="text-xs text-[#111111] mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#68005F]" />
                      <span>{selectedRequest.companyAddress} — {selectedRequest.city}</span>
                    </p>
                  </div>

                  <span className={`text-xs px-3 py-1 rounded-xl font-bold border ${
                    selectedRequest.status === 'بانتظار المراجعة'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : selectedRequest.status === 'تمت الموافقة والتفعيل'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}>
                    {selectedRequest.status}
                  </span>
                </div>

                {/* Contact Person Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#FFFFFF] p-3.5 rounded-xl border border-[#D000A8]/15 space-y-1">
                    <span className="text-[#4A4A4A] font-semibold block">المفوض ومقدم الطلب</span>
                    <span className="font-bold text-[#68005F] text-sm">{selectedRequest.fullName}</span>
                    <span className="text-[#111111] block">{selectedRequest.jobTitle}</span>
                  </div>

                  <div className="bg-[#FFFFFF] p-3.5 rounded-xl border border-[#D000A8]/15 space-y-1">
                    <span className="text-[#4A4A4A] font-semibold block">بيانات الاتصال المؤسسي</span>
                    <div className="flex items-center gap-1.5 text-[#111111] font-medium">
                      <Phone className="w-3.5 h-3.5 text-[#68005F]" />
                      <span>{selectedRequest.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#111111] font-mono text-[11px]">
                      <Mail className="w-3.5 h-3.5 text-[#68005F]" />
                      <span>{selectedRequest.workEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Purpose of Account */}
                <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#D000A8]/15 space-y-1 text-xs">
                  <span className="text-[#68005F] font-bold block">الغرض من طلب الحساب والاحتياجات التوريدية</span>
                  <p className="text-[#111111] leading-relaxed font-medium">
                    {selectedRequest.requestReason}
                  </p>
                  {selectedRequest.attachedDocName && (
                    <div className="pt-2 mt-2 border-t border-[#D000A8]/15 flex items-center gap-2 text-[#68005F] font-semibold">
                      <FileText className="w-4 h-4" />
                      <span>مستند مرفق: {selectedRequest.attachedDocName}</span>
                    </div>
                  )}
                </div>

                {/* Status-specific actions */}
                {selectedRequest.status === 'بانتظار المراجعة' ? (
                  <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D000A8]/25 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-2">
                      <h4 className="text-xs font-black text-[#68005F] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#68005F]" />
                        <span>قرار المسؤول الأعلى (م/ مصطفى شعبان)</span>
                      </h4>
                      <span className="text-[10px] text-[#4A4A4A]">إجراء مشفر ومسجل بالـ Audit Log</span>
                    </div>

                    {!isRejecting && !isRequestingInfo && (
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded-xl border border-[#D000A8]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <span className="text-[11px] text-[#4A4A4A] block font-semibold">كلمة المرور المؤقتة التي ستصدر للعميل:</span>
                            <span className="font-mono font-bold text-[#68005F] text-sm">{generatedTempPassword}</span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyPassword}
                            className="px-2.5 py-1 rounded bg-[#FFFFFF] hover:bg-white border border-[#D000A8]/20 text-[#68005F] text-xs font-bold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedPass ? 'تم النسخ!' : 'نسخ'}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                          <button
                            onClick={() => onApproveRequest(selectedRequest.id, generatedTempPassword)}
                            className="py-2.5 px-4 rounded-xl basit-glass-btn-primary text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4 text-white" />
                            <span>قبول وتفعيل الحساب</span>
                          </button>

                          <button
                            onClick={() => setIsRequestingInfo(true)}
                            className="py-2.5 px-4 rounded-xl bg-white hover:bg-[#FAF9FB] text-[#68005F] border border-[#D000A8]/30 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <AlertCircle className="w-4 h-4 text-[#68005F]" />
                            <span>طلب استكمال بيانات</span>
                          </button>

                          <button
                            onClick={() => setIsRejecting(true)}
                            className="py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span>رفض الطلب</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Reject reason input */}
                    {isRejecting && (
                      <div className="space-y-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                        <label className="block text-xs font-bold text-red-800">سبب رفض طلب التسجيل:</label>
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="مثال: بيانات المنشأة غير مطابقة للسجل أو السعة غير متوفرة..."
                          className="w-full bg-white border border-red-200 rounded-lg p-2 text-xs text-[#111111]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setIsRejecting(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#D000A8]/20 text-[#111111] text-xs cursor-pointer"
                          >
                            إلغاء
                          </button>
                          <button
                            onClick={() => {
                              onRejectRequest(selectedRequest.id, rejectReason || 'غير مطابق للاشتراطات');
                              setIsRejecting(false);
                            }}
                            className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer"
                          >
                            تأكيد الرفض
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Request info input */}
                    {isRequestingInfo && (
                      <div className="space-y-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                        <label className="block text-xs font-bold text-amber-900">البيانات المطلوب استكمالها من العميل:</label>
                        <input
                          type="text"
                          value={infoNote}
                          onChange={(e) => setInfoNote(e.target.value)}
                          placeholder="مثال: يرجى إرفاق صورة السجل التجاري وصورة تفويض الشركة..."
                          className="w-full bg-white border border-amber-200 rounded-lg p-2 text-xs text-[#111111]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setIsRequestingInfo(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#D000A8]/20 text-[#111111] text-xs cursor-pointer"
                          >
                            إلغاء
                          </button>
                          <button
                            onClick={() => {
                              onRequestMoreInfo(selectedRequest.id, infoNote || 'مطلوب إرفاق السجل');
                              setIsRequestingInfo(false);
                            }}
                            className="px-4 py-1.5 rounded-lg basit-glass-btn-primary text-white font-bold text-xs cursor-pointer"
                          >
                            إرسال الطلب
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="p-4 bg-[#FFFFFF] rounded-2xl border border-[#D000A8]/20 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تم اتخاذ القرار في هذا الطلب بواسطة: {selectedRequest.reviewedBy || 'م/ مصطفى شعبان'}</span>
                    </div>
                    {selectedRequest.tempPasswordIssued && (
                      <p className="text-[#111111]">
                        كلمة المرور المؤقتة الصادرة: <span className="font-mono text-[#68005F] font-bold">{selectedRequest.tempPasswordIssued}</span>
                      </p>
                    )}
                  </div>
                )}

              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-[#4A4A4A] text-xs">
                حدد طلباً من القائمة الجانبية لعرض التفاصيل
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
