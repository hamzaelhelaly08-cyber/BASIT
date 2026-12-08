import factoryMicrowavableMealImg from '../assets/images/b2b_factory_microwavable_meal_1795563667819.jpg';
const basitLoyaltyCardHeroImg = '/assets/aistudio/___________________________________0dcab66a.png';
import basitCateringHeroImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import centralKitchenMallAlAinImg from '../assets/images/kitchen_eg_mall_al_ain_1794519255070.jpg';
import centralKitchenHangerImg from '../assets/images/kitchen_eg_hanger_station_1794519256392.jpg';
import microwaveMealBoxesImg from '../assets/images/basit_microwave_meal_boxes_1795562708424.jpg';
import hospitalClinicalMealImg from '../assets/images/basit_hospital_clinical_meal_1795841340700.jpg';
import healthyBowlCleanImg from '../assets/images/sector_basit_healthy_1795835812014.jpg';
import charcoalGrillsImg from '../assets/images/succulent_charcoal_grills_1795443029475.jpg';

export interface CateringMealPackage {
  id: string;
  segment: 'factory' | 'healthy';
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  unitAr: string;
  unitEn: string;
  priceEgp: number;
  imageUrl: string;
}

export const CATERING_MEAL_PACKAGES: CateringMealPackage[] = [
  {
    id: 'fw_factory_microwavable_box',
    segment: 'factory',
    nameAr: 'علبة وجبة المصنع الحرارية B2B',
    nameEn: 'Microwavable Factory Meal Box',
    subtitleAr: 'بروتين مشوي + أرز بالخلطة + خضار سوتيه + سلطة ومخللات محكمة الغلق',
    subtitleEn: 'Grilled protein, seasoned rice, sautéed veggies & side salad in sealed box',
    unitAr: 'وجبة كاملة 550 جم',
    unitEn: 'Complete Meal 550g',
    priceEgp: 165,
    imageUrl: factoryMicrowavableMealImg,
  },
  {
    id: 'fw_microwave_variety_pack',
    segment: 'factory',
    nameAr: 'باقة وجبات الوردية المتنوعة',
    nameEn: 'Shift Variety Meal Packs',
    subtitleAr: 'تشكيلة وجبات ميكرويف حرارية للورديات الصباحية والمسائية',
    subtitleEn: 'Assorted thermal microwavable packs tailored for factory shifts',
    unitAr: 'عبوة مزدوجة للوردية',
    unitEn: 'Dual Shift Pack',
    priceEgp: 190,
    imageUrl: microwaveMealBoxesImg,
  },
  {
    id: 'cat_healthy_protein_bowl',
    segment: 'healthy',
    nameAr: 'وجبة بروتين صحي متوازن للشركات والجيم',
    nameEn: 'Balanced High-Protein Catering Bowl',
    subtitleAr: 'صدور دجاج مشوية بالزعتر + كينوا وأرز بني + خضار طازج محسوب السعرات',
    subtitleEn: 'Herb-grilled chicken, quinoa, brown rice & fresh greens (calorie tracked)',
    unitAr: 'وجبة صحية 480 جم',
    unitEn: 'Healthy Pack 480g',
    priceEgp: 185,
    imageUrl: healthyBowlCleanImg,
  },
  {
    id: 'cat_clinical_hospital_meal',
    segment: 'healthy',
    nameAr: 'وجبة تغذية علاجية ومستشفيات',
    nameEn: 'Clinical & Hospital Nutrition Meal',
    subtitleAr: 'بروتين مسلوق قليل الصوديوم + خضار سوتيه معقم طبياً وفق الجداول العلاجية',
    subtitleEn: 'Low-sodium clinical protein & steamed vegetables prepared to hospital specs',
    unitAr: 'وجبة علاجية معقمة',
    unitEn: 'Sealed Clinical Meal',
    priceEgp: 175,
    imageUrl: hospitalClinicalMealImg,
  },
  {
    id: 'cat_charcoal_grills_pack',
    segment: 'healthy',
    nameAr: 'بوكس مشويات الفحم للشركات والضيافة',
    nameEn: 'Corporate Charcoal Grills Meal',
    subtitleAr: 'كفتة وشيش طاووق مشوي على الفحم مع أرز بسمتي وسلطة طحينة',
    subtitleEn: 'Charcoal kofta & shish tawook with basmati rice & tahina',
    unitAr: 'وجبة ضيافة 600 جم',
    unitEn: 'Executive Box 600g',
    priceEgp: 220,
    imageUrl: charcoalGrillsImg,
  },
];

