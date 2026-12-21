import React, { useMemo, useRef, useState } from 'react';
import {
  MapPin,
  ShieldCheck,
  Lock,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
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
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import familyPerksDatesHeroImg from '../assets/images/family_perks_dates_hero_1797107220982.jpg';

interface BasetFamilyEntertainmentViewProps {
  lang: LanguageCode;
  cardActivated: boolean;
  cardLoading: boolean;
  card: BasetCardRecord | null;
  onNavigateTab: (tab: BasetProgramTab) => void;
  onBackHome: () => void;
  onOpenAccount?: () => void;
  onRefreshCardStatus: () => Promise<void>;
  onToast: (msg: string) => void;
}

type FamilyTileId =
  | 'gifts'
  | 'discounts'
  | 'cinema_theater'
  | 'parks_tickets'
  | 'travel_holidays'
  | 'tourism_trips'
  | 'spa_beauty'
  | 'shopping'
  | 'restaurants'
  | 'transport';

interface FamilyTileDef {
  id: FamilyTileId;
  labelAr: string;
  labelEn: string;
  photo: string;
  contain?: boolean;
  matchKinds?: EntertainmentIconKind[];
  jumpTab?: BasetProgramTab;
}

const TEN_FAMILY_TILES: FamilyTileDef[] = [
  {
    id: 'gifts',
    labelAr: 'هدايا ومفاجآت',
    labelEn: 'Gifts & Surprises',
    photo: REAL_ICON_IMAGES.rewardsGift,
    contain: true,
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'discounts',
    labelAr: 'خصومات حصرية',
    labelEn: 'Exclusive Discounts',
    photo: REAL_ICON_IMAGES.coupons,
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'cinema_theater',
    labelAr: 'سينما ومسرح',
    labelEn: 'Cinema & Theater',
    photo: REAL_ICON_IMAGES.cinema,
    matchKinds: ['circus', 'cinema'],
  },
  {
    id: 'parks_tickets',
    labelAr: 'حدائق وبارك وتذاكر ترفيهية',
    labelEn: 'Parks & Tickets',
    photo: REAL_ICON_IMAGES.aquaPark,
    matchKinds: ['park_egypt', 'paintball', 'water_park', 'talent'],
  },
  {
    id: 'travel_holidays',
    labelAr: 'السفر والرحلات والعطلات',
    labelEn: 'Travel & Holidays',
    photo: REAL_ICON_IMAGES.events,
    matchKinds: ['honeymoon', 'hajj_umrah', 'nile_cruise'],
  },
  {
    id: 'tourism_trips',
    labelAr: 'رحلات سياحية',
    labelEn: 'Tourism Trips',
    photo: REAL_ICON_IMAGES.circus,
    matchKinds: ['resort', 'chalets', 'trips'],
  },
  {
    id: 'spa_beauty',
    labelAr: 'سبا وتجميل',
    labelEn: 'Spa & Beauty',
    photo: REAL_ICON_IMAGES.spa,
    matchKinds: ['spa', 'salt'],
  },
  {
    id: 'shopping',
    labelAr: 'تسوق وأزياء',
    labelEn: 'Shopping',
    photo: REAL_ICON_IMAGES.marketplace,
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'restaurants',
    labelAr: 'مطاعم وكافيهات',
    labelEn: 'Restaurants & Cafes',
    photo: REAL_ICON_IMAGES.alAin,
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'transport',
    labelAr: 'خدمات ومواصلات',
    labelEn: 'Services & Transit',
    photo: REAL_ICON_IMAGES.rally,
    matchKinds: ['rally_racing', 'trips'],
  },
];

function getCategoryPhoto(kind: EntertainmentIconKind): { src: string; contain?: boolean } {
  switch (kind) {
    case 'circus':
      return { src: REAL_ICON_IMAGES.circus };
    case 'cinema':
      return { src: REAL_ICON_IMAGES.cinema };
    case 'park_egypt':
    case 'water_park':
    case 'chalets':
      return { src: REAL_ICON_IMAGES.aquaPark };
    case 'paintball':
    case 'rally_racing':
      return { src: REAL_ICON_IMAGES.rally };
    case 'nile_cruise':
    case 'trips':
    case 'honeymoon':
      return { src: REAL_ICON_IMAGES.events };
    case 'hajj_umrah':
      return { src: REAL_ICON_IMAGES.charity };
    case 'talent':
      return { src: REAL_ICON_IMAGES.rewardsGift, contain: true };
    case 'resort':
      return { src: REAL_ICON_IMAGES.alAin };
    case 'spa':
      return { src: REAL_ICON_IMAGES.spa };
    case 'salt':
      return { src: REAL_ICON_IMAGES.salt };
  }
}

export const BasetFamilyEntertainmentView: React.FC<BasetFamilyEntertainmentViewProps> = ({
  lang,
  cardActivated,
  cardLoading,
  card,
  onNavigateTab,
  onBackHome,
  onOpenAccount,
  onRefreshCardStatus,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const partnersShelfRef = useRef<HTMLDivElement | null>(null);
  const [selectedTileId, setSelectedTileId] = useState<FamilyTileId | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<FamilyEntertainmentCategoryItem | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visiblePartners = useMemo(() => {
    if (selectedTileId === 'all') return FAMILY_ENTERTAINMENT_CATEGORIES;
    const def = TEN_FAMILY_TILES.find((t) => t.id === selectedTileId);
    if (!def?.matchKinds || def.matchKinds.length === 0) return FAMILY_ENTERTAINMENT_CATEGORIES;
    return FAMILY_ENTERTAINMENT_CATEGORIES.filter((item) =>
      def.matchKinds!.includes(item.iconKind)
    );
  }, [selectedTileId]);

  const handleTileClick = (tile: FamilyTileDef) => {
    if (tile.jumpTab) {
      onNavigateTab(tile.jumpTab);
      return;
    }
    setSelectedTileId((prev) => (prev === tile.id ? 'all' : tile.id));
    setTimeout(() => {
      partnersShelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleReserveCategory = async (cat: FamilyEntertainmentCategoryItem) => {
    if (!cardActivated) {
      onToast(
        isRtl
          ? 'يلزم تفعيل كارت باسط أولاً للاستفادة من المزايا.'
          : 'Activate your BASIT Card first to unlock benefits.'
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
            ? `تم تسجيل طلب "${cat.titleAr}" بنجاح.`
            : `Benefit submitted for ${cat.titleEn}.`)
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7 pb-8 text-[#111111]">
      <BasetBenefitsHeaderNav
        lang={lang}
        activeTab="baset_family_entertainment"
        cardActivated={cardActivated}
        cardLoading={cardLoading}
        card={card}
        onNavigateTab={onNavigateTab}
        onBackHome={onBackHome}
        onOpenAccount={onOpenAccount}
      />

      {/* FULL-BLEED HERO SHOWCASE — FAMILY PERKS & DATES */}
      <section
        data-no-islamic
        className="relative -mx-4 sm:mx-0 overflow-hidden sm:rounded-[28px] shadow-[0_18px_38px_-14px_rgba(74,0,79,0.28)] bg-[#38003C]"
      >
        <div className="relative h-[230px] sm:h-[260px] w-full overflow-hidden">
          <img
            src={familyPerksDatesHeroImg}
            alt={isRtl ? 'عائلة باسط وكارت المزايا وتمور الواحات' : 'BASIT Family Perks & Premium Dates'}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />

          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              className="w-10 h-10 object-contain drop-shadow-md"
            />
            <span className="text-[11px] font-black text-[#FFD966]">
              {isRtl ? 'تمور 700 جم · خصم 10%' : 'Free 700g Dates · 10% OFF'}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3 text-white">
            <div className="space-y-1 min-w-0">
              <h1 className="text-lg sm:text-xl leading-tight font-black text-white">
                {isRtl ? 'شريكك باسط.. باسط ملك إيديك!' : 'Your Partner BASIT.. In Your Hands!'}
              </h1>
              <p className="text-xs font-semibold text-white/90">
                {isRtl ? 'مع كل طلب .. كارت المزايا العائلي' : 'With every order .. Family Benefits Card'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('baset_card')}
              className="min-h-[42px] px-4 py-2 rounded-full bg-gradient-to-r from-[#F5B335] to-[#FFD966] text-[#38003C] text-xs font-black shadow-md shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              {isRtl ? 'تفعيل الكارت' : 'Activate Card'}
            </button>
          </div>
        </div>
      </section>

      {/* HORIZONTAL CAROUSEL — INTERACTIVE CATEGORY FILTER TILES (NO TINY 5-COL CLONES) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-base font-black text-[#68005F]">
            {isRtl ? 'مميزات .. لك ولأسرتك' : 'Benefits .. For You & Your Family'}
          </h2>
        </div>

        <div className="-mx-4 sm:mx-0 px-4 sm:px-0 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-none touch-pan-x">
          {TEN_FAMILY_TILES.map((tile) => {
            const isSelected = selectedTileId === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleTileClick(tile)}
                className={`group min-h-[56px] px-4 py-2.5 rounded-2xl shrink-0 snap-start flex items-center gap-3 transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'basit-glass-btn-primary text-white shadow-md'
                    : 'bg-white text-[#111111] shadow-[0_10px_24px_-12px_rgba(74,0,79,0.14)]'
                }`}
              >
                <img
                  src={tile.photo}
                  alt={isRtl ? tile.labelAr : tile.labelEn}
                  referrerPolicy="no-referrer"
                  className={`w-9 h-9 shrink-0 basit-joy-icon ${
                    tile.contain ? 'object-contain' : 'object-cover rounded-xl'
                  }`}
                />
                <span className="text-xs font-black whitespace-nowrap">
                  {isRtl ? tile.labelAr : tile.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* CROWN HIGHLIGHT BENTO CARD */}
      <button
        type="button"
        onClick={() => onNavigateTab('baset_card')}
        className="basit-bento-card w-full text-start p-5 flex items-center justify-between gap-4 cursor-pointer group"
      >
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={REAL_ICON_IMAGES.rewardsGift}
            alt={isRtl ? 'باسط ملك إيديك' : 'BASIT In Your Hands'}
            referrerPolicy="no-referrer"
            className="w-13 h-13 object-contain shrink-0 basit-joy-icon basit-joy-float"
          />
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs sm:text-sm font-black text-[#68005F] leading-tight">
              {isRtl
                ? 'باسط ملك إيديك .. و 7 مميزات في أسرتك'
                : 'BASIT In Your Hands .. 7 Family Perks'}
            </div>
            <div className="text-[11px] font-semibold text-[#111111]/80 leading-snug">
              {isRtl
                ? 'من خلال كارت باسط المفضّل · مع باسط حياتك أسهل وأجمل'
                : 'Via your favorite BASIT Card · Making life easier & brighter'}
            </div>
          </div>
        </div>
      </button>

      {/* ASYMMETRIC BENTO PARTNER OFFERS (FULL-BLEED VISUAL CARDS) */}
      <section ref={partnersShelfRef} className="space-y-4">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-base font-black text-[#68005F]">
            {selectedTileId === 'all'
              ? isRtl
                ? 'الشركاء والوجهات المتاحة بالحجز الفوري'
                : 'Available Partner Venues & Bookings'
              : isRtl
                ? `عروض قسم: ${TEN_FAMILY_TILES.find((t) => t.id === selectedTileId)?.labelAr}`
                : `Filtered: ${TEN_FAMILY_TILES.find((t) => t.id === selectedTileId)?.labelEn}`}
          </h2>
          {selectedTileId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTileId('all')}
              className="text-xs font-black text-[#D000A8] hover:text-[#68005F] cursor-pointer"
            >
              {isRtl ? 'عرض الكل' : 'Show All'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {visiblePartners.map((cat, idx) => {
            const isHeroSpan = idx === 0 && visiblePartners.length > 2;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`group relative overflow-hidden rounded-[26px] text-start cursor-pointer active:scale-[0.985] transition-all shadow-[0_16px_32px_-14px_rgba(74,0,79,0.24)] ${
                  isHeroSpan
                    ? 'col-span-2 lg:col-span-2 min-h-[200px]'
                    : 'col-span-1 min-h-[168px]'
                }`}
              >
                <img
                  src={cat.imageUrl}
                  alt={isRtl ? cat.titleAr : cat.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-1">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-black text-[#FFD966]">
                    <span>{isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}</span>
                  </div>
                  <h3 className="text-sm font-black leading-snug text-white line-clamp-1">
                    {isRtl ? cat.titleAr : cat.titleEn}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Detail & Reservation Modal */}
      {selectedCategory && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[24px] bg-white text-[#111111] border-2 border-[#D000A8]/40 shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {(() => {
                  const media = getCategoryPhoto(selectedCategory.iconKind);
                  return (
                    <img
                      src={media.src}
                      alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                      className={`w-10 h-10 shrink-0 ${
                        media.contain ? 'object-contain' : 'object-cover rounded-xl'
                      }`}
                    />
                  );
                })()}
                <div className="min-w-0">
                  <h3 className="text-base font-black text-[#68005F] leading-snug">
                    {isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                  </h3>
                  <p className="text-[11px] font-bold text-[#111111] leading-snug">
                    {isRtl ? selectedCategory.partnerAr : selectedCategory.partnerEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="basit-icon-frame-3d min-h-[38px] min-w-[38px] text-[#68005F] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[#D000A8]/25 bg-white aspect-[16/10] w-full">
              <img
                src={selectedCategory.imageUrl}
                alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#68005F]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{isRtl ? selectedCategory.locationAr : selectedCategory.locationEn}</span>
            </div>

            <p className="text-xs text-[#111111] leading-relaxed">
              {isRtl ? selectedCategory.summaryAr : selectedCategory.summaryEn}
            </p>

            <div className="rounded-2xl bg-[#FFFFFF] border border-[#D000A8]/20 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#68005F]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRtl ? 'شروط الاستفادة:' : 'Terms:'}</span>
              </div>
              <p className="text-[11px] text-[#111111] leading-relaxed">
                {isRtl ? selectedCategory.termsAr : selectedCategory.termsEn}
              </p>
            </div>

            {cardActivated && (
              <div>
                <label className="block text-[11px] font-bold text-[#68005F] mb-1">
                  {isRtl ? 'عدد الأفراد / التاريخ المقترح' : 'Guests & Date (Optional)'}
                </label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder={isRtl ? 'مثال: 4 أفراد — الجمعة' : 'e.g. 4 guests — Friday'}
                  className="min-h-[42px] w-full px-3 rounded-xl bg-white border border-[#D000A8]/30 text-[#111111] placeholder:text-[#737373] text-xs focus:outline-none focus:border-[#D000A8]"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleReserveCategory(selectedCategory)}
                className="min-h-[44px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? isRtl ? 'جاري التسجيل...' : 'Submitting...'
                    : isRtl ? 'تأكيد الحجز والاستفادة بالكارت' : 'Confirm Card Benefit Request'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  onNavigateTab('baset_card');
                }}
                className="min-h-[44px] w-full rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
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
