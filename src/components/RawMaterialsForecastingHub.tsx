import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  Layers, 
  BarChart3, 
  Filter, 
  Download, 
  Printer, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Building2, 
  FileText, 
  Cpu, 
  Scale, 
  DollarSign, 
  Truck,
  Boxes,
  HelpCircle,
  X,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { ClientTenant } from '../types/dashboard';

interface RawMaterialsForecastingHubProps {
  tenants: ClientTenant[];
  isRtl?: boolean;
  onOpenDocBuilder?: (type: 'quotation' | 'delivery_statement' | 'commercial_invoice' | 'e_invoice', company?: string) => void;
  onAddAuditLog: (actionAr: string, actionEn: string, details: string) => void;
  onShowToast: (msg: string) => void;
  onClose?: () => void;
}

// Monthly Raw Material BOM per 1,000 standard meals
const BASE_BOM_PER_1000_MEALS = {
  poultryKg: 190,      // دواجن وصدور (190 كجم لكل 1000 وجبة)
  meatKg: 120,         // لحوم بلدي ومفروم (120 كجم لكل 1000 وجبة)
  riceKg: 110,         // أرز بسمتي ومصري (110 كجم لكل 1000 وجبة)
  vegetablesKg: 240,   // خضروات طازجة وصلصة (240 كجم لكل 1000 وجبة)
  oilsLiters: 32,      // زيوت ذرة وسمن بلدي (32 لتر لكل 1000 وجبة)
  packagingUnits: 1050 // عبوات حرارية وأطقم ملاعق (1050 وحدة شاملة الهالك 5%)
};

// Unit Costs in EGP for procurement estimation
const UNIT_COSTS_EGP = {
  poultryKg: 135,
  meatKg: 380,
  riceKg: 38,
  vegetablesKg: 28,
  oilsLiters: 85,
  packagingUnits: 3.5
};

