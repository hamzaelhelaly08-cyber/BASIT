import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Bell,
  UserRound,
  ArrowLeft,
  ArrowRight,
  X,
  Menu,
  ShoppingCart,
  Clock,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import type { SmartAlertItem } from '../services/smartNotificationsService';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import type { AndroidModalType } from './AndroidCateringModals';
import {
  BASIT_ZERO_OFFICIAL_EMBLEM,
  GNH_OFFICIAL_EMBLEM,
  HACCP_OFFICIAL_EMBLEM,
  REAL_ICON_IMAGES,
} from '../data/realisticIcons';

import cateringVipImg from '../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import healthyProgramImg from '../assets/images/program_fit_life_1797153734494.jpg';
import microwaveMealBoxesImg from '../assets/images/basit_microwave_meal_boxes_1795562708424.jpg';
import chefToqueFactoryImg from '../assets/images/chef_toque_factory_card_1797267472429.jpg';

const GNH_OFFICIAL_BANNER_IMG = '/assets/aistudio/Gemini_Generated_Image_nqu3ubnqu3ubnqu3_49b644c0.jpeg';

interface Phase1HomeViewProps {
  lang: LanguageCode;
  isOwnerAdmin?: boolean;
  isAuthenticated?: boolean;
  userDisplayName?: string;
  cartCount?: number;
  unreadNotifCount?: number;
  nextSmartAlert?: SmartAlertItem | null;
  rewardUnreadCount?: number;
  rewardPointsBalance?: number;
  onToggleLanguage?: () => void;
  onNavigateSection: (section: string, kitchenId?: CentralKitchenId) => void;
  onOpenAuthGate: () => void;
  onOpenOwnerPortal: () => void;
  onOpenCart?: () => void;
  onOpenNotifications?: () => void;
  onOpenCateringModal?: (modal: AndroidModalType, preselectedKitchenName?: string) => void;
}

