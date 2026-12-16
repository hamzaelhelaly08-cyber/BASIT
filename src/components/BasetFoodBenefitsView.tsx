import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  Lock,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  FOOD_BENEFIT_OFFERS,
  type BasetFoodOfferItem,
} from '../data/basetBenefitsData';
import {
  redeemBasetOffer,
  type BasetCardRecord,
} from '../services/basetBenefitsService';
import {
  BasetBenefitsHeaderNav,
  type BasetProgramTab,
} from './BasetBenefitsHeaderNav';
import type { Phase1CartItem } from './Phase1CartDrawer';
import offerGamingPopcornImg from '../assets/images/offer_gaming_popcorn_1797107221733.jpg';
import offerCircusCinemaImg from '../assets/images/offer_circus_cinema_1797107221387.jpg';
import offerThemeParkImg from '../assets/images/offer_theme_park_rollercoaster_1797107221731.jpg';

interface BasetFoodBenefitsViewProps {
  lang: LanguageCode;
  currencyLabel: string;
  cardActivated: boolean;
  cardLoading: boolean;
  card: BasetCardRecord | null;
  onNavigateTab: (tab: BasetProgramTab) => void;
  onBackHome: () => void;
  onOpenAccount?: () => void;
  onRefreshCardStatus: () => Promise<void>;
  onAddToCart?: (item: Omit<Phase1CartItem, 'quantity'>) => void;
  onToast: (msg: string) => void;
}

type OfferFilterTab = 'all' | 'discounts' | 'surprises';

interface FeaturedVisualOffer {
  id: string;
  category: 'discounts' | 'surprises';
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  partnerAr: string;
  partnerEn: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
}

const FEATURED_VISUAL_OFFERS: FeaturedVisualOffer[] = [
  {
    id: 'offer_gaming_recharge',
    category: 'discounts',
    badgeAr: 'خصم حتى',
    badgeEn: 'Up to',
    titleAr: 'على ألعاب وبطاقات شحن',
    titleEn: 'On Games & Top-Up Cards',
    partnerAr: 'عالم الألعاب والسينما · كارت باسط',
    partnerEn: 'Gaming & Cinema Lounge · BASIT Card',
    descriptionAr:
      'استمتع بخصم فوري حتى 10% على باقات الألعاب وبطاقات الشحن وبوب كورن السينما عند إبراز كارت باسط المفعّل.',
    descriptionEn:
      'Enjoy instant up to 10% savings on gaming arenas, digital recharge cards, and cinema snacks with your active BASIT Card.',
    image: offerGamingPopcornImg,
  },
  {
    id: 'offer_circus_cinema',
    category: 'discounts',
    badgeAr: 'خصم حتى',
    badgeEn: 'Up to',
    titleAr: 'على السيرك والسينما',
    titleEn: 'On Circus & Cinema',
    partnerAr: 'السيرك الكبير وسينمات مدينتي والعاشر',
    partnerEn: 'Grand Circus & Partner Cinemas',
    descriptionAr:
      'تذاكر مخفضة للعروض الحية بالسيرك وأحدث أفلام السينما لجميع أفراد الأسرة بخصم يصل إلى 10%.',
    descriptionEn:
      'Discounted tickets for live family circus shows and blockbuster movies up to 10% off for cardholders.',
    image: offerCircusCinemaImg,
  },
  {
    id: 'offer_park_egypt',
    category: 'surprises',
    badgeAr: 'خصم حتى',
    badgeEn: 'Up to',
    titleAr: 'على بارك إيجيبت',
    titleEn: 'On Park Egypt Rides',
    partnerAr: 'بارك إيجيبت والمدن الترفيهية',
    partnerEn: 'Park Egypt & Theme Parks',
    descriptionAr:
      'مغامرات الملاهي والألعاب الحماسية والأنشطة العائلية المفتوحة بخصم خاص لحاملي كارت المزايا.',
    descriptionEn:
      'Full theme park rides and family outdoor attractions with exclusive BASIT Card discounts.',
    image: offerThemeParkImg,
  },
];

