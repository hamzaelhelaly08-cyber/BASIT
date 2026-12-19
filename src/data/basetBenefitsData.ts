import eidMeatCleanImg from '../assets/images/basit_eid_meat_fresh_1795846885518.jpg';
import ramadanPantryCleanImg from '../assets/images/basit_ramadan_box_pro_1795846886042.jpg';
import eidKahkCleanImg from '../assets/images/basit_kahk_eid_box_1795846886628.jpg';
import oasisDatesCleanImg from '../assets/images/basit_dates_collection_grade_a_1795846885412.jpg';
import mawlidSweetBoxImg from '../assets/images/basit_mawlid_sweet_box_1795846885879.jpg';
import familyLeisureHeroCleanImg from '../assets/images/family_leisure_hero_clean_1795839382523.jpg';

import circusImg from '../assets/images/al_ain_kids_circus_fun_1794529872787.jpg';
import cinemaImg from '../assets/images/madinaty_cinema_vip_1794852898185.jpg';
import touristResortsImg from '../assets/images/contract_resorts_villa_1796723707720.jpg';
import spaImg from '../assets/images/spa_relaxation_care_1794836174339.jpg';
import saltHouseImg from '../assets/images/therapeutic_salt_cave_room_1795443030309.jpg';
import familyTripsImg from '../assets/images/contract_nile_excursion_1796723708515.jpg';
import coastalChaletsImg from '../assets/images/contract_northcoast_chalet_1796723707140.jpg';

export const BASIT_OFFICIAL_CARD_ASSET = '/assets/aistudio/image__4__34dded3f.png';
export const BASET_FAMILY_CARD_ASSET = BASIT_OFFICIAL_CARD_ASSET;
export const BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET =
  '/assets/aistudio/474297cb-ee27-4a13-962e-83e0c4b50ef4_db19e4d4.png';
export const BASIT_UMRAH_YEAR_ROUND_POSTER_ASSET = '/assets/aistudio/image_c689b3ab.png';
export const BASET_ENTERTAINMENT_HERO_ASSET = familyLeisureHeroCleanImg;

