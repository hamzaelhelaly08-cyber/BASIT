import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Star,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Phone,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import type {
  BzBranch,
  BzDeliveryZone,
  BzGrowCampaign,
  BzMenuProduct,
  BzOrder,
  BzOrderStatus,
  BzPaymentMethodExpected,
  BzRestaurant,
  BzReview,
} from '../../types/basitZero';
import { calculateZeroCommissionOrderTotals } from '../../types/basitZero';
import {
  openBzDispute,
  placeBzOrder,
  submitBzOrderReview,
  updateBzOrderStatus,
} from '../../services/basitZeroService';

export interface BzCartItem {
  product: BzMenuProduct;
  quantity: number;
  selectedOptions: string[];
}

interface BasitZeroCustomerViewProps {
  restaurants: BzRestaurant[];
  branches: BzBranch[];
  zones: BzDeliveryZone[];
  products: BzMenuProduct[];
  reviews: BzReview[];
  activeCampaigns: BzGrowCampaign[];
  myOrders: BzOrder[];
  isAuthenticated: boolean;
  defaultCustomerName: string;
  cart: { restaurantId: string | null; branchId: string | null; items: BzCartItem[] };
  onChangeCart: (next: { restaurantId: string | null; branchId: string | null; items: BzCartItem[] }) => void;
  onRequireAuth: () => void;
  onGoRegister: () => void;
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

const ORDER_STATUS_AR: Record<BzOrderStatus, { label: string; tone: string }> = {
  new: { label: 'جديد — بانتظار المطعم', tone: 'bg-[#FAF9FB] border border-[#D000A8]/25 text-[#68005F]' },
  accepted: { label: 'مقبول من المطعم', tone: 'bg-white border border-[#D000A8]/25 text-[#68005F]' },
  preparing: { label: 'قيد التحضير', tone: 'bg-amber-50 border border-amber-200 text-amber-800' },
  out_for_delivery: { label: 'خرج للتوصيل (مندوب المطعم)', tone: 'bg-[#FAF9FB] border border-[#D000A8]/35 text-[#68005F]' },
  delivered: { label: 'تم التسليم', tone: 'bg-emerald-50 border border-emerald-200 text-emerald-800' },
  cancelled_by_customer: { label: 'ملغي من العميل', tone: 'bg-white border border-neutral-200 text-[#111111]' },
  cancelled_by_restaurant: { label: 'ملغي من المطعم', tone: 'bg-rose-50 border border-rose-200 text-rose-800' },
  rejected: { label: 'مرفوض من المطعم', tone: 'bg-rose-50 border border-rose-200 text-rose-800' },
  disputed: { label: 'تحت المراجعة / نزاع', tone: 'bg-amber-50 border border-amber-200 text-amber-800' },
};

export const BasitZeroCustomerView: React.FC<BasitZeroCustomerViewProps> = ({
  restaurants,
  branches,
  zones,
  products,
  activeCampaigns,
  myOrders,
  isAuthenticated,
  defaultCustomerName,
  cart,
  onChangeCart,
  onRequireAuth,
  onGoRegister,
  onReload,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'discover' | 'orders'>('discover');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedRestId, setSelectedRestId] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  // Checkout state
  const [deliveryZone, setDeliveryZone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerName, setCustomerName] = useState(defaultCustomerName);
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<BzPaymentMethodExpected>('cash');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutKey, setCheckoutKey] = useState(() => `bzchk_${Date.now().toString(36)}`);

  useEffect(() => {
    if (defaultCustomerName) {
      setCustomerName((prev) => prev || defaultCustomerName);
    }
  }, [defaultCustomerName]);

