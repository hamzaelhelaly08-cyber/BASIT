import React, { useMemo, useRef, useState } from 'react';
import {
  Gift,
  Percent,
  Clapperboard,
  Palmtree,
  Plane,
  Umbrella,
  Sparkles,
  ShoppingCart,
  UtensilsCrossed,
  Car,
  Crown,
  MapPin,
  ShieldCheck,
  Lock,
  CheckCircle2,
  X,
  Ticket,
  Film,
  Gamepad2,
  Target,
  Flag,
  Waves,
  Ship,
  MoonStar,
  Trophy,
  Gem,
  Compass,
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
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  iconBoxClass: string;
  matchKinds?: EntertainmentIconKind[];
  jumpTab?: BasetProgramTab;
}

const TEN_FAMILY_TILES: FamilyTileDef[] = [
  {
    id: 'gifts',
    labelAr: 'هدايا ومفاجآت',
    labelEn: 'Gifts & Surprises',
    icon: Gift,
    iconBoxClass: 'bg-[linear-gradient(135deg,#FF9F1C,#F59E0B)] text-white',
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'discounts',
    labelAr: 'خصومات حصرية',
    labelEn: 'Exclusive Discounts',
    icon: Percent,
    iconBoxClass: 'bg-[linear-gradient(135deg,#EF4444,#DC2626)] text-white',
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'cinema_theater',
    labelAr: 'سينما ومسرح',
    labelEn: 'Cinema & Theater',
    icon: Clapperboard,
    iconBoxClass: 'bg-[linear-gradient(135deg,#334155,#0F172A)] text-white',
    matchKinds: ['circus', 'cinema'],
  },
  {
    id: 'parks_tickets',
    labelAr: 'حدائق وبارك وتذاكر ترفيهية',
    labelEn: 'Parks & Tickets',
    icon: Palmtree,
    iconBoxClass: 'bg-[linear-gradient(135deg,#10B981,#059669)] text-white',
    matchKinds: ['park_egypt', 'paintball', 'water_park', 'talent'],
  },
  {
    id: 'travel_holidays',
    labelAr: 'السفر والرحلات والعطلات',
    labelEn: 'Travel & Holidays',
    icon: Plane,
    iconBoxClass: 'bg-[linear-gradient(135deg,#38BDF8,#0284C7)] text-white',
    matchKinds: ['honeymoon', 'hajj_umrah', 'nile_cruise'],
  },
  {
    id: 'tourism_trips',
    labelAr: 'رحلات سياحية',
    labelEn: 'Tourism Trips',
    icon: Umbrella,
    iconBoxClass: 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8)] text-white',
    matchKinds: ['resort', 'chalets', 'trips'],
  },
  {
    id: 'spa_beauty',
    labelAr: 'سبا وتجميل',
    labelEn: 'Spa & Beauty',
    icon: Sparkles,
    iconBoxClass: 'bg-[linear-gradient(135deg,#A855F7,#750068)] text-white',
    matchKinds: ['spa', 'salt'],
  },
  {
    id: 'shopping',
    labelAr: 'تسوق وأزياء',
    labelEn: 'Shopping',
    icon: ShoppingCart,
    iconBoxClass: 'bg-[linear-gradient(135deg,#FB7185,#E11D48)] text-white',
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'restaurants',
    labelAr: 'مطاعم وكافيهات',
    labelEn: 'Restaurants & Cafes',
    icon: UtensilsCrossed,
    iconBoxClass: 'bg-[linear-gradient(135deg,#F97316,#EA580C)] text-white',
    jumpTab: 'baset_food_benefits',
  },
  {
    id: 'transport',
    labelAr: 'خدمات ومواصلات',
    labelEn: 'Services & Transit',
    icon: Car,
    iconBoxClass: 'bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#250027]',
    matchKinds: ['rally_racing', 'trips'],
  },
];

