import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../config/brandConfig';
import { validateDiscountCode } from '../services/firestoreService';
import { Button } from '../components/ui/Button';
import { DishCard } from '../components/ui/DishCard';

export const OrderPage: React.FC = () => {
  const {
    categories,
    menuItems,
    cart,
    cartSubtotalPkr,
    openDishModal,
    updateCartQuantity,
    removeFromCart,
    appliedDiscount,
    setAppliedDiscount,
  } = useStore();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const navigate = useNavigate();

  const visibleItems =
    activeCategory === 'all'
      ? menuItems
      : menuItems.filter((item) => item.categorySlug === activeCategory);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoMsg(null);
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    setApplyingPromo(true);
    try {
      const data = await validateDiscountCode(code, cartSubtotalPkr);
      setAppliedDiscount(data);
      setPromoMsg(`Code ${data.code} applied (-${formatPkr(data.discountPkr)}).`);
    } catch (err: any) {
      setAppliedDiscount(null);
      setPromoMsg(err?.message || 'Unable to verify promo code.');
    } finally {
      setApplyingPromo(false);
    }
  };

  const discountPkr = appliedDiscount?.discountPkr ?? 0;
  const totalAfterPromo = Math.max(0, cartSubtotalPkr - discountPkr);

  return (
    <div className="bg-[#FAF7F2]">
      <section className="border-b border-[#E4DDD2] bg-[#161311] py-12 text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Online Ordering · Lahore
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold">Build Your Order</h1>
          <p className="mt-2 text-sm text-[#B5ABA2]">
            Customize portions, spice levels, and accompaniments, then proceed directly to checkout.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-wrap gap-2">
              {[
                { slug: 'all', name: 'All Dishes' },
                ...categories.filter((c) => c.isActive),
              ].map((cat) => {
                const active = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`relative min-h-[38px] border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#161311] text-[#FAF7F2]'
                        : 'border-[#E4DDD2] bg-[#F1ECE3] text-[#1C1714]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="order-cat-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#161311]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{cat.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {visibleItems.map((dish) => (
                <DishCard key={dish.id} dish={dish} onSelect={openDishModal} />
              ))}
            </div>
          </div>

          <aside className="border border-[#E4DDD2] bg-white p-6 lg:sticky lg:top-20 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E4DDD2] pb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#B84A24]" />
                <h2 className="font-display text-xl font-semibold text-[#1C1714]">Order Bag</h2>
              </div>
              <span className="font-mono text-xs text-[#635951] tabular-nums">
                {cart.reduce((s, i) => s + i.quantity, 0)} items
              </span>
            </div>

            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#635951]">
                Select any dish on the left to customize and add it to your bag.
              </p>
            ) : (
              <>
                <ul className="max-h-[320px] divide-y divide-[#E4DDD2] overflow-y-auto py-2">
                  {cart.map((item) => (
                    <li key={item.cartKey} className="py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#1C1714]">{item.name}</p>
                          <p className="text-xs text-[#635951]">
                            {item.variationLabel}
                            {item.spicePreference !== 'Standard' && ` · ${item.spicePreference}`}
                          </p>
                          {item.addons.length > 0 && (
                            <p className="text-xs text-[#4A5942]">
                              + {item.addons.map((a) => a.label).join(', ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeFromCart(item.cartKey)}
                          className="text-[#635951] hover:text-[#B84A24] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E4DDD2]">
                          <button
                            type="button"
                            aria-label="Decrease"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            className="flex h-7 w-7 items-center justify-center hover:bg-[#F1ECE3] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[1.75rem] text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            className="flex h-7 w-7 items-center justify-center hover:bg-[#F1ECE3] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {formatPkr(item.unitPricePkr * item.quantity)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleApplyPromo} className="mt-4 border-t border-[#E4DDD2] pt-4">
                  <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                    Discount Code
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="min-w-0 flex-1 border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-xs uppercase focus:border-[#C88A2E] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={applyingPromo}
                      className="border border-[#161311] px-3 py-2 text-xs font-semibold text-[#1C1714] hover:bg-[#161311] hover:text-[#FAF7F2] cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMsg && <p className="mt-1.5 text-xs text-[#635951]">{promoMsg}</p>}
                </form>

                <div className="mt-4 space-y-1.5 border-t border-[#E4DDD2] pt-4 text-sm">
                  <div className="flex justify-between text-[#635951]">
                    <span>Subtotal</span>
                    <span className="font-mono font-medium text-[#1C1714] tabular-nums">
                      {formatPkr(cartSubtotalPkr)}
                    </span>
                  </div>
                  {discountPkr > 0 && (
                    <div className="flex justify-between text-[#4A5942]">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">-{formatPkr(discountPkr)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 text-base font-semibold text-[#1C1714]">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">{formatPkr(totalAfterPromo)}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  className="mt-5"
                  onClick={() => navigate('/checkout')}
                >
                  Continue to Checkout
                </Button>
              </>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
};