  // Review & Dispute mini-modals
  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeDetails, setDisputeDetails] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    restaurants.forEach((r) => {
      if (r.cuisineCategory) set.add(r.cuisineCategory);
    });
    return Array.from(set);
  }, [restaurants]);

  const promotedRestMap = useMemo(() => {
    const map = new Map<string, string>();
    activeCampaigns.forEach((c) => {
      if (c.serviceType === 'spotlight') map.set(c.restaurantId, 'SPOTLIGHT');
      else if (!map.has(c.restaurantId)) map.set(c.restaurantId, 'BOOST');
    });
    return map;
  }, [activeCampaigns]);

  const filteredRestaurants = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return restaurants.filter((r) => {
      const matchCat = selectedCategory === 'الكل' || r.cuisineCategory === selectedCategory;
      const matchSearch =
        !q ||
        r.nameAr.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.cuisineCategory.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [restaurants, selectedCategory, searchTerm]);

  const activeRestaurant = useMemo(
    () => restaurants.find((r) => r.restaurantId === selectedRestId) || null,
    [restaurants, selectedRestId]
  );

  const restaurantBranches = useMemo(
    () => branches.filter((b) => b.restaurantId === selectedRestId),
    [branches, selectedRestId]
  );

  const activeBranch = useMemo(
    () =>
      restaurantBranches.find((b) => b.branchId === selectedBranchId) ||
      restaurantBranches[0] ||
      null,
    [restaurantBranches, selectedBranchId]
  );

  const branchZones = useMemo(() => {
    if (!activeBranch) return [];
    const exact = zones.filter((z) => z.branchId === activeBranch.branchId && z.isActive);
    if (exact.length > 0) return exact;
    return activeBranch.zones.map((zName, idx) => ({
      zoneId: `fallback_${activeBranch.branchId}_${idx}`,
      restaurantId: activeBranch.restaurantId,
      branchId: activeBranch.branchId,
      ownerUid: activeBranch.ownerUid,
      zoneNameAr: zName,
      feeEGP: activeBranch.deliveryFeeEGP,
      minOrderEGP: activeBranch.minOrderEGP,
      etaMinutes: activeBranch.etaMinutes,
      isActive: true,
      updatedAt: activeBranch.updatedAt,
    }));
  }, [activeBranch, zones]);

  const restaurantProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.restaurantId === selectedRestId &&
          (p.branchId === 'all' || !activeBranch || p.branchId === activeBranch.branchId)
      ),
    [products, selectedRestId, activeBranch]
  );

  const matchedZoneObj = useMemo(
    () => branchZones.find((z) => z.zoneNameAr === deliveryZone) || null,
    [branchZones, deliveryZone]
  );

  const activeDeliveryFee = matchedZoneObj
    ? matchedZoneObj.feeEGP
    : activeBranch?.deliveryFeeEGP || 0;

  const activeMinOrderEGP = matchedZoneObj?.minOrderEGP ?? activeBranch?.minOrderEGP ?? 0;

  const cartTotals = useMemo(
    () =>
      calculateZeroCommissionOrderTotals(
        cart.items.map((it) => ({
          productId: it.product.productId,
          nameAr: it.product.nameAr,
          unitPriceEGP: it.product.priceEGP,
          quantity: it.quantity,
          lineTotalEGP: it.product.priceEGP * it.quantity,
        })),
        cart.items.length > 0 ? activeDeliveryFee : 0
      ),
    [cart.items, activeDeliveryFee]
  );

  const addItemToCart = (product: BzMenuProduct) => {
    if (!activeRestaurant || !activeBranch) return;
    if (!activeRestaurant.isAcceptingOrders || !activeBranch.isOpen) {
      onToast('هذا المطعم أو الفرع مغلق حالياً ولا يقبل طلبات جديدة.');
      return;
    }
    if (!product.isAvailable) {
      onToast('هذا الصنف غير متاح حالياً.');
      return;
    }

    const switchingRest = cart.restaurantId && cart.restaurantId !== activeRestaurant.restaurantId;
    const baseItems = switchingRest ? [] : cart.items;
    const existingIdx = baseItems.findIndex((x) => x.product.productId === product.productId);
    const updatedItems = [...baseItems];
    if (existingIdx >= 0) {
      updatedItems[existingIdx] = {
        ...updatedItems[existingIdx],
        quantity: updatedItems[existingIdx].quantity + 1,
      };
    } else {
      updatedItems.push({ product, quantity: 1, selectedOptions: [] });
    }

    onChangeCart({
      restaurantId: activeRestaurant.restaurantId,
      branchId: activeBranch.branchId,
      items: updatedItems,
    });
    if (!deliveryZone && branchZones[0]) {
      setDeliveryZone(branchZones[0].zoneNameAr);
    }
    onToast(`تمت إضافة "${product.nameAr}" إلى سلة BASIT ZERO`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    const nextItems = cart.items
      .map((it) =>
        it.product.productId === productId ? { ...it, quantity: it.quantity + delta } : it
      )
      .filter((it) => it.quantity > 0);
    onChangeCart({
      restaurantId: nextItems.length > 0 ? cart.restaurantId : null,
      branchId: nextItems.length > 0 ? cart.branchId : null,
      items: nextItems,
    });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!activeRestaurant || !activeBranch || cart.items.length === 0) return;
    if (!deliveryZone.trim()) {
      onToast('يرجى اختيار منطقة التوصيل داخل نطاق تغطية الفرع.');
      return;
    }
    if (cartTotals.subtotalEGP < activeMinOrderEGP) {
      onToast(`الحد الأدنى للطلب في هذه المنطقة ${activeMinOrderEGP} ج.م.`);
      return;
    }
    if (customerName.trim().length < 2) {
      onToast('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    if (customerPhone.trim().length < 6) {
      onToast('يرجى إدخال رقم هاتف صحيح للتواصل عند التوصيل.');
      return;
    }
    if (deliveryAddress.trim().length < 3) {
      onToast('يرجى إدخال عنوان التوصيل بالتفصيل.');
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await placeBzOrder({
        idempotencyKey: checkoutKey,
        restaurantId: activeRestaurant.restaurantId,
        branchId: activeBranch.branchId,
        deliveryZone: deliveryZone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        paymentMethodExpected: paymentMethod,
        items: cart.items.map((it) => ({
          productId: it.product.productId,
          quantity: it.quantity,
          selectedOptions: it.selectedOptions,
        })),
      });
      onChangeCart({ restaurantId: null, branchId: null, items: [] });
      setCheckoutKey(`bzchk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
      await onReload();
      setSubTab('orders');
      setSelectedRestId(null);
      onToast(res.messageAr || 'تم إرسال طلبك مباشرة إلى المطعم بعمولة 0%!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إرسال الطلب.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleReorder = (order: BzOrder) => {
    const rest = restaurants.find((r) => r.restaurantId === order.restaurantId);
    if (!rest) {
      onToast('المطعم غير متاح حالياً لإعادة الطلب.');
      return;
    }
    const itemsToRestore: BzCartItem[] = [];
    for (const line of order.items) {
      const prod = products.find((p) => p.productId === line.productId && p.isAvailable);
      if (prod) {
        itemsToRestore.push({
          product: prod,
          quantity: line.quantity,
          selectedOptions: line.selectedOptions || [],
        });
      }
    }
    if (itemsToRestore.length === 0) {
      onToast('الأصناف غير متوفرة حالياً في منيو المطعم.');
      return;
    }
    onChangeCart({
      restaurantId: order.restaurantId,
      branchId: order.branchId,
      items: itemsToRestore,
    });
    setSelectedRestId(order.restaurantId);
    setSelectedBranchId(order.branchId);
    setDeliveryZone(order.deliveryZone);
    setDeliveryAddress(order.deliveryAddress);
    setCustomerName(order.customerName);
    setCustomerPhone(order.customerPhone);
    setSubTab('discover');
    onToast('تمت استعادة أصناف طلبك السابق إلى السلة.');
  };

  return (
    <div className="space-y-3.5">
      {/* Sub-navigation between Discovery and My Orders */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border border-[#D000A8]/22 shadow-sm">
        <button
          type="button"
          onClick={() => setSubTab('discover')}
          className={`min-h-[44px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'discover'
              ? 'basit-glass-btn-primary text-white'
              : 'bg-[#FAF9F6] text-[#111111] hover:text-[#68005F]'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>تصفح المطاعم ({restaurants.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`min-h-[44px] rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            subTab === 'orders'
              ? 'basit-glass-btn-primary text-white'
              : 'bg-[#FAF9F6] text-[#111111] hover:text-[#68005F]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>طلباتي المباشرة ({myOrders.length})</span>
        </button>
      </div>

      {subTab === 'discover' && !activeRestaurant && (
        <div className="space-y-3">
          {/* Search & Categories */}
          <div className="bg-white border border-[#D000A8]/25 shadow-sm rounded-2xl px-3 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#68005F] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم المطعم، المدينة، أو نوع الطعام..."
              className="w-full bg-transparent text-xs font-bold text-[#111111] placeholder:text-[#4A4A4A] focus:outline-none min-h-[34px]"
            />
          </div>

          {categories.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border ${
                    selectedCategory === cat
                      ? 'basit-glass-btn-primary text-white border-[#D000A8]/30'
                      : 'bg-white text-[#111111] border-[#D000A8]/25 hover:border-[#68005F]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Restaurant Grid or Clean Empty State */}
          {filteredRestaurants.length === 0 ? (
            <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-3">
              <div className="basit-icon-frame-3d w-12 h-12 rounded-2xl text-[#68005F] mx-auto flex items-center justify-center">
                <Store className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-[#68005F]">
                  لا توجد مطاعم منشورة مطابقة حالياً
                </h3>
                <p className="text-xs text-[#111111] leading-relaxed">
                  يظهر هنا فقط المطاعم المعتمدة رسمياً من إدارة باسط بعمولة 0% على الطلبات. يمكنك تسجيل مطعم جديد الآن ليظهر هنا بعد المراجعة والاعتماد.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoRegister}
                className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>سجّل مطعمك مجاناً — 0% عمولة</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredRestaurants.map((rest) => {
                const restBranches = branches.filter((b) => b.restaurantId === rest.restaurantId);
                const firstBranch = restBranches[0];
                const isOpenNow = rest.isAcceptingOrders && Boolean(firstBranch?.isOpen ?? true);
                const promoBadge = promotedRestMap.get(rest.restaurantId);

                return (
                  <button
                    key={rest.restaurantId}
                    type="button"
                    onClick={() => {
                      setSelectedRestId(rest.restaurantId);
                      setSelectedBranchId(firstBranch?.branchId || null);
                      const zList = zones.filter((z) => z.branchId === firstBranch?.branchId && z.isActive);
                      setDeliveryZone(zList[0]?.zoneNameAr || firstBranch?.zones[0] || '');
                    }}
                    className="bg-white border border-[#D000A8]/22 shadow-sm hover:border-[#68005F] rounded-2xl p-3.5 text-start space-y-2.5 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm font-black text-[#68005F]">
                            {rest.nameAr}
                          </h3>
                          {promoBadge === 'SPOTLIGHT' && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[9.5px] font-black inline-flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              <span>SPOTLIGHT</span>
                            </span>
                          )}
                          {promoBadge === 'BOOST' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] text-[#68005F] border border-[#D000A8]/25 text-[9.5px] font-black">
                              مُروّج
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-[#111111]">
                          {rest.cuisineCategory} · {rest.city}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 border ${
                          isOpenNow
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-rose-50 border-rose-300 text-rose-800'
                        }`}
                      >
                        {isOpenNow ? 'مفتوح الآن' : 'مغلق حالياً'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#111111]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#68005F]" />
                        {rest.hoursText}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#68005F]" />
                        توصيل من {firstBranch?.deliveryFeeEGP ?? 0} ج.م
                      </span>
                      {rest.ratingCount > 0 && (
                        <span className="inline-flex items-center gap-1 font-bold text-[#68005F]">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {rest.ratingAvg} ({rest.ratingCount})
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#D000A8]/15 flex items-center justify-between text-[10.5px] font-bold">
                      <span className="text-[#111111]">عمولة باسط: 0% · الطلب مباشر للمطعم</span>
                      <span className="text-[#68005F]">عرض المنيو والطلب ←</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Active Restaurant Page + Menu + Direct Cart Checkout */}
      {subTab === 'discover' && activeRestaurant && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedRestId(null)}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-xs font-black text-[#111111] hover:border-[#68005F] cursor-pointer"
            >
              → الرجوع لقائمة المطاعم
            </button>
            <a
              href={`tel:${activeRestaurant.contactPhone}`}
              className="min-h-[40px] px-3 rounded-xl basit-glass-btn-primary text-white text-xs font-black inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>تواصل مباشر</span>
            </a>
          </div>

          {/* Transparent Legal & Commercial Disclosure Banner */}
          <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-[#68005F]">
                  {activeRestaurant.nameAr}
                </h3>
                <p className="text-[11px] font-bold text-[#111111]">
                  {activeRestaurant.addressAr} · {activeRestaurant.hoursText}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black shrink-0">
                عمولة باسط 0%
              </span>
            </div>
            <div className="text-[11px] font-bold text-[#111111] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#68005F] shrink-0" />
              <span>
                البائع والمسؤول عن التجهيز والتوصيل والتحصيل: {activeRestaurant.nameAr} (الدفع مباشرة للمطعم)
              </span>
            </div>

            {restaurantBranches.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {restaurantBranches.map((br) => (
                  <button
                    key={br.branchId}
                    type="button"
                    onClick={() => {
                      setSelectedBranchId(br.branchId);
                      const zList = zones.filter((z) => z.branchId === br.branchId && z.isActive);
                      setDeliveryZone(zList[0]?.zoneNameAr || br.zones[0] || '');
                    }}
                    className={`min-h-[36px] px-3 rounded-xl text-[11px] font-black border cursor-pointer ${
                      activeBranch?.branchId === br.branchId
                        ? 'basit-glass-btn-primary text-white border-[#D000A8]/30'
                        : 'bg-white text-[#111111] border-[#D000A8]/25 hover:border-[#68005F]'
                    }`}
                  >
                    {br.nameAr} ({br.isOpen ? 'مفتوح' : 'مغلق'})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Menu Items */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-[#68005F]">
              قائمة الأصناف ({restaurantProducts.length})
            </h4>
            {restaurantProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D000A8]/30 bg-white p-4 text-center text-xs text-[#111111]">
                لم يضف المطعم أصنافاً للمنيو بعد.
              </div>
            ) : (
              restaurantProducts.map((prod) => (
                <div
                  key={prod.productId}
                  className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-[#68005F]">
                        {prod.categoryNameAr}
                      </span>
                      {!prod.isAvailable && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-300 text-rose-800 text-[9px] font-black">
                          غير متاح
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-black text-[#111111]">
                      {prod.nameAr}
                    </div>
                    {prod.descriptionAr && (
                      <div className="text-[11px] text-[#4A4A4A] line-clamp-2">
                        {prod.descriptionAr}
                      </div>
                    )}
                    <div className="text-xs font-black text-[#68005F] tabular-nums">
                      {prod.priceEGP} ج.م
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!prod.isAvailable || !activeBranch?.isOpen || !activeRestaurant.isAcceptingOrders}
                    onClick={() => addItemToCart(prod)}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة</span>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Cart & Direct Order Checkout Form */}
          {cart.restaurantId === activeRestaurant.restaurantId && cart.items.length > 0 && (
            <form
              onSubmit={handlePlaceOrder}
              className="bg-white rounded-3xl border-2 border-[#D000A8]/35 p-4 space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-[#68005F]">
                  سلة طلبك المباشر ({cart.items.length})
                </h4>
                <button
                  type="button"
                  onClick={() => onChangeCart({ restaurantId: null, branchId: null, items: [] })}
                  className="text-[11px] font-bold text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>إفراغ</span>
                </button>
              </div>

              <div className="space-y-2">
                {cart.items.map((it) => (
                  <div
                    key={it.product.productId}
                    className="flex items-center justify-between gap-2 text-xs bg-[#FAF9F6] border border-[#D000A8]/18 p-2.5 rounded-xl"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-[#111111] leading-snug">
                        {it.product.nameAr}
                      </div>
                      <div className="text-[11px] text-[#4A4A4A] tabular-nums">
                        {it.product.priceEGP} × {it.quantity} = {it.product.priceEGP * it.quantity} ج.م
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(it.product.productId, -1)}
                        className="w-8 h-8 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center font-black text-[#111111] tabular-nums">{it.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(it.product.productId, 1)}
                        className="w-8 h-8 rounded-lg basit-glass-btn-primary text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Zone, Customer Info, Expected Direct Payment */}
              <div className="space-y-2 pt-1">
                <label className="block text-[11px] font-black text-[#111111]">
                  نطاق التوصيل (توصيل المطعم)
                </label>
                <select
                  value={deliveryZone}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                >
                  <option value="">اختر منطقة التوصيل المغطاة</option>
                  {branchZones.map((z) => (
                    <option key={z.zoneId} value={z.zoneNameAr}>
                      {z.zoneNameAr} — رسوم التوصيل {z.feeEGP} ج.م (حد أدنى {z.minOrderEGP} ج.م)
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                  />
                </div>

                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="العنوان بالتفصيل (الشارع، العمارة، الدور، الشقة)"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none focus:border-[#68005F]"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-black cursor-pointer ${
                      paymentMethod === 'cash'
                        ? 'basit-glass-btn-primary border-[#D000A8]/30 text-white'
                        : 'bg-white border-[#D000A8]/25 text-[#111111] hover:border-[#68005F]'
                    }`}
                  >
                    كاش مباشر للمطعم
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('electronic')}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-black cursor-pointer ${
                      paymentMethod === 'electronic'
                        ? 'basit-glass-btn-primary border-[#D000A8]/30 text-white'
                        : 'bg-white border-[#D000A8]/25 text-[#111111] hover:border-[#68005F]'
                    }`}
                  >
                    إلكتروني لقناة المطعم
                  </button>
                </div>
              </div>

              {/* Financial Breakdown (Strictly Zero Commission) */}
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/18 p-3 space-y-1 text-xs text-[#111111]">
                <div className="flex justify-between">
                  <span className="text-[#4A4A4A]">قيمة الأصناف</span>
                  <span className="font-bold tabular-nums">{cartTotals.subtotalEGP} ج.م</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4A4A]">رسوم توصيل المطعم</span>
                  <span className="font-bold tabular-nums">{cartTotals.deliveryFeeEGP} ج.م</span>
                </div>
                <div className="flex justify-between text-[#68005F]">
                  <span className="font-bold">عمولة باسط</span>
                  <span className="font-black tabular-nums">0 ج.م (0%)</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#D000A8]/18 text-sm font-black">
                  <span>الإجمالي المستحق للمطعم مباشرة</span>
                  <span className="text-[#68005F] tabular-nums">{cartTotals.totalEGP} ج.م</span>
                </div>
              </div>

              {cartTotals.subtotalEGP < activeMinOrderEGP && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-[11px] font-bold text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    الحد الأدنى للطلب في هذا النطاق {activeMinOrderEGP} ج.م — متبقي{' '}
                    {Math.max(0, Math.ceil(activeMinOrderEGP - cartTotals.subtotalEGP))} ج.م لإتمام الطلب.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={placingOrder || cartTotals.subtotalEGP < activeMinOrderEGP}
                className="w-full min-h-[48px] rounded-xl basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {placingOrder
                    ? 'جاري إرسال الطلب...'
                    : isAuthenticated
                      ? 'تأكيد وإرسال الطلب مباشرة للمطعم'
                      : 'سجّل الدخول أولاً لإرسال الطلب'}
                </span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Customer Orders Tracking, Reorder, Rating & Disputes */}
      {subTab === 'orders' && (
        <div className="space-y-3">
          {!isAuthenticated ? (
            <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-3">
              <p className="text-xs font-bold text-[#111111]">
                سجّل الدخول بحساب باسط لمتابعة طلباتك المباشرة، التقييم، وإعادة الطلب.
              </p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[44px] px-5 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
              >
                تسجيل الدخول
              </button>
            </div>
          ) : myOrders.length === 0 ? (
            <div className="bg-white border border-[#D000A8]/22 shadow-sm rounded-3xl p-5 text-center space-y-2">
              <p className="text-xs font-bold text-[#111111]">
                لا توجد طلبات مسجلة باسمك في BASIT ZERO حتى الآن.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('discover')}
                className="min-h-[40px] px-4 rounded-xl basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
              >
                تصفح المطاعم الآن
              </button>
            </div>
          ) : (
            myOrders.map((ord) => {
              const st = ORDER_STATUS_AR[ord.status];
              return (
                <div key={ord.orderId} className="bg-white border border-[#D000A8]/22 shadow-sm rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10.5px] font-black text-[#68005F]" dir="ltr">
                        {ord.orderId}
                      </div>
                      <div className="text-sm font-black text-[#111111]">
                        {ord.restaurantNameAr}
                      </div>
                      <div className="text-[11px] text-[#4A4A4A]">
                        {ord.branchNameAr} · {ord.deliveryZone}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${st.tone}`}>
                      {st.label}
                    </span>
                  </div>

                  <div className="text-xs text-[#111111] bg-[#FAF9F6] border border-[#D000A8]/18 p-2.5 rounded-xl">
                    {ord.itemsSummary}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="tabular-nums text-[#68005F]">
                      الإجمالي: {ord.totalEGP} ج.م (عمولة باسط 0 ج.م)
                    </span>
                    <span className="text-[10.5px] text-[#4A4A4A]">
                      الدفع: {ord.paymentMethodExpected === 'cash' ? 'كاش مباشر' : 'إلكتروني للمطعم'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ord.status === 'new' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await updateBzOrderStatus(ord.orderId, {
                              status: 'cancelled_by_customer',
                              reason: 'إلغاء من العميل قبل قبول المطعم',
                            });
                            await onReload();
                            onToast('تم إلغاء الطلب.');
                          } catch (err) {
                            onToast(err instanceof Error ? err.message : 'تعذر الإلغاء.');
                          }
                        }}
                        className="min-h-[38px] px-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>إلغاء الطلب</span>
                      </button>
                    )}

                    {ord.status === 'delivered' && !ord.ratingScore && (
                      <button
                        type="button"
                        onClick={() => {
                          setRatingOrderId(ord.orderId);
                          setRatingScore(5);
                          setRatingComment('');
                        }}
                        className="min-h-[38px] px-3 rounded-xl basit-glass-btn-primary text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>تقييم الطلب</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleReorder(ord)}
                      className="min-h-[38px] px-3 rounded-xl bg-white border border-[#D000A8]/25 text-[#68005F] hover:border-[#68005F] text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة الطلب</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDisputeOrderId(ord.orderId);
                        setDisputeReason('');
                        setDisputeDetails('');
                      }}
                      className="min-h-[38px] px-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>شكوى / نزاع</span>
                    </button>
                  </div>

                  {/* Inline rating drawer */}
                  {ratingOrderId === ord.orderId && (
                    <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/22 space-y-2">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRatingScore(n)}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                n <= ratingScore ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        placeholder="رأيك في جودة الوجبة وسرعة توصيل المطعم"
                        className="w-full min-h-[38px] px-2.5 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none focus:border-[#68005F]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await submitBzOrderReview(ord.orderId, {
                                rating: ratingScore,
                                comment: ratingComment,
                              });
                              setRatingOrderId(null);
                              await onReload();
                              onToast('شكراً لك — تم حفظ التقييم.');
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'تعذر حفظ التقييم.');
                            }
                          }}
                          className="min-h-[36px] px-3 rounded-lg basit-glass-btn-primary text-white text-xs font-black cursor-pointer"
                        >
                          حفظ التقييم
                        </button>
                        <button
                          type="button"
                          onClick={() => setRatingOrderId(null)}
                          className="min-h-[36px] px-3 rounded-lg bg-white border border-[#D000A8]/25 text-[#111111] text-xs font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inline dispute drawer */}
                  {disputeOrderId === ord.orderId && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 space-y-2">
                      <input
                        type="text"
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        placeholder="سبب الشكوى أو النزاع"
                        className="w-full min-h-[38px] px-2.5 rounded-lg bg-white border border-rose-300 text-[#111111] placeholder:text-[#4A4A4A] text-xs font-bold focus:outline-none"
                      />
                      <input
                        type="text"
                        value={disputeDetails}
                        onChange={(e) => setDisputeDetails(e.target.value)}
                        placeholder="تفاصيل إضافية (نقص صنف، تأخير، فرق مبلغ...)"
                        className="w-full min-h-[38px] px-2.5 rounded-lg bg-white border border-rose-300 text-[#111111] placeholder:text-[#4A4A4A] text-xs focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await openBzDispute({
                                orderId: ord.orderId,
                                reason: disputeReason,
                                details: disputeDetails,
                              });
                              setDisputeOrderId(null);
                              await onReload();
                              onToast('تم فتح النزاع وتوجيهه للمراجعة.');
                            } catch (err) {
                              onToast(err instanceof Error ? err.message : 'تعذر فتح النزاع.');
                            }
                          }}
                          className="min-h-[36px] px-3 rounded-lg bg-rose-600 text-white text-xs font-black cursor-pointer"
                        >
                          إرسال النزاع
                        </button>
                        <button
                          type="button"
                          onClick={() => setDisputeOrderId(null)}
                          className="min-h-[36px] px-3 rounded-lg bg-white border border-rose-300 text-rose-800 text-xs font-bold cursor-pointer"
                        >
                          إغلاق
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
