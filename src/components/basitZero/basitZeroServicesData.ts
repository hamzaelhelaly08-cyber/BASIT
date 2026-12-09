export interface BasitZeroServiceSpec {
  id: 'discovery' | 'spotlight' | 'media' | 'insights' | 'loyalty' | 'boost';
  code: string;
  titleAr: string;
  shortDescAr: string;
  imageUrl: string;
  imageFocus?: 'top' | 'center';
  explanationAr: string;
  restaurantBenefitsAr: string[];
  restaurantCommitmentsAr: string[];
  howToUseAr: string;
  pricingStatusAr: string;
  pricingBadgeAr: string;
  isCoreFreeDuringLaunch: boolean;
}

export const BASIT_ZERO_SERVICES: BasitZeroServiceSpec[] = [
  {
    id: 'discovery',
    code: 'BASIT DISCOVERY',
    titleAr: 'اكتشاف المطاعم',
    shortDescAr: 'اكتشف مطاعم جديدة وامنح مطعمك فرصة للظهور.',
    imageUrl:
      '/assets/aistudio/rFzsLfwa1-0pMc6L4_JYCVQ0Z8hNEx2ezvSgvmRrVJO6GOSyLLmrvlxf9LWwgkrTzOLDyEq__2ZIUrX3TgZHhqCy3wuKlriS0p9s-_kw0L2SffQ1AHHHhBYsUlfc3jDNQJDZiQohiN4qlDB04uEDPUTCt9IBU9N8gzWYh5iOsF19J31_3qWDmVQkYOxT_1SX_167b040c.jpg',
    imageFocus: 'center',
    explanationAr:
      'يعرض مطعمك أمام العملاء داخل نطاق التوصيل والمنطقة الجغرافية عبر صفحة الاستكشاف والبحث والتصنيفات بدون عمولة على الطلبات.',
    restaurantBenefitsAr: [
      'ظهور مباشر للمطعم وقائمة الأصناف أمام العملاء الجدد.',
      'توجيه الطلبات مباشرة إلى المطعم بعمولة 0% من المبيعات.',
      'تنظيم مناطق التوصيل وأوقات العمل بوضوح للعميل.',
    ],
    restaurantCommitmentsAr: [
      'تسجيل بيانات المطعم والفرع ومناطق التوصيل بدقة.',
      'الالتزام بتحديث حالة توفر الأصناف وأوقات التشغيل.',
      'تجهيز الطلبات وتوصيلها للعميل بالجودة والموعد المحدد.',
    ],
    howToUseAr:
      'أكمل نموذج تسجيل المطعم بالأسفل، وبمجرد اعتماد البيانات يظهر مطعمك تلقائياً ضمن قائمة الاستكشاف للعملاء.',
    pricingStatusAr:
      'الظهور الأساسي في الاستكشاف مجاني بالكامل خلال أول 90 يوماً من الإطلاق دون أي تجديد تلقائي مدفوع.',
    pricingBadgeAr: 'أساسي مجاني (90 يوماً)',
    isCoreFreeDuringLaunch: true,
  },
  {
    id: 'spotlight',
    code: 'BASIT SPOTLIGHT',
    titleAr: 'المطعم المميز',
    shortDescAr: 'فرصة لتسليط الضوء على مطعم مميز والتعريف به.',
    imageUrl:
      '/assets/aistudio/UVzRRi_rWd1JiDdxP6riokV8e5_gv53kCjb68MxrfjIkcJ7RGmve51IWqz8gx3LqeT9rvdLcs7E3vHQpN_YMJoMrTbPhkNOV01PIpkhrtQnB4xIv8sfkytvEQlcwiIQEhUy3VfxpAxkOtAU9QA7egH_pTXUJzG4SQpx5rhSMZ03oJQrpqn_bqIvpMG2gJSIy_37b5553a.jpg',
    imageFocus: 'center',
    explanationAr:
      'إبراز بصري وتحريري للمطاعم الملتزمة بمعايير الجودة والخدمة في واجهة مميزة تعزز ثقة العملاء الجدد.',
    restaurantBenefitsAr: [
      'زيادة ثقة العملاء بالمطعم وإبراز هويته وأشهر أطباقه.',
      'فرصة أعلى لتجربة العملاء للمطعم لأول مرة.',
      'عرض شفاف يُميّز الجودة الحقيقية والتزام التشغيل.',
    ],
    restaurantCommitmentsAr: [
      'رفع صور واضحة وحقيقية للمطعم والوجبات.',
      'الالتزام بسرعة الاستجابة للطلبات وجودة التغليف والتوصيل.',
      'الحفاظ على تقييمات موثقة وخدمة عملاء منضبطة.',
    ],
    howToUseAr:
      'بعد تسجيل المطعم واعتماد ملفك، يمكنك التقديم لترشيح مطعمك ضمن قائمة التميز أو طلب مراجعة أهليته من داخل بوابة المطعم.',
    pricingStatusAr:
      'الإدراج القياسي وفق معايير الجودة متاح مجاناً خلال فترة الإطلاق (90 يوماً)، وأي باقات تمييز إضافية اختيارية تُوضَّح تكلفتها وتحتاج موافقتك المسبقة.',
    pricingBadgeAr: 'مشمول / ترقية اختيارية',
    isCoreFreeDuringLaunch: true,
  },
  {
    id: 'media',
    code: 'BASIT MEDIA',
    titleAr: 'التصوير والإنتاج الإعلاني',
    shortDescAr: 'صور وتصميمات إعلانية احترافية لوجبات مطعمك.',
    imageUrl:
      '/assets/aistudio/Cluw9e3TnfukDP9VuGjDu49H1QWnB9Ii4m4L5L-IW8rcxDbOX7h4ObbrjxYHGqC3lB8pkDPcxVgdJShZVtgHnsZYbutTo14Yn4V3bTfDMpUV5FlMx67u2lPfTguJw4FWjvN6E8rnXURsHORBW8ougejgUAT9MKxo_34M3Aiq9oedmJDKaWk-ckAkRCuTFgPY_013a189d.jpg',
    imageFocus: 'top',
    explanationAr:
      'خدمة إبداعية لإعداد صور احترافية للأطباق وتصميم قوائم وعروض مرئية جاذبة تعكس جودة مطعمك داخل التطبيق وخارجه.',
    restaurantBenefitsAr: [
      'رفع جاذبية المنيو وزيادة نسبة طلب الأصناف المصورة باحتراف.',
      'صور وتصميمات متناسقة جاهزة للاستخدام في التطبيق ومنصات المطعم.',
      'تعزيز الصورة الاحترافية للمطعم أمام العملاء.',
    ],
    restaurantCommitmentsAr: [
      'تحديد الأصناف المراد تصويرها أو توفير العينات في الموعد المتفق عليه.',
      'مراجعة العرض المالي الموضح مسبقاً وإرسال الموافقة الصريحة قبل التنفيذ.',
    ],
    howToUseAr:
      'اطلب خدمة التصوير بعد تسجيل المطعم، ليتم التنسيق معك وتوضيح تفاصيل التنفيذ والتكلفة للموافقة قبل البدء.',
    pricingStatusAr:
      'خدمة اختيارية مدفوعة عند الطلب — لا تُنفَّذ إلا بعد توضيح تكلفتها كاملة والحصول على موافقة المطعم الصريحة مسبقاً.',
    pricingBadgeAr: 'اختيارية بموافقة مسبقة',
    isCoreFreeDuringLaunch: false,
  },
  {
    id: 'insights',
    code: 'BASIT INSIGHTS',
    titleAr: 'ذكاء المبيعات',
    shortDescAr: 'تابع أداء المبيعات والأصناف والأوقات الأكثر نشاطاً.',
    imageUrl:
      '/assets/aistudio/t-bq-HCNXoZTkpm8e3jAbWunKzGcdTNnoptvp9Sdo2HRcUiIrNWsjId740hZTcR-HgZFXN_W3I4gzngDjX2D09MvT0IXoxK5x0LIcqOlxE3l8HukKawl1vI_tcMtfenpgZcA6YBImR-uEja2sShweAt_2_I6R-z61YvsY2i--ep2XzbyaY8tveH4WOQuu5ka_2f19394e.jpg',
    imageFocus: 'center',
    explanationAr:
      'تقارير واضحة لمتابعة حجم الطلبات اليومية والأصناف الأكثر طلباً وأوقات الذروة لمساعدتك في اتخاذ قرارات تشغيلية دقيقة.',
    restaurantBenefitsAr: [
      'رؤية يومية دقيقة لحركة الطلبات والمطابقة اليومية للمبيعات.',
      'التعرف على الوجبات الأكثر مبيعاً وساعات الذروة لتحسين التجهيز.',
      'تنظيم الحسابات دون خلط بين الطلبات الملغاة والمكتملة.',
    ],
    restaurantCommitmentsAr: [
      'تحديث حالات الطلبات أولاً بأول (مقبول، مكتمل، ملغى) داخل البوابة.',
      'مراجعة التقرير اليومي والإبلاغ عن أي ملاحظات خلال نافذة المراجعة.',
    ],
    howToUseAr:
      'تُفعَّل لوحة التقارير اليومية تلقائياً في تبويب «التقارير والنزاعات» بمجرد بدء استقبال الطلبات على حساب مطعمك.',
    pricingStatusAr:
      'التقارير الأساسية والمطابقة اليومية مجانية بالكامل لمدة 90 يوماً من الإطلاق ولا يوجد أي تجديد تلقائي مدفوع.',
    pricingBadgeAr: 'أساسي مجاني (90 يوماً)',
    isCoreFreeDuringLaunch: true,
  },
  {
    id: 'loyalty',
    code: 'BASIT LOYALTY',
    titleAr: 'ولاء العملاء',
    shortDescAr: 'عروض وكوبونات ومكافآت تشجع العملاء على العودة.',
    imageUrl:
      '/assets/aistudio/1gnVVkcqG0X7rKgXCRkviAtILV2e4fv9C29OXKSaM9nWPZ3ZvS2Y-7LuKUDLM_CI7aC9KupIn-FkXCUsIdblxktzlsi2fMS0WZhTts4c534ZYRsfa6AtunYbaqhg6FJNKSuIXBLflVVyXeBdhhD0dGxzrKySDrTrjXSmPbn0ua3L7hhU3yeLDYBXIsaBSs_G_e3cf1b4c.jpg',
    imageFocus: 'center',
    explanationAr:
      'أدوات لتصميم مكافآت وعروض خاصة للعملاء المتكررين تشجعهم على إعادة الطلب وبناء علاقة طويلة الأمد مع مطعمك.',
    restaurantBenefitsAr: [
      'تحويل العميل من تجربة واحدة إلى عميل دائم للمطعم.',
      'إطلاق عروض وكوبونات مرنة يحدد المطعم شروطها بالكامل.',
      'زيادة متوسط تكرار الطلبات دون دفع عمولة مبيعات.',
    ],
    restaurantCommitmentsAr: [
      'الالتزام بقيمة الخصم أو المكافأة المعتمدة في العرض للعميل.',
      'تحديد مدة العرض وشروطه بوضوح داخل البوابة.',
    ],
    howToUseAr:
      'بعد تفعيل حساب مطعمك، اختر نظام المكافأة أو الكوبون المناسب من بوابة المطعم أو قسم BASIT GROW.',
    pricingStatusAr:
      'الأدوات الأساسية مجانية خلال أول 90 يوماً من الإطلاق؛ وأي حملات ولاء إضافية موسعة تكون اختيارية بموافقة وتوضيح تكلفة مسبق.',
    pricingBadgeAr: 'أساسي مجاني / إضافات اختيارية',
    isCoreFreeDuringLaunch: true,
  },
  {
    id: 'boost',
    code: 'BASIT BOOST',
    titleAr: 'الحملات الترويجية',
    shortDescAr: 'حملات ترويجية اختيارية للوصول إلى عملاء جدد.',
    imageUrl:
      '/assets/aistudio/brOGMDjiMECx3mgJANs5EvDfq1VkBMfajRe8ySzcJ_2fUlAL3fOCZOVvLLJ66asadSv-VpflsOZ3li1sDUYYs0HEwEQQAxvXCDwBUYbdOI-nnFy4b2JwLyHsgCyPVtz_sszb_CLofFQbKDdwEMfbK6KyxIDFHUxrGMWDWJV04gLz2-biWtY69Nb0c2KwfUXh_9108d2ae.jpg',
    imageFocus: 'top',
    explanationAr:
      'حملات ترويجية موجهة لرفع ظهور مطعمك أو عروضك الموسمية أمام شرائح أوسع من العملاء في النطاق الجغرافي المستهدف.',
    restaurantBenefitsAr: [
      'تسريع الوصول إلى عملاء جدد عند الافتتاح أو إطلاق وجبات جديدة.',
      'تحديد المدة والنطاق الجغرافي للحملة بوضوح وشفافية.',
      'وسم ترويجي واضح يراعي ثقة العميل وشفافية المنصة.',
    ],
    restaurantCommitmentsAr: [
      'مراجعة تفاصيل الحملة والتكلفة والموافقة الصريحة قبل إطلاقها.',
      'جاهزية المطبخ والتوصيل لاستيعاب الزيادة المتوقعة في الطلبات.',
    ],
    howToUseAr:
      'قدّم طلب الحملة من زر «طلب الخدمة» أو من تبويب BASIT GROW لتأكيد المدة والميزانية والموافقة المسبقة.',
    pricingStatusAr:
      'خدمة اختيارية تماماً — لا تُفعَّل تلقائياً ولا يترتب عليها أي التزام مالي إلا بعد توضيح التكلفة وموافقة المطعم المسبقة.',
    pricingBadgeAr: 'اختيارية بموافقة مسبقة',
    isCoreFreeDuringLaunch: false,
  },
];

export const BASIT_ZERO_RESTAURANT_RIGHTS: string[] = [
  'عمولة باسط على طلبات المطاعم: صفر (0%).',
  'المطعم مسؤول عن تجهيز الطلبات والتوصيل للعميل.',
  'العميل يدفع للمطعم مباشرة دون اقتطاع من قيمة الطلب.',
  'تتم مطابقة الطلبات والمبيعات بتقرير يومي واضح.',
  'الخدمات الأساسية مجانية خلال أول 90 يوماً من الإطلاق.',
  'لا يوجد تجديد تلقائي مدفوع بعد انتهاء الفترة المجانية.',
  'الخدمات المدفوعة اختيارية، ويجب توضيح تكلفتها والحصول على موافقة المطعم قبل تفعيلها.',
];
