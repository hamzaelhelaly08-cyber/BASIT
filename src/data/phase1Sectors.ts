import centralKitchensImg from '../assets/images/kitchen_eg_mall_al_ain_1794519255070.jpg';
import businessImg from '../assets/images/sector_basit_business_1795835809972.jpg';
const cardImg = '/assets/aistudio/___________________________________0dcab66a.png';
import healthyImg from '../assets/images/sector_basit_healthy_1795835812014.jpg';
import factoryImg from '../assets/images/sector_factory_system_1795835811281.jpg';
import ownerFinanceImg from '../assets/images/sector_owner_finance_1795835811089.jpg';

export type SectorId =
  | 'central_kitchens'
  | 'business'
  | 'card'
  | 'healthy'
  | 'factory'
  | 'owner_finance';

export type AppRoute =
  | 'home'
  | 'sectors'
  | 'menus'
  | 'baset_meals'
  | SectorId;

export type SectorCategoryGroup = 'consumer' | 'operations';

export type SectorIconName =
  | 'chef-hat'
  | 'handshake'
  | 'credit-card'
  | 'heart-pulse'
  | 'factory'
  | 'landmark';

export interface SectorHighlightItem {
  titleAr: string;
  descAr: string;
}

export interface BasitSectorDefinition {
  id: SectorId;
  codeEn: string;
  titleAr: string;
  subtitleAr: string;
  summaryAr: string;
  categoryGroup: SectorCategoryGroup;
  categoryLabelAr: string;
  iconName: SectorIconName;
  imageUrl: string;
  imageAltAr: string;
  featuredGoldAccent?: boolean;
  overviewPoints: SectorHighlightItem[];
  operationalScope: SectorHighlightItem[];
  nextPhaseNotes: string[];
}

export interface EgyptCateringSectorItem {
  id:
    | 'parties_events'
    | 'schools'
    | 'companies'
    | 'factories'
    | 'oil_rigs_remote'
    | 'conferences_buffets'
    | 'hospitals';
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr: string;
  badgeEn: string;
  accentBg: string;
  targetRoute?: AppRoute;
  targetModal?: 'quote_tasting' | 'events_conference_quote' | 'emergency_catering';
}

export const EGYPT_CATERING_SECTORS: EgyptCateringSectorItem[] = [
  {
    id: 'parties_events',
    titleAr: 'الحفلات والمناسبات',
    titleEn: 'Parties & Events',
    subtitleAr: 'الأفراح، أعياد الميلاد، والولائم الخاصة بتجهيز كامل',
    subtitleEn: 'Weddings, birthdays & private celebrations with full catering',
    badgeAr: 'حفلات وأفراح',
    badgeEn: 'Events',
    accentBg: 'from-[#FF4D8D] to-[#E91E79]',
    targetModal: 'events_conference_quote',
  },
  {
    id: 'schools',
    titleAr: 'المدارس والجامعات',
    titleEn: 'Schools & Campuses',
    subtitleAr: 'تغذية طلابية آمنة ومراقبة غذائياً (HACCP) طوال العام الدراسي',
    subtitleEn: 'Safe, HACCP-certified student meal programs',
    badgeAr: 'إعاشة المدارس',
    badgeEn: 'Schools',
    accentBg: 'from-[#65C41C] to-[#52B714]',
    targetRoute: 'menus',
  },
  {
    id: 'companies',
    titleAr: 'الشركات والمقرات',
    titleEn: 'Corporate Offices',
    subtitleAr: 'وجبات الموظفين اليومية وبوكسات الاجتماعات التنفيذية',
    subtitleEn: 'Daily staff meals & executive boardroom boxes',
    badgeAr: 'تعاقد الشركات',
    badgeEn: 'Corporate',
    accentBg: 'from-[#EC4899] to-[#BE185D]',
    targetRoute: 'business',
  },
  {
    id: 'factories',
    titleAr: 'المصانع وخطوط الإنتاج',
    titleEn: 'Factories & Shifts',
    subtitleAr: 'إعاشة الورديات الثلاث، التغليف الحراري، وبوابة Ha-Be الألمانية',
    subtitleEn: '3-shift industrial catering, thermal boxes & Ha-Be portal',
    badgeAr: 'المصانع',
    badgeEn: 'Factories',
    accentBg: 'from-[#F97316] to-[#EA580C]',
    targetRoute: 'factory',
  },
  {
    id: 'oil_rigs_remote',
    titleAr: 'البريمة وشركات البترول والأطراف',
    titleEn: 'Oil Rigs & Remote Perimeter Sites',
    subtitleAr: 'تغذية حقول البترول والبريمة والمواقع النائية على أطراف مصر',
    subtitleEn: 'Full camp catering for oil rigs, petroleum & remote border sites',
    badgeAr: 'البريمة والأطراف',
    badgeEn: 'Rigs & Remote',
    accentBg: 'from-[#0EA5E9] to-[#0284C7]',
    targetModal: 'quote_tasting',
  },
  {
    id: 'conferences_buffets',
    titleAr: 'المؤتمرات والبوفيهات',
    titleEn: 'Conferences & Open Buffets',
    subtitleAr: 'أوبن بوفيه مفتوح، كوفي بريك، ومحطات طهي حية للوفود',
    subtitleEn: 'Open buffets, coffee breaks & live cooking stations',
    badgeAr: 'المؤتمرات',
    badgeEn: 'Buffets',
    accentBg: 'from-[#8B5CF6] to-[#6D28D9]',
    targetModal: 'events_conference_quote',
  },
  {
    id: 'hospitals',
    titleAr: 'المستشفيات والمراكز الطبية',
    titleEn: 'Hospitals & Healthcare',
    subtitleAr: 'وجبات علاجية محسوبة السعرات للمرضى ومناوبات الأطقم الطبية',
    subtitleEn: 'Clinical patient nutrition & medical staff shift meals',
    badgeAr: 'المستشفيات',
    badgeEn: 'Hospitals',
    accentBg: 'from-[#10B981] to-[#059669]',
    targetRoute: 'healthy',
  },
];

