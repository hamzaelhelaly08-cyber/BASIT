import React from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  PHASE1_SECTORS,
  type AppRoute,
  type BasitSectorDefinition,
} from '../../data/phase1Sectors';
import { SectorIcon } from './SectorIcon';
import { SectorMediaImage } from './SectorMediaImage';
import { REAL_ICON_IMAGES } from '../../data/realisticIcons';

interface HomeScreenViewProps {
  onNavigate: (route: AppRoute) => void;
}

export const HomeScreenView: React.FC<HomeScreenViewProps> = ({
  onNavigate,
}) => {
  const heroSector = PHASE1_SECTORS[1]; // BASIT BUSINESS catering showcase
  const cardSector = PHASE1_SECTORS[2]; // BASIT CARD

  return (
    <div className="space-y-7 pb-6">
      {/* 1. Primary Focal Hero Showcase (Untinted photo on top + crisp white caption below) */}
      <section aria-label="الواجهة الرئيسية لمنصة باسط">
        <div className="rounded-3xl overflow-hidden bg-white border border-[#D000A8]/25 shadow-sm">
          <div className="relative h-52 sm:h-64 w-full bg-[#FAF9F6] overflow-hidden">
            <img
              src={heroSector.imageUrl}
              alt="خدمات الإعاشة والضيافة من الشركة الوطنية اللوجستية"
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 sm:p-7 bg-white space-y-2.5">
            <p className="text-xs font-extrabold text-[#68005F]">
              الشركة الوطنية اللوجستية
            </p>
            <h2 className="text-xl sm:text-2xl font-black leading-snug text-[#68005F]">
              منظومة BASIT | باسط للخدمات المتكاملة
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#111111] leading-relaxed max-w-2xl">
              منظومة متعهدي الإعاشة والكاترينج لربط المطابخ المركزية على مستوى
              الجمهورية بتعاقدات العملاء والمصانع والشركات.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('sectors')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl basit-glass-btn-primary text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>استعراض القطاعات الستة</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. All 6 Sectors Navigation Grid */}
      <section aria-labelledby="home-sectors-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="home-sectors-heading"
              className="text-lg sm:text-xl font-black text-[#68005F]"
            >
              قطاعات منصة باسط
            </h2>
            <p className="text-xs font-medium text-[#111111]">
              اختر القطاع للدخول إلى صفحته المستقلة
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sectors')}
            className="min-h-[44px] px-3 text-xs font-extrabold text-[#68005F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            عرض الكل
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PHASE1_SECTORS.map((sector: BasitSectorDefinition, index: number) => (
            <button
              key={sector.id}
              type="button"
              onClick={() => onNavigate(sector.id)}
              className="group text-start rounded-2xl bg-white border border-[#D000A8]/22 shadow-sm hover:border-[#68005F] overflow-hidden flex flex-col transition-all duration-200 cursor-pointer active:scale-[0.99]"
            >
              <SectorMediaImage
                src={sector.imageUrl}
                alt={sector.imageAltAr}
                fallbackTitle={sector.titleAr}
                iconName={sector.iconName}
                aspectClass="aspect-[4/3]"
                fit={sector.id === 'card' ? 'contain' : 'cover'}
              />

              <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4A4A4A]">
                    <span className="tabular-nums">
                      {String(index + 1).padStart(2, '0')} · {sector.categoryLabelAr}
                    </span>
                    <SectorIcon
                      name={sector.iconName}
                      className="w-8 h-8"
                    />
                  </div>

                  <p className="font-latin text-[11px] font-extrabold tracking-wide text-[#68005F]">
                    {sector.codeEn}
                  </p>
                  <h3 className="text-base font-extrabold text-[#68005F] leading-snug">
                    {sector.titleAr}
                  </h3>
                  <p className="text-xs text-[#111111] leading-relaxed line-clamp-2">
                    {sector.subtitleAr}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#D000A8]/15 flex items-center justify-between text-xs font-extrabold text-[#68005F]">
                  <span>فتح صفحة القطاع</span>
                  <ArrowLeft
                    className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
                    strokeWidth={2}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured BASIT CARD Spotlight */}
      <section aria-label="بطاقة باسط المميزة">
        <div className="rounded-3xl bg-white border border-[#D000A8]/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3.5">
            <img
              src={REAL_ICON_IMAGES.basitCard}
              alt={cardSector.titleAr}
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="space-y-1">
              <p className="font-latin text-[11px] font-extrabold tracking-wide text-[#68005F]">
                {cardSector.codeEn}
              </p>
              <h3 className="text-base font-extrabold text-[#68005F]">
                {cardSector.titleAr} — مزايا حصرية للأعضاء والعائلات
              </h3>
              <p className="text-xs text-[#111111] leading-relaxed">
                {cardSector.summaryAr}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('card')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl basit-glass-btn-primary text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shrink-0 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>تصفح البطاقة</span>
            <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>
      </section>
    </div>
  );
};
