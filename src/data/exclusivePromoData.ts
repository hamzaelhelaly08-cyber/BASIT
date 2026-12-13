import type { OtpCustomerSession } from '../components/Phase1LoginView';
import type { BasetCardRecord } from '../services/basetBenefitsService';

export const EXCLUSIVE_PROMO_AD_IMAGE =
  '/assets/aistudio/image_0866c4df.png';

export const EXCLUSIVE_PROMO_DISCOUNT_PCT = 10;

export const EXCLUSIVE_PROMO_DISMISSED_SESSION_KEY =
  'basit_exclusive_logistics_promo_dismissed_v2';

export const EXCLUSIVE_PROMO_COMPANY_AR =
  'الشركة الوطنية اللوجستية لتصدير الحاصلات الزراعية';

export const EXCLUSIVE_PROMO_COMPANY_EN =
  'National Logistics Company for Agricultural Crops Export';

export const EXCLUSIVE_PROMO_BENEFICIARY_AR =
  'مقدم حصرياً للعاملين والمتعاقدين مع الشركة الوطنية اللوجستية لتصدير الحاصلات الزراعية';

export const EXCLUSIVE_PROMO_BENEFICIARY_EN =
  'Exclusively for Employees & Contractors of the National Logistics Company for Agricultural Crops Export';

export interface ExclusivePromoProduct {
  id: 'wadi_dates_700g' | 'royal_nut_honey_450g' | 'iranian_saffron_100';
  titleAr: string;
  titleEn: string;
  specBadgeAr: string;
  specBadgeEn: string;
  descriptionAr: string;
  descriptionEn: string;
  unitLabelAr: string;
  unitLabelEn: string;
  originalPriceEgp: number;
}

export const EXCLUSIVE_PROMO_PRODUCTS: ExclusivePromoProduct[] = [
  {
    id: 'wadi_dates_700g',
    titleAr: 'كرتونة تمر الوادي 700 جرام',
    titleEn: 'Al-Wadi Dates Carton 700g',
    specBadgeAr: 'جودة مصرية بمواصفات تصدير · 700 جم',
    specBadgeEn: 'Export-Grade Egyptian Quality · 700g',
    descriptionAr:
      'تمور مصرية فاخرة منتقاة بعناية بمواصفات التصدير العالمية في عبوة فاخرة سعة 700 جرام.',
    descriptionEn:
      'Carefully selected Egyptian dates crafted to international export specifications in a 700g gift box.',
    unitLabelAr: 'كرتونة (700 جم)',
    unitLabelEn: 'Carton (700g)',
    originalPriceEgp: 180,
  },
  {
    id: 'royal_nut_honey_450g',
    titleAr: 'عسل طبيعي بالمكسرات الفاخرة 450 جرام',
    titleEn: 'Natural Honey with Premium Nuts 450g',
    specBadgeAr: 'عسل نقي + مكسرات فاخرة · 450 جم',
    specBadgeEn: 'Pure Natural Honey + Luxury Nuts · 450g',
    descriptionAr:
      'عسل زهور طبيعي 100% ممزوج بأجود حبات اللوز والكاجو والفستق والفاكهة المجففة بوزن 450 جرام.',
    descriptionEn:
      'Pure floral honey infused with whole roasted almonds, cashews, pistachios, and dried fruits (450g).',
    unitLabelAr: 'برطمان (450 جم)',
    unitLabelEn: 'Jar (450g)',
    originalPriceEgp: 340,
  },
  {
    id: 'iranian_saffron_100',
    titleAr: 'زعفران إيراني 100%',
    titleEn: '100% Pure Iranian Saffron',
    specBadgeAr: 'خيوط أصلية نقية · 100% إيراني',
    specBadgeEn: 'Authentic Pure Threads · 100% Iranian',
    descriptionAr:
      'خيوط زعفران إيراني أصلي نقي 100% عالية التركيز والرائحة داخل علبة معدنية فاخرة محكمة الإغلاق.',
    descriptionEn:
      'Authentic 100% pure Iranian saffron threads packed in an airtight heritage presentation tin.',
    unitLabelAr: 'عبوة فاخرة 100% أصلي',
    unitLabelEn: 'Luxury Pure Tin',
    originalPriceEgp: 480,
  },
];

export function computeDiscountedPrice(originalPrice: number, discountPct = EXCLUSIVE_PROMO_DISCOUNT_PCT): number {
  return Math.round(originalPrice * (1 - discountPct / 100));
}

