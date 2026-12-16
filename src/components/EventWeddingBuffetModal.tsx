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
    <div className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-5xl basit-royale-card rounded-3xl border-2 border-[#F5B335] text-white shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Top Header Hero with Live Open Buffet Image */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#38003C]">
          <img
            src="/assets/aistudio/image_4922ff2a.jpg"
            alt="Open Buffet & Luxury Hospitality Catering"
            className="w-full h-full object-cover select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#250027] via-[#250027]/55 to-transparent" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-[#38003C]/90 border border-[#FFD966]/70 hover:bg-[#D000A8] text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4 text-[#FFD966]" />
          </button>

          {/* Slogan & Titles */}
          <div className="absolute bottom-4 right-4 z-10 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white text-[11px] font-black shadow-lg mb-1.5">
              <PartyPopper className="w-3.5 h-3.5 text-[#FFD966]" />
              <span>وجبات مناسبتك · بوفيه مفتوح وأفراح ومؤتمرات كبرى</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
              12 وجهة بوفيه مفتوح مع إمكانية تفصيل وجبتك بالسعر المناسب
            </h3>
            <p className="text-xs text-[#FFD966] mt-1">
              تنظيم حفلات · مؤتمرات طبية وصناعية · أعياد ميلاد · عزائم عائلية
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-[#38003C] border-b border-[#F5B335]/40 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('twelve_buffets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'twelve_buffets'
                ? 'basit-islamic-royal-surface bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-sm'
                : 'bg-[#250027] border border-[#F5B335]/45 text-white/85 hover:border-[#FFD966]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-[#FFD966]" />
            <span>12 وجهة بوفيه مفتوح (اختر باقتك)</span>
          </button>

          <button
            onClick={() => setActiveTab('custom_wedding')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'custom_wedding'
                ? 'basit-islamic-royal-surface bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-sm'
                : 'bg-[#250027] border border-[#F5B335]/45 text-white/85 hover:border-[#FFD966]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFD966]" />
            <span>فصّل وجبة فرحك بنفسك (وهنسند معاك بالسعر)</span>
          </button>

          <button
            onClick={() => setActiveTab('family_invite')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'family_invite'
                ? 'basit-islamic-royal-surface bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-sm'
                : 'bg-[#250027] border border-[#F5B335]/45 text-white/85 hover:border-[#FFD966]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-[#FFD966]" />
            <span>اعزم عائلتك وسيب الباقي علينا (كوبون: قوتنا في لمتنا)</span>
          </button>
        </div>

        {/* Tab 1: 12 Open Buffet Themes */}
        {activeTab === 'twelve_buffets' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Left Selector List (12 themes) */}
              <div className="md:col-span-5 space-y-2 max-h-[500px] overflow-y-auto pr-1">
                <span className="text-xs font-black text-[#FFD966] uppercase tracking-wider block mb-2">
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
                          ? 'bg-[#D000A8]/35 border-[#FFD966] shadow-sm'
                          : 'bg-[#38003C] border-[#F5B335]/45 hover:border-[#FFD966]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-xl bg-[#250027] border border-[#F5B335]/55 font-black text-xs flex items-center justify-center text-[#FFD966]">
                          {theme.number}
                        </span>
                        <div>
                          <h4 className="font-bold text-xs text-white line-clamp-1">{theme.nameAr}</h4>
                          <span className="text-[10px] text-white/70">{theme.category} · {theme.capacity}</span>
                        </div>
                      </div>

                      <div className="text-left shrink-0">
                        <span className="font-black text-xs text-[#FFD966]">{theme.basePricePerPlateEGP} ج.م</span>
                        <span className="text-[9px] text-white/65 block">/ فرد</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Theme Details Showcase */}
              <div className="md:col-span-7 basit-glass-tile border border-[#F5B335]/60 rounded-3xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between border-b border-[#F5B335]/30 pb-3">
                  <div>
                    <span className="text-[10px] bg-[#38003C] text-[#FFD966] font-bold px-2.5 py-0.5 rounded-full border border-[#F5B335]/55">
                      الباقة رقم #{selectedTheme.number} — {selectedTheme.category}
                    </span>
                    <h3 className="font-black text-lg text-white mt-1">
                      {selectedTheme.nameAr}
                    </h3>
                    <p className="text-xs text-white/65">{selectedTheme.nameEn}</p>
                  </div>

                  <div className="text-left">
                    <span className="text-2xl font-black text-[#FFD966]">{selectedTheme.basePricePerPlateEGP}</span>
                    <span className="text-xs text-white/70 block">ج.م / للفرد</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#38003C] border border-[#F5B335]/55">
                  <span className="text-[10px] font-bold text-[#FFD966] block mb-0.5">الطبق الرئيسي والنجم:</span>
                  <p className="text-xs font-bold text-white leading-relaxed flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFD966] shrink-0" />
                    <span>{selectedTheme.highlightDish}</span>
                  </p>
                </div>

                <p className="text-xs text-white/85 leading-relaxed">
                  {selectedTheme.descriptionAr}
                </p>

                {/* Features Checklist */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#FFD966] block">
                    مشتملات الخدمة والتجهيز:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedTheme.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-white/90 bg-[#38003C] p-2 rounded-xl border border-[#F5B335]/40">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-3 border-t border-[#F5B335]/30">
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
                    className="px-4 py-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white text-xs font-bold hover:border-[#FFD966] cursor-pointer flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#FFD966]" />
                    <span>حجز مباشر</span>
                  </a>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Custom Wedding Meal Builder ("فصّل وجبة فرحك بنفسك") */}
        {activeTab === 'custom_wedding' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            <div className="p-4 rounded-3xl basit-islamic-royal-surface bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/75 text-white shadow-lg flex items-center justify-between">
              <div>
                <span className="text-[10px] bg-[#38003C] border border-[#FFD966]/60 text-[#FFD966] px-2.5 py-0.5 rounded-full font-bold">
                  مبادرة كاترينج مصر لدعم الشباب والأفراح
                </span>
                <h3 className="font-black text-lg mt-1">فصّل وجبة فرحك بنفسك .. وهنسند معاك ونديك السعر اللي يناسبك!</h3>
                <p className="text-xs text-white/90 mt-0.5">
                  اختر أصناف السفرة والمعازيم واحصل على خصم فوري يصل إلى 18% مع جودة 5 نجوم.
                </p>
              </div>

              <div className="text-center bg-[#38003C]/90 border border-[#FFD966]/65 p-3 rounded-2xl backdrop-blur-md shrink-0 hidden sm:block">
                <span className="text-[10px] text-white/80 block">سعر الوجبة بعد الدعم</span>
                <span className="text-2xl font-black text-[#FFD966]">{finalPlatePrice}</span>
                <span className="text-xs text-[#FFD966] block">ج.م / للفرد</span>
              </div>
            </div>

            <form onSubmit={handleConfirmWeddingBuilder} className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Selectors (7 cols) */}
              <div className="md:col-span-7 space-y-4 text-xs">
                
                {/* 1. البروتين الرئيسي Main Protein */}
                <div className="space-y-1.5">
                  <label className="font-black text-white flex items-center justify-between">
                    <span>1. طبق البروتين واللحوم الرئيسي:</span>
                    <span className="text-[#FFD966] font-bold">{baseProteinPrices[selectedProtein]} ج.م</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(baseProteinPrices).map((p) => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setSelectedProtein(p as any)}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          selectedProtein === p
                            ? 'bg-[#D000A8]/40 border-[#FFD966] font-bold text-[#FFD966]'
                            : 'bg-[#38003C] border-[#F5B335]/45 text-white/85 hover:border-[#FFD966]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. الأرز والمكرونة Carbs */}
                <div className="space-y-1.5">
                  <label className="font-black text-white">2. صنف النشويات والأرز:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['أرز بسمتي بالمكسرات', 'أرز خلطة مصري بالزبيب', 'باستا وايت صوص بالمشروم'].map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setSelectedCarb(c as any)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedCarb === c
                            ? 'bg-[#D000A8]/40 border-[#FFD966] font-bold text-[#FFD966]'
                            : 'bg-[#38003C] border-[#F5B335]/45 text-white/85 hover:border-[#FFD966]'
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
                    <label className="font-black text-[#FFD966] block mb-1">3. الشوربة الترحيبية:</label>
                    <select
                      value={selectedSoup}
                      onChange={(e) => setSelectedSoup(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-white text-xs focus:border-[#FFD966] focus:outline-none"
                    >
                      <option value="شوربة كريمة فراخ">شوربة كريمة فراخ بالمشروم</option>
                      <option value="لسان عصفور بلدي">شوربة لسان عصفور بلدي</option>
                      <option value="شوربة سي فود">شوربة مأكولات بحرية بالزعفران</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-[#FFD966] block mb-1">4. المقبلات الساخنة:</label>
                    <select
                      value={selectedAppetizer}
                      onChange={(e) => setSelectedAppetizer(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-white text-xs focus:border-[#FFD966] focus:outline-none"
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
                    <label className="font-black text-[#FFD966] block mb-1">5. السلطات والمقبلات الباردة:</label>
                    <select
                      value={selectedSalad}
                      onChange={(e) => setSelectedSalad(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-white text-xs focus:border-[#FFD966] focus:outline-none"
                    >
                      <option value="سلطة خضراء + طحينة + تبولة">سلطة خضراء + طحينة + تبولة</option>
                      <option value="سيزر سلط بالدجاج">سيزر سلاد بارميزان ودجاج</option>
                      <option value="مقبلات باردة مشكلة 5 أصناف">مقبلات مشكلة (حمص، متبل، بابا غنوج)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-[#FFD966] block mb-1">6. ركن الحلو:</label>
                    <select
                      value={selectedDessert}
                      onChange={(e) => setSelectedDessert(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-[#38003C] border border-[#F5B335]/55 text-white text-xs focus:border-[#FFD966] focus:outline-none"
                    >
                      <option value="أم علي بالسمن البلدي + كنافة">أم علي بالسمن البلدي + كنافة نابلسية</option>
                      <option value="جاتوه وتورتة سبيشيال">قطعة تورتة زفاف ملكية + ميني تارت</option>
                      <option value="فاكهة الموسم معقمة">سلايدز فاكهة الموسم الطازجة</option>
                    </select>
                  </div>
                </div>

                {/* Number of Guests */}
                <div className="p-3 rounded-2xl bg-[#38003C] border border-[#F5B335]/55 flex items-center justify-between">
                  <div>
                    <span className="font-black text-white block">عدد المعازيم والضيوف:</span>
                    <span className="text-[10px] text-white/70">كلما زاد العدد، زادت نسبة الدعم والخصم المؤسسي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWeddingGuestCount(Math.max(50, weddingGuestCount - 50))}
                      className="w-8 h-8 rounded-lg bg-[#250027] border border-[#F5B335]/55 text-white flex items-center justify-center font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-black text-base w-12 text-center text-[#FFD966]">{weddingGuestCount}</span>
                    <button
                      type="button"
                      onClick={() => setWeddingGuestCount(weddingGuestCount + 50)}
                      className="w-8 h-8 rounded-lg bg-[#250027] border border-[#F5B335]/55 text-white flex items-center justify-center font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Summary & Submit Form (5 cols) */}
              <div className="md:col-span-5 basit-glass-tile border border-[#F5B335]/60 rounded-3xl p-5 space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="font-black text-sm text-[#FFD966] border-b border-[#F5B335]/30 pb-2">
                    فاتورة وجبة فرحك المعتمدة:
                  </h4>

                  <div className="space-y-2 mt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/75">السعر الأصلي للوجبة:</span>
                      <span className="line-through text-white/55">{rawPlatePrice} ج.م</span>
                    </div>

                    <div className="flex justify-between text-emerald-300 font-bold">
                      <span>دعم كاترينج مصر ({volumeDiscountPercent}%):</span>
                      <span>- {rawPlatePrice - finalPlatePrice} ج.م / وجبة</span>
                    </div>

                    <div className="flex justify-between font-black text-sm pt-2 border-t border-[#F5B335]/30">
                      <span>سعر الوجبة النهائي للفرد:</span>
                      <span className="text-[#FFD966]">{finalPlatePrice} ج.م</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#D000A8] border border-[#FFD966] text-white text-center font-black mt-3">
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
                      className="w-full px-3 py-2 rounded-xl bg-[#38003C] text-white placeholder:text-white/55 border border-[#F5B335]/55 focus:border-[#FFD966] focus:outline-none"
                    />

                    <input
                      type="tel"
                      required
                      placeholder="رقم الهاتف للتواصل وتثبيت الحجز"
                      value={weddingPhone}
                      onChange={(e) => setWeddingPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#38003C] text-white placeholder:text-white/55 border border-[#F5B335]/55 focus:border-[#FFD966] focus:outline-none"
                    />

                    <input
                      type="text"
                      placeholder="اسم القاعة أو المكان وموعد الفرح"
                      value={weddingHallName}
                      onChange={(e) => setWeddingHallName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#38003C] text-white placeholder:text-white/55 border border-[#F5B335]/55 focus:border-[#FFD966] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl basit-glass-btn-primary text-white font-black text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 mt-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FFD966]" />
                  <span>تثبيت سعر وجبة الفرح وطلب معاينة وتذوق</span>
                </button>
              </div>

            </form>
          </div>
        )}

        {/* Tab 3: Family Invitation & Gathering Coupon */}
        {activeTab === 'family_invite' && (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="p-6 rounded-3xl basit-islamic-royal-surface bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966]/75 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-[#38003C] border border-[#FFD966]/60 text-[#FFD966] px-3 py-1 rounded-full font-bold">
                  عزومات العائلة ولمة الأحباب
                </span>
                <h3 className="font-black text-2xl mt-1">اعزم عائلتك .. وسيب الباقي علينا!</h3>
                <p className="text-xs text-white/90 mt-1 max-w-lg leading-relaxed">
                  طواجن بلدي، صواني مشويات، ممبار، كفتة، محاشي مشكلة، وحلويات شرقية تصلك ساخنة في صوانيها جاهزة على السفرة بدون أي تعب، مع كوبون خصم عائلي فوري.
                </p>
              </div>

              {/* Serrated Coupon Box */}
              <div className="p-4 rounded-2xl bg-[#38003C] text-white border-2 border-dashed border-[#FFD966] text-center shadow-2xl shrink-0">
                <span className="text-[10px] text-[#FFD966] font-bold block">كود خصم فوري 15%</span>
                <span className="font-mono font-black text-lg text-white block my-1">قوتنا في لمتنا</span>
                <button
                  type="button"
                  onClick={handleApplyFamilyCoupon}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    familyCouponApplied
                      ? 'bg-emerald-600 text-white'
                      : 'basit-glass-btn-yellow text-[#250027]'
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
            <div className="p-5 rounded-3xl basit-glass-tile border border-[#F5B335]/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-[#FFD966] block mb-1">اسم صاحب العزومة:</label>
                <input
                  type="text"
                  placeholder="الاسم الكريم"
                  value={familyContactName}
                  onChange={(e) => setFamilyContactName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#38003C] text-white placeholder:text-white/55 border border-[#F5B335]/55 focus:border-[#FFD966] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-[#FFD966] block mb-1">رقم الهاتف لتأكيد موعد التوصيل:</label>
                <input
                  type="tel"
                  placeholder="010xxxxxxxx"
                  value={familyContactPhone}
                  onChange={(e) => setFamilyContactPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#38003C] text-white placeholder:text-white/55 border border-[#F5B335]/55 focus:border-[#FFD966] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 flex items-center justify-between pt-3 border-t border-[#F5B335]/30">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-white/85">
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
