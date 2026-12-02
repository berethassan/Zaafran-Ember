import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BrandConfig,
  DeliveryArea,
  DiscountPreview,
  MenuCategory,
  MenuItem,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../types/restaurant';
import {
  DEFAULT_BRAND_CONFIG,
  normalizePakistaniPhone,
  validatePakistaniPhone,
} from '../config/brandConfig';
import {
  INITIAL_CATEGORIES,
  INITIAL_DELIVERY_AREAS,
  INITIAL_MENU_ITEMS,
} from '../data/catalogData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface DiscountDoc {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrderPkr: number;
  description: string;
  isActive: boolean;
  expiresAt?: string;
}

export interface InquiryRecord {
  id: string;
  type: 'contact' | 'catering';
  name: string;
  phone: string;
  email?: string;
  eventDate?: string;
  guestCount?: string;
  message: string;
  status: 'new' | 'reviewed' | 'responded';
  createdAt: string;
}

export interface SavedAddressRecord {
  id: string;
  label: string;
  areaId: number;
  areaName: string;
  streetDetails: string;
  instructions?: string;
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function randomHex(byteCount: number): string {
  const arr = new Uint8Array(byteCount);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateOrderRef(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = randomHex(2).toUpperCase();
  return `ZE-${yy}${mm}${dd}-${rand}`;
}

export async function fetchStorefrontFromFirestore(): Promise<{
  brand: BrandConfig;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  deliveryAreas: DeliveryArea[];
  hasDatabaseCatalog: boolean;
}> {
  let brand = DEFAULT_BRAND_CONFIG;
  let categories = INITIAL_CATEGORIES;
  let menuItems = INITIAL_MENU_ITEMS;
  let deliveryAreas = INITIAL_DELIVERY_AREAS;
  let hasDatabaseCatalog = false;

  try {
    const brandSnap = await getDoc(doc(db, 'siteSettings', 'brand'));
    if (brandSnap.exists()) {
      const data = brandSnap.data();
      if (data?.brand) brand = { ...DEFAULT_BRAND_CONFIG, ...data.brand };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteSettings/brand');
  }

  try {
    const catSnap = await getDocs(collection(db, 'categories'));
    if (!catSnap.empty) {
      categories = catSnap.docs
        .map((d) => d.data() as MenuCategory)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }

  try {
    const itemSnap = await getDocs(collection(db, 'menuItems'));
    if (!itemSnap.empty) {
      menuItems = itemSnap.docs.map((d) => d.data() as MenuItem);
      hasDatabaseCatalog = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'menuItems');
  }

  try {
    const areaSnap = await getDocs(collection(db, 'deliveryAreas'));
    if (!areaSnap.empty) {
      deliveryAreas = areaSnap.docs
        .map((d) => d.data() as DeliveryArea)
        .sort((a, b) => a.id - b.id);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'deliveryAreas');
  }

  return { brand, categories, menuItems, deliveryAreas, hasDatabaseCatalog };
}

export async function seedDatabaseCatalog(): Promise<void> {
  const batch = writeBatch(db);

  INITIAL_CATEGORIES.forEach((cat) => {
    batch.set(doc(db, 'categories', String(cat.id)), {
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      updatedAt: serverTimestamp(),
    });
  });

  INITIAL_MENU_ITEMS.forEach((item) => {
    batch.set(doc(db, 'menuItems', String(item.id)), {
      ...item,
      updatedAt: serverTimestamp(),
    });
  });

  INITIAL_DELIVERY_AREAS.forEach((area) => {
    batch.set(doc(db, 'deliveryAreas', String(area.id)), area);
  });

  batch.set(doc(db, 'siteSettings', 'brand'), {
    key: 'brand',
    brand: DEFAULT_BRAND_CONFIG,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'discounts', 'LAHORE10'), {
    code: 'LAHORE10',
    type: 'percent',
    value: 10,
    minOrderPkr: 1500,
    description: '10% off orders PKR 1,500 and above',
    isActive: true,
    expiresAt: '2027-12-31',
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedCatalogBatch');
  }
}

export async function validateDiscountCode(
  rawCode: string,
  subtotalPkr: number
): Promise<DiscountPreview> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code || code.length < 2) {
    throw new Error('Please enter a valid promo code.');
  }

  const path = `discounts/${code}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'discounts', code));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    throw new Error('Discount code not found.');
  }

  const rule = snap.data() as DiscountDoc;
  if (!rule.isActive) {
    throw new Error('This discount code is currently inactive.');
  }
  if (rule.expiresAt && new Date(rule.expiresAt) < new Date()) {
    throw new Error('This discount code has expired.');
  }
  if (subtotalPkr < rule.minOrderPkr) {
    throw new Error(`Minimum order of PKR ${rule.minOrderPkr.toLocaleString('en-PK')} required.`);
  }

  const discountPkr =
    rule.type === 'percent'
      ? Math.round((subtotalPkr * rule.value) / 100)
      : Math.min(subtotalPkr, Math.round(rule.value));

  return {
    code: rule.code,
    type: rule.type,
    value: rule.value,
    discountPkr,
    description: rule.description,
  };
}

export async function placeVerifiedOrder(payload: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAreaId?: number;
  deliveryAddress?: string;
  instructions?: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  items: {
    menuItemId: number;
    variationId: string;
    spicePreference: string;
    addonIds: string[];
    quantity: number;
    notes?: string;
  }[];
}): Promise<OrderRecord & { trackingLookupHash: string }> {
  if (!payload.customerName.trim()) {
    throw new Error('Customer name is required.');
  }
  if (!validatePakistaniPhone(payload.customerPhone)) {
    throw new Error('Enter a valid Pakistani mobile number (03XX or +92).');
  }
  if (payload.items.length === 0) {
    throw new Error('Your order bag is empty.');
  }

  const storefront = await fetchStorefrontFromFirestore();
  const authoritativeMenu = storefront.menuItems;
  const authoritativeAreas = storefront.deliveryAreas;
  const brand = storefront.brand;

  const selectedMethod = brand.paymentMethods.find((m) => m.id === payload.paymentMethod);
  if (!selectedMethod || !selectedMethod.enabled) {
    throw new Error('Selected payment method is not currently enabled.');
  }

  // Recompute every item price strictly from catalog
  const verifiedLines: OrderLineItem[] = [];
  let subtotalPkr = 0;

  for (const reqItem of payload.items) {
    const dish = authoritativeMenu.find((m) => m.id === reqItem.menuItemId);
    if (!dish) throw new Error('One of your selected dishes is no longer on the menu.');
    if (!dish.isAvailable) throw new Error(`${dish.name} is currently marked sold out.`);

    const qty = Math.max(1, Math.min(50, Math.floor(reqItem.quantity)));
    const variation =
      dish.variations.find((v) => v.id === reqItem.variationId) ?? {
        id: 'standard',
        label: dish.portionLabel,
        pricePkr: dish.basePricePkr,
      };
    const addons = dish.addons.filter((a) => reqItem.addonIds.includes(a.id));
    const unitPricePkr = variation.pricePkr + addons.reduce((s, a) => s + a.pricePkr, 0);
    const lineTotalPkr = unitPricePkr * qty;
    subtotalPkr += lineTotalPkr;

    verifiedLines.push({
      menuItemId: dish.id,
      itemName: dish.name,
      variationLabel: variation.label,
      spicePreference: reqItem.spicePreference || 'Standard',
      addons,
      unitPricePkr,
      quantity: qty,
      lineTotalPkr,
      notes: (reqItem.notes || '').slice(0, 200),
    });
  }

  let deliveryFeePkr = 0;
  let deliveryAreaName = '';
  let estimatedTimeText = '30–40 mins';

  if (payload.fulfillmentType === 'delivery') {
    const area = authoritativeAreas.find((a) => a.id === payload.deliveryAreaId && a.isActive);
    if (!area) throw new Error('Please choose an active Lahore delivery zone.');
    if (subtotalPkr < area.minOrderPkr) {
      throw new Error(
        `Minimum order for ${area.name} is PKR ${area.minOrderPkr.toLocaleString('en-PK')}.`
      );
    }
    if (!payload.deliveryAddress || payload.deliveryAddress.trim().length < 4) {
      throw new Error('Please provide your street and house details.');
    }
    deliveryFeePkr = area.deliveryFeePkr;
    deliveryAreaName = area.name;
    estimatedTimeText = area.estimatedMins || '40–55 mins';
  }

  let discountPkr = 0;
  let verifiedPromoCode: string | undefined;
  if (payload.promoCode && payload.promoCode.trim()) {
    const promo = await validateDiscountCode(payload.promoCode, subtotalPkr);
    discountPkr = promo.discountPkr;
    verifiedPromoCode = promo.code;
  }

  const taxableBase = Math.max(0, subtotalPkr - discountPkr);
  const taxPkr =
    brand.taxRatePercent > 0 ? Math.round((taxableBase * brand.taxRatePercent) / 100) : 0;
  const totalPkr = taxableBase + deliveryFeePkr + taxPkr;

  const orderId = randomHex(12);
  const orderRef = generateOrderRef();
  const trackingToken = randomHex(16);
  const normalizedPhone = normalizePakistaniPhone(payload.customerPhone);
  const trackingLookupHash = await sha256Hex(`${orderRef}:${normalizedPhone}`);

  const initialPaymentStatus: PaymentStatus =
    payload.paymentMethod === 'cod' ? 'pending_cod' : 'pending_verification';
  const initialOrderStatus: OrderStatus = 'order_received';

  const currentUid = auth.currentUser?.emailVerified ? auth.currentUser.uid : null;

  const batch = writeBatch(db);
  const orderDocRef = doc(db, 'orders', orderId);
  const trackingDocRef = doc(db, 'orderTracking', trackingLookupHash);

  const orderPayload: Record<string, unknown> = {
    orderRef,
    trackingToken,
    trackingLookupHash,
    userId: currentUid,
    customerName: payload.customerName.trim().slice(0, 120),
    customerPhone: normalizedPhone.slice(0, 24),
    fulfillmentType: payload.fulfillmentType,
    paymentMethod: payload.paymentMethod,
    paymentStatus: initialPaymentStatus,
    orderStatus: initialOrderStatus,
    subtotalPkr,
    deliveryFeePkr,
    discountPkr,
    taxPkr,
    totalPkr,
    estimatedTimeText,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.customerEmail?.trim()) {
    orderPayload.customerEmail = payload.customerEmail.trim().slice(0, 160);
  }
  if (deliveryAreaName) orderPayload.deliveryAreaName = deliveryAreaName.slice(0, 120);
  if (payload.deliveryAddress?.trim()) {
    orderPayload.deliveryAddress = payload.deliveryAddress.trim().slice(0, 300);
  }
  if (payload.instructions?.trim()) {
    orderPayload.instructions = payload.instructions.trim().slice(0, 250);
  }
  if (verifiedPromoCode) orderPayload.promoCode = verifiedPromoCode;

  batch.set(orderDocRef, orderPayload);

  verifiedLines.forEach((line, idx) => {
    const itemDocRef = doc(db, 'orders', orderId, 'items', `item_${idx + 1}`);
    batch.set(itemDocRef, line);
  });

  const trackingPayload: Record<string, unknown> = {
    orderId,
    orderRef,
    trackingToken,
    fulfillmentType: payload.fulfillmentType,
    paymentMethod: payload.paymentMethod,
    paymentStatus: initialPaymentStatus,
    orderStatus: initialOrderStatus,
    subtotalPkr,
    deliveryFeePkr,
    discountPkr,
    taxPkr,
    totalPkr,
    estimatedTimeText,
    itemSummaries: verifiedLines.map((l) => ({
      itemName: l.itemName,
      variationLabel: l.variationLabel,
      quantity: l.quantity,
      lineTotalPkr: l.lineTotalPkr,
    })),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (deliveryAreaName) trackingPayload.deliveryAreaName = deliveryAreaName.slice(0, 120);

  batch.set(trackingDocRef, trackingPayload);

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
  }

  const nowIso = new Date().toISOString();
  return {
    id: Date.now(),
    orderRef,
    trackingToken,
    trackingLookupHash,
    customerName: payload.customerName.trim(),
    customerPhone: normalizedPhone,
    customerEmail: payload.customerEmail?.trim(),
    fulfillmentType: payload.fulfillmentType,
    deliveryAreaName: deliveryAreaName || undefined,
    deliveryAddress: payload.deliveryAddress?.trim(),
    instructions: payload.instructions?.trim(),
    paymentMethod: payload.paymentMethod,
    paymentStatus: initialPaymentStatus,
    orderStatus: initialOrderStatus,
    subtotalPkr,
    deliveryFeePkr,
    discountPkr,
    taxPkr,
    totalPkr,
    promoCode: verifiedPromoCode,
    estimatedTimeText,
    items: verifiedLines,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function lookupOrderTracking(params: {
  orderRef: string;
  phone?: string;
  lookupKey?: string;
  token?: string;
}): Promise<OrderRecord> {
  const refCode = params.orderRef.trim().toUpperCase();
  let key = params.lookupKey?.trim() || '';

  if (!key && params.phone) {
    const normalized = normalizePakistaniPhone(params.phone);
    key = await sha256Hex(`${refCode}:${normalized}`);
  }

  if (!key || !/^[a-zA-Z0-9_-]{16,128}$/.test(key)) {
    throw new Error('Provide your Order Reference and phone number to verify access.');
  }

  const path = `orderTracking/${key}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'orderTracking', key));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    throw new Error('No matching order found. Please check your Order Reference and phone number.');
  }

