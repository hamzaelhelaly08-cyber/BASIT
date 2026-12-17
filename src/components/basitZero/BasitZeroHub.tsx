import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { fetchBzDiscovery, type BzDiscoveryPayload } from '../../services/basitZeroService';
import { BASIT_ZERO_OFFICIAL_EMBLEM, REAL_ICON_IMAGES } from '../../data/realisticIcons';
import { BasitZeroCustomerView, type BzCartItem } from './BasitZeroCustomerView';
import { BasitZeroRegisterView } from './BasitZeroRegisterView';
import { BasitZeroRestaurantPortal } from './BasitZeroRestaurantPortal';
import { BasitZeroReportsDisputesView } from './BasitZeroReportsDisputesView';
import { BasitZeroGrowView } from './BasitZeroGrowView';
import { BasitZeroAdminView } from './BasitZeroAdminView';

export type BasitZeroTab =
  | 'customer'
  | 'register'
  | 'portal'
  | 'reports'
  | 'grow'
  | 'admin'
  | 'help';

interface BasitZeroHubProps {
  isAuthenticated: boolean;
  isOwnerAdmin: boolean;
  userDisplayName: string;
  userEmail: string;
  launchTrigger?: number;
  cart: { restaurantId: string | null; branchId: string | null; items: BzCartItem[] };
  onChangeCart: (next: { restaurantId: string | null; branchId: string | null; items: BzCartItem[] }) => void;
  onRequireAuth: () => void;
  onOpenOwnerFinance: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

export const BasitZeroHub: React.FC<BasitZeroHubProps> = ({
  isAuthenticated,
  isOwnerAdmin,
  userDisplayName,
  userEmail,
  launchTrigger = 0,
  cart,
  onChangeCart,
  onRequireAuth,
  onOpenOwnerFinance,
  onBackHome,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<BasitZeroTab>('register');
  const [discovery, setDiscovery] = useState<BzDiscoveryPayload>({
    approvedRestaurants: [],
    branches: [],
    deliveryZones: [],
    products: [],
    reviews: [],
    activeCampaigns: [],
    myRestaurants: [],
    myCustomerOrders: [],
    myDisputes: [],
    myNotifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedRestId, setSelectedRestId] = useState<string | null>(null);
  const handledLaunchRef = useRef<number>(-1);

  const reloadDiscovery = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBzDiscovery();
      setDiscovery(data);
      const approvedRest = data.myRestaurants.find((r) => r.verificationStatus === 'approved');
      if (!selectedRestId && (approvedRest || data.myRestaurants[0])) {
        setSelectedRestId((approvedRest || data.myRestaurants[0]).restaurantId);
      }

      if (handledLaunchRef.current !== launchTrigger) {
        handledLaunchRef.current = launchTrigger;
        if (approvedRest) {
          setSelectedRestId(approvedRest.restaurantId);
          setActiveTab('portal');
        } else if (data.myRestaurants.length > 0) {
          setSelectedRestId(data.myRestaurants[0].restaurantId);
          setActiveTab('register');
        } else {
          setActiveTab('register');
        }
      }
    } catch {
      onToast('تعذر تحديث بيانات BASIT ZERO.');
    } finally {
      setLoading(false);
    }
  }, [launchTrigger, onToast, selectedRestId]);

  useEffect(() => {
    void reloadDiscovery();
  }, [reloadDiscovery, isAuthenticated, launchTrigger]);

