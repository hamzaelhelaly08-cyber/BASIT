import centralKitchensImg from '../assets/images/kitchen_eg_mall_al_ain_1794519255070.jpg';
import businessImg from '../assets/images/sector_basit_business_1795835809972.jpg';
const cardImg = '/assets/aistudio/image_370f15e8.png';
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

export type AppRoute = 'home' | 'sectors' | SectorId;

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

export const PHASE1_SECTORS: BasitSectorDefinition[] = [
  {
    id: 'central_kitchens',
    codeEn: 'CENTRAL KITCHENS NETWORK',
    titleAr: 'شبكة المطابخ المركزية',
    subtitleAr: 'استقطاب واعتماد وتشغيل المطابخ المركزية على مستوى الجمهورية',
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
        titleAr: 'انتشار المطابخ المركزية بالمحافظات',
        descAr: 'شبكة مطابخ مركزية تغطي المناطق الصناعية والتجمعات العمرانية لتقليل زمن التوريد.',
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
        descAr: 'مطبخ العين المركزي (بدر)، مطبخ أنجر ستيشن (مدينة نصر)، ومطبخ بيت العيلة المركزي.',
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
    subtitleAr: 'استقطاب العملاء، متابعة العقود، والضيافة المؤسسية',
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
        descAr: 'استعلام فوري برقم الطلب أو البريد لمعرفة مرحلة الاعتماد المالي والتشغيلي.',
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
        descAr: 'مدينة بدر، العاشر من رمضان، العاصمة الإدارية، والقاهرة الجديدة.',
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
    titleAr: 'التغذية الصحية والعلاجية',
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
    titleAr: 'بطاقة باسط للمزايا',
    subtitleAr: 'بطاقة العاملين في الجهات المتعاقدة وخصومات الـ 10%',
    summaryAr:
      'بطاقة ولاء ومزايا رقمية تمنح العاملين بالكيانات المتعاقدة مع باسط خصومات معتمدة في الطعام والخدمات.',
    categoryGroup: 'consumer',
    categoryLabelAr: 'البرامج والمزايا',
    iconName: 'credit-card',
    imageUrl: cardImg,
    imageAltAr: 'بطاقة باسط الرسمية المعتمدة — الوجه الأمامي والخلفي',
    featuredGoldAccent: true,
    overviewPoints: [
      {
        titleAr: 'مزايا مخصصة للعاملين المتعاقدين',
        descAr: 'تُصدر للعاملين في المصانع والشركات المتعاقدة مع منظومة باسط للإعاشة.',
      },
      {
        titleAr: 'اعتماد وتفعيل مركزي من المالك',
        descAr: 'لا تُفعّل أي بطاقة إلا برمز تفعيل رسمي صادر ومراقب من الإدارة العليا.',
      },
      {
        titleAr: 'تغطية المطاعم والترفيه العائلي',
        descAr: 'خصم 10% لدى شبكة المطاعم والوجهات الترفيهية والسياحية المعتمدة.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'شبكة المطاعم والشركاء',
        descAr: 'مزايا تعاقدية واضحة لحاملي بطاقة باسط في المطاعم ومول العين.',
      },
      {
        titleAr: 'برامج العائلة والمواسم',
        descAr: 'عروض موسمية وعائلية مصممة للعاملين بالكيانات المتعاقدة.',
      },
    ],
    nextPhaseNotes: [
      'نظام رمز الاستجابة الرقمي وسجل الاستفادة المباشر مفعّل برموز المالك.',
      'التحقق المباشر من صلاحية العضوية والبطاقات لدى الشركاء.',
    ],
  },
  {
    id: 'owner_finance',
    codeEn: 'OWNER FINANCIAL MANAGEMENT',
    titleAr: 'الإدارة المالية للمالك',
    subtitleAr: 'الحوكمة العليا واعتماد العقود والمطابخ المركزية',
    summaryAr:
      'واجهة تنفيذية حصرية للمالك لإدارة التسويات المالية، اعتماد العقود، ومراقبة أداء المطابخ المركزية.',
    categoryGroup: 'operations',
    categoryLabelAr: 'الحوكمة والمالية',
    iconName: 'landmark',
    imageUrl: ownerFinanceImg,
    imageAltAr: 'مكتب تنفيذي للإدارة المالية العليا والحوكمة بمنظومة باسط',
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
        titleAr: 'رقابة التسويات والتدفقات المالية',
        descAr: 'متابعة مستحقات التوريد والعقود المؤسسية بدقة عالية.',
      },
    ],
    operationalScope: [
      {
        titleAr: 'نطاق الحوكمة والرقابة',
        descAr: 'بوابة تنفيذية لإصدار رموز التفعيل ومراجعة الاعتمادات والتسويات المالية.',
      },
      {
        titleAr: 'فصل كامل عن مسار الزوار',
        descAr: 'عزل كامل لصلاحيات المالك والتحقق الأمني قبل عرض أي بيانات مالية.',
      },
    ],
    nextPhaseNotes: [
      'تفعيل البطاقات والعضويات يتم حصراً عبر رموز التفعيل الصادرة من المالك.',
      'حماية كاملة للمصادقة وسجلات القيود والإدارة المالية العليا.',
    ],
  },
];

export const getSectorById = (id: SectorId): BasitSectorDefinition => {
  return PHASE1_SECTORS.find((sector) => sector.id === id) || PHASE1_SECTORS[0];
};
