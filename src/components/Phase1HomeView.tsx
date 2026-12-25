import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Bell,
  UserRound,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Building2,
  X,
  Menu,
  ShoppingCart,
} from 'lucide-react';

const Clock247Icon: React.FC<{ className?: string; strokeWidth?: number }> = ({
  className = '',
  strokeWidth = 2.25,
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    {/* Subtle clock dial tint */}
    <circle cx="14" cy="14" r="10.2" fill="currentColor" fillOpacity="0.1" />
    {/* Continuous 24/7 clockwise arrow arc */}
    <path
      d="M17.2 4.3A10.2 10.2 0 1 1 6.7 7.0"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Clockwise arrow tip */}
    <path
      d="M14.2 1.9L17.9 4.2L15.4 7.3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Minimal clock dial ticks (6 & 9 o'clock) */}
    <line x1="14" y1="21.9" x2="14" y2="23.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <line x1="4.8" y1="14" x2="6.1" y2="14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <line x1="21.9" y1="14" x2="23.2" y2="14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    {/* Crisp bold 24/7 label inside the clock face */}
    <text
      x="14"
      y="16.9"
      textAnchor="middle"
      fill="currentColor"
      fontSize="7.6"
      fontWeight="900"
      fontFamily="Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
      letterSpacing="-0.45"
    >
      24/7
    </text>
  </svg>
);
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import type { SmartAlertItem } from '../services/smartNotificationsService';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import type { AndroidModalType } from './AndroidCateringModals';
import {
  BASET_ENTERTAINMENT_HERO_ASSET,
  BASIT_OFFICIAL_CARD_ASSET,
  BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET,
} from '../data/basetBenefitsData';
import {
  BASIT_ZERO_OFFICIAL_EMBLEM,
  GNH_OFFICIAL_EMBLEM,
  REAL_ICON_IMAGES,
} from '../data/realisticIcons';
import { GnhExportAppIcon } from './GnhExportAppIcon';

import promoFactoryCateringImg from '../assets/images/promo_factory_catering_campaign_1797683206322.jpg';
import promoSportsNutritionImg from '../assets/images/promo_sports_nutrition_campaign_1797683207019.jpg';
import promoHospitalityBuffetImg from '../assets/images/promo_hospitality_buffet_campaign_1797683207852.jpg';
import promoAgriExportImg from '../assets/images/promo_agri_export_campaign_1797683208617.jpg';

const BASIT_FRIDAY_BANNER_SRC =
  '/assets/aistudio/basit_friday_offers_banner_transparent.png';