  const data = snap.data();
  if (data.orderRef !== refCode) {
    throw new Error('Order Reference does not match.');
  }
  if (params.token && data.trackingToken !== params.token) {
    throw new Error('Invalid tracking verification token.');
  }

  const items: OrderLineItem[] = Array.isArray(data.itemSummaries)
    ? data.itemSummaries.map((s: any) => ({
        menuItemId: 0,
        itemName: s.itemName,
        variationLabel: s.variationLabel || '',
        spicePreference: '',
        addons: [],
        unitPricePkr: 0,
        quantity: s.quantity,
        lineTotalPkr: s.lineTotalPkr,
      }))
    : [];

  return {
    id: 0,
    orderRef: data.orderRef,
    trackingToken: data.trackingToken,
    customerName: 'Verified Guest',
    customerPhone: 'Protected',
    fulfillmentType: data.fulfillmentType,
    deliveryAreaName: data.deliveryAreaName,
    paymentMethod: data.paymentMethod,
    paymentStatus: data.paymentStatus,
    orderStatus: data.orderStatus,
    subtotalPkr: data.subtotalPkr ?? data.totalPkr,
    deliveryFeePkr: data.deliveryFeePkr ?? 0,
    discountPkr: data.discountPkr ?? 0,
    taxPkr: data.taxPkr ?? 0,
    totalPkr: data.totalPkr,
    estimatedTimeText: data.estimatedTimeText,
    items,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export async function submitInquiryToFirestore(payload: {
  type: 'contact' | 'catering';
  name: string;
  phone: string;
  email?: string;
  eventDate?: string;
  guestCount?: string;
  message: string;
}): Promise<void> {
  const id = randomHex(10);
  const path = `inquiries/${id}`;
  const docPayload: Record<string, unknown> = {
    type: payload.type,
    name: payload.name.trim().slice(0, 120),
    phone: normalizePakistaniPhone(payload.phone).slice(0, 24),
    message: payload.message.trim().slice(0, 2000),
    status: 'new',
    createdAt: serverTimestamp(),
  };
  if (payload.email?.trim()) docPayload.email = payload.email.trim().slice(0, 160);
  if (payload.eventDate?.trim()) docPayload.eventDate = payload.eventDate.trim().slice(0, 30);
  if (payload.guestCount?.trim()) docPayload.guestCount = payload.guestCount.trim().slice(0, 40);

  try {
    await setDoc(doc(db, 'inquiries', id), docPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchCustomerOrders(uid: string): Promise<
  (OrderRecord & { docId: string; trackingLookupHash: string })[]
> {
  try {
    const q = query(collection(db, 'orders'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          docId: d.id,
          id: 0,
          orderRef: data.orderRef,
          trackingToken: data.trackingToken,
          trackingLookupHash: data.trackingLookupHash,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail,
          fulfillmentType: data.fulfillmentType,
          deliveryAreaName: data.deliveryAreaName,
          deliveryAddress: data.deliveryAddress,
          instructions: data.instructions,
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentStatus,
          orderStatus: data.orderStatus,
          subtotalPkr: data.subtotalPkr,
          deliveryFeePkr: data.deliveryFeePkr,
          discountPkr: data.discountPkr,
          taxPkr: data.taxPkr,
          totalPkr: data.totalPkr,
          promoCode: data.promoCode,
          estimatedTimeText: data.estimatedTimeText,
          items: [],
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function fetchUserAddresses(uid: string): Promise<SavedAddressRecord[]> {
  const path = `users/${uid}/addresses`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'addresses'));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SavedAddressRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveUserAddress(
  uid: string,
  addr: Omit<SavedAddressRecord, 'id'>
): Promise<void> {
  const id = randomHex(8);
  const path = `users/${uid}/addresses/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', id), {
      label: addr.label.trim().slice(0, 60),
      areaId: addr.areaId,
      areaName: addr.areaName.slice(0, 120),
      streetDetails: addr.streetDetails.trim().slice(0, 250),
      instructions: (addr.instructions || '').trim().slice(0, 200),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}/addresses/${addressId}`);
  }
}

// ==========================================
// ADMIN OPERATIONS (Role-Protected in Rules)
// ==========================================

export async function fetchAllOrdersForAdmin(): Promise<
  (OrderRecord & { docId: string; trackingLookupHash: string })[]
> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        docId: d.id,
        id: 0,
        orderRef: data.orderRef,
        trackingToken: data.trackingToken,
        trackingLookupHash: data.trackingLookupHash,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        fulfillmentType: data.fulfillmentType,
        deliveryAreaName: data.deliveryAreaName,
        deliveryAddress: data.deliveryAddress,
        instructions: data.instructions,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        orderStatus: data.orderStatus,
        subtotalPkr: data.subtotalPkr,
        deliveryFeePkr: data.deliveryFeePkr,
        discountPkr: data.discountPkr,
        taxPkr: data.taxPkr,
        totalPkr: data.totalPkr,
        promoCode: data.promoCode,
        estimatedTimeText: data.estimatedTimeText,
        items: [],
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function fetchOrderLineItems(orderDocId: string): Promise<OrderLineItem[]> {
  try {
    const snap = await getDocs(collection(db, 'orders', orderDocId, 'items'));
    return snap.docs.map((d) => d.data() as OrderLineItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `orders/${orderDocId}/items`);
  }
}

export async function adminUpdateOrderStatus(params: {
  orderDocId: string;
  trackingLookupHash: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
}): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', params.orderDocId), {
    orderStatus: params.orderStatus,
    paymentStatus: params.paymentStatus,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'orderTracking', params.trackingLookupHash), {
    orderStatus: params.orderStatus,
    paymentStatus: params.paymentStatus,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${params.orderDocId}`);
  }
}

export async function adminSaveCategory(cat: MenuCategory): Promise<void> {
  try {
    await setDoc(doc(db, 'categories', String(cat.id)), {
      ...cat,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `categories/${cat.id}`);
  }
}

export async function adminDeleteCategory(id: number): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', String(id)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
  }
}

export async function adminSaveMenuItem(item: MenuItem): Promise<void> {
  try {
    await setDoc(doc(db, 'menuItems', String(item.id)), {
      ...item,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `menuItems/${item.id}`);
  }
}

export async function adminDeleteMenuItem(id: number): Promise<void> {
  try {
    await deleteDoc(doc(db, 'menuItems', String(id)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `menuItems/${id}`);
  }
}

export async function adminSaveDeliveryArea(area: DeliveryArea): Promise<void> {
  try {
    await setDoc(doc(db, 'deliveryAreas', String(area.id)), area);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `deliveryAreas/${area.id}`);
  }
}

export async function adminDeleteDeliveryArea(id: number): Promise<void> {
  try {
    await deleteDoc(doc(db, 'deliveryAreas', String(id)));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `deliveryAreas/${id}`);
  }
}

export async function adminFetchDiscounts(): Promise<DiscountDoc[]> {
  try {
    const snap = await getDocs(collection(db, 'discounts'));
    return snap.docs.map((d) => d.data() as DiscountDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'discounts');
  }
}

export async function adminSaveDiscount(discount: DiscountDoc): Promise<void> {
  const code = discount.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  try {
    await setDoc(doc(db, 'discounts', code), {
      ...discount,
      code,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `discounts/${code}`);
  }
}

export async function adminDeleteDiscount(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'discounts', code));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `discounts/${code}`);
  }
}

export async function adminFetchInquiries(): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type,
        name: data.name,
        phone: data.phone,
        email: data.email,
        eventDate: data.eventDate,
        guestCount: data.guestCount,
        message: data.message,
        status: data.status,
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'inquiries');
  }
}

export async function adminUpdateInquiryStatus(
  id: string,
  status: 'new' | 'reviewed' | 'responded'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function adminSaveBrandSettings(brand: BrandConfig): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', 'brand'), {
      key: 'brand',
      brand,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteSettings/brand');
  }
}
