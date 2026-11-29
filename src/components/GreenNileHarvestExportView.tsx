import React from 'react';
import { ArrowRight } from 'lucide-react';

interface GreenNileHarvestExportViewProps {
  isRtl: boolean;
  onShowToast: (msg: string) => void;
  onBackHome: () => void;
}

const GNH_OFFICIAL_LOGO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png';

const GNH_POSTER_SRC =
  '/assets/aistudio/Gemini_Generated_Image_35gwij35gwij35gw_da57140f.jpg';

const GNH_PACKAGING_CATALOG = [
  {
    id: 'gnh-strawberry',
    titleAr: 'فراولة مصرية تصدير',
    titleEn: 'Egyptian Export Strawberries',
    image: '/assets/aistudio/image_e211acb4.png',
  },
  {
    id: 'gnh-grapes',
    titleAr: 'عنب مصري تصدير',
    titleEn: 'Egyptian Export Grapes',
    image: '/assets/aistudio/Gemini_Generated_Image_u3s430u3s430u3s4_0e092ebb.jpg',
  },
  {
    id: 'gnh-watermelon',
    titleAr: 'بطيخ مصري تصدير',
    titleEn: 'Egyptian Export Watermelon',
    image: '/assets/aistudio/Gemini_Generated_Image_7wpk7i7wpk7i7wpk_1e177e4b.jpg',
  },
  {
    id: 'gnh-banana',
    titleAr: 'موز مصري تصدير',
    titleEn: 'Egyptian Export Bananas',
    image: '/assets/aistudio/image_97173bfc.png',
  },
  {
    id: 'gnh-corn',
    titleAr: 'ذرة مصرية تصدير',
    titleEn: 'Egyptian Export Corn',
    image: '/assets/aistudio/Gemini_Generated_Image_vqv7srvqv7srvqv7_80520a68.jpg',
  },
  {
    id: 'gnh-citrus',
    titleAr: 'برتقال وموالح مصرية تصدير',
    titleEn: 'Egyptian Export Citrus',
    image: '/assets/aistudio/Gemini_Generated_Image_jtb9e7jtb9e7jtb9_53f0d71c.jpg',
  },
  {
    id: 'gnh-broccoli',
    titleAr: 'بروكلي مصري تصدير',
    titleEn: 'Egyptian Export Broccoli',
    image: '/assets/aistudio/image_78b228a6.png',
  },
  {
    id: 'gnh-chili',
    titleAr: 'فلفل مصري تصدير',
    titleEn: 'Egyptian Export Chili',
    image: '/assets/aistudio/Gemini_Generated_Image_7jqblc7jqblc7jqb_2722c240.jpg',
  },
  {
    id: 'gnh-lineup',
    titleAr: 'عبوات حصاد النيل الأخضر',
    titleEn: 'Green Nile Harvest Packaging',
    image: '/assets/aistudio/Gemini_Generated_Image_dsvdspdsvdspdsvd_4a49afbc.jpg',
  },
];

export const GreenNileHarvestExportView: React.FC<GreenNileHarvestExportViewProps> = ({
  isRtl,
  onShowToast,
  onBackHome,
}) => {
  return (
    <div className="space-y-5 pb-20" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Official GNH Header with Red Corner Ribbon */}
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#064E3B,#047857,#022C22)] text-white p-5 shadow-xl border border-amber-400/50">
        {/* Crisp Red Corner Ribbon */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-4 ${
            isRtl ? '-left-9 -rotate-45' : '-right-9 rotate-45'
          } w-36 py-1 bg-[#DC2626] text-white text-[11px] font-black text-center tracking-wide shadow-md border-y border-white/30`}
        >
          {isRtl ? 'قريباً' : 'SOON'}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} />
              <span>{isRtl ? 'العودة' : 'Back'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-20 h-20 rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center border-2 border-amber-400 overflow-hidden">
              <img
                src={GNH_OFFICIAL_LOGO_SRC}
                alt="Green Nile Harvest"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <span className="inline-block px-3 py-0.5 rounded-sm bg-[#DC2626] text-white text-[11px] font-black shadow-xs">
                {isRtl ? 'التصدير قريباً' : 'Export Coming Soon'}
              </span>
              <h1 className="text-base sm:text-lg font-black text-amber-300 leading-snug">
                {isRtl
                  ? 'الوطنية اللوجيستية لتصدير الحاصلات الزراعية المصرية'
                  : 'National Logistics for Egyptian Agricultural Export'}
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Official National Project Poster (Eng. Mostafa Shaban Elhelaly) */}
      <section className="rounded-3xl overflow-hidden bg-white dark:bg-[#1A052E] border-2 border-amber-400/60 shadow-lg">
        <div className="bg-black">
          <img
            src={GNH_POSTER_SRC}
            alt={isRtl ? 'مهندس مصطفى شعبان الهلالي' : 'Eng. Mostafa Shaban Elhelaly'}
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="px-4 py-3 flex items-center justify-between gap-2 bg-[linear-gradient(135deg,#064E3B,#022C22)] text-white">
          <span className="text-xs sm:text-sm font-black text-amber-300">
            {isRtl ? 'المهندس / مصطفى شعبان الهلالي' : 'Eng. Mostafa Shaban Elhelaly'}
          </span>
          <span className="px-2.5 py-0.5 rounded-sm bg-[#DC2626] text-white text-[10px] font-black">
            {isRtl ? 'قريباً' : 'Soon'}
          </span>
        </div>
      </section>

      {/* Branded GNH Packaging Showcase — Clean Crop Name + Red Ribbon Only */}
      <section className="grid grid-cols-2 gap-3">
        {GNH_PACKAGING_CATALOG.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onShowToast(
                isRtl
                  ? `${item.titleAr} — قريباً للتصدير`
                  : `${item.titleEn} — Export Coming Soon`
              )
            }
            className="group relative bg-white dark:bg-[#1A052E] rounded-2xl overflow-hidden shadow-sm border border-emerald-500/25 flex flex-col text-start cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F5FA] dark:bg-[#140F1F]">
              <img
                src={item.image}
                alt={isRtl ? item.titleAr : item.titleEn}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {/* Crisp Red Corner Ribbon */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-3 ${
                  isRtl ? '-left-8 -rotate-45' : '-right-8 rotate-45'
                } w-28 py-0.5 bg-[#DC2626] text-white text-[10px] font-black text-center shadow-md border-y border-white/30`}
              >
                {isRtl ? 'قريباً' : 'SOON'}
              </div>
            </div>

            <div className="px-3 py-2.5">
              <div className="text-xs font-black text-[#240046] dark:text-white leading-snug line-clamp-2">
                {isRtl ? item.titleAr : item.titleEn}
              </div>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
};