export interface PromoEligibilityResult {
  isSignedIn: boolean;
  isEligible: boolean;
  reasonCode:
    | 'owner_admin'
    | 'staff_or_contractor_role'
    | 'employee_code_verified'
    | 'contracted_company_tenant'
    | 'active_basit_card'
    | 'promo_code_verified'
    | 'not_signed_in'
    | 'standard_customer_not_verified';
  badgeLabelAr: string;
  badgeLabelEn: string;
  detailAr: string;
  detailEn: string;
  holderName: string;
  entityName: string;
  employeeCode: string;
}

const ELIGIBLE_CANONICAL_ROLES = new Set([
  'super_admin',
  'platform_admin',
  'client_owner',
  'client_manager',
  'client_employee',
  'kitchen_owner',
  'kitchen_manager',
  'kitchen_staff',
  'finance_manager',
]);

const ELIGIBLE_LEGACY_ROLES = new Set(['owner', 'basit_admin', 'finance_admin']);

export function evaluatePromoEligibility(params: {
  isAuthenticated: boolean;
  isOwnerAdmin: boolean;
  otpSession: OtpCustomerSession | null;
  firebaseDisplayName?: string | null;
  cardActivated: boolean;
  cardRecord: BasetCardRecord | null;
  verifiedInlineCode?: { code: string; label: string } | null;
}): PromoEligibilityResult {
  const {
    isAuthenticated,
    isOwnerAdmin,
    otpSession,
    firebaseDisplayName,
    cardActivated,
    cardRecord,
    verifiedInlineCode,
  } = params;

  const fallbackName =
    otpSession?.fullName ||
    cardRecord?.holderName ||
    firebaseDisplayName ||
    '';

  const fallbackEntity =
    verifiedInlineCode?.label ||
    otpSession?.tenantName ||
    cardRecord?.entityName ||
    EXCLUSIVE_PROMO_COMPANY_AR;

  const fallbackCode =
    verifiedInlineCode?.code ||
    otpSession?.employeeCode ||
    cardRecord?.employeeCode ||
    '';

  if (isOwnerAdmin) {
    return {
      isSignedIn: true,
      isEligible: true,
      reasonCode: 'owner_admin',
      badgeLabelAr: 'مؤهل · حساب الإدارة والمالك المعتمد',
      badgeLabelEn: 'Eligible · Approved Owner Account',
      detailAr: 'تم التحقق من أهلية الحساب لتطبيق خصم 10% بدون حد أدنى للطلب.',
      detailEn: 'Account verified for 10% staff & contractor discount with no minimum order.',
      holderName: fallbackName || 'إدارة باسط',
      entityName: fallbackEntity,
      employeeCode: fallbackCode || 'OWNER-EXEC',
    };
  }

  if (verifiedInlineCode?.code) {
    return {
      isSignedIn: isAuthenticated,
      isEligible: true,
      reasonCode: 'promo_code_verified',
      badgeLabelAr: `مؤهل · رمز موظف/متعاقد معتمد (${verifiedInlineCode.code})`,
      badgeLabelEn: `Eligible · Verified Staff Code (${verifiedInlineCode.code})`,
      detailAr: `تم التحقق من رمز الأهلية التابع لـ ${verifiedInlineCode.label}.`,
      detailEn: `Verified employee/contractor eligibility for ${verifiedInlineCode.label}.`,
      holderName: fallbackName,
      entityName: verifiedInlineCode.label || EXCLUSIVE_PROMO_COMPANY_AR,
      employeeCode: verifiedInlineCode.code,
    };
  }

  if (
    otpSession?.canonicalRole &&
    ELIGIBLE_CANONICAL_ROLES.has(otpSession.canonicalRole)
  ) {
    return {
      isSignedIn: true,
      isEligible: true,
      reasonCode: 'staff_or_contractor_role',
      badgeLabelAr: 'مؤهل · عامل / متعاقد مسجل بالمنصة',
      badgeLabelEn: 'Eligible · Registered Employee / Contractor',
      detailAr: 'تم التحقق من فئة الحساب ضمن العاملين والمتعاقدين المعتمدين.',
      detailEn: 'Account role verified under approved employees and contractors.',
      holderName: fallbackName,
      entityName: fallbackEntity,
      employeeCode: fallbackCode,
    };
  }

  if (otpSession?.role && ELIGIBLE_LEGACY_ROLES.has(otpSession.role)) {
    return {
      isSignedIn: true,
      isEligible: true,
      reasonCode: 'staff_or_contractor_role',
      badgeLabelAr: 'مؤهل · فئة العاملين والإدارة المعتمدة',
      badgeLabelEn: 'Eligible · Approved Staff Tier',
      detailAr: 'تم التحقق من أهلية الحساب بنجاح.',
      detailEn: 'Account eligibility verified.',
      holderName: fallbackName,
      entityName: fallbackEntity,
      employeeCode: fallbackCode,
    };
  }

  if (otpSession?.employeeCode && otpSession.employeeCode.trim().length >= 2) {
    return {
      isSignedIn: true,
      isEligible: true,
      reasonCode: 'employee_code_verified',
      badgeLabelAr: `مؤهل · كود العامل/المتعاقد (${otpSession.employeeCode})`,
      badgeLabelEn: `Eligible · Employee Code (${otpSession.employeeCode})`,
      detailAr: 'تم التحقق من ارتباط الحساب برمز العاملين والمتعاقدين.',
      detailEn: 'Verified employee/contractor code linked to this account.',
      holderName: fallbackName,
      entityName: fallbackEntity,
      employeeCode: otpSession.employeeCode,
    };
  }

  if (otpSession?.tenantKind === 'client_company') {
    return {
      isSignedIn: true,
      isEligible: true,
      reasonCode: 'contracted_company_tenant',
      badgeLabelAr: 'مؤهل · شركة / جهة متعاقدة نشطة',
      badgeLabelEn: 'Eligible · Active Contracted Entity',
      detailAr: `حسابك مرتبط بجهة متعاقدة (${otpSession.tenantName || EXCLUSIVE_PROMO_COMPANY_AR}).`,
      detailEn: 'Linked to an active contracted corporate entity.',
      holderName: fallbackName,
      entityName: otpSession.tenantName || EXCLUSIVE_PROMO_COMPANY_AR,
      employeeCode: fallbackCode,
    };
  }

  if (cardActivated && cardRecord?.status === 'active') {
    return {
      isSignedIn: isAuthenticated,
      isEligible: true,
      reasonCode: 'active_basit_card',
      badgeLabelAr: `مؤهل · بطاقة العاملين/المتعاقدين (${cardRecord.cardNumber.slice(-4)})`,
      badgeLabelEn: `Eligible · Active Member Card (${cardRecord.cardNumber.slice(-4)})`,
      detailAr: 'تم التحقق من صلاحية العضوية المعتمدة للعاملين والمتعاقدين.',
      detailEn: 'Verified active employee/contractor membership card.',
      holderName: cardRecord.holderName || fallbackName,
      entityName: cardRecord.entityName || EXCLUSIVE_PROMO_COMPANY_AR,
      employeeCode: cardRecord.employeeCode || '',
    };
  }

  if (!isAuthenticated) {
    return {
      isSignedIn: false,
      isEligible: false,
      reasonCode: 'not_signed_in',
      badgeLabelAr: 'يتطلب التحقق · عرض خاص بالعاملين والمتعاقدين',
      badgeLabelEn: 'Verification Required · Staff & Contractors Only',
      detailAr:
        'سجّل الدخول بحساب العامل/المتعاقد أو أدخل رمز التفعيل المعتمد للتحقق من أهليتك قبل الحجز.',
      detailEn:
        'Sign in with your employee/contractor account or enter your verified activation code before booking.',
      holderName: '',
      entityName: EXCLUSIVE_PROMO_COMPANY_AR,
      employeeCode: '',
    };
  }

  return {
    isSignedIn: true,
    isEligible: false,
    reasonCode: 'standard_customer_not_verified',
    badgeLabelAr: 'حساب عادي · غير موثق كعامل أو متعاقد بعد',
    badgeLabelEn: 'Standard Account · Contractor Verification Required',
    detailAr:
      'هذا الحساب غير مرتبط حالياً بفئة العاملين أو المتعاقدين. أدخل رمز العامل/المتعاقد المعتمد للتحقق وإتاحة الحجز.',
    detailEn:
      'This account is not yet verified under employees or contractors. Enter an authorized employee/contractor code to unlock booking.',
    holderName: fallbackName,
    entityName: EXCLUSIVE_PROMO_COMPANY_AR,
    employeeCode: '',
  };
}
