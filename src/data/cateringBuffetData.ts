// Shared corporate departments, 12 open buffet themes, and Siwa/New Valley dates specifications.

export interface BuffetTheme {
  id: string;
  number: number;
  nameAr: string;
  nameEn: string;
  category: 'أفراح ومناسبات' | 'مؤتمرات ورجال أعمال' | 'شركات ومصانع' | 'عزائم عائلية';
  capacity: string;
  basePricePerPlateEGP: number;
  highlightDish: string;
  descriptionAr: string;
  image: string;
  features: string[];
}

export const TWELVE_BUFFET_THEMES: BuffetTheme[] = [
  {
    id: 'buffet_01',
    number: 1,
    nameAr: 'بوفيه الفرح الملكي الأسطوري',
    nameEn: 'Royal Wedding Grand Gala',
    category: 'أفراح ومناسبات',
    capacity: '100 — 1,500 فرد',
    basePricePerPlateEGP: 380,
    highlightDish: 'فخدة ضأن مشوية بالفرن مع أرز مكسرات ملكي وكفتة داوود باشا',
    descriptionAr:
      'تجربة زفاف راقية شاملة السخانات الإيطالية المذهبة، تشكيلة لحوم ودواجن مشوية، 12 نوع مقبلات ساخنة وباردة، وحلويات شرقية وغربية فاخرة.',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'مشروب ترحيبي عصير طبيعي',
      'شيفات مباشر للتقطيع والتقديم',
      'طاقم ويترز بزي موحد',
      'سخانات نحاس وشافنج ديش فاخر',
    ],
  },
  {
    id: 'buffet_02',
    number: 2,
    nameAr: 'بوفيه كبار الزوار ورجال الأعمال VIP',
    nameEn: 'Executive VIP Board Buffet',
    category: 'مؤتمرات ورجال أعمال',
    capacity: '30 — 300 فرد',
    basePricePerPlateEGP: 450,
    highlightDish: 'ستيك ريب آي بصوص الفلفل الأسود + سالمون مشوي صوص الشبت',
    descriptionAr:
      'مخصص للاجتماعات الوزارية والوفود الدولية ومجالس الإدارات، يقدم أطباقاً عالمية متوازنة مع مقبلات فرنسية وعصائر معصورة طازجة.',
    image: '/assets/catering/camel_liver_tray.jpg',
    features: [
      'خدمة فندقية 5 نجوم',
      'مشروبات دافئة واستراحة شاي كاملة',
      'تقديم فردي راقي للضيوف',
      'أطباق صحية خالية من الجلوتين',
    ],
  },
  {
    id: 'buffet_03',
    number: 3,
    nameAr: 'بوفيه مؤتمرات التغذية والقطاع الطبي',
    nameEn: 'Medical & Healthcare Conference Buffet',
    category: 'مؤتمرات ورجال أعمال',
    capacity: '150 — 2,000 فرد',
    basePricePerPlateEGP: 290,
    highlightDish: 'صدور دجاج مشوية بالأعشاب والليمون + خضار سوتيه على البخار',
    descriptionAr:
      'محسوب السعرات والقيم الغذائية ومطابق لاشتراطات أطباء التغذية، خفيف وسريع التناول مع تشكيلة كانابيهات وسلطات عضوية طازجة.',
    image: '/assets/catering/charity_meals.jpg',
    features: [
      'توضيح السعرات والمكونات على كل طبق',
      'خدمة سريعة بدون تكدس',
      'عبوات تعبئة معقمة ومحكمة',
      'تنوع واسع في السلطات الخضراء',
    ],
  },
  {
    id: 'buffet_04',
    number: 4,
    nameAr: 'بوفيه العزومة العائلية ولمة الأحباب',
    nameEn: 'Family Gathering & Festive Buffet',
    category: 'عزائم عائلية',
    capacity: '20 — 150 فرد',
    basePricePerPlateEGP: 260,
    highlightDish: 'صينية الرقاق باللحمة المفرومة + طاجن بامية باللحم الضاني',
    descriptionAr:
      'أجواء البيت المصري الأصيل، طواجن فخار بلدي ساخنة، محاشي مشكلة، وكباب حلة بالسمن البلدي مع كود خصم "قوتنا في لمتنا".',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'كوبون خصم عائلي "قوتنا في لمتنا"',
      'توصيل ساخن جاهز للسفرة فوراً',
      'طواجن فخارية طبيعية',
      'سرفيس كامل وملاعق تقديم',
    ],
  },
  {
    id: 'buffet_05',
    number: 5,
    nameAr: 'بوفيه المشويات الشرقية على الفحم',
    nameEn: 'Charcoal Oriental Grill Buffet',
    category: 'شركات ومصانع',
    capacity: '50 — 1,000 فرد',
    basePricePerPlateEGP: 310,
    highlightDish: 'شيش طاووق، كفتة حاتي بلدي، طرب، وريش بتلو على الفحم المباشر',
    descriptionAr:
      'محطة شوي حية لايف ستيشن أمام الحضور، مع خبز بلدي ساخن من الفرن وطحينة سمسم صافي وسلطات بلدي حارة.',
    image: '/assets/catering/camel_liver_tray.jpg',
    features: [
      'لايف ستيشن شواية فحم متنقلة',
      'خبز بلدي يخبز ساخناً',
      'سلطات وطحينة ومخللات بلدية',
      'شوربة لسان عصفور ترحيبية',
    ],
  },
  {
    id: 'buffet_06',
    number: 6,
    nameAr: 'بوفيه الأسماك والمأكولات البحرية الفاخرة',
    nameEn: 'Mediterranean Seafood Feast',
    category: 'أفراح ومناسبات',
    capacity: '50 — 400 فرد',
    basePricePerPlateEGP: 480,
    highlightDish: 'جمبري جامبو مشوي + سمك دنيس بالزيت والليمون + طاجن كاليماري',
    descriptionAr:
      'صيد اليوم الطازج من السويس والإسكندرية، شوربة سي فود بالكريمة والزعفران، أرز صيادية بالجمبري، وسلطات رنجة وبابا غنوج.',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'مأكولات بحرية طازجة غير مجمدة',
      'شوربة بحرية بالكريمة الغنية',
      'سلطة سيفود ومقبلات باردة',
      'ليمون وأعشاب بحرية طازجة',
    ],
  },
  {
    id: 'buffet_07',
    number: 7,
    nameAr: 'بوفيه واحة سيوة والعزائم البدوية الأصيلة',
    nameEn: 'Siwa Oasis & Bedouin Heritage Buffet',
    category: 'عزائم عائلية',
    capacity: '40 — 500 فرد',
    basePricePerPlateEGP: 330,
    highlightDish: 'لحم حنيذ بدوي مدفون تحت الرمل + أرز بالخلطة وتمور سيوة وزبيب',
    descriptionAr:
      'نكهة الصحراء الغربية وسيوة، لحم ماعز وضأن مطهو ببطء على الحطب، سلطة زيتون وزيت زيتون سيوة البكر، وشاي زردة على الفحم.',
    image: '/assets/catering/siwa_dates.jpg',
    features: [
      'تمور سيوة العضوية وزيت زيتون بكر',
      'شاي زردة سيوي بالنعناع البلدي',
      'طريقة طهي مدفونة بدوية',
      'جلسات عربية وسجاد تراثي',
    ],
  },
  {
    id: 'buffet_08',
    number: 8,
    nameAr: 'بوفيه المصانع والورديات الثقيلة (طاقة وبروتين)',
    nameEn: 'Industrial High-Energy Factory Buffet',
    category: 'شركات ومصانع',
    capacity: '200 — 5,000 فرد',
    basePricePerPlateEGP: 175,
    highlightDish: 'نصف دجاجة محمرة + أرز مصري بالشعرية + خضار بالصلصة + مخلل وعيش',
    descriptionAr:
      'وجبة مشبعة وغنية بالطاقة للعمال والفنيين، مصممة لتحمل بيئات العمل الصناعية ومقدمة في حافظات حرارية عازلة.',
    image: '/assets/catering/charity_meals.jpg',
    features: [
      'حصص بروتينية مضاعفة للعمال',
      'سريعة التوزيع على الورديات',
      'حفظ درجة الحرارة فوق 65 مئوية',
      'سعر اقتصادي مدعوم للشركات',
    ],
  },
  {
    id: 'buffet_09',
    number: 9,
    nameAr: 'بوفيه حفلات التخرج وأعياد الميلاد والمناسبات السعيدة',
    nameEn: 'Graduation & Birthday Celebrations Buffet',
    category: 'أفراح ومناسبات',
    capacity: '40 — 350 فرد',
    basePricePerPlateEGP: 220,
    highlightDish: 'ميني برجر سلايدرز + أصابع كرسبي دجاج + بيتزا وفطائر ميني + تورتة',
    descriptionAr:
      'تشكيلة فينجر فود وساندوتشات ميني مقرمشة ومحبوبة للشباب والعائلات، مع كانابيهات ملونة ونافورة شوكولاتة كإضافة مميزة.',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'أصناف فينجر فود محبوبة وسهلة الأكل',
      'ركن حلويات وتورتة المناسبة',
      'عصائر موخيتو وعصائر فريش',
      'ديكور بالونات وطاولات مبهجة',
    ],
  },
  {
    id: 'buffet_10',
    number: 10,
    nameAr: 'بوفيه الغداء الإيطالي والباستا الطازجة',
    nameEn: 'Italian Pasta & Gourmet Grills Buffet',
    category: 'مؤتمرات ورجال أعمال',
    capacity: '50 — 500 فرد',
    basePricePerPlateEGP: 285,
    highlightDish: 'لايف ستيشن باستا بأنواعها (بيني ألفريدو + فوزيلي بيستو) + إسكالوب بانيه',
    descriptionAr:
      'محطة طبخ فوري للمكرونة الإيطالية بأنواع الصوص الأبيض والأحمر والبيستو وجبن البارميزان الأصلي مع بيتزا نابوليتانا ساخنة.',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'محطة تجهيز باستا أمام الضيف',
      'أجبان بارميزان وموزاريلا طبيعية',
      'خبز بالثوم والأعشاب الإيطالية',
      'سلطة سيزر بالدجاج المشوي',
    ],
  },
  {
    id: 'buffet_11',
    number: 11,
    nameAr: 'بوفيه ليالي رمضان والخيام الرمضانية الساهرة',
    nameEn: 'Ramadan Nights & Tent Iftar Buffet',
    category: 'عزائم عائلية',
    capacity: '100 — 2,500 فرد',
    basePricePerPlateEGP: 320,
    highlightDish: 'طواجن لحم بالبصل المكرمل + بط محمر برتقال + قطايف وكنافة نابلسية',
    descriptionAr:
      'روحانيات الإفطار والسحور الرمضاني، عصائر قمر الدين والكركديه والتمر هندي، تمور سيوة الفاخرة، ومأكولات شرقية رمضانية دافئة.',
    image: '/assets/aistudio/image_78717cad.jpg',
    features: [
      'مشروبات رمضانية وتمر سيوة على السفرة',
      'كنافة وقطايف ساخنة لايف',
      'شوربة كريمة ولسان عصفور ساخنة وقت الأذان',
      'أجواء رمضانية وفوانيس مضيئة',
    ],
  },
  {
    id: 'buffet_12',
    number: 12,
    nameAr: 'بوفيه الكوكتيل والمقبلات الفاخرة (Standing Cocktail)',
    nameEn: 'Luxury Standing Cocktail & Canapés Buffet',
    category: 'مؤتمرات ورجال أعمال',
    capacity: '50 — 800 فرد',
    basePricePerPlateEGP: 210,
    highlightDish: 'كانابيه سالمون مدخن + تارت كبدة دجاج بالكراميل + ميني كباب كفتة',
    descriptionAr:
      'مثالي لحفلات افتتاح المقرات والمعارض الفنية وتوقيع العقود، يقدم لقيمات راقية محمولة باليد تسمح بالحركة والتواصل بين الضيوف.',
    image: '/assets/aistudio/image_4922ff2a.jpg',
    features: [
      'خدمة تمرير الصواني عبر الويترز Passing Trays',
      'طاولات كوكتيل عالية مع زهور طبيعية',
      'أصناف متنوعة خفيفة بدون جلوس',
      'مشروبات كوكتيل منعشة',
    ],
  },
];

