import React, { useState } from 'react';
import { 
  PartyPopper, 
  UtensilsCrossed, 
  Heart, 
  Users, 
  Calendar, 
  Phone, 
  Sparkles, 
  CheckCircle2, 
  Check, 
  Tag, 
  Clock, 
  MapPin, 
  Plus, 
  Minus, 
  ArrowRight,
  ShieldCheck,
  Flame,
  Award,
  X
} from 'lucide-react';
import { TWELVE_BUFFET_THEMES, BuffetTheme } from '../data/cateringBuffetData';

interface EventWeddingBuffetModalProps {
  isOpen: boolean;
  onClose: () => void;
  isRtl?: boolean;
  onShowToast: (msg: string) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
  onOpenPrintQuotation?: (company: string) => void;
}

export const EventWeddingBuffetModal: React.FC<EventWeddingBuffetModalProps> = ({
  isOpen,
  onClose,
  isRtl = true,
  onShowToast,
  onAddAuditLog,
  onOpenPrintQuotation
}) => {
  const [activeTab, setActiveTab] = useState<'twelve_buffets' | 'custom_wedding' | 'family_invite'>('twelve_buffets');
  const [selectedTheme, setSelectedTheme] = useState<BuffetTheme>(TWELVE_BUFFET_THEMES[0]);

  // "فصّل وجبة فرحك بنفسك" Interactive Builder State
  const [selectedAppetizer, setSelectedAppetizer] = useState<'سمبوسك وكبيبة' | 'كانابيهات وسبرنج رول' | 'ميني فطائر شرقية'>('سمبوسك وكبيبة');
  const [selectedSoup, setSelectedSoup] = useState<'شوربة كريمة فراخ' | 'لسان عصفور بلدي' | 'شوربة سي فود'>('شوربة كريمة فراخ');
  const [selectedProtein, setSelectedProtein] = useState<'نصف دجاجة مشوية + كفتة' | 'فخدة لحم ضأن ورستو' | 'ستيك بتلو + شيش طاووق' | 'دنيس وسالمون بحري'>('نصف دجاجة مشوية + كفتة');
  const [selectedCarb, setSelectedCarb] = useState<'أرز بسمتي بالمكسرات' | 'أرز خلطة مصري بالزبيب' | 'باستا وايت صوص بالمشروم'>('أرز بسمتي بالمكسرات');
  const [selectedSalad, setSelectedSalad] = useState<'سلطة خضراء + طحينة + تبولة' | 'سيزر سلط بالدجاج' | 'مقبلات باردة مشكلة 5 أصناف'>('سلطة خضراء + طحينة + تبولة');
  const [selectedDessert, setSelectedDessert] = useState<'أم علي بالسمن البلدي + كنافة' | 'جاتوه وتورتة سبيشيال' | 'فاكهة الموسم معقمة'>('أم علي بالسمن البلدي + كنافة');
  const [weddingGuestCount, setWeddingGuestCount] = useState<number>(200);
  const [weddingCoupleName, setWeddingCoupleName] = useState('');
  const [weddingPhone, setWeddingPhone] = useState('');
  const [weddingHallName, setWeddingHallName] = useState('');
  const [weddingDate, setWeddingDate] = useState('2026-12-15');

  // "اعزم عائلتك وسيب الباقي علينا" Coupon State
  const [familyCouponApplied, setFamilyCouponApplied] = useState(false);
  const [familyGuestCount, setFamilyGuestCount] = useState<number>(35);
  const [familyContactName, setFamilyContactName] = useState('');
  const [familyContactPhone, setFamilyContactPhone] = useState('');

  if (!isOpen) return null;

  // Calculate Plate Dynamic Cost for Wedding Builder
  const baseProteinPrices: Record<string, number> = {
    'نصف دجاجة مشوية + كفتة': 190,
    'فخدة لحم ضأن ورستو': 285,
    'ستيك بتلو + شيش طاووق': 260,
    'دنيس وسالمون بحري': 340
  };

  const appetizerPrice = selectedAppetizer === 'سمبوسك وكبيبة' ? 35 : 45;
  const soupPrice = selectedSoup === 'شوربة سي فود' ? 65 : 30;
  const carbPrice = selectedCarb === 'أرز بسمتي بالمكسرات' ? 35 : 30;
  const saladPrice = 25;
  const dessertPrice = selectedDessert === 'جاتوه وتورتة سبيشيال' ? 45 : 35;
  const proteinPrice = baseProteinPrices[selectedProtein] || 200;

  // Subtotal per plate
  const rawPlatePrice = appetizerPrice + soupPrice + proteinPrice + carbPrice + saladPrice + dessertPrice;
  // Volume Support Discount: "وهنسند معاك ونديك السعر اللي يناسبك"
  const volumeDiscountPercent = weddingGuestCount >= 500 ? 18 : weddingGuestCount >= 250 ? 12 : weddingGuestCount >= 100 ? 8 : 0;
  const finalPlatePrice = Math.round(rawPlatePrice * (1 - volumeDiscountPercent / 100));
  const totalWeddingCost = finalPlatePrice * weddingGuestCount;

  // Handle Wedding Booking
  const handleConfirmWeddingBuilder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weddingCoupleName.trim() || !weddingPhone.trim()) {
      onShowToast('يرجى كتابة الاسم ورقم الهاتف لإرسال عرض السعر المعتمد.');
      return;
    }

    const orderRef = `WED-${Math.floor(1000 + Math.random() * 9000)}`;
    onAddAuditLog(
      `طلب بوفيه فرح مخصص [${orderRef}] — ${weddingCoupleName}`,
      `Custom Wedding Buffet Builder Order [${orderRef}]`,
      `العروسين: ${weddingCoupleName} (${weddingPhone}) · القاعة: ${weddingHallName} · المعازيم: ${weddingGuestCount} فرد · سعر الوجبة بعد الدعم: ${finalPlatePrice} ج.م · الإجمالي: ${totalWeddingCost.toLocaleString()} ج.م`
    );
    onShowToast(`ألف مبروك! تم تسجيل تفاصيل وجبة الفرح بكود [${orderRef}]، وجاري إعداد العرض الشامل.`);
  };

  const handleApplyFamilyCoupon = () => {
    setFamilyCouponApplied(true);
    onShowToast('تم تفعيل كوبون الخصم "قوتنا في لمتنا" بنسبة 15% خصم فوري على العزومة العائلية!');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-5 animate-in fade-in overflow-hidden">
      <div className="w-full max-w-5xl bg-white h-dvh sm:h-auto sm:max-h-[92dvh] rounded-none sm:rounded-3xl border-0 sm:border sm:border-[#D000A8]/25 text-[#111111] shadow-2xl overflow-hidden my-auto flex flex-col">
        
        {/* Top Header Hero with Live Open Buffet Image (Untinted) */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[#FFFFFF] shrink-0">
          <img
            src="/assets/aistudio/image_4922ff2a.jpg"
            alt="Open Buffet & Luxury Hospitality Catering"
            className="w-full h-full object-cover select-none"
          />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#D000A8]/30 hover:bg-white text-[#68005F] flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean White Title Caption Below Photo */}
        <div className="px-6 pt-4 pb-3 border-b border-[#D000A8]/18 bg-white shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black mb-1.5">
            <PartyPopper className="w-3.5 h-3.5 text-[#68005F]" />
            <span>وجبات مناسبتك · بوفيه مفتوح وأفراح ومؤتمرات كبرى</span>
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-[#68005F] leading-tight">
            12 وجهة بوفيه مفتوح مع إمكانية تفصيل وجبتك بالسعر المناسب
          </h3>
          <p className="text-xs text-[#111111] mt-1 font-medium">
            تنظيم حفلات · مؤتمرات طبية وصناعية · أعياد ميلاد · عزائم عائلية
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#FFFFFF] border-b border-[#D000A8]/18 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveTab('twelve_buffets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'twelve_buffets'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-white border border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>12 وجهة بوفيه مفتوح (اختر باقتك)</span>
          </button>

          <button
            onClick={() => setActiveTab('custom_wedding')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'custom_wedding'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-white border border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>فصّل وجبة فرحك بنفسك (وهنسند معاك بالسعر)</span>
          </button>

          <button
            onClick={() => setActiveTab('family_invite')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'family_invite'
                ? 'basit-glass-btn-primary text-white shadow-sm'
                : 'bg-white border border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>اعزم عائلتك وسيب الباقي علينا (كوبون: قوتنا في لمتنا)</span>
          </button>
        </div>

        {/* Tab 1: 12 Open Buffet Themes */}
        {activeTab === 'twelve_buffets' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-[#FFFFFF]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Left Selector List (12 themes) */}
              <div className="md:col-span-5 space-y-2 max-h-[500px] overflow-y-auto pr-1">
                <span className="text-xs font-black text-[#68005F] uppercase tracking-wider block mb-2">
                  اختر من بين 12 وجهة بوفيه متخصصة:
                </span>

                {TWELVE_BUFFET_THEMES.map((theme) => {
                  const isSelected = theme.id === selectedTheme.id;
                  return (
                    <div
                      key={theme.id}
                      onClick={() => setSelectedTheme(theme)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-white border-[#68005F] ring-2 ring-[#D000A8]/20 shadow-sm'
                          : 'bg-white border-[#D000A8]/20 hover:border-[#68005F]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center ${
                            isSelected
                              ? 'basit-glass-btn-primary text-white'
                              : 'bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F]'
                          }`}
                        >
                          {theme.number}
                        </span>
                        <div>
                          <h4 className="font-bold text-xs text-[#111111] line-clamp-1">{theme.nameAr}</h4>
                          <span className="text-[10px] text-[#4A4A4A]">{theme.category} · {theme.capacity}</span>
                        </div>
                      </div>

                      <div className="text-left shrink-0">
                        <span className="font-black text-xs text-[#68005F]">{theme.basePricePerPlateEGP} ج.م</span>
                        <span className="text-[9px] text-[#4A4A4A] block">/ فرد</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Theme Details Showcase */}
              <div className="md:col-span-7 bg-white border border-[#D000A8]/22 rounded-3xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between border-b border-[#D000A8]/18 pb-3">
                  <div>
                    <span className="text-[10px] bg-[#FFFFFF] text-[#68005F] font-bold px-2.5 py-0.5 rounded-full border border-[#D000A8]/25">
                      الباقة رقم #{selectedTheme.number} — {selectedTheme.category}
                    </span>
                    <h3 className="font-black text-lg text-[#68005F] mt-1">
                      {selectedTheme.nameAr}
                    </h3>
                    <p className="text-xs text-[#4A4A4A]">{selectedTheme.nameEn}</p>
                  </div>

                  <div className="text-left">
                    <span className="text-2xl font-black text-[#68005F]">{selectedTheme.basePricePerPlateEGP}</span>
                    <span className="text-xs text-[#4A4A4A] block">ج.م / للفرد</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/22">
                  <span className="text-[10px] font-bold text-[#68005F] block mb-0.5">الطبق الرئيسي والنجم:</span>
                  <p className="text-xs font-bold text-[#111111] leading-relaxed flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
                    <span>{selectedTheme.highlightDish}</span>
                  </p>
                </div>

                <p className="text-xs text-[#111111] leading-relaxed">
                  {selectedTheme.descriptionAr}
                </p>

                {/* Features Checklist */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#68005F] block">
                    مشتملات الخدمة والتجهيز:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedTheme.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-[#111111] bg-[#FFFFFF] p-2 rounded-xl border border-[#D000A8]/18">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-3 border-t border-[#D000A8]/18">
                  <button
                    onClick={() => {
                      if (onOpenPrintQuotation) onOpenPrintQuotation(selectedTheme.nameAr);
                      onShowToast(`تم تجهيز عرض سعر لباقة: ${selectedTheme.nameAr}`);
                    }}
                    className="flex-1 py-2.5 rounded-xl basit-glass-btn-primary text-white font-black text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>طلب عرض سعر رسمي للباقة PDF</span>
                  </button>

                  <a
                    href="tel:01010430347"
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold hover:border-[#68005F] cursor-pointer flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#68005F]" />
                    <span>حجز مباشر</span>
                  </a>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Custom Wedding Meal Builder ("فصّل وجبة فرحك بنفسك") */}
        {activeTab === 'custom_wedding' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-[#FFFFFF]">
            <div className="p-4 rounded-3xl bg-white border border-[#D000A8]/25 text-[#111111] shadow-xs flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] px-2.5 py-0.5 rounded-full font-bold">
                  مبادرة كاترينج مصر لدعم الشباب والأفراح
                </span>
                <h3 className="font-black text-lg text-[#68005F] mt-1">فصّل وجبة فرحك بنفسك .. وهنسند معاك ونديك السعر اللي يناسبك!</h3>
                <p className="text-xs text-[#111111] mt-0.5">
                  اختر أصناف السفرة والمعازيم واحصل على خصم فوري يصل إلى 18% مع جودة 5 نجوم.
                </p>
              </div>

              <div className="text-center bg-[#FFFFFF] border border-[#D000A8]/25 p-3 rounded-2xl shrink-0 hidden sm:block">
                <span className="text-[10px] text-[#4A4A4A] block">سعر الوجبة بعد الدعم</span>
                <span className="text-2xl font-black text-[#68005F]">{finalPlatePrice}</span>
                <span className="text-xs text-[#68005F] block">ج.م / للفرد</span>
              </div>
            </div>

            <form onSubmit={handleConfirmWeddingBuilder} className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Selectors (7 cols) */}
              <div className="md:col-span-7 space-y-4 text-xs">
                
                {/* 1. البروتين الرئيسي Main Protein */}
                <div className="space-y-1.5">
                  <label className="font-black text-[#111111] flex items-center justify-between">
                    <span>1. طبق البروتين واللحوم الرئيسي:</span>
                    <span className="text-[#68005F] font-bold">{baseProteinPrices[selectedProtein]} ج.م</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(baseProteinPrices).map((p) => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setSelectedProtein(p as any)}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          selectedProtein === p
                            ? 'basit-glass-btn-primary text-white border-[#F5B335] font-bold'
                            : 'bg-white border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. الأرز والمكرونة Carbs */}
                <div className="space-y-1.5">
                  <label className="font-black text-[#111111]">2. صنف النشويات والأرز:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['أرز بسمتي بالمكسرات', 'أرز خلطة مصري بالزبيب', 'باستا وايت صوص بالمشروم'].map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setSelectedCarb(c as any)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedCarb === c
                            ? 'basit-glass-btn-primary text-white border-[#F5B335] font-bold'
                            : 'bg-white border-[#D000A8]/22 text-[#111111] hover:border-[#68005F]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. الشوربة والمقبلات */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-black text-[#111111] block mb-1">3. الشوربة الترحيبية:</label>
                    <select
                      value={selectedSoup}
                      onChange={(e) => setSelectedSoup(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs focus:border-[#68005F] focus:outline-none"
                    >
                      <option value="شوربة كريمة فراخ">شوربة كريمة فراخ بالمشروم</option>
                      <option value="لسان عصفور بلدي">شوربة لسان عصفور بلدي</option>
                      <option value="شوربة سي فود">شوربة مأكولات بحرية بالزعفران</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-[#111111] block mb-1">4. المقبلات الساخنة:</label>
                    <select
                      value={selectedAppetizer}
                      onChange={(e) => setSelectedAppetizer(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs focus:border-[#68005F] focus:outline-none"
                    >
                      <option value="سمبوسك وكبيبة">سمبوسك جبن ولحم + كبيبة شامية</option>
                      <option value="كانابيهات وسبرنج رول">سبرنج رول خضار + كانابيهات</option>
                      <option value="ميني فطائر شرقية">ميني فطائر شرقية باللحم</option>
                    </select>
                  </div>
                </div>

                {/* 4. السلطات والحلويات */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-black text-[#111111] block mb-1">5. السلطات والمقبلات الباردة:</label>
                    <select
                      value={selectedSalad}
                      onChange={(e) => setSelectedSalad(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs focus:border-[#68005F] focus:outline-none"
                    >
                      <option value="سلطة خضراء + طحينة + تبولة">سلطة خضراء + طحينة + تبولة</option>
                      <option value="سيزر سلط بالدجاج">سيزر سلاد بارميزان ودجاج</option>
                      <option value="مقبلات باردة مشكلة 5 أصناف">مقبلات مشكلة (حمص، متبل، بابا غنوج)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-[#111111] block mb-1">6. ركن الحلو:</label>
                    <select
                      value={selectedDessert}
                      onChange={(e) => setSelectedDessert(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs focus:border-[#68005F] focus:outline-none"
                    >
                      <option value="أم علي بالسمن البلدي + كنافة">أم علي بالسمن البلدي + كنافة نابلسية</option>
                      <option value="جاتوه وتورتة سبيشيال">قطعة تورتة زفاف ملكية + ميني تارت</option>
                      <option value="فاكهة الموسم معقمة">سلايدز فاكهة الموسم الطازجة</option>
                    </select>
                  </div>
                </div>

                {/* Number of Guests */}
                <div className="p-3 rounded-2xl bg-white border border-[#D000A8]/22 flex items-center justify-between">
                  <div>
                    <span className="font-black text-[#111111] block">عدد المعازيم والضيوف:</span>
                    <span className="text-[10px] text-[#4A4A4A]">كلما زاد العدد، زادت نسبة الدعم والخصم المؤسسي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWeddingGuestCount(Math.max(50, weddingGuestCount - 50))}
                      className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-black text-base w-12 text-center text-[#68005F]">{weddingGuestCount}</span>
                    <button
                      type="button"
                      onClick={() => setWeddingGuestCount(weddingGuestCount + 50)}
                      className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] flex items-center justify-center font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Summary & Submit Form (5 cols) */}
              <div className="md:col-span-5 bg-white border border-[#D000A8]/22 rounded-3xl p-5 space-y-4 flex flex-col justify-between shadow-xs">
                <div>
                  <h4 className="font-black text-sm text-[#68005F] border-b border-[#D000A8]/18 pb-2">
                    فاتورة وجبة فرحك المعتمدة:
                  </h4>

                  <div className="space-y-2 mt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#4A4A4A]">السعر الأصلي للوجبة:</span>
                      <span className="line-through text-[#4A4A4A]">{rawPlatePrice} ج.م</span>
                    </div>

                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>دعم كاترينج مصر ({volumeDiscountPercent}%):</span>
                      <span>- {rawPlatePrice - finalPlatePrice} ج.م / وجبة</span>
                    </div>

                    <div className="flex justify-between font-black text-sm pt-2 border-t border-[#D000A8]/18">
                      <span className="text-[#111111]">سعر الوجبة النهائي للفرد:</span>
                      <span className="text-[#68005F]">{finalPlatePrice} ج.م</span>
                    </div>

                    <div className="p-3 rounded-2xl basit-glass-btn-primary text-white text-center font-black mt-3">
                      <span className="text-[10px] text-[#FFD966] block">إجمالي تكلفة الفرح لـ {weddingGuestCount} فرد:</span>
                      <span className="text-xl">{totalWeddingCost.toLocaleString()} ج.م</span>
                    </div>
                  </div>

                  {/* Contact inputs */}
                  <div className="space-y-2 mt-4 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="اسم العروسين / صاحب الفرح"
                      value={weddingCoupleName}
                      onChange={(e) => setWeddingCoupleName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                    />

                    <input
                      type="tel"
                      required
                      placeholder="رقم الهاتف للتواصل وتثبيت الحجز"
                      value={weddingPhone}
                      onChange={(e) => setWeddingPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                    />

                    <input
                      type="text"
                      placeholder="اسم القاعة أو المكان وموعد الفرح"
                      value={weddingHallName}
                      onChange={(e) => setWeddingHallName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl basit-glass-btn-primary text-white font-black text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 mt-3"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تثبيت سعر وجبة الفرح وطلب معاينة وتذوق</span>
                </button>
              </div>

            </form>
          </div>
        )}

        {/* Tab 3: Family Invitation & Gathering Coupon */}
        {activeTab === 'family_invite' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#FFFFFF]">
            <div className="p-6 rounded-3xl bg-white border border-[#D000A8]/25 text-[#111111] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] px-3 py-1 rounded-full font-bold">
                  عزومات العائلة ولمة الأحباب
                </span>
                <h3 className="font-black text-2xl text-[#68005F] mt-1">اعزم عائلتك .. وسيب الباقي علينا!</h3>
                <p className="text-xs text-[#111111] mt-1 max-w-lg leading-relaxed">
                  طواجن بلدي، صواني مشويات، ممبار، كفتة، محاشي مشكلة، وحلويات شرقية تصلك ساخنة في صوانيها جاهزة على السفرة بدون أي تعب، مع كوبون خصم عائلي فوري.
                </p>
              </div>

              {/* Serrated Coupon Box */}
              <div className="p-4 rounded-2xl bg-[#FFFFFF] text-[#111111] border-2 border-dashed border-[#68005F] text-center shadow-xs shrink-0">
                <span className="text-[10px] text-[#68005F] font-bold block">كود خصم فوري 15%</span>
                <span className="font-mono font-black text-lg text-[#68005F] block my-1">قوتنا في لمتنا</span>
                <button
                  type="button"
                  onClick={handleApplyFamilyCoupon}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    familyCouponApplied
                      ? 'bg-emerald-600 text-white'
                      : 'basit-glass-btn-primary text-white'
                  }`}
                >
                  {familyCouponApplied ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>تم التفعيل</span>
                    </span>
                  ) : (
                    'تفعيل الكوبون الآن'
                  )}
                </button>
              </div>
            </div>

            {/* Family Feast Form */}
            <div className="p-5 rounded-3xl bg-white border border-[#D000A8]/22 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs shadow-xs">
              <div>
                <label className="font-bold text-[#111111] block mb-1">اسم صاحب العزومة:</label>
                <input
                  type="text"
                  placeholder="الاسم الكريم"
                  value={familyContactName}
                  onChange={(e) => setFamilyContactName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-[#111111] block mb-1">رقم الهاتف لتأكيد موعد التوصيل:</label>
                <input
                  type="tel"
                  placeholder="010xxxxxxxx"
                  value={familyContactPhone}
                  onChange={(e) => setFamilyContactPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 flex items-center justify-between pt-3 border-t border-[#D000A8]/18">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-[#111111]">
                    توصيل في حافظات حرارية عازلة تحافظ على حرارة الطعام لأكثر من 4 ساعات.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!familyContactName || !familyContactPhone) {
                      onShowToast('يرجى ملء الاسم ورقم الهاتف.');
                      return;
                    }
                    onAddAuditLog(
                      `طلب عزومة عائلية — كود "قوتنا في لمتنا"`,
                      `Family Feast Order with Coupon`,
                      `العميل: ${familyContactName} (${familyContactPhone}) · تم تطبيق الخصم: ${familyCouponApplied ? '15%' : '0%'}`
                    );
                    onShowToast('تم استلام تفاصيل العزومة العائلية، وسيتصل بكم شيف الحفلات للتأكيد!');
                  }}
                  className="px-6 py-2.5 rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer shadow-md"
                >
                  تأكيد حجز العزومة
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