interface Phase1HomeViewProps {
  lang: LanguageCode;
  isOwnerAdmin?: boolean;
  canAccessSmartStudio?: boolean;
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

interface PromoCampaignCard {
  id: string;
  kind: 'collage' | 'full_poster' | 'photo';
  posterFit?: 'contain' | 'cover';
  posterBg?: string;
  tagAr?: string;
  tagEn?: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  ctaAr: string;
  ctaEn: string;
  ctaTone: 'gold' | 'magenta';
  image: string;
  secondaryImages?: [string, string];
  onClick: () => void;
}

interface DestinationPromoCard {
  id: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  image: string;
  emblem?: string;
  emblemContain?: boolean;
  fitMode?: 'cover' | 'contain';
  bgTone?: string;
  onClick: () => void;
}

/**
 * Reusable RTL/LTR-safe native finger-swipe horizontal carousel controller.
 * - Zero auto-advance: cards ONLY change when the user swipes with their finger,
 *   drags with a mouse, or taps the arrow buttons / dots.
 * - Uses getBoundingClientRect() deltas so RTL and LTR scroll identically on
 *   iOS Safari, Android Chrome, and desktop browsers.
 */
function useManualSwipeCarousel(itemCount: number) {
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollRafRef = useRef<number | null>(null);
  const mouseStartXRef = useRef<number | null>(null);
  const mouseStartScrollRef = useRef<number>(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const dragDistanceRef = useRef<number>(0);
  const resetDragTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      if (resetDragTimerRef.current !== null) {
        window.clearTimeout(resetDragTimerRef.current);
      }
    };
  }, []);

  const applyCoverflowTransforms = useCallback(() => {
    const container = scrollerRef.current;
    if (!container) return 0;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;
    const halfWidth = Math.max(180, containerRect.width * 0.62);

    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < itemCount; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const rawOffset = (cardCenter - containerCenter) / halfWidth;
      const clamped = Math.max(-1.35, Math.min(1.35, rawOffset));
      const absOff = Math.abs(clamped);

      // Subtle, buttery-smooth 3D rotating deck angle responding live to finger swipe
      const rotateY = -clamped * 18;
      const scale = Math.max(0.84, 1 - absOff * 0.12);
      const opacity = Math.max(0.68, 1 - absOff * 0.24);
      const translateZ = -absOff * 36;
      el.style.transform = `perspective(920px) translateZ(${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(2);
      el.style.zIndex = String(Math.round((1.5 - Math.min(1.5, absOff)) * 10));

      const dist = Math.abs(cardCenter - containerCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    return closestIdx;
  }, [itemCount]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      applyCoverflowTransforms();
    });
    window.addEventListener('resize', applyCoverflowTransforms);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', applyCoverflowTransforms);
    };
  }, [applyCoverflowTransforms]);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const closestIdx = applyCoverflowTransforms();
      setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, [applyCoverflowTransforms]);

  const scrollToIndex = useCallback(
    (idx: number) => {
      const normalized = ((idx % itemCount) + itemCount) % itemCount;
      setActiveIdx(normalized);
      const container = scrollerRef.current;
      const target = cardRefs.current[normalized];
      if (!container || !target) return;
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const delta =
        targetRect.left + targetRect.width / 2 - (containerRect.left + containerRect.width / 2);
      container.scrollBy({ left: delta, behavior: 'smooth' });
    },
    [itemCount]
  );

  const scheduleDragReset = () => {
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
    }
    resetDragTimerRef.current = window.setTimeout(() => {
      dragDistanceRef.current = 0;
      resetDragTimerRef.current = null;
    }, 180);
  };

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
      resetDragTimerRef.current = null;
    }
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    dragDistanceRef.current = 0;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    if (e.touches.length !== 1) return;
    const dx = Math.abs(e.touches[0].clientX - touchStartXRef.current);
    const dy = Math.abs(e.touches[0].clientY - touchStartYRef.current);
    dragDistanceRef.current = Math.max(dragDistanceRef.current, dx, dy);
  };

  const onTouchEnd = () => {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    scheduleDragReset();
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = scrollerRef.current;
    if (!container || e.button !== 0) return;
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
      resetDragTimerRef.current = null;
    }
    mouseStartXRef.current = e.clientX;
    mouseStartScrollRef.current = container.scrollLeft;
    dragDistanceRef.current = 0;
    container.dataset.dragging = 'true';
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mouseStartXRef.current === null) return;
    const container = scrollerRef.current;
    if (!container) return;
    const dx = e.clientX - mouseStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));
    if (dragDistanceRef.current > 4) {
      container.scrollLeft = mouseStartScrollRef.current - dx;
    }
  };

  const onMouseEnd = () => {
    const container = scrollerRef.current;
    if (mouseStartXRef.current === null) return;
    const moved = dragDistanceRef.current > 10;
    mouseStartXRef.current = null;
    if (container) {
      delete container.dataset.dragging;
      if (moved) {
        const nearest = applyCoverflowTransforms();
        scrollToIndex(nearest);
      }
    }
    scheduleDragReset();
  };

  const didDrag = () => dragDistanceRef.current > 8;

  return {
    activeIdx,
    scrollerRef,
    cardRefs,
    handleScroll,
    scrollToIndex,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onMouseDown,
    onMouseMove,
    onMouseEnd,
    didDrag,
  };
}

export const Phase1HomeView: React.FC<Phase1HomeViewProps> = ({
  lang,
  isOwnerAdmin = false,
  canAccessSmartStudio = false,
  isAuthenticated = false,
  userDisplayName,
  cartCount = 0,
  unreadNotifCount = 0,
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
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const promoCampaigns: PromoCampaignCard[] = useMemo(
    () => [
      {
        id: 'friday_offers_hero',
        kind: 'full_poster',
        posterFit: 'contain',
        posterBg: 'bg-transparent',
        titleAr: 'عروض الجمعة — اغتنم الفرصة الآن',
        titleEn: 'Friday Offers — Grab Yours Now',
        subAr: 'خصومات ومزايا حصرية متجددة كل جمعة',
        subEn: 'Exclusive bundles refreshed every Friday',
        ctaAr: 'اغتنم الفرصة الآن',
        ctaEn: 'Explore Offers',
        ctaTone: 'gold',
        image: BASIT_FRIDAY_BANNER_SRC,
        onClick: () => onNavigateSection('offers'),
      },
      {
        id: 'umrah_year_round',
        kind: 'full_poster',
        posterFit: 'contain',
        posterBg: 'bg-[#FFFFFF]',
        tagAr: 'عمرة طوال العام',
        tagEn: 'Year-Round Umrah',
        titleAr: 'عمرة طوال العام مع تطبيق باسط لعملائه المتعاقدين',
        titleEn: 'Year-Round Umrah with BASIT for Contracted Members',
        subAr: 'تنظيم موثوق · التقسيط على أقساط مريحة · حجز على مدار العام',
        subEn: 'Trusted organization · Flexible installments · Book year-round',
        ctaAr: 'اكتشف تفاصيل العرض',
        ctaEn: 'Discover Offer Details',
        ctaTone: 'magenta',
        image: BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET,
        onClick: () => onNavigateSection('offers'),
      },
      {
        id: 'sports_academies',
        kind: 'photo',
        tagAr: 'لاعبي الكورة والرياضيين',
        tagEn: 'Football & Athletes',
        titleAr: 'برامج تغذية اللاعبين والأكاديميات المعتمدة',
        titleEn: 'Athlete Nutrition & Club Catering',
        subAr: 'وجبات محسوبة البروتين والسعرات يومياً',
        subEn: 'Macro-calibrated menus for teams & clubs',
        ctaAr: 'استكشف البرامج',
        ctaEn: 'Explore Plans',
        ctaTone: 'gold',
        image: promoSportsNutritionImg,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'basit_card_benefits',
        kind: 'full_poster',
        posterFit: 'contain',
        posterBg: 'bg-[#FFFFFF]',
        tagAr: 'كارت باسط للمزايا',
        tagEn: 'BASIT Benefits Card',
        titleAr: 'كارت باسط للمزايا والخصومات الرسمية',
        titleEn: 'Official BASIT Benefits Card',
        subAr: 'مزايا غذائية وترفيهية وخصومات فورية للموظفين والأسر',
        subEn: 'Food, family leisure & instant employee perks',
        ctaAr: 'تفعيل واستكشاف الكارت',
        ctaEn: 'Open BASIT Card',
        ctaTone: 'magenta',
        image: BASIT_OFFICIAL_CARD_ASSET,
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'family_entertainment_perk',
        kind: 'photo',
        tagAr: 'مزايا الترفيه والرحلات',
        tagEn: 'Entertainment & Trips',
        titleAr: 'عالم ترفيه العائلة · سيرك · سينما · مصايف',
        titleEn: 'Family Leisure · Circus · Cinema · Resorts',
        subAr: 'مزايا وخصومات خاصة لحاملي كارت باسط',
        subEn: 'Special perks for BASIT cardholders',
        ctaAr: 'تصفح المزايا',
        ctaEn: 'Browse Perks',
        ctaTone: 'gold',
        image: BASET_ENTERTAINMENT_HERO_ASSET,
        onClick: () => onNavigateSection('entertainment'),
      },
      {
        id: 'factory_supply',
        kind: 'photo',
        tagAr: 'باسط للإعاشة والتوريد',
        tagEn: 'BASIT Catering & Supply',
        titleAr: 'توريد الوجبات للمصانع والهيئات والمستشفيات',
        titleEn: 'Hot & Healthy Meals for Factories & Hospitals',
        subAr: 'وجبات ساخنة ومعبأة بمواصفات جودة HACCP يومية',
        subEn: 'HACCP-certified daily catering lines',
        ctaAr: 'اطلب عرض سعر',
        ctaEn: 'Request Quote',
        ctaTone: 'gold',
        image: promoFactoryCateringImg,
        onClick: () =>
          onOpenCateringModal
            ? onOpenCateringModal('quote_tasting')
            : onNavigateSection('quotation'),
      },
      {
        id: 'hospitality_vip',
        kind: 'photo',
        tagAr: 'ضيافة ومؤتمرات 5 نجوم',
        tagEn: '5-Star Hospitality & Events',
        titleAr: 'بوفيهات الضيافة الفاخرة للشركات والفعاليات',
        titleEn: 'Luxury Corporate Banquets & Conference Buffets',
        subAr: 'تجهيز متكامل للمؤتمرات والاحتفالات الكبرى',
        subEn: 'Full-service catering for galas & summits',
        ctaAr: 'تصفح المنيوهات',
        ctaEn: 'Browse Menus',
        ctaTone: 'gold',
        image: promoHospitalityBuffetImg,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'gnh_export',
        kind: 'photo',
        tagAr: 'حصاد النيل الأخضر',
        tagEn: 'Green Nile Harvest',
        titleAr: 'تصدير الحاصلات الزراعية بأعلى معايير الجودة',
        titleEn: 'Direct Agricultural Export from Egypt',
        subAr: 'عينك وفريقك داخل مصر من المزرعة للميناء',
        subEn: 'End-to-end farm-to-vessel supervision',
        ctaAr: 'استكشف التصدير',
        ctaEn: 'Explore Export',
        ctaTone: 'gold',
        image: promoAgriExportImg,
        onClick: () => onNavigateSection('gnh_export'),
      },
    ],
    [onNavigateSection, onOpenCateringModal]
  );

  const coreHomeIcons = useMemo(
    () => [
      {
        id: 'core_startup_restaurants',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_restaurant_growth.png',
        imgClass: 'w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#D0C4FF_0%,#A288FF_48%,#6D4AF6_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(109,74,246,0.62)]',
        labelAr: 'تطوير المطاعم',
        labelEn: 'Restaurant Growth',
        onClick: () => onNavigateSection('basit_zero'),
      },
      {
        id: 'core_agri_export',
        kind: 'img3d' as const,
        src: GNH_OFFICIAL_EMBLEM,
        imgClass: 'w-[54px] h-[54px] sm:w-[62px] sm:h-[62px] object-contain rounded-[13px]',
        gradientClass: 'bg-[linear-gradient(155deg,#9FF2D3_0%,#41D39E_50%,#0DA36E_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(13,163,110,0.58)]',
        labelAr: 'استشارات وتصدير',
        labelEn: 'Export & Advisory',
        onClick: () => onNavigateSection('gnh_export'),
      },
      {
        id: 'core_healthy',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_healthy_meal.png',
        imgClass: 'w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#B8EE85_0%,#63D959_48%,#1FAF3B_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(31,175,59,0.58)]',
        labelAr: 'باقات الهيلثي',
        labelEn: 'Healthy Plans',
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'core_factory_supply',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_factory_supply.png',
        imgClass: 'w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#B6DDFF_0%,#6BB2F8_48%,#2B78E4_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(43,120,228,0.62)]',
        labelAr: 'باقات توريد للشركات',
        labelEn: 'Corporate Supply',
        onClick: () => onNavigateSection('factory'),
      },
      {
        id: 'core_meal_menu_order',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_menu_order.png',
        imgClass: 'w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#FCE290_0%,#F3B83A_50%,#D8840B_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(216,132,11,0.58)]',
        labelAr: 'طلب منيو توريد',
        labelEn: 'Order Supply Menu',
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'core_emergency_meals',
        kind: 'clock247' as const,
        src: '',
        imgClass: '',
        gradientClass: 'bg-[linear-gradient(155deg,#FFB8A3_0%,#F57461_50%,#DC3B2B_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(220,59,43,0.58)]',
        labelAr: 'وجبات طارئة',
        labelEn: 'Emergency Meals',
        onClick: () =>
          onOpenCateringModal
            ? onOpenCateringModal('emergency_catering')
            : onNavigateSection('baset_meals'),
      },
      {
        id: 'core_activate_card',
        kind: 'card3d' as const,
        src: BASIT_OFFICIAL_CARD_ASSET,
        imgClass: 'w-[74px] sm:w-[82px] h-auto object-contain rounded-[8px] -rotate-6',
        gradientClass: 'bg-[linear-gradient(155deg,#E2BEFF_0%,#B060E8_48%,#68005F_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(104,0,95,0.58)]',
        labelAr: 'كارت باسط',
        labelEn: 'BASIT Card',
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'core_apply_kitchen',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_central_kitchen.png',
        imgClass: 'w-[66px] h-[66px] sm:w-[76px] sm:h-[76px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#FFC58A_0%,#F89036_50%,#DF6108_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(223,97,8,0.58)]',
        labelAr: 'قدم مطبخ مركزي',
        labelEn: 'Join as Kitchen',
        onClick: () =>
          onOpenCateringModal
            ? onOpenCateringModal('kitchen_partner_apply')
            : onNavigateSection('join_kitchen'),
      },
      {
        id: 'core_charity_menu',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_charity_meal.png',
        imgClass: 'w-[66px] h-[66px] sm:w-[76px] sm:h-[76px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#FFB8C0_0%,#F56F82_50%,#DA2F50_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(218,47,80,0.58)]',
        labelAr: 'منيو أعمال الخير',
        labelEn: 'Charity Menu',
        onClick: () => onNavigateSection('baset_meals'),
      },
      {
        id: 'core_quote_tasting',
        kind: 'img3d' as const,
        src: '/assets/aistudio/core_3d_quote_tasting.png',
        imgClass: 'w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] object-contain',
        gradientClass: 'bg-[linear-gradient(155deg,#92ECFA_0%,#34C6EB_48%,#0B90CD_100%)]',
        shadowClass: 'shadow-[0_10px_22px_-12px_rgba(11,144,205,0.60)]',
        labelAr: 'طلب عرض سعر وتيست',
        labelEn: 'Quote & Tasting',
        onClick: () =>
          onOpenCateringModal
            ? onOpenCateringModal('quote_tasting')
            : onNavigateSection('quotation'),
      },
    ],
    [onNavigateSection, onOpenCateringModal]
  );

  const promoCarousel = useManualSwipeCarousel(promoCampaigns.length);

  const searchDirectory = useMemo(
    () => [
      {
        id: 'offers',
        titleAr: 'منطقة العروض الأسبوعية (كل يوم جمعة)',
        titleEn: 'Weekly Offers Zone (Every Friday)',
        keywords: 'عروض جمعة عمرة رحلة خصم باقة هدايا friday offers umrah',
        image: REAL_ICON_IMAGES.rewardsGift,
        contain: true,
        onClick: () => onNavigateSection('offers'),
      },
      {
        id: 'baset_card',
        titleAr: 'كارت باسط والمزايا الرسمي',
        titleEn: 'Official BASIT Card & Benefits',
        keywords: 'كارت مزايا خصم تفعيل عضو بلاتيني card',
        image: BASIT_OFFICIAL_CARD_ASSET,
        contain: true,
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'entertainment',
        titleAr: 'وجهة ترفيه العائلة والرحلات والسياحة',
        titleEn: 'Family Entertainment & Leisure World',
        keywords: 'ترفيه عائلة سيرك سينما بارك رحلات مصايف فنادق سبا عمرة ملاعب',
        image: REAL_ICON_IMAGES.circus,
        contain: false,
        onClick: () => onNavigateSection('entertainment'),
      },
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
        keywords: 'صحي رشاقة فيت لايف باور دايت جيم هيلثي',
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
        id: 'basit_zero',
        titleAr: 'باسط زيرو — برنامج نمو المطاعم الناشئة',
        titleEn: 'BASIT ZERO — Restaurant Growth (0% Commission)',
        keywords: 'زيرو مطعم مطاعم ناشئة مطابخ منزلية براند نمو عمولة صفر تسجيل',
        image: BASIT_ZERO_OFFICIAL_EMBLEM,
        contain: true,
        onClick: () => onNavigateSection('basit_zero'),
      },
      ...(canAccessSmartStudio
        ? [
            {
              id: 'ai_studio',
              titleAr: 'استوديو باسط الذكي والعرض ثلاثي الأبعاد',
              titleEn: 'BASIT Smart AI & 3D Studio',
              keywords: 'ذكاء شات صوت مباشر تفريغ بحث دلالي فرز تقييم 3D مجسم chatbot live voice transcribe',
              image: REAL_ICON_IMAGES.aiStudio,
              contain: true,
              onClick: () => onNavigateSection('ai_studio'),
            },
          ]
        : []),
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
        image: REAL_ICON_IMAGES.deliveryVan,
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
    [canAccessSmartStudio, onNavigateSection, onOpenCateringModal, onOpenNotifications]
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

  const activeAccountLabel = isOwnerAdmin
    ? isRtl
      ? 'الحساب: مالك المنصة'
      : 'Account: Owner Admin'
    : isAuthenticated
      ? isRtl
        ? `الحساب: ${userDisplayName || 'عميل متعاقد'}`
        : `Account: ${userDisplayName || 'Member'}`
      : isRtl
        ? 'الحساب: مصنع / جهة متعاقدة'
        : 'Account: Factory / Organization';

  const renderCampaignVisual = (card: PromoCampaignCard, isCenter: boolean) => {
    if (card.kind === 'full_poster') {
      const fitClass = card.posterFit === 'contain' ? 'object-contain' : 'object-cover';
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${
            card.posterBg || 'bg-[#38003C]'
          }`}
        >
          <img
            src={card.image}
            alt={isRtl ? card.titleAr : card.titleEn}
            draggable={false}
            referrerPolicy="no-referrer"
            className={`w-full h-full ${fitClass} object-center select-none pointer-events-none`}
          />
        </div>
      );
    }

    if (card.kind === 'collage' && card.secondaryImages) {
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#68005F] via-[#5A0052] to-[#8C006C] flex flex-col">
          <div className="grid grid-cols-3 h-[46%] w-full gap-[2px] bg-white/80 shrink-0">
            <div className="overflow-hidden bg-[#38003C]">
              <img
                src={card.secondaryImages[1]}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center bg-white select-none"
              />
            </div>
            <div className="overflow-hidden bg-[#38003C]">
              <img
                src={card.secondaryImages[0]}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center select-none"
              />
            </div>
            <div className="overflow-hidden bg-[#38003C]">
              <img
                src={card.image}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center select-none"
              />
            </div>
          </div>

          {isCenter && card.tagAr && (
            <div className="absolute top-2.5 inset-x-0 flex justify-center pointer-events-none">
              <span className="px-4 py-1 rounded-full bg-gradient-to-r from-[#8C006C] via-[#A60082] to-[#8C006C] border border-[#FFD966]/90 text-[#FFD966] text-[10.5px] sm:text-xs font-black shadow-md whitespace-nowrap">
                {isRtl ? card.tagAr : card.tagEn}
              </span>
            </div>
          )}

          <div className="relative flex-1 px-4 pt-3 pb-4 flex flex-col items-center justify-center text-center text-white bg-[radial-gradient(ellipse_at_top,rgba(208,0,168,0.42),rgba(74,0,79,0.96)_72%)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#C88C16] via-[#FFD966] to-[#C88C16]"
            />
            <h3 className="text-[14px] sm:text-[17px] font-black leading-snug text-white drop-shadow-sm max-w-[96%]">
              {isRtl ? card.titleAr : card.titleEn}
            </h3>
            <p className="mt-1 text-[10.5px] sm:text-xs font-semibold text-white/90 line-clamp-1">
              {isRtl ? card.subAr : card.subEn}
            </p>
            {isCenter && (
              <span className="mt-2 min-h-[34px] px-5 py-1 rounded-full bg-gradient-to-r from-[#E6B84D] via-[#FFD966] to-[#E6B84D] text-[#38003C] text-[11.5px] sm:text-xs font-black inline-flex items-center gap-1.5 shadow-[0_8px_18px_-6px_rgba(255,217,102,0.55)]">
                <span>{isRtl ? card.ctaAr : card.ctaEn}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#38003C]">
        <img
          src={card.image}
          alt={isRtl ? card.titleAr : card.titleEn}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center select-none pointer-events-none"
        />
        <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white flex flex-col items-center text-center">
          {isCenter && card.tagAr && (
            <span className="mb-1.5 px-3 py-0.5 rounded-full bg-[#68005F]/85 border border-[#FFD966]/70 text-[#FFD966] text-[10px] font-black whitespace-nowrap">
              {isRtl ? card.tagAr : card.tagEn}
            </span>
          )}
          <h3 className="text-[13.5px] sm:text-base font-black leading-snug text-white line-clamp-2">
            {isRtl ? card.titleAr : card.titleEn}
          </h3>
          {isCenter && (
            <>
              <p className="mt-0.5 text-[10.5px] sm:text-xs font-semibold text-white/90 line-clamp-1">
                {isRtl ? card.subAr : card.subEn}
              </p>
              <span
                className={`mt-2 min-h-[34px] px-4 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1.5 shadow-md ${
                  card.ctaTone === 'gold'
                    ? 'bg-gradient-to-r from-[#E6B84D] via-[#FFD966] to-[#E6B84D] text-[#38003C]'
                    : 'bg-gradient-to-r from-[#9B0087] to-[#D000A8] text-white border border-[#FFD966]/70'
                }`}
              >
                <span>{isRtl ? card.ctaAr : card.ctaEn}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </span>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="w-full flex flex-col basit-radiant-stage text-[#111111]"
    >
      {/* 1. CLEAN BRIGHT WHITE HEADER */}
      <header className="sticky top-0 z-30 px-4 sm:px-7 pt-[max(10px,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-xl border-b border-[#68005F]/8">
        <button
          type="button"
          onClick={() => onNavigateSection('home')}
          className="flex items-center gap-2 min-w-0 cursor-pointer text-start"
        >
          <img
            src={BASIT_OFFICIAL_LOGO_PNG}
            alt="BASIT"
            referrerPolicy="no-referrer"
            className="w-10 h-10 object-contain shrink-0 basit-joy-icon"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[14px] font-black text-[#C88C16] tracking-tight leading-none flex items-center gap-1">
              <span className="text-[#68005F]">{isRtl ? 'باسط' : 'BASIT'}</span>
              <span className="font-latin text-[12px] text-[#C88C16]">
                {isRtl ? 'BASIT' : 'باسط'}
              </span>
            </div>
            <p className="text-[9.5px] font-bold text-[#111111]/75 leading-tight mt-0.5 truncate">
              {isRtl ? 'منصة الإعاشة والتوريد' : 'Catering & Supply Platform'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isRtl ? 'تبديل اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
              className="min-h-[42px] px-2 text-[#4A004F] text-[12px] font-black flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              {isRtl ? 'EN' : 'عربي'}
            </button>
          )}
          <button
            type="button"
            onClick={() => (onOpenNotifications ? onOpenNotifications() : onNavigateSection('notifications'))}
            aria-label={isRtl ? 'الإشعارات والتذكيرات الذكية' : 'Smart Notifications & Reminders'}
            className="relative w-10 h-[42px] text-[#4A004F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Bell className="w-[19px] h-[19px]" />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1 end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D000A8] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                {unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenCart?.()}
            aria-label={isRtl ? 'سلة الطلبات' : 'Order Cart'}
            className="relative w-10 h-[42px] text-[#4A004F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ShoppingCart className="w-[19px] h-[19px]" />
            {cartCount > 0 && (
              <span className="absolute top-1 end-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#68005F] text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={isOwnerAdmin ? onOpenOwnerPortal : onOpenAuthGate}
            aria-label={isRtl ? 'حسابي' : 'Account'}
            className="w-10 h-[42px] text-[#4A004F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <UserRound className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={isRtl ? 'جميع الوجهات والخدمات' : 'All Destinations Menu'}
            className="w-10 h-[42px] text-[#68005F] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <Menu className="w-[20px] h-[20px]" strokeWidth={2.2} />
          </button>
        </div>
      </header>

      <div className="pt-3 pb-8 space-y-4 sm:space-y-6 bg-[#FFFFFF]">
        {/* 2. GOLD-PLUM EDGED SEARCH BAR + ACCOUNT CONTEXT SELECTOR */}
        <section className="relative z-30 px-4 sm:px-7 flex flex-col items-center">
          <div className="w-full max-w-[720px] flex items-center gap-2.5 h-12 px-4 rounded-2xl bg-white border-[1.5px] border-[#C88C16]/55 shadow-[0_8px_24px_-12px_rgba(104,0,95,0.18)] focus-within:border-[#D000A8] transition-colors">
            <Search className="w-4.5 h-4.5 text-[#4A004F] shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isRtl
                  ? 'ابحث عن توريد وجبات، برامج هيلثي، أو وجهات...'
                  : 'Search meal supply, healthy programs, or destinations...'
              }
              aria-label={isRtl ? 'بحث سريع في باسط' : 'Search BASIT'}
              className="w-full min-w-0 bg-white text-[13px] font-bold text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none border-0"
              data-no-islamic
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                className="w-7 h-7 rounded-full bg-neutral-100 text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative -mt-1.5 z-30">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="min-h-[34px] px-4 py-1 rounded-b-2xl rounded-t-lg bg-[#FFFFFF] border border-[#C88C16]/35 shadow-xs text-[11px] font-black text-[#4A004F] inline-flex items-center gap-2 cursor-pointer hover:bg-[#EFE2EC] transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
              <span className="truncate max-w-[230px]">{activeAccountLabel}</span>
              <span className="w-5 h-5 rounded-full bg-[#F2D99A] text-[#4A004F] flex items-center justify-center shrink-0">
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${accountMenuOpen ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {accountMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-10 left-1/2 -translate-x-1/2 z-40 w-[260px] max-w-[calc(100vw-24px)] rounded-2xl bg-white border border-[#C88C16]/35 shadow-[0_18px_42px_-12px_rgba(74,0,79,0.28)] p-2 space-y-1 text-start"
              >
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onOpenAuthGate();
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#FAF6FA] text-xs font-black text-[#4A004F] flex items-center justify-between cursor-pointer"
                >
                  <span>{isRtl ? 'ملفي وحساب المنشأة' : 'My Profile & Organization'}</span>
                  <NavArrow className="w-3.5 h-3.5 text-[#D000A8]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onNavigateSection('quotation');
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#FAF6FA] text-xs font-black text-[#111111] flex items-center justify-between cursor-pointer"
                >
                  <span>{isRtl ? 'تعاقدات المصانع والشركات' : 'Factory & Corporate RFQ'}</span>
                  <NavArrow className="w-3.5 h-3.5 text-[#D000A8]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onNavigateSection('baset_card');
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#FAF6FA] text-xs font-black text-[#111111] flex items-center justify-between cursor-pointer"
                >
                  <span>{isRtl ? 'كارت باسط والمزايا' : 'BASIT Benefits Card'}</span>
                  <NavArrow className="w-3.5 h-3.5 text-[#D000A8]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onNavigateSection('offers');
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#FAF6FA] text-xs font-black text-[#111111] flex items-center justify-between cursor-pointer"
                >
                  <span>{isRtl ? 'عروض الجمعة الحصرية' : 'Friday Exclusive Offers'}</span>
                  <NavArrow className="w-3.5 h-3.5 text-[#D000A8]" />
                </button>
                {isOwnerAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenOwnerPortal();
                    }}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#68005F] text-white text-xs font-black flex items-center justify-between cursor-pointer"
                  >
                    <span>{isRtl ? 'لوحة تحكم المالك' : 'Owner Portal'}</span>
                    <NavArrow className="w-3.5 h-3.5 text-[#FFD966]" />
                  </button>
                )}
              </div>
            )}
          </div>

          {normalizedQuery.length > 0 && (
            <div className="absolute inset-x-4 sm:inset-x-7 top-14 z-40 rounded-3xl bg-white p-3 space-y-1 shadow-[0_24px_52px_-12px_rgba(74,0,79,0.24)] border border-[#D000A8]/20 max-h-72 overflow-y-auto">
              {filteredResults.length === 0 ? (
                <div className="px-3 py-3 text-xs font-bold text-[#111111] text-center">
                  {isRtl ? 'لا توجد نتائج مطابقة لبحثك' : 'No matching destinations found'}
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
                    className="w-full min-h-[48px] px-3 py-2 rounded-2xl hover:bg-[#FAF9F6] text-start flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {res.id === 'gnh_export' ? (
                        <GnhExportAppIcon size={40} showCaption={false} />
                      ) : (
                        <img
                          src={res.image}
                          alt={isRtl ? res.titleAr : res.titleEn}
                          referrerPolicy="no-referrer"
                          className={`w-10 h-10 shrink-0 basit-joy-icon ${
                            res.contain ? 'object-contain' : 'object-cover rounded-xl'
                          }`}
                        />
                      )}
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
        </section>

        {/* 2. TOP INTERACTIVE 3D FINGER-ROTATABLE PROMO CARD DECK */}
        <section
          aria-label={isRtl ? 'الكروت الإعلانية والمزايا التفاعلية' : 'Interactive Promo & Perks Deck'}
          className="pt-0.5"
        >
          <div
            ref={promoCarousel.scrollerRef}
            onScroll={promoCarousel.handleScroll}
            onTouchStart={promoCarousel.onTouchStart}
            onTouchMove={promoCarousel.onTouchMove}
            onTouchEnd={promoCarousel.onTouchEnd}
            onTouchCancel={promoCarousel.onTouchEnd}
            onMouseDown={promoCarousel.onMouseDown}
            onMouseMove={promoCarousel.onMouseMove}
            onMouseUp={promoCarousel.onMouseEnd}
            onMouseLeave={promoCarousel.onMouseEnd}
            className="basit-swipe-track basit-promo-track scrollbar-none flex items-stretch gap-2.5 sm:gap-4 py-2 cursor-grab active:cursor-grabbing"
          >
            {promoCampaigns.map((card, idx) => {
              const isActive = idx === promoCarousel.activeIdx;
              const isTransparentHero = card.id === 'friday_offers_hero';
              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    promoCarousel.cardRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    if (promoCarousel.didDrag()) return;
                    if (!isActive) {
                      promoCarousel.scrollToIndex(idx);
                      return;
                    }
                    card.onClick();
                  }}
                  aria-label={isRtl ? card.titleAr : card.titleEn}
                  style={{ willChange: 'transform, opacity' }}
                  className={`basit-swipe-card basit-promo-card relative shrink-0 snap-center aspect-[2/1] min-h-[168px] sm:min-h-[238px] rounded-[22px] overflow-hidden cursor-pointer ${
                    isTransparentHero
                      ? 'bg-transparent border-0 shadow-none'
                      : 'border border-[#C88C16]/45 shadow-[0_16px_34px_-14px_rgba(104,0,95,0.28)] bg-[#FFFFFF]'
                  }`}
                >
                  {renderCampaignVisual(card, isActive)}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. PRIMARY APP IDENTITY: GRADIENT HORIZONTAL CATEGORY CARDS WITH FLOATING 3D MINIATURES */}
        <section
          aria-label={isRtl ? 'الأيقونات الأساسية لتطبيق باسط' : 'BASIT Core App Services'}
          className="px-3.5 sm:px-7 pt-0.5 pb-2 bg-[#FFFFFF]"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 bg-[#FFFFFF]">
            {coreHomeIcons.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                style={{ animationDelay: `${idx * 30}ms` }}
                aria-label={isRtl ? item.labelAr : item.labelEn}
                className={`basit-icon-pop-in group relative h-[90px] sm:h-[104px] rounded-[20px] overflow-hidden border-0 cursor-pointer text-start active:scale-[0.95] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D000A8]/50 ${item.gradientClass} ${item.shadowClass}`}
              >
                {/* Soft upper studio bounce light behind the floating 3D object */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 end-1 w-20 h-20 rounded-full bg-white/25 blur-xl"
                />

                {/* Subtle bottom scrim to keep bold white Arabic label crisp */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-black/22 via-black/6 to-transparent"
                />

                {/* Floating 3D isometric miniature / brand icon */}
                <div className="pointer-events-none absolute top-0.5 end-1.5 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105">
                  {item.kind === 'clock247' ? (
                    <div className="mt-1.5 me-1 w-[54px] h-[54px] sm:w-[62px] sm:h-[62px] rounded-full bg-white/20 backdrop-blur-[2px] flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(120,10,0,0.35)]">
                      <Clock247Icon
                        strokeWidth={2.35}
                        className="w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] text-white drop-shadow-[0_2px_4px_rgba(120,10,0,0.28)]"
                      />
                    </div>
                  ) : item.kind === 'card3d' ? (
                    <img
                      src={item.src}
                      alt=""
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className={`mt-2.5 me-0.5 select-none drop-shadow-[0_8px_14px_rgba(40,0,40,0.34)] ${item.imgClass}`}
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt=""
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className={`select-none drop-shadow-[0_7px_12px_rgba(0,0,0,0.22)] ${item.imgClass}`}
                    />
                  )}
                </div>

                {/* Bold white category label anchored bottom-start (bottom-right in RTL) */}
                <span className="absolute bottom-2.5 start-3 end-2.5 z-10 text-[12px] sm:text-[13px] font-black text-white leading-[1.18] tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.24)] line-clamp-2">
                  {isRtl ? item.labelAr : item.labelEn}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* HAMBURGER EXTRA DESTINATIONS DRAWER */}
      {drawerOpen && (
        <div
          className="basit-backdrop-in fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="basit-sheet-up w-full max-w-[460px] max-h-[84dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#FFFFFF] shadow-2xl flex flex-col overflow-hidden text-[#111111]"
          >
            <div className="px-5 py-4 border-b border-[#68005F]/8 flex items-center justify-between gap-2 bg-white">
              <div className="flex items-center gap-3">
                <img
                  src={BASIT_OFFICIAL_LOGO_PNG}
                  alt="BASIT"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div>
                  <h3 className="text-sm font-black text-[#68005F]">
                    {isRtl ? 'جميع وجهات وخدمات باسط' : 'All BASIT Destinations'}
                  </h3>
                  <p className="text-[10.5px] text-[#111111]/75">
                    {isRtl ? 'انتقل مباشرة إلى الوجهة المطلوبة' : 'Jump directly to any destination'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={isRtl ? 'إغلاق القائمة' : 'Close menu'}
                className="w-10 h-10 text-[#68005F] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 gap-2.5 bg-[#FFFFFF]">
              {searchDirectory.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  style={{ animationDelay: `${idx * 24}ms` }}
                  onClick={() => {
                    setDrawerOpen(false);
                    item.onClick();
                  }}
                  className="basit-stagger-in w-full min-h-[54px] px-4 py-2.5 rounded-2xl bg-white hover:bg-white/80 shadow-[0_8px_20px_-10px_rgba(74,0,79,0.10)] flex items-center justify-between gap-3 text-start cursor-pointer transition-transform duration-150 active:scale-[0.975]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={isRtl ? item.titleAr : item.titleEn}
                      referrerPolicy="no-referrer"
                      className={`w-10 h-10 shrink-0 basit-joy-icon ${
                        item.contain ? 'object-contain' : 'object-cover rounded-xl'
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
                className="w-full min-h-[54px] px-4 py-2.5 rounded-2xl bg-white hover:bg-white/80 shadow-[0_8px_20px_-10px_rgba(74,0,79,0.10)] flex items-center justify-between gap-3 text-start cursor-pointer transition-transform active:scale-[0.985]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={REAL_ICON_IMAGES.alAin}
                    alt={isRtl ? 'عالم الزوار ومطاعم العين' : 'Al Ain Visitors World'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 object-cover rounded-xl shrink-0 basit-joy-icon"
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
                  className="w-full min-h-[54px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#68005F] to-[#9B0087] text-white shadow-[0_10px_24px_-10px_rgba(104,0,95,0.40)] flex items-center justify-between gap-3 text-start cursor-pointer transition-transform active:scale-[0.985]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={REAL_ICON_IMAGES.ownerFinance}
                      alt={isRtl ? 'بوابة وإدارة المالك' : 'Owner Control Portal'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 object-cover rounded-lg shrink-0"
                    />
                    <span className="text-xs font-black text-white leading-snug">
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
