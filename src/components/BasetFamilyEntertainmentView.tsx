import React, { useMemo, useState } from 'react';
import {
  Ticket,
  Film,
  Gamepad2,
  Palmtree,
  Sparkles,
  Gem,
  Compass,
  Waves,
  MapPin,
  ShieldCheck,
  Lock,
  CheckCircle2,
  X,
  ExternalLink,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  BASET_ENTERTAINMENT_HERO_ASSET,
  BASET_FAMILY_CARD_ASSET,
  FAMILY_ENTERTAINMENT_CATEGORIES,
  type EntertainmentIconKind,
  type FamilyEntertainmentCategoryItem,
} from '../data/basetBenefitsData';
import {
  redeemBasetOffer,
  type BasetCardRecord,
} from '../services/basetBenefitsService';
import {
  BasetBenefitsHeaderNav,
  type BasetProgramTab,
} from './BasetBenefitsHeaderNav';

interface BasetFamilyEntertainmentViewProps {
  lang: LanguageCode;
  cardActivated: boolean;
  cardLoading: boolean;
  card: BasetCardRecord | null;
  onNavigateTab: (tab: BasetProgramTab) => void;
  onBackHome: () => void;
  onOpenLegacyEntertainmentPortal: () => void;
  onRefreshCardStatus: () => Promise<void>;
  onToast: (msg: string) => void;
}

function render3DCategoryIcon(kind: EntertainmentIconKind) {
  switch (kind) {
    case 'circus':
      return <Ticket className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'cinema':
      return <Film className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'screens':
      return <Gamepad2 className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'resort':
      return <Palmtree className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'spa':
      return <Sparkles className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'salt':
      return <Gem className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'trips':
      return <Compass className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
    case 'chalets':
      return <Waves className="w-5 h-5 text-[#2A1459]" strokeWidth={2.2} />;
  }
}