export const BASIT_CATERING_HERO_ASSETS = {
  centralKitchenOps: centralKitchenMallAlAinImg,
  centralKitchenTeam: centralKitchenHangerImg,
  factoryMeal: factoryMicrowavableMealImg,
  cateringHero: basitCateringHeroImg,
  loyaltyCard: basitLoyaltyCardHeroImg,
};

export interface B2BHeroSlide {
  id: string;
  imageUrl: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  ctaAr: string;
  ctaEn: string;
  actionType:
    | 'client_contract'
    | 'central_kitchens'
    | 'factory_quote'
    | 'events_quote'
    | 'basit_card';
  isBasitCardSlide?: boolean;
}

export const B2B_HERO_CAROUSEL_SLIDES: B2BHeroSlide[] = [
  {
    id: 'slide_catering_network',
    imageUrl: centralKitchenMallAlAinImg,
    tagAr: 'أنظمة متعهدي الإعاشة والتغذية | BASIT',
    tagEn: 'Institutional Catering Systems',
    titleAr: 'منظومة متعهدي الإعاشة والكاترينج على مستوى الجمهورية',
    titleEn: 'Nationwide Catering & Meal Supply Ecosystem',
    subtitleAr:
      'استقطاب العملاء والشركات والمصانع وتوريد وجباتهم اليومية عبر شبكة المطابخ المركزية المعتمدة',
    subtitleEn:
      'Acquiring corporate clients and fulfilling daily meal contracts through certified central kitchens',
    ctaAr: 'انضم كعميل وابدأ التعاقد',
    ctaEn: 'Join as Client & Contract',
    actionType: 'client_contract',
  },
  {
    id: 'slide_central_kitchens',
    imageUrl: centralKitchenHangerImg,
    tagAr: 'شبكة المطابخ المركزية | Central Kitchens',
    tagEn: 'Certified Central Kitchens',
    titleAr: 'تشغيل واعتماد المطابخ المركزية في جميع المحافظات',
    titleEn: 'Central Kitchens Network Across Egypt',
    subtitleAr:
      'ربط المطابخ المركزية المرخصة بخطوط الإعاشة وفق معايير HACCP والتغليف الحراري الآمن',
    subtitleEn:
      'Certified central kitchens equipped for high-volume thermal meal preparation and dispatch',
    ctaAr: 'استعرض المطابخ المركزية',
    ctaEn: 'Explore Central Kitchens',
    actionType: 'central_kitchens',
  },
  {
    id: 'slide_factory_meal',
    imageUrl: factoryMicrowavableMealImg,
    tagAr: 'إعاشة المصانع والورديات B2B',
    tagEn: 'Factory & Shift Meal Supply',
    titleAr: 'توريد وجبات المصانع الحرارية لجميع الورديات',
    titleEn: 'Thermal Factory Shift Meal Packages',
    subtitleAr:
      'وجبات يومية متوازنة محكمة الغلق ومخصصة لخطوط الإنتاج والعاملين بالمناطق الصناعية',
    subtitleEn:
      'Hermetically sealed hygienic thermal meal boxes scheduled for every industrial shift',
    ctaAr: 'اطلب تعاقد توريد المصانع',
    ctaEn: 'Request Factory Contract',
    actionType: 'factory_quote',
  },
  {
    id: 'slide_catering_events',
    imageUrl: basitCateringHeroImg,
    tagAr: 'كاترينج المؤتمرات والضيافة المؤسسية',
    tagEn: 'Corporate & Events Catering',
    titleAr: 'بوفيهات مفتوحة وضيافة احترافية للشركات والوفود',
    titleEn: 'Corporate Catering & Open Buffets',
    subtitleAr:
      'تجهيز كامل للمؤتمرات، مجالس الإدارة، حفلات الافتتاح، والفعاليات الرسمية الكبرى',
    subtitleEn:
      'End-to-end catering execution for conferences, boardrooms, openings & official events',
    ctaAr: 'اطلب عرض سعر كاترينج',
    ctaEn: 'Request Catering Quote',
    actionType: 'events_quote',
  },
  {
    id: 'slide_basit_card',
    imageUrl: basitLoyaltyCardHeroImg,
    tagAr: 'مزايا العاملين المتعاقدين | BASIT Card',
    tagEn: 'BASIT Contracted Staff Card',
    titleAr: 'بطاقة باسط — مزايا وخصم 10% للجهات المتعاقدة',
    titleEn: 'BASIT Card — 10% Benefits for Contracted Staff',
    subtitleAr:
      'مزايا معتمدة للعاملين وأسرهم في المنشآت والمصانع المتعاقدة مع منظومة باسط للإعاشة',
    subtitleEn:
      'Approved perks and 10% benefits for employees at BASIT contracted factories & companies',
    ctaAr: 'عرض بطاقة باسط',
    ctaEn: 'Open BASIT Card',
    actionType: 'basit_card',
    isBasitCardSlide: true,
  },
];