function render3DCategoryIcon(kind: EntertainmentIconKind) {
  switch (kind) {
    case 'circus':
      return <Ticket className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'cinema':
      return <Film className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'park_egypt':
      return <Gamepad2 className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'paintball':
      return <Target className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'rally_racing':
      return <Flag className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'water_park':
      return <Waves className="w-4 h-4 text-[#D000A8]" strokeWidth={2.2} />;
    case 'nile_cruise':
      return <Ship className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'honeymoon':
      return <Plane className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'hajj_umrah':
      return <MoonStar className="w-4 h-4 text-[#9B0087]" strokeWidth={2.2} />;
    case 'talent':
      return <Trophy className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'resort':
      return <Palmtree className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'spa':
      return <Sparkles className="w-4 h-4 text-[#D000A8]" strokeWidth={2.2} />;
    case 'salt':
      return <Gem className="w-4 h-4 text-[#68005F]" strokeWidth={2.2} />;
    case 'trips':
      return <Compass className="w-4 h-4 text-[#9B0087]" strokeWidth={2.2} />;
    case 'chalets':
      return <Waves className="w-4 h-4 text-[#D000A8]" strokeWidth={2.2} />;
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
    <div className="space-y-3 pb-4 text-[#111111]">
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

      {/* HERO CARD ON PURE WHITE */}
      <section
        data-no-islamic
        className="relative overflow-hidden rounded-3xl border border-[#D000A8]/25 shadow-xs bg-white text-[#111111]"
      >
        <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2">
          <div className="text-start space-y-0.5">
            <h1 className="text-base leading-tight font-black text-[#68005F]">
              {isRtl ? 'شريكك باسط.. باسط ملك إيديك!' : 'Your Partner BASIT.. In Your Hands!'}
            </h1>
            <p className="text-[11px] font-bold text-[#111111]">
              {isRtl ? 'مع كل طلب .. كارت المزايا' : 'With Every Order .. Benefits Card'}
            </p>
          </div>

          <div className="flex flex-col items-center shrink-0">
            <div data-no-islamic className="basit-icon-frame-3d w-11 h-11 overflow-hidden p-0.5">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden border-t border-[#D000A8]/15">
          <img
            src={familyPerksDatesHeroImg}
            alt={isRtl ? 'عائلة باسط وكارت المزايا وتمور الواحات' : 'BASIT Family Perks & Premium Dates'}
            loading="eager"
            decoding="async"
            className="w-full h-[142px] object-cover object-center block"
          />

          <button
            type="button"
            onClick={() => onNavigateTab('baset_food_benefits')}
            className="absolute bottom-2 start-2 px-2.5 py-1 rounded-full bg-white/95 border border-[#D000A8]/35 text-[#68005F] shadow-sm text-[10px] font-black cursor-pointer"
          >
            {isRtl ? 'علينا تمور 700 جم' : 'Free Dates 700g'}
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('baset_food_benefits')}
            className="absolute bottom-2 end-2 px-2.5 py-1 rounded-full bg-white/95 border border-[#D000A8]/35 text-[#68005F] shadow-sm text-[10px] font-black cursor-pointer"
          >
            {isRtl ? 'خصم 10%' : '10% OFF'}
          </button>
        </div>

        <div className="px-3 py-2 flex justify-center bg-white">
          <button
            type="button"
            onClick={() => onNavigateTab('baset_card')}
            className="px-4 py-1.5 rounded-full basit-glass-btn-primary text-white text-xs font-black shadow-xs cursor-pointer"
          >
            {isRtl ? 'عرض وتفعيل كارت المزايا' : 'Open Benefits Card'}
          </button>
        </div>
      </section>

      {/* SECTION TITLE */}
      <div className="flex items-center justify-between px-1 pt-0.5">
        <h2 className="text-xs font-black text-[#68005F]">
          {isRtl ? 'مميزات .. لك ولأسرتك' : 'Benefits .. For You & Your Family'}
        </h2>
      </div>

      {/* GRID: 2 Rows x 5 Columns = 10 Small 3D Icons Directly on White */}
      <section className="rounded-3xl bg-white border border-[#D000A8]/20 p-2.5 shadow-xs">
        <div className="grid grid-cols-5 gap-1.5">
          {TEN_FAMILY_TILES.map((tile) => {
            const Icon = tile.icon;
            const isSelected = selectedTileId === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleTileClick(tile)}
                className="min-h-[72px] px-0.5 py-1 flex flex-col items-center justify-start gap-1.5 text-center transition-all cursor-pointer active:scale-95"
              >
                <div
                  className={`basit-icon-frame-3d w-10 h-10 flex items-center justify-center shrink-0 ${
                    isSelected ? 'ring-2 ring-[#D000A8]' : ''
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 text-[#68005F]" strokeWidth={2.2} />
                </div>
                <span className={`text-[9px] font-black leading-[1.15] line-clamp-2 ${isSelected ? 'text-[#68005F]' : 'text-[#111111]'}`}>
                  {isRtl ? tile.labelAr : tile.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* COMPACT CROWN CARD ON MILKY WHITE */}
      <button
        type="button"
        onClick={() => onNavigateTab('baset_card')}
        className="w-full text-start rounded-2xl bg-white border border-[#D000A8]/25 px-3.5 py-2.5 text-[#111111] shadow-xs flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition-transform"
      >
        <div className="basit-icon-frame-3d w-10 h-10 flex items-center justify-center shrink-0">
          <Crown className="w-5 h-5 text-[#68005F]" strokeWidth={2.2} />
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-xs font-black text-[#68005F] leading-tight">
            {isRtl
              ? 'باسط ملك إيديك .. و 7 مميزات في أسرتك'
              : 'BASIT In Your Hands .. 7 Family Perks'}
          </div>
          <div className="text-[10.5px] font-semibold text-[#111111] leading-snug">
            {isRtl
              ? 'من خلال كارت باسط المفضّل · مع باسط حياتك أسهل وأجمل'
              : 'Via your favorite BASIT Card · Making life easier & brighter'}
          </div>
        </div>
      </button>

      {/* INTERACTIVE FILTERED PARTNER OFFERS (Opens on Tile Click or Browsing) */}
      <section ref={partnersShelfRef} className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-black text-[#68005F]">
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
              className="text-[11px] font-black text-[#9B0087] underline cursor-pointer"
            >
              {isRtl ? 'عرض الكل' : 'Show All'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {visiblePartners.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className="group rounded-2xl bg-white border border-[#D000A8]/20 shadow-xs overflow-hidden text-start cursor-pointer hover:border-[#D000A8] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-[88px] w-full bg-white overflow-hidden">
                  <img
                    src={cat.imageUrl}
                    alt={isRtl ? cat.titleAr : cat.titleEn}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="basit-icon-frame-3d absolute bottom-1.5 start-1.5 w-6 h-6 flex items-center justify-center">
                    {render3DCategoryIcon(cat.iconKind)}
                  </div>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <h3 className="text-[11.5px] font-black text-[#68005F] leading-snug line-clamp-1">
                    {isRtl ? cat.titleAr : cat.titleEn}
                  </h3>
                  <p className="text-[10px] font-bold text-[#111111] line-clamp-1">
                    {isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}
                  </p>
                </div>
              </div>
              <div className="px-2.5 pb-2.5">
                <span className="block w-full text-center py-1 rounded-full basit-glass-btn-primary text-white text-[10px] font-black">
                  {isRtl ? 'احجز الآن' : 'Book Now'}
                </span>
              </div>
            </button>
          ))}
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
                <div className="basit-icon-frame-3d w-9 h-9 flex items-center justify-center shrink-0">
                  {render3DCategoryIcon(selectedCategory.iconKind)}
                </div>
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

            <div className="rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 p-3 space-y-1">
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