export interface FridayExclusiveBundleItem {
  id: string;
  titleAr: string;
  titleEn: string;
  weightAr: string;
  weightEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export const FRIDAY_EXCLUSIVE_OFFER_META = {
  id: 'friday_exclusive_wadi_honey_saffron',
  titleAr: 'عرض باسط الحصري — تصفح كل يوم جمعة',
  titleEn: 'BASIT Exclusive Friday Showcase',
  headlineAr: 'عرض حصري في جميع الفعاليات كل يوم جمعة',
  headlineEn: 'Exclusive Event Bundle — Every Friday',
  eligibilityAr: 'مقدمة للعاملين والمتعاقدين مع الوطنية اللوجستية لتصدير الحاصلات الزراعية',
  eligibilityEn: 'Dedicated to staff & contracted partners of National Logistics Agricultural Export',
  image: BASIT_FRIDAY_EXCLUSIVE_OFFER_ASSET,
  items: [
    {
      id: 'wadi_dates_700',
      titleAr: 'تمر الوادي الفاخر',
      titleEn: 'Premium El-Wadi Dates',
      weightAr: '700 جرام',
      weightEn: '700g',
      subtitleAr: 'تمور فاخرة بجودة التصدير من مزارع الوطنية اللوجستية',
      subtitleEn: 'Export-grade natural dates packed fresh',
    },
    {
      id: 'pure_nut_honey_450',
      titleAr: 'عسل طبيعي نقي بالمكسرات',
      titleEn: 'Pure Natural Honey with Nuts',
      weightAr: '450 جرام',
      weightEn: '450g',
      subtitleAr: 'عسل نحل طبيعي غني بأفخر أنواع المكسرات المحمصة',
      subtitleEn: 'Pure natural honey infused with roasted premium nuts',
    },
    {
      id: 'iranian_saffron_100',
      titleAr: 'زعفران إيراني فاخر',
      titleEn: '100% Authentic Iranian Saffron',
      weightAr: 'نقي 100%',
      weightEn: '100% Pure',
      subtitleAr: 'خيوط زعفران منتقاة في عبوة هدايا ذهبية فاخرة',
      subtitleEn: 'Selected saffron threads in a keepsake gift tin',
    },
  ] as FridayExclusiveBundleItem[],
};

export interface BasetFoodOfferItem {
  id: 'eid_adha_meat' | 'ramadan_carton' | 'eid_kahk_box' | 'zadi_ramadan_dates' | 'mawlid_sweet_box';
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  partnerBrandAr: string;
  partnerBrandEn: string;
  originTagAr?: string;
  originTagEn?: string;
  primaryImage: string;
  secondaryImage?: string;
  discountPct: number;
  basePriceEgp: number | null;
  unitLabelAr: string;
  unitLabelEn: string;
  contentsAr: string[];
  contentsEn: string[];
  termsAr: string[];
  termsEn: string[];
}

export const FOOD_BENEFIT_OFFERS: BasetFoodOfferItem[] = [
  {
    id: 'eid_adha_meat',
    titleAr: 'لحوم الأضحية والطازج',
    titleEn: 'Eid Al-Adha & Fresh Sacrifice Meat',
    subtitleAr: 'بوكس CATERING EGYPT المبرد لقطعيات اللحم الطازج البلدي (جريد A)',
    subtitleEn: 'CATERING EGYPT chilled box with curated fresh prime cuts Grade A',
    partnerBrandAr: 'CATERING MISR / CATERING EGYPT',
    partnerBrandEn: 'CATERING MISR / CATERING EGYPT',
    primaryImage: eidMeatCleanImg,
    discountPct: 10,
    basePriceEgp: null,
    unitLabelAr: 'بوكس عائلي / 5 كجم',
    unitLabelEn: 'Family Box / 5 kg',
    contentsAr: [
      'قطعيات ستيك وكباب حلة ومكعبات طازجة معبأة حرارياً (Grade A)',
      'إشراف بيطري كامل وسلسلة تبريد HACCP معتمدة',
      'تغليف فاخر بشعار CATERING MISR وبطاقة الضمان',
    ],
    contentsEn: [
      'Fresh vacuum-sealed prime steaks, ribs & stew cuts Grade A',
      'Full veterinary certification & HACCP cold-chain delivery',
      'Official CATERING MISR thermal packaging',
    ],
    termsAr: [
      'تُطبّق المزايا الفورية فقط عند تفعيل كارت باسط العائلي والتحقق من الرقم التسلسلي.',
      'متاح للعاملين بالمنشآت المتعاقدة وللأسر المشتركة بالبرنامج.',
      'التسليم المبرد في القاهرة الكبرى، بدر، العبور، والعاشر من رمضان.',
    ],
    termsEn: [
      'Instant card benefits apply exclusively after verifying an active BASET Family Card.',
      'Available to contracted corporate staff & registered program families.',
      'Chilled delivery across Greater Cairo, Badr, Obour & 10th of Ramadan.',
    ],
  },
  {
    id: 'ramadan_carton',
    titleAr: 'كرتونة السلع والتموين الرمضاني',
    titleEn: 'Ramadan Grocery & Pantry Carton',
    subtitleAr: 'كرتونة التموين والسلع الأساسية المتكاملة من CATERING MISR',
    subtitleEn: 'Complete Ramadan pantry & staple carton by CATERING MISR',
    partnerBrandAr: 'CATERING MISR',
    partnerBrandEn: 'CATERING MISR',
    primaryImage: ramadanPantryCleanImg,
    discountPct: 10,
    basePriceEgp: null,
    unitLabelAr: 'كرتونة سلع متكاملة',
    unitLabelEn: 'Full Staple Carton',
    contentsAr: [
      'أرز، مكرونة، زيت طعام نقي، سكر، سمن/زيت، وشاي فاخر',
      'منتجات أصلية مغلفة بعناية داخل كرتونة CATERING MISR',
      'مناسبة للاستهلاك العائلي الشهري وتوزيعات الشركات',
    ],
    contentsEn: [
      'Premium rice, pasta, pure cooking oil, sugar, ghee & tea',
      'Genuine national consumer pantry brands packed by CATERING MISR',
      'Tailored for family monthly stock & corporate Ramadan drives',
    ],
    termsAr: [
      'مزايا مباشرة لحاملي كارت باسط المفعّل عبر الكود الرقمي.',
      'تتوفر كميات تعاقدية للشركات والمصانع مع جدول تسليم موحد.',
      'لا يجمع مع خصومات التصفية الموسمية إلا بقرار الإدارة.',
    ],
    termsEn: [
      'Direct card benefits for verified active BASET Family Card holders.',
      'Bulk enterprise schedules available for factories & corporate accounts.',
      'Cannot be combined with clearance markdowns unless authorized.',
    ],
  },
  {
    id: 'eid_kahk_box',
    titleAr: 'علبة كحك وبسكويت عيد الفطر',
    titleEn: 'Eid Al-Fitr Kahk & Biscuits Luxury Box',
    subtitleAr: 'كحك وبسكويت العيد بالسكر البودرة الفاخر من مطابخ CATERING MISR',
    subtitleEn: 'Traditional butter Kahk & Eid biscuits by CATERING MISR',
    partnerBrandAr: 'CATERING MISR',
    partnerBrandEn: 'CATERING MISR',
    primaryImage: eidKahkCleanImg,
    discountPct: 10,
    basePriceEgp: null,
    unitLabelAr: 'علبة فاخرة 2 كجم',
    unitLabelEn: 'Luxury 2 kg Box',
    contentsAr: [
      'كحك سادة وعجمية ومكسرات بالسمن الطبيعي 100%',
      'بسكويت زبدة وغريبة وبيتي فور طازج يومياً',
      'تغليف هدايا أنيق بختم CATERING MISR وخصم كارت باسط',
    ],
    contentsEn: [
      'Pure-ghee Kahk plain, agameya & walnut varieties',
      'Fresh daily butter biscuits, ghorayeba & petit-four',
      'Signature CATERING MISR gift box eligible for BASET card benefits',
    ],
    termsAr: [
      'يشترط إبراز QR كارت باسط المفعّل عند الطلب أو الاستلام للحصول على الميزة المعتمدة.',
      'الحجز المسبق للكميات الكبيرة يُسلم قبل العيد بـ 48 ساعة على الأقل.',
    ],
    termsEn: [
      'Active BASET QR presentation required at checkout/pickup for member benefits.',
      'Bulk pre-orders are delivered at least 48h prior to Eid.',
    ],
  },
  {
    id: 'zadi_ramadan_dates',
    titleAr: 'تمور زادي — تمر الوادي والمجدول الفاخر (مقاسات S, M, L وجامبو وسوبر جامبو - جودة A & AB)',
    titleEn: 'Zadi Dates — Premium Al-Wadi & Medjool (S, M, L, Jumbo & Super Jumbo - Grade A & AB)',
    subtitleAr: 'تمور طبيعية فاخرة من واحات الوادي والفرافرة بتصنيف دقيق لجميع المقاسات (Grade A / AB)',
    subtitleEn: 'Authentic oasis dates from El-Wadi & Farafra with rigorous sizing Grade A & AB',
    partnerBrandAr: 'ZADI | تمور الوادي والمجدول · CATERING MISR',
    partnerBrandEn: 'ZADI | El-Wadi & Medjool Dates · CATERING MISR',
    originTagAr: 'تمور طبيعية 100% — جامبو وسوبر جامبو (جريد A & AB)',
    originTagEn: '100% Natural Dates — Jumbo & Super Jumbo (Grade A & AB)',
    primaryImage: oasisDatesCleanImg,
    discountPct: 10,
    basePriceEgp: null,
    unitLabelAr: 'عبوة مختارة (مقاسات S, M, L, Jumbo)',
    unitLabelEn: 'Selected Box (S, M, L, Jumbo)',
    contentsAr: [
      'تمر مجدول فاخر (مقاسات S, M, L, وجامبو، وسوبر جامبو) — جودة A و AB',
      'تمر الوادي الطبيعي منتقى بعناية وخالٍ من الإضافات الكيميائية',
      'عبوات هدايا خشبية وكرتونية راقية تناسب الاستهلاك المؤسسي والعائلي',
    ],
    contentsEn: [
      'Premium Medjool dates (S, M, L, Jumbo & Super Jumbo) — Grade A & AB',
      'Natural El-Wadi oasis dates carefully sorted without chemical additives',
      'High-end wooden & carton gift presentation boxes',
    ],
    termsAr: [
      'ميزة فورية لحاملي بطاقة باسط العائلية المفعّلة.',
      'متاح للشحن الفوري لجميع الشركات والمصانع والأفراد في مصر.',
    ],
    termsEn: [
      'Instant card benefit for active BASET Family Card holders.',
      'Available for immediate dispatch across corporate accounts in Egypt.',
    ],
  },
  {
    id: 'mawlid_sweet_box',
    titleAr: 'صندوق حلاوة المولد النبوي الشريف (صندوق خشبي تراثي)',
    titleEn: 'Prophet Mawlid Heritage Wooden Chest Box',
    subtitleAr: 'صندوق خشبي تراثي فاخر محفور يدوياً يضم أطايب حلاوة المولد (سمسمية، فستقية، ملبن، وقشطة)',
    subtitleEn: 'Hand-carved wooden chest box filled with traditional Egyptian Mawlid sweets',
    partnerBrandAr: 'CATERING MISR / تراث الحلويات المصرية',
    partnerBrandEn: 'CATERING MISR / Heritage Sweets',
    originTagAr: 'حلويات تقليدية فاخرة — صُنِع في مصر',
    originTagEn: 'Traditional Premium Sweets — Made in Egypt',
    primaryImage: mawlidSweetBoxImg,
    discountPct: 10,
    basePriceEgp: null,
    unitLabelAr: 'صندوق خشبي تراثي فاخر',
    unitLabelEn: 'Luxury Wooden Chest',
    contentsAr: [
      'سمسمية، فولية، حمصية، فستقية، بندقية، وملبن عين جمل',
      'قشطة بالبندق وملبن محشي جيلي ومكسرات',
      'صندوق خشبي تراثي فاخر قابل لإعادة الاستخدام بشعار باسط',
    ],
    contentsEn: [
      'Sesame, peanut & chickpea brittle, pistachio, hazelnut & walnut malban',
      'Marshmallow nougat rolls & fruit jellies',
      'Reusable handcrafted wooden chest box with BASIT insignia',
    ],
    termsAr: [
      'تسري مزايا الكارت الفورية باستخدام كارت باسط المفعّل.',
      'متاح لحجوزات الشركات والجهات الحكومية والخاصة.',
    ],
    termsEn: [
      'Instant card benefits apply with active BASET card verification.',
      'Available for corporate and institutional bulk reservations.',
    ],
  },
];

export const PARK_EGYPT_ASSET = '/assets/aistudio/737467796_1328232779472740_6858783166757616304_n_3ff7b0a1.jpg';
export const PAINTBALL_PUBG_ASSET = '/assets/aistudio/872007723_1433511518944865_5570099279482461810_n_c0f6d8f7.jpg';
export const AUTOVROOOM_ASSET = '/assets/aistudio/unnamed__1__d705afdb.jpg';
export const PICKALBATROS_NEVERLAND_ASSET = '/assets/aistudio/493198954__1__162081cf.jpg';
export const LUXOR_ASWAN_NILE_CRUISE_ASSET = '/assets/aistudio/images__2__ff99e99d.jpg';
export const MALAYSIA_HONEYMOON_ASSET = '/assets/aistudio/image_f8e280fd.png';
export const BASIT_HAJJ_UMRAH_ASSET = '/assets/aistudio/_______________________8eae9be8.png';
export const BASIT_TALENT_ASSET = '/assets/aistudio/image_7d2d174b.png';

export type EntertainmentIconKind =
  | 'circus'
  | 'cinema'
  | 'park_egypt'
  | 'paintball'
  | 'rally_racing'
  | 'water_park'
  | 'nile_cruise'
  | 'honeymoon'
  | 'hajj_umrah'
  | 'talent'
  | 'resort'
  | 'spa'
  | 'salt'
  | 'trips'
  | 'chalets';

export type EntertainmentHubGroup =
  | 'entertainment_parties'
  | 'spa_salt'
  | 'contracted_bookings';

export interface FamilyEntertainmentCategoryItem {
  id: string;
  iconKind: EntertainmentIconKind;
  group: EntertainmentHubGroup;
  titleAr: string;
  titleEn: string;
  partnerAr: string;
  partnerEn: string;
  locationAr: string;
  locationEn: string;
  imageUrl: string;
  imageFit?: 'cover' | 'contain';
  imageAspect?: 'landscape' | 'portrait' | 'square';
  hasWhiteBg?: boolean;
  discountBadgeAr: string;
  discountBadgeEn: string;
  agreementStatus: 'approved_partner' | 'contract_tier';
  summaryAr: string;
  summaryEn: string;
  termsAr: string;
  termsEn: string;
}

export const FAMILY_ENTERTAINMENT_CATEGORIES: FamilyEntertainmentCategoryItem[] = [
  {
    id: 'cat_circus',
    iconKind: 'circus',
    group: 'entertainment_parties',
    titleAr: 'السيرك',
    titleEn: 'Circus & Live Shows',
    partnerAr: 'السيرك الكبير أمام مول العين',
    partnerEn: 'Grand Circus — Opposite Al Ain Mall',
    locationAr: 'أمام مول العين — مدينة بدر / السخنة',
    locationEn: 'Opposite Al Ain Mall — Badr / Sokhna',
    imageUrl: circusImg,
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'approved_partner',
    summaryAr: 'عروض بهلوانية ومهرجين واستعراضات عائلية حية آمنة للأطفال والكبار.',
    summaryEn: 'Live acrobatic & family shows tailored for children and families.',
    termsAr: 'يُطبق العرض عند تفعيل كارت باسط وإبراز الكود بشباك التذاكر أو الحجز المسبق.',
    termsEn: 'Benefit applies upon verified BASET Card QR check at box office.',
  },
  {
    id: 'cat_cinemas',
    iconKind: 'cinema',
    group: 'entertainment_parties',
    titleAr: 'السينمات وأحدث الأفلام',
    titleEn: 'Cinemas & Latest Movies',
    partnerAr: 'سينما مدينتي VIP وسينما دايموند العاشر',
    partnerEn: 'Madinaty VIP & Diamond 10th Cinema',
    locationAr: 'مدينتي · العاشر من رمضان',
    locationEn: 'Madinaty · 10th of Ramadan',
    imageUrl: cinemaImg,
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'approved_partner',
    summaryAr: 'قاعات عرض مجهزة لأحدث أفلام الموسم بتجربة عائلية وباقات سناكس.',
    summaryEn: 'Latest blockbuster screenings with VIP seating and family snack packages.',
    termsAr: 'يسري العرض على تذاكر الدرجة القياسية والعائلية طوال أيام الأسبوع لحاملي الكارت.',
    termsEn: 'Valid on standard & family tickets all week for active card holders.',
  },
  {
    id: 'cat_park_egypt',
    iconKind: 'park_egypt',
    group: 'entertainment_parties',
    titleAr: 'بارك إيجيبت (Park Egypt)',
    titleEn: 'Park Egypt Entertainment',
    partnerAr: 'PARK-EG ENTERTAINMENT — كارتينج وملاهي وألعاب جماعية',
    partnerEn: 'PARK-EG Go-Kart & Outdoor Games',
    locationAr: 'مدينة الألعاب والترفيه — بارك إيجيبت',
    locationEn: 'Park Egypt Entertainment Arena',
    imageUrl: PARK_EGYPT_ASSET,
    imageFit: 'contain',
    imageAspect: 'portrait',
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'approved_partner',
    summaryAr: 'تجربة سباقات الكارتينج والألعاب الجماعية والمنافسات العائلية والشبابية في بارك إيجيبت.',
    summaryEn: 'Go-kart racing, outdoor arenas, and squad challenges at Park Egypt.',
    termsAr: 'يسري الكوبون لحاملي كارت باسط المفعّل عند الحجز أو إبراز الكود في شباك التذاكر.',
    termsEn: 'Valid for active BASIT cardholders upon booking or QR verification at gate.',
  },
  {
    id: 'cat_paintball_pubg',
    iconKind: 'paintball',
    group: 'entertainment_parties',
    titleAr: 'لعبة ببجي / Paintball',
    titleEn: 'PUBG Paintball Arena',
    partnerAr: 'PARK-EG Paintball Squad',
    partnerEn: 'PARK-EG Paintball Squad',
    locationAr: 'ساحة البينت بول — بارك إيجيبت',
    locationEn: 'Paintball Tactical Field — Park Egypt',
    imageUrl: PAINTBALL_PUBG_ASSET,
    imageFit: 'contain',
    imageAspect: 'portrait',
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'approved_partner',
    summaryAr: 'مباريات ومواجهات بينت بول بنظام فرق ببجي الواقعية مع تجهيزات السلامة الكاملة.',
    summaryEn: 'Real-life PUBG-style Paintball team battles with full safety gear.',
    termsAr: 'متاح لحجوزات المجموعات والأصدقاء والعائلات باستخدام كارت باسط المفعّل.',
    termsEn: 'Available for groups, friends, and corporate teams with active BASIT card.',
  },
  {
    id: 'cat_autovrooom_rally',
    iconKind: 'rally_racing',
    group: 'entertainment_parties',
    titleAr: 'أوتو فروم — سباق الرالي (AutoVrooom)',
    titleEn: 'AutoVrooom Rally Race Track',
    partnerAr: 'AutoVrooom International Race Track',
    partnerEn: 'AutoVrooom International Race Track',
    locationAr: 'حلبة AutoVrooom الدولية لسباقات الرالي',
    locationEn: 'AutoVrooom International Rally Circuit',
    imageUrl: AUTOVROOOM_ASSET,
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'approved_partner',
    summaryAr: 'حلبة سباق رالي وكارتينج دولية مجهزة للمنافسات الفردية والفرق وتجربة القيادة الرياضية في مسار احترافي وآمن.',
    summaryEn: 'International rally & karting race circuit equipped for solo sprints, team competitions, and safe motorsport thrills.',
    termsAr: 'يسري الكوبون لحاملي كارت باسط المفعّل على جولات السباق والتذاكر عند الحجز أو إبراز الكود بالحلبة.',
    termsEn: 'Valid for active BASIT cardholders on race sessions & tickets upon booking or trackside QR check.',
  },
  {
    id: 'cat_chalets',
    iconKind: 'chalets',
    group: 'entertainment_parties',
    titleAr: 'الشاليهات',
    titleEn: 'Beachfront Family Chalets',
    partnerAr: 'شاليهات العائلات — الساحل والسخنة',
    partnerEn: 'Coastal & Lagoon Family Chalets',
    locationAr: 'الساحل الشمالي · العين السخنة',
    locationEn: 'North Coast · Ain Sokhna',
    imageUrl: coastalChaletsImg,
    discountBadgeAr: 'استفيد بالخصم مع باسط 10%',
    discountBadgeEn: 'Enjoy 10% Off with BASIT',
    agreementStatus: 'contract_tier',
    summaryAr: 'وحدات وشاليهات عائلية مطلة على البحر بإدارة حجز مضمونة وشفافة.',
    summaryEn: 'Handpicked family beachfront chalets with transparent partner booking.',
    termsAr: 'يؤكد الحجز بعد مراجعة التواريخ وسريان تفعيل كارت باسط العائلي.',
    termsEn: 'Rate confirmed upon date approval & active card verification.',
  },
  {
    id: 'cat_basit_talent',
    iconKind: 'talent',
    group: 'entertainment_parties',
    titleAr: 'اختبارات المواهب',
    titleEn: 'BASIT Talent & Trials',
    partnerAr: 'BASIT TALENT | اختبارات الأندية والأكاديميات الرياضية',
    partnerEn: 'BASIT TALENT | Club & Academy Sports Trials',
    locationAr: 'الملاعب والأكاديميات الرياضية المعتمدة',
    locationEn: 'Verified Sports Clubs & Academies',
    imageUrl: BASIT_TALENT_ASSET,
    imageFit: 'contain',
    imageAspect: 'square',
    discountBadgeAr: 'فرصتك للتعرّف على اختبارات الأندية والأكاديميات',
    discountBadgeEn: 'Discover Club & Academy Sports Trials',
    agreementStatus: 'approved_partner',
    summaryAr: 'فرصتك للتعرّف على اختبارات الأندية والأكاديميات الرياضية المعتمدة. استعرض الاختبارات المتاحة، مواعيد ومقرات الاختبارات، وشروط التقديم ورسومها إن وجدت مع التسجيل ومتابعة حالة الطلب.',
    summaryEn: 'Discover verified sports club and academy trials. Check available sessions, venue locations, trial dates, requirements, fees, and track registration status.',
    termsAr: 'لا تعرض اختبارات غير مؤكدة، ولا تنشر فرصة إلا بعد التحقق التام من الجهة المنظمة. يجب الحصول على موافقة ولي الأمر عند تسجيل القُصّر وحماية بيانات المتقدمين.',
    termsEn: 'Only verified trials are published after organizer validation. Guardian consent is strictly required for minors and applicant data is fully protected.',
  },
  {
    id: 'cat_spa',
    iconKind: 'spa',
    group: 'spa_salt',
    titleAr: 'السبا',
    titleEn: 'Spa & Wellness Lounge',
    partnerAr: 'سبا وحمام مغربي العائلات — العين',
    partnerEn: 'Al Ain Wellness & Moroccan Spa',
    locationAr: 'مول العين — مدينة بدر',
    locationEn: 'Al Ain Mall — Badr City',
    imageUrl: spaImg,
    discountBadgeAr: 'جلسات العناية والاسترخاء',
    discountBadgeEn: 'Wellness & Spa Sessions',
    agreementStatus: 'approved_partner',
    summaryAr: 'جلسات استرخاء، حمام مغربي وبخار، وعناية متكاملة في خصوصية تامة.',
    summaryEn: 'Relaxation therapy, steam & Moroccan hammam sessions with privacy.',
    termsAr: 'يتطلب حجز موعد مسبق مع إبراز كارت باسط العائلي المفعّل.',
    termsEn: 'Advance appointment & active BASET QR required upon arrival.',
  },
  {
    id: 'cat_salt_house',
    iconKind: 'salt',
    group: 'spa_salt',
    titleAr: 'بيت الملح',
    titleEn: 'Salt House Halotherapy',
    partnerAr: 'كهف وبيت الملح الاستشفائي',
    partnerEn: 'Therapeutic Salt House Cave',
    locationAr: 'مركز العافية — مول العين',
    locationEn: 'Wellness Wing — Al Ain Mall',
    imageUrl: saltHouseImg,
    discountBadgeAr: 'جلسات الاستشفاء العائلية',
    discountBadgeEn: 'Salt Cave Sessions',
    agreementStatus: 'approved_partner',
    summaryAr: 'غرف ملح طبيعي لتنقية الجهاز التنفسي وتجديد الطاقة للعائلة والأطفال.',
    summaryEn: 'Natural mineral salt therapy rooms for respiratory wellness & calm.',
    termsAr: 'العرض مفعّل للعضو والتابعين من الدرجة الأولى عند التفعيل الموثق.',
    termsEn: 'Verified benefit extends to member and registered family guests.',
  },
  {
    id: 'cat_pickalbatros_neverland',
    iconKind: 'water_park',
    group: 'contracted_bookings',
    titleAr: 'بيكالباتروس جنغل أكوا بارك | نيفرلاند الغردقة',
    titleEn: 'Pickalbatros Jungle Aqua Park | Neverland Hurghada',
    partnerAr: 'الوطنية اللوجيستية متعهدي إعاشة التغذية',
    partnerEn: 'National Logistics Catering Contractors',
    locationAr: 'نيفرلاند الغردقة — البحر الأحمر',
    locationEn: 'Neverland Hurghada — Red Sea',
    imageUrl: PICKALBATROS_NEVERLAND_ASSET,
    imageFit: 'contain',
    imageAspect: 'landscape',
    discountBadgeAr: 'أيام في الصيف بأقوى خصم للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية',
    discountBadgeEn: 'Summer days with top discount for National Logistics Catering Contractors',
    agreementStatus: 'contract_tier',
    summaryAr: 'إضافة أيام مميزة في الصيف بأقوى خصم للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية في منتجع وأكوا بارك بيكالباتروس نيفرلاند الغردقة.',
    summaryEn: 'Summer stays & water park fun at Pickalbatros Jungle Aqua Park Neverland Hurghada with exclusive top discounts for National Logistics Catering Contractors.',
    termsAr: 'أقوى خصم حصري للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية عبر كارت باسط المفعّل والحجز التعاقدي المسبق وفق توافر التواريخ الصيفية.',
    termsEn: 'Exclusive summer discount for employees & contracted entities of National Logistics Catering Contractors via active BASIT Card pre-booking.',
  },
  {
    id: 'cat_luxor_aswan_nile',
    iconKind: 'nile_cruise',
    group: 'contracted_bookings',
    titleAr: 'رحلات الأقصر وأسوان النيلية',
    titleEn: 'Luxor & Aswan Nile Cruises',
    partnerAr: 'الوطنية اللوجيستية متعهدي إعاشة التغذية',
    partnerEn: 'National Logistics Catering Contractors',
    locationAr: 'الأقصر · أسوان · النيل الساحر',
    locationEn: 'Luxor · Aswan · Nile Cruise',
    imageUrl: LUXOR_ASWAN_NILE_CRUISE_ASSET,
    imageFit: 'contain',
    imageAspect: 'square',
    hasWhiteBg: true,
    discountBadgeAr: 'بأقوى خصم للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية',
    discountBadgeEn: 'Top discount for National Logistics Catering Contractors',
    agreementStatus: 'contract_tier',
    summaryAr: 'رحلات الأقصر وأسوان النيلية بأقوى خصم للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية مع إقامة فندقية عائمة وبرامج سياحية متكاملة.',
    summaryEn: 'Luxor & Aswan Nile cruises with exclusive top discounts for employees & contracted partners of National Logistics Catering Contractors.',
    termsAr: 'يسري الخصم القوي الحصري للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية بالحجز التعاقدي المسبق وإبراز كارت باسط المفعّل.',
    termsEn: 'Exclusive discount for National Logistics Catering Contractors staff & contracted partners with active BASIT Card reservation.',
  },
  {
    id: 'cat_malaysia_honeymoon',
    iconKind: 'honeymoon',
    group: 'contracted_bookings',
    titleAr: 'شهر العسل في ماليزيا — 10 أيام',
    titleEn: 'Malaysia Honeymoon — 10 Days',
    partnerAr: 'أقوى العروض الحصرية · الوطنية اللوجيستية متعهدي إعاشة التغذية',
    partnerEn: 'Exclusive Offer · National Logistics Catering Contractors',
    locationAr: 'ماليزيا — كوالالمبور والجزر الساحرة (10 أيام)',
    locationEn: 'Malaysia — Kuala Lumpur & Islands (10 Days)',
    imageUrl: MALAYSIA_HONEYMOON_ASSET,
    imageFit: 'contain',
    imageAspect: 'landscape',
    discountBadgeAr: 'أقوى العروض الحصرية للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية',
    discountBadgeEn: 'Exclusive offer for National Logistics Catering Contractors',
    agreementStatus: 'contract_tier',
    summaryAr: 'برنامج شهر العسل في ماليزيا لمدة 10 أيام بأقوى العروض الحصرية للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية شامل الإقامة والتنقلات والجولات السياحية.',
    summaryEn: '10-day Malaysia Honeymoon package with exclusive top discounts for National Logistics Catering Contractors employees & contracted partners.',
    termsAr: 'عرض حصري للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية عبر الحجز التعاقدي المسبق وتفعيل كارت باسط.',
    termsEn: 'Exclusive for National Logistics Catering Contractors staff & contracted entities upon active BASIT Card pre-booking.',
  },
  {
    id: 'cat_hajj_umrah',
    iconKind: 'hajj_umrah',
    group: 'contracted_bookings',
    titleAr: 'رحلات الحج والعمرة (باسط)',
    titleEn: 'BASIT Hajj & Umrah Trips',
    partnerAr: 'فتح باب التقسيط طوال العام للعمرة طوال العام · عرض خاص للعاملين المتعاقدين مع الوطنية اللوجيستية',
    partnerEn: 'Year-Round Umrah Installments Open · Exclusive for National Logistics Staff & Partners',
    locationAr: 'مكة المكرمة · المدينة المنورة — رحلات طوال العام',
    locationEn: 'Makkah & Madinah — Year-Round Departures',
    imageUrl: BASIT_HAJJ_UMRAH_ASSET,
    imageFit: 'contain',
    imageAspect: 'portrait',
    discountBadgeAr: 'عرض خاص للعاملين والمتعاقدين مع الوطنية اللوجيستية',
    discountBadgeEn: 'Special offer for National Logistics',
    agreementStatus: 'contract_tier',
    summaryAr: 'فتح باب التقسيط طوال العام للعمرة طوال العام ورحلات الحج — عرض خاص وحصري للعاملين والمتعاقدين مع الوطنية اللوجيستية متعهدي إعاشة التغذية بتقسيط ميسر وإقامة فندقية قريبة من الحرم.',
    summaryEn: 'Year-round Umrah & Hajj installment program exclusively for employees & contracted partners of National Logistics Catering Contractors.',
    termsAr: 'يسري نظام فتح باب التقسيط طوال العام للعمرة طوال العام كعرض خاص للعاملين والمتعاقدين مع الوطنية اللوجيستية عبر الحجز التعاقدي وكارت باسط المفعّل.',
    termsEn: 'Year-round installment plan available exclusively for National Logistics employees & contracted partners via BASIT Card.',
  },
  {
    id: 'cat_resorts',
    iconKind: 'resort',
    group: 'contracted_bookings',
    titleAr: 'القرى السياحية',
    titleEn: 'Tourist Resorts & Villages',
    partnerAr: 'منتجعات وقرى السخنة والبحر الأحمر',
    partnerEn: 'Ain Sokhna & Red Sea Partner Resorts',
    locationAr: 'العين السخنة · البحر الأحمر',
    locationEn: 'Ain Sokhna · Red Sea Coast',
    imageUrl: touristResortsImg,
    discountBadgeAr: 'بالحجز التعاقدي',
    discountBadgeEn: 'By Contracted Booking',
    agreementStatus: 'contract_tier',
    summaryAr: 'حجوزات اليوم الواحد والإقامة العائلية بباقات تعاقدية معتمدة عبر باسط.',
    summaryEn: 'Day-use & family resort stays with partner-verified BASET rates.',
    termsAr: 'خاضع لتوافر الغرف وموافقة الحجز المسبق وفق اتفاقية المنشأة المتعاقدة.',
    termsEn: 'Subject to seasonal availability & verified pre-booking approval.',
  },
  {
    id: 'cat_trips',
    iconKind: 'trips',
    group: 'contracted_bookings',
    titleAr: 'الرحلات',
    titleEn: 'Family Trips & Excursions',
    partnerAr: 'برنامج رحلات النيل والمعالم للعائلات',
    partnerEn: 'Nile & Heritage Family Excursions',
    locationAr: 'القاهرة · النيل · العين السخنة',
    locationEn: 'Cairo · Nile Cruise · Ain Sokhna',
    imageUrl: familyTripsImg,
    discountBadgeAr: 'بالحجز التعاقدي',
    discountBadgeEn: 'By Contracted Booking',
    agreementStatus: 'contract_tier',
    summaryAr: 'رحلات نيلية ويوميات عائلية شاملة النقل والضيافة بوجبات باسط.',
    summaryEn: 'Curated Nile & heritage day trips with transport and BASIT hospitality.',
    termsAr: 'تنفذ الرحلات وفق الجدول المعتمد للمجموعات والأسر المشتركة بالكارت.',
    termsEn: 'Scheduled group departures subject to verified card-holder roster.',
  },
];