  const navTabs: Array<{ id: BasitZeroTab; label: string; image: string; contain?: boolean }> = [
    { id: 'customer', label: 'المطاعم والطلب', image: REAL_ICON_IMAGES.alAin },
    { id: 'register', label: 'سجّل مطعمك', image: REAL_ICON_IMAGES.marketplace },
    { id: 'portal', label: 'بوابة المطعم', image: REAL_ICON_IMAGES.chefKitchen },
    { id: 'reports', label: 'التقارير والنزاعات', image: REAL_ICON_IMAGES.corporateContract, contain: true },
    { id: 'grow', label: 'BASIT GROW', image: BASIT_ZERO_OFFICIAL_EMBLEM, contain: true },
    ...(isOwnerAdmin ? [{ id: 'admin' as const, label: 'إدارة ZERO', image: REAL_ICON_IMAGES.ownerFinance }] : []),
    { id: 'help', label: 'السياسات', image: REAL_ICON_IMAGES.haccp, contain: true },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* BASIT ZERO Integrated Header Section (Official Emblem Shown Cleanly As-Is Without Frame) */}
      <section
        data-no-islamic
        className="relative overflow-hidden rounded-3xl border border-[#D000A8]/22 p-3 sm:p-4 shadow-sm bg-white space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[38px] px-3 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#68005F] transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5 text-[#68005F]" />
            <span>الرئيسية (باسط)</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-bold bg-[#FAF9F6] px-2.5 py-1 rounded-xl border border-[#D000A8]/25">
            <span className="text-[#68005F] font-black">0% عمولة على الطلبات</span>
            <span aria-hidden="true" className="text-[#D000A8]/35">·</span>
            <button
              type="button"
              onClick={() => void reloadDiscovery()}
              aria-label="تحديث البيانات"
              className="min-h-[30px] min-w-[30px] rounded-lg text-[#68005F] flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center text-center space-y-1.5 py-1">
          <img
            src={BASIT_ZERO_OFFICIAL_EMBLEM}
            alt="شعار BASIT ZERO — نمو المطاعم الناشئة بعمولة صفر"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-40 h-40 object-contain"
          />
          <h2 className="text-sm font-black text-[#68005F]">
            BASIT ZERO · منصة نمو المطاعم والمطابخ الناشئة
          </h2>
          <p className="text-[11px] font-bold text-[#111111]">
            من مطعم ناشئ إلى براند ناجح بعمولة 0% على الطلبات
          </p>
        </div>
      </section>

      {/* Section Navigation (Frameless Realistic Photos) */}
      <div className="grid grid-cols-3 gap-2 w-full">
        {navTabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[58px] w-full px-1.5 py-2 rounded-2xl text-[11px] font-bold flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer border transition-all ${
                active
                  ? 'basit-glass-btn-primary text-white border-[#D000A8]/50 shadow-sm'
                  : 'bg-white text-[#111111] border-[#D000A8]/22 hover:border-[#68005F]'
              }`}
            >
              <img
                src={t.image}
                alt={t.label}
                referrerPolicy="no-referrer"
                className={`w-7 h-7 shrink-0 ${t.contain ? 'object-contain' : 'object-cover rounded-lg'}`}
              />
              <span className="leading-tight text-center">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Views */}
      {activeTab === 'customer' && (
        <BasitZeroCustomerView
          restaurants={discovery.approvedRestaurants}
          branches={discovery.branches}
          zones={discovery.deliveryZones}
          products={discovery.products}
          reviews={discovery.reviews}
          activeCampaigns={discovery.activeCampaigns}
          myOrders={discovery.myCustomerOrders}
          isAuthenticated={isAuthenticated}
          defaultCustomerName={userDisplayName}
          cart={cart}
          onChangeCart={onChangeCart}
          onRequireAuth={onRequireAuth}
          onGoRegister={() => setActiveTab('register')}
          onReload={reloadDiscovery}
          onToast={onToast}
        />
      )}

      {activeTab === 'register' && (
        <BasitZeroRegisterView
          myRestaurants={discovery.myRestaurants}
          myNotifications={discovery.myNotifications}
          isAuthenticated={isAuthenticated}
          defaultOwnerName={userDisplayName}
          defaultEmail={userEmail}
          onRequireAuth={onRequireAuth}
          onReload={reloadDiscovery}
          onOpenPortal={(restId) => {
            setSelectedRestId(restId);
            setActiveTab('portal');
          }}
          onOpenGrow={() => setActiveTab('grow')}
          onOpenReports={() => setActiveTab('reports')}
          onToast={onToast}
        />
      )}

      {activeTab === 'portal' && (
        <BasitZeroRestaurantPortal
          myRestaurants={discovery.myRestaurants}
          selectedRestaurantId={selectedRestId}
          onSelectRestaurantId={setSelectedRestId}
          onGoRegister={() => setActiveTab('register')}
          onOpenReports={(restId) => {
            setSelectedRestId(restId);
            setActiveTab('reports');
          }}
          onToast={onToast}
        />
      )}

      {activeTab === 'reports' && (
        <BasitZeroReportsDisputesView
          myRestaurants={discovery.myRestaurants}
          myCustomerOrders={discovery.myCustomerOrders}
          myDisputes={discovery.myDisputes}
          selectedRestaurantId={selectedRestId}
          onSelectRestaurantId={setSelectedRestId}
          isAuthenticated={isAuthenticated}
          onRequireAuth={onRequireAuth}
          onReloadDiscovery={reloadDiscovery}
          onToast={onToast}
        />
      )}

      {activeTab === 'grow' && (
        <BasitZeroGrowView
          myRestaurants={discovery.myRestaurants}
          selectedRestaurantId={selectedRestId}
          onSelectRestaurantId={setSelectedRestId}
          isAuthenticated={isAuthenticated}
          onRequireAuth={onRequireAuth}
          onGoRegister={() => setActiveTab('register')}
          onReload={reloadDiscovery}
          onToast={onToast}
        />
      )}

      {activeTab === 'admin' && (
        <BasitZeroAdminView
          isOwnerAdmin={isOwnerAdmin}
          onOpenOwnerFinance={onOpenOwnerFinance}
          onReloadDiscovery={reloadDiscovery}
          onToast={onToast}
        />
      )}

      {activeTab === 'help' && (
        <div className="space-y-3">
          <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-4 space-y-2.5 text-xs">
            <h3 className="text-sm font-black text-[#68005F]">
              سياسات وقواعد BASIT ZERO الشفافة
            </h3>
            <ul className="space-y-2 text-[#111111] leading-relaxed list-disc ps-4">
              <li>
                <strong>عمولة 0% على طلبات المطاعم:</strong> يحصل المطعم على 100% من قيمة الطلب والتوصيل، والعميل يدفع للمطعم مباشرة (كاش أو عبر قنوات المطعم الإلكترونية).
              </li>
              <li>
                <strong>لا توجد تسويات مالية من طرف باسط:</strong> التقرير اليومي للمطعم هو تقرير مبيعات ومطابقة تحصيل فقط، ويستبعد الطلبات الملغاة والمرفوضة من إجمالي المبيعات.
              </li>
              <li>
                <strong>فترة التجربة المجانية (90 يوماً):</strong> لا يتبعها أي خصم أو اشتراك تلقائي؛ أي خدمة إضافية من BASIT GROW تحتاج موافقة صريحة مسبقة وفاتورة مستقلة.
              </li>
              <li>
                <strong>معايير BASIT SPOTLIGHT:</strong> تمنح فقط وفق جودة المحتوى والالتزام التشغيلي والتقييمات الحقيقية الموثقة، والظهور الممول يوسم بوضوح كإعلان ("مُروّج").
              </li>
              <li>
                <strong>النزاعات ونافذة الـ 12 ساعة:</strong> نافذة المراجعة اليومية تنظيمية فقط ولا تسقط أي حق تصحيح أو نزاع موثق عبر سجل النزاعات.
              </li>
              <li>
                <strong>الفصل المحاسبي الكامل:</strong> حسابات طلبات المطاعم منفصلة تماماً عن إيرادات خدمات BASIT ZERO وعن عقود الإعاشة والشركات الأساسية في باسط.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
