import React, { useState } from 'react';
import { 
  Building2, 
  Store, 
  UtensilsCrossed, 
  ShoppingBag, 
  Users, 
  FileText, 
  MessageSquareWarning, 
  Percent, 
  CheckCircle2, 
  Clock, 
  Send, 
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Tag,
  X
} from 'lucide-react';
import { ClientTenant } from '../types/dashboard';
import { UserAccount } from '../lib/auth';
import { BrandLogo } from './BrandLogo';
import { Lock } from 'lucide-react';

interface CustomerPortalViewProps {
  tenants: ClientTenant[];
  currentTenantId?: string;
  isLockedToTenant?: boolean;
  currentUserRole?: string;
  activeAccount?: UserAccount | null;
  isRtl: boolean;
  onOpenSupport: () => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
}

export const CustomerPortalView: React.FC<CustomerPortalViewProps> = ({
  tenants,
  currentTenantId,
  isLockedToTenant = false,
  currentUserRole,
  activeAccount,
  isRtl,
  onOpenSupport,
  onAddAuditLog
}) => {
  const [activeTenantId, setActiveTenantId] = useState<string>(() => {
    if (currentTenantId && tenants.some(t => t.id === currentTenantId)) {
      return currentTenantId;
    }
    return tenants.length > 0 ? tenants[0].id : 'site_royal';
  });
  const [activeTab, setActiveTab] = useState<'services' | 'orders' | 'staff' | 'complaints'>('services');

  // Interactive complaint form inside customer portal
  const [complaintText, setComplaintText] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('حرارة الوجبة والتسليم');
  const [complaintSuccess, setComplaintSuccess] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);

  // Quick order simulation state
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  const selectedTenant = tenants.find((t) => t.id === activeTenantId) || tenants[0];

  const handlePlaceOrder = (itemTitle: string) => {
    setOrderSuccess(itemTitle);
    setTimeout(() => setOrderSuccess(null), 3000);
    onAddAuditLog(
      `طلب وجبات عبر بوابة العميل (${selectedTenant.nameAr})`,
      `Customer order placed (${selectedTenant.nameEn})`,
      `تم تسجيل طلب "${itemTitle}" لحساب ${selectedTenant.nameAr} بنجاح.`
    );
  };

  const handleSendComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) return;

    const newTicketId = `TKT-${Date.now().toString().slice(-4)}`;
    setSubmittedTicketId(newTicketId);
    setComplaintSuccess(true);
    setTimeout(() => {
      setComplaintSuccess(false);
      setComplaintText('');
    }, 3500);

    onAddAuditLog(
      `تسجيل شكوى / اقتراح من عميل: ${selectedTenant.nameAr}`,
      `Client ticket submitted: ${selectedTenant.nameEn}`,
      `قسم: ${complaintCategory} — ${complaintText}`
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Multi-Tenant Switcher Ribbon */}
      <div className="bg-white rounded-2xl p-4 border border-[#D000A8]/20 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="basit-icon-frame-3d w-10 h-10 rounded-xl bg-white text-[#68005F] flex items-center justify-center font-black text-sm">
            APP
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#68005F]">
              {isRtl ? 'بوابات العملاء المستقلة (Application Inside Application)' : 'Multi-Tenant Client Portals'}
            </h2>
            <p className="text-xs text-[#111111]">
              {isRtl ? 'مساحة تشغيل مستقلة لكل مؤسسة مع عزل كامل للبيانات والمخزون' : 'Isolated organizational spaces with zero data crossover'}
            </p>
          </div>
        </div>

        {/* Client Selector Pills or Locked Tenant Badge */}
        {isLockedToTenant ? (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF9FB] border border-[#D000A8]/25 text-[#68005F] text-xs font-bold">
            <Lock className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
            <span>{isRtl ? `بوابة مستقلة مشفرة: ${selectedTenant.nameAr}` : `Encrypted Tenant Space: ${selectedTenant.nameEn}`}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 max-w-full">
            {tenants.map((t) => {
              const isSelected = t.id === selectedTenant.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTenantId(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-white border border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
                  }`}
                >
                  {t.serviceType === 'market' ? <Store className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
                  <span>{isRtl ? t.nameAr.split(' ')[0] + ' ' + (t.nameAr.split(' ')[1] || '') : t.code}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Tenant Independent Portal View */}
      <div className="rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs overflow-hidden">
        
        {/* Tenant Custom Banner Header */}
        <div className="p-5 sm:p-6 bg-white border-b border-[#D000A8]/18 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="flex items-center gap-4">
              <div className="basit-icon-frame-3d w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[#68005F] font-black text-xl">
                {selectedTenant.code.split('-')[0]}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-[#FAF9FB] text-[#68005F] border border-[#D000A8]/25 font-bold">
                    {selectedTenant.code}
                  </span>
                  <span className="text-xs bg-emerald-50 border border-emerald-300 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                    {selectedTenant.serviceType === 'market' ? 'خدمة ماركت وتجزئة' : 'عقد إعاشة سنوي ساري'}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-[#68005F] mt-1">
                  {isRtl ? selectedTenant.nameAr : selectedTenant.nameEn}
                </h3>
                
                <p className="text-xs text-[#111111]">
                  {selectedTenant.industry} · {selectedTenant.locationAr}
                </p>
              </div>
            </div>

            {/* Quick Tenant Contract Status */}
            <div className="flex items-center gap-3 bg-[#FAF9FB] p-3 rounded-xl border border-[#D000A8]/20 shrink-0">
              <div>
                <div className="text-[10px] text-[#4A4A4A]">
                  {isRtl ? 'المفوض المعتمد' : 'Authorized Lead'}
                </div>
                <div className="text-xs font-bold text-[#111111] truncate max-w-[150px]">
                  {selectedTenant.authorizedContact.split('(')[0]}
                </div>
              </div>

              <div className="h-7 w-px bg-[#D000A8]/20" />

              <div>
                <div className="text-[10px] text-[#9B0087]">
                  {isRtl ? 'خصم العقد السنوي' : 'Contract Perk'}
                </div>
                <div className="text-sm font-black text-[#68005F]">
                  {selectedTenant.contractDiscountRate}% خصم معتمد
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Portal Internal Sub-Navigation */}
        <div className="border-b border-[#D000A8]/18 bg-[#FAF9FB] px-4 sm:px-6 flex items-center gap-2 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('services')}
            className={`py-3 px-3 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'services'
                ? 'border-[#68005F] text-[#68005F]'
                : 'border-transparent text-[#4A4A4A] hover:text-[#111111]'
            }`}
          >
            {selectedTenant.serviceType === 'market' ? <ShoppingBag className="w-3.5 h-3.5" /> : <UtensilsCrossed className="w-3.5 h-3.5" />}
            <span>{selectedTenant.serviceType === 'market' ? 'منتجات وأسعار الماركت' : 'قوائم الوجبات والمنيو'}</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-3 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#68005F] text-[#68005F]'
                : 'border-transparent text-[#4A4A4A] hover:text-[#111111]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>سجل الطلبات والتوريدات اليوم ({selectedTenant.activeOrdersToday})</span>
          </button>

          {currentUserRole !== 'client_employee' && (
            <button
              onClick={() => setActiveTab('staff')}
              className={`py-3 px-3 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'staff'
                  ? 'border-[#68005F] text-[#68005F]'
                  : 'border-transparent text-[#4A4A4A] hover:text-[#111111]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>موظفو المنشأة المستفيدون</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('complaints')}
            className={`py-3 px-3 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'complaints'
                ? 'border-[#68005F] text-[#68005F]'
                : 'border-transparent text-[#4A4A4A] hover:text-[#111111]'
            }`}
          >
            <MessageSquareWarning className="w-3.5 h-3.5" />
            <span>الشكاوى والمقترحات المباشرة</span>
          </button>
        </div>

        {/* Order feedback banner */}
        {orderSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-300 text-emerald-800 px-4 py-2.5 text-xs font-semibold flex items-center justify-between animate-in slide-in-from-top-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>تم تسجيل طلب التوريد بنجاح: {orderSuccess}، وتم توجيهه لمطبخ التجهيز.</span>
            </div>
            <button
              type="button"
              onClick={() => setOrderSuccess(null)}
              aria-label="Close"
              className="p-0.5 hover:opacity-80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab 1: Services / Market Products or Menus */}
        {activeTab === 'services' && (
          <div className="p-5 sm:p-6 space-y-6">
            
            {/* If Tenant is Contract Market (Market service type) */}
            {selectedTenant.serviceType === 'market' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#68005F]">
                      منتجات وكتالوج نقطة التموين التعاقدية — CONTRACT MARKET
                    </h4>
                    <p className="text-xs text-[#111111]">
                      أسعار بيع التجزئة المعتمدة وعروض التوريد للكنتين والماركت
                    </p>
                  </div>
                  <span className="text-xs bg-[#FAF9FB] border border-[#D000A8]/20 text-[#68005F] font-bold px-2.5 py-1 rounded-xl">
                    142 صنف متاح
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { name: 'كرتونة بيض مزارع طازج (30 بيضة)', category: 'ألبان وأجبان', price: '165 ج.م', offer: 'سعر خاص للموظفين' },
                    { name: 'علبة جبنة براميلي معقمة 1 كجم', category: 'ألبان وأجبان', price: '140 ج.م', offer: 'طبيعي 100%' },
                    { name: 'تشكيلة معجنات ومخبوزات كاترينج مصر', category: 'مخبوزات طازجة', price: '45 ج.م', offer: 'إنتاج اليوم' },
                    { name: 'عصير برتقال طبيعي معصور طازج 1 لتر', category: 'مشروبات وعصائر', price: '50 ج.م', offer: 'بدون سكر مضاف' },
                    { name: 'وجبة نصف دجاجة مشوية مجهزة للتسخين', category: 'وجبات Ready-to-Heat', price: '110 ج.م', offer: 'مغلفة مفرغة' },
                    { name: 'شنطة تمور فاخرة 1 كجم سيوة', category: 'عروض موسمية', price: '85 ج.م', offer: 'خصم العقد الساري' },
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-[#D000A8]/18 bg-[#FAF9FB] flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-[#4A4A4A] font-bold">{item.category}</span>
                          <span className="text-emerald-800 font-bold bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded">{item.offer}</span>
                        </div>
                        <h5 className="text-xs font-bold text-[#111111] mt-1">{item.name}</h5>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#D000A8]/15 text-xs">
                        <span className="font-extrabold text-[#68005F]">{item.price}</span>
                        <button
                          onClick={() => handlePlaceOrder(item.name)}
                          className="px-2.5 py-1 rounded-lg basit-glass-btn-primary text-white font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          طلب الصنف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* If Tenant is Catering (Hospital / Factory) */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#68005F]">
                      قوائم المنيو المعتمدة للمنشأة
                    </h4>
                    <p className="text-xs text-[#111111]">
                      وجبات معتمدة بالقيمة الغذائية والمطابقة لاشتراطات التعاقد
                    </p>
                  </div>
                  <span className="text-xs bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold px-2.5 py-1 rounded-xl">
                    توريد اليوم منتظم بنسبة 100%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedTenant.menuTiers.map((tier, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-[#D000A8]/18 bg-[#FAF9FB] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#68005F]">{tier}</span>
                        <span className="text-[10px] text-[#68005F] font-bold bg-white border border-[#D000A8]/20 px-2 py-0.5 rounded">
                          معتمد بالعقد
                        </span>
                      </div>
                      <p className="text-xs text-[#111111] leading-relaxed">
                        وجبات معقمة مفرغة حرارياً مطابقة لمعايير سلامة الغذاء، تسلم في المواعيد المحددة للورديات.
                      </p>
                      <div className="pt-2 flex items-center justify-between text-xs">
                        <span className="text-[#4A4A4A] text-[11px]">مطبخ التجهيز: هنجر استيشن ومول العين</span>
                        <button
                          onClick={() => handlePlaceOrder(tier)}
                          className="px-3 py-1 rounded-lg basit-glass-btn-primary text-white font-semibold text-xs cursor-pointer"
                        >
                          طلب حصة إضافية
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* Tab 2: Orders Tracking */}
        {activeTab === 'orders' && (
          <div className="p-5 sm:p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-[#68005F]">سجل التوريدات لليوم الحالي:</span>
              <span className="text-[#4A4A4A]">تحديث فوري للسائقين والحرارة</span>
            </div>
            {[
              { id: 'DEL-881', batch: 'وجبات وردية الصباح', time: '06:15 ص', temp: '+72.4° م', status: 'تم التسليم والتوقيع', chef: 'شيف سامي' },
              { id: 'DEL-882', batch: 'وجبات غداء المرضى والطاقم', time: '12:30 م', temp: '+71.8° م', status: 'في مرحلة التسليم الآن', chef: 'شيف عصام' },
              { id: 'DEL-883', batch: 'وجبات وردية المساء', time: '18:00 م', temp: 'قيد التحميل المبرد', status: 'مجدول بمطبخ بدر', chef: 'شيف يحيى' },
            ].map((del, i) => (
              <div key={i} className="p-3.5 rounded-xl border border-[#D000A8]/18 bg-[#FAF9FB] flex items-center justify-between">
                <div>
                  <div className="font-extrabold text-[#111111] flex items-center gap-2">
                    <span>{del.batch}</span>
                    <span className="font-mono text-[10px] text-[#9B0087] font-bold">{del.id}</span>
                  </div>
                  <div className="text-[#4A4A4A] text-[11px] mt-0.5">
                    موعد التسليم: {del.time} · حرارة التوريد: {del.temp} · إشراف: {del.chef}
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-1 rounded-lg">
                  {del.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Staff Database */}
        {activeTab === 'staff' && (
          <div className="p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-[#68005F]">قاعدة بيانات موظفي الموقع المستفيدين</h4>
                <p className="text-[#111111]">يحق لمسؤول المنشأة مراجعة الحصص والكوبونات المصرحة للموظفين</p>
              </div>
            </div>

            <div className="divide-y divide-[#D000A8]/15 border border-[#D000A8]/18 rounded-xl overflow-hidden bg-white">
              {[
                { name: 'محمود السيد', role: 'فني تشغيل ورديات', code: 'EMP-104', quota: 'وجبة غداء يومية + قسيمة كاش باك', status: 'نشط' },
                { name: 'أحمد عبد العال', role: 'مشرف إنتاج', code: 'EMP-105', quota: 'إفطار + غداء ساخن', status: 'نشط' },
                { name: 'د/ ريم فاروق', role: 'طبيب مقيم', code: 'EMP-201', quota: 'وجبات طعام علاجي وبوفيه الأطباء', status: 'نشط' },
                { name: 'م/ خالد جابر', role: 'مهندس صيانة', code: 'EMP-109', quota: 'وجبة وردية مسائية + سناك الكنتين', status: 'نشط' },
              ].map((emp, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between hover:bg-[#FAF9FB]">
                  <div>
                    <div className="font-bold text-[#111111]">{emp.name} <span className="font-mono text-[#4A4A4A] font-normal">({emp.code})</span></div>
                    <div className="text-[#4A4A4A] text-[11px]">{emp.role} · {emp.quota}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-[10px]">
                    {emp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Complaints & Suggestions Form */}
        {activeTab === 'complaints' && (
          <div className="p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-[#68005F]">تقديم شكوى أو اقتراح مباشر لإدارة كاترينج مصر</h4>
                <p className="text-[#111111]">متابعة فورية خلال 30 دقيقة من مدير العمليات ومسؤول الجودة</p>
              </div>
              <button
                type="button"
                onClick={onOpenSupport}
                className="px-3 py-1.5 rounded-xl bg-white hover:border-[#68005F] text-[#68005F] font-bold text-xs border border-[#D000A8]/25 cursor-pointer"
              >
                فتح طلب مساندة / عرض تشغيل مباشر
              </button>
            </div>

            {complaintSuccess && submittedTicketId && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>تم إرسال تذكرتك بنجاح برقم {submittedTicketId}. سيتم التواصل معك فوراً.</span>
              </div>
            )}

            <form onSubmit={handleSendComplaint} className="space-y-3">
              <div>
                <label className="block font-bold text-[#111111] mb-1">
                  نوع الشكوى أو الملاحظة:
                </label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] font-bold outline-none focus:border-[#68005F]"
                >
                  <option value="حرارة الوجبة والتسليم">درجة حرارة الوجبة ووقت الوصول</option>
                  <option value="تغليف ونظافة العبوات">التغليف والتعقيم ونظافة العبوات</option>
                  <option value="حجم الحصص والوزن">أوزان الحصص بالجرام والمذاق</option>
                  <option value="اقتراح أصناف جديدة">اقتراح إضافة أصناف جديدة للمنيو</option>
                  <option value="خدمات الكنتين والماركت">ملاحظات على كنتين الموقع أو الماركت</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#111111] mb-1">
                  تفاصيل الشكوى أو الاقتراح:
                </label>
                <textarea
                  rows={3}
                  required
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  placeholder="اكتب ملاحظاتك بدقة، مثل رقم الوجبة، وقت التسليم، واسم الصنف..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none resize-none focus:border-[#68005F]"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl basit-glass-btn-primary text-white font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-white" />
                <span>إرسال التذكرة للإدارة</span>
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