export const RawMaterialsForecastingHub: React.FC<RawMaterialsForecastingHubProps> = ({
  tenants,
  isRtl = true,
  onOpenDocBuilder,
  onAddAuditLog,
  onShowToast,
  onClose
}) => {
  // Scenario modifier: Slider to simulate contract volume changes (-20% to +50%)
  const [volumeMultiplier, setVolumeMultiplier] = useState<number>(1.0);
  
  // Selected category filter
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'protein' | 'carbs' | 'produce' | 'oils' | 'packaging'>('all');
  
  // Chart visual type: 'bar' | 'area' | 'line'
  const [chartType, setChartType] = useState<'bar' | 'area' | 'line'>('bar');
  
  // Active tenant filter (all or specific site)
  const [selectedTenantId, setSelectedTenantId] = useState<string>('all');
  
  // Lead time procurement buffer (days of safety stock: 7, 14, 30 days)
  const [safetyBufferDays, setSafetyBufferDays] = useState<number>(14);

  // Calculate total daily meals across active contracts
  const totalBaseDailyMeals = useMemo(() => {
    const activeTenants = tenants.filter(t => t.contractStatus === 'active');
    if (selectedTenantId !== 'all') {
      const match = activeTenants.find(t => t.id === selectedTenantId);
      return match?.dailyMeals || 1000;
    }
    return activeTenants.reduce((acc, t) => acc + (t.dailyMeals || 0), 0);
  }, [tenants, selectedTenantId]);

  const effectiveDailyMeals = Math.round(totalBaseDailyMeals * volumeMultiplier);
  const monthlyTotalMeals = effectiveDailyMeals * 30;

  // 6-Month Forecasting Data with Seasonal & Ramadan Modifiers
  const monthlyForecastData = useMemo(() => {
    const months = [
      { key: 'nov26', nameAr: 'نوفمبر 2026', nameEn: 'Nov 2026', seasonFactor: 1.0, isWinter: true, isRamadan: false },
      { key: 'dec26', nameAr: 'ديسمبر 2026', nameEn: 'Dec 2026', seasonFactor: 1.08, isWinter: true, isRamadan: false },
      { key: 'jan27', nameAr: 'يناير 2027', nameEn: 'Jan 2027', seasonFactor: 1.12, isWinter: true, isRamadan: false },
      { key: 'feb27', nameAr: 'فبراير 2027 (موسم شعبان)', nameEn: 'Feb 2027', seasonFactor: 1.25, isWinter: false, isRamadan: false },
      { key: 'mar27', nameAr: 'مارس 2027 (شهر رمضان المبارك)', nameEn: 'Mar 2027 (Ramadan)', seasonFactor: 1.55, isWinter: false, isRamadan: true },
      { key: 'apr27', nameAr: 'أبريل 2027 (عيد الفطر والربيع)', nameEn: 'Apr 2027', seasonFactor: 1.18, isWinter: false, isRamadan: false },
    ];

    return months.map(m => {
      const meals = Math.round(monthlyTotalMeals * m.seasonFactor);
      const scaleFactor = meals / 1000;

      // In winter/Ramadan, meat and soup produce increases
      const poultryTons = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.poultryKg * (m.isRamadan ? 1.2 : 1.0)) / 1000).toFixed(2));
      const meatTons = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.meatKg * (m.isRamadan ? 1.4 : 1.0)) / 1000).toFixed(2));
      const riceTons = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.riceKg * (m.isRamadan ? 1.25 : 1.0)) / 1000).toFixed(2));
      const vegetablesTons = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.vegetablesKg * (m.isWinter ? 1.15 : 1.0)) / 1000).toFixed(2));
      const oilsTons = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.oilsLiters * 0.92) / 1000).toFixed(2));
      const packagingThousands = Number(((scaleFactor * BASE_BOM_PER_1000_MEALS.packagingUnits) / 1000).toFixed(1));

      // Estimated procurement cost in EGP Millions
      const costTotalMillions = Number((
        (poultryTons * 1000 * UNIT_COSTS_EGP.poultryKg +
         meatTons * 1000 * UNIT_COSTS_EGP.meatKg +
         riceTons * 1000 * UNIT_COSTS_EGP.riceKg +
         vegetablesTons * 1000 * UNIT_COSTS_EGP.vegetablesKg +
         (oilsTons * 1000 / 0.92) * UNIT_COSTS_EGP.oilsLiters +
         packagingThousands * 1000 * UNIT_COSTS_EGP.packagingUnits) / 1000000
      ).toFixed(2));

      return {
        month: isRtl ? m.nameAr : m.nameEn,
        shortMonth: isRtl ? m.nameAr.split(' ')[0] : m.nameEn.split(' ')[0],
        totalMeals: meals,
        poultryTons,
        meatTons,
        riceTons,
        vegetablesTons,
        oilsTons,
        packagingThousands,
        costTotalMillions,
        isRamadan: m.isRamadan
      };
    });
  }, [monthlyTotalMeals, isRtl]);

  // Current Month Forecast Totals (First month)
  const currentMonthForecast = monthlyForecastData[0];

  // Material Distribution Breakdown for Donut Chart
  const materialCostBreakdown = useMemo(() => {
    const poultryCost = currentMonthForecast.poultryTons * 1000 * UNIT_COSTS_EGP.poultryKg;
    const meatCost = currentMonthForecast.meatTons * 1000 * UNIT_COSTS_EGP.meatKg;
    const riceCost = currentMonthForecast.riceTons * 1000 * UNIT_COSTS_EGP.riceKg;
    const vegCost = currentMonthForecast.vegetablesTons * 1000 * UNIT_COSTS_EGP.vegetablesKg;
    const oilsCost = (currentMonthForecast.oilsTons * 1000 / 0.92) * UNIT_COSTS_EGP.oilsLiters;
    const packCost = currentMonthForecast.packagingThousands * 1000 * UNIT_COSTS_EGP.packagingUnits;

    return [
      { name: isRtl ? 'لحوم بلدية ومجمدة' : 'Beef & Meats', value: Math.round(meatCost), color: '#68005F' },
      { name: isRtl ? 'دواجن ومصنعات طازجة' : 'Poultry', value: Math.round(poultryCost), color: '#D000A8' },
      { name: isRtl ? 'أرز ونشويات وحبوب' : 'Rice & Grains', value: Math.round(riceCost), color: '#059669' },
      { name: isRtl ? 'خضروات ومحاصيل طازجة' : 'Fresh Produce', value: Math.round(vegCost), color: '#0D9488' },
      { name: isRtl ? 'زيوت وسمن بلدي' : 'Oils & Fats', value: Math.round(oilsCost), color: '#9B0087' },
      { name: isRtl ? 'تعبئة وتغليف حراري' : 'Packaging Trays', value: Math.round(packCost), color: '#B45309' },
    ];
  }, [currentMonthForecast, isRtl]);

  // Client Contribution Breakdown
  const clientVolumeBreakdown = useMemo(() => {
    return tenants
      .filter(t => t.contractStatus === 'active')
      .map((t, idx) => {
        const colors = ['#68005F', '#D000A8', '#059669', '#0D9488', '#9B0087'];
        const share = Math.round(((t.dailyMeals || 0) / (totalBaseDailyMeals || 1)) * 100);
        return {
          name: isRtl ? t.nameAr : t.nameEn,
          meals: (t.dailyMeals || 0) * 30 * volumeMultiplier,
          share,
          color: colors[idx % colors.length]
        };
      });
  }, [tenants, totalBaseDailyMeals, volumeMultiplier, isRtl]);

  // Safety buffer stock in tons for decision making
  const bufferSafetyStock = useMemo(() => {
    const daysFactor = safetyBufferDays / 30;
    return {
      meat: (currentMonthForecast.meatTons * daysFactor).toFixed(1),
      poultry: (currentMonthForecast.poultryTons * daysFactor).toFixed(1),
      rice: (currentMonthForecast.riceTons * daysFactor).toFixed(1),
      veg: (currentMonthForecast.vegetablesTons * daysFactor).toFixed(1)
    };
  }, [currentMonthForecast, safetyBufferDays]);

  // Handle Export / Generate Purchase Order
  const handleGeneratePurchaseOrder = () => {
    const summary = `أمر شراء توريد خامات: لحوم ${currentMonthForecast.meatTons} طن، دواجن ${currentMonthForecast.poultryTons} طن، أرز ${currentMonthForecast.riceTons} طن`;
    onAddAuditLog(
      'توليد مقترح أمر شراء للمواد الخام',
      'Generated Raw Material Purchase Order Proposal',
      `تم استخراج أمر شراء دوري لشهر ${currentMonthForecast.month} بناءً على حجم تعاقدات العملاء (${effectiveDailyMeals.toLocaleString()} وجبة/يوم). إجمالي القيمة التقديرية: ${currentMonthForecast.costTotalMillions} مليون ج.م.`
    );
    onShowToast('تم إنشاء مسودة أمر الشراء وتوجيهها للمدير المالي م/ مصطفى شعبان.');
    if (onOpenDocBuilder) {
      onOpenDocBuilder('delivery_statement', 'الشركة الوطنية اللوجستية — قطاع التوريدات المركزية');
    }
  };

  return (
    <div className="space-y-6 bg-white text-[#111111] rounded-3xl p-4 sm:p-6 lg:p-8 border border-[#D000A8]/25 shadow-xl overflow-hidden">
      
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#D000A8]/20 pb-6">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="basit-icon-frame-3d w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-[#68005F]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-black px-2.5 py-0.5 rounded-full bg-[#FAF9FB] text-[#68005F] border border-[#D000A8]/25">
                محرك التنبؤ الذكي واحتياجات التوريد
              </span>
              <span className="text-xs text-[#4A4A4A] font-bold hidden sm:inline">
                Recharts Analytics Engine v2.4
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#68005F] mt-1 leading-snug">
              توقعات استهلاك المواد الخام الشهرية وقرارات الشراء المسبقة
            </h2>
            <p className="text-xs text-[#111111] mt-0.5 leading-relaxed">
              تحليل مباشر لحجم التعاقدات الحالية للعملاء والمستشفيات والمصانع لحساب كميات اللحوم، الدواجن، الحبوب، والخضروات بدقة بالغة.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-end md:self-auto">
          <button
            onClick={handleGeneratePurchaseOrder}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl basit-glass-btn-primary text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-white shrink-0" />
            <span>إصدار أمر الشراء المقترح</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-[#FAF9FB] hover:bg-white border border-[#D000A8]/20 text-[#4A4A4A] hover:text-[#68005F] transition-all cursor-pointer shrink-0"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Control Strip & What-if Scenario Modifiers */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-2xl bg-[#FAF9FB] border border-[#D000A8]/20">
        
        {/* Tenant Filter (4 cols) */}
        <div className="md:col-span-4 space-y-1.5 min-w-0">
          <label className="text-xs font-bold text-[#68005F] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
            <span>نطاق العميل / التعاقد:</span>
          </label>
          <select
            value={selectedTenantId}
            onChange={(e) => setSelectedTenantId(e.target.value)}
            className="w-full max-w-full bg-white border border-[#D000A8]/25 rounded-xl p-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#68005F] cursor-pointer truncate"
          >
            <option value="all">كافة التعاقدات النشطة ({tenants.filter(t => t.contractStatus === 'active').length} منشآت متعاقدة)</option>
            {tenants.map(t => (
              <option key={t.id} value={t.id}>
                {t.nameAr} ({t.dailyMeals?.toLocaleString()} وجبة/يوم)
              </option>
            ))}
          </select>
        </div>

        {/* What-If Slider (5 cols) */}
        <div className="md:col-span-5 space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <label className="font-bold text-[#68005F] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#68005F]" />
              <span>محاكي سيناريوهات التوسع (What-If Simulation):</span>
            </label>
            <span className="font-mono font-bold text-[#68005F] bg-white px-2 py-0.5 rounded border border-[#D000A8]/25">
              {volumeMultiplier === 1.0 ? 'حجم التعاقد الحالي (100%)' : `${Math.round(volumeMultiplier * 100)}% (${volumeMultiplier > 1 ? '+' : ''}${Math.round((volumeMultiplier - 1) * 100)}%)`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[#4A4A4A] font-mono">-20%</span>
            <input
              type="range"
              min="0.8"
              max="1.5"
              step="0.05"
              value={volumeMultiplier}
              onChange={(e) => setVolumeMultiplier(parseFloat(e.target.value))}
              className="flex-1 accent-[#68005F] cursor-pointer"
            />
            <span className="text-[10px] text-[#4A4A4A] font-mono">+50%</span>
            <button
              onClick={() => setVolumeMultiplier(1.0)}
              className="text-[10px] text-[#68005F] hover:text-[#9B0087] font-bold underline cursor-pointer"
            >
              إعادة تعيين
            </button>
          </div>
        </div>

        {/* Safety Buffer Stock Selector (3 cols) */}
        <div className="md:col-span-3 space-y-1.5">
          <label className="text-xs font-bold text-[#68005F] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>رصيد الأمان الاستراتيجي (Safety Buffer):</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[7, 14, 30].map(days => (
              <button
                key={days}
                onClick={() => setSafetyBufferDays(days)}
                className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                  safetyBufferDays === days
                    ? 'basit-glass-btn-primary text-white border-[#68005F] shadow-sm'
                    : 'bg-white text-[#111111] border-[#D000A8]/20 hover:border-[#68005F]/50'
                }`}
              >
                {days} يوماً
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* KPI Highlights Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        {/* KPI 1: Monthly Meals */}
        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>إجمالي الوجبات الشهرية</span>
            <Calendar className="w-3.5 h-3.5 text-[#68005F]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#68005F] font-mono">
            {monthlyTotalMeals.toLocaleString()}
          </div>
          <div className="text-[10px] text-[#9B0087] font-bold">
            {effectiveDailyMeals.toLocaleString()} وجبة / يوم
          </div>
        </div>

        {/* KPI 2: Meat & Beef */}
        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/25 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>لحوم بلدية ومفروم</span>
            <Scale className="w-3.5 h-3.5 text-[#68005F]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#68005F] font-mono">
            {currentMonthForecast.meatTons} <span className="text-xs font-normal">طن</span>
          </div>
          <div className="text-[10px] text-[#4A4A4A]">
            أمان {bufferSafetyStock.meat} طن ({safetyBufferDays} يوم)
          </div>
        </div>

        {/* KPI 3: Poultry */}
        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/25 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>دواجن وفيليه طازج</span>
            <Boxes className="w-3.5 h-3.5 text-[#68005F]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#68005F] font-mono">
            {currentMonthForecast.poultryTons} <span className="text-xs font-normal">طن</span>
          </div>
          <div className="text-[10px] text-[#4A4A4A]">
            أمان {bufferSafetyStock.poultry} طن ({safetyBufferDays} يوم)
          </div>
        </div>

        {/* KPI 4: Rice & Grains */}
        <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>أرز بسمتي ومصري</span>
            <Package className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700 font-mono">
            {currentMonthForecast.riceTons} <span className="text-xs font-normal">طن</span>
          </div>
          <div className="text-[10px] text-[#4A4A4A]">
            أمان {bufferSafetyStock.rice} طن ({safetyBufferDays} يوم)
          </div>
        </div>

        {/* KPI 5: Fresh Veg */}
        <div className="p-4 rounded-2xl bg-white border border-teal-200 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>خضروات المحاصيل</span>
            <Layers className="w-3.5 h-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-teal-700 font-mono">
            {currentMonthForecast.vegetablesTons} <span className="text-xs font-normal">طن</span>
          </div>
          <div className="text-[10px] text-[#4A4A4A]">
            توريد أسبوعي مباشر
          </div>
        </div>

        {/* KPI 6: Total Estimated Procurement Budget */}
        <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/25 shadow-2xs space-y-1">
          <div className="text-[11px] text-[#111111] font-bold flex items-center justify-between">
            <span>موازنة الشراء التقديرية</span>
            <DollarSign className="w-3.5 h-3.5 text-[#68005F]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-[#68005F] font-mono">
            {currentMonthForecast.costTotalMillions} <span className="text-xs font-normal">م.ج</span>
          </div>
          <div className="text-[10px] text-emerald-700 flex items-center gap-1 font-bold">
            <ArrowDownRight className="w-3 h-3" />
            <span>وفر 12% شراء جملة</span>
          </div>
        </div>

      </div>

      {/* Main Interactive Recharts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: 6-Month Predictive Trajectory Chart (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#D000A8]/20 shadow-2xs rounded-3xl p-5 sm:p-6 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D000A8]/15 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#68005F]" />
                <h3 className="text-sm font-black text-[#68005F]">
                  منحنى استهلاك الخامات للأشهر الستة القادمة (نوفمبر 2026 — أبريل 2027)
                </h3>
              </div>
              <p className="text-[11px] text-[#4A4A4A] mt-0.5">
                تأثير مواسم الشتاء وشعبان وشهر رمضان المبارك 2027 على حجم التوريدات
              </p>
            </div>

            {/* Chart Type Toggle */}
            <div className="flex items-center gap-1 bg-[#FAF9FB] p-1 rounded-xl border border-[#D000A8]/20">
              <button
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  chartType === 'bar' ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                }`}
              >
                أعمدة
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  chartType === 'area' ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                }`}
              >
                مساحي
              </button>
              <button
                onClick={() => setChartType('line')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  chartType === 'line' ? 'basit-glass-btn-primary text-white' : 'text-[#111111] hover:text-[#68005F]'
                }`}
              >
                خطي
              </button>
            </div>
          </div>

          {/* Recharts Container */}
          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={monthlyForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D8E6" opacity={0.8} />
                  <XAxis dataKey="shortMonth" stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} />
                  <YAxis stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} unit=" طن" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#D000A8', borderRadius: '12px', fontSize: '12px', color: '#111111' }}
                    itemStyle={{ color: '#111111' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#111111' }} />
                  <Bar dataKey="meatTons" name={isRtl ? 'لحوم بلدية (طن)' : 'Beef (Tons)'} fill="#68005F" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="poultryTons" name={isRtl ? 'دواجن طازجة (طن)' : 'Poultry (Tons)'} fill="#D000A8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="riceTons" name={isRtl ? 'أرز وحبوب (طن)' : 'Rice (Tons)'} fill="#059669" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="vegetablesTons" name={isRtl ? 'خضروات طازجة (طن)' : 'Vegetables (Tons)'} fill="#0D9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : chartType === 'area' ? (
                <AreaChart data={monthlyForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D8E6" opacity={0.8} />
                  <XAxis dataKey="shortMonth" stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} />
                  <YAxis stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} unit=" طن" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#D000A8', borderRadius: '12px', fontSize: '12px', color: '#111111' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#111111' }} />
                  <Area type="monotone" dataKey="meatTons" name={isRtl ? 'لحوم (طن)' : 'Beef'} stroke="#68005F" fill="#68005F" fillOpacity={0.25} />
                  <Area type="monotone" dataKey="poultryTons" name={isRtl ? 'دواجن (طن)' : 'Poultry'} stroke="#D000A8" fill="#D000A8" fillOpacity={0.22} />
                  <Area type="monotone" dataKey="riceTons" name={isRtl ? 'أرز (طن)' : 'Rice'} stroke="#059669" fill="#059669" fillOpacity={0.25} />
                  <Area type="monotone" dataKey="vegetablesTons" name={isRtl ? 'خضروات (طن)' : 'Veg'} stroke="#0D9488" fill="#0D9488" fillOpacity={0.25} />
                </AreaChart>
              ) : (
                <LineChart data={monthlyForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2D8E6" opacity={0.8} />
                  <XAxis dataKey="shortMonth" stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} />
                  <YAxis stroke="#111111" tick={{ fontSize: 11, fill: '#111111' }} unit=" طن" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#D000A8', borderRadius: '12px', fontSize: '12px', color: '#111111' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#111111' }} />
                  <Line type="monotone" dataKey="meatTons" name={isRtl ? 'لحوم (طن)' : 'Beef'} stroke="#68005F" strokeWidth={3} dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="poultryTons" name={isRtl ? 'دواجن (طن)' : 'Poultry'} stroke="#D000A8" strokeWidth={3} dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="riceTons" name={isRtl ? 'أرز (طن)' : 'Rice'} stroke="#059669" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="vegetablesTons" name={isRtl ? 'خضروات (طن)' : 'Veg'} stroke="#0D9488" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Ramadan Alert Banner */}
          <div className="p-3.5 rounded-2xl bg-[#FAF9FB] border border-[#D000A8]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Sparkles className="w-4 h-4 text-[#68005F] shrink-0" />
              <p className="text-[#111111] leading-relaxed">
                <strong className="text-[#68005F]">ذروة شهر رمضان المبارك 2027 (مارس):</strong> يقفز استهلاك اللحوم بنسبة <strong>+40%</strong> والتمور وكراتين الإغاثة بنسبة <strong>+180%</strong>. يوصى ببدء عقود التوريد الآجلة قبل 60 يوماً.
              </p>
            </div>
            <span className="font-mono font-bold text-[#68005F] text-xs px-2.5 py-1 rounded bg-white border border-[#D000A8]/25 whitespace-nowrap">
              +55% إجمالي
            </span>
          </div>

        </div>

        {/* Right: Material Cost Breakdown Donut & Contract Share (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Material Cost Donut Chart */}
          <div className="bg-white border border-[#D000A8]/20 shadow-2xs rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-2.5">
              <h4 className="text-xs font-black text-[#68005F] flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
                <span>توزيع تكلفة الخامات للشهر الحالي:</span>
              </h4>
              <span className="text-[10px] font-mono font-bold text-[#4A4A4A]">
                {currentMonthForecast.costTotalMillions} م.ج
              </span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={materialCostBreakdown}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {materialCostBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val) => [`${Number(val ?? 0).toLocaleString()} ج.م`, 'القيمة']}
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#D000A8', borderRadius: '10px', fontSize: '11px', color: '#111111' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {materialCostBreakdown.map((m, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                  <span className="text-[#111111] font-medium truncate">{m.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Client Demand Share Card */}
          <div className="bg-white border border-[#D000A8]/20 shadow-2xs rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#D000A8]/15 pb-2.5">
              <h4 className="text-xs font-black text-[#68005F] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#68005F]" />
                <span>حصة المنشآت المتعاقدة من الاستهلاك:</span>
              </h4>
            </div>

            <div className="space-y-2.5">
              {clientVolumeBreakdown.map((client, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#111111] font-bold">{client.name}</span>
                    <span className="font-mono font-bold text-[#68005F]">{client.share}%</span>
                  </div>
                  <div className="w-full bg-[#FAF9FB] rounded-full h-2 overflow-hidden border border-[#D000A8]/15">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${client.share}%`, backgroundColor: client.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Procurement Action Center & Strategic Decision Support */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#FAF9FB] border border-[#D000A8]/25 space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="basit-icon-frame-3d w-9 h-9 rounded-xl bg-white text-[#68005F] flex items-center justify-center font-bold shrink-0">
              <ShoppingCart className="w-4 h-4 text-[#68005F]" />
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-black text-[#68005F]">
                لوحة توجيه قرارات الشراء والتوريد المباشر (Procurement Decisions)
              </h4>
              <p className="text-[11px] text-[#4A4A4A]">
                توصيات الذكاء الاصطناعي لتأمين أسعار الخامات وتحقيق أقصى وفر مالي
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 whitespace-nowrap">
            محدث آلياً وفق العقود المعتمدة
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          {/* Action 1: Bulk Meat Contract */}
          <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#68005F]">تعاقد اللحوم الربع سنوي</span>
              <span className="text-[10px] text-emerald-700 font-mono font-bold whitespace-nowrap">وفر متوقع 85,000 ج.م</span>
            </div>
            <p className="text-[11px] text-[#111111] leading-relaxed">
              تثبيت سعر توريد {Number((currentMonthForecast.meatTons * 3).toFixed(2))} طن لحوم مع مجازر العاشر من رمضان المعتمدة لـ 3 أشهر يقي من تقلبات الأسعار.
            </p>
            <button
              onClick={handleGeneratePurchaseOrder}
              className="w-full py-2 px-3 basit-glass-btn-primary text-white font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-white" />
              <span>إعداد مسودة التعاقد المسبق</span>
            </button>
          </div>

          {/* Action 2: Direct Produce from Siwa & Farms */}
          <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#68005F]">توريد الحاصلات والتمور مباشرة</span>
              <span className="text-[10px] text-emerald-700 font-mono font-bold whitespace-nowrap">وفر وسيط 18%</span>
            </div>
            <p className="text-[11px] text-[#111111] leading-relaxed">
              شحن مباشر لـ {currentMonthForecast.vegetablesTons} طن خضروات وتمور من مزارع النيل الأخضر والواحات يضمن صفر هوامش وسطاء وجودة طازجة 100%.
            </p>
            <button
              onClick={() => onShowToast('تم اعتماد خطة التوريد المباشر من مزارع الشركة')}
              className="w-full py-2 px-3 bg-white hover:bg-[#FAF9FB] text-[#68005F] font-bold rounded-lg border border-[#D000A8]/30 flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <Truck className="w-3.5 h-3.5 text-[#68005F]" />
              <span>جدولة أسطول الشحن المبرد</span>
            </button>
          </div>

          {/* Action 3: Packaging & Stock Buffer */}
          <div className="p-4 rounded-2xl bg-white border border-[#D000A8]/20 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#68005F]">طلبية التعبئة الحرارية</span>
              <span className="text-[10px] text-[#9B0087] font-mono font-bold whitespace-nowrap">
                {currentMonthForecast.packagingThousands} ألف طبق
              </span>
            </div>
            <p className="text-[11px] text-[#111111] leading-relaxed">
              تأمين رصيد العلب الحرارية ذات الشعار الدائري الوطني لمصانع الأسمنت والمستشفيات يكفي لـ {safetyBufferDays} يوماً مقدماً.
            </p>
            <button
              onClick={() => onShowToast('تم جدولة تسليم العبوات الحرارية للمطابخ المركزية الثلاثة')}
              className="w-full py-2 px-3 bg-white hover:bg-[#FAF9FB] text-[#68005F] font-bold rounded-lg border border-[#D000A8]/30 flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <Boxes className="w-3.5 h-3.5 text-[#68005F]" />
              <span>تأكيد طلب التعبئة والتغليف</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
