import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Store,
  PlusCircle,
  ChefHat,
  FileSpreadsheet,
  Sparkles,
  ShieldCheck,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { fetchBzDiscovery, type BzDiscoveryPayload } from '../../services/basitZeroService';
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

  const navTabs: Array<{ id: BasitZeroTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'customer', label: 'المطاعم والطلب', icon: Store },
    { id: 'register', label: 'سجّل مطعمك', icon: PlusCircle },
    { id: 'portal', label: 'بوابة المطعم', icon: ChefHat },
    { id: 'reports', label: 'التقارير والنزاعات', icon: FileSpreadsheet },
    { id: 'grow', label: 'BASIT GROW', icon: Sparkles },
    ...(isOwnerAdmin ? [{ id: 'admin' as const, label: 'إدارة ZERO', icon: ShieldCheck }] : []),
    { id: 'help', label: 'السياسات', icon: HelpCircle },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* BASIT ZERO Integrated Header Card — Translucent Frosted Poster Backdrop */}
      <section className="relative overflow-hidden rounded-3xl border border-[#ECECF2] dark:border-[#3B243A] p-4 shadow-xs">
        <img
          src="/assets/aistudio/__________________________________751980c6.png"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-75 dark:opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-white/60 via-white/35 to-white/15 dark:from-[#1F1F24]/72 dark:via-[#1F1F24]/50 dark:to-[#1F1F24]/30 backdrop-blur-[1.5px]"
        />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-[#2A1B28]/80 backdrop-blur-sm border border-white/70 dark:border-[#3B243A] text-[#1F1F24] dark:text-[#F9F9FB] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#E91E79]/50 transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5 text-[#E91E79]" />
              <span>الرئيسية (باسط)</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-bold bg-white/80 dark:bg-[#2A1B28]/80 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/70 dark:border-[#3B243A]">
              <span className="text-[#3E910B] dark:text-[#7CE83A] font-black">عمولة 0%</span>
              <span aria-hidden="true" className="text-[#D4D4DF] dark:text-[#3B243A]">·</span>
              <button
                type="button"
                onClick={() => void reloadDiscovery()}
                aria-label="تحديث البيانات"
                className="min-h-[32px] min-w-[32px] rounded-lg text-[#E91E79] flex items-center justify-center cursor-pointer hover:bg-white/70 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1 rounded-2xl bg-white/55 dark:bg-[#1F1F24]/55 backdrop-blur-sm px-3 py-2 border border-white/50 dark:border-white/10">
              <div className="font-latin text-[11px] font-black tracking-wider text-[#D11468] dark:text-[#FF4D8D]">
                BASIT ZERO
              </div>
              <h2 className="text-[14px] font-black leading-snug text-[#121216] dark:text-[#F9F9FB]">
                خدمات المطاعم والنمو
              </h2>
              <p className="text-[11px] font-bold text-[#1F1F24] dark:text-[#F2ECF9]">
                0% عمولة · تقارير يومية · نمو مباشر
              </p>
            </div>

            {/* Floating 3D BASIT ZERO Glossy Emblem */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
              <img
                src="/assets/aistudio/image_04f37501.png"
                alt="BASIT ZERO — خدمات المطاعم والنمو"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-[22px] drop-shadow-[0_10px_18px_rgba(233,30,121,0.32)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section Navigation — Full Visible Responsive Grid (Zero Horizontal Clipping on Mobile) */}
      <div className="grid grid-cols-3 gap-2 w-full">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[54px] w-full px-1.5 py-2 rounded-2xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 text-center cursor-pointer border transition-colors ${
                active
                  ? 'bg-[#E91E79] text-white border-[#C81363] shadow-xs'
                  : 'bg-white dark:bg-[#1F1F24] text-[#1F1F24] dark:text-[#F9F9FB] border-[#ECECF2] dark:border-[#3B243A] hover:border-[#E91E79]/50'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#E91E79] dark:text-[#FF4D8D]'}`} />
              <span className="leading-tight whitespace-nowrap truncate max-w-full">{t.label}</span>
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
          <div className="basit-pearl-card rounded-2xl p-4 space-y-2.5 text-xs">
            <h3 className="text-sm font-black text-[#E91E79]">
              سياسات وقواعد BASIT ZERO الشفافة
            </h3>
            <ul className="space-y-2 text-[#5C5C66] dark:text-[#E2D9F3] leading-relaxed list-disc ps-4">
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
