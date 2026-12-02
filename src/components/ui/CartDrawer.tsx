import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { formatPkr } from '../../config/brandConfig';
import { Button } from './Button';
import { FoodImage } from './FoodImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotalPkr,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    appliedDiscount,
  } = useStore();
  const navigate = useNavigate();

  const discountPkr = appliedDiscount?.discountPkr ?? 0;
  const estimatedSubtotal = Math.max(0, cartSubtotalPkr - discountPkr);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Order bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-[#161311]/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E4DDD2] bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4DDD2] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#B84A24]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#1C1714]">
                  Your Bag <span className="font-mono text-sm text-[#635951]">({cartCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="flex h-10 w-10 items-center justify-center text-[#1C1714] hover:bg-[#F1ECE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#635951]/40" aria-hidden="true" />
                  <p className="mt-4 font-display text-lg font-semibold text-[#1C1714]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-[#635951]">
                    Explore our saffron dum biryani, traditional pulao, and charcoal BBQ platters.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-6"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/menu');
                    }}
                  >
                    Browse Full Menu
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E4DDD2]">
                  {cart.map((item) => (
                    <li key={item.cartKey} className="flex gap-4 py-4">
                      <FoodImage
                        src={item.imageUrl}
                        alt={item.name}
                        aspectClass="aspect-square"
                        className="h-20 w-20 shrink-0 border border-[#E4DDD2]"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#1C1714]">{item.name}</h3>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeFromCart(item.cartKey)}
                              className="p-1 text-[#635951] hover:text-[#B84A24] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#635951]">
                            {item.variationLabel}
                            {item.spicePreference !== 'Standard' && ` · ${item.spicePreference}`}
                          </p>
                          {item.addons.length > 0 && (
                            <p className="mt-0.5 text-xs text-[#4A5942]">
                              + {item.addons.map((a) => a.label).join(', ')}
                            </p>
                          )}
                          {item.notes && (
                            <p className="mt-0.5 text-xs italic text-[#635951]">“{item.notes}”</p>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E4DDD2] bg-white">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateCartQuantity(item.cartKey, -1)}
                              className="flex h-8 w-8 items-center justify-center text-[#1C1714] hover:bg-[#F1ECE3] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[2rem] text-center font-mono text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateCartQuantity(item.cartKey, 1)}
                              className="flex h-8 w-8 items-center justify-center text-[#1C1714] hover:bg-[#F1ECE3] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-semibold text-[#1C1714] tabular-nums">
                            {formatPkr(item.unitPricePkr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#E4DDD2] bg-[#F1ECE3] px-6 py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#635951]">
                    <span>Subtotal</span>
                    <span className="font-mono font-medium text-[#1C1714] tabular-nums">
                      {formatPkr(cartSubtotalPkr)}
                    </span>
                  </div>
                  {discountPkr > 0 && (
                    <div className="flex justify-between text-[#4A5942]">
                      <span>Promo Discount ({appliedDiscount?.code})</span>
                      <span className="font-mono font-medium tabular-nums">
                        -{formatPkr(discountPkr)}
                      </span>
                    </div>
                  )}
                  <p className="pt-1 text-xs text-[#635951]">
                    Delivery charges for your Lahore locality are calculated at checkout.
                  </p>
                </div>

                <div className="mt-4 grid gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/checkout');
                    }}
                  >
                    Proceed to Checkout ·{' '}
                    <span className="font-mono tabular-nums">{formatPkr(estimatedSubtotal)}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/order');
                    }}
                  >
                    Add More Dishes
                  </Button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
