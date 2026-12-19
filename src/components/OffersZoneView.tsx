import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gift,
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
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import {
  redeemBasetOffer,
  type BasetCardRecord,
} from '../services/basetBenefitsService';
import type { ExtendedAppRoute } from './phase1/MobileHeader';
import offerGamingPopcornImg from '../assets/images/offer_gaming_popcorn_1797107221733.jpg';
import offerCircusCinemaImg from '../assets/images/offer_circus_cinema_1797107221387.jpg';
import offerThemeParkImg from '../assets/images/offer_theme_park_rollercoaster_1797107221731.jpg';

interface OffersZoneViewProps {
  lang: LanguageCode;
  cardActivated: boolean;
  card: BasetCardRecord | null;
  onNavigate: (route: ExtendedAppRoute) => void;
  onOpenCardTab: () => void;
  onEnableFridayReminder?: () => void;
  onRefreshCardStatus: () => Promise<void>;
  onToast: (msg: string) => void;
}

type OffersZoneTab = 'all' | 'friday' | 'partners' | 'seasonal';

interface PartnerOfferItem {
  id: string;
  titleAr: string;
  titleEn: string;
  partnerAr: string;
  partnerEn: string;
  badgeAr: string;
  badgeEn: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
}

const PARTNER_OFFER_ITEMS: PartnerOfferItem[] = [
  {
    id: 'offer_gaming_recharge',
    titleAr: 'خصم حتى 10% على ألعاب وبطاقات الشحن',
    titleEn: 'Up to 10% Off Games & Top-Up Cards',
    partnerAr: 'عالم الألعاب والسينما · كارت باسط',
    partnerEn: 'Gaming & Cinema Lounge · BASIT Card',
    badgeAr: 'كل جمعة وطوال الأسبوع',
    badgeEn: 'Weekly & Friday',
    descriptionAr:
      'استمتع بخصم فوري حتى 10% على باقات الألعاب وبطاقات الشحن وبوب كورن السينما عند إبراز كارت باسط المفعّل.',
    descriptionEn:
      'Instant up to 10% savings on gaming arenas, digital recharge cards, and cinema snacks with your active BASIT Card.',
    image: offerGamingPopcornImg,
  },
  {
    id: 'offer_circus_cinema',
    titleAr: 'عروض السيرك الكبير وسينمات الشركاء',
    titleEn: 'Grand Circus & Partner Cinemas Deals',
    partnerAr: 'السيرك الكبير وسينمات مدينتي والعاشر',
    partnerEn: 'Grand Circus & Partner Cinemas',
    badgeAr: 'تخفيض عائلي',
    badgeEn: 'Family Offer',
    descriptionAr:
      'تذاكر مخفضة للعروض الحية بالسيرك وأحدث أفلام السينما لجميع أفراد الأسرة بخصم يصل إلى 10%.',
    descriptionEn:
      'Discounted tickets for live family circus shows and blockbuster movies up to 10% off for cardholders.',
    image: offerCircusCinemaImg,
  },
  {
    id: 'offer_park_egypt',
    titleAr: 'مغامرات بارك إيجيبت ومدن الترفيه',
    titleEn: 'Park Egypt & Theme Park Deals',
    partnerAr: 'بارك إيجيبت والمدن الترفيهية',
    partnerEn: 'Park Egypt & Theme Parks',
    badgeAr: 'مفاجآت العائلة',
    badgeEn: 'Family Surprises',
    descriptionAr:
      'مغامرات الملاهي والألعاب الحماسية والأنشطة العائلية المفتوحة بخصم خاص لحاملي كارت باسط.',
    descriptionEn:
      'Full theme park rides and family outdoor attractions with exclusive BASIT Card discounts.',
    image: offerThemeParkImg,
  },
];

