import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, MapPin, Store, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { formatPkr, validatePakistaniPhone } from '../config/brandConfig';
import { PaymentMethod } from '../types/restaurant';
import {
  fetchUserAddresses,
  placeVerifiedOrder,
  SavedAddressRecord,
  validateDiscountCode,
} from '../services/firestoreService';
import { Button } from '../components/ui/Button';

export const CheckoutPage: React.FC = () => {
  const {
    brand,
    cart,
    cartSubtotalPkr,
    deliveryAreas,
    appliedDiscount,
    setAppliedDiscount,
    clearCart,
  } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAreaId, setDeliveryAreaId] = useState<number>(deliveryAreas[0]?.id ?? 1);
  const [streetDetails, setStreetDetails] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [promoInput, setPromoInput] = useState(appliedDiscount?.code ?? '');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressRecord[]>([]);

  useEffect(() => {
    if (user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
      fetchUserAddresses(user.uid)
        .then(setSavedAddresses)
        .catch(() => setSavedAddresses([]));
    }
  }, [user, customerName, customerEmail]);

  const selectedArea = deliveryAreas.find((a) => a.id === deliveryAreaId);
  const deliveryFeePkr = fulfillmentType === 'delivery' ? (selectedArea?.deliveryFeePkr ?? 0) : 0;
  const discountPkr = appliedDiscount?.discountPkr ?? 0;
  const taxableBase = Math.max(0, cartSubtotalPkr - discountPkr);
  const taxPkr =
    brand.taxRatePercent > 0 ? Math.round((taxableBase * brand.taxRatePercent) / 100) : 0;
  const finalPayablePkr = taxableBase + deliveryFeePkr + taxPkr;

  const handleApplyPromo = async () => {
    setPromoFeedback(null);
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedDiscount(null);
      return;
    }
    try {
      const data = await validateDiscountCode(code, cartSubtotalPkr);
      setAppliedDiscount(data);
      setPromoFeedback(`Applied ${data.code} (-${formatPkr(data.discountPkr)}).`);
    } catch (err: any) {
      setAppliedDiscount(null);
      setPromoFeedback(err?.message || 'Unable to validate discount code.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your bag is empty. Please add dishes before checking out.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!validatePakistaniPhone(customerPhone)) {
      setErrorMsg('Please enter a valid Pakistani mobile number (e.g. 0300 1234567 or +92 300 1234567).');
      return;
    }
    if (fulfillmentType === 'delivery') {
      if (!selectedArea) {
        setErrorMsg('Please select your Lahore delivery area.');
        return;
      }
      if (cartSubtotalPkr < selectedArea.minOrderPkr) {
        setErrorMsg(
          `Minimum order for ${selectedArea.name} is ${formatPkr(selectedArea.minOrderPkr)}.`
        );
        return;
      }
      if (!streetDetails.trim()) {
        setErrorMsg('Please enter your house, street, and block details.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const order = await placeVerifiedOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        fulfillmentType,
        deliveryAreaId: fulfillmentType === 'delivery' ? deliveryAreaId : undefined,
        deliveryAddress: fulfillmentType === 'delivery' ? streetDetails.trim() : undefined,
        instructions: instructions.trim() || undefined,
        paymentMethod,
        promoCode: appliedDiscount?.code || undefined,
        items: cart.map((item) => ({
          menuItemId: item.menuItemId,
          variationId: item.variationId,
          spicePreference: item.spicePreference,
          addonIds: item.addons.map((a) => a.id),
          quantity: item.quantity,
          notes: item.notes,
        })),
      });

      clearCart();
      navigate(
        `/order-confirmation?ref=${encodeURIComponent(order.orderRef)}&k=${encodeURIComponent(
          order.trackingLookupHash
        )}&token=${encodeURIComponent(order.trackingToken)}`,
        { state: { order } }
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to place order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#1C1714]">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[#635951]">
          Add dishes from our menu before proceeding to checkout.
        </p>
        <Link to="/menu" className="mt-6 inline-block">
          <Button type="button" variant="primary">
            Explore Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2]">
      <section className="border-b border-[#E4DDD2] bg-[#161311] py-10 text-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Secure Checkout · {brand.city}
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
            Complete Your Order
          </h1>
        </div>
      </section>

      <form
        onSubmit={handlePlaceOrder}
        className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8"
      >
        <div className="space-y-8 lg:col-span-7">
          {errorMsg && (
            <div
              role="alert"
              className="border border-[#B84A24] bg-[#B84A24]/10 p-4 text-sm font-medium text-[#9A3B1A]"
            >
              {errorMsg}
            </div>
          )}

          <div className="border border-[#E4DDD2] bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">
              1. Delivery or Pickup
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`flex items-center gap-3 border p-4 text-left transition-colors cursor-pointer ${
                  fulfillmentType === 'delivery'
                    ? 'border-[#B84A24] bg-[#B84A24]/5'
                    : 'border-[#E4DDD2] hover:border-[#635951]'
                }`}
              >
                <Truck className="h-5 w-5 text-[#B84A24]" />
                <div>
                  <span className="block text-sm font-semibold text-[#1C1714]">Lahore Delivery</span>
                  <span className="text-xs text-[#635951]">Delivered to your doorstep</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`flex items-center gap-3 border p-4 text-left transition-colors cursor-pointer ${
                  fulfillmentType === 'pickup'
                    ? 'border-[#B84A24] bg-[#B84A24]/5'
                    : 'border-[#E4DDD2] hover:border-[#635951]'
                }`}
              >
                <Store className="h-5 w-5 text-[#B84A24]" />
                <div>
                  <span className="block text-sm font-semibold text-[#1C1714]">Kitchen Pickup</span>
                  <span className="text-xs text-[#635951]">Zero delivery fee</span>
                </div>
              </button>
            </div>
          </div>

          <div className="border border-[#E4DDD2] bg-white p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">
              2. Guest Contact Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Muhammad Ali"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Mobile Number (+92 / 03XX) *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0300 1234567"
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
              />
            </div>
          </div>

          {fulfillmentType === 'delivery' ? (
            <div className="border border-[#E4DDD2] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-[#1C1714]">
                  3. Lahore Delivery Address
                </h2>
                {savedAddresses.length > 0 && (
                  <select
                    aria-label="Fill saved address"
                    defaultValue=""
                    onChange={(e) => {
                      const chosen = savedAddresses.find((a) => a.id === e.target.value);
                      if (chosen) {
                        setDeliveryAreaId(chosen.areaId);
                        setStreetDetails(chosen.streetDetails);
                        if (chosen.instructions) setInstructions(chosen.instructions);
                      }
                    }}
                    className="border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#1C1714]"
                  >
                    <option value="">Use saved address...</option>
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label} ({a.areaName})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Locality / Zone *
                </label>
                <select
                  value={deliveryAreaId}
                  onChange={(e) => setDeliveryAreaId(Number(e.target.value))}
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                >
                  {deliveryAreas
                    .filter((a) => a.isActive)
                    .map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name} — Delivery {formatPkr(area.deliveryFeePkr)} (Min{' '}
                        {formatPkr(area.minOrderPkr)} · {area.estimatedMins})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  House / Flat, Street &amp; Block *
                </label>
                <input
                  type="text"
                  required
                  value={streetDetails}
                  onChange={(e) => setStreetDetails(e.target.value)}
                  placeholder="House 14-B, Street 6, Block K..."
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1714] uppercase">
                  Delivery / Rider Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Near mosque, ring main bell, call on arrival..."
                  className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="border border-[#E4DDD2] bg-[#F1ECE3] p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-[#B84A24]" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1714]">
                    Pickup Location
                  </h2>
                  <p className="mt-1 text-sm text-[#635951]">{brand.address}</p>
                  <p className="mt-1 text-xs text-[#635951]">Hours: {brand.openingHours.hours}</p>
                </div>
              </div>
            </div>
          )}

          <div className="border border-[#E4DDD2] bg-white p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1C1714]">
              4. Payment Method
            </h2>
            <div className="space-y-2.5">
              {brand.paymentMethods.map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    disabled={!method.enabled}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`w-full border p-4 text-left transition-colors ${
                      !method.enabled
                        ? 'cursor-not-allowed border-[#E4DDD2] bg-[#FAF7F2] opacity-60'
                        : selected
                        ? 'cursor-pointer border-[#B84A24] bg-[#B84A24]/5'
                        : 'cursor-pointer border-[#E4DDD2] hover:border-[#635951]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1C1714]">{method.label}</span>
                      <span className="text-xs font-medium text-[#635951]">
                        {method.enabled ? (selected ? 'Selected' : 'Available') : 'Not Configured'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#635951]">{method.description}</p>
                    {selected && method.instructions && (
                      <p className="mt-2 text-xs font-medium text-[#9A3B1A]">
                        {method.instructions}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="border border-[#E4DDD2] bg-white p-6 lg:sticky lg:top-20 lg:col-span-5">
          <h2 className="border-b border-[#E4DDD2] pb-4 font-display text-xl font-semibold text-[#1C1714]">
            Order Summary
          </h2>

          <ul className="divide-y divide-[#E4DDD2] py-2">
            {cart.map((item) => (
              <li key={item.cartKey} className="flex justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-[#1C1714]">
                    {item.quantity} × {item.name}
                  </p>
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
                <span className="font-mono font-semibold text-[#1C1714] tabular-nums">
                  {formatPkr(item.unitPricePkr * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-[#E4DDD2] pt-4">
            <label className="block text-xs font-semibold text-[#1C1714] uppercase">
              Promo / Discount Code
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter code (e.g. LAHORE10)"
                className="min-w-0 flex-1 border border-[#E4DDD2] bg-[#FAF7F2] px-3 py-2 text-xs uppercase focus:border-[#C88A2E] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="border border-[#161311] px-4 py-2 text-xs font-semibold text-[#1C1714] hover:bg-[#161311] hover:text-[#FAF7F2] cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoFeedback && <p className="mt-1.5 text-xs text-[#635951]">{promoFeedback}</p>}
          </div>

          <div className="mt-5 space-y-2 border-t border-[#E4DDD2] pt-4 text-sm">
            <div className="flex justify-between text-[#635951]">
              <span>Subtotal</span>
              <span className="font-mono text-[#1C1714] tabular-nums">
                {formatPkr(cartSubtotalPkr)}
              </span>
            </div>
            <div className="flex justify-between text-[#635951]">
              <span>{fulfillmentType === 'delivery' ? 'Delivery Fee' : 'Pickup Fee'}</span>
              <span className="font-mono text-[#1C1714] tabular-nums">
                {formatPkr(deliveryFeePkr)}
              </span>
            </div>
            {discountPkr > 0 && (
              <div className="flex justify-between text-[#4A5942]">
                <span>Discount</span>
                <span className="font-mono tabular-nums">-{formatPkr(discountPkr)}</span>
              </div>
            )}
            {brand.taxRatePercent > 0 && (
              <div className="flex justify-between text-[#635951]">
                <span>Tax ({brand.taxRatePercent}%)</span>
                <span className="font-mono text-[#1C1714] tabular-nums">{formatPkr(taxPkr)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E4DDD2] pt-3 text-base font-bold text-[#1C1714]">
              <span>Final Payable</span>
              <span className="font-mono tabular-nums">{formatPkr(finalPayablePkr)}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={submitting}
            className="mt-6"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {submitting ? 'Placing Verified Order...' : `Place Order · ${formatPkr(finalPayablePkr)}`}
            </span>
          </Button>
          <p className="mt-3 text-center text-xs text-[#635951]">
            Totals, zones, and item availability are verified directly against our live catalog.
          </p>
        </aside>
      </form>
    </div>
  );
};
