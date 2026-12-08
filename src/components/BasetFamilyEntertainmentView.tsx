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
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  BASIT_CARD_FRONT_ASSET,
  BASIT_CARD_BACK_ASSET,
  BASET_ENTERTAINMENT_HERO_ASSET,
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
  onRefreshCardStatus: () => Promise<void>;
  onToast: (msg: string) => void;
}

function render3DCategoryIcon(kind: EntertainmentIconKind) {
  switch (kind) {
    case 'circus':
      return <Ticket className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'cinema':
      return <Film className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'screens':
      return <Gamepad2 className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'resort':
      return <Palmtree className="w-4.5 h-4.5 text-[#52B714]" strokeWidth={2.2} />;
    case 'spa':
      return <Sparkles className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'salt':
      return <Gem className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'trips':
      return <Compass className="w-4.5 h-4.5 text-[#F59E0B]" strokeWidth={2.2} />;
    case 'chalets':
      return <Waves className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
  }
}

export const BasetFamilyEntertainmentView: React.FC<BasetFamilyEntertainmentViewProps> = ({
  lang,
  cardActivated,
  cardLoading,
  card,
  onNavigateTab,
  onBackHome,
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
          ? 'يلزم تفعيل كارت باسط أولاً للاستفادة من خصم 10%.'
          : 'Activate your BASIT Card first for 10% off.'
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
        onToast(resp.messageAr || (isRtl ? 'تعذر إرسال الطلب.' : 'Booking request failed.'));
        return;
      }
      await onRefreshCardStatus();
      setBookingNotes('');
      setSelectedCategory(null);
      onToast(
        resp.messageAr ||
          (isRtl
            ? `تم تسجيل طلب "${cat.titleAr}" بخصم 10% بنجاح.`
            : `Benefit submitted for ${cat.titleEn}.`)
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 pb-3">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_family_entertainment"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
      />

      {/* Compact Destination Hero Banner */}
      <section className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] border border-[#ECECF2] text-white shadow-sm">
        <div className="relative h-[96px] w-full overflow-hidden bg-[#F9F9FB]">
          <img
            src={BASET_ENTERTAINMENT_HERO_ASSET}
            alt={isRtl ? 'الترفيه والرحلات والحفلات' : 'BASIT Leisure & Parties'}
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(233,30,121,0.85),rgba(233,30,121,0.2))]" />
        </div>

        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0 flex-1">
            <h1 className="text-base font-bold text-white leading-tight">
              {isRtl ? 'الحفلات والرحلات والترفيه العائلي' : 'Parties, Trips & Family Leisure'}
            </h1>
            <p className="text-[11px] text-white/90 leading-snug">
              {isRtl
                ? 'خصم 10% عبر 8 وجهات ترفيهية ومناسبات خاصة'
                : '10% savings across 8 leisure & trip perks'}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <div className="w-12 rounded-md overflow-hidden border border-white/70 bg-white shadow-sm">
              <img
                src={BASIT_CARD_FRONT_ASSET}
                alt="كارت باسط — الوجه الأمامي"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="w-12 rounded-md overflow-hidden border border-white/70 bg-white shadow-sm">
              <img
                src={BASIT_CARD_BACK_ASSET}
                alt="كارت باسط — الوجه الخلفي"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: 'all' as const, ar: 'الكل (8)', en: 'All (8)' },
          { id: 'approved_partner' as const, ar: 'خصم فوري 10%', en: 'Instant 10%' },
          { id: 'contract_tier' as const, ar: 'حجوزات تعاقدية', en: 'Contract Tiers' },
        ].map((pill) => {
          const active = filterMode === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterMode(pill.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                active
                  ? 'bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white shadow-xs'
                  : 'bg-white dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2]'
              }`}
            >
              {isRtl ? pill.ar : pill.en}
            </button>
          );
        })}
      </div>

      {/* Compact Card Parties & Celebrations Banner */}
      <div className="rounded-[18px] bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-white leading-snug">
            {isRtl ? 'حفلات ومناسبات الكارت (خصم 10%)' : 'Cardholder Parties (10% Off)'}
          </div>
          <div className="text-[10.5px] text-white/90 truncate">
            {isRtl ? 'أفراح، أعياد ميلاد وبوفيهات مفتوحة' : 'Weddings, birthdays & buffets'}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent('basit:open-catering-modal', { detail: 'events_conference_quote' })
            )
          }
          className="min-h-[38px] px-3 rounded-xl bg-white text-[#E91E79] text-[11px] font-bold shrink-0 cursor-pointer shadow-xs"
        >
          {isRtl ? 'حجز حفلة' : 'Book Party'}
        </button>
      </div>

      {/* Compact 2-Column Geometry for All 8 Leisure Categories */}
      <div className="grid grid-cols-2 gap-2.5">
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className="group text-start rounded-[18px] overflow-hidden bg-white dark:bg-[#1F1F24] border border-[#ECECF2] hover:border-[#FF4D8D] shadow-xs flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98]"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F9F9FB] dark:bg-[#1F1F24]">
                <img
                  src={cat.imageUrl}
                  alt={isRtl ? cat.titleAr : cat.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(26,5,46,0.45),transparent)]" />
                <div className="absolute bottom-1.5 start-1.5 w-7 h-7 rounded-lg bg-white border border-[#ECECF2] shadow-sm flex items-center justify-center">
                  {render3DCategoryIcon(cat.iconKind)}
                </div>
                <span className="absolute top-1.5 end-1.5 px-2 py-0.5 rounded-full bg-[#1F1F24]/85 text-white text-[9px] font-bold">
                  {cardActivated
                    ? isRtl ? 'خصم 10%' : '10% ON'
                    : isRtl ? 'ميزة الكارت' : 'Card Perk'}
                </span>
              </div>

              <div className="px-2.5 pt-2 pb-1 space-y-0.5">
                <h2 className="text-xs font-bold text-[#1F1F24] dark:text-[#FFFFFF] leading-snug line-clamp-1">
                  {isRtl ? cat.titleAr : cat.titleEn}
                </h2>
                <p className="text-[10px] font-medium text-[#5C5C66] dark:text-[#F9F9FB]/80 line-clamp-1">
                  {isRtl ? cat.partnerAr : cat.partnerEn}
                </p>
              </div>
            </div>

            <div className="px-2 pb-2 pt-0.5">
              <div className="w-full py-1 px-2 rounded-lg bg-[#FFF3F8] dark:bg-[#2A1B28] border border-[#FFB3CE]/50 text-[10px] font-bold text-[#E91E79] dark:text-[#FF4D8D] text-center leading-tight line-clamp-1">
                {isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Category Detail & Booking Modal */}
      {selectedCategory && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1F24]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[24px] bg-white dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border border-[#ECECF2] shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FFF3F8] border border-[#FFB3CE]/60 flex items-center justify-center shrink-0">
                  {render3DCategoryIcon(selectedCategory.iconKind)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#1F1F24] dark:text-white leading-snug">
                    {isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#E91E79] leading-snug">
                    {isRtl ? selectedCategory.partnerAr : selectedCategory.partnerEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-[#1F1F24] dark:text-white" />
              </button>
            </div>

            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#ECECF2]">
              <img
                src={selectedCategory.imageUrl}
                alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#E91E79]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{isRtl ? selectedCategory.locationAr : selectedCategory.locationEn}</span>
            </div>

            <p className="text-xs text-[#5C5C66] dark:text-[#F9F9FB]/90 leading-relaxed">
              {isRtl ? selectedCategory.summaryAr : selectedCategory.summaryEn}
            </p>

            <div className="rounded-2xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#E91E79]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRtl ? 'شروط الاستفادة:' : 'Terms:'}</span>
              </div>
              <p className="text-[11px] text-[#5C5C66] dark:text-[#F9F9FB]/85 leading-relaxed">
                {isRtl ? selectedCategory.termsAr : selectedCategory.termsEn}
              </p>
            </div>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  {isRtl ? 'عدد الأفراد / التاريخ المقترح' : 'Guests & Date (Optional)'}
                </label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder={isRtl ? 'مثال: 4 أفراد — الجمعة' : 'e.g. 4 guests — Friday'}
                  className="min-h-[42px] w-full px-3 rounded-xl bg-[#F9F9FB] dark:bg-[#2A1B28] border border-[#ECECF2] text-xs focus:outline-none"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleReserveCategory(selectedCategory)}
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? isRtl ? 'جاري التسجيل...' : 'Submitting...'
                    : isRtl ? 'تأكيد الاستفادة بخصم 10%' : 'Claim 10% Benefit'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  onNavigateTab('baset_card');
                }}
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Lock className="w-4 h-4" />
                <span>{isRtl ? 'فعّل كارت باسط أولاً' : 'Activate Card First'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
