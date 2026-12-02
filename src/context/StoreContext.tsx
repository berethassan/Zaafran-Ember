import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BrandConfig,
  CartItem,
  DeliveryArea,
  DiscountPreview,
  DishAddon,
  MenuCategory,
  MenuItem,
} from '../types/restaurant';
import { DEFAULT_BRAND_CONFIG } from '../config/brandConfig';
import {
  INITIAL_CATEGORIES,
  INITIAL_DELIVERY_AREAS,
  INITIAL_MENU_ITEMS,
} from '../data/catalogData';
import { fetchStorefrontFromFirestore } from '../services/firestoreService';

interface StoreContextValue {
  brand: BrandConfig;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  deliveryAreas: DeliveryArea[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotalPkr: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  activeDishModal: MenuItem | null;
  openDishModal: (dish: MenuItem) => void;
  closeDishModal: () => void;
  addToCart: (params: {
    dish: MenuItem;
    variationId: string;
    spicePreference: string;
    addons: DishAddon[];
    quantity: number;
    notes: string;
  }) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  appliedDiscount: DiscountPreview | null;
  setAppliedDiscount: (discount: DiscountPreview | null) => void;
  hasDatabaseCatalog: boolean;
  toastMessage: string | null;
  refreshStorefrontData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'zaafran_ember_cart_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);
  const [categories, setCategories] = useState<MenuCategory[]>(INITIAL_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [deliveryAreas, setDeliveryAreas] = useState<DeliveryArea[]>(INITIAL_DELIVERY_AREAS);
  const [hasDatabaseCatalog, setHasDatabaseCatalog] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeDishModal, setActiveDishModal] = useState<MenuItem | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountPreview | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshStorefrontData = useCallback(async () => {
    try {
      const data = await fetchStorefrontFromFirestore();
      setBrand(data.brand);
      setCategories(data.categories);
      setMenuItems(data.menuItems);
      setDeliveryAreas(data.deliveryAreas);
      setHasDatabaseCatalog(data.hasDatabaseCatalog);
    } catch {
      // Keep default catalog if offline or uninitialized
    }
  }, []);

  useEffect(() => {
    void refreshStorefrontData();
  }, [refreshStorefrontData]);

  const openDishModal = (dish: MenuItem) => setActiveDishModal(dish);
  const closeDishModal = () => setActiveDishModal(null);

  const addToCart: StoreContextValue['addToCart'] = ({
    dish,
    variationId,
    spicePreference,
    addons,
    quantity,
    notes,
  }) => {
    const variation =
      dish.variations.find((v) => v.id === variationId) ?? {
        id: 'standard',
        label: dish.portionLabel,
        pricePkr: dish.basePricePkr,
      };
    const addonsTotal = addons.reduce((sum, a) => sum + a.pricePkr, 0);
    const unitPricePkr = variation.pricePkr + addonsTotal;
    const addonKey = addons
      .map((a) => a.id)
      .sort()
      .join('+');
    const cartKey = `${dish.id}__${variation.id}__${spicePreference}__${addonKey}__${notes.trim()}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          menuItemId: dish.id,
          name: dish.name,
          imageUrl: dish.imageUrl,
          variationId: variation.id,
          variationLabel: variation.label,
          spicePreference,
          addons,
          unitPricePkr,
          quantity,
          notes: notes.trim(),
        },
      ];
    });
    setActiveDishModal(null);
    setToastMessage(`Added ${quantity} × ${dish.name} to your bag`);
    setIsCartOpen(true);
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedDiscount(null);
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotalPkr = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        brand,
        categories,
        menuItems,
        deliveryAreas,
        cart,
        cartCount,
        cartSubtotalPkr,
        isCartOpen,
        setIsCartOpen,
        activeDishModal,
        openDishModal,
        closeDishModal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        appliedDiscount,
        setAppliedDiscount,
        hasDatabaseCatalog,
        toastMessage,
        refreshStorefrontData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