export const Phase1HomeView: React.FC<Phase1HomeViewProps> = ({
  lang,
  isOwnerAdmin = false,
  cartCount = 0,
  unreadNotifCount = 0,
  nextSmartAlert = null,
  rewardUnreadCount = 0,
  rewardPointsBalance = 0,
  onToggleLanguage,
  onNavigateSection,
  onOpenAuthGate,
  onOpenOwnerPortal,
  onOpenCart,
  onOpenNotifications,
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
        titleAr: 'الضيافة والمؤتمرات الكبرى',
        titleEn: 'Hospitality & Grand Conferences',
        subAr: 'تجهيز بوفيهات 5 نجوم للمؤتمرات والفعاليات',
        subEn: '5-star banquet & event catering service',
        image: cateringVipImg,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'healthy',
        titleAr: 'البرامج الغذائية الصحية',
        titleEn: 'Healthy Nutrition Programs',
        subAr: 'وجبات محسوبة السعرات للياقة والصحة اليومية',
        subEn: 'Macro-balanced daily meal subscriptions',
        image: healthyProgramImg,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'baset_meals',
        titleAr: 'وجبات باسط اليومية',
        titleEn: 'Daily BASIT Meals',
        subAr: 'وجبات جاهزة للتسخين والشركات والإطعام المنظم',
        subEn: 'Fresh microwave-ready & organized meal boxes',
        image: microwaveMealBoxesImg,
        onClick: () => onNavigateSection('baset_meals'),
      },
      {
        id: 'export',
        titleAr: 'حصاد النيل الأخضر',
        titleEn: 'Green Nile Harvest',
        subAr: 'عينك وفريقك داخل مصر — إشراف وتصدير زراعي مباشر',
        subEn: 'Your Eyes & Export Team in Egypt from farm to vessel',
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
        image: REAL_ICON_IMAGES.emergency,
        onClick: () => onOpenCateringModal?.('emergency_catering'),
      },
      {
        id: 'card',
        titleAr: 'كارت باسط',
        titleEn: 'BASIT Card',
        image: REAL_ICON_IMAGES.basitCard,
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'healthy',
        titleAr: 'باسط هيلثي',
        titleEn: 'BASIT Healthy',
        image: REAL_ICON_IMAGES.basitHealthy,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'baset_meals',
        titleAr: 'وجبات باسط',
        titleEn: 'BASIT Meals',
        image: REAL_ICON_IMAGES.basitMeals,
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
        image: REAL_ICON_IMAGES.proCateringBuffet,
        contain: true,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'baset_meals',
        titleAr: 'وجبات باسط والخير والإعاشة',
        titleEn: 'BASIT Meals & Charity',
        keywords: 'وجبة وجبات افطار اطعام خير اغاثة ميكروويف',
        image: REAL_ICON_IMAGES.basitMeals,
        contain: true,
        onClick: () => onNavigateSection('baset_meals'),
      },
      {
        id: 'healthy',
        titleAr: 'البرامج الغذائية والتغذية الصحية',
        titleEn: 'Healthy Nutrition Programs',
        keywords: 'صحي رشاقة فيت لايف باور دايت جيم',
        image: REAL_ICON_IMAGES.basitHealthy,
        contain: true,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'central_kitchens',
        titleAr: 'المصانع وتوريد الوجبات والمطابخ المركزية',
        titleEn: 'Central Kitchens & Factory Supply',
        keywords: 'مطبخ مركزي مصنع مصانع توريد وجبات شيف',
        image: REAL_ICON_IMAGES.chefKitchen,
        contain: false,
        onClick: () => onNavigateSection('central_kitchens'),
      },
      {
        id: 'quotation',
        titleAr: 'التعاقدات وطلب عرض سعر',
        titleEn: 'Corporate Contracting & RFQ',
        keywords: 'تعاقد شركات تسعير عرض سعر مستشفى مدرسة',
        image: REAL_ICON_IMAGES.corporateContract,
        contain: true,
        onClick: () => onNavigateSection('quotation'),
      },
      {
        id: 'gnh_export',
        titleAr: 'حصاد النيل الأخضر للتصدير',
        titleEn: 'Green Nile Harvest Export',
        keywords: 'تصدير حصاد النيل زراعي موالح فواكه خضار',
        image: GNH_OFFICIAL_EMBLEM,
        contain: true,
        onClick: () => onNavigateSection('gnh_export'),
      },
      {
        id: 'baset_card',
        titleAr: 'كارت باسط والمزايا',
        titleEn: 'BASIT Card & Benefits',
        keywords: 'كارت مزايا خصم ترفيه عروض',
        image: REAL_ICON_IMAGES.basitCard,
        contain: true,
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'basit_zero',
        titleAr: 'باسط زيرو — برنامج نمو المطاعم الناشئة',
        titleEn: 'BASIT ZERO — Restaurant Growth (0% Commission)',
        keywords: 'زيرو مطعم مطاعم ناشئة مطابخ منزلية براند نمو عمولة صفر تسجيل',
        image: BASIT_ZERO_OFFICIAL_EMBLEM,
        contain: true,
        onClick: () => onNavigateSection('basit_zero'),
      },
      {
        id: 'ai_studio',
        titleAr: 'استوديو باسط الذكي والعرض ثلاثي الأبعاد',
        titleEn: 'BASIT Smart AI & 3D Studio',
        keywords: 'ذكاء شات صوت مباشر تفريغ بحث دلالي فرز تقييم 3D مجسم chatbot live voice transcribe',
        image: REAL_ICON_IMAGES.aiStudio,
        contain: true,
        onClick: () => onNavigateSection('ai_studio'),
      },
      {
        id: 'daily_rewards',
        titleAr: 'عجلة جوائز باسط اليومية',
        titleEn: 'BASIT Daily Rewards Wheel',
        keywords: 'عجلة جوائز هدايا نقاط كاش باك قسيمة يومية خصم كارت باسط daily rewards wheel',
        image: REAL_ICON_IMAGES.rewardsGift,
        contain: true,
        onClick: () => onNavigateSection('daily_rewards'),
      },
      {
        id: 'notifications',
        titleAr: 'الإشعارات الذكية وتذكيرات الوجبات اليومية',
        titleEn: 'Smart Alerts & Daily Meal Reminders',
        keywords: 'اشعار تنبيه تذكير وجبة وجبات اعاشة موعد افطار غداء عشاء notifications reminders',
        image: REAL_ICON_IMAGES.rewardsGift,
        contain: true,
        onClick: () => (onOpenNotifications ? onOpenNotifications() : onNavigateSection('notifications')),
      },
      {
        id: 'emergency',
        titleAr: 'وجبات الطوارئ والإغاثة 24/7',
        titleEn: '24/7 Emergency Catering',
        keywords: 'طوارئ اغاثة عاجل 24',
        image: REAL_ICON_IMAGES.emergency,
        contain: true,
        onClick: () => onOpenCateringModal?.('emergency_catering'),
      },
    ],
    [onNavigateSection, onOpenCateringModal, onOpenNotifications]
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
      className="w-full flex flex-col bg-[#FAF9F6] text-[#111111]"
    >
      {/* 1. COMPACT MILKY WHITE HEADER (FRAMELESS BRAND MARK) */}
      <header className="sticky top-0 z-30 px-4 pt-[max(8px,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-md border-b border-[#D000A8]/18">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={BASIT_OFFICIAL_LOGO_PNG}
            alt="BASIT"
            referrerPolicy="no-referrer"
            className="w-9 h-9 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <h1 className="text-[13.5px] font-black text-[#68005F] tracking-tight leading-snug">
              {isRtl ? 'باسط | BASIT' : 'BASIT | باسط'}
            </h1>
            <p className="text-[10px] font-bold text-[#111111] leading-snug">
              {isRtl ? 'للضيافة والتموين' : 'Hospitality & Catering'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isRtl ? 'تبديل اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
              className="h-9 px-2 text-[#111111] text-[11px] font-black flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              {isRtl ? 'EN' : 'عربي'}
            </button>
          )}
          <button
            type="button"
            onClick={() => (onOpenNotifications ? onOpenNotifications() : onNavigateSection('notifications'))}
            aria-label={isRtl ? 'الإشعارات والتذكيرات الذكية' : 'Smart Notifications & Reminders'}
            className="relative w-8 h-9 text-[#68005F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                {unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenCart?.()}
            aria-label={isRtl ? 'سلة الطلبات' : 'Order Cart'}
            className="relative w-8 h-9 text-[#68005F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ShoppingCart className="w-[17px] h-[17px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#68005F] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            aria-label={isRtl ? 'حسابي' : 'Account'}
            className="w-8 h-9 text-[#68005F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <UserRound className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={isRtl ? 'كل الخدمات والواجهات الإضافية' : 'All Services Menu'}
            title={isRtl ? 'قائمة جميع خدمات باسط' : 'All BASIT Services'}
            className="w-8 h-9 text-[#D000A8] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" strokeWidth={2.4} />
          </button>
        </div>
      </header>

      {/* CLEAN MILKY WHITE FEED */}
      <div className="px-4 pt-3 pb-6 space-y-4">
        {/* 2. COMPACT SEARCH BAR ON PURE WHITE */}
        <div className="relative">
          <div className="flex items-center gap-2 h-10 px-3.5 rounded-2xl bg-white border border-[#D000A8]/30 focus-within:border-[#D000A8] shadow-[0_4px_14px_-6px_rgba(74,0,79,0.12)] transition-colors">
            <Search className="w-4 h-4 text-[#68005F] shrink-0" />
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
              className="w-full min-w-0 bg-white text-xs font-bold text-[#111111] placeholder:text-[#666666] focus:outline-none"
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                className="w-6 h-6 rounded-full bg-neutral-100 text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {normalizedQuery.length > 0 && (
            <div className="absolute inset-x-0 top-12 z-40 rounded-2xl bg-white border border-[#D000A8]/35 p-2 space-y-1 shadow-[0_14px_32px_-8px_rgba(74,0,79,0.18)] max-h-64 overflow-y-auto">
              {filteredResults.length === 0 ? (
                <div className="px-3 py-2.5 text-xs font-bold text-[#111111] text-center">
                  {isRtl ? 'لا توجد نتائج مطابقة لبحثك' : 'No matching services found'}
                </div>
              ) : (
                filteredResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      res.onClick();
                    }}
                    className="w-full min-h-[42px] px-3 py-1.5 rounded-xl hover:bg-neutral-50 text-start flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={res.image}
                        alt={isRtl ? res.titleAr : res.titleEn}
                        referrerPolicy="no-referrer"
                        className={`w-9 h-9 shrink-0 ${
                          res.contain ? 'object-contain' : 'object-cover rounded-lg'
                        }`}
                      />
                      <span className="text-xs font-black text-[#111111] leading-snug">
                        {isRtl ? res.titleAr : res.titleEn}
                      </span>
                    </div>
                    <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* 3. FULL-IMAGE INTERACTIVE HORIZONTAL RECTANGULAR SLIDER (NO WHITE BAR OR TEXT) */}
        <section
          aria-label={isRtl ? 'الخدمات الرئيسية' : 'Main Services Slider'}
          className="relative rounded-2xl overflow-hidden bg-white"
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
            className="flex w-full overflow-x-auto snap-x snap-mandatory scrollbar-none touch-pan-x select-none"
          >
            {heroSlides.map((slide) => (
              <div
                key={slide.id}
                onClick={() => {
                  if (!didDragRef.current) slide.onClick();
                }}
                role="button"
                tabIndex={0}
                aria-label={isRtl ? slide.titleAr : slide.titleEn}
                title={isRtl ? slide.titleAr : slide.titleEn}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    slide.onClick();
                  }
                }}
                className="group relative w-full h-[184px] shrink-0 snap-center cursor-pointer overflow-hidden active:scale-[0.99] transition-transform"
              >
                <img
                  src={slide.image}
                  alt={isRtl ? slide.titleAr : slide.titleEn}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5 z-10 pointer-events-auto">
            {heroSlides.map((slide, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={isRtl ? slide.titleAr : slide.titleEn}
                  className={`h-1.5 rounded-full transition-all cursor-pointer shadow-sm ${
                    active
                      ? 'w-6 bg-[#D000A8] ring-1 ring-white/80'
                      : 'w-2 bg-white/80 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>
        </section>

        {/* 4. FRAMELESS REALISTIC SHORTCUT IMAGES ON PURE MILKY WHITE */}
        <section aria-label={isRtl ? 'الاختصارات السريعة' : 'Quick Shortcuts'}>
          <div className="grid grid-cols-4 gap-2.5 items-start">
            {quickActionCards.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center cursor-pointer active:scale-[0.96] transition-transform group min-w-0"
              >
                <img
                  src={item.image}
                  alt={isRtl ? item.titleAr : item.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-[62px] h-[62px] object-contain"
                />
                <span className="mt-1.5 w-full text-center text-[10.5px] font-black text-[#111111] leading-tight truncate">
                  {isRtl ? item.titleAr : item.titleEn}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 5. SMART NEXT MEAL / CATERING REMINDER STRIP */}
        <section
          aria-label={isRtl ? 'التذكير الذكي القادم' : 'Next Smart Meal Reminder'}
          className="pt-0.5"
        >
          <button
            type="button"
            onClick={() => (onOpenNotifications ? onOpenNotifications() : onNavigateSection('notifications'))}
            className="w-full rounded-2xl bg-white border border-[#D000A8]/25 hover:border-[#D000A8]/55 px-3.5 py-2.5 text-start cursor-pointer group active:scale-[0.99] transition-all shadow-[0_6px_18px_-8px_rgba(74,0,79,0.10)] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={
                  nextSmartAlert?.sourceType === 'custom_reminder'
                    ? REAL_ICON_IMAGES.deliveryVan
                    : REAL_ICON_IMAGES.basitMeals
                }
                alt={isRtl ? 'التذكير الذكي' : 'Smart Reminder'}
                referrerPolicy="no-referrer"
                className="w-11 h-11 object-contain shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-black text-[#68005F]">
                    {isRtl ? 'التذكير الذكي القادم' : 'Next Smart Reminder'}
                  </span>
                  {nextSmartAlert && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#D000A8] text-[9.5px] font-black inline-flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      <span>
                        {isRtl ? nextSmartAlert.timeLabelAr : nextSmartAlert.timeLabelEn}
                      </span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-bold text-[#111111] leading-snug line-clamp-1">
                  {nextSmartAlert
                    ? isRtl
                      ? nextSmartAlert.titleAr
                      : nextSmartAlert.titleEn
                    : isRtl
                      ? 'اضبط مواعيد وجباتك اليومية وطلبات الإعاشة القادمة'
                      : 'Set daily meal times & upcoming catering alerts'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
          </button>
        </section>

        {/* 5B. STRATEGIC SECTOR: GREEN NILE HARVEST (FRAMELESS REALISTIC EMBLEM) */}
        <section
          aria-label={isRtl ? 'قطاع حصاد النيل الأخضر الاستراتيجي' : 'Green Nile Harvest Strategic Sector'}
          className="pt-0.5"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('gnh_export')}
            className="w-full rounded-2xl bg-white border border-[#D000A8]/25 hover:border-[#D000A8]/55 px-3.5 py-3 text-start cursor-pointer group active:scale-[0.99] transition-all shadow-[0_6px_18px_-8px_rgba(74,0,79,0.12)] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={GNH_OFFICIAL_EMBLEM}
                alt="GNH — Green Nile Harvest"
                referrerPolicy="no-referrer"
                className="w-13 h-13 object-contain shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0 space-y-0.5">
                <h3 className="text-[13.5px] font-black text-[#68005F] leading-snug">
                  {isRtl ? 'حصاد النيل الأخضر' : 'Green Nile Harvest'}
                </h3>
                <p className="text-[11px] font-bold text-[#111111] leading-snug line-clamp-1">
                  {isRtl
                    ? 'عينك وفريقك داخل مصر — إشراف وتصدير زراعي مباشر'
                    : 'Your eyes & team in Egypt for direct agri-export'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
          </button>
        </section>

        {/* 6. EXPLORE BASIT WORLD (FULL REALISTIC IMAGES TOP + PLUM LABEL & BLACK TEXT BELOW) */}
        <section className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="text-[13.5px] font-black text-[#68005F] leading-tight">
              {isRtl ? 'استكشف عالم باسط' : 'Explore BASIT World'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('sectors')}
              className="min-h-[28px] px-1.5 text-[11px] font-black text-[#111111] inline-flex items-center gap-1 cursor-pointer hover:text-[#D000A8]"
            >
              <span>{isRtl ? 'عرض الكل' : 'View All'}</span>
              <NavArrow className="w-3.5 h-3.5 text-[#D000A8]" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 items-stretch">
            <button
              type="button"
              onClick={() => onNavigateSection('menus')}
              className="h-full rounded-2xl overflow-hidden bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)] flex flex-col"
            >
              <div className="h-[92px] w-full overflow-hidden bg-white">
                <img
                  src={cateringVipImg}
                  alt={isRtl ? 'الضيافة والمؤتمرات' : 'Hospitality & Conferences'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-2.5 py-2 bg-white border-t border-[#D000A8]/10 min-w-0">
                <h4 className="text-[11.5px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'الضيافة والمؤتمرات' : 'Hospitality & Events'}
                </h4>
                <p className="text-[10px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? 'بوفيهات وقاعات 5 نجوم' : '5-star event catering'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('menus')}
              className="h-full rounded-2xl overflow-hidden bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)] flex flex-col"
            >
              <div className="h-[92px] w-full overflow-hidden bg-white">
                <img
                  src={sevenStarBuffetImg}
                  alt={isRtl ? 'وجبات باسط الفاخرة' : 'Luxury BASIT Buffets'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-2.5 py-2 bg-white border-t border-[#D000A8]/10 min-w-0">
                <h4 className="text-[11.5px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'وجبات باسط الفاخرة' : 'Luxury Buffets'}
                </h4>
                <p className="text-[10px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? 'منيو الولائم والمناسبات' : 'Signature banquets'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('central_kitchens')}
              className="h-full rounded-2xl overflow-hidden bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)] flex flex-col"
            >
              <div className="h-[92px] w-full overflow-hidden bg-white">
                <img
                  src={chefToqueFactoryImg}
                  alt={isRtl ? 'المصنع المركزي' : 'Central Factory'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-2.5 py-2 bg-white border-t border-[#D000A8]/10 min-w-0">
                <h4 className="text-[11.5px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'المصنع المركزي' : 'Central Factory'}
                </h4>
                <p className="text-[10px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? 'توريد شركات ومصانع' : 'Industrial B2B supply'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('healthy')}
              className="h-full rounded-2xl overflow-hidden bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 text-start cursor-pointer group active:scale-[0.98] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)] flex flex-col"
            >
              <div className="h-[92px] w-full overflow-hidden bg-white">
                <img
                  src={healthyProgramImg}
                  alt={isRtl ? 'البرامج الغذائية' : 'Healthy Programs'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-2.5 py-2 bg-white border-t border-[#D000A8]/10 min-w-0">
                <h4 className="text-[11.5px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'البرامج الغذائية' : 'Healthy Programs'}
                </h4>
                <p className="text-[10px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? 'خطط دايت ولياقة يومية' : 'Calorie-counted plans'}
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* 6B-6D COMPACT WHITE FEATURE CARDS WITH FRAMELESS REALISTIC LOGOS & PHOTOS */}
        <section className="space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigateSection('basit_zero')}
            className="w-full rounded-2xl bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 px-3.5 py-2.5 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={BASIT_ZERO_OFFICIAL_EMBLEM}
                alt="BASIT ZERO"
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <div className="text-[12px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'BASIT ZERO · نمو المطاعم الناشئة' : 'BASIT ZERO · Startup Growth'}
                </div>
                <p className="text-[10.5px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? '0% عمولة على الطلبات · انضمام مجاني' : '0% Order Commission · Free Onboarding'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('ai_studio')}
            className="w-full rounded-2xl bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 px-3.5 py-2.5 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={REAL_ICON_IMAGES.aiStudio}
                alt={isRtl ? 'استوديو الذكاء والـ 3D' : 'Smart AI & 3D Studio'}
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <div className="text-[12px] font-black text-[#68005F] leading-snug truncate">
                  {isRtl ? 'استوديو الذكاء والـ 3D' : 'Smart AI & 3D Studio'}
                </div>
                <p className="text-[10.5px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl ? 'محادثة متصلة · صوت حي · مجسمات 3D' : 'AI Chat · Live Voice · 3D Models'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('daily_rewards')}
            className="w-full rounded-2xl bg-white border border-[#D000A8]/22 hover:border-[#D000A8]/55 px-3.5 py-2.5 flex items-center justify-between gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-[0_6px_16px_-8px_rgba(74,0,79,0.10)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <img
                  src={REAL_ICON_IMAGES.rewardsGift}
                  alt={isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain"
                />
                {rewardUnreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D000A8] text-white text-[9px] font-black flex items-center justify-center shadow-sm tabular-nums">
                    {rewardUnreadCount}
                  </span>
                )}
              </div>
              <div className="min-w-0 space-y-0.5 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[12px] font-black text-[#68005F] leading-snug truncate">
                    {isRtl ? 'عجلة جوائز باسط اليومية' : 'BASIT Daily Rewards Wheel'}
                  </span>
                  {rewardPointsBalance > 0 && (
                    <span className="text-[10px] font-black text-[#D000A8] tabular-nums whitespace-nowrap shrink-0">
                      ({rewardPointsBalance} {isRtl ? 'نقطة' : 'pts'})
                    </span>
                  )}
                </div>
                <p className="text-[10.5px] font-bold text-[#111111] leading-snug truncate">
                  {isRtl
                    ? 'لفة يومية مضمونة · نقاط كارت باسط وكاش باك'
                    : 'Daily guaranteed spin · Points & cashback'}
                </p>
              </div>
            </div>
            <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
          </button>
        </section>

        {/* 7. WHY CHOOSE BASIT — FRAMELESS REALISTIC PHOTO BADGES */}
        <section className="space-y-2 pt-0.5">
          <h3 className="text-[13px] font-black text-[#68005F] leading-tight px-0.5">
            {isRtl ? 'لماذا تختار باسط؟' : 'Why Choose BASIT?'}
          </h3>
          <div className="grid grid-cols-3 gap-2.5 items-start">
            <div className="py-1.5 flex flex-col items-center justify-center gap-1.5 text-center min-w-0">
              <img
                src={HACCP_OFFICIAL_EMBLEM}
                alt="HACCP"
                referrerPolicy="no-referrer"
                className="w-14 h-14 object-contain"
              />
              <span className="w-full text-[10px] font-black text-[#111111] leading-tight truncate">
                {isRtl ? 'HACCP معتمد' : 'HACCP'}
              </span>
            </div>

            <div className="py-1.5 flex flex-col items-center justify-center gap-1.5 text-center min-w-0">
              <img
                src={REAL_ICON_IMAGES.freshSeal}
                alt="Fresh"
                referrerPolicy="no-referrer"
                className="w-14 h-14 object-contain"
              />
              <span className="w-full text-[10px] font-black text-[#111111] leading-tight truncate">
                {isRtl ? 'إنتاج يومي طازج' : 'Fresh Daily'}
              </span>
            </div>

            <div className="py-1.5 flex flex-col items-center justify-center gap-1.5 text-center min-w-0">
              <img
                src={REAL_ICON_IMAGES.proCateringBuffet}
                alt={isRtl ? 'ضيافة احترافية' : 'Pro Catering'}
                referrerPolicy="no-referrer"
                className="w-14 h-14 object-contain"
              />
              <span className="w-full text-[10px] font-black text-[#111111] leading-tight truncate">
                {isRtl ? 'ضيافة احترافية' : 'Pro Catering'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 3-BAR HAMBURGER EXTRA SERVICES & DESTINATIONS DRAWER (FRAMELESS REALISTIC PHOTOS) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[82dvh] rounded-t-[26px] sm:rounded-[26px] bg-white border-t-2 sm:border-2 border-[#D000A8]/40 shadow-2xl flex flex-col overflow-hidden text-[#111111]"
          >
            <div className="px-4 py-3 border-b border-[#D000A8]/18 flex items-center justify-between gap-2 bg-white">
              <div className="flex items-center gap-2.5">
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 object-contain shrink-0"
                />
                <div>
                  <h3 className="text-sm font-black text-[#68005F]">
                    {isRtl ? 'جميع خدمات وواجهات باسط' : 'All BASIT Services'}
                  </h3>
                  <p className="text-[10px] text-[#111111]">
                    {isRtl ? 'الوصول السريع لكافة القطاعات' : 'Quick access to all sectors'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={isRtl ? 'إغلاق القائمة' : 'Close menu'}
                className="w-9 h-9 text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 overflow-y-auto grid grid-cols-1 gap-2 bg-[#FAF9F6]">
              {searchDirectory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    item.onClick();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-2xl bg-white hover:bg-neutral-50 border border-[#D000A8]/20 flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={isRtl ? item.titleAr : item.titleEn}
                      referrerPolicy="no-referrer"
                      className={`w-9 h-9 shrink-0 ${
                        item.contain ? 'object-contain' : 'object-cover rounded-lg'
                      }`}
                    />
                    <span className="text-xs font-black text-[#111111] leading-snug">
                      {isRtl ? item.titleAr : item.titleEn}
                    </span>
                  </div>
                  <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigateSection('al_ain');
                }}
                className="w-full min-h-[48px] px-3 py-2 rounded-2xl bg-white hover:bg-neutral-50 border border-[#D000A8]/20 flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={REAL_ICON_IMAGES.alAin}
                    alt={isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitors World'}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 object-cover rounded-lg shrink-0"
                  />
                  <span className="text-xs font-black text-[#111111] leading-snug">
                    {isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitors World'}
                  </span>
                </div>
                <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
              </button>

              {isOwnerAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenOwnerPortal();
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-2xl bg-white border border-[#F5B335] flex items-center justify-between gap-2 text-start cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={REAL_ICON_IMAGES.ownerFinance}
                      alt={isRtl ? 'بوابة وإدارة المالك' : 'Owner Control Portal'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 object-cover rounded-lg shrink-0"
                    />
                    <span className="text-xs font-black text-[#68005F] leading-snug">
                      {isRtl ? 'بوابة وإدارة المالك (الدفاتر والفواتير)' : 'Owner Control & Invoices'}
                    </span>
                  </div>
                  <NavArrow className="w-4 h-4 text-[#D000A8] shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