export const BasetFamilyEntertainmentView: React.FC<BasetFamilyEntertainmentViewProps> = ({
  lang,
  cardActivated,
  cardLoading,
  card,
  onNavigateTab,
  onBackHome,
  onOpenLegacyEntertainmentPortal,
  onRefreshCardStatus,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const [filterMode, setFilterMode] = useState<'all' | 'approved_partner' | 'contract_tier'>('all');
  const [selectedCategory, setSelectedCategory] = useState<FamilyEntertainmentCategoryItem | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visibleCategories = useMemo(() => {
    if (filterMode === 'all') return FAMILY_ENTERTAINMENT_CATEGORIES;
    return FAMILY_ENTERTAINMENT_CATEGORIES.filter((c) => c.agreementStatus === filterMode);
  }, [filterMode]);

  const handleReserveCategory = async (cat: FamilyEntertainmentCategoryItem) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط العائلي أولاً للاستفادة من خصم 10% العائلي.'
          : 'Activate your BASET Family Card first to claim this 10% leisure perk.'
      );
      setSelectedCategory(null);
      onNavigateTab('baset_card');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await redeemBasetOffer({
        destination: 'family_entertainment',
        offerId: cat.id,
        offerTitle: isRtl ? cat.titleAr : cat.titleEn,
        partnerName: isRtl ? cat.partnerAr : cat.partnerEn,
        notes: bookingNotes.trim(),
      });
      if (!resp.ok) {
        if (resp.requiresActivation) onNavigateTab('baset_card');
        onToast(resp.messageAr || (isRtl ? 'تعذر إرسال طلب الحجز.' : 'Booking request failed.'));
        return;
      }
      await onRefreshCardStatus();
      setBookingNotes('');
      setSelectedCategory(null);
      onToast(
        resp.messageAr ||
          (isRtl
            ? `تم تسجيل طلب الاستفادة لوجهة "${cat.titleAr}" بخصم 10% بنجاح.`
            : `Leisure benefit request submitted for ${cat.titleEn}.`)
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-10">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_family_entertainment"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
      />

      {/* Destination 2 Hero Banner */}
      <section className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,#FF4D8D,#E63975)] border border-[#ECECF2] text-[#FFFFFF] shadow-md">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F9F9FB]">
          <img
            src={BASET_ENTERTAINMENT_HERO_ASSET}
            alt={isRtl ? 'باسط بسطناها على عيلتك' : 'BASET Family Entertainment Benefits'}
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(26,5,46,0.85),transparent,transparent)]" />
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#1F1F24] text-[10px] font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isRtl ? 'الترفيه والحياة العائلية' : 'Family Lifestyle & Leisure'}</span>
            </div>

            <h1 className="text-xl font-black text-[#FFFFFF] leading-tight">
              {isRtl ? 'باسط بسطناها على عيلتك' : 'BASET Made It Joyful for Your Family'}
            </h1>
            <p className="text-xs font-medium text-[#F9F9FB]/90 leading-relaxed">
              {isRtl
                ? 'فعّل كارت باسط واستمتع بمزايا وخصومات عائلية عبر 8 وجهات ترفيهية وسياحية مستقلة.'
                : 'Activate your BASET Card and unlock verified family discounts across 8 dedicated leisure & resort categories.'}
            </p>
          </div>

          <div className="w-20 shrink-0 rounded-xl overflow-hidden border border-[#ECECF2] bg-[#F9F9FB] shadow-lg">
            <img
              src={BASET_FAMILY_CARD_ASSET}
              alt="بطاقة باسط الرسمية المعتمدة"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Agreement Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
        {[
          { id: 'all' as const, ar: 'كل الوجهات (8)', en: 'All 8 Categories' },
          { id: 'approved_partner' as const, ar: 'شركاء خصم فوري', en: 'Instant 10% Partners' },
          { id: 'contract_tier' as const, ar: 'حجوزات تعاقدية', en: 'Contract Reservations' },
        ].map((pill) => {
          const active = filterMode === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterMode(pill.id)}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-[11px] font-black cursor-pointer transition-all ${
                active
                  ? 'bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#FFFFFF] shadow-xs border border-[#ECECF2]'
                  : 'bg-[rgba(255,255,255,0.95)] dark:bg-[#1F1F24] text-[#6E6E77] dark:text-[#F9F9FB] border border-[#ECECF2] hover:border-[#FF4D8D]'
              }`}
            >
              {isRtl ? pill.ar : pill.en}
            </button>
          );
        })}
      </div>

      {/* All 8 Separate Leisure Categories Grid on Crisp Milky Cream */}
      <div className="grid grid-cols-2 gap-3">
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className="group text-start rounded-[20px] overflow-hidden bg-[rgba(255,255,255,0.95)] dark:bg-[#1F1F24] border border-[#ECECF2] hover:border-[#FF4D8D] shadow-xs flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98]"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFFFFF] dark:bg-[#1F1F24]">
                <img
                  src={cat.imageUrl}
                  alt={isRtl ? cat.titleAr : cat.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(26,5,46,0.6),transparent,transparent)]" />
                <div className="absolute bottom-2 start-2 w-8 h-8 rounded-xl bg-[#FFFFFF] border border-[#ECECF2] shadow-sm flex items-center justify-center">
                  {render3DCategoryIcon(cat.iconKind)}
                </div>
                <span className="absolute top-2 end-2 px-2 py-0.5 rounded-full bg-[#1F1F24]/90 border border-[#ECECF2] text-[#FF4D8D] text-[9px] font-black">
                  {cardActivated
                    ? isRtl ? 'خصم 10%' : '10% ON'
                    : isRtl ? 'ميزة عائلية' : 'Family Perk'}
                </span>
              </div>

              <div className="p-2.5 space-y-0.5">
                <h2 className="text-xs font-black text-[#1F1F24] dark:text-[#FFFFFF] leading-snug line-clamp-2">
                  {isRtl ? cat.titleAr : cat.titleEn}
                </h2>
                <p className="text-[10px] font-bold text-[#6E6E77] dark:text-[#F9F9FB]/80 line-clamp-1">
                  {isRtl ? cat.partnerAr : cat.partnerEn}
                </p>
              </div>
            </div>

            <div className="px-2.5 pb-2.5 pt-1">
              <div className="w-full py-1.5 px-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] text-[10px] font-black text-[#FF4D8D] dark:text-[#FF4D8D] text-center leading-snug">
                {isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Bridge to Full Contracted Partners */}
      <div className="rounded-[22px] bg-[rgba(255,255,255,0.95)] dark:bg-[#1F1F24] border border-[#ECECF2] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="space-y-0.5 min-w-0 flex-1">
          <div className="text-xs font-black text-[#FF4D8D] dark:text-[#FF4D8D]">
            {isRtl ? 'بوابة الحجوزات التعاقدية وسجل الطلبات' : 'Contracted Partner Bookings & History'}
          </div>
          <p className="text-[11px] text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-snug">
            {isRtl
              ? 'استعرض اتفاقيات الشركاء المنشورة لحظياً وقدّم طلبات حجز المجموعات والجهات.'
              : 'Browse live approved partner agreements & manage group bookings.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenLegacyEntertainmentPortal}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#FFFFFF] text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 border border-[#ECECF2]"
        >
          <span>{isRtl ? 'سجل الشركاء والحجوزات' : 'Partners Portal'}</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#FF4D8D]" />
        </button>
      </div>

      {/* Category Agreement & Booking Modal on Milky Cream */}
      {selectedCategory && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1F24]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[28px] bg-[#FFFFFF] dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] shadow-2xl p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] flex items-center justify-center shrink-0">
                  {render3DCategoryIcon(selectedCategory.iconKind)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-[#1F1F24] dark:text-[#FFFFFF] leading-snug">
                    {isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                  </h3>
                  <p className="text-[11px] font-bold text-[#FF4D8D] dark:text-[#FF4D8D] leading-snug">
                    {isRtl ? selectedCategory.partnerAr : selectedCategory.partnerEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-[#1F1F24] dark:text-[#F9F9FB]" />
              </button>
            </div>

            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#ECECF2] bg-[#FFFFFF]">
              <img
                src={selectedCategory.imageUrl}
                alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF4D8D] dark:text-[#FF4D8D]">
              <MapPin className="w-4 h-4 text-[#FF4D8D] shrink-0" />
              <span>{isRtl ? selectedCategory.locationAr : selectedCategory.locationEn}</span>
            </div>

            <p className="text-xs text-[#6E6E77] dark:text-[#F9F9FB]/90 leading-relaxed">
              {isRtl ? selectedCategory.summaryAr : selectedCategory.summaryEn}
            </p>

            <div className="rounded-2xl bg-[rgba(255,255,255,0.95)] dark:bg-[#1F1F24] border border-[#ECECF2] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FF4D8D] dark:text-[#FF4D8D]">
                <CheckCircle2 className="w-4 h-4 text-[#FF4D8D]" />
                <span>{isRtl ? 'شروط الاستفادة المعتمدة:' : 'Verified Partner Terms:'}</span>
              </div>
              <p className="text-[11px] text-[#6E6E77] dark:text-[#F9F9FB]/85 leading-relaxed">
                {isRtl ? selectedCategory.termsAr : selectedCategory.termsEn}
              </p>
            </div>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#1F1F24] dark:text-[#F9F9FB] mb-1">
                  {isRtl ? 'عدد الأفراد / التاريخ المقترح (اختياري)' : 'Guests & Preferred Date (Optional)'}
                </label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder={isRtl ? 'مثال: 4 أفراد — الجمعة القادمة' : 'e.g. 4 family members — Next Friday'}
                  className="min-h-[44px] w-full px-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1F1F24] border border-[#ECECF2] text-xs text-[#1F1F24] dark:text-[#FFFFFF] focus:outline-none"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleReserveCategory(selectedCategory)}
                className="min-h-[48px] w-full rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#1F1F24] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? isRtl ? 'جاري التسجيل...' : 'Submitting...'
                    : isRtl ? 'تأكيد الاستفادة بخصم 10% بالكارت' : 'Claim 10% Family Benefit'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  onNavigateTab('baset_card');
                }}
                className="min-h-[48px] w-full rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E63975)] text-[#1F1F24] text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {isRtl ? 'فعّل كارت باسط أولاً لفتح الخصم' : 'Activate BASET Card First'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
