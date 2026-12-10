import React, { useMemo, useState } from 'react';
import {
  Ticket,
  Film,
  Gamepad2,
  Target,
  Palmtree,
  Sparkles,
  Gem,
  Compass,
  Waves,
  MapPin,
  ShieldCheck,
  Lock,
  CheckCircle2,
  PartyPopper,
  CalendarCheck2,
  Flag,
  Ship,
  Plane,
  MoonStar,
  Trophy,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../data/phase1Data';
import {
  BASIT_OFFICIAL_CARD_ASSET,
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
    case 'park_egypt':
      return <Gamepad2 className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'paintball':
      return <Target className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'rally_racing':
      return <Flag className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'water_park':
      return <Waves className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'nile_cruise':
      return <Ship className="w-4.5 h-4.5 text-[#D97706]" strokeWidth={2.2} />;
    case 'honeymoon':
      return <Plane className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'hajj_umrah':
      return <MoonStar className="w-4.5 h-4.5 text-[#52B714]" strokeWidth={2.2} />;
    case 'talent':
      return <Trophy className="w-4.5 h-4.5 text-[#E91E79]" strokeWidth={2.2} />;
    case 'resort':
      return <Palmtree className="w-4.5 h-4.5 text-[#52B714]" strokeWidth={2.2} />;
    case 'spa':
      return <Sparkles className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'salt':
      return <Gem className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
    case 'trips':
      return <Compass className="w-4.5 h-4.5 text-[#F59E0B]" strokeWidth={2.2} />;
    case 'chalets':
      return <Waves className="w-4.5 h-4.5 text-[#0EA5E9]" strokeWidth={2.2} />;
  }
}

/** 3D Glossy Coupon Pill with Ticket Notches & Depth Shadow */
const Coupon3DBadge: React.FC<{ label: string }> = ({ label }) => (
  <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79_55%,#B80D57)] text-white px-2.5 py-1.5 shadow-[0_6px_14px_rgba(233,30,121,0.35),inset_0_1px_1px_rgba(255,255,255,0.55)] border border-[#FFB3CE]/80 flex items-center justify-center gap-1.5">
    <span
      aria-hidden="true"
      className="w-2.5 h-2.5 rounded-full bg-white dark:bg-[#1F1F24] -ms-3.5 shrink-0 shadow-inner"
    />
    <Ticket className="w-3.5 h-3.5 text-[#FFE066] shrink-0 drop-shadow-xs" />
    <span className="text-[10px] font-black tracking-tight text-center leading-tight line-clamp-1">
      {label}
    </span>
    <span
      aria-hidden="true"
      className="w-2.5 h-2.5 rounded-full bg-white dark:bg-[#1F1F24] -me-3.5 shrink-0 shadow-inner"
    />
  </div>
);

