import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Bell,
  UserRound,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  X,
  Building2,
  UtensilsCrossed,
  HeartPulse,
  Globe,
  Factory,
  Sparkles,
  Siren,
  Menu,
  Rocket,
  Box,
  Gift,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import type { AndroidModalType } from './AndroidCateringModals';

import cateringVipImg from '../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import healthyProgramImg from '../assets/images/program_fit_life_1797153734494.jpg';
import microwaveMealBoxesImg from '../assets/images/basit_microwave_meal_boxes_1795562708424.jpg';

import basitMicrowaveIcon from '../assets/images/basit_microwave_box_icon_1797267471279.jpg';
import chefToqueFactoryImg from '../assets/images/chef_toque_factory_card_1797267472429.jpg';
import freshSealImg from '../assets/images/fresh_daily_seal_1797267472379.jpg';

const BASIT_CARD_IMG = '/assets/aistudio/image_34dded3f.png';
const EMERGENCY_24_7_IMG = '/assets/aistudio/image_bf06c009.png';
const HACCP_OFFICIAL_IMG = '/assets/aistudio/image_51eee4e8.png';
const GNH_OFFICIAL_BANNER_IMG = '/assets/aistudio/Gemini_Generated_Image_nqu3ubnqu3ubnqu3_49b644c0.jpeg';
const BASIT_HEALTHY_EMBLEM_IMG = '/assets/aistudio/basit_healthy_icon.png';
const BASIT_ZERO_EMBLEM_IMG = '/assets/aistudio/basit_zero_icon.png';

interface Phase1HomeViewProps {
  lang: LanguageCode;
  isOwnerAdmin?: boolean;
  isAuthenticated?: boolean;
  userDisplayName?: string;
  cartCount?: number;
  rewardUnreadCount?: number;
  rewardPointsBalance?: number;
  onToggleLanguage?: () => void;
  onNavigateSection: (section: string, kitchenId?: CentralKitchenId) => void;
  onOpenAuthGate: () => void;
  onOpenOwnerPortal: () => void;
  onOpenCart?: () => void;
  onOpenCateringModal?: (modal: AndroidModalType, preselectedKitchenName?: string) => void;
}