export const BasetFoodBenefitsView: React.FC<BasetFoodBenefitsViewProps> = ({
  lang,
  currencyLabel: _currencyLabel,
  cardActivated,
  cardLoading,
  card,
  onNavigateTab,
  onBackHome,
  onOpenAccount,
  onRefreshCardStatus,
  onAddToCart: _onAddToCart,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const CtaArrow = isRtl ? ArrowLeft : ArrowRight;

  const [filterTab, setFilterTab] = useState<OfferFilterTab>('all');
  const [selectedFeatured, setSelectedFeatured] = useState<FeaturedVisualOffer | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<BasetFoodOfferItem | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [claimNote, setClaimNote] = useState('');

  const visibleFeatured = useMemo(() => {
    if (filterTab === 'all') return FEATURED_VISUAL_OFFERS;
    return FEATURED_VISUAL_OFFERS.filter((o) => o.category === filterTab);
  }, [filterTab]);

  const handleClaimFeatured = async (offer: FeaturedVisualOffer) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط أولاً لتطبيق الخصم والحجز.'
          : 'Activate your BASIT Card first to book with this discount.'
      );
      setSelectedFeatured(null);
      onNavigateTab('baset_card');
      return;
    }
    setSubmittingId(offer.id);
    try {
      const resp = await redeemBasetOffer({
        destination: 'family_entertainment',
        offerId: offer.id,
        offerTitle: isRtl ? offer.titleAr : offer.titleEn,
        partnerName: isRtl ? offer.partnerAr : offer.partnerEn,
        notes: claimNote.trim(),
      });
      if (!resp.ok) {
        if (resp.requiresActivation) onNavigateTab('baset_card');
        onToast(resp.messageAr || (isRtl ? 'تعذر إرسال الحجز.' : 'Could not apply offer.'));
        return;
      }
      await onRefreshCardStatus();
      setClaimNote('');
      setSelectedFeatured(null);
      onToast(
        resp.messageAr ||
          (isRtl ? `تم تأكيد حجز العرض "${offer.titleAr}" بنجاح.` : `Booked "${offer.titleEn}".`)
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const handleClaimFoodOffer = async (offer: BasetFoodOfferItem) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط العائلي أولاً لتطبيق مزايا الكارت المعتمدة.'
          : 'Please activate your BASET Family Card first to unlock member benefits.'
      );
      setSelectedOffer(null);
      onNavigateTab('baset_card');
      return;
    }

    setSubmittingId(offer.id);
    try {
      const resp = await redeemBasetOffer({
        destination: 'food_meal_benefits',
        offerId: offer.id,
        offerTitle: isRtl ? offer.titleAr : offer.titleEn,
        partnerName: isRtl ? offer.partnerBrandAr : offer.partnerBrandEn,
        notes: claimNote.trim(),
      });

      if (!resp.ok) {
        if (resp.requiresActivation) {
          onNavigateTab('baset_card');
        }
        onToast(resp.messageAr || (isRtl ? 'تعذر تسجيل الطلب.' : 'Could not apply offer.'));
        return;
      }

      await onRefreshCardStatus();
      setClaimNote('');
      setSelectedOffer(null);
      onToast(
        resp.messageAr ||
          (isRtl
            ? `تم تطبيق ميزة الكارت وحجز عرض "${offer.titleAr}" بنجاح.`
            : `Card benefit applied to "${offer.titleEn}".`)
      );
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-3.5 pb-4">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_food_benefits"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
        onOpenAccount={onOpenAccount}
      />

      {/* PHONE 2 HEADER BANNER: "العروض الحالية" */}
      <section
        data-no-islamic
        className="rounded-[24px] bg-[linear-gradient(135deg,#FF3BCF_0%,#D000A8_48%,#750068_100%)] border border-[#FFD966] px-3.5 py-3 text-white shadow-[0_10px_28px_-6px_rgba(255,59,207,0.52)] flex items-center justify-between gap-2"
      >
        <button
          type="button"
          onClick={onBackHome}
          aria-label={isRtl ? 'الرجوع' : 'Back'}
          className="w-9 h-9 rounded-full bg-[#38003C]/65 hover:bg-[#38003C] border border-[#F5B335]/60 flex items-center justify-center cursor-pointer"
        >
          <BackIcon className="w-5 h-5 text-white" />
        </button>

        <h1 className="text-base font-black tracking-tight text-white">
          {isRtl ? 'العروض الحالية' : 'Current Offers'}
        </h1>

        <button
          type="button"
          onClick={() =>
            onToast(
              isRtl
                ? `متاح ${FEATURED_VISUAL_OFFERS.length + FOOD_BENEFIT_OFFERS.length} عروض ومزايا فعالة لحاملي كارت باسط.`
                : `${FEATURED_VISUAL_OFFERS.length + FOOD_BENEFIT_OFFERS.length} active offers available.`
            )
          }
          aria-label={isRtl ? 'تنبيهات العروض' : 'Offer Alerts'}
          className="relative w-9 h-9 rounded-full bg-[#38003C]/65 hover:bg-[#38003C] border border-[#F5B335]/60 flex items-center justify-center cursor-pointer"
        >
          <Bell className="w-4.5 h-4.5 text-[#FFD966]" />
          <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#FFD966]" />
        </button>
      </section>

      {/* PHONE 2 FILTER TABS: كل العروض | خصومات | مفاجآت */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'all', ar: 'كل العروض', en: 'All Offers' },
            { id: 'discounts', ar: 'خصومات', en: 'Discounts' },
            { id: 'surprises', ar: 'مفاجآت', en: 'Surprises' },
          ] as const
        ).map((tab) => {
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`min-h-[40px] rounded-full text-xs font-black transition-all cursor-pointer ${
                active
                  ? 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] text-white border border-[#FFD966] shadow-[0_6px_16px_-4px_rgba(255,59,207,0.55)]'
                  : 'bg-[#4A004F] text-[#FFD966] border border-[#F5B335]/55 hover:border-[#FFD966]'
              }`}
            >
              {isRtl ? tab.ar : tab.en}
            </button>
          );
        })}
      </div>

      {/* PHONE 2 FEATURED OFFER PHOTO CARDS */}
      <div className="space-y-4">
        {visibleFeatured.map((offer) => (
          <article
            key={offer.id}
            data-no-islamic
            className="relative pb-4"
          >
            <div className="relative rounded-[24px] overflow-hidden border-2 border-[#FFD966]/85 shadow-[0_14px_32px_-8px_rgba(208,0,168,0.42)] bg-[#250027]">
              <img
                src={offer.image}
                alt={isRtl ? offer.titleAr : offer.titleEn}
                loading="eager"
                decoding="async"
                className="w-full aspect-[16/9] object-cover"
              />

              {/* Bottom Dark Contrast Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,rgba(37,0,39,0.90)_100%)]"
              />

              {/* Neon Pink 10% Badge on Start/Right Side */}
              <div className="absolute top-3 start-3 px-3.5 py-2 rounded-2xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-[0_8px_20px_rgba(255,59,207,0.55)] text-center leading-none">
                <div className="text-[10px] font-black text-white/95 mb-0.5">
                  {isRtl ? offer.badgeAr : offer.badgeEn}
                </div>
                <div className="text-xl font-black text-[#FFD966] tracking-tight">10%</div>
              </div>

              {/* Offer Caption over Dark Scrim */}
              <div className="absolute inset-x-4 bottom-5 text-center">
                <h2 className="text-[15px] font-black text-white drop-shadow-md">
                  {isRtl ? offer.titleAr : offer.titleEn}
                </h2>
              </div>
            </div>

            {/* Overlapping Centered Neon CTA Button: "احجز الآن" */}
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <button
                type="button"
                onClick={() => setSelectedFeatured(offer)}
                className="min-h-[38px] px-6 py-1.5 rounded-full bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border-2 border-[#FFD966] text-white text-xs font-black flex items-center gap-1.5 shadow-[0_8px_20px_-3px_rgba(255,59,207,0.65)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                <span>{isRtl ? 'احجز الآن' : 'Book Now'}</span>
                <span className="w-4 h-4 rounded-full bg-white text-[#D000A8] flex items-center justify-center">
                  <CtaArrow className="w-2.5 h-2.5" strokeWidth={3} />
                </span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* SEASONAL PANTRY & SURPRISES (Visible on "كل العروض" & "مفاجآت") */}
      {filterTab !== 'discounts' && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black text-[#FFD966] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FFD966]" />
              <span>
                {isRtl ? 'مفاجآت وهدايا السلع الغذائية والتمور' : 'Pantry & Seasonal Gift Surprises'}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {FOOD_BENEFIT_OFFERS.map((offer) => (
              <article
                key={offer.id}
                className="rounded-[18px] basit-royale-card p-0 overflow-hidden border border-[#F5B335]/55 shadow-xs flex items-stretch"
              >
                <div className="relative w-28 sm:w-32 min-h-[104px] overflow-hidden bg-[#260422] shrink-0">
                  <img
                    src={offer.primaryImage}
                    alt={isRtl ? offer.titleAr : offer.titleEn}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-full bg-[#D000A8] border border-[#FFD966]/70 text-white text-[9px] font-black">
                    -{offer.discountPct}%
                  </span>
                </div>

                <div className="min-w-0 flex-1 p-3 flex flex-col justify-between gap-1.5">
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-black text-[#FFD966] truncate">
                      {isRtl ? offer.partnerBrandAr : offer.partnerBrandEn}
                    </div>
                    <h3 className="text-xs font-black text-white leading-snug line-clamp-2">
                      {isRtl ? offer.titleAr : offer.titleEn}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOffer(offer)}
                    className="self-start min-h-[32px] px-3.5 py-1 rounded-full bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] border border-[#FFD966]/75 text-white text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{isRtl ? 'مشاهدة العرض' : 'View Offer'}</span>
                    <CtaArrow className="w-3 h-3" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Modal for Featured Offer Booking */}
      {selectedFeatured && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedFeatured(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] rounded-[26px] basit-royale-card text-white border-2 border-[#FFD966] shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-black text-[#FFD966]">
                  {isRtl ? selectedFeatured.partnerAr : selectedFeatured.partnerEn}
                </div>
                <h3 className="text-base font-black text-white">
                  {isRtl ? selectedFeatured.titleAr : selectedFeatured.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeatured(null)}
                className="w-9 h-9 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#F5B335]/70 aspect-[16/9]">
              <img
                src={selectedFeatured.image}
                alt={isRtl ? selectedFeatured.titleAr : selectedFeatured.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs text-white/90 leading-relaxed">
              {isRtl ? selectedFeatured.descriptionAr : selectedFeatured.descriptionEn}
            </p>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                  {isRtl ? 'تاريخ أو تفاصيل الحجز (اختياري)' : 'Preferred Date / Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder={isRtl ? 'مثال: حجز عائلي يوم الجمعة' : 'e.g. Friday family booking'}
                  className="min-h-[42px] w-full px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white text-xs focus:outline-none"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submittingId === selectedFeatured.id}
                onClick={() => void handleClaimFeatured(selectedFeatured)}
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4 text-[#FFD966]" />
                <span>
                  {submittingId === selectedFeatured.id
                    ? isRtl ? 'جاري التأكيد...' : 'Confirming...'
                    : isRtl ? 'تأكيد الحجز بالكارت' : 'Confirm Booking with Card'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedFeatured(null);
                  onNavigateTab('baset_card');
                }}
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Lock className="w-4 h-4 text-[#FFD966]" />
                <span>{isRtl ? 'فعّل كارت المزايا أولاً' : 'Activate Membership Card First'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal for Pantry / Food Offers */}
      {selectedOffer && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedOffer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[28px] basit-royale-card text-white border-2 border-[#FFD966] shadow-2xl p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-black text-[#FFD966]">
                  {isRtl ? selectedOffer.partnerBrandAr : selectedOffer.partnerBrandEn}
                </div>
                <h3 className="text-lg font-black text-white leading-snug">
                  {isRtl ? selectedOffer.titleAr : selectedOffer.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                aria-label={isRtl ? 'إغلاق تفاصيل العرض' : 'Close offer modal'}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-[#FFD966] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#F5B335]/60">
              <img
                src={selectedOffer.primaryImage}
                alt={isRtl ? selectedOffer.titleAr : selectedOffer.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 p-3.5 space-y-2">
              <div className="text-xs font-black text-[#FFD966]">
                {isRtl ? 'محتويات العرض المعتمدة:' : 'Included Package Details:'}
              </div>
              <ul className="space-y-1.5 text-xs text-white/95">
                {(isRtl ? selectedOffer.contentsAr : selectedOffer.contentsEn).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FFD966] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#FFD966] mb-1">
                  {isRtl ? 'ملاحظات التوصيل أو الفرع (اختياري)' : 'Delivery Note (Optional)'}
                </label>
                <input
                  type="text"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder={isRtl ? 'مثال: تسليم العاشر من رمضان' : 'e.g. 10th of Ramadan delivery'}
                  className="min-h-[44px] w-full px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/60 text-white text-xs focus:outline-none"
                />
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              {cardActivated ? (
                <button
                  type="button"
                  disabled={submittingId === selectedOffer.id}
                  onClick={() => void handleClaimFoodOffer(selectedOffer)}
                  className="min-h-[48px] w-full rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                >
                  <ShoppingCart className="w-4 h-4 text-[#FFD966]" />
                  <span>
                    {submittingId === selectedOffer.id
                      ? isRtl ? 'جاري تسجيل العرض...' : 'Applying Benefit...'
                      : isRtl ? 'تأكيد طلب العرض بالكارت' : 'Confirm Offer with Card'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOffer(null);
                    onNavigateTab('baset_card');
                  }}
                  className="min-h-[48px] w-full rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Lock className="w-4 h-4 text-[#FFD966]" />
                  <span>{isRtl ? 'فعّل كارت باسط الآن' : 'Activate BASET Card Now'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
