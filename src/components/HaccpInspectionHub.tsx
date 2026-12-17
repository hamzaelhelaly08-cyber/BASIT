import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Printer,
  Plus,
  Camera,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';

interface HaccpInspectionHubProps {
  isRtl: boolean;
  onOpenPrintReport: () => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
}

export const HaccpInspectionHub: React.FC<HaccpInspectionHubProps> = ({
  isRtl,
  onOpenPrintReport,
  onAddAuditLog
}) => {
  const [checklist, setChecklist] = useState([
    { id: 1, title: 'معايرة ثلاجات حفظ اللحوم والدواجن (+1° إلى +4° م)', status: 'passed', note: 'القراءة الحالية: +2.8° م — مطابقة' },
    { id: 2, title: 'فحص مسبار الطهي المركزي Core Probe (> +75° م)', status: 'passed', note: 'الدجاج المشوي وصل +82° م — آمن وصحي' },
    { id: 3, title: 'مسحات أسطح التقطيع الستانلس ستيل وخطوط التجهيز', status: 'passed', note: 'مسحات بيولوجية سلبية تماماً' },
    { id: 4, title: 'تعقيم عبوات وحافظات الطعام الحرارية للنقل', status: 'passed', note: 'تم الغسيل بدرجة +85° م والتجفيف الهوائي' },
    { id: 5, title: 'فحص تواريخ الإنتاج والصلاحية لزيوت القلي وخامات البقول', status: 'passed', note: 'سارية ومطابقة لاشتراطات التخزين' },
    { id: 6, title: 'النظافة الشخصية وارتداء القفازات وأغطية الرأس للعمال', status: 'passed', note: 'التزام كامل لـ 52 طاهٍ وعامل بوردية الصباح' },
  ]);

  const [newLogSuccess, setNewLogSuccess] = useState(false);

  const handleToggleCheck = (id: number) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'passed' ? 'warning' : 'passed' }
          : item
      )
    );
    onAddAuditLog(
      'تحديث بند تفتيش في سجل الهايجين HACCP',
      'Updated HACCP audit checklist item',
      `تم تحديث حالة البند رقم #${id} بسجل التفتيش الدوري.`
    );
  };

  const handleAddNewAuditRecord = () => {
    setNewLogSuccess(true);
    setTimeout(() => setNewLogSuccess(false), 3000);
    onAddAuditLog(
      'تسجيل فحص درجات حرارة جديد بسجل HACCP',
      'Logged new HACCP temperature calibration',
      'تم تسجيل قراءة مسابر الطهي للدفعة المسائية (+78.5° م) بنجاح.'
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Prominent Large HACCP Banner - Section 13 */}
      <div className="relative overflow-hidden rounded-3xl bg-white p-6 sm:p-8 border border-[#D000A8]/22 shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            
            <img
              src={REAL_ICON_IMAGES.haccp}
              alt="HACCP Safety Certified"
              className="w-20 h-20 object-contain shrink-0"
            />

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-[#FAF9FB] text-[#68005F] border border-[#D000A8]/25">
                  منظومة سلامة الغذاء ومراقبة الجودة
                </span>
                <span className="text-xs bg-white text-[#111111] border border-[#D000A8]/20 px-2 py-0.5 rounded font-mono">
                  ISO 22000 SYSTEM ALIGNED
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#68005F] mt-1">
                الجودة والهايجين — QUALITY &amp; HYGIENE
              </h2>
              <p className="text-xs text-[#111111] max-w-xl font-medium mt-0.5">
                مراقبة نقاط التحكم الحرجة (CCPs) لسلسلة التبريد، درجات الطهي، والمسحات البكتيرية على مدار الـ 24 ساعة بمطابخنا المركزية الثلاثة.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleAddNewAuditRecord}
              className="px-4 py-2.5 rounded-xl basit-glass-btn-primary text-white font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>+ تسجيل فحص حراري</span>
            </button>
            <button
              onClick={onOpenPrintReport}
              className="px-4 py-2.5 rounded-xl bg-white hover:border-[#68005F] text-[#68005F] border border-[#D000A8]/25 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#68005F]" />
              <span>طباعة تقرير HACCP</span>
            </button>
          </div>
        </div>
      </div>

      {newLogSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>تم تسجيل وتوثيق الفحص الصحي بسجل التدقيق الإلكتروني بنجاح.</span>
        </div>
      )}

      {/* 3 Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-[#111111] font-bold">سلسلة التبريد المركزية والسيارات</span>
            <div className="text-2xl font-black text-[#68005F] tabular-nums mt-0.5">+2.8° م</div>
            <span className="text-[11px] text-emerald-800 font-semibold">مطابق للحد الآمن (+1° : +4° م)</span>
          </div>
          <img
            src={REAL_ICON_IMAGES.deliveryVan}
            alt="Refrigerated Cold Chain"
            className="w-12 h-12 object-contain shrink-0"
          />
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-[#111111] font-bold">حرارة الطهي الداخلي (Core Probe)</span>
            <div className="text-2xl font-black text-[#68005F] tabular-nums mt-0.5">+78.5° م</div>
            <span className="text-[11px] text-emerald-800 font-semibold">أعلى من الحد الأدنى (+74° م)</span>
          </div>
          <img
            src={REAL_ICON_IMAGES.freshSeal}
            alt="Core Probe Safety"
            className="w-12 h-12 object-contain shrink-0"
          />
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-[#111111] font-bold">المسحات البيولوجية للأسطح</span>
            <div className="text-2xl font-black text-[#68005F] tabular-nums mt-0.5">0 بكتيريا</div>
            <span className="text-[11px] text-emerald-800 font-semibold">مسحات سلبية نظيفة 100%</span>
          </div>
          <img
            src={REAL_ICON_IMAGES.haccp}
            alt="Biological Hygiene Swabs"
            className="w-12 h-12 object-contain shrink-0"
          />
        </div>
      </div>

      {/* Interactive HACCP Inspection Checklist */}
      <div className="rounded-2xl bg-white border border-[#D000A8]/20 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#68005F]">
              قائمة التفتيش اليومية الصباحية المعتمدة (HACCP Checklist)
            </h3>
            <p className="text-xs text-[#111111]">
              اضغط على أي بند لتغيير الحالة أو تسجيل إجراء تصحيحي
            </p>
          </div>
          <span className="text-xs font-bold text-[#4A4A4A]">
            مسؤول الفحص: د/ ريهام السعدني · اليوم 08:30 ص
          </span>
        </div>

        <div className="space-y-2">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => handleToggleCheck(item.id)}
              className="p-3 rounded-xl border border-[#D000A8]/18 hover:border-[#68005F] bg-[#FAF9FB] flex items-center justify-between gap-3 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center bg-white border ${
                  item.status === 'passed' ? 'border-emerald-400 text-emerald-700' : 'border-amber-400 text-amber-800'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#111111]">{item.title}</div>
                  <div className="text-[11px] text-[#4A4A4A]">{item.note}</div>
                </div>
              </div>

              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                item.status === 'passed' 
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-800' 
                  : 'bg-amber-50 border border-amber-300 text-amber-900'
              }`}>
                {item.status === 'passed' ? 'معتمد ومطابق' : 'يحتاج إعادة ضبط'}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