export const PHASE1_SECTORS: BasitSectorDefinition[] = [
  {
    id: 'central_kitchens',
    codeEn: 'CENTRAL KITCHENS NETWORK',
    titleAr: 'شبكة المطابخ المركزية',
    subtitleAr: 'استقطاب واعتماد وتشغيل 5 مطابخ مركزية على مستوى الجمهورية',
    summaryAr:
      'منظومة ربط وتشغيل المطابخ المركزية المعتمدة (HACCP) لتجهيز وتوريد وجبات الإعاشة للعملاء والمصانع.',
    categoryGroup: 'operations',
    categoryLabelAr: 'التشغيل والإعاشة',
    iconName: 'chef-hat',
    imageUrl: centralKitchensImg,
    imageAltAr: 'فريق طهي وتعبئة الوجبات داخل المطبخ المركزي المعتمد',
    featuredGoldAccent: true,
    overviewPoints: [
      {
        titleAr: 'انتشار 5 مطابخ مركزية بالمحافظات',
        descAr: 'العين ببدر، أنجر ستيشن بمدينة نصر، بيت العيلة، زادي بالشيخ زايد، وكيترينج مصر بالعاشر من رمضان.',
      },
      {
        titleAr: 'اعتماد الجودة والسلامة الغذائية HACCP',
        descAr: 'اشتراطات إلزامية للتراخيص، الفاتورة الإلكترونية، والمعاينة الميدانية قبل التشغيل.',
      },
      {
        titleAr: 'انضمام المطابخ المركزية الجديدة',
        descAr: 'مسار مباشر لتقديم طلبات اعتماد المطابخ المركزية وتوزيع الطاقة الإنتاجية عليها.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'المطابخ المركزية النشطة حالياً',
        descAr: 'مطبخ العين (بدر)، أنجر ستيشن (مدينة نصر)، بيت العيلة، زادي (الشيخ زايد)، وكيترينج مصر (العاشر من رمضان).',
      },
      {
        titleAr: 'خطوط التعبئة الحرارية والتوريد',
        descAr: 'إنتاج وتعبئة وجبات الإعاشة اليومية للمصانع والشركات والهيئات المتعاقدة.',
      },
    ],
    nextPhaseNotes: [
      'بوابة انضمام المطابخ المركزية على مستوى الجمهورية مفعّلة بالكامل.',
      'ربط مباشر بين طاقة كل مطبخ مركزي وعقود العملاء في نطاقه الجغرافي.',
    ],
  },
  {
    id: 'business',
    codeEn: 'CLIENT CONTRACTING',
    titleAr: 'تعاقدات العملاء والشركات',
    subtitleAr: 'انضم كعميل، متابعة العقود، والضيافة المؤسسية',
    summaryAr:
      'بوابة متكاملة لاستقطاب العملاء الجدد، مراجعة طلبات التعاقد، وتشغيل بوابة العميل المتعاقد النشط.',
    categoryGroup: 'operations',
    categoryLabelAr: 'التشغيل والإعاشة',
    iconName: 'handshake',
    imageUrl: businessImg,
    imageAltAr: 'تجهيزات كاترينج وضيافة الشركات والمؤتمرات من باسط',
    overviewPoints: [
      {
        titleAr: 'استقطاب العملاء (انضم كعميل)',
        descAr: 'نموذج تعاقد رسمي لتحديد أعداد الوجبات، الميزانية، ونطاق التوريد المطلوب.',
      },
      {
        titleAr: 'متابعة التعاقد قيد المراجعة',
        descAr: 'استعلام فوري برقم الطلب أو البريد لمعرفة مرحلة الاعتماد التشغيلي.',
      },
      {
        titleAr: 'بوابة العميل المتعاقد النشط',
        descAr: 'مساحة تشغيل مستقلة لكل عميل متعاقد لمتابعة التوريد اليومي وجداول الورديات.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'كاترينج المؤتمرات والفعاليات',
        descAr: 'تجهيز بوفيهات مفتوحة وضيافة تنفيذية للشركات، الوفود، والفعاليات الرسمية.',
      },
      {
        titleAr: 'إمداد المقرات الإدارية والمواقع',
        descAr: 'جدول وجبات يومي منضبط المواعيد للمؤسسات والبنوك والهيئات.',
      },
    ],
    nextPhaseNotes: [
      'مسارات انضم كعميل، تعاقد قيد المراجعة، وعميل متعاقد نشط مفعّلة بالكامل.',
      'ربط تلقائي مع شبكة المطابخ المركزية لتنفيذ العقود المعتمدة.',
    ],
  },
  {
    id: 'factory',
    codeEn: 'FACTORY CATERING SYSTEM',
    titleAr: 'إعاشة المصانع والورديات',
    subtitleAr: 'خطوط التغذية الصناعية والوجبات الحرارية للورديات',
    summaryAr:
      'منظومة تشغيلية متخصصة في إعاشة المصانع الكبرى، ضبط الورديات اليومية، والتغليف الحراري.',
    categoryGroup: 'operations',
    categoryLabelAr: 'التشغيل والإعاشة',
    iconName: 'factory',
    imageUrl: factoryImg,
    imageAltAr: 'خط تحضير وتغليف وجبات حراري للمصانع في مطبخ مركزي قياسي',
    overviewPoints: [
      {
        titleAr: 'إدارة ورديات التغذية الصناعية',
        descAr: 'تنظيم خطوط الإفطار والغداء والوجبات الليلية وفق جداول تشغيل المصانع.',
      },
      {
        titleAr: 'معايير سلامة وتغليف حراري',
        descAr: 'مراقبة درجات الحرارة وجودة التعبئة من المطبخ المركزي حتى بوابة المصنع.',
      },
      {
        titleAr: 'بوابات المصانع المتعاقدة',
        descAr: 'تشغيل فعلي لبوابات المصانع الكبرى مثل بوابة مصنع Ha-Be الألمانية.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'المناطق الصناعية المستهدفة',
        descAr: 'العاشر من رمضان، مدينة بدر، السادس من أكتوبر، الشيخ زايد، والعاصمة الإدارية.',
      },
      {
        titleAr: 'أسطول التوزيع اللوجستي',
        descAr: 'تأمين وصول الوجبات الساخنة والمغلفة في مواعيد الورديات المحددة.',
      },
    ],
    nextPhaseNotes: [
      'إدارة ورديات المصانع وبوابة موظفي Ha-Be الألمانية متاحة ومفعلة.',
      'تتبع مباشر لمراحل تجهيز وتسليم شحنات الإعاشة اليومية.',
    ],
  },
  {
    id: 'healthy',
    codeEn: 'CLINICAL & HEALTHY CATERING',
    titleAr: 'التغذية الصحية والمستشفيات',
    subtitleAr: 'إعاشة المستشفيات، المراكز الطبية، والوجبات المحسوبة',
    summaryAr:
      'برامج تغذية مؤسسية وطبية محسوبة القيم الغذائية للمستشفيات، الشركات، والمراكز الرياضية.',
    categoryGroup: 'consumer',
    categoryLabelAr: 'البرامج والمزايا',
    iconName: 'heart-pulse',
    imageUrl: healthyImg,
    imageAltAr: 'وجبة صحية متوازنة محسوبة السعرات من باسط للتغذية',
    overviewPoints: [
      {
        titleAr: 'برامج تغذية المستشفيات والمرضى',
        descAr: 'وجبات منخفضة الصوديوم والدهون وفق اشتراطات التغذية العلاجية الدقيقة.',
      },
      {
        titleAr: 'وجبات المراكز الرياضية والشركات',
        descAr: 'أطباق غنية بالبروتين ومحسوبة السعرات الحرارية لفرق العمل والرياضيين.',
      },
      {
        titleAr: 'تغليف صحي يحفظ الطزاجة',
        descAr: 'عبوات آمنة غذائيًا تحافظ على القيمة الغذائية دون إضافات غير ضرورية.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'منيو المستشفيات والمرضى',
        descAr: 'وجبات مخصصة للطاقم الطبي والمناوبات والمرضى حسب الجداول.',
      },
      {
        titleAr: 'خطط التغذية المتعاقدة',
        descAr: 'جداول أسبوعية وشهرية مرنة للتوريد المؤسسي والفردي.',
      },
    ],
    nextPhaseNotes: [
      'باقات التغذية المتوازنة وقوائم المستشفيات والهيلثي متاحة للتعاقد.',
      'جدولة التوريد الصباحي واليومي عبر المطابخ المركزية المعتمدة.',
    ],
  },
  {
    id: 'card',
    codeEn: 'BASIT BENEFITS CARD',
    titleAr: 'كارت باسط للمزايا',
    subtitleAr: 'خصم 10%، الحفلات، الرحلات، الهدايا، والترفيه العائلي',
    summaryAr:
      'بطاقة ولاء ومزايا رقمية تمنح العاملين بالكيانات المتعاقدة خصومات 10% على الطعام، الرحلات، الحفلات، والترفيه العائلي.',
    categoryGroup: 'consumer',
    categoryLabelAr: 'البرامج والمزايا',
    iconName: 'credit-card',
    imageUrl: cardImg,
    imageAltAr: 'بطاقة باسط الرسمية المعتمدة — الوجه الأمامي والخلفي',
    featuredGoldAccent: true,
    overviewPoints: [
      {
        titleAr: 'مزايا مخصصة للعاملين والعائلات',
        descAr: 'تُصدر للعاملين في المصانع والشركات المتعاقدة مع منظومة باسط للإعاشة.',
      },
      {
        titleAr: 'اعتماد وتفعيل مركزي من المالك',
        descAr: 'لا تُفعّل أي بطاقة إلا برمز تفعيل رسمي صادر ومراقب من الإدارة.',
      },
      {
        titleAr: 'تغطية الحفلات والرحلات والترفيه',
        descAr: 'خصم 10% لدى شبكة المطاعم، السيرك، السينما، القرى السياحية، الرحلات، والشاليهات.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'شبكة المطاعم والهدايا الموسمية',
        descAr: 'مزايا تعاقدية واضحة لحاملي بطاقة باسط في اللحوم، الكراتين، والتمور.',
      },
      {
        titleAr: 'برامج العائلة والمواسم والرحلات',
        descAr: 'عروض موسمية وعائلية وحفلات مصممة للعاملين بالكيانات المتعاقدة.',
      },
    ],
    nextPhaseNotes: [
      'نظام رمز الاستجابة الرقمي وسجل الاستفادة المباشر مفعّل برموز المالك.',
      'التحقق المباشر من صلاحية العضوية والبطاقات لدى الشركاء.',
    ],
  },
  {
    id: 'owner_finance',
    codeEn: 'OWNER CONTROL PORTAL',
    titleAr: 'إدارة المالك والتحكم',
    subtitleAr: 'اعتماد العقود، المطابخ المركزية، وإصدار رموز التفعيل',
    summaryAr:
      'واجهة تنفيذية حصرية للمالك لإدارة رموز التفعيل، اعتماد تعاقدات العملاء، ومراقبة المطابخ المركزية.',
    categoryGroup: 'operations',
    categoryLabelAr: 'الإدارة والتحكم',
    iconName: 'landmark',
    imageUrl: ownerFinanceImg,
    imageAltAr: 'بوابة إدارة المالك والتحكم بمنظومة باسط',
    featuredGoldAccent: true,
    overviewPoints: [
      {
        titleAr: 'هيكلة صلاحيات مستقلة وعالية الأمان',
        descAr: 'قطاع معزول تمامًا في البنية المعمارية ليكون مخصصًا لإدارة المالك فقط.',
      },
      {
        titleAr: 'اعتماد العقود والمطابخ والرموز',
        descAr: 'مراجعة طلبات انضمام العملاء والمطابخ المركزية وإصدار رموز التفعيل الرسمية.',
      },
      {
        titleAr: 'نشر التحديثات للعملاء النشطين',
        descAr: 'إدارة إشعارات وعروض الكيانات المتعاقدة من مكان واحد.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'نطاق التحكم والاعتماد',
        descAr: 'بوابة تنفيذية لإصدار رموز التفعيل ومراجعة الاعتمادات وطلبات التعاقد.',
      },
      {
        titleAr: 'فصل كامل عن مسار الزوار',
        descAr: 'عزل كامل لصلاحيات المالك والتحقق الأمني قبل عرض أي بيانات إدارية.',
      },
    ],
    nextPhaseNotes: [
      'تفعيل البطاقات والعضويات يتم حصراً عبر رموز التفعيل الصادرة من المالك.',
      'حماية كاملة للمصادقة وسجلات الاعتماد الإداري.',
    ],
  },
];

export const getSectorById = (id: SectorId): BasitSectorDefinition => {
  return PHASE1_SECTORS.find((sector) => sector.id === id) || PHASE1_SECTORS[0];
};
