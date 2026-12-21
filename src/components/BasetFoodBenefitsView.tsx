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
  BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
  FOOD_BENEFIT_OFFERS,
  FRIDAY_EXCLUSIVE_OFFER_META,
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
  isCardAspect?: boolean;
}

const FEATURED_VISUAL_OFFERS: FeaturedVisualOffer[] = [
  {
    id: FRIDAY_EXCLUSIVE_OFFER_META.id,
    category: 'discounts',
    badgeAr: 'كل يوم جمعة · عرض حصري',
    badgeEn: 'Every Friday · Exclusive',
    titleAr: 'عرض باسط الحصري: تمر الوادي + عسل بالمكسرات + زعفران إيراني',
    titleEn: 'Friday Exclusive: El-Wadi Dates + Honey with Nuts + Iranian Saffron',
    partnerAr: 'تصفح العروض كل يوم جمعة · الوطنية اللوجستية',
    partnerEn: 'Every Friday Showcase · National Logistics Export',
    descriptionAr:
      'عرض حصري في جميع الفعاليات كل يوم جمعة للعاملين والمتعاقدين مع الوطنية اللوجستية لتصدير الحاصلات الزراعية: تمر الوادي 700 جم، عسل طبيعي نقي بالمكسرات 450 جم، وزعفران إيراني 100%.',
    descriptionEn:
      'Every Friday exclusive event bundle for National Logistics contracted staff & members: 700g El-Wadi dates, 450g pure nut honey, and 100% Iranian saffron.',
    image: BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
  },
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
    <div className="space-y-6 pb-8 text-[#111111]">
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

      {/* CLEAN BORDERLESS TOP BAR: "العروض الحالية" */}
      <section
        data-no-islamic
        className="px-1 py-1 text-[#111111] flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={onBackHome}
          aria-label={isRtl ? 'الرجوع' : 'Back'}
          className="basit-bento-card w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
        >
          <BackIcon className="w-4.5 h-4.5 text-[#68005F]" />
        </button>

        <h1 className="text-lg font-black tracking-tight text-[#68005F]">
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
          className="basit-bento-card relative w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer"
        >
          <Bell className="w-4.5 h-4.5 text-[#68005F]" />
          <span className="absolute top-2.5 end-2.5 w-2 h-2 rounded-full bg-[#D000A8]" />
        </button>
      </section>

      {/* FILTER SEGMENTED CONTROL: كل العروض | خصومات | مفاجآت */}
      <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-white shadow-[0_8px_24px_-12px_rgba(74,0,79,0.12)]">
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
              className={`min-h-[42px] rounded-xl text-xs font-black transition-all cursor-pointer ${
                active
                  ? 'basit-glass-btn-primary text-white shadow-xs'
                  : 'bg-transparent text-[#111111] hover:bg-[#FAF9F6]'
              }`}
            >
              {isRtl ? tab.ar : tab.en}
            </button>
          );
        })}
      </div>

      {/* FEATURED OFFER FULL-BLEED BENTO CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleFeatured.map((offer, idx) => (
          <article
            key={offer.id}
            data-no-islamic
            className={`space-y-3 ${idx === 0 ? 'md:col-span-2' : ''}`}
          >
            <div
              onClick={() => setSelectedFeatured(offer)}
              className={`relative w-full overflow-hidden rounded-[26px] shadow-[0_18px_38px_-14px_rgba(74,0,79,0.26)] cursor-pointer group active:scale-[0.99] transition-transform ${
                offer.isCardAspect ? 'aspect-[1.62/1] bg-[#38003C]' : idx === 0 ? 'aspect-[16/9]' : 'aspect-[16/10]'
              }`}
            >
              <img
                src={offer.image}
                alt={isRtl ? offer.titleAr : offer.titleEn}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 ${
                  offer.isCardAspect ? 'scale-[1.03]' : ''
                }`}
              />
            </div>

            <div className="px-1 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-[#D000A8]">
                  <span>
                    {offer.badgeAr.includes('40%') || offer.badgeAr.includes('85')
                      ? isRtl
                        ? offer.badgeAr
                        : offer.badgeEn
                      : isRtl
                        ? `${offer.badgeAr} 10%`
                        : `${offer.badgeEn} 10%`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate text-[#68005F]">
                    {isRtl ? offer.partnerAr : offer.partnerEn}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-black text-[#111111] leading-snug">
                  {isRtl ? offer.titleAr : offer.titleEn}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeatured(offer)}
                className="min-h-[42px] px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span>{isRtl ? 'احجز الآن' : 'Book Now'}</span>
                <CtaArrow className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* SEASONAL PANTRY & SURPRISES — FULL-BLEED BENTO CAROUSEL/GRID */}
      {filterTab !== 'discounts' && (
        <section className="space-y-4 pt-3 border-t border-[#68005F]/8">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm sm:text-base font-black text-[#68005F] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D000A8]" />
              <span>
                {isRtl ? 'مفاجآت وهدايا السلع الغذائية والتمور' : 'Pantry & Seasonal Gift Surprises'}
              </span>
            </h2>
          </div>

          <div className="-mx-4 sm:mx-0 px-4 sm:px-0 flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto md:overflow-visible pb-2 snap-x snap-mandatory scrollbar-none touch-pan-x">
            {FOOD_BENEFIT_OFFERS.map((offer) => (
              <article
                key={offer.id}
                onClick={() => setSelectedOffer(offer)}
                className="basit-bento-card w-[76vw] max-w-[300px] md:w-full md:max-w-none shrink-0 snap-start overflow-hidden flex flex-col cursor-pointer group"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-white">
                  <img
                    src={offer.primaryImage}
                    alt={isRtl ? offer.titleAr : offer.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
                    <div className="text-[10.5px] font-black text-[#FFD966]">
                      -{offer.discountPct}% · {isRtl ? offer.partnerBrandAr : offer.partnerBrandEn}
                    </div>
                    <h3 className="text-sm font-black text-white leading-snug line-clamp-2">
                      {isRtl ? offer.titleAr : offer.titleEn}
                    </h3>
                  </div>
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
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedFeatured(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] rounded-[26px] bg-white text-[#111111] border-2 border-[#D000A8]/40 shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-black text-[#9B0087]">
                  {isRtl ? selectedFeatured.partnerAr : selectedFeatured.partnerEn}
                </div>
                <h3 className="text-base font-black text-[#68005F]">
                  {isRtl ? selectedFeatured.titleAr : selectedFeatured.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeatured(null)}
                className="basit-icon-frame-3d w-9 h-9 text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-2xl overflow-hidden border border-[#D000A8]/25 ${
                selectedFeatured.isCardAspect ? 'aspect-[1.62/1] bg-[#38003C]' : 'aspect-[16/9]'
              }`}
            >
              <img
                src={selectedFeatured.image}
                alt={isRtl ? selectedFeatured.titleAr : selectedFeatured.titleEn}
                className={`w-full h-full object-cover object-center ${
                  selectedFeatured.isCardAspect ? 'scale-[1.03]' : ''
                }`}
              />
            </div>

            <p className="text-xs text-[#111111] leading-relaxed">
              {isRtl ? selectedFeatured.descriptionAr : selectedFeatured.descriptionEn}
            </p>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#68005F] mb-1">
                  {isRtl ? 'تاريخ أو تفاصيل الحجز (اختياري)' : 'Preferred Date / Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder={isRtl ? 'مثال: حجز عائلي يوم الجمعة' : 'e.g. Friday family booking'}
                  className="min-h-[42px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] placeholder:text-[#737373] text-xs focus:outline-none focus:border-[#D000A8]"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submittingId === selectedFeatured.id}
                onClick={() => void handleClaimFeatured(selectedFeatured)}
                className="min-h-[44px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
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
                className="min-h-[44px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Lock className="w-4 h-4" />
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
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedOffer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[28px] bg-white text-[#111111] border-2 border-[#D000A8]/40 shadow-2xl p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-black text-[#9B0087]">
                  {isRtl ? selectedOffer.partnerBrandAr : selectedOffer.partnerBrandEn}
                </div>
                <h3 className="text-lg font-black text-[#68005F] leading-snug">
                  {isRtl ? selectedOffer.titleAr : selectedOffer.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                aria-label={isRtl ? 'إغلاق تفاصيل العرض' : 'Close offer modal'}
                className="basit-icon-frame-3d min-h-[40px] min-w-[40px] text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#D000A8]/25">
              <img
                src={selectedOffer.primaryImage}
                alt={isRtl ? selectedOffer.titleAr : selectedOffer.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 p-3.5 space-y-2">
              <div className="text-xs font-black text-[#68005F]">
                {isRtl ? 'محتويات العرض المعتمدة:' : 'Included Package Details:'}
              </div>
              <ul className="space-y-1.5 text-xs text-[#111111]">
                {(isRtl ? selectedOffer.contentsAr : selectedOffer.contentsEn).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#68005F] mb-1">
                  {isRtl ? 'ملاحظات التوصيل أو الفرع (اختياري)' : 'Delivery Note (Optional)'}
                </label>
                <input
                  type="text"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder={isRtl ? 'مثال: تسليم العاشر من رمضان' : 'e.g. 10th of Ramadan delivery'}
                  className="min-h-[44px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] placeholder:text-[#737373] text-xs focus:outline-none focus:border-[#D000A8]"
                />
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              {cardActivated ? (
                <button
                  type="button"
                  disabled={submittingId === selectedOffer.id}
                  onClick={() => void handleClaimFoodOffer(selectedOffer)}
                  className="min-h-[46px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                >
                  <ShoppingCart className="w-4 h-4" />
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
                  className="min-h-[46px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Lock className="w-4 h-4" />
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
