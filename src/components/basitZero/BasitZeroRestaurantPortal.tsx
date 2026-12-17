import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChefHat,
  ClipboardList,
  GitBranch,
  Utensils,
  Users,
  CheckCircle2,
  XCircle,
  Truck,
  Banknote,
  CreditCard,
  Plus,
} from 'lucide-react';
import type { BzRestaurant, BzRestaurantRole } from '../../types/basitZero';
import {
  addBzBranch,
  addBzStaffMember,
  fetchBzRestaurantPortal,
  toggleBzBranchOpen,
  updateBzOrderStatus,
  upsertBzMenuProduct,
  type BzPortalPayload,
} from '../../services/basitZeroService';

interface BasitZeroRestaurantPortalProps {
  myRestaurants: BzRestaurant[];
  selectedRestaurantId: string | null;
  onSelectRestaurantId: (id: string) => void;
  onGoRegister: () => void;
  onOpenReports: (restaurantId: string) => void;
  onToast: (msg: string) => void;
}

export const BasitZeroRestaurantPortal: React.FC<BasitZeroRestaurantPortalProps> = ({
  myRestaurants,
  selectedRestaurantId,
  onSelectRestaurantId,
  onGoRegister,
  onOpenReports,
  onToast,
}) => {
  const activeRestId = selectedRestaurantId || myRestaurants[0]?.restaurantId || null;
  const [portal, setPortal] = useState<BzPortalPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'home' | 'orders' | 'menu' | 'branches'>('home');

  // Menu form
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('أطباق رئيسية');
  const [prodPrice, setProdPrice] = useState(120);
  const [prodDesc, setProdDesc] = useState('');

  // Branch form
  const [branchName, setBranchName] = useState('');
  const [branchCity, setBranchCity] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchZones, setBranchZones] = useState('');
  const [branchFee, setBranchFee] = useState(25);

  // Staff form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<BzRestaurantRole>('branch_manager');

  // Collection modal inputs keyed per order
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [proofRefs, setProofRefs] = useState<Record<string, string>>({});

  const loadPortal = useCallback(async () => {
    if (!activeRestId) return;
    setLoading(true);
    try {
      const data = await fetchBzRestaurantPortal(activeRestId);
      setPortal(data);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحميل بيانات المطعم.');
    } finally {
      setLoading(false);
    }
  }, [activeRestId, onToast]);

  useEffect(() => {
    void loadPortal();
  }, [loadPortal]);

  const orderStats = useMemo(() => {
    const orders = portal?.orders || [];
    const today = new Date().toISOString().slice(0, 10);
    const todayDelivered = orders.filter((o) => o.status === 'delivered' && o.createdAt.startsWith(today));
    return {
      newCount: orders.filter((o) => o.status === 'new').length,
      activeCount: orders.filter((o) =>
        ['accepted', 'preparing', 'out_for_delivery'].includes(o.status)
      ).length,
      deliveredCount: orders.filter((o) => o.status === 'delivered').length,
      cancelledCount: orders.filter((o) =>
        ['cancelled_by_customer', 'cancelled_by_restaurant', 'rejected'].includes(o.status)
      ).length,
      todaySalesEGP: Math.round(todayDelivered.reduce((s, o) => s + o.totalEGP, 0) * 100) / 100,
    };
  }, [portal]);

  if (!activeRestId || myRestaurants.length === 0) {
    return (
      <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-3">
        <div className="basit-icon-frame-3d w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-[#68005F]">
          <ChefHat className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-black text-[#68005F]">
            لا يوجد مطعم مسجل مرتبط بحسابك حالياً
          </h3>
          <p className="text-xs text-[#111111]">
            سجّل مطعمك بحساب باسط الحالي أو اطلب من مالك المطعم إضافتك بالبريد الإلكتروني إلى فريق الفرع.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoRegister}
          className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
        >
          تسجيل مطعم جديد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Restaurant Selector & Role Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select
          value={activeRestId}
          onChange={(e) => onSelectRestaurantId(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-black flex-1 focus:outline-none focus:border-[#68005F]"
        >
          {myRestaurants.map((r) => (
            <option key={r.restaurantId} value={r.restaurantId}>
              {r.nameAr} ({r.verificationStatus === 'approved' ? 'معتمد' : 'قيد المراجعة'})
            </option>
          ))}
        </select>

        {portal && (
          <span className="px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black">
            صلاحيتك: {portal.callerRole}
          </span>
        )}
      </div>

      {/* Portal Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white border border-[#D000A8]/22 shadow-sm">
        {[
          { id: 'home', label: 'الرئيسية', icon: ChefHat },
          { id: 'orders', label: 'الطلبات', icon: ClipboardList },
          { id: 'menu', label: 'المنيو', icon: Utensils },
          { id: 'branches', label: 'الفروع', icon: GitBranch },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`min-h-[44px] rounded-xl text-[11px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                tab === t.id
                  ? 'basit-glass-btn-primary text-white'
                  : 'bg-[#FAF9F6] text-[#111111] hover:text-[#68005F]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading && !portal ? (
        <div className="p-6 text-center text-xs font-bold text-[#68005F]">
          جاري تحميل بوابة المطعم...
        </div>
      ) : portal ? (
        <>
          {/* 1. OVERVIEW TAB */}
          {tab === 'home' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-[#4A4A4A]">طلبات جديدة</div>
                  <div className="text-2xl font-black text-sky-700 tabular-nums">
                    {orderStats.newCount}
                  </div>
                </div>
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-[#4A4A4A]">قيد التحضير والتوصيل</div>
                  <div className="text-2xl font-black text-[#68005F] tabular-nums">
                    {orderStats.activeCount}
                  </div>
                </div>
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-[#4A4A4A]">مكتملة (تم التسليم)</div>
                  <div className="text-2xl font-black text-emerald-700 tabular-nums">
                    {orderStats.deliveredCount}
                  </div>
                </div>
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3">
                  <div className="text-[11px] font-bold text-[#4A4A4A]">ملغاة / مرفوضة</div>
                  <div className="text-2xl font-black text-rose-700 tabular-nums">
                    {orderStats.cancelledCount}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#D000A8]/25 shadow-sm p-4 space-y-1.5">
                <div className="text-[11px] font-bold text-[#111111]">
                  مبيعات اليوم المُسلمة (100% للمطعم · عمولة باسط 0 ج.م)
                </div>
                <div className="text-2xl font-black text-[#68005F] tabular-nums">
                  {orderStats.todaySalesEGP} ج.م
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenReports(portal.restaurant.restaurantId)}
                    className="min-h-[40px] px-3.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                  >
                    فتح التقرير اليومي والمطابقة ←
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. ORDERS MANAGEMENT TAB */}
          {tab === 'orders' && (
            <div className="space-y-3">
              {portal.orders.length === 0 ? (
                <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-4 text-center text-xs text-[#111111]">
                  لا توجد طلبات واردة لهذا المطعم حتى الآن.
                </div>
              ) : (
                portal.orders.map((ord) => (
                  <div key={ord.orderId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10.5px] font-black text-[#68005F]" dir="ltr">
                          {ord.orderId}
                        </div>
                        <div className="text-xs font-black text-[#111111]">
                          {ord.customerName} · <span dir="ltr">{ord.customerPhone}</span>
                        </div>
                        <div className="text-[11px] text-[#4A4A4A]">
                          {ord.deliveryZone} — {ord.deliveryAddress}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black">
                        {ord.status}
                      </span>
                    </div>

                    <div className="text-xs bg-[#FAF9F6] border border-[#D000A8]/18 text-[#111111] p-2.5 rounded-xl">
                      {ord.itemsSummary}
                    </div>

                    <div className="flex items-center justify-between text-xs font-black">
                      <span className="text-[#68005F] tabular-nums">
                        صافي المطعم: {ord.restaurantNetEGP} ج.م (عمولة 0 ج.م)
                      </span>
                      <span className="text-[10.5px] text-[#4A4A4A]">
                        حالة التحصيل: {ord.collectionStatus}
                        {ord.proofVerifiedStatus === 'restaurant_declared'
                          ? ' (تصريح المطعم)'
                          : ord.proofVerifiedStatus === 'external_verified'
                            ? ' (موثق بمرجع خارجي)'
                            : ''}
                      </span>
                    </div>

                    {/* Workflow Action Buttons */}
                    {ord.status === 'new' && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateBzOrderStatus(ord.orderId, {
                                  status: 'accepted',
                                  prepEtaMinutes: 30,
                                });
                                await loadPortal();
                                onToast('تم قبول الطلب.');
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'تعذر قبول الطلب.');
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>قبول الطلب (30 د)</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const reason = rejectReasons[ord.orderId] || '';
                              if (!reason.trim()) {
                                onToast('يرجى كتابة سبب الرفض أولاً.');
                                return;
                              }
                              try {
                                await updateBzOrderStatus(ord.orderId, {
                                  status: 'rejected',
                                  reason,
                                });
                                await loadPortal();
                                onToast('تم رفض الطلب مع توثيق السبب.');
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'تعذر رفض الطلب.');
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl bg-rose-600 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>رفض الطلب</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          value={rejectReasons[ord.orderId] || ''}
                          onChange={(e) =>
                            setRejectReasons((p) => ({ ...p, [ord.orderId]: e.target.value }))
                          }
                          placeholder="سبب الرفض (إلزامي عند الرفض)"
                          className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                        />
                      </div>
                    )}

                    {ord.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updateBzOrderStatus(ord.orderId, { status: 'preparing' });
                            await loadPortal();
                            onToast('حالة الطلب: قيد التحضير.');
                          } catch (err) {
                            onToast(err instanceof Error ? err.message : 'تعذر تحديث حالة الطلب.');
                          }
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-black cursor-pointer"
                      >
                        بدء التحضير
                      </button>
                    )}

                    {ord.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updateBzOrderStatus(ord.orderId, { status: 'out_for_delivery' });
                            await loadPortal();
                            onToast('خرج الطلب للتوصيل مع مندوب المطعم.');
                          } catch (err) {
                            onToast(err instanceof Error ? err.message : 'تعذر تحديث حالة الطلب.');
                          }
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-4 h-4" />
                        <span>خرج للتوصيل</span>
                      </button>
                    )}

                    {ord.status === 'out_for_delivery' && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="text"
                          value={proofRefs[ord.orderId] || ''}
                          onChange={(e) =>
                            setProofRefs((p) => ({ ...p, [ord.orderId]: e.target.value }))
                          }
                          placeholder="مرجع إثبات الدفع الإلكتروني (اختياري — مثل رقم مرجع InstaPay)"
                          className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateBzOrderStatus(ord.orderId, {
                                  status: 'delivered',
                                  recordedPaymentMethod: 'cash',
                                  collectionStatus: 'collected_cash',
                                });
                                await loadPortal();
                                onToast('تم تأكيد التسليم وتحصيل الكاش.');
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'تعذر تأكيد التسليم.');
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Banknote className="w-4 h-4" />
                            <span>تم التسليم — كاش</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateBzOrderStatus(ord.orderId, {
                                  status: 'delivered',
                                  recordedPaymentMethod: 'electronic',
                                  collectionStatus: 'collected_electronic',
                                  externalProofRef: proofRefs[ord.orderId] || '',
                                });
                                await loadPortal();
                                onToast('تم تأكيد التسليم والتحصيل الإلكتروني للمطعم.');
                              } catch (err) {
                                onToast(err instanceof Error ? err.message : 'تعذر تأكيد التسليم.');
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>تم التسليم — إلكتروني</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. MENU MANAGEMENT TAB */}
          {tab === 'menu' && (
            <div className="space-y-3">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await upsertBzMenuProduct(portal.restaurant.restaurantId, {
                      branchId: portal.branches[0]?.branchId || 'all',
                      categoryNameAr: prodCategory,
                      nameAr: prodName,
                      descriptionAr: prodDesc,
                      priceEGP: prodPrice,
                      isAvailable: true,
                    });
                    setProdName('');
                    setProdDesc('');
                    await loadPortal();
                    onToast('تمت إضافة الصنف للمنيو.');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'تعذر الإضافة.');
                  }
                }}
                className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5"
              >
                <div className="text-xs font-black text-[#68005F]">إضافة صنف جديد للمنيو</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="اسم الصنف"
                    className="min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="text"
                    required
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    placeholder="القسم"
                    className="min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    placeholder="السعر ج.م"
                    className="min-h-[42px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <input
                  type="text"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="وصف مختصر للصنف والمكونات"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>حفظ الصنف</span>
                </button>
              </form>

              {portal.products.map((p) => (
                <div key={p.productId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-[#111111]">{p.nameAr}</div>
                    <div className="text-[11px] font-bold text-[#68005F]">
                      {p.categoryNameAr} · {p.priceEGP} ج.م
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await upsertBzMenuProduct(portal.restaurant.restaurantId, {
                          productId: p.productId,
                          branchId: p.branchId,
                          categoryNameAr: p.categoryNameAr,
                          nameAr: p.nameAr,
                          priceEGP: p.priceEGP,
                          isAvailable: !p.isAvailable,
                        });
                        await loadPortal();
                        onToast(p.isAvailable ? 'تم إيقاف الصنف مؤقتاً.' : 'تم تفعيل الصنف.');
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'تعذر تحديث حالة الصنف.');
                      }
                    }}
                    className={`min-h-[38px] px-3 rounded-xl text-[11px] font-black cursor-pointer border ${
                      p.isAvailable
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                    }`}
                  >
                    {p.isAvailable ? 'متاح (إيقاف)' : 'غير متاح (تفعيل)'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 4. BRANCHES & TEAM ROLES TAB */}
          {tab === 'branches' && (
            <div className="space-y-3">
              {portal.branches.map((br) => (
                <div key={br.branchId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black text-[#111111]">{br.nameAr}</div>
                      <div className="text-[11px] text-[#4A4A4A]">
                        {br.city} · توصيل {br.deliveryFeeEGP} ج.م · النطاقات: {br.zones.join('، ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await toggleBzBranchOpen(br.branchId, !br.isOpen);
                          await loadPortal();
                          onToast(br.isOpen ? 'تم إغلاق الفرع مؤقتاً.' : 'تم فتح الفرع للطلبات.');
                        } catch (err) {
                          onToast(err instanceof Error ? err.message : 'تعذر تغيير حالة الفرع.');
                        }
                      }}
                      className={`min-h-[38px] px-3 rounded-xl text-[11px] font-black cursor-pointer border ${
                        br.isOpen
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-rose-50 border-rose-300 text-rose-800'
                      }`}
                    >
                      {br.isOpen ? 'مفتوح' : 'مغلق'}
                    </button>
                  </div>
                </div>
              ))}

              {/* Add New Branch */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await addBzBranch(portal.restaurant.restaurantId, {
                      nameAr: branchName,
                      city: branchCity,
                      addressAr: branchAddress,
                      phone: portal.restaurant.contactPhone,
                      hoursText: portal.restaurant.hoursText,
                      deliveryFeeEGP: branchFee,
                      minOrderEGP: 100,
                      etaMinutes: 35,
                      zones: branchZones
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    });
                    setBranchName('');
                    setBranchAddress('');
                    setBranchZones('');
                    await loadPortal();
                    onToast('تمت إضافة الفرع الجديد بنجاح.');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'تعذر إضافة الفرع.');
                  }
                }}
                className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2"
              >
                <div className="text-xs font-black text-[#68005F]">إضافة فرع جديد</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="اسم الفرع"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="text"
                    required
                    value={branchCity}
                    onChange={(e) => setBranchCity(e.target.value)}
                    placeholder="المدينة"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  placeholder="عنوان الفرع"
                  className="w-full min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                />
                <div className="grid grid-cols-[1fr_100px] gap-2">
                  <input
                    type="text"
                    required
                    value={branchZones}
                    onChange={(e) => setBranchZones(e.target.value)}
                    placeholder="مناطق التوصيل (مفصولة بفاصلة ,)"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={branchFee}
                    onChange={(e) => setBranchFee(Number(e.target.value))}
                    placeholder="رسوم التوصيل"
                    className="min-h-[40px] px-2 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                >
                  حفظ الفرع
                </button>
              </form>

              {/* Staff Roles */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await addBzStaffMember(portal.restaurant.restaurantId, {
                      displayName: staffName,
                      email: staffEmail,
                      role: staffRole,
                      branchId: portal.branches[0]?.branchId,
                    });
                    setStaffName('');
                    setStaffEmail('');
                    await loadPortal();
                    onToast('تمت إضافة الموظف بصلاحيته المحددة.');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'تعذر الإضافة.');
                  }
                }}
                className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2"
              >
                <div className="flex items-center gap-1.5 text-xs font-black text-[#68005F]">
                  <Users className="w-4 h-4" />
                  <span>صلاحيات فريق المطعم ({portal.staff.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="اسم الموظف"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="البريد الإلكتروني"
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as BzRestaurantRole)}
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  >
                    <option value="branch_manager">مدير فرع</option>
                    <option value="staff">موظف تشغيل</option>
                    <option value="viewer">عرض فقط (Viewer)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[40px] rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                >
                  منح صلاحية لموظف في هذا المطعم فقط
                </button>
              </form>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};
