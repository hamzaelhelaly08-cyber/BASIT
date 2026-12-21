import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Bell,
  UserRound,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  X,
  Menu,
  ShoppingCart,
} from 'lucide-react';
import type { LanguageCode, CentralKitchenId } from '../data/phase1Data';
import type { SmartAlertItem } from '../services/smartNotificationsService';
import { BASIT_OFFICIAL_LOGO_PNG } from './BasitBrandMark';
import type { AndroidModalType } from './AndroidCateringModals';
import {
  BASET_ENTERTAINMENT_HERO_ASSET,
  BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
  BASIT_OFFICIAL_CARD_ASSET,
  BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET,
} from '../data/basetBenefitsData';
import {
  BASIT_ZERO_OFFICIAL_EMBLEM,
  GNH_OFFICIAL_EMBLEM,
  REAL_ICON_IMAGES,
} from '../data/realisticIcons';

import promoFactoryCateringImg from '../assets/images/promo_factory_catering_campaign_1797683206322.jpg';
import promoSportsNutritionImg from '../assets/images/promo_sports_nutrition_campaign_1797683207019.jpg';
import promoHospitalityBuffetImg from '../assets/images/promo_hospitality_buffet_campaign_1797683207852.jpg';
import promoAgriExportImg from '../assets/images/promo_agri_export_campaign_1797683208617.jpg';
import healthyProgramImg from '../assets/images/program_fit_life_1797153734494.jpg';
import cateringVipImg from '../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import chefToqueFactoryImg from '../assets/images/chef_toque_factory_card_1797267472429.jpg';
import factorySystemImg from '../assets/images/sector_factory_system_1795835811281.jpg';