export interface DateProductSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  originAr: string;
  grade: string;
  sizesAvailable: string[];
  packagingTypes: string[];
  priceEGPPerKg: number;
  exportReady: boolean;
  descriptionAr: string;
  image: string;
}

export const SIWA_AND_VALLEY_DATES: DateProductSpec[] = [
  {
    id: 'date_medjool_luxury',
    nameAr: 'تمر المجدول الملكي (الوادي الجديد والفرافرة وسيوة)',
    nameEn: 'Royal Medjool Dates',
    originAr: 'مزارع الوادي الجديد والفرافرة وسيوة — منتجين منذ الإنتاجية وحتى التعبئة والتغليف',
    grade: 'سوبر جامبو ملكي — أفضل جودة في مصر',
    sizesAvailable: ['سوبر جامبو (حبة 24-28 جم)', 'جامبو (20-24 جم)', 'لارج (16-20 جم)', 'ميديم'],
    packagingTypes: [
      'صندوق هدايا كرتون فاخر 1 كجم',
      'كرتونة شحن دولي Green Nile Harvest 5 كجم',
      'تغليف مفرغ Vacuum',
    ],
    priceEGPPerKg: 195,
    exportReady: true,
    descriptionAr:
      'ملك التمور المصرية بلا منازع، منتج داخل مزارعنا من النخلة وحتى خطوط الفرز والتعبئة والتغليف، رطوبة مثالية 18-22% وطعم كراميل طبيعي مطابق للتصدير.',
    image: '/assets/catering/siwa_dates.jpg',
  },
  {
    id: 'date_barhi_golden',
    nameAr: 'تمر البرحي الذهبي الطازج (الفرافرة والوادي)',
    nameEn: 'Fresh Golden Barhi Dates',
    originAr: 'مزارع الفرافرة والواحات البحرية — إنتاج وتعبئة وتغليف ذاتي مباشر',
    grade: 'نخب أول طازج Golden Barhi',
    sizesAvailable: ['قطوف ذهبية طازجة', 'جامبو مقرمش', 'رطب عسلي فاخر'],
    packagingTypes: [
      'أقفاص مزارع مهواة 10 كجم',
      'عبوات فريش مبردة 1 كجم و 2 كجم',
      'كراتين توريد الفنادق والمولات',
    ],
    priceEGPPerKg: 110,
    exportReady: true,
    descriptionAr:
      'تمور البرحي المصرية الصفراء الشهيرة بقوامها المقرمش ونكهتها العسلية الطبيعية، تُجنى في ذروة نضجها وتُعبأ وتُغلف مباشرة تحت رقابة الجودة.',
    image: '/assets/catering/siwa_dates.jpg',
  },
  {
    id: 'date_siwa_seidi',
    nameAr: 'تمور الوادي الجديد وسيوة الصعيدي',
    nameEn: 'Organic Siwa & Wadi Seidi Dates',
    originAr: 'مزارع واحة سيوة والداخلة والخارجة — الوادي الجديد',
    grade: 'نخب أول تصدير Extra Grade',
    sizesAvailable: ['جامبو Jumbo', 'كبير Large', 'متوسط Medium'],
    packagingTypes: [
      'كرتونة تصدير 5 كجم',
      'عبوة مستهلك 1 كجم فاخرة',
      'أقفاص بلاستيكية للمصانع 10 كجم',
    ],
    priceEGPPerKg: 85,
    exportReady: true,
    descriptionAr:
      'تمور الوادي وسيوة مجففة طبيعياً دون أي إضافات كيميائية أو سكريات صناعية، قشرة ناعمة ولحم كثيف غني بالمعادن والألياف.',
    image: '/assets/catering/siwa_dates.jpg',
  },
  {
    id: 'date_farafra_reserve',
    nameAr: 'تمور واحة الفرافرة الفاخرة (تعبئة وتغليف كامل)',
    nameEn: 'Farafra Oasis Reserve Dates',
    originAr: 'مزارع الفرافرة البكر — سلسلة إنتاج متكاملة حتى التعبئة والتغليف',
    grade: 'فرز أول زراعي وتصديري',
    sizesAvailable: ['جامبو', 'كبير', 'وسط مبروم'],
    packagingTypes: [
      'كراتين Green Nile Harvest 5 كجم',
      'أكياس تغليف محكمة 800 جم',
      'بالتات شحن مبردة',
    ],
    priceEGPPerKg: 95,
    exportReady: true,
    descriptionAr:
      'من أنقى مزارع المياه الجوفية العميقة بالفرافرة والوادي الجديد، يتم فرزها وتدريجها وتغليفها في محطاتنا لتصل بأعلى جودة في مصر وعمر تخزيني يصل إلى 18 شهراً.',
    image: '/assets/catering/siwa_dates.jpg',
  },
];

