import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Database,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Percent,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Tag,
  Trash2,
  Upload,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../config/brandConfig';
import {
  BrandConfig,
  DeliveryArea,
  MenuCategory,
  MenuItem,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  SpiceLevel,
} from '../types/restaurant';
import {
  adminDeleteCategory,
  adminDeleteDeliveryArea,
  adminDeleteDiscount,
  adminDeleteMenuItem,
  adminFetchDiscounts,
  adminFetchInquiries,
  adminSaveBrandSettings,
  adminSaveCategory,
  adminSaveDeliveryArea,
  adminSaveDiscount,
  adminSaveMenuItem,
  adminUpdateInquiryStatus,
  adminUpdateOrderStatus,
  DiscountDoc,
  fetchAllOrdersForAdmin,
  fetchOrderLineItems,
  InquiryRecord,
  seedDatabaseCatalog,
} from '../services/firestoreService';
import { Button } from '../components/ui/Button';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'menu'
  | 'categories'
  | 'delivery'
  | 'discounts'
  | 'inquiries'
  | 'settings';

type AdminOrder = OrderRecord & { docId: string; trackingLookupHash: string };

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const AdminDashboardPage: React.FC = () => {
  const { user, authReady, isAdmin, signInWithGoogle, logout } = useAuth();
  const {
    brand,
    categories,
    menuItems,
    deliveryAreas,
    hasDatabaseCatalog,
    refreshStorefrontData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [discounts, setDiscounts] = useState<DiscountDoc[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Order detail drawer state
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<OrderLineItem[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Menu form state
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    categoryId: categories[0]?.id ?? 1,
    description: '',
    basePricePkr: 850,
    portionLabel: 'Single Serving',
    spiceLevel: 'Medium' as SpiceLevel,
    imageUrl: '',
    isAvailable: true,
    isFeatured: false,
    isBestseller: false,
  });

  // Category form state
  const [catForm, setCatForm] = useState({ name: '', description: '', sortOrder: 10 });

  // Delivery area form state
  const [areaForm, setAreaForm] = useState({
    name: '',
    deliveryFeePkr: 200,
    minOrderPkr: 800,
    estimatedMins: '45–60 mins',
  });

  // Discount form state
  const [discountForm, setDiscountForm] = useState<DiscountDoc>({
    code: '',
    type: 'percent',
    value: 10,
    minOrderPkr: 1000,
    description: '',
    isActive: true,
    expiresAt: '2027-12-31',
  });

  // Brand settings state
  const [brandForm, setBrandForm] = useState<BrandConfig>(brand);

  useEffect(() => {
    setBrandForm(brand);
  }, [brand]);

  const loadAdminWorkspace = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const [ordList, discList, inqList] = await Promise.all([
        fetchAllOrdersForAdmin(),
        adminFetchDiscounts(),
        adminFetchInquiries(),
      ]);
      setOrders(ordList);
      setDiscounts(discList);
      setInquiries(inqList);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load admin records.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAdminWorkspace();
  }, [isAdmin, loadAdminWorkspace]);

  const metrics = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter((o) => o.createdAt.startsWith(todayPrefix));
    const pendingOrders = orders.filter((o) =>
      ['order_received', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(
        o.orderStatus
      )
    );
    const completedOrders = orders.filter((o) => o.orderStatus === 'delivered');
    const revenuePkr = orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPkr, 0);

    return {
      total: orders.length,
      today: todayOrders.length,
      pending: pendingOrders.length,
      completed: completedOrders.length,
      revenuePkr,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.orderStatus !== orderStatusFilter) return false;
      if (q) {
        return (
          o.orderRef.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleSeedDatabase = async () => {
    setErrorMsg(null);
    setNotice(null);
    try {
      await seedDatabaseCatalog();
      await refreshStorefrontData();
      await loadAdminWorkspace();
      setNotice('Default Pakistani menu, Lahore delivery zones, brand settings, and promo code LAHORE10 initialized in Firestore.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to initialize database catalog.');
    }
  };

  const handleOpenOrder = async (ord: AdminOrder) => {
    setSelectedOrder(ord);
    try {
      const items = await fetchOrderLineItems(ord.docId);
      setSelectedOrderItems(items);
    } catch {
      setSelectedOrderItems([]);
    }
  };

  const handleUpdateOrder = async (
    ord: AdminOrder,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await adminUpdateOrderStatus({
        orderDocId: ord.docId,
        trackingLookupHash: ord.trackingLookupHash,
        orderStatus,
        paymentStatus,
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.docId === ord.docId ? { ...o, orderStatus, paymentStatus } : o
        )
      );
      if (selectedOrder?.docId === ord.docId) {
        setSelectedOrder({ ...selectedOrder, orderStatus, paymentStatus });
      }
      setNotice(`Updated ${ord.orderRef} status.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update order status.');
    }
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cat = categories.find((c) => c.id === dishForm.categoryId) ?? categories[0];
    const id = editingDish ? editingDish.id : Date.now();
    const slug = dishForm.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const payload: MenuItem = {
      id,
      categoryId: cat.id,
      categorySlug: cat.slug,
      categoryName: cat.name,
      slug: slug || `dish-${id}`,
      name: dishForm.name.trim(),
      description: dishForm.description.trim(),
      basePricePkr: Number(dishForm.basePricePkr),
      portionLabel: dishForm.portionLabel.trim() || 'Standard',
      ingredients: editingDish?.ingredients ?? [],
      spiceLevel: dishForm.spiceLevel,
      imageUrl: dishForm.imageUrl.trim() || menuItems[0]?.imageUrl || '',
      isAvailable: dishForm.isAvailable,
      isFeatured: dishForm.isFeatured,
      isBestseller: dishForm.isBestseller,
      variations: editingDish?.variations?.length
        ? editingDish.variations.map((v, i) =>
            i === 0 ? { ...v, pricePkr: Number(dishForm.basePricePkr) } : v
          )
        : [{ id: 'standard', label: dishForm.portionLabel.trim() || 'Standard', pricePkr: Number(dishForm.basePricePkr) }],
      addons: editingDish?.addons ?? [],
    };

    try {
      await adminSaveMenuItem(payload);
      await refreshStorefrontData();
      setEditingDish(null);
      setDishForm({
        name: '',
        categoryId: categories[0]?.id ?? 1,
        description: '',
        basePricePkr: 850,
        portionLabel: 'Single Serving',
        spiceLevel: 'Medium',
        imageUrl: '',
        isAvailable: true,
        isFeatured: false,
        isBestseller: false,
      });
      setNotice(`Saved dish "${payload.name}".`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save dish.');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#635951]">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#FAF7F2] py-20">
        <div className="mx-auto max-w-md border border-[#E4DDD2] bg-white p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#B84A24]" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#1C1714]">
            Admin Dashboard Sign-In
          </h1>
          <p className="mt-2 text-sm text-[#635951]">
            Sign in with an authorized administrator Google account to manage orders, menu items, Lahore delivery zones, and restaurant settings.
          </p>
          <Button
            type="button"
            variant="primary"
            fullWidth
            className="mt-6"
            onClick={() => void signInWithGoogle()}
          >
            Sign In with Google
          </Button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-[#FAF7F2] py-20">
        <div className="mx-auto max-w-md border border-[#B84A24] bg-white p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#B84A24]" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#1C1714]">
            Admin Authorization Required
          </h1>
          <p className="mt-2 text-sm text-[#635951]">
            Signed in as <strong>{user.email}</strong>, which does not have administrator permissions.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button type="button" variant="outline" onClick={() => void logout()}>
              Sign Out
            </Button>
            <Link to="/">
              <Button type="button" variant="primary">
                Return Storefront
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const NAV_ITEMS: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
    { key: 'menu', label: `Menu (${menuItems.length})`, icon: Utensils },
    { key: 'categories', label: 'Categories', icon: Tag },
    { key: 'delivery', label: 'Delivery Zones', icon: MapPin },
    { key: 'discounts', label: 'Discounts', icon: Percent },
    { key: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { key: 'settings', label: 'Brand & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F1EA]">
      <div className="border-b border-[#E4DDD2] bg-[#161311] text-[#FAF7F2]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <span className="text-xs font-semibold tracking-wider text-[#E0A43B] uppercase">
              Restaurant Operations Console
            </span>
            <h1 className="font-display text-xl font-semibold">{brand.name} · Admin</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void loadAdminWorkspace()}
              className="inline-flex items-center gap-1.5 border border-[#332B26] px-3 py-1.5 text-xs text-[#FAF7F2] hover:border-[#E0A43B] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <Link
              to="/"
              className="border border-[#332B26] px-3 py-1.5 text-xs text-[#FAF7F2] hover:border-[#E0A43B]"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 bg-[#B84A24] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 border border-[#E4DDD2] bg-white p-2 lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#161311] text-[#FAF7F2]'
                      : 'text-[#1C1714] hover:bg-[#F1ECE3]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <div className="space-y-6 lg:col-span-9">
          {!hasDatabaseCatalog && (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#C88A2E] bg-[#C88A2E]/10 p-4">
              <div className="text-sm text-[#1C1714]">
                <strong>Database Catalog Not Initialized Yet:</strong> Populate Firestore with the default Pakistani menu, Lahore delivery zones, brand settings, and promo code <code className="font-mono">LAHORE10</code> so edits persist immediately.
              </div>
              <Button type="button" variant="primary" size="sm" onClick={handleSeedDatabase}>
                <Database className="h-4 w-4" />
                <span>Seed Default Catalog</span>
              </Button>
            </div>
          )}

          {notice && (
            <div className="flex items-center gap-2 border border-[#4A5942] bg-[#4A5942]/10 p-3.5 text-sm text-[#1C1714]">
              <CheckCircle2 className="h-4 w-4 text-[#4A5942]" />
              <span>{notice}</span>
            </div>
          )}

          {errorMsg && (
            <div className="border border-[#B84A24] bg-[#B84A24]/10 p-3.5 text-sm text-[#9A3B1A]">
              {errorMsg}
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: 'Total Orders', value: metrics.total },
                  { label: "Today's Orders", value: metrics.today },
                  { label: 'Active Queue', value: metrics.pending },
                  { label: 'Completed', value: metrics.completed },
                  { label: 'Total Revenue', value: formatPkr(metrics.revenuePkr) },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-[#E4DDD2] bg-white p-4">
                    <span className="text-xs text-[#635951]">{kpi.label}</span>
                    <p className="mt-1 font-mono text-xl font-bold text-[#1C1714] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-[#E4DDD2] bg-white p-6">
                <h2 className="font-display text-xl font-semibold text-[#1C1714]">Recent Orders</h2>
                {loadingData ? (
                  <p className="mt-4 text-sm text-[#635951]">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <p className="mt-4 text-sm text-[#635951]">No orders placed yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E4DDD2] text-xs text-[#635951] uppercase">
                        <tr>
                          <th className="py-2 pr-4">Ref</th>
                          <th className="py-2 pr-4">Guest</th>
                          <th className="py-2 pr-4">Type</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4DDD2]">
                        {orders.slice(0, 8).map((ord) => (
                          <tr key={ord.docId} className="hover:bg-[#FAF7F2]">
                            <td className="py-3 pr-4 font-mono text-xs font-semibold">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('orders');
                                  void handleOpenOrder(ord);
                                }}
                                className="text-[#B84A24] hover:underline cursor-pointer"
                              >
                                {ord.orderRef}
                              </button>
                            </td>
                            <td className="py-3 pr-4">
                              {ord.customerName}
                              <span className="block text-xs text-[#635951]">{ord.customerPhone}</span>
                            </td>
                            <td className="py-3 pr-4 capitalize">{ord.fulfillmentType}</td>
                            <td className="py-3 pr-4 text-xs uppercase">
                              {ord.orderStatus.replace(/_/g, ' ')}
                            </td>
                            <td className="py-3 text-right font-mono font-semibold tabular-nums">
                              {formatPkr(ord.totalPkr)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-3 border border-[#E4DDD2] bg-white p-4">
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search reference, name, or phone..."
                  className="min-w-[220px] flex-1 border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                >
                  <option value="all">All Statuses</option>
                  <option value="order_received">Order Received</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="preparing">Preparing</option>
                  <option value="ready_for_pickup">Ready for Pickup</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="border border-[#E4DDD2] bg-white p-4 lg:col-span-7">
                  {filteredOrders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#635951]">No matching orders.</p>
                  ) : (
                    <ul className="divide-y divide-[#E4DDD2]">
                      {filteredOrders.map((ord) => (
                        <li key={ord.docId}>
                          <button
                            type="button"
                            onClick={() => void handleOpenOrder(ord)}
                            className={`flex w-full items-center justify-between gap-3 py-3.5 px-2 text-left hover:bg-[#FAF7F2] cursor-pointer ${
                              selectedOrder?.docId === ord.docId ? 'bg-[#F1ECE3]' : ''
                            }`}
                          >
                            <div>
                              <span className="font-mono text-xs font-bold text-[#1C1714]">
                                {ord.orderRef}
                              </span>
                              <span className="ml-2 text-xs text-[#9A3B1A] uppercase">
                                {ord.orderStatus.replace(/_/g, ' ')}
                              </span>
                              <p className="text-sm font-medium text-[#1C1714]">
                                {ord.customerName} · {ord.customerPhone}
                              </p>
                            </div>
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {formatPkr(ord.totalPkr)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border border-[#E4DDD2] bg-white p-5 lg:col-span-5">
                  {!selectedOrder ? (
                    <p className="py-12 text-center text-sm text-[#635951]">
                      Select an order to inspect items and update status.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <div className="border-b border-[#E4DDD2] pb-3">
                        <span className="font-mono text-xs text-[#635951]">
                          {selectedOrder.orderRef}
                        </span>
                        <h3 className="font-display text-xl font-semibold">
                          {selectedOrder.customerName}
                        </h3>
                        <p className="text-xs text-[#635951]">{selectedOrder.customerPhone}</p>
                        {selectedOrder.deliveryAddress && (
                          <p className="mt-1 text-xs text-[#1C1714]">
                            {selectedOrder.deliveryAreaName}: {selectedOrder.deliveryAddress}
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-[#635951] uppercase">Items</h4>
                        <ul className="mt-2 space-y-1.5 text-sm">
                          {selectedOrderItems.map((it, i) => (
                            <li key={i} className="flex justify-between">
                              <span>
                                {it.quantity} × {it.itemName} ({it.variationLabel})
                              </span>
                              <span className="font-mono tabular-nums">
                                {formatPkr(it.lineTotalPkr)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-3 border-t border-[#E4DDD2] pt-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase">Order Status</label>
                          <select
                            value={selectedOrder.orderStatus}
                            onChange={(e) =>
                              void handleUpdateOrder(
                                selectedOrder,
                                e.target.value as OrderStatus,
                                selectedOrder.paymentStatus
                              )
                            }
                            className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                          >
                            <option value="order_received">Order Received</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="preparing">Preparing</option>
                            <option value="ready_for_pickup">Ready for Pickup</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold uppercase">Payment Status</label>
                          <select
                            value={selectedOrder.paymentStatus}
                            onChange={(e) =>
                              void handleUpdateOrder(
                                selectedOrder,
                                selectedOrder.orderStatus,
                                e.target.value as PaymentStatus
                              )
                            }
                            className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                          >
                            <option value="pending_cod">Pending COD</option>
                            <option value="pending_verification">Pending Verification</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. MENU CRUD */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveDish} className="space-y-4 border border-[#E4DDD2] bg-white p-6">
                <h2 className="font-display text-xl font-semibold text-[#1C1714]">
                  {editingDish ? `Edit Dish: ${editingDish.name}` : 'Add New Menu Dish'}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase">Dish Name *</label>
                    <input
                      type="text"
                      required
                      value={dishForm.name}
                      onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase">Category *</label>
                    <select
                      value={dishForm.categoryId}
                      onChange={(e) => setDishForm({ ...dishForm, categoryId: Number(e.target.value) })}
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase">Base Price (PKR) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={dishForm.basePricePkr}
                      onChange={(e) => setDishForm({ ...dishForm, basePricePkr: Number(e.target.value) })}
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase">Portion Label</label>
                    <input
                      type="text"
                      value={dishForm.portionLabel}
                      onChange={(e) => setDishForm({ ...dishForm, portionLabel: e.target.value })}
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase">Spice Level</label>
                    <select
                      value={dishForm.spiceLevel}
                      onChange={(e) => setDishForm({ ...dishForm, spiceLevel: e.target.value as SpiceLevel })}
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    >
                      <option value="Mild">Mild</option>
                      <option value="Medium">Medium</option>
                      <option value="Lahori Spicy">Lahori Spicy</option>
                      <option value="Not Applicable">Not Applicable</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase">Description</label>
                  <textarea
                    rows={2}
                    value={dishForm.description}
                    onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase">Image URL</label>
                    <input
                      type="text"
                      value={dishForm.imageUrl}
                      onChange={(e) => setDishForm({ ...dishForm, imageUrl: e.target.value })}
                      placeholder="/src/assets/images/..."
                      className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase">Or Upload Image File</label>
                    <label className="mt-1 flex min-h-[38px] items-center gap-2 border border-dashed border-[#635951] px-3 py-1.5 text-xs cursor-pointer hover:bg-[#FAF7F2]">
                      <Upload className="h-4 w-4" />
                      <span>Choose Dish Image (Auto-Compressed)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await compressImageToDataUrl(file);
                            setDishForm((prev) => ({ ...prev, imageUrl: url }));
                          } catch (err: any) {
                            setErrorMsg(err?.message || 'Image compression failed.');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dishForm.isAvailable}
                      onChange={(e) => setDishForm({ ...dishForm, isAvailable: e.target.checked })}
                    />
                    <span>Available</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dishForm.isFeatured}
                      onChange={(e) => setDishForm({ ...dishForm, isFeatured: e.target.checked })}
                    />
                    <span>Featured on Home</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={dishForm.isBestseller}
                      onChange={(e) => setDishForm({ ...dishForm, isBestseller: e.target.checked })}
                    />
                    <span>House Favorite</span>
                  </label>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" variant="primary" size="sm">
                    <Plus className="h-4 w-4" />
                    <span>{editingDish ? 'Update Dish' : 'Add Dish'}</span>
                  </Button>
                  {editingDish && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingDish(null)}
                    >
                      Cancel Edit
                    </Button>
                  )}
                </div>
              </form>

              <div className="border border-[#E4DDD2] bg-white p-6">
                <h3 className="font-display text-lg font-semibold">Current Dishes</h3>
                <ul className="mt-4 divide-y divide-[#E4DDD2]">
                  {menuItems.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-[#1C1714]">
                          {item.name}{' '}
                          {!item.isAvailable && (
                            <span className="ml-2 text-xs text-[#B84A24]">(Sold Out)</span>
                          )}
                        </p>
                        <p className="text-xs text-[#635951]">
                          {item.categoryName} · {formatPkr(item.basePricePkr)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminSaveMenuItem({ ...item, isAvailable: !item.isAvailable });
                            await refreshStorefrontData();
                          }}
                          className="border border-[#E4DDD2] px-3 py-1 text-xs hover:border-[#161311] cursor-pointer"
                        >
                          {item.isAvailable ? 'Mark Sold Out' : 'Mark Available'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDish(item);
                            setDishForm({
                              name: item.name,
                              categoryId: item.categoryId,
                              description: item.description,
                              basePricePkr: item.basePricePkr,
                              portionLabel: item.portionLabel,
                              spiceLevel: item.spiceLevel,
                              imageUrl: item.imageUrl,
                              isAvailable: item.isAvailable,
                              isFeatured: item.isFeatured,
                              isBestseller: item.isBestseller,
                            });
                          }}
                          className="border border-[#E4DDD2] px-3 py-1 text-xs hover:border-[#161311] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={async () => {
                            await adminDeleteMenuItem(item.id);
                            await refreshStorefrontData();
                          }}
                          className="p-1.5 text-[#635951] hover:text-[#B84A24] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 4. CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const id = Date.now();
                  const slug = catForm.name
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-');
                  const newCat: MenuCategory = {
                    id,
                    slug,
                    name: catForm.name.trim(),
                    description: catForm.description.trim(),
                    sortOrder: Number(catForm.sortOrder),
                    isActive: true,
                  };
                  await adminSaveCategory(newCat);
                  await refreshStorefrontData();
                  setCatForm({ name: '', description: '', sortOrder: 10 });
                }}
                className="grid gap-4 border border-[#E4DDD2] bg-white p-6 sm:grid-cols-4 sm:items-end"
              >
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold uppercase">Name</label>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase">Description</label>
                  <input
                    type="text"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Add Category
                </Button>
              </form>

              <div className="border border-[#E4DDD2] bg-white p-6">
                <ul className="divide-y divide-[#E4DDD2]">
                  {categories.map((c) => (
                    <li key={c.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-semibold">{c.name}</p>
                        <p className="text-xs text-[#635951]">{c.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteCategory(c.id);
                          await refreshStorefrontData();
                        }}
                        className="p-1.5 text-[#635951] hover:text-[#B84A24] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 5. DELIVERY ZONES */}
          {activeTab === 'delivery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const zone: DeliveryArea = {
                    id: Date.now(),
                    name: areaForm.name.trim(),
                    deliveryFeePkr: Number(areaForm.deliveryFeePkr),
                    minOrderPkr: Number(areaForm.minOrderPkr),
                    estimatedMins: areaForm.estimatedMins.trim(),
                    isActive: true,
                  };
                  await adminSaveDeliveryArea(zone);
                  await refreshStorefrontData();
                  setAreaForm({ name: '', deliveryFeePkr: 200, minOrderPkr: 800, estimatedMins: '45–60 mins' });
                }}
                className="grid gap-4 border border-[#E4DDD2] bg-white p-6 sm:grid-cols-4 sm:items-end"
              >
                <div>
                  <label className="block text-xs font-semibold uppercase">Lahore Locality *</label>
                  <input
                    type="text"
                    required
                    value={areaForm.name}
                    onChange={(e) => setAreaForm({ ...areaForm, name: e.target.value })}
                    placeholder="e.g. Wapda Town"
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Fee (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={areaForm.deliveryFeePkr}
                    onChange={(e) => setAreaForm({ ...areaForm, deliveryFeePkr: Number(e.target.value) })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Min Order (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={areaForm.minOrderPkr}
                    onChange={(e) => setAreaForm({ ...areaForm, minOrderPkr: Number(e.target.value) })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Add Zone
                </Button>
              </form>

              <div className="border border-[#E4DDD2] bg-white p-6">
                <ul className="divide-y divide-[#E4DDD2]">
                  {deliveryAreas.map((area) => (
                    <li key={area.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-semibold">{area.name}</p>
                        <p className="text-xs text-[#635951]">
                          Fee: {formatPkr(area.deliveryFeePkr)} · Min: {formatPkr(area.minOrderPkr)} ·{' '}
                          {area.estimatedMins}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDeliveryArea(area.id);
                          await refreshStorefrontData();
                        }}
                        className="p-1.5 text-[#635951] hover:text-[#B84A24] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 6. DISCOUNTS */}
          {activeTab === 'discounts' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminSaveDiscount(discountForm);
                  await loadAdminWorkspace();
                  setDiscountForm({
                    code: '',
                    type: 'percent',
                    value: 10,
                    minOrderPkr: 1000,
                    description: '',
                    isActive: true,
                    expiresAt: '2027-12-31',
                  });
                }}
                className="grid gap-4 border border-[#E4DDD2] bg-white p-6 sm:grid-cols-5 sm:items-end"
              >
                <div>
                  <label className="block text-xs font-semibold uppercase">Code *</label>
                  <input
                    type="text"
                    required
                    value={discountForm.code}
                    onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value.toUpperCase() })}
                    placeholder="LAHORE10"
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 font-mono text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Type</label>
                  <select
                    value={discountForm.type}
                    onChange={(e) => setDiscountForm({ ...discountForm, type: e.target.value as 'percent' | 'fixed' })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed (PKR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Value</label>
                  <input
                    type="number"
                    min={1}
                    value={discountForm.value}
                    onChange={(e) => setDiscountForm({ ...discountForm, value: Number(e.target.value) })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Min PKR</label>
                  <input
                    type="number"
                    min={0}
                    value={discountForm.minOrderPkr}
                    onChange={(e) => setDiscountForm({ ...discountForm, minOrderPkr: Number(e.target.value) })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Save Code
                </Button>
              </form>

              <div className="border border-[#E4DDD2] bg-white p-6">
                <ul className="divide-y divide-[#E4DDD2]">
                  {discounts.map((d) => (
                    <li key={d.code} className="flex items-center justify-between py-3">
                      <div>
                        <span className="font-mono text-sm font-bold">{d.code}</span>
                        <span className="ml-3 text-xs text-[#635951]">
                          {d.type === 'percent' ? `${d.value}% off` : `${formatPkr(d.value)} off`} · Min{' '}
                          {formatPkr(d.minOrderPkr)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDiscount(d.code);
                          await loadAdminWorkspace();
                        }}
                        className="p-1.5 text-[#635951] hover:text-[#B84A24] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 7. INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="border border-[#E4DDD2] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#1C1714]">
                Contact &amp; Catering Inquiries
              </h2>
              {inquiries.length === 0 ? (
                <p className="mt-4 text-sm text-[#635951]">No inquiries received yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-[#E4DDD2]">
                  {inquiries.map((inq) => (
                    <li key={inq.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                      <div className="max-w-xl">
                        <span className="text-xs font-semibold text-[#9A3B1A] uppercase">
                          {inq.type} · {inq.status}
                        </span>
                        <p className="mt-1 text-sm font-semibold text-[#1C1714]">
                          {inq.name} ({inq.phone})
                        </p>
                        {(inq.eventDate || inq.guestCount) && (
                          <p className="text-xs text-[#635951]">
                            {inq.eventDate} {inq.guestCount ? `· ${inq.guestCount}` : ''}
                          </p>
                        )}
                        <p className="mt-1 text-sm text-[#635951]">{inq.message}</p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          const status = e.target.value as 'new' | 'reviewed' | 'responded';
                          await adminUpdateInquiryStatus(inq.id, status);
                          await loadAdminWorkspace();
                        }}
                        className="border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-1.5 text-xs"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="responded">Responded</option>
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* 8. BRAND & SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminSaveBrandSettings(brandForm);
                await refreshStorefrontData();
                setNotice('Restaurant brand & storefront settings updated.');
              }}
              className="space-y-5 border border-[#E4DDD2] bg-white p-6"
            >
              <h2 className="font-display text-xl font-semibold text-[#1C1714]">
                Centralized Brand, Contact &amp; Payment Settings
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase">Restaurant Name</label>
                  <input
                    type="text"
                    value={brandForm.name}
                    onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Tagline</label>
                  <input
                    type="text"
                    value={brandForm.tagline}
                    onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase">Lahore Address</label>
                <input
                  type="text"
                  value={brandForm.address}
                  onChange={(e) => setBrandForm({ ...brandForm, address: e.target.value })}
                  className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase">Display Phone</label>
                  <input
                    type="text"
                    value={brandForm.phoneDisplay}
                    onChange={(e) => setBrandForm({ ...brandForm, phoneDisplay: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">WhatsApp (923XX...)</label>
                  <input
                    type="text"
                    value={brandForm.whatsappRaw}
                    onChange={(e) => setBrandForm({ ...brandForm, whatsappRaw: e.target.value })}
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Tax Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={brandForm.taxRatePercent}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, taxRatePercent: Number(e.target.value) })
                    }
                    className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase">Opening Hours</label>
                <input
                  type="text"
                  value={brandForm.openingHours.hours}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      openingHours: { ...brandForm.openingHours, hours: e.target.value },
                    })
                  }
                  className="mt-1 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!brandForm.isTemporaryBrand}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, isTemporaryBrand: !e.target.checked })
                  }
                />
                <span>Mark brand identity as finalized (hides temporary placeholder badge in footer)</span>
              </label>

              <Button type="submit" variant="primary" size="sm">
                Save Storefront Configuration
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
