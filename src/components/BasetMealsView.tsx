import React, { useState } from 'react';
import {
  HeartHandshake,
  ShieldAlert,
  Siren,
  ArrowRight,
  ArrowLeft,
  Phone,
  Building2,
  CheckCircle2,
  Truck,
  PackageCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { VODAFONE_CASH_NUMBER, type LanguageCode } from '../data/phase1Data';
import { CHARITY_CARAVAN_CARTONS_IMG } from '../data/visitorWorldData';
import { CharityGoodDeedsView } from './CharityGoodDeedsView';

type BasetMealCategory = 'charity' | 'relief' | 'emergency';

interface BasetMealsViewProps {
  lang: LanguageCode;
  user: User | null;
  onRequireSignIn: () => void;
  onOpenEmergencyModal: () => void;
  onOpenReliefQuoteModal: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

export const BasetMealsView: React.FC<BasetMealsViewProps> = ({
  lang,
  user,
  onRequireSignIn,
  onOpenEmergencyModal,
  onOpenReliefQuoteModal,
  onBackHome,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [activeCategory, setActiveCategory] = useState<BasetMealCategory>('charity');

  const categories: {
    id: BasetMealCategory;
    titleAr: string;
    titleEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'charity',
      titleAr: 'أعمال الخير',
      titleEn: 'Charity Deeds',
      icon: HeartHandshake,
    },
    {
      id: 'relief',
      titleAr: 'الإغاثة والكوارث',
      titleEn: 'Disaster Relief',
      icon: ShieldAlert,
    },
    {
      id: 'emergency',
      titleAr: 'الوجبات الطارئة',
      titleEn: 'Emergency Meals',
      icon: Siren,
    },
  ];

  return (
    <div className="space-y-4 pb-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] text-xs font-black text-[#1F1F24] dark:text-white cursor-pointer shadow-xs"
        >
          <BackIcon className="w-4 h-4 text-[#E91E79]" />
          <span>{isRtl ? 'الرئيسية' : 'Home'}</span>
        </button>

        <span className="text-xs font-black text-[#E91E79] dark:text-[#FF4D8D]">
          {isRtl ? 'وجبات باسط — 3 مسارات إنسانية وعاجلة' : 'BASIT Meals — 3 Core Tracks'}
        </span>
      </div>

      {/* Strictly 3 Categories Switcher */}
      <div
        role="tablist"
        aria-label={isRtl ? 'فئات وجبات باسط الثلاث' : 'Three BASIT Meal Categories'}
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] shadow-xs"
      >
        {categories.map((cat) => {
          const Icon = cat.icon;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-[54px] px-1.5 py-2 rounded-xl text-[11px] font-black flex flex-col items-center justify-center gap-1 text-center leading-tight cursor-pointer transition-all ${
                active
                  ? cat.id === 'emergency'
                    ? 'bg-[#DC2626] text-white shadow-sm'
                    : 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white shadow-sm'
                  : 'text-[#1F1F24] dark:text-[#F9F9FB] hover:bg-[#F9F9FB] dark:hover:bg-[#2A1B28]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-white' : cat.id === 'emergency' ? 'text-[#DC2626]' : 'text-[#E91E79]'
                }`}
              />
              <span>{isRtl ? cat.titleAr : cat.titleEn}</span>
            </button>
          );
        })}
      </div>

      {/* Category 1: أعمال الخير */}
      {activeCategory === 'charity' && (
        <CharityGoodDeedsView
          lang={lang}
          user={user}
          initiatives={[]}
          myContributions={[]}
          onRequireSignIn={onRequireSignIn}
          onBackHome={onBackHome}
          onToast={onToast}
        />
      )}

      {/* Category 2: وجبات الإغاثة والكوارث */}
      {activeCategory === 'relief' && (
        <div className="space-y-4">
          <section className="rounded-3xl bg-[linear-gradient(135deg,#1F1F24,#331630,#E91E79)] text-white p-5 space-y-3 shadow-lg">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-[10px] font-black">
              <ShieldAlert className="w-3.5 h-3.5 text-white" />
              <span>{isRtl ? 'المسار الثاني — وجبات الإغاثة والكوارث' : 'Humanitarian & Disaster Relief'}</span>
            </div>
            <h1 className="text-xl font-black text-white leading-snug">
              {isRtl ? 'قوافل الإغاثة والكوارث والتعبئة الميدانية' : 'Disaster Relief & Rapid Food Convoys'}
            </h1>
            <p className="text-xs text-white/90 leading-relaxed">
              {isRtl
                ? 'تجهيز وتعبئة إمدادات الإغاثة الجافة والوجبات المعقمة لحالات الكوارث والأزمات بالتنسيق مع الهلال الأحمر المصري.'
                : 'Rapid deployment of dry food supplies and sealed emergency rations with the Egyptian Red Crescent.'}
            </p>
          </section>

          <div className="rounded-3xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] overflow-hidden shadow-xs">
            <div className="aspect-[16/9] w-full bg-[#1F1F24] overflow-hidden">
              <img
                src={CHARITY_CARAVAN_CARTONS_IMG}
                alt={isRtl ? 'قافلة الإغاثة والكوارث' : 'Disaster Relief Convoy'}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 space-y-3">
              <h2 className="text-sm font-black text-[#1F1F24] dark:text-white">
                {isRtl ? 'مواصفات قوافل الإغاثة المعتمدة' : 'Relief Convoy Specifications'}
              </h2>
              <ul className="space-y-2 text-xs font-semibold text-[#1F1F24] dark:text-[#F9F9FB]">
                <li className="flex items-start gap-2">
                  <PackageCheck className="w-4 h-4 text-[#52B714] shrink-0 mt-0.5" />
                  <span>
                    {isRtl
                      ? 'عبوات إغاثة مغلفة ومقاومة للرطوبة جاهزة للشحن البري الفوري.'
                      : 'Moisture-resistant sealed food packs ready for immediate dispatch.'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#E91E79] shrink-0 mt-0.5" />
                  <span>
                    {isRtl
                      ? 'سلاسل توريد من المطابخ المركزية في بدر والعاشر من رمضان ومدينة نصر والشيخ زايد.'
                      : 'Supplied across our 5 certified central kitchens.'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-[#E91E79] shrink-0 mt-0.5" />
                  <span>
                    {isRtl
                      ? 'حساب جمعية الهلال الأحمر المصري (مصرف أبوظبي الإسلامي): 200000584581'
                      : 'Egyptian Red Crescent ADIB Account: 200000584581'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-[#E91E79] shrink-0 mt-0.5" />
                  <span>
                    {isRtl ? 'فودافون كاش للتنسيق السريع: ' : 'Vodafone Cash: '}
                    <span dir="ltr" className="font-mono font-black">{VODAFONE_CASH_NUMBER}</span>
                  </span>
                </li>
              </ul>

              <button
                type="button"
                onClick={onOpenReliefQuoteModal}
                className="w-full min-h-[46px] rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <ShieldAlert className="w-4 h-4 text-white" />
                <span>{isRtl ? 'تنسيق قافلة إغاثة للجمعيات والشركات' : 'Coordinate Relief Convoy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category 3: الوجبات الطارئة */}
      {activeCategory === 'emergency' && (
        <div className="space-y-4">
          <section className="rounded-3xl bg-[linear-gradient(135deg,#DC2626,#991B1B)] text-white p-5 space-y-3 shadow-lg">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-[10px] font-black">
              <Siren className="w-3.5 h-3.5 text-white" />
              <span>{isRtl ? 'المسار الثالث — استجابة طوارئ 24/7' : 'Emergency Catering 24/7'}</span>
            </div>
            <h1 className="text-xl font-black text-white leading-snug">
              {isRtl ? 'الوجبات الطارئة والتغطية الفورية لجميع المحافظات' : '24/7 Emergency Meal Dispatch Nationwide'}
            </h1>
            <p className="text-xs text-white/90 leading-relaxed">
              {isRtl
                ? 'خدمة إنقاذ فورية للمصانع والشركات والمستشفيات والمواقع البترولية عند تعثر المورد الحالي أو في حالات الطوارئ التشغيلية.'
                : 'Rapid replacement meal dispatch for factories, corporate sites, hospitals & oil rigs during supply disruptions.'}
            </p>
          </section>

          <div className="rounded-3xl bg-white dark:bg-[#1F1F24] border border-[#ECECF2] p-4 space-y-3.5 shadow-xs">
            <h2 className="text-sm font-black text-[#1F1F24] dark:text-white">
              {isRtl ? 'ماذا تشمل تغطية الطوارئ؟' : 'What Emergency Coverage Includes'}
            </h2>
            <ul className="space-y-2 text-xs font-semibold text-[#1F1F24] dark:text-[#F9F9FB]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#52B714] shrink-0 mt-0.5" />
                <span>
                  {isRtl
                    ? 'تحرك لوجستي خلال ساعات من أقرب مطبخ مركزي معتمد (5 مطابخ تغطي الجمهورية).'
                    : 'Dispatch within hours from the nearest certified central kitchen.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#52B714] shrink-0 mt-0.5" />
                <span>
                  {isRtl
                    ? 'وجبات ساخنة في عبوات حرارية جاهزة للورديات من 50 إلى 5,000+ وجبة.'
                    : 'Hot thermal-sealed meals from 50 to 5,000+ portions.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#52B714] shrink-0 mt-0.5" />
                <span>
                  {isRtl
                    ? 'تغطية شاملة لمواقع البريمة والبترول والأطراف دون توقف.'
                    : 'Full coverage for petroleum rigs & remote border sites.'}
                </span>
              </li>
            </ul>

            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="w-full min-h-[48px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Siren className="w-4 h-4 text-white" />
              <span>{isRtl ? 'تسجيل طلب وجبات طارئة فوري الآن' : 'Dispatch Emergency Meals Now'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
