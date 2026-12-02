export type SpiceLevel = 'Mild' | 'Medium' | 'Lahori Spicy' | 'Not Applicable';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'easypaisa' | 'jazzcash';

export type OrderStatus =
  | 'order_received'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending_cod' | 'pending_verification' | 'paid' | 'failed' | 'refunded';

export interface DishVariation {
  id: string;
  label: string;
  pricePkr: number;
  portionWeight?: string;
}

export interface DishAddon {
  id: string;
  label: string;
  pricePkr: number;
}

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  slug: string;
  name: string;
  description: string;
  basePricePkr: number;
  portionLabel: string;
  ingredients: string[];
  spiceLevel: SpiceLevel;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  variations: DishVariation[];
  addons: DishAddon[];
}

export interface CartItem {
  cartKey: string;
  menuItemId: number;
  name: string;
  imageUrl: string;
  variationId: string;
  variationLabel: string;
  spicePreference: string;
  addons: DishAddon[];
  unitPricePkr: number;
  quantity: number;
  notes: string;
}

export interface DeliveryArea {
  id: number;
  name: string;
  deliveryFeePkr: number;
  minOrderPkr: number;
  estimatedMins: string;
  isActive: boolean;
}

export interface DiscountPreview {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  discountPkr: number;
  description: string;
}

export interface BrandConfig {
  isTemporaryBrand: boolean;
  name: string;
  shortMark: string;
  urduTitle: string;
  tagline: string;
  city: string;
  country: string;
  address: string;
  mapEmbedNote: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappRaw: string;
  email: string;
  openingHours: {
    days: string;
    hours: string;
    fridayNote: string;
  };
  social: {
    instagram: string;
    facebook: string;
  };
  currency: 'PKR';
  timezone: 'Asia/Karachi';
  taxRatePercent: number;
  paymentMethods: {
    id: PaymentMethod;
    label: string;
    description: string;
    enabled: boolean;
    requiresVerification: boolean;
    instructions?: string;
  }[];
  legalEntityPlaceholder: string;
}

export interface OrderLineItem {
  menuItemId: number;
  itemName: string;
  variationLabel: string;
  spicePreference: string;
  addons: DishAddon[];
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
  notes?: string;
}

export interface OrderRecord {
  id: number;
  orderRef: string;
  trackingToken: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAreaName?: string;
  deliveryAddress?: string;
  instructions?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotalPkr: number;
  deliveryFeePkr: number;
  discountPkr: number;
  taxPkr: number;
  totalPkr: number;
  promoCode?: string;
  estimatedTimeText?: string;
  items: OrderLineItem[];
  createdAt: string;
  updatedAt: string;
}