export interface CorporateDepartment {
  id: string;
  code: string;
  number: string;
  titleAr: string;
  titleEn: string;
  shortDescAr: string;
  scopeListAr: string[];
  iconKey: string;
  leadOfficerAr: string;
  metrics: { labelAr: string; value: string }[];
  primaryImage: string;
}

export const SIX_CORPORATE_DEPARTMENTS: CorporateDepartment[] = [
  {
    id: 'dept_01',
    code: 'DEPT-NUTRITION',
    number: '01',
    titleAr: 'إدارة التغذية والإعاشة المركزية',
    titleEn: 'Central Nutrition & Catering Operations',
    shortDescAr:
      'إدارة الوجبات، المطابخ المركزية الخمسة، المدارس، المصانع، المستشفيات، وعقود الإعاشة المؤسسية الكبرى.',
    scopeListAr: [
      'المطابخ المركزية الخمسة (مطبخ العين ببدر، هنجر ستيشن بمدينة نصر، بيت العيلة، زادي بالشيخ زايد، وكيترينج مصر بالعاشر من رمضان)',
      'وجبات المستشفيات العلاجية ومستشفى رويال والشروق',
      'إعاشة المصانع الثقيلة والشركة الألمانية للأسمنت',
      'عقود التوريد اليومية ومتابعة خطط الطهي',
    ],
    iconKey: 'Utensils',
    leadOfficerAr: 'م/ مصطفى شعبان (مدير العمليات المركزية)',
    metrics: [
      { labelAr: 'طاقة الإنتاج اليومية', value: '18,500 وجبة' },
      { labelAr: 'المطابخ العاملة', value: '5 مطابخ مركزية' },
      { labelAr: 'معدل التوريد في الموعد', value: '99.4%' },
    ],
    primaryImage: '/assets/aistudio/image_4922ff2a.jpg',
  },
  {
    id: 'dept_02',
    code: 'DEPT-QUALITY',
    number: '02',
    titleAr: 'إدارة الجودة وسلامة الغذاء',
    titleEn: 'Food Safety & HACCP Quality Directorate',
    shortDescAr:
      'أنظمة HACCP وISO 22000، التفتيش والرقابة الدورية، التتبع الرقمي، تحليل المخاطر، واعتمادات سلامة الغذاء.',
    scopeListAr: [
      'فحص نقاط التحكم الحرجة CCP وسجلات درجات الحرارة',
      'التفتيش الميداني اليومي ومطابقة الهيئة القومية NFSA',
      'شهادات الجودة ISO 22000 و FSSC 22000',
      'إجراءات تصحيحية فورية ومسار التتبع من المزرعة للمستهلك',
    ],
    iconKey: 'ShieldCheck',
    leadOfficerAr: 'د/ شريف عثمان & د/ حاتم البشبيشي',
    metrics: [
      { labelAr: 'مؤشر المطابقة والسلامة', value: '99.8%' },
      { labelAr: 'فحوصات CCP اليومية', value: '142 نقطة فحص' },
      { labelAr: 'شهادات الاعتماد', value: 'HACCP + ISO 22000' },
    ],
    primaryImage: '/assets/catering/charity_meals.jpg',
  },
  {
    id: 'dept_03',
    code: 'DEPT-LABS',
    number: '03',
    titleAr: 'إدارة البحوث والمعامل المركزية',
    titleEn: 'Central Research & Food Testing Laboratories',
    shortDescAr:
      'الفحوصات الميكروبيولوجية، التحاليل الكيميائية، سحب العينات، التقارير الفنية، ونتائج اختبارات الصلاحية.',
    scopeListAr: [
      'تحاليل البكتيريا والميكروبات E.Coli & Salmonella',
      'فحص متبقيات المبيدات والمعادن الثقيلة بالخضار واللحوم',
      'اختبار نقاء مياه الطهي وشبكات التعقيم',
      'الاحتفاظ بعينات إرجاعية لمدة 72 ساعة لكل وجبة',
    ],
    iconKey: 'Microscope',
    leadOfficerAr: 'د/ لمياء رضوان (استشاري التحاليل والتغذية)',
    metrics: [
      { labelAr: 'عينات مفحوصة شهرياً', value: '850 عينة' },
      { labelAr: 'زمن ظهور النتيجة', value: 'أقل من 24 ساعة' },
      { labelAr: 'حفظ العينات الإرجاعية', value: '100% مطبق' },
    ],
    primaryImage: '/assets/catering/siwa_dates.jpg',
  },
  {
    id: 'dept_04',
    code: 'DEPT-AGRI',
    number: '04',
    titleAr: 'الإدارة الزراعية والحاصلات',
    titleEn: 'Agricultural & Harvest Directorate (Green Nile Harvest)',
    shortDescAr:
      'مزارع النيل الأخضر، تمور المجدول والبرحي والوادي والفرافرة — منتجين منذ الإنتاجية وحتى التعبئة والتغليف.',
    scopeListAr: [
      'مزارع تمور المجدول والبرحي والوادي والفرافرة وسيوة (أفضل جودة في مصر)',
      'سلسلة الإنتاج الكاملة: من النخلة والفرز والتدريج حتى التعبئة والتغليف التصديري',
      'محاصيل الخضروات الورقية والدرنية للطعام المؤسسي',
      'منظومة حصاد النيل الأخضر للتميز الزراعي والتصدير',
    ],
    iconKey: 'Sprout',
    leadOfficerAr: 'م/ عصام عبد الشافي (مدير القطاع الزراعي)',
    metrics: [
      { labelAr: 'مساحة المزارع المتعاقدة', value: '2,400 فدان' },
      { labelAr: 'إنتاج تمور سيوة والوادي', value: '1,200 طن/موسم' },
      { labelAr: 'توريد مباشر للمطابخ', value: 'بدون وسيط 0%' },
    ],
    primaryImage: '/assets/catering/siwa_dates.jpg',
  },
  {
    id: 'dept_05',
    code: 'DEPT-EXPORT',
    number: '05',
    titleAr: 'إدارة التوريد وسجل المصدرين والتجارة',
    titleEn: 'Supply Chain, Procurement & Export Division',
    shortDescAr:
      'المشتريات الاستراتيجية، التعاقدات السنوية، التوريد اللوجستي، التصدير الدولي، ومستندات الرقابة على الصادرات GOEIC.',
    scopeListAr: [
      'أسطول الشاحنات المبردة المجهزة بنظام GPS ومستشعرات حرارة',
      'بطاقة قيد سجل المصدرين المعتمدة لتصدير الحاصلات والتمور',
      'المشتريات المركزية من كبرى الشركات الوطنية (الزيوت، السكر، اللحوم)',
      'إدارة المناقصات وعقود التوريد مع الجهات الحكومية والخاصة',
    ],
    iconKey: 'Truck',
    leadOfficerAr: 'أ/ هاني بهجت & أ/ عبد المجيد الرخاوي',
    metrics: [
      { labelAr: 'أسطول السيارات المبردة', value: '28 شاحنة مبردة' },
      { labelAr: 'دول التصدير المستهدفة', value: '8 دول عربية وأوروبية' },
      { labelAr: 'سجل المصدرين GOEIC', value: 'ساري ومعتمد' },
    ],
    primaryImage: '/assets/aistudio/image_78717cad.jpg',
  },
  {
    id: 'dept_06',
    code: 'DEPT-AI',
    number: '06',
    titleAr: 'الذكاء والتحليل المؤسسي والتنبؤ بالطلب',
    titleEn: 'Enterprise AI Intelligence & Predictive Forecasting',
    shortDescAr:
      'الذكاء الاصطناعي، تحليل البيانات الضخمة، التنبؤ بالطلب الموسمي، تقييم المخاطر، وتحسين كفاءة التشغيل والتكلفة.',
    scopeListAr: [
      'تحليل الأنماط الموسمية وتغير الطلب بين الصيف والشتاء ومواسم رمضان',
      'التنبؤ الذكي بالاستهلاك اليومي لكل موقع متعاقد لمنع الهالك الغذائي',
      'مراقبة تكلفة الوجبة التراكمية وهوامش الربح لكل عقد مؤسسي',
      'خوارزميات التنبيه المبكر لنقص المواد الخام وإعادة الطلب التلقائي',
    ],
    iconKey: 'Cpu',
    leadOfficerAr: 'م/ مصطفى شعبان (مدير التخطيط الرقمي والعمليات)',
    metrics: [
      { labelAr: 'دقة التنبؤ بالوجبات', value: '98.2%' },
      { labelAr: 'خفض الهالك الغذائي', value: '34% انخفاض' },
      { labelAr: 'تحديث البيانات الحية', value: 'فوري كل ثانية' },
    ],
    primaryImage: '/assets/aistudio/image_4922ff2a.jpg',
  },
];