export const Phase1HomeView: React.FC<Phase1HomeViewProps> = ({
  lang,
  isOwnerAdmin = false,
  cartCount = 0,
  rewardUnreadCount = 0,
  rewardPointsBalance = 0,
  onToggleLanguage,
  onNavigateSection,
  onOpenAuthGate,
  onOpenOwnerPortal,
  onOpenCart,
  onOpenCateringModal,
}) => {
  const isRtl = lang === 'ar';
  const NavArrow = isRtl ? ArrowLeft : ArrowRight;

  const [searchQuery, setSearchQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartScrollRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);

  const heroSlides = useMemo(
    () => [
      {
        id: 'hospitality',
        kickerAr: 'الضيافة والمؤتمرات',
        kickerEn: 'Hospitality & Events',
        titleAr: 'الضيافة والمؤتمرات الكبرى',
        titleEn: 'Hospitality & Grand Conferences',
        subAr: 'تجهيز بوفيهات 5 نجوم للمؤتمرات والفعاليات',
        subEn: '5-star banquet & event catering service',
        ctaAr: 'اطلب الآن',
        ctaEn: 'Order Now',
        image: cateringVipImg,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'healthy',
        kickerAr: 'أنظمة غذائية متوازنة',
        kickerEn: 'Healthy Programs',
        titleAr: 'البرامج الغذائية الصحية',
        titleEn: 'Healthy Nutrition Programs',
        subAr: 'وجبات محسوبة السعرات للياقة والصحة اليومية',
        subEn: 'Macro-balanced daily meal subscriptions',
        ctaAr: 'اختر باقتك',
        ctaEn: 'Choose Plan',
        image: healthyProgramImg,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'baset_meals',
        kickerAr: 'وجبات باسط الطازجة',
        kickerEn: 'BASIT Meals',
        titleAr: 'وجبات باسط اليومية',
        titleEn: 'Daily BASIT Meals',
        subAr: 'وجبات جاهزة للتسخين، الشركات، والإطعام المنظم',
        subEn: 'Fresh microwave-ready & organized meal boxes',
        ctaAr: 'تصفح الوجبات',
        ctaEn: 'Browse Meals',
        image: microwaveMealBoxesImg,
        onClick: () => onNavigateSection('baset_meals'),
      },
      {
        id: 'export',
        kickerAr: 'قطاع استراتيجي · عينك وفريقك داخل مصر',
        kickerEn: 'Strategic Sector · Your Eyes & Team in Egypt',
        titleAr: '🌍 حصاد النيل الأخضر',
        titleEn: '🌍 Green Nile Harvest',
        subAr: 'عينك وفريقك داخل مصر · إشراف وتصدير زراعي مباشر',
        subEn: 'Your Eyes & Export Team in Egypt from farm to vessel',
        ctaAr: 'افتح القطاع',
        ctaEn: 'Open Sector',
        image: GNH_OFFICIAL_BANNER_IMG,
        onClick: () => onNavigateSection('gnh_export'),
      },
    ],
    [onNavigateSection]
  );

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const width = el.clientWidth;
    if (!width) return;
    const targetLeft = isRtl ? -idx * width : idx * width;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setHeroIndex(idx);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = (heroIndex + 1) % heroSlides.length;
      scrollToSlide(next);
    }, 6000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroIndex, heroSlides.length, isRtl]);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || !el.clientWidth) return;
    const raw = Math.abs(el.scrollLeft) / el.clientWidth;
    const rounded = Math.min(heroSlides.length - 1, Math.max(0, Math.round(raw)));
    if (rounded !== heroIndex) {
      setHeroIndex(rounded);
    }
  };

  const quickActionCards = useMemo(
    () => [
      {
        id: 'emergency',
        titleAr: 'طوارئ 24/7',
        titleEn: '24/7 Relief',
        image: EMERGENCY_24_7_IMG,
        imgClassName:
          'w-full h-full object-cover object-center scale-[1.32] brightness-[1.12] contrast-[1.2]',
        cardBgClass: 'bg-white',
        onClick: () => onOpenCateringModal?.('emergency_catering'),
      },
      {
        id: 'card',
        titleAr: 'كارت باسط',
        titleEn: 'BASIT Card',
        image: BASIT_CARD_IMG,
        imgClassName:
          'w-full h-full object-cover object-left origin-[38.8%_50.9%] scale-[1.95] translate-x-[11.2%]',
        cardBgClass: 'bg-[#F3F3F3]',
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'healthy',
        titleAr: 'باسط هيلثي',
        titleEn: 'BASIT Healthy',
        image: BASIT_HEALTHY_EMBLEM_IMG,
        imgClassName:
          'w-full h-full object-cover object-center scale-[1.06]',
        cardBgClass: 'bg-[#2C0630]',
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'baset_meals',
        titleAr: 'وجبات باسط',
        titleEn: 'BASIT Meals',
        image: basitMicrowaveIcon,
        imgClassName:
          'w-full h-full object-cover object-[50%_52%] origin-[50%_52%] scale-[1.70]',
        cardBgClass: 'bg-[#20031C]',
        onClick: () => onNavigateSection('baset_meals'),
      },
    ],
    [onNavigateSection, onOpenCateringModal]
  );

  const searchDirectory = useMemo(
    () => [
      {
        id: 'menus',
        titleAr: 'تنظيم الضيافة والمؤتمرات والمنيوهات',
        titleEn: 'Hospitality, Buffets & Menus',
        keywords: 'ضيافة مؤتمر بوفيه منيو فندق حفلات افراح قاعات',
        icon: Building2,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'baset_meals',
        titleAr: 'وجبات باسط والخير والإعاشة',
        titleEn: 'BASIT Meals & Charity',
        keywords: 'وجبة وجبات افطار اطعام خير اغاثة ميكروويف',
        icon: UtensilsCrossed,
        onClick: () => onNavigateSection('baset_meals'),
      },
      {
        id: 'healthy',
        titleAr: 'البرامج الغذائية والتغذية الصحية',
        titleEn: 'Healthy Nutrition Programs',
        keywords: 'صحي رشاقة فيت لايف باور دايت جيم',
        icon: HeartPulse,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'central_kitchens',
        titleAr: 'المصانع وتوريد الوجبات والمطابخ المركزية',
        titleEn: 'Central Kitchens & Factory Supply',
        keywords: 'مطبخ مركزي مصنع مصانع توريد وجبات شيف',
        icon: Factory,
        onClick: () => onNavigateSection('central_kitchens'),
      },
      {
        id: 'quotation',
        titleAr: 'التعاقدات وطلب عرض سعر',
        titleEn: 'Corporate Contracting & RFQ',
        keywords: 'تعاقد شركات تسعير عرض سعر مستشفى مدرسة',
        icon: ShieldCheck,
        onClick: () => onNavigateSection('quotation'),
      },
      {
        id: 'gnh_export',
        titleAr: 'حصاد النيل الأخضر للتصدير',
        titleEn: 'Green Nile Harvest Export',
        keywords: 'تصدير حصاد النيل زراعي موالح فواكه خضار',
        icon: Globe,
        onClick: () => onNavigateSection('gnh_export'),
      },
      {
        id: 'baset_card',
        titleAr: 'كارت باسط والمزايا',
        titleEn: 'BASIT Card & Benefits',
        keywords: 'كارت مزايا خصم ترفيه عروض',
        icon: Sparkles,
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'basit_zero',
        titleAr: 'باسط زيرو — برنامج نمو المطاعم الناشئة',
        titleEn: 'BASIT ZERO — Restaurant Growth (0% Commission)',
        keywords: 'زيرو مطعم مطاعم ناشئة مطابخ منزلية براند نمو عمولة صفر تسجيل',
        icon: Rocket,
        onClick: () => onNavigateSection('basit_zero'),
      },
      {
        id: 'ai_studio',
        titleAr: 'استوديو باسط الذكي والعرض ثلاثي الأبعاد',
        titleEn: 'BASIT Smart AI & 3D Studio',
        keywords: 'ذكاء شات صوت مباشر تفريغ بحث دلالي فرز تقييم 3D مجسم chatbot live voice transcribe',
        icon: Sparkles,
        onClick: () => onNavigateSection('ai_studio'),
      },
      {
        id: 'daily_rewards',
        titleAr: 'عجلة جوائز باسط اليومية',
        titleEn: 'BASIT Daily Rewards Wheel',
        keywords: 'عجلة جوائز هدايا نقاط كاش باك قسيمة يومية خصم كارت باسط daily rewards wheel',
        icon: Gift,
        onClick: () => onNavigateSection('daily_rewards'),
      },
      {
        id: 'emergency',
        titleAr: 'وجبات الطوارئ والإغاثة 24/7',
        titleEn: '24/7 Emergency Catering',
        keywords: 'طوارئ اغاثة عاجل 24',
        icon: Siren,
        onClick: () => onOpenCateringModal?.('emergency_catering'),
      },
    ],
    [onNavigateSection, onOpenCateringModal]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return searchDirectory.filter(
      (item) =>
        item.titleAr.toLowerCase().includes(normalizedQuery) ||
        item.titleEn.toLowerCase().includes(normalizedQuery) ||
        item.keywords.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery, searchDirectory]);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="w-full flex flex-col text-white selection:bg-[#F5B335] selection:text-[#260422]"
    >
      {/* 1. COMPACT STICKY MOBILE APP BAR */}
      <header className="sticky top-0 z-30 px-4 pt-[max(8px,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2 bg-[#280524]/95 backdrop-blur-md border-b border-[#F5B335]/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            data-no-islamic
            className="w-9 h-9 rounded-full border-2 border-[#F5B335] bg-[#360831] p-0.5 shadow-[0_0_10px_rgba(245,179,53,0.35)] shrink-0 overflow-hidden"
          >
            <img
              src={BASIT_OFFICIAL_LOGO_PNG}
              alt="BASIT"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="text-[14px] font-black text-[#FFD966] tracking-tight leading-snug">
              {isRtl ? 'باسط | BASIT' : 'BASIT | باسط'}
            </h1>
            <p className="text-[10px] font-bold text-[#F5B335]/85 leading-snug">
              {isRtl ? 'للضيافة والتموين' : 'Hospitality & Catering'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isRtl ? 'تبديل اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
              className="h-10 px-2.5 rounded-xl bg-[#380A34] border border-[#F5B335]/45 hover:border-[#FFD966] text-[#FFD966] text-[11px] font-black flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              {isRtl ? 'EN' : 'عربي'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            aria-label={isRtl ? 'الإشعارات وسلة الطلبات' : 'Notifications & Cart'}
            className="relative w-10 h-10 rounded-xl bg-[#380A34] border border-[#F5B335]/45 hover:border-[#FFD966] text-[#FFD966] flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F5B335] text-[#260422] text-[9px] font-black flex items-center justify-center shadow-sm tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            aria-label={isRtl ? 'حسابي' : 'Account'}
            className="w-10 h-10 rounded-xl bg-[#380A34] border border-[#F5B335]/45 hover:border-[#FFD966] text-[#FFD966] flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <UserRound className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={isRtl ? 'كل الخدمات والواجهات الإضافية' : 'All Services Menu'}
            title={isRtl ? 'قائمة جميع خدمات باسط' : 'All BASIT Services'}
            className="w-10 h-10 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" strokeWidth={2.5} />
          </button>
        </div>
      </header>

      {/* CAREEM / TALABAT / BOOKING MOBILE FEED WITH BREATHING ROOM */}
      <div className="px-4 pt-3.5 pb-6 space-y-4">
        {/* 2. SPACIOUS CAREEM / AIRBNB SEARCH BAR */}
        <div className="relative">
          <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-2xl bg-[#380A34] border border-[#F5B335]/50 focus-within:border-[#FFD966] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] transition-colors">
            <Search className="w-4 h-4 text-[#FFD966]/85 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isRtl
                  ? 'ابحث عن وجبة، مؤتمر، تعاقد، أو خدمة...'
                  : 'Search meals, events, contracts...'
              }
              aria-label={isRtl ? 'بحث سريع في خدمات باسط' : 'Search BASIT'}
              className="w-full min-w-0 bg-transparent text-xs font-bold text-white placeholder:text-white/60 focus:outline-none"
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                className="w-6 h-6 rounded-full bg-white/10 text-white/80 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {normalizedQuery.length > 0 && (
            <div
              data-no-islamic
              className="absolute inset-x-0 top-13 z-40 rounded-2xl bg-[#360831] border border-[#FFD966]/75 p-2 space-y-1 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.85)] max-h-64 overflow-y-auto"
            >
              {filteredResults.length === 0 ? (
                <div className="px-3 py-2.5 text-xs font-bold text-white/75 text-center">
                  {isRtl ? 'لا توجد نتائج مطابقة لبحثك' : 'No matching services found'}
                </div>
              ) : (
                filteredResults.map((res) => {
                  const Icon = res.icon;
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        res.onClick();
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl hover:bg-[#4A0E44] text-start flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#260422] border border-[#F5B335]/45 text-[#FFD966] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-xs font-black text-white leading-snug">
                          {isRtl ? res.titleAr : res.titleEn}
                        </span>
                      </div>
                      <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* 3. REDUCED HEIGHT HERO SLIDER (15% LOWER HEIGHT) */}
        <section
          data-no-islamic
          aria-label={isRtl ? 'الخدمات الرئيسية' : 'Main Services Slider'}
          className="relative h-[158px] sm:h-[172px] rounded-2xl overflow-hidden border border-[#F5B335]/50 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] bg-[#32072D]"
        >
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            onPointerDown={(e) => {
              const el = carouselRef.current;
              if (!el) return;
              dragStartXRef.current = e.clientX;
              dragStartScrollRef.current = el.scrollLeft;
              didDragRef.current = false;
            }}
            onPointerMove={(e) => {
              const el = carouselRef.current;
              if (!el || dragStartXRef.current === null) return;
              const delta = e.clientX - dragStartXRef.current;
              if (Math.abs(delta) > 6) {
                didDragRef.current = true;
                el.scrollLeft = dragStartScrollRef.current - delta;
              }
            }}
            onPointerUp={() => {
              dragStartXRef.current = null;
            }}
            onPointerCancel={() => {
              dragStartXRef.current = null;
            }}
            className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-none touch-pan-x select-none"
          >
            {heroSlides.map((slide) => (
              <div
                key={slide.id}
                onClick={() => {
                  if (!didDragRef.current) slide.onClick();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') slide.onClick();
                }}
                className="relative w-full h-full shrink-0 snap-center cursor-pointer"
              >
                <img
                  src={slide.image}
                  alt={isRtl ? slide.titleAr : slide.titleEn}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(24,3,22,0.08)_0%,rgba(24,3,22,0.48)_50%,rgba(24,3,22,0.94)_100%)]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(270deg,rgba(24,3,22,0.85)_0%,rgba(24,3,22,0.35)_58%,transparent_100%)]"
                />

                <div className="absolute inset-x-4 bottom-5 flex flex-col items-start gap-0.5">
                  <span className="text-[10.5px] font-black text-[#FFD966] tracking-wide">
                    {isRtl ? slide.kickerAr : slide.kickerEn}
                  </span>
                  <h2 className="text-[16px] font-black text-white leading-snug drop-shadow-md">
                    {isRtl ? slide.titleAr : slide.titleEn}
                  </h2>
                  <p className="text-[10.5px] font-semibold text-white/95 leading-snug max-w-full drop-shadow-xs">
                    {isRtl ? slide.subAr : slide.subEn}
                  </p>
                  <span className="mt-1 min-h-[30px] px-3 py-1 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] text-[11px] font-black shadow-sm inline-flex items-center gap-1">
                    <span>{isRtl ? slide.ctaAr : slide.ctaEn}</span>
                    <NavArrow className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-1.5 flex items-center justify-center gap-1.5 z-10 pointer-events-auto">
            {heroSlides.map((slide, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={isRtl ? slide.titleAr : slide.titleEn}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    active ? 'w-5 bg-[#FFD966]' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>
        </section>

        {/* 4. SHORTCUT CARDS (80%+ IMAGE FILL, NO EMPTY PADDING) */}
        <section data-no-islamic aria-label={isRtl ? 'الاختصارات السريعة' : 'Quick Shortcuts'}>
          <div className="grid grid-cols-4 gap-2.5">
            {quickActionCards.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                data-no-islamic
                className="flex flex-col items-center cursor-pointer active:scale-[0.97] transition-transform group min-w-0"
              >
                <div
                  className={`w-full aspect-[1/1] rounded-2xl overflow-hidden border border-[#F5B335]/35 group-hover:border-[#FFD966] ${item.cardBgClass} shadow-[0_8px_18px_-8px_rgba(0,0,0,0.65)] transition-colors flex items-center justify-center p-0`}
                >
                  <img
                    src={item.image}
                    alt={isRtl ? item.titleAr : item.titleEn}
                    referrerPolicy="no-referrer"
                    className={`${item.imgClassName} group-hover:brightness-110 transition-all duration-300`}
                  />
                </div>
                <span className="mt-1.5 w-full text-center text-[11px] font-black text-white/95 group-hover:text-[#FFD966] leading-tight">
                  {isRtl ? item.titleAr : item.titleEn}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 5. STRATEGIC SECTOR CARD: GREEN NILE HARVEST (PERMANENT MAIN SECTOR — +15% HEIGHT, EMERALD & GOLD) */}
        <section
          data-no-islamic
          aria-label={isRtl ? 'قطاع حصاد النيل الأخضر الاستراتيجي' : 'Green Nile Harvest Strategic Sector'}
          className="space-y-2"
        >
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <Globe className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <h3 className="text-[14px] font-black text-white leading-tight">
                {isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('gnh_export')}
              className="min-h-[30px] px-2 text-xs font-black text-[#86EFAC] inline-flex items-center gap-1 cursor-pointer hover:underline shrink-0"
            >
              <span>{isRtl ? 'دخول القطاع' : 'Open Sector'}</span>
              <NavArrow className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-no-islamic
            onClick={() => onNavigateSection('gnh_export')}
            className="w-full rounded-[22px] overflow-hidden border-2 border-[#D4AF37]/80 hover:border-[#F5D061] bg-[#042112] text-start cursor-pointer group active:scale-[0.988] transition-all shadow-[0_18px_36px_-10px_rgba(0,0,0,0.8)]"
          >
            {/* Real Green Nile Harvest Emerald & Gold Banner (+15%+ taller than before, larger than upper 4 shortcuts) */}
            <div className="relative h-[196px] sm:h-[214px] w-full overflow-hidden bg-[radial-gradient(circle_at_top,#0E633A_0%,#062E1B_55%,#02160C_100%)]">
              {/* Background real GNH export produce visual blended cleanly into deep emerald */}
              <img
                src={GNH_OFFICIAL_BANNER_IMG}
                alt={isRtl ? 'حصاد النيل الأخضر — عينك وفريقك داخل مصر' : 'Green Nile Harvest — Your Eyes & Team in Egypt'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-[center_78%] opacity-38 mix-blend-luminosity group-hover:scale-[1.04] transition-transform duration-500"
              />
              {/* Deep Emerald Vignette + Architectural Lattice */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,34,19,0.72)_0%,rgba(6,46,27,0.58)_45%,rgba(2,22,12,0.94)_100%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,208,97,0.18)_0%,transparent_68%)]"
              />

              {/* Strategic Banner Inner Content: Official GNH Logo + Green Identity + "عينك وفريقك داخل مصر" */}
              <div className="relative z-10 h-full w-full p-4 flex flex-col justify-between items-center text-center">
                {/* Top Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[linear-gradient(90deg,#C89B2B,#F5D061,#C89B2B)] text-[#031A0F] text-[10.5px] font-black shadow-md">
                  <span>🌍</span>
                  <span>{isRtl ? 'عينك وفريقك داخل مصر' : 'Your Eyes & Team in Egypt'}</span>
                </div>

                {/* Official GNH Emblem + Headline */}
                <div className="flex flex-col items-center gap-1">
                  <div className="w-16 h-12 flex items-center justify-center">
                    <img
                      src="/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png"
                      alt="GNH — Green Nile Harvest"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain drop-shadow-[0_4px_14px_rgba(245,208,97,0.55)] group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h4 className="text-[19px] sm:text-[20px] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFF2B2] via-[#F5D061] to-[#C89B2B] leading-tight drop-shadow-md">
                    {isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
                  </h4>
                  <p className="text-[11px] font-bold text-[#E6F4EC] leading-snug max-w-[310px]">
                    {isRtl
                      ? 'مهندسون زراعيون وخبراء تصدير يتابعون المنتج نيابة عنك من المزرعة حتى الشحن'
                      : 'Agronomists & export experts supervising your shipments from farm to vessel'}
                  </p>
                </div>

                {/* Bottom Trust Strip */}
                <div className="flex items-center justify-center gap-2 text-[9.5px] font-black text-[#86EFAC]">
                  <span>✓ {isRtl ? 'ممثل تصدير خاص' : 'Dedicated Rep'}</span>
                  <span className="text-[#D4AF37]">•</span>
                  <span>✓ {isRtl ? 'تحاليل MRL' : 'MRL Lab'}</span>
                  <span className="text-[#D4AF37]">•</span>
                  <span>✓ {isRtl ? 'شحن دولي' : 'Global Freight'}</span>
                </div>
              </div>
            </div>

            {/* Strategic Footer Bar */}
            <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[linear-gradient(90deg,#031A0F_0%,#083B22_100%)] border-t border-[#D4AF37]/45">
              <div className="min-w-0">
                <div className="text-[13.5px] font-black text-[#F5D061] leading-snug">
                  {isRtl ? '🌍 حصاد النيل الأخضر' : '🌍 Green Nile Harvest'}
                </div>
                <p className="text-[11.5px] font-bold text-[#E6F4EC] leading-snug mt-0.5">
                  {isRtl ? 'عينك وفريقك داخل مصر' : 'Your Eyes & Team in Egypt'}
                </p>
              </div>
              <span className="min-h-[36px] px-3.5 rounded-xl bg-[linear-gradient(90deg,#C89B2B,#F5D061)] text-[#031A0F] text-xs font-black inline-flex items-center gap-1 shadow-sm shrink-0">
                <span>{isRtl ? 'افتح القسم' : 'Explore'}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </section>

        {/* 6. EXPLORE BASIT WORLD: ASYMMETRIC HIERARCHY (2 LARGE CARDS + 2 COMPACT CARDS) */}
        <section data-no-islamic className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-black text-white leading-tight">
              {isRtl ? 'استكشف عالم باسط' : 'Explore BASIT World'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('sectors')}
              className="min-h-[32px] px-2 text-xs font-black text-[#FFD966] inline-flex items-center gap-1 cursor-pointer hover:underline"
            >
              <span>{isRtl ? 'عرض الكل' : 'View All'}</span>
              <NavArrow className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* LARGE CARD 1: الضيافة والمؤتمرات */}
            <button
              type="button"
              onClick={() => onNavigateSection('menus')}
              data-no-islamic
              className="relative h-[132px] rounded-2xl overflow-hidden border border-[#F5B335]/50 hover:border-[#FFD966] bg-[#350930] text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_8px_20px_-8px_rgba(0,0,0,0.65)] flex flex-col justify-end p-3"
            >
              <img
                src={cateringVipImg}
                alt={isRtl ? 'الضيافة والمؤتمرات' : 'Hospitality & Conferences'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(22,2,19,0.92)_100%)]"
              />
              <div className="relative z-10">
                <span className="text-[9px] font-black text-[#FFD966] bg-black/40 px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                  {isRtl ? 'رئيسي كبرى' : 'Featured'}
                </span>
                <h4 className="text-[12.5px] font-black text-white leading-snug mt-1 drop-shadow-sm">
                  {isRtl ? 'الضيافة والمؤتمرات' : 'Hospitality & Conferences'}
                </h4>
                <p className="text-[10px] font-medium text-white/85 leading-snug">
                  {isRtl ? 'بوفيهات وقاعات 5 نجوم' : '5-star event catering'}
                </p>
              </div>
            </button>

            {/* LARGE CARD 2: وجبات باسط الفاخرة */}
            <button
              type="button"
              onClick={() => onNavigateSection('menus')}
              data-no-islamic
              className="relative h-[132px] rounded-2xl overflow-hidden border border-[#F5B335]/50 hover:border-[#FFD966] bg-[#350930] text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_8px_20px_-8px_rgba(0,0,0,0.65)] flex flex-col justify-end p-3"
            >
              <img
                src={sevenStarBuffetImg}
                alt={isRtl ? 'وجبات باسط الفاخرة' : 'Luxury BASIT Buffets'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(22,2,19,0.92)_100%)]"
              />
              <div className="relative z-10">
                <span className="text-[9px] font-black text-[#FFD966] bg-black/40 px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                  {isRtl ? 'فاخر متميز' : 'Signature'}
                </span>
                <h4 className="text-[12.5px] font-black text-white leading-snug mt-1 drop-shadow-sm">
                  {isRtl ? 'وجبات باسط الفاخرة' : 'Luxury BASIT Buffets'}
                </h4>
                <p className="text-[10px] font-medium text-white/85 leading-snug">
                  {isRtl ? 'منيو الولائم والمناسبات' : 'Signature banquets'}
                </p>
              </div>
            </button>

            {/* COMPACT CARD 1: المصنع المركزي */}
            <button
              type="button"
              onClick={() => onNavigateSection('central_kitchens')}
              data-no-islamic
              className="relative h-[92px] rounded-xl overflow-hidden border border-[#F5B335]/35 hover:border-[#FFD966] bg-[#350930] text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] flex flex-col justify-end p-2.5"
            >
              <img
                src={chefToqueFactoryImg}
                alt={isRtl ? 'المصنع المركزي' : 'Central Factory'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,rgba(22,2,19,0.92)_100%)]"
              />
              <div className="relative z-10">
                <h4 className="text-[11px] font-black text-white leading-tight">
                  {isRtl ? 'المصنع المركزي' : 'Central Factory'}
                </h4>
                <p className="text-[9.5px] font-medium text-white/80 leading-snug">
                  {isRtl ? 'توريد شركات ومصانع' : 'Industrial B2B'}
                </p>
              </div>
            </button>

            {/* COMPACT CARD 2: البرامج الغذائية */}
            <button
              type="button"
              onClick={() => onNavigateSection('healthy')}
              data-no-islamic
              className="relative h-[92px] rounded-xl overflow-hidden border border-[#F5B335]/35 hover:border-[#FFD966] bg-[#350930] text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] flex flex-col justify-end p-2.5"
            >
              <img
                src={healthyProgramImg}
                alt={isRtl ? 'البرامج الغذائية' : 'Healthy Programs'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,rgba(22,2,19,0.92)_100%)]"
              />
              <div className="relative z-10">
                <h4 className="text-[11px] font-black text-white leading-tight">
                  {isRtl ? 'البرامج الغذائية' : 'Healthy Programs'}
                </h4>
                <p className="text-[9.5px] font-medium text-white/80 leading-snug">
                  {isRtl ? 'خطط دايت ولياقة' : 'Calorie-counted'}
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* 6B. BASIT ZERO STARTUP RESTAURANT GROWTH SPOTLIGHT (SEPARATE FROM HEALTHY) */}
        <section data-no-islamic aria-label={isRtl ? 'برنامج نمو المطاعم الناشئة باسط زيرو' : 'BASIT ZERO Restaurant Growth'}>
          <button
            type="button"
            onClick={() => onNavigateSection('basit_zero')}
            data-no-islamic
            className="w-full rounded-2xl bg-[linear-gradient(135deg,#3A0736_0%,#250027_100%)] border border-[#F5B335]/60 hover:border-[#FFD966] p-3 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#FFD966]/70 bg-[#2C0630] shrink-0">
                <img
                  src={BASIT_ZERO_EMBLEM_IMG}
                  alt={isRtl ? 'شعار باسط زيرو لنمو المطاعم الناشئة' : 'BASIT ZERO Restaurant Growth Emblem'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center scale-[1.06]"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[10px] font-black text-[#FFD966] tracking-wide">
                  {isRtl ? 'BASIT ZERO · برنامج نمو المطاعم الناشئة' : 'BASIT ZERO · Startup Restaurant Growth'}
                </div>
                <h4 className="text-[13px] font-black text-white leading-snug">
                  {isRtl ? 'من مطعم ناشئ إلى براند ناجح' : 'Grow Your Food Brand at 0% Commission'}
                </h4>
                <p className="text-[10.5px] font-bold text-[#FFD966] leading-snug">
                  {isRtl ? '0% عمولة على الطلبات · انضمام مجاني' : '0% Order Commission · Free Onboarding'}
                </p>
              </div>
            </div>
            <span className="min-h-[34px] px-3 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] text-[11px] font-black inline-flex items-center gap-1 shrink-0 shadow-sm">
              <span>{isRtl ? 'سجّل مطعمك' : 'Join'}</span>
              <NavArrow className="w-3.5 h-3.5" />
            </span>
          </button>
        </section>

        {/* 6C. BASIT SMART AI & 3D STUDIO LAUNCH CARD */}
        <section data-no-islamic aria-label={isRtl ? 'استوديو باسط الذكي والـ 3D' : 'BASIT Smart AI & 3D Studio'}>
          <button
            type="button"
            onClick={() => onNavigateSection('ai_studio')}
            data-no-islamic
            className="w-full rounded-2xl bg-[linear-gradient(135deg,#4A004F_0%,#260422_100%)] border border-[#FFD966]/55 hover:border-[#FFD966] p-3 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shrink-0 shadow-sm">
                <Box className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[10px] font-black text-[#FFD966] tracking-wide">
                  {isRtl ? 'SMART AI & 3D STUDIO' : 'SMART AI & 3D STUDIO'}
                </div>
                <h4 className="text-[13px] font-black text-white leading-snug">
                  {isRtl ? 'استوديو الذكاء، الصوت الحي، والـ 3D' : 'AI Chat, Live Voice, Search & 3D'}
                </h4>
                <p className="text-[10px] font-bold text-white/80 leading-snug">
                  {isRtl
                    ? 'محادثة متصلة · صوت حي · تفريغ · بحث دلالي · فرز · مجسمات 3D'
                    : 'Chatbot · Live Voice · Transcribe · Semantic Match · Scoring · 3D'}
                </p>
              </div>
            </div>
            <span className="min-h-[34px] px-3 rounded-xl bg-[#380A34] border border-[#FFD966]/60 text-[#FFD966] text-[11px] font-black inline-flex items-center gap-1 shrink-0">
              <span>{isRtl ? 'افتح' : 'Open'}</span>
              <NavArrow className="w-3.5 h-3.5" />
            </span>
          </button>
        </section>

        {/* 6D. BASIT DAILY REWARDS WHEEL LAUNCH CARD */}
        <section data-no-islamic aria-label={isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards'}>
          <button
            type="button"
            onClick={() => onNavigateSection('daily_rewards')}
            data-no-islamic
            className="w-full rounded-2xl bg-[linear-gradient(135deg,#5A005E_0%,#2E0034_55%,#1E0022_100%)] border-2 border-[#FFD966]/75 hover:border-[#FFD966] p-3 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_12px_28px_-10px_rgba(255,59,207,0.45)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-2xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-[#FFD966] flex items-center justify-center shrink-0 shadow-md">
                <Gift className="w-6 h-6" />
                {rewardUnreadCount > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD966] text-[#250027] text-[9px] font-black flex items-center justify-center shadow-sm tabular-nums">
                    {rewardUnreadCount}
                  </span>
                )}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black text-[#FFD966] tracking-wide">
                    {isRtl ? 'BASIT DAILY REWARDS' : 'BASIT DAILY REWARDS'}
                  </span>
                  {rewardPointsBalance > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#38003C] border border-[#FFD966]/50 text-[9px] font-black text-[#FFD966] tabular-nums">
                      {rewardPointsBalance} {isRtl ? 'نقطة' : 'pts'}
                    </span>
                  )}
                </div>
                <h4 className="text-[13px] font-black text-white leading-snug">
                  {isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel'}
                </h4>
                <p className="text-[10px] font-bold text-white/85 leading-snug">
                  {isRtl
                    ? 'لفة يومية مضمونة · نقاط كارت باسط · كاش باك · قسائم وهدايا'
                    : 'Daily guaranteed spin · BASIT points · Cashback · Vouchers & gifts'}
                </p>
              </div>
            </div>
            <span className="min-h-[34px] px-3 rounded-xl bg-[linear-gradient(90deg,#FFD966,#F5B335)] text-[#260422] text-[11px] font-black inline-flex items-center gap-1 shrink-0 shadow-sm">
              <span>{isRtl ? 'لف العجلة' : 'Spin'}</span>
              <NavArrow className="w-3.5 h-3.5" />
            </span>
          </button>
        </section>

        {/* 7. WHY CHOOSE BASIT (TRUST SECTION WITH 20% LARGER ICONS) */}
        <section data-no-islamic className="space-y-2 pt-1">
          <h3 className="text-[14px] font-black text-white leading-tight">
            {isRtl ? 'لماذا تختار باسط؟' : 'Why Choose BASIT?'}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="min-h-[64px] rounded-2xl bg-[#350930] border border-[#F5B335]/40 p-2 flex flex-col items-center justify-center gap-1.5 text-center shadow-xs">
              <div className="h-[29px] w-[50px] rounded-md overflow-hidden border border-[#FFD966]/85 bg-white px-0.5 flex items-center justify-center shrink-0 scale-110">
                <img
                  src={HACCP_OFFICIAL_IMG}
                  alt="Food Safety HACCP Level 1 & Level 2"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[10px] font-black text-white leading-tight text-center">
                {isRtl ? 'HACCP معتمد' : 'HACCP'}
              </span>
            </div>

            <div className="min-h-[64px] rounded-2xl bg-[#350930] border border-[#F5B335]/40 p-2 flex flex-col items-center justify-center gap-1.5 text-center shadow-xs">
              <div className="w-[30px] h-[30px] rounded-full overflow-hidden border border-[#FFD966] shrink-0 scale-110 flex items-center justify-center">
                <img
                  src={freshSealImg}
                  alt="Fresh"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.3]"
                />
              </div>
              <span className="text-[10px] font-black text-white leading-tight text-center">
                {isRtl ? 'إنتاج يومي طازج' : 'Fresh Daily'}
              </span>
            </div>

            <div className="min-h-[64px] rounded-2xl bg-[#350930] border border-[#F5B335]/40 p-2 flex flex-col items-center justify-center gap-1.5 text-center shadow-xs">
              <span className="w-[30px] h-[30px] rounded-full bg-[linear-gradient(135deg,#FFD966,#C88C16)] border border-white/70 flex items-center justify-center shrink-0 scale-110">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#260422]" fill="currentColor" aria-hidden="true">
                  <path d="M12 4a1.5 1.5 0 0 1 1.5 1.5c0 .31-.09.59-.25.83A7.5 7.5 0 0 1 19.5 13.5H4.5a7.5 7.5 0 0 1 6.25-7.17A1.5 1.5 0 0 1 12 4ZM3 15.5h18a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2Z" />
                </svg>
              </span>
              <span className="text-[10px] font-black text-white leading-tight text-center">
                {isRtl ? 'ضيافة احترافية' : 'Pro Catering'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 3-BAR HAMBURGER EXTRA SERVICES & DESTINATIONS DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            data-no-islamic
            dir={isRtl ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[82dvh] rounded-t-[26px] sm:rounded-[26px] bg-[#2B0626] border-t-2 sm:border-2 border-[#F5B335]/70 shadow-2xl flex flex-col overflow-hidden text-white"
          >
            <div className="px-4 py-3 border-b border-[#F5B335]/35 flex items-center justify-between gap-2 bg-[#360831]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[linear-gradient(135deg,#FFD966,#F5B335)] text-[#260422] flex items-center justify-center shrink-0">
                  <Menu className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black text-[#FFD966]">
                    {isRtl ? 'جميع خدمات وواجهات باسط' : 'All BASIT Services & Destinations'}
                  </h3>
                  <p className="text-[10px] text-white/75">
                    {isRtl ? 'الوصول السريع لكافة القطاعات والخدمات الإضافية' : 'Quick access to all sectors and extra services'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={isRtl ? 'إغلاق القائمة' : 'Close menu'}
                className="w-10 h-10 rounded-xl bg-[#4A004F] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto grid grid-cols-1 gap-2">
              {searchDirectory.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      item.onClick();
                    }}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-[#380A34] hover:bg-[#4A0E44] border border-[#F5B335]/40 hover:border-[#FFD966] flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#260422] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-black text-white leading-snug">
                        {isRtl ? item.titleAr : item.titleEn}
                      </span>
                    </div>
                    <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigateSection('al_ain');
                }}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-[#380A34] hover:bg-[#4A0E44] border border-[#F5B335]/40 hover:border-[#FFD966] flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#260422] border border-[#F5B335]/50 text-[#FFD966] flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-black text-white leading-snug">
                    {isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitors World'}
                  </span>
                </div>
                <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
              </button>

              {isOwnerAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenOwnerPortal();
                  }}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-[linear-gradient(90deg,rgba(255,217,102,0.18),rgba(245,179,53,0.12))] border border-[#FFD966] flex items-center justify-between gap-2 text-start cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FFD966] text-[#260422] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-black text-[#FFD966] leading-snug">
                      {isRtl ? 'بوابة وإدارة المالك (الدفاتر والفواتير)' : 'Owner Control & Invoices'}
                    </span>
                  </div>
                  <NavArrow className="w-4 h-4 text-[#FFD966] shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