function computeNextFridayCountdown(nowMs: number) {
  const now = new Date(nowMs);
  const day = now.getDay(); // 5 = Friday
  const isFridayToday = day === 5;
  const daysUntilFriday = isFridayToday ? 0 : (5 - day + 7) % 7;

  const target = new Date(now);
  target.setDate(now.getDate() + (isFridayToday ? 7 : daysUntilFriday));
  target.setHours(9, 0, 0, 0);

  const diffMs = Math.max(0, target.getTime() - nowMs);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);

  return { isFridayToday, days, hours, minutes };
}

export const OffersZoneView: React.FC<OffersZoneViewProps> = ({
  lang,
  cardActivated,
  card,
  onNavigate,
  onOpenCardTab,
  onEnableFridayReminder,
  onRefreshCardStatus,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<OffersZoneTab>('all');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [fridayBookingOpen, setFridayBookingOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<PartnerOfferItem | null>(null);
  const [selectedFoodOffer, setSelectedFoodOffer] = useState<BasetFoodOfferItem | null>(null);
  const [claimNote, setClaimNote] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown = useMemo(() => computeNextFridayCountdown(nowMs), [nowMs]);

  const handleBookFridayExclusive = async () => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط أولاً لحجز عرض يوم الجمعة الحصري.'
          : 'Activate your BASIT Card first to reserve the Exclusive Friday Bundle.'
      );
      setFridayBookingOpen(false);
      onOpenCardTab();
      return;
    }
    setSubmittingId(FRIDAY_EXCLUSIVE_OFFER_META.id);
    try {
      const resp = await redeemBasetOffer({
        destination: 'food_meal_benefits',
        offerId: FRIDAY_EXCLUSIVE_OFFER_META.id,
        offerTitle: isRtl ? FRIDAY_EXCLUSIVE_OFFER_META.titleAr : FRIDAY_EXCLUSIVE_OFFER_META.titleEn,
        partnerName: 'الوطنية اللوجستية لتصدير الحاصلات الزراعية · باسط',
        notes: claimNote.trim() || (isRtl ? 'حجز عرض يوم الجمعة الحصري' : 'Friday Exclusive Booking'),
      });
      if (!resp.ok) {
        if (resp.requiresActivation) onOpenCardTab();
        onToast(resp.messageAr || (isRtl ? 'تعذر تسجيل حجز العرض.' : 'Could not book offer.'));
        return;
      }
      await onRefreshCardStatus();
      setClaimNote('');
      setFridayBookingOpen(false);
      onToast(
        resp.messageAr ||
          (isRtl
            ? 'تم تسجيل حجز عرض الجمعة الحصري (تمر الوادي + عسل بالمكسرات + زعفران إيراني) بنجاح.'
            : 'Friday Exclusive Bundle reserved successfully.')
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const handleClaimPartner = async (offer: PartnerOfferItem) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط أولاً لتطبيق الخصم والحجز.'
          : 'Activate your BASIT Card first to book this offer.'
      );
      setSelectedPartner(null);
      onOpenCardTab();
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
        if (resp.requiresActivation) onOpenCardTab();
        onToast(resp.messageAr || (isRtl ? 'تعذر إرسال الحجز.' : 'Could not apply offer.'));
        return;
      }
      await onRefreshCardStatus();
      setClaimNote('');
      setSelectedPartner(null);
      onToast(resp.messageAr || (isRtl ? `تم تأكيد حجز "${offer.titleAr}"` : `Booked "${offer.titleEn}"`));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleClaimFoodOffer = async (offer: BasetFoodOfferItem) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط أولاً لتطبيق مزايا الكارت.'
          : 'Activate your BASIT Card first to unlock member benefits.'
      );
      setSelectedFoodOffer(null);
      onOpenCardTab();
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
        if (resp.requiresActivation) onOpenCardTab();
        onToast(resp.messageAr || (isRtl ? 'تعذر تسجيل الطلب.' : 'Could not apply offer.'));
        return;
      }
      await onRefreshCardStatus();
      setClaimNote('');
      setSelectedFoodOffer(null);
      onToast(
        resp.messageAr ||
          (isRtl ? `تم تسجيل طلب "${offer.titleAr}" بنجاح.` : `Applied benefit to "${offer.titleEn}".`)
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const tabs: { id: OffersZoneTab; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'كل العروض', labelEn: 'All Offers' },
    { id: 'friday', labelAr: 'عروض كل يوم جمعة', labelEn: 'Friday Exclusive' },
    { id: 'partners', labelAr: 'الشركاء والترفيه', labelEn: 'Partners & Fun' },
    { id: 'seasonal', labelAr: 'التمور والمواسم', labelEn: 'Dates & Pantry' },
  ];

  const bundleThumbImages = [
    REAL_ICON_IMAGES.dates,
    REAL_ICON_IMAGES.rewardsGift,
    REAL_ICON_IMAGES.coupons,
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-8 pb-10 text-[#111111]">
      {/* 1. CLEAN SPACIOUS ZONE HEADER + WEEKLY FRIDAY SCHEDULE BAR */}
      <section className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-black text-[#D000A8]">
            <CalendarDays className="w-4 h-4 shrink-0" />
            <span>
              {countdown.isFridayToday
                ? isRtl
                  ? 'اليوم الجمعة · العرض الحصري متاح الآن للتصفح والطلب'
                  : 'Today is Friday · Exclusive Deals Open Now'
                : isRtl
                  ? `منطقة العروض الأسبوعية · التصفح والتجديد كل يوم جمعة`
                  : 'Weekly Offers Zone · Refreshed Every Friday'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#68005F] leading-tight">
            {isRtl ? 'منطقة عروض باسط الحصرية' : 'BASIT Exclusive Offers Zone'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {onEnableFridayReminder && (
            <button
              type="button"
              onClick={onEnableFridayReminder}
              className="min-h-[44px] px-4 py-2 rounded-full bg-white text-[#68005F] shadow-[0_10px_24px_-10px_rgba(104,0,95,0.22)] hover:shadow-md text-xs font-black inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <Bell className="w-4 h-4 text-[#D000A8]" />
              <span>{isRtl ? 'ذكّرني كل جمعة' : 'Friday Reminder'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCardTab}
            className="min-h-[44px] px-4 py-2 rounded-full basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
          >
            <span>
              {cardActivated
                ? isRtl
                  ? `كارت مفعّل · ${card?.cardNumber.slice(-4) || 'VIP'}`
                  : `Active · ${card?.cardNumber.slice(-4) || 'VIP'}`
                : isRtl
                  ? 'تفعيل كارت باسط'
                  : 'Activate Card'}
            </span>
          </button>
        </div>
      </section>

      {/* 2. FILTER TABS */}
      <div
        role="tablist"
        aria-label={isRtl ? 'تصنيف منطقة العروض' : 'Offers Zone Categories'}
        className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none touch-pan-x"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-5 py-2 rounded-full text-xs font-black whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-95 ${
                active
                  ? 'basit-glass-btn-primary text-white shadow-sm'
                  : 'bg-white text-[#111111] shadow-[0_8px_20px_-10px_rgba(74,0,79,0.14)] hover:text-[#68005F]'
              }`}
            >
              {isRtl ? tab.labelAr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* 3. HERO WEEKLY FRIDAY EXCLUSIVE OFFER BANNER (Clean Uncropped Poster + Interactive Bundle) */}
      {(activeTab === 'all' || activeTab === 'friday') && (
        <section className="space-y-5">
          <div className="basit-bento-card overflow-hidden">
            <div
              onClick={() => setFridayBookingOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFridayBookingOpen(true);
                }
              }}
              className="relative w-full aspect-[3/2] sm:aspect-[16/9] bg-[#38003C] overflow-hidden cursor-pointer group"
            >
              <img
                src={BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET}
                alt={
                  isRtl
                    ? 'عرض حصري في جميع الفعاليات كل يوم جمعة — تمر الوادي وعسل بالمكسرات وزعفران إيراني'
                    : 'BASIT Exclusive Friday Bundle — Dates, Honey & Saffron'
                }
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,217,102,0.28),rgba(255,255,255,0.28),transparent)] basit-gold-gleam"
              />
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-black text-[#D000A8]">
                    <span>
                      {countdown.isFridayToday
                        ? isRtl
                          ? 'عرض يوم الجمعة الحصري نشط الآن'
                          : 'Friday Exclusive Live Today'
                        : isRtl
                          ? `يتجدد كل يوم جمعة · القادم خلال ${countdown.days}ي ${countdown.hours}س ${countdown.minutes}د`
                          : `Every Friday · Next in ${countdown.days}d ${countdown.hours}h ${countdown.minutes}m`}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-[#68005F] leading-snug">
                    {isRtl ? FRIDAY_EXCLUSIVE_OFFER_META.headlineAr : FRIDAY_EXCLUSIVE_OFFER_META.headlineEn}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-[#111111]/85 leading-relaxed">
                    {isRtl ? FRIDAY_EXCLUSIVE_OFFER_META.eligibilityAr : FRIDAY_EXCLUSIVE_OFFER_META.eligibilityEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setFridayBookingOpen(true)}
                  className="min-h-[46px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C] text-xs sm:text-sm font-black shadow-[0_12px_28px_-10px_rgba(245,179,53,0.55)] hover:brightness-105 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isRtl ? 'تصفح واحجز عرض الجمعة' : 'Browse & Book Friday Offer'}</span>
                </button>
              </div>

              {/* 3 Authentic Bundle Showcase Tiles with Joyful Photographic Icons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#68005F]/8">
                {FRIDAY_EXCLUSIVE_OFFER_META.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group p-4 rounded-2xl bg-[#FAF9F6] flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <img
                      src={bundleThumbImages[idx % bundleThumbImages.length]}
                      alt={isRtl ? item.titleAr : item.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-13 h-13 object-contain shrink-0 basit-joy-icon"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-black text-[#D000A8]">
                        {isRtl ? item.weightAr : item.weightEn}
                      </div>
                      <h3 className="text-xs sm:text-sm font-black text-[#68005F] leading-snug truncate">
                        {isRtl ? item.titleAr : item.titleEn}
                      </h3>
                      <p className="text-[10.5px] font-semibold text-[#111111]/75 line-clamp-2">
                        {isRtl ? item.subtitleAr : item.subtitleEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. PARTNER ENTERTAINMENT & SURPRISES */}
      {(activeTab === 'all' || activeTab === 'partners') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#68005F]">
                {isRtl ? 'عروض الشركاء والترفيه العائلي' : 'Partner & Family Entertainment Deals'}
              </h2>
              <p className="text-[11px] font-bold text-[#111111]/70">
                {isRtl ? 'خصومات حصرية مفعّلة مع كارت باسط الرسمي' : 'Instant perks unlocked with your Official BASIT Card'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('entertainment')}
              className="min-h-[40px] px-3 text-xs font-black text-[#D000A8] inline-flex items-center gap-1 cursor-pointer hover:text-[#68005F] shrink-0"
            >
              <span>{isRtl ? 'وجهة الترفيه' : 'Entertainment Hub'}</span>
              <NavArrow className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PARTNER_OFFER_ITEMS.map((offer) => (
              <article
                key={offer.id}
                onClick={() => setSelectedPartner(offer)}
                className="basit-bento-card overflow-hidden flex flex-col cursor-pointer group"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#38003C]">
                  <img
                    src={offer.image}
                    alt={isRtl ? offer.titleAr : offer.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-0.5">
                    <div className="text-[10.5px] font-black text-[#FFD966]">
                      {isRtl ? offer.badgeAr : offer.badgeEn}
                    </div>
                    <h3 className="text-sm font-black text-white leading-snug line-clamp-2">
                      {isRtl ? offer.titleAr : offer.titleEn}
                    </h3>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold text-[#68005F] truncate">
                    {isRtl ? offer.partnerAr : offer.partnerEn}
                  </span>
                  <span className="text-xs font-black text-[#D000A8] inline-flex items-center gap-1 shrink-0">
                    <span>{isRtl ? 'احجز' : 'Book'}</span>
                    <NavArrow className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. SEASONAL DATES, HONEY & PANTRY SURPRISES */}
      {(activeTab === 'all' || activeTab === 'seasonal') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3 px-1">
            <h2 className="text-base sm:text-lg font-black text-[#68005F]">
              {isRtl ? 'باقات التمور والسلع الموسمية' : 'Seasonal Dates & Pantry Packages'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FOOD_BENEFIT_OFFERS.map((offer) => (
              <article
                key={offer.id}
                onClick={() => setSelectedFoodOffer(offer)}
                className="basit-bento-card overflow-hidden flex flex-col cursor-pointer group"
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

      {/* 6. JOYFUL MULTI-DESTINATION JUMP STRIP (Rewards Wheel + Family Entertainment) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('daily_rewards')}
          className="basit-bento-card p-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
        >
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={REAL_ICON_IMAGES.rewardsGift}
              alt={isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 object-contain shrink-0 basit-joy-icon basit-joy-float"
            />
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-black text-[#D000A8]">
                {isRtl ? 'وجهة الجوائز والهدايا' : 'Daily Rewards World'}
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#68005F] truncate">
                {isRtl ? 'عجلة جوائز باسط اليومية' : 'Spin Daily Rewards Wheel'}
              </h3>
            </div>
          </div>
          <NavArrow className="w-4.5 h-4.5 text-[#D000A8] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('entertainment')}
          className="basit-bento-card p-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
        >
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={REAL_ICON_IMAGES.circus}
              alt={isRtl ? 'وجهة ترفيه العائلة والرحلات' : 'Family Entertainment & Trips'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shrink-0 basit-joy-icon"
            />
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-black text-[#D000A8]">
                {isRtl ? 'الرحلات والسياحة والترفيه' : 'Leisure, Travel & Fun'}
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#68005F] truncate">
                {isRtl ? 'عالم ترفيه العائلة والرحلات' : 'Family Entertainment & Travel'}
              </h3>
            </div>
          </div>
          <NavArrow className="w-4.5 h-4.5 text-[#D000A8] shrink-0" />
        </button>
      </section>

      {/* MODAL: Friday Exclusive Offer Booking */}
      {fridayBookingOpen && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setFridayBookingOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[88dvh] overflow-y-auto rounded-[28px] bg-white text-[#111111] shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-black text-[#D000A8] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'عرض كل يوم جمعة الحصري' : 'Every Friday Exclusive Deal'}</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-[#68005F] leading-snug">
                  {isRtl ? FRIDAY_EXCLUSIVE_OFFER_META.headlineAr : FRIDAY_EXCLUSIVE_OFFER_META.headlineEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFridayBookingOpen(false)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-10 h-10 rounded-xl bg-[#FAF9F6] text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[3/2] bg-[#38003C]">
              <img
                src={BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET}
                alt={FRIDAY_EXCLUSIVE_OFFER_META.titleAr}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <ul className="space-y-2 text-xs text-[#111111] bg-[#FAF9F6] rounded-2xl p-3.5">
              {FRIDAY_EXCLUSIVE_OFFER_META.items.map((item) => (
                <li key={item.id} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#68005F]">
                      {isRtl ? `${item.titleAr} (${item.weightAr})` : `${item.titleEn} (${item.weightEn})`}
                    </strong>
                    {' — '}
                    {isRtl ? item.subtitleAr : item.subtitleEn}
                  </span>
                </li>
              ))}
            </ul>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#68005F] mb-1">
                  {isRtl ? 'ملاحظات الحجز أو موقع الفعالية' : 'Event Location or Notes'}
                </label>
                <input
                  type="text"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder={isRtl ? 'مثال: تسليم يوم الجمعة — العاشر من رمضان' : 'e.g. Friday pickup'}
                  className="min-h-[44px] w-full px-3 rounded-xl bg-[#FAF9F6] text-xs focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-2">
              {cardActivated ? (
                <button
                  type="button"
                  disabled={submittingId === FRIDAY_EXCLUSIVE_OFFER_META.id}
                  onClick={() => void handleBookFridayExclusive()}
                  className="min-h-[46px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    {submittingId === FRIDAY_EXCLUSIVE_OFFER_META.id
                      ? isRtl
                        ? 'جاري تسجيل الحجز...'
                        : 'Booking...'
                      : isRtl
                        ? 'تأكيد الاستفادة بعرض الجمعة بالكارت'
                        : 'Confirm Friday Offer with Card'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFridayBookingOpen(false);
                    onOpenCardTab();
                  }}
                  className="min-h-[46px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isRtl ? 'فعّل كارت باسط للاستفادة بالعرض' : 'Activate Card to Claim Offer'}</span>
                </button>
              )}

              {onEnableFridayReminder && (
                <button
                  type="button"
                  onClick={() => {
                    onEnableFridayReminder();
                    setFridayBookingOpen(false);
                  }}
                  className="min-h-[42px] w-full rounded-full bg-[#FAF9F6] text-[#68005F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Bell className="w-4 h-4 text-[#D000A8]" />
                  <span>{isRtl ? 'إضافة تذكير أسبوعي كل يوم جمعة' : 'Remind Me Every Friday'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Partner Offer Booking */}
      {selectedPartner && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedPartner(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] rounded-[26px] bg-white text-[#111111] shadow-2xl p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-black text-[#D000A8]">
                  {isRtl ? selectedPartner.partnerAr : selectedPartner.partnerEn}
                </div>
                <h3 className="text-base font-black text-[#68005F]">
                  {isRtl ? selectedPartner.titleAr : selectedPartner.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-xl bg-[#FAF9F6] text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[16/9]">
              <img
                src={selectedPartner.image}
                alt={isRtl ? selectedPartner.titleAr : selectedPartner.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs text-[#111111] leading-relaxed">
              {isRtl ? selectedPartner.descriptionAr : selectedPartner.descriptionEn}
            </p>

            {cardActivated ? (
              <button
                type="button"
                disabled={submittingId === selectedPartner.id}
                onClick={() => void handleClaimPartner(selectedPartner)}
                className="min-h-[44px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRtl ? 'تأكيد الحجز بالكارت' : 'Confirm Booking with Card'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedPartner(null);
                  onOpenCardTab();
                }}
                className="min-h-[44px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{isRtl ? 'فعّل كارت باسط أولاً' : 'Activate Card First'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODAL: Seasonal Food Offer */}
      {selectedFoodOffer && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedFoodOffer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[26px] bg-white text-[#111111] shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-black text-[#D000A8]">
                  {isRtl ? selectedFoodOffer.partnerBrandAr : selectedFoodOffer.partnerBrandEn}
                </div>
                <h3 className="text-base font-black text-[#68005F]">
                  {isRtl ? selectedFoodOffer.titleAr : selectedFoodOffer.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFoodOffer(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-xl bg-[#FAF9F6] text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[4/3]">
              <img
                src={selectedFoodOffer.primaryImage}
                alt={isRtl ? selectedFoodOffer.titleAr : selectedFoodOffer.titleEn}
                className="w-full h-full object-cover"
              />
            </div>

            <ul className="space-y-1.5 text-xs text-[#111111] bg-[#FAF9F6] rounded-2xl p-3.5">
              {(isRtl ? selectedFoodOffer.contentsAr : selectedFoodOffer.contentsEn).map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#68005F] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {cardActivated ? (
              <button
                type="button"
                disabled={submittingId === selectedFoodOffer.id}
                onClick={() => void handleClaimFoodOffer(selectedFoodOffer)}
                className="min-h-[44px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isRtl ? 'تأكيد طلب العرض بالكارت' : 'Confirm Offer with Card'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedFoodOffer(null);
                  onOpenCardTab();
                }}
                className="min-h-[44px] w-full rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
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