export type B2BLocationType =
  | 'factory'
  | 'company'
  | 'construction_site'
  | 'villa'
  | 'worker_housing';

export const B2B_LOCATION_TYPES: { id: B2BLocationType; labelAr: string; labelEn: string }[] = [
  { id: 'factory', labelAr: 'مصنع', labelEn: 'Factory' },
  { id: 'company', labelAr: 'شركة / مقر إداري', labelEn: 'Company / HQ' },
  { id: 'construction_site', labelAr: 'موقع إنشاءات', labelEn: 'Construction Site' },
  { id: 'villa', labelAr: 'فيلا / إقامة خاصة', labelEn: 'Villa / Residence' },
  { id: 'worker_housing', labelAr: 'سكن عمال ومهندسين', labelEn: 'Worker Housing' },
];

export const B2B_MAP_PINS = [
  {
    id: 'pin_badr',
    labelAr: 'المنطقة الصناعية — مدينة بدر',
    labelEn: 'Badr City Industrial Zone',
    coords: '30.138° N, 31.737° E',
  },
  {
    id: 'pin_capital',
    labelAr: 'العاصمة الإدارية الجديدة (حي المال والأعمال)',
    labelEn: 'New Administrative Capital',
    coords: '30.013° N, 31.741° E',
  },
  {
    id: 'pin_shorouk',
    labelAr: 'مدينة الشروق — محور السادات',
    labelEn: 'El Shorouk City — Sadat Axis',
    coords: '30.121° N, 31.608° E',
  },
  {
    id: 'pin_10ramadan',
    labelAr: 'العاشر من رمضان — منطقة A3 الصناعية',
    labelEn: '10th of Ramadan Industrial Park',
    coords: '30.292° N, 31.742° E',
  },
  {
    id: 'pin_madinaty',
    labelAr: 'مدينتي والقطامية التجمع الخامس',
    labelEn: 'Madinaty & New Cairo',
    coords: '30.088° N, 31.635° E',
  },
];

export interface B2BTrackedOrder {
  id: string;
  companyName: string;
  contactName: string;
  phone: string;
  address: string;
  mapPinLabel: string;
  floor: string;
  apartment: string;
  locationType: B2BLocationType;
  items: { nameAr: string; nameEn: string; qty: number; priceEgp: number }[];
  totalEgp: number;
  stageIndex: 0 | 1 | 2 | 3;
  createdAt: string;
  createCorporateAccount?: boolean;
}