const GNH_OFFICIAL_BANNER_IMG = '/assets/aistudio/Gemini_Generated_Image_nqu3ubnqu3ubnqu3_49b644c0.jpeg';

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

  const findClosestIndex = useCallback(() => {
    const container = scrollerRef.current;
    if (!container) return 0;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < itemCount; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const dist = Math.abs(cardCenter - containerCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    return closestIdx;
  }, [itemCount]);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const closestIdx = findClosestIndex();
      setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, [findClosestIndex]);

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
        const nearest = findClosestIndex();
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
        id: 'umrah_year_round',
        kind: 'full_poster',
        posterFit: 'contain',
        posterBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF] to-[#FFFFFF]',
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
        id: 'sports_academies',
        kind: 'photo',
        tagAr: 'الملاعب والأكاديميات الرياضية',
        tagEn: 'Sports & Academies',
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
        id: 'friday_exclusive',
        kind: 'full_poster',
        posterFit: 'cover',
        posterBg: 'bg-[#38003C]',
        titleAr: 'عرض الجمعة الحصري في جميع الفعاليات',
        titleEn: 'Exclusive Friday Event Bundle',
        subAr: 'تصفح العروض الحصرية المتجددة كل يوم جمعة',
        subEn: 'Exclusive bundles refreshed every Friday',
        ctaAr: 'تصفح عروض الجمعة',
        ctaEn: 'Friday Offers',
        ctaTone: 'gold',
        image: BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
        onClick: () => onNavigateSection('offers'),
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

  const destinationCards: DestinationPromoCard[] = useMemo(
    () => [
      {
        id: 'dest_factories',
        tagAr: 'إعاشة وتوريد',
        tagEn: 'Catering & Supply',
        titleAr: 'توريد المصانع والهيئات',
        titleEn: 'Factory & Corp Supply',
        subAr: 'وجبات تعاقدية يومية ومطابخ مركزية معتمدة',
        subEn: 'Daily contract meals & central kitchens',
        image: factorySystemImg,
        emblem: REAL_ICON_IMAGES.factory,
        onClick: () => onNavigateSection('central_kitchens'),
      },
      {
        id: 'dest_entertainment',
        tagAr: 'بهجة وترفيه',
        tagEn: 'Family Leisure',
        titleAr: 'عالم ترفيه العائلة والرحلات',
        titleEn: 'Family Entertainment & Trips',
        subAr: 'سيرك · سينما · بارك إيجيبت · مصايف وعمرة',
        subEn: 'Circus · Cinema · Theme Parks · Resorts',
        image: BASET_ENTERTAINMENT_HERO_ASSET,
        emblem: REAL_ICON_IMAGES.circus,
        onClick: () => onNavigateSection('entertainment'),
      },
      {
        id: 'dest_healthy',
        tagAr: 'تغذية متوازنة',
        tagEn: 'Balanced Plans',
        titleAr: 'برامج باسط هيلثي',
        titleEn: 'BASIT Healthy Programs',
        subAr: 'وجبات محسوبة السعرات للموظفين والرياضيين',
        subEn: 'Calorie-counted plans for staff & athletes',
        image: healthyProgramImg,
        emblem: REAL_ICON_IMAGES.basitHealthy,
        emblemContain: true,
        onClick: () => onNavigateSection('healthy'),
      },
      {
        id: 'dest_card',
        tagAr: 'كارت المزايا الرسمي',
        tagEn: 'Official Member Card',
        titleAr: 'كارت باسط للمزايا والخصومات',
        titleEn: 'Official BASIT Benefits Card',
        subAr: 'الوجه والظهر · تفعيل ومتابعة فورية',
        subEn: 'Front & back · Instant activation',
        image: BASIT_OFFICIAL_CARD_ASSET,
        fitMode: 'contain',
        bgTone: 'bg-[#FFFFFF]',
        onClick: () => onNavigateSection('baset_card'),
      },
      {
        id: 'dest_hospitality',
        tagAr: 'بوفيهات 5 نجوم',
        tagEn: '5-Star Buffets',
        titleAr: 'تنظيم الضيافة والمؤتمرات والمنيوهات',
        titleEn: 'Hospitality, Buffets & Menus',
        subAr: 'حفلات، مؤتمرات، قاعات، وبوفيهات فاخرة',
        subEn: 'Conferences, galas & tailored menus',
        image: cateringVipImg,
        emblem: REAL_ICON_IMAGES.proCateringBuffet,
        emblemContain: true,
        onClick: () => onNavigateSection('menus'),
      },
      {
        id: 'dest_export',
        tagAr: 'حصاد النيل الأخضر',
        tagEn: 'Green Nile Harvest',
        titleAr: 'تصدير الحاصلات الزراعية',
        titleEn: 'Agricultural Export',
        subAr: 'أعلى معايير الجودة للتصدير من مصر',
        subEn: 'Export-grade supervision from Egypt',
        image: GNH_OFFICIAL_BANNER_IMG,
        emblem: GNH_OFFICIAL_EMBLEM,
        emblemContain: true,
        onClick: () => onNavigateSection('gnh_export'),
      },
      {
        id: 'dest_zero',
        tagAr: 'عمولة 0%',
        tagEn: '0% Commission',
        titleAr: 'باسط زيرو للمطاعم الناشئة',
        titleEn: 'BASIT ZERO Restaurant Growth',
        subAr: 'استشارات، تشغيل وتوريد لنمو مطعمك',
        subEn: 'Growth & supply for emerging kitchens',
        image: chefToqueFactoryImg,
        emblem: BASIT_ZERO_OFFICIAL_EMBLEM,
        emblemContain: true,
        onClick: () => onNavigateSection('basit_zero'),
      },
      {
        id: 'dest_meals',
        tagAr: 'إطعام وإغاثة',
        tagEn: 'Meals & Charity',
        titleAr: 'وجبات باسط والخير اليومية',
        titleEn: 'BASIT Meals & Charity',
        subAr: 'وجبات ساخنة ومبادرات إطعام متواصلة',
        subEn: 'Hot meal boxes & daily relief programs',
        image: sevenStarBuffetImg,
        emblem: REAL_ICON_IMAGES.basitMeals,
        emblemContain: true,
        onClick: () => onNavigateSection('baset_meals'),
      },
    ],
    [onNavigateSection]
  );

  const promoCarousel = useManualSwipeCarousel(promoCampaigns.length);
  const destCarousel = useManualSwipeCarousel(destinationCards.length);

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

      <div className="pt-4 pb-10 space-y-7 sm:space-y-9">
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
                      <img
                        src={res.image}
                        alt={isRtl ? res.titleAr : res.titleEn}
                        referrerPolicy="no-referrer"
                        className={`w-10 h-10 shrink-0 basit-joy-icon ${
                          res.contain ? 'object-contain' : 'object-cover rounded-xl'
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
        </section>

        {/* 3. OFFERS & CAMPAIGNS — 100% MANUAL FINGER-SWIPE PROMOTIONAL CAROUSEL */}
        <section
          aria-label={isRtl ? 'العروض والمزايا الحصرية' : 'Exclusive Offers & Campaigns'}
          className="space-y-3.5"
        >
          <div className="px-4 sm:px-7 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-black text-[#111111]">
                {isRtl ? 'العروض والمزايا الحصرية' : 'Exclusive Offers & Campaigns'}
              </h2>
              <p className="text-[11px] font-bold text-[#68005F]/75">
                {isRtl ? 'اسحب بإصبعك يميناً ويساراً لتصفح الكروت' : 'Swipe left or right to browse offer cards'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
              <button
                type="button"
                onClick={() => promoCarousel.scrollToIndex(promoCarousel.activeIdx - 1)}
                aria-label={isRtl ? 'العرض السابق' : 'Previous offer'}
                className="w-8 h-8 rounded-full bg-white text-[#68005F] shadow-xs border border-[#68005F]/15 flex items-center justify-center cursor-pointer hover:bg-[#FAF6FA] active:scale-95 transition-transform"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="w-5 h-1.5 rounded-full bg-[#68005F]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => promoCarousel.scrollToIndex(promoCarousel.activeIdx + 1)}
                aria-label={isRtl ? 'العرض التالي' : 'Next offer'}
                className="w-8 h-8 rounded-full bg-white text-[#68005F] shadow-xs border border-[#68005F]/15 flex items-center justify-center cursor-pointer hover:bg-[#FAF6FA] active:scale-95 transition-transform"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Native finger-swipeable horizontal scroll-snap track with mathematically centered peeking side cards */}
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
            className="basit-swipe-track basit-promo-track scrollbar-none flex items-stretch gap-3 sm:gap-4 py-2 cursor-grab active:cursor-grabbing"
          >
            {promoCampaigns.map((card, idx) => {
              const isActive = idx === promoCarousel.activeIdx;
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
                  className={`basit-swipe-card basit-promo-card relative shrink-0 snap-center aspect-[2/1] min-h-[176px] sm:min-h-[248px] rounded-[24px] overflow-hidden border-2 transition-transform duration-200 ease-out cursor-pointer ${
                    isActive
                      ? 'border-[#C88C16]/75 shadow-[0_20px_44px_-14px_rgba(104,0,95,0.34)] scale-100 opacity-100'
                      : 'border-[#C88C16]/30 shadow-md scale-[0.95] opacity-85'
                  }`}
                >
                  {renderCampaignVisual(card, isActive)}
                  {isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,217,102,0.26),rgba(255,255,255,0.2),transparent)] basit-gold-gleam"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Centered Carousel Dots */}
          <div className="flex items-center justify-center gap-2 pt-0.5">
            {promoCampaigns.map((c, idx) => {
              const active = idx === promoCarousel.activeIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => promoCarousel.scrollToIndex(idx)}
                  aria-label={isRtl ? c.titleAr : c.titleEn}
                  className={`rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-3.5 h-3.5 bg-[#68005F] ring-2 ring-[#C88C16]/70 ring-offset-2'
                      : 'w-2.5 h-2.5 bg-[#C5AFC0] hover:bg-[#9B0087]'
                  }`}
                />
              );
            })}
          </div>
        </section>

        {/* 4. DESTINATIONS & CORE SECTORS — MANUAL FINGER-SWIPE PROMOTIONAL CARDS CAROUSEL */}
        <section
          aria-label={isRtl ? 'الوجهات والقطاعات الرئيسية' : 'Destinations & Core Sectors'}
          className="space-y-3.5"
        >
          <div className="px-4 sm:px-7 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#111111]">
                {isRtl ? 'الوجهات والقطاعات الرئيسية' : 'Destinations & Core Sectors'}
              </h2>
              <p className="text-[11px] font-bold text-[#68005F]/75">
                {isRtl ? 'اسحب بإصبعك لتصفح وجهات باسط' : 'Swipe manually across BASIT destinations'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateSection('sectors')}
                className="text-xs font-black text-[#68005F] hover:text-[#D000A8] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{isRtl ? 'الكل' : 'All'}</span>
                <NavArrow className="w-3.5 h-3.5" />
              </button>
              <div className="hidden sm:flex items-center gap-1" dir="ltr">
                <button
                  type="button"
                  onClick={() => destCarousel.scrollToIndex(destCarousel.activeIdx - 1)}
                  aria-label={isRtl ? 'الوجهة السابقة' : 'Previous destination'}
                  className="w-8 h-8 rounded-full bg-white text-[#68005F] shadow-xs border border-[#68005F]/15 flex items-center justify-center cursor-pointer hover:bg-[#FAF6FA] active:scale-95 transition-transform"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => destCarousel.scrollToIndex(destCarousel.activeIdx + 1)}
                  aria-label={isRtl ? 'الوجهة التالية' : 'Next destination'}
                  className="w-8 h-8 rounded-full bg-white text-[#68005F] shadow-xs border border-[#68005F]/15 flex items-center justify-center cursor-pointer hover:bg-[#FAF6FA] active:scale-95 transition-transform"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div
            ref={destCarousel.scrollerRef}
            onScroll={destCarousel.handleScroll}
            onTouchStart={destCarousel.onTouchStart}
            onTouchMove={destCarousel.onTouchMove}
            onTouchEnd={destCarousel.onTouchEnd}
            onTouchCancel={destCarousel.onTouchEnd}
            onMouseDown={destCarousel.onMouseDown}
            onMouseMove={destCarousel.onMouseMove}
            onMouseUp={destCarousel.onMouseEnd}
            onMouseLeave={destCarousel.onMouseEnd}
            className="basit-swipe-track scrollbar-none flex items-stretch gap-3.5 sm:gap-4 px-4 sm:px-7 scroll-px-4 sm:scroll-px-7 py-2 cursor-grab active:cursor-grabbing"
          >
            {destinationCards.map((dest, idx) => {
              const isActive = idx === destCarousel.activeIdx;
              const isContain = dest.fitMode === 'contain';
              return (
                <button
                  key={dest.id}
                  ref={(el) => {
                    destCarousel.cardRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    if (destCarousel.didDrag()) return;
                    dest.onClick();
                  }}
                  className={`basit-swipe-card group relative w-[78%] sm:w-[44%] lg:w-[31%] max-w-[360px] shrink-0 snap-center sm:snap-start rounded-[24px] overflow-hidden text-start cursor-pointer transition-transform duration-200 ease-out active:scale-[0.985] ${
                    isActive
                      ? 'shadow-[0_18px_36px_-14px_rgba(104,0,95,0.32)] ring-2 ring-[#C88C16]/55'
                      : 'shadow-[0_12px_26px_-14px_rgba(104,0,95,0.2)]'
                  } ${dest.bgTone || 'bg-[#38003C]'}`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={dest.image}
                      alt={isRtl ? dest.titleAr : dest.titleEn}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full select-none pointer-events-none transition-transform duration-500 group-hover:scale-105 ${
                        isContain ? 'object-contain p-2 bg-[#FFFFFF]' : 'object-cover object-center'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 ${
                        isContain
                          ? 'bg-gradient-to-t from-[#38003C]/90 via-[#38003C]/18 to-transparent'
                          : 'basit-scrim-plum'
                      }`}
                    />

                    {/* Top Tag */}
                    <div className="absolute top-3 start-3">
                      <span className="px-3 py-1 rounded-full bg-[#68005F]/88 backdrop-blur-md border border-[#FFD966]/70 text-[#FFD966] text-[10px] font-black shadow-sm">
                        {isRtl ? dest.tagAr : dest.tagEn}
                      </span>
                    </div>

                    {/* Optional Circular Realistic Emblem */}
                    {dest.emblem && (
                      <div className="absolute top-3 end-3 w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-[#F5B335] via-[#9B0087] to-[#68005F] shadow-md">
                        <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
                          <img
                            src={dest.emblem}
                            alt=""
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full select-none pointer-events-none ${
                              dest.emblemContain ? 'object-contain p-1' : 'object-cover'
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Bottom Copy Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white flex items-end justify-between gap-2.5">
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-[14px] sm:text-[15px] font-black text-white leading-snug line-clamp-1">
                          {isRtl ? dest.titleAr : dest.titleEn}
                        </h3>
                        <p className="text-[10.5px] font-semibold text-white/90 line-clamp-1">
                          {isRtl ? dest.subAr : dest.subEn}
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-[#FFD966] flex items-center justify-center shrink-0">
                        <NavArrow className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dots for Destinations Carousel */}
          <div className="flex items-center justify-center gap-1.5 pt-0.5">
            {destinationCards.map((d, idx) => {
              const active = idx === destCarousel.activeIdx;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => destCarousel.scrollToIndex(idx)}
                  aria-label={isRtl ? d.titleAr : d.titleEn}
                  className={`rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-5 h-2 bg-[#68005F] ring-1 ring-[#C88C16]/70'
                      : 'w-2 h-2 bg-[#C5AFC0] hover:bg-[#9B0087]'
                  }`}
                />
              );
            })}
          </div>
        </section>

        {/* 5. SLIM PROMOTIONAL BANNER BELOW */}
        <section className="px-4 sm:px-7">
          <button
            type="button"
            onClick={() => onNavigateSection('healthy')}
            className="group w-full rounded-2xl bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF] to-[#FFFFFF] border border-[#C88C16]/40 hover:border-[#D000A8]/60 shadow-[0_10px_28px_-14px_rgba(104,0,95,0.18)] overflow-hidden flex items-center justify-between gap-3 sm:gap-5 px-3 sm:px-5 py-2.5 text-start cursor-pointer transition-all hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-20 h-15 sm:w-24 sm:h-17 rounded-xl overflow-hidden shrink-0 shadow-xs bg-[#FFFFFF]">
                <img
                  src={healthyProgramImg}
                  alt={isRtl ? 'باقات وبرامج هيلثي اليومية' : 'Daily Healthy Programs'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h3 className="text-[13px] sm:text-base font-black text-[#111111] truncate group-hover:text-[#68005F]">
                  {isRtl ? 'باقات وبرامج هيلثي اليومية' : 'Daily Healthy Meal Plans'}
                </h3>
                <p className="text-[10.5px] sm:text-xs font-semibold text-[#555555] line-clamp-1">
                  {isRtl
                    ? 'وجبات محسوبة السعرات للموظفين والمدارس'
                    : 'Calorie-counted plans for staff & schools'}
                </p>
              </div>
            </div>

            <span className="min-h-[40px] px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#8C006C] to-[#B0007C] border border-[#FFD966]/70 text-white text-[11px] sm:text-xs font-black inline-flex items-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap group-hover:brightness-105">
              <span>{isRtl ? 'تصفح الباقات' : 'Browse Plans'}</span>
              <NavArrow className="w-3.5 h-3.5 text-[#FFD966]" />
            </span>
          </button>
        </section>
      </div>

      {/* HAMBURGER EXTRA DESTINATIONS DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] max-h-[84dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#FFFFFF] shadow-2xl flex flex-col overflow-hidden text-[#111111]"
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
              {searchDirectory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    item.onClick();
                  }}
                  className="w-full min-h-[54px] px-4 py-2.5 rounded-2xl bg-white hover:bg-white/80 shadow-[0_8px_20px_-10px_rgba(74,0,79,0.10)] flex items-center justify-between gap-3 text-start cursor-pointer transition-transform active:scale-[0.985]"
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
