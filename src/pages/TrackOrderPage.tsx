import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Clock, Search, XCircle } from 'lucide-react';
import { OrderRecord, OrderStatus } from '../types/restaurant';
import { formatPkr } from '../config/brandConfig';
import { lookupOrderTracking } from '../services/firestoreService';
import { Button } from '../components/ui/Button';

const DELIVERY_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'order_received', label: 'Order Received' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const PICKUP_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'order_received', label: 'Order Received' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup' },
  { key: 'delivered', label: 'Picked Up' },
];

export const TrackOrderPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [orderRef, setOrderRef] = useState(searchParams.get('ref') ?? '');
  const [phone, setPhone] = useState('');
  const keyParam = searchParams.get('k') ?? '';
  const tokenParam = searchParams.get('token') ?? '';

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLookup = async (params: {
    ref: string;
    phone?: string;
    lookupKey?: string;
    token?: string;
  }) => {
    setError(null);
    setLoading(true);
    try {
      const result = await lookupOrderTracking({
        orderRef: params.ref,
        phone: params.phone,
        lookupKey: params.lookupKey,
        token: params.token,
      });
      setOrder(result);
    } catch (err: any) {
      setOrder(null);
      setError(err?.message || 'Unable to look up order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const refParam = searchParams.get('ref');
    if (refParam && keyParam && tokenParam) {
      void performLookup({ ref: refParam, lookupKey: keyParam, token: tokenParam });
    }
  }, [searchParams, keyParam, tokenParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderRef.trim() || !phone.trim()) {
      setError('Enter both your Order Reference and phone number for privacy verification.');
      return;
    }
    void performLookup({ ref: orderRef, phone });
  };

  const steps = order?.fulfillmentType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const activeStepIdx = order ? steps.findIndex((s) => s.key === order.orderStatus) : -1;

  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#161311] py-14 text-[#FAF7F2]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold tracking-widest text-[#E0A43B] uppercase">
            Live Order Status
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold">Track Your Order</h1>
          <p className="mt-2 text-sm text-[#B5ABA2]">
            Enter your Order Reference alongside your mobile number to view kitchen progress.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSubmit}
          className="grid gap-4 border border-[#E4DDD2] bg-white p-6 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-[#1C1714] uppercase">
              Order Reference *
            </label>
            <input
              type="text"
              required
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="e.g. ZE-261202-A1B2"
              className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#C88A2E] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-[#1C1714] uppercase">
              Phone Number *
            </label>
            <input
              type="tel"
              required={!tokenParam}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300 1234567"
              className="mt-1.5 w-full border border-[#E4DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#C88A2E] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              <Search className="h-4 w-4" />
              <span>{loading ? 'Checking...' : 'Check Status'}</span>
            </Button>
          </div>
        </form>

        {error && (
          <div className="mt-6 border border-[#B84A24] bg-[#B84A24]/10 p-4 text-sm text-[#9A3B1A]">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 border border-[#E4DDD2] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD2] pb-5">
              <div>
                <span className="font-mono text-xs text-[#635951]">{order.orderRef}</span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1714]">
                  {order.orderStatus === 'cancelled'
                    ? 'Order Cancelled'
                    : steps[Math.max(0, activeStepIdx)]?.label ?? 'Order Received'}
                </h2>
                {order.deliveryAreaName && (
                  <p className="mt-0.5 text-xs text-[#635951]">Zone: {order.deliveryAreaName}</p>
                )}
              </div>
              <div className="text-right text-sm">
                <span className="block font-mono font-semibold text-[#1C1714] tabular-nums">
                  {formatPkr(order.totalPkr)}
                </span>
                <span className="text-xs text-[#635951] uppercase">
                  {order.paymentMethod.replace(/_/g, ' ')} ·{' '}
                  {order.paymentStatus.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            {order.orderStatus === 'cancelled' ? (
              <div className="mt-6 flex items-center gap-3 border border-[#B84A24] bg-[#B84A24]/8 p-4 text-sm text-[#9A3B1A]">
                <XCircle className="h-5 w-5 shrink-0" />
                <span>
                  This order was cancelled. Contact the kitchen desk if you need assistance.
                </span>
              </div>
            ) : (
              <ol className="mt-8 grid gap-4 sm:grid-cols-5">
                {steps.map((step, idx) => {
                  const completed = idx <= activeStepIdx;
                  return (
                    <li key={step.key} className="flex items-center gap-3 sm:flex-col sm:text-center">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-semibold ${
                          completed
                            ? 'border-[#4A5942] bg-[#4A5942] text-white'
                            : 'border-[#E4DDD2] bg-[#FAF7F2] text-[#635951]'
                        }`}
                      >
                        {completed ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          completed ? 'text-[#1C1714]' : 'text-[#635951]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            {order.items.length > 0 && (
              <div className="mt-8 border-t border-[#E4DDD2] pt-5">
                <h3 className="text-xs font-semibold text-[#635951] uppercase">Order Items</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {order.items.map((it, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {it.quantity} × {it.itemName}{' '}
                        <span className="text-xs text-[#635951]">({it.variationLabel})</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {formatPkr(it.lineTotalPkr)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