/** Unified Fuchsia Pink Pill Ribbon for Contracted Bookings (Matching BASIT Identity) */
const ContractedRibbon: React.FC<{ label: string }> = ({ label }) => (
  <div className="pointer-events-none absolute top-1.5 inset-x-1.5 z-10 flex justify-center">
    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-[10px] font-black shadow-[0_4px_10px_rgba(233,30,121,0.38)] border border-white/80 tracking-normal whitespace-nowrap text-center">
      {label}
    </span>
  </div>
);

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
  const [activeHub, setActiveHub] = useState<'entertainment_parties' | 'spa_salt'>(
    'entertainment_parties'
  );
  const [selectedCategory, setSelectedCategory] = useState<FamilyEntertainmentCategoryItem | null>(
    null
  );
  const [bookingNotes, setBookingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const entertainmentPartiesList = useMemo(
    () => FAMILY_ENTERTAINMENT_CATEGORIES.filter((c) => c.group === 'entertainment_parties'),
    []
  );

  const spaSaltList = useMemo(
    () => FAMILY_ENTERTAINMENT_CATEGORIES.filter((c) => c.group === 'spa_salt'),
    []
  );

  const contractedBookingsList = useMemo(
    () => FAMILY_ENTERTAINMENT_CATEGORIES.filter((c) => c.group === 'contracted_bookings'),
    []
  );

  const displayedPrimaryList =
    activeHub === 'entertainment_parties' ? entertainmentPartiesList : spaSaltList;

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
    <div className="space-y-3.5 pb-4">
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
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-white dark:bg-[#140E1C]">
          <img
            src={BASET_ENTERTAINMENT_HERO_ASSET}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-30"
          />
          <img
            src={BASET_ENTERTAINMENT_HERO_ASSET}
            alt={isRtl ? 'الترفيه والرحلات والحفلات' : 'BASIT Leisure & Parties'}
            loading="eager"
            decoding="async"
            className="relative z-0 w-full h-full object-contain"
          />
        </div>

        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0 flex-1">
            <h1 className="text-sm sm:text-base font-bold text-white leading-snug">
              {isRtl ? 'حفلات ورحلات ترفيهية وعائلية' : 'Parties, Trips & Family Leisure'}
            </h1>
            <p className="text-[11px] text-white/95 leading-snug">
              {isRtl
                ? 'تطبيق باسط لخدمة إعاشة التغذية · الحفلات والعافية والحجوزات التعاقدية'
                : 'BASIT Catering Service · Entertainment, Spa & Contracted Bookings'}
            </p>
          </div>

          <div className="w-16 shrink-0 rounded-lg overflow-hidden border border-white/70 bg-white shadow-sm p-0.5">
            <img
              src={BASIT_OFFICIAL_CARD_ASSET}
              alt="كارت باسط الرسمي — الوجه الأمامي والخلفي"
              loading="eager"
              decoding="async"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Two Primary 3D Grouped Hub Icons (Zero Duplication) */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveHub('entertainment_parties')}
          className={`relative min-h-[78px] p-3 rounded-[20px] flex items-center gap-2.5 text-start cursor-pointer transition-all border ${
            activeHub === 'entertainment_parties'
              ? 'bg-[linear-gradient(135deg,#FFF3F8,#FFFFFF)] dark:bg-[#2A1B28] border-[#E91E79] shadow-[0_8px_18px_rgba(233,30,121,0.18)]'
              : 'bg-white dark:bg-[#1F1F24] border-[#ECECF2] dark:border-[#3B243A] hover:border-[#FF4D8D]/50'
          }`}
        >
          {/* 3D Embossed Icon Box */}
          <div className="w-11 h-11 rounded-2xl bg-[linear-gradient(145deg,#FF5C97,#E91E79)] shadow-[0_6px_12px_rgba(233,30,121,0.35),inset_0_2px_2px_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0">
            <PartyPopper className="w-5.5 h-5.5 text-white drop-shadow-xs" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-[#1F1F24] dark:text-white leading-tight">
              {isRtl ? 'حفلات ورحلات ترفيهية وعائلية' : 'Parties, Trips & Family Fun'}
            </div>
            <div className="text-[9.5px] font-bold text-[#E91E79] dark:text-[#FF4D8D] mt-0.5">
              {isRtl ? 'السيرك · السينما · بارك إيجيبت · ببجي · AutoVrooom' : 'Circus · Cinema · Park EG · PUBG · AutoVrooom'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveHub('spa_salt')}
          className={`relative min-h-[78px] p-3 rounded-[20px] flex items-center gap-2.5 text-start cursor-pointer transition-all border ${
            activeHub === 'spa_salt'
              ? 'bg-[linear-gradient(135deg,#F0F9FF,#FFFFFF)] dark:bg-[#192836] border-[#0EA5E9] shadow-[0_8px_18px_rgba(14,165,233,0.18)]'
              : 'bg-white dark:bg-[#1F1F24] border-[#ECECF2] dark:border-[#3B243A] hover:border-[#0EA5E9]/50'
          }`}
        >
          {/* 3D Embossed Wellness Icon Box */}
          <div className="w-11 h-11 rounded-2xl bg-[linear-gradient(145deg,#38BDF8,#0284C7)] shadow-[0_6px_12px_rgba(14,165,233,0.35),inset_0_2px_2px_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0">
            <Gem className="w-5.5 h-5.5 text-white drop-shadow-xs" />
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-[#1F1F24] dark:text-white leading-tight">
              {isRtl ? 'السبا وبيت الملح' : 'Spa & Salt House'}
            </div>
            <div className="text-[9.5px] font-bold text-[#0284C7] dark:text-[#38BDF8] mt-0.5">
              {isRtl ? 'جلسات الاسترخاء والاستشفاء' : 'Wellness & Halotherapy'}
            </div>
          </div>
        </button>
      </div>

      {/* Parties & Events Card with 3D Coupon when Entertainment Hub is Active */}
      {activeHub === 'entertainment_parties' && (
        <div className="rounded-[20px] bg-[linear-gradient(135deg,#FFF3F8,#FFFFFF)] dark:bg-[#2A1B28] border border-[#FFB3CE] dark:border-[#3B243A] p-3 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-[#E91E79] dark:text-[#FF4D8D] leading-snug">
                {isRtl ? 'حفلات ومناسبات العائلة' : 'Cardholder Family Parties'}
              </div>
              <div className="text-[10.5px] font-medium text-[#5C5C66] dark:text-[#E2D9F3]">
                {isRtl
                  ? 'تنظيم الحفلات والمناسبات الخاصة للعائلات والمتعاقدين'
                  : 'Weddings, birthdays & events for contracted staff'}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('basit:open-catering-modal', { detail: 'events_conference_quote' })
                )
              }
              className="min-h-[40px] px-3.5 rounded-xl bg-[linear-gradient(135deg,#FF4D8D,#E91E79)] text-white text-[11px] font-black shrink-0 cursor-pointer shadow-sm"
            >
              {isRtl ? 'حجز حفلة' : 'Book Party'}
            </button>
          </div>
          <Coupon3DBadge
            label={isRtl ? 'استفيد بالخصم مع باسط 10%' : 'Enjoy 10% Off with BASIT'}
          />
        </div>
      )}

      {/* Selected Hub Items Grid (Entertainment Parties OR Spa & Salt) — Unified Size */}
      <div className="grid grid-cols-2 gap-2.5 items-stretch">
        {displayedPrimaryList.map((cat, index) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`group text-start rounded-[18px] overflow-hidden bg-white dark:bg-[#1F1F24] border border-[#ECECF2] dark:border-[#3B243A] hover:border-[#FF4D8D] shadow-xs flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98] ${
              displayedPrimaryList.length % 2 !== 0 && index === displayedPrimaryList.length - 1
                ? 'col-span-2 sm:col-span-1'
                : ''
            }`}
          >
            <div className="flex flex-col">
              <div
                className={`relative w-full overflow-hidden bg-white dark:bg-[#140E1C] ${
                  cat.imageAspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-square'
                }`}
              >
                <img
                  src={cat.imageUrl}
                  alt={isRtl ? cat.titleAr : cat.titleEn}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`relative z-0 w-full h-full ${
                    cat.imageFit === 'contain'
                      ? 'object-contain p-1.5'
                      : 'object-cover object-center'
                  } group-hover:scale-[1.03] transition-transform duration-300`}
                />
                <div className="absolute bottom-1.5 start-1.5 z-10 w-7 h-7 rounded-lg bg-white border border-[#ECECF2] shadow-sm flex items-center justify-center">
                  {render3DCategoryIcon(cat.iconKind)}
                </div>
              </div>

              <div className="px-2.5 pt-2 pb-1 space-y-1">
                <h2 className="text-xs font-black text-[#1F1F24] dark:text-[#FFFFFF] leading-snug">
                  {isRtl ? cat.titleAr : cat.titleEn}
                </h2>
                <p className="text-[10px] font-medium text-[#5C5C66] dark:text-[#F9F9FB]/80 leading-snug">
                  {isRtl ? cat.partnerAr : cat.partnerEn}
                </p>
              </div>
            </div>

            <div className="px-2 pb-2 pt-1">
              <Coupon3DBadge label={isRtl ? cat.discountBadgeAr : cat.discountBadgeEn} />
            </div>
          </button>
        ))}
      </div>

      {/* Unified Contracted Bookings Section — Identical Card Size (2-Column Grid) & Fuchsia Pink Badge */}
      <section aria-label={isRtl ? 'حجوزات تعاقدية' : 'Contracted Bookings'} className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[linear-gradient(145deg,#FF5C97,#E91E79)] shadow-[0_4px_10px_rgba(233,30,121,0.28)] flex items-center justify-center shrink-0">
              <CalendarCheck2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-xs font-black text-[#1F1F24] dark:text-white leading-tight">
                {isRtl ? 'حجوزات تعاقدية' : 'Contracted Bookings'}
              </h2>
              <p className="text-[10px] font-medium text-[#5C5C66] dark:text-[#E2D9F3]">
                {isRtl
                  ? 'بيكالباتروس · الأقصر وأسوان · ماليزيا · الحج والعمرة · القرى والرحلات والشاليهات'
                  : 'Pickalbatros · Nile Cruise · Malaysia · Hajj & Umrah · Resorts & Chalets'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          {contractedBookingsList.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className="group text-start rounded-[18px] overflow-hidden bg-white dark:bg-[#1F1F24] border border-[#ECECF2] dark:border-[#3B243A] hover:border-[#FF4D8D] shadow-xs flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98]"
            >
              <div className="flex flex-col">
                <div
                  className={`relative w-full overflow-hidden bg-white dark:bg-[#140E1C] ${
                    cat.imageAspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-square'
                  }`}
                >
                  <img
                    src={cat.imageUrl}
                    alt={isRtl ? cat.titleAr : cat.titleEn}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`relative z-0 w-full h-full ${
                      cat.imageFit === 'contain'
                        ? 'object-contain p-1.5'
                        : 'object-cover object-center'
                    } group-hover:scale-[1.03] transition-transform duration-300`}
                  />
                  <div className="absolute bottom-1.5 start-1.5 z-10 w-7 h-7 rounded-lg bg-white border border-[#ECECF2] shadow-sm flex items-center justify-center">
                    {render3DCategoryIcon(cat.iconKind)}
                  </div>
                </div>

                <div className="px-2.5 pt-2 pb-1 space-y-1">
                  <h3 className="text-xs font-black text-[#1F1F24] dark:text-white leading-snug">
                    {isRtl ? cat.titleAr : cat.titleEn}
                  </h3>
                  <p className="text-[10px] font-bold text-[#E91E79] dark:text-[#FF4D8D] leading-snug">
                    {isRtl ? cat.discountBadgeAr : cat.discountBadgeEn}
                  </p>
                </div>
              </div>

              <div className="px-2 pb-2 pt-1">
                <Coupon3DBadge label={isRtl ? cat.discountBadgeAr : cat.discountBadgeEn} />
              </div>
            </button>
          ))}
        </div>
      </section>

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

            <div
              className={`relative rounded-2xl overflow-hidden border border-[#ECECF2] bg-white dark:bg-[#140E1C] ${
                selectedCategory.imageAspect === 'portrait'
                  ? 'aspect-[3/4] w-full max-w-[280px] mx-auto'
                  : 'aspect-square w-full max-w-[320px] mx-auto'
              }`}
            >
              <img
                src={selectedCategory.imageUrl}
                alt={isRtl ? selectedCategory.titleAr : selectedCategory.titleEn}
                decoding="async"
                className={`relative z-0 w-full h-full ${
                  selectedCategory.imageFit === 'contain'
                    ? 'object-contain p-2'
                    : 'object-cover object-center'
                }`}
              />
            </div>

            {selectedCategory.group === 'entertainment_parties' && (
              <Coupon3DBadge
                label={isRtl ? selectedCategory.discountBadgeAr : selectedCategory.discountBadgeEn}
              />
            )}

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
