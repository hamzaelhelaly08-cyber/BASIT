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
    iconBoxClass: 'bg-[linear-gradient(135deg,#EC4899,#D41872)] text-white',
    matchKinds: ['resort', 'chalets', 'trips'],
  },
  {
    id: 'spa_beauty',
    labelAr: 'سبا وتجميل',
    labelEn: 'Spa & Beauty',
    icon: Sparkles,
    iconBoxClass: 'bg-[linear-gradient(135deg,#A855F7,#7B2B82)] text-white',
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
    iconBoxClass: 'bg-[linear-gradient(135deg,#FACC15,#EAB308)] text-[#2D0720]',
    matchKinds: ['rally_racing', 'trips'],
  },
];

function render3DCategoryIcon(kind: EntertainmentIconKind) {
  switch (kind) {
    case 'circus':
      return <Ticket className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'cinema':
      return <Film className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'park_egypt':
      return <Gamepad2 className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'paintball':
      return <Target className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'rally_racing':
      return <Flag className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'water_park':
      return <Waves className="w-4 h-4 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'nile_cruise':
      return <Ship className="w-4 h-4 text-[#D97706]" strokeWidth={2.2} />;
    case 'honeymoon':
      return <Plane className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'hajj_umrah':
      return <MoonStar className="w-4 h-4 text-[#52B714]" strokeWidth={2.2} />;
    case 'talent':
      return <Trophy className="w-4 h-4 text-[#D41872]" strokeWidth={2.2} />;
    case 'resort':
      return <Palmtree className="w-4 h-4 text-[#52B714]" strokeWidth={2.2} />;
    case 'spa':
      return <Sparkles className="w-4 h-4 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'salt':
      return <Gem className="w-4 h-4 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'trips':
      return <Compass className="w-4 h-4 text-[#F59E0B]" strokeWidth={2.2} />;
    case 'chalets':
      return <Waves className="w-4 h-4 text-[#0EA5E9]" strokeWidth={2.2} />;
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
    <div className="space-y-3 pb-4">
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

      {/* PHONE 1 HERO: "شريكك باسط.. باسط ملك إيديك!" + Family + Dates 700g + 10% Badge */}
      <section
        data-no-islamic
        className="relative overflow-hidden rounded-[26px] border-2 border-[#F3D29B] shadow-[0_14px_34px_-8px_rgba(235,40,133,0.48)] bg-[linear-gradient(160deg,#EB2885_0%,#D41872_45%,#8F0E54_100%)] text-white"
      >
        {/* Top Overlay Headlines */}
        <div className="relative z-10 px-3 pt-3 pb-1 flex items-start justify-between gap-2">
          <div className="text-start space-y-0.5">
            <h1 className="text-[19px] leading-[1.15] font-black text-white drop-shadow-[0_2px_8px_rgba(79,12,54,0.65)]">
              {isRtl ? 'شريكك باسط..' : 'Your Partner BASIT..'}
            </h1>
            <div className="text-[18px] leading-[1.15] font-black text-[#FFE875] drop-shadow-[0_2px_8px_rgba(79,12,54,0.75)]">
              {isRtl ? 'باسط ملك إيديك !' : 'In Your Hands!'}
            </div>
          </div>

          <div className="flex flex-col items-center shrink-0">
            <div className="w-14 h-14 rounded-full bg-white border-2 border-[#F3D29B] shadow-lg overflow-hidden p-0.5">
              <img
                src={BASIT_OFFICIAL_LOGO_PNG}
                alt="BASIT"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <span className="mt-0.5 text-[10px] font-black tracking-wide text-white drop-shadow">
              BASIT باسط
            </span>
          </div>
        </div>

        {/* Center Visual: Happy Family + Dates Gift Box + Mosque Backdrop */}
        <div className="relative mx-2 mt-1 rounded-[20px] overflow-hidden border border-[#F3D29B]/70 shadow-inner">
          <img
            src={familyPerksDatesHeroImg}
            alt={isRtl ? 'عائلة باسط وكارت المزايا وتمور الواحات' : 'BASIT Family Perks & Premium Dates'}
            loading="eager"
            decoding="async"
            className="w-full aspect-[16/10] object-cover object-center"
          />

          {/* Green 700g Dates Offer Pill */}
          <button
            type="button"
            onClick={() => onNavigateTab('baset_food_benefits')}
            className="absolute bottom-2 start-2 px-2.5 py-1 rounded-full bg-[linear-gradient(135deg,#65C41C,#459D0E)] border border-white/85 text-white shadow-lg flex flex-col items-center leading-tight cursor-pointer active:scale-95 transition-transform"
          >
            <span className="text-[9px] font-bold">{isRtl ? 'علينا تمور' : 'Free Dates'}</span>
            <span className="text-[11px] font-black">{isRtl ? '700 جرام' : '700g'}</span>
          </button>

          {/* Red/Gold 10% Discount Badge */}
          <button
            type="button"
            onClick={() => onNavigateTab('baset_food_benefits')}
            className="absolute bottom-2 end-2 w-16 h-16 rounded-full bg-[linear-gradient(145deg,#EF4444,#B91C1C)] border-2 border-[#F3D29B] text-white shadow-xl flex flex-col items-center justify-center text-center leading-none p-1 cursor-pointer active:scale-95 transition-transform"
          >
            <span className="text-[8px] font-bold">{isRtl ? 'خصم' : 'OFF'}</span>
            <span className="text-sm font-black text-[#FFE875]">10%</span>
            <span className="text-[7px] font-bold leading-tight">
              {isRtl ? 'على جميع المنتجات' : 'All Products'}
            </span>
          </button>
        </div>

        {/* Bottom Ribbon Pill inside Hero */}
        <div className="px-3 py-2.5 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigateTab('baset_card')}
            className="px-5 py-1.5 rounded-full bg-[linear-gradient(135deg,#4F0C36,#8F0E54,#D41872)] border border-[#F3D29B] text-white text-xs font-black shadow-[0_6px_16px_rgba(29,5,24,0.45)] cursor-pointer hover:brightness-110 transition-all"
          >
            {isRtl ? 'مع كل طلب .. كارت المزايا' : 'With Every Order .. Benefits Card'}
          </button>
        </div>
      </section>

      {/* PHONE 1 SECTION TITLE PILL: "مميزات .. لك ولأسرتك" */}
      <div className="flex justify-center pt-0.5">
        <div className="px-6 py-1.5 rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-xs font-black shadow-[0_6px_18px_-4px_rgba(235,40,133,0.52)]">
          {isRtl ? 'مميزات .. لك ولأسرتك' : 'Benefits .. For You & Your Family'}
        </div>
      </div>

      {/* PHONE 1 GRID: 2 Rows x 5 Columns = 10 Interactive Benefit Icons */}
      <section className="rounded-[24px] bg-white/95 dark:bg-[#33092A] border border-[#E5B869]/75 p-2.5 shadow-sm">
        <div className="grid grid-cols-5 gap-1.5">
          {TEN_FAMILY_TILES.map((tile) => {
            const Icon = tile.icon;
            const isSelected = selectedTileId === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleTileClick(tile)}
                className={`min-h-[82px] px-1 py-2 rounded-2xl flex flex-col items-center justify-start gap-1.5 text-center transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-[#F8D7EA] dark:bg-[#4F0C36] border-2 border-[#D41872] shadow-md'
                    : 'bg-[#FDF4F9] dark:bg-[#1D0518]/85 border border-[#E9C6D9] dark:border-[#E5B869]/40 hover:border-[#D41872]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl ${tile.iconBoxClass} flex items-center justify-center shadow-sm border border-white/60 shrink-0`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2.2} />
                </div>
                <span className="text-[9px] font-black text-[#2D0720] dark:text-[#FDF6F8] leading-[1.18] line-clamp-2">
                  {isRtl ? tile.labelAr : tile.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PHONE 1 BOTTOM CROWN BANNER: "باسط تطبيقك في التميز — 7 مميزات لي أسرتك" */}
      <button
        type="button"
        onClick={() => onNavigateTab('baset_card')}
        className="w-full text-start relative overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#4F0C36_0%,#8F0E54_48%,#D41872_100%)] border-2 border-[#F3D29B] px-3.5 py-3 text-white shadow-[0_12px_28px_-6px_rgba(212,24,114,0.45)] flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition-transform"
      >
        <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#F3D29B,#C98E42)] border border-white/70 flex items-center justify-center shrink-0 shadow-lg">
          <Crown className="w-7 h-7 text-[#4F0C36]" strokeWidth={2.2} />
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-xs font-black text-[#F3D29B] leading-tight">
            {isRtl
              ? 'باسط ملك إيديك .. و 7 مميزات في أسرتك'
              : 'BASIT In Your Hands .. 7 Family Perks'}
          </div>
          <div className="text-[10.5px] font-bold text-white/95 leading-snug">
            {isRtl
              ? 'من خلال كارت باسط المفضّل · مع باسط حياتك أسهل وأجمل'
              : 'Via your favorite BASIT Card · Making life easier & brighter'}
          </div>
        </div>

        <div className="shrink-0 text-end">
          <div className="text-sm font-black text-white">باسط</div>
          <div className="text-[8.5px] font-bold text-[#F3D29B]">
            {isRtl ? 'تطبيقك في التميز' : 'Excellence App'}
          </div>
        </div>
      </button>

      {/* INTERACTIVE FILTERED PARTNER OFFERS (Opens on Tile Click or Browsing) */}
      <section ref={partnersShelfRef} className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-black text-[#4F0C36] dark:text-[#F3D29B]">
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
              className="text-[11px] font-black text-[#D41872] dark:text-[#F3D29B] underline cursor-pointer"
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
              className="group rounded-[20px] bg-white dark:bg-[#33092A] border border-[#E5B869]/70 shadow-xs overflow-hidden text-start cursor-pointer hover:border-[#D41872] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[#FDF4F9] dark:bg-[#1D0518] overflow-hidden">
                  <img
                    src={cat.imageUrl}
                    alt={isRtl ? cat.titleAr : cat.titleEn}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full ${
                      cat.imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'
                    } group-hover:scale-105 transition-transform duration-300`}
                  />
                  <div className="absolute bottom-1.5 start-1.5 w-6 h-6 rounded-lg bg-white border border-[#E5B869]/60 shadow-xs flex items-center justify-center">
                    {render3DCategoryIcon(cat.iconKind)}
                  </div>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <h3 className="text-[11.5px] font-black text-[#2D0720] dark:text-white leading-snug line-clamp-1">
                    {isRtl ? cat.titleAr : cat.titleEn}
                  </h3>
                  <p className="text-[10px] font-bold text-[#D41872] dark:text-[#F3D29B] line-clamp-1">
                    {isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}
                  </p>
                </div>
              </div>
              <div className="px-2.5 pb-2.5">
                <span className="block w-full text-center py-1 rounded-full bg-[linear-gradient(135deg,#EB2885,#D41872)] text-white text-[10px] font-black">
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
          className="fixed inset-0 z-50 bg-[#1D0518]/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[406px] max-h-[88dvh] overflow-y-auto rounded-[24px] bg-white dark:bg-[#33092A] text-[#2D0720] dark:text-[#FDF6F8] border border-[#E5B869] shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FDF4F9] border border-[#E5B869]/60 flex items-center justify-center shrink-0">
                  {render3DCategoryIcon(selectedCategory.iconKind)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-[#2D0720] dark:text-white leading-snug">
                    {isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                  </h3>
                  <p className="text-[11px] font-bold text-[#D41872] dark:text-[#F3D29B] leading-snug">
                    {isRtl ? selectedCategory.partnerAr : selectedCategory.partnerEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label={isRtl ? 'إغلاق' : 'Close'}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-[#2D0720] dark:text-white" />
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[#E5B869]/50 bg-[#FDF4F9] dark:bg-[#1D0518] aspect-[16/10] w-full">
              <img
                src={selectedCategory.imageUrl}
                alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                decoding="async"
                className={`w-full h-full ${
                  selectedCategory.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D41872] dark:text-[#F3D29B]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{isRtl ? selectedCategory.locationAr : selectedCategory.locationEn}</span>
            </div>

            <p className="text-xs text-[#74365C] dark:text-[#FDF6F8]/90 leading-relaxed">
              {isRtl ? selectedCategory.summaryAr : selectedCategory.summaryEn}
            </p>

            <div className="rounded-2xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/45 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#D41872] dark:text-[#F3D29B]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isRtl ? 'شروط الاستفادة:' : 'Terms:'}</span>
              </div>
              <p className="text-[11px] text-[#74365C] dark:text-[#FDF6F8]/85 leading-relaxed">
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
                  className="min-h-[42px] w-full px-3 rounded-xl bg-[#FDF4F9] dark:bg-[#4F0C36] border border-[#E5B869]/50 text-xs focus:outline-none"
                />
              </div>
            )}

            {cardActivated ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleReserveCategory(selectedCategory)}
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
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
                className="min-h-[46px] w-full rounded-xl bg-[linear-gradient(135deg,#EB2885,#D41872,#8F0E54)] border border-[#F3D29B] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md"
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
