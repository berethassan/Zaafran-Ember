import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { OrderRecord } from '../types/restaurant';
import { formatPkr } from '../config/brandConfig';
import { lookupOrderTracking } from '../services/firestoreService';
import { Button } from '../components/ui/Button';

type ConfirmationOrder = OrderRecord & { trackingLookupHash?: string };

export const OrderConfirmationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const stateOrder = (location.state as { order?: ConfirmationOrder } | null)?.order;
  const [order, setOrder] = useState<ConfirmationOrder | null>(stateOrder ?? null);
  const [loading, setLoading] = useState(!stateOrder);
  const [error, setError] = useState<string | null>(null);

  const ref = searchParams.get('ref');
  const lookupKey = searchParams.get('k');
  const token = searchParams.get('token');

  useEffect(() => {
    if (order || !ref || !lookupKey || !token) {
      setLoading(false);
      return;
    }
    const fetchOrder = async () => {
      try {
        const result = await lookupOrderTracking({ orderRef: ref, lookupKey, token });
        setOrder({ ...result, trackingLookupHash: lookupKey });
      } catch (err: any) {
        setError(err?.message || 'Unable to load order receipt.');
      } finally {
        setLoading(false);
      }
    };
    void fetchOrder();
  }, [order, ref, lookupKey, token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#635951]">
        Loading verified order receipt...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#1C1714]">
          Order Confirmation Unavailable
        </h1>
        <p className="mt-2 text-sm text-[#635951]">
          {error || 'No verified order reference was provided.'}
        </p>
        <Link to="/track-order" className="mt-6 inline-block">
          <Button type="button" variant="primary">
            Track an Existing Order
          </Button>
        </Link>
      </div>
    );
  }

  const effectiveKey = order.trackingLookupHash || lookupKey || '';

  return (
    <div className="bg-[#FAF7F2] py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="border border-[#E4DDD2] bg-white p-8">
          <div className="flex items-start gap-4 border-b border-[#E4DDD2] pb-6">
            <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-[#4A5942]" />
            <div>
              <span className="text-xs font-semibold tracking-widest text-[#4A5942] uppercase">
                Order Confirmed
              </span>
              <h1 className="mt-1 font-display text-3xl font-semibold text-[#1C1714]">
                Thank you, {order.customerName}
              </h1>
              <p className="mt-1 text-sm text-[#635951]">
                Reference:{' '}
                <strong className="font-mono text-[#1C1714]">{order.orderRef}</strong>
                {order.estimatedTimeText ? ` · Est. ${order.estimatedTimeText}` : ''}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 border-b border-[#E4DDD2] pb-6 text-sm sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold text-[#635951] uppercase">
                Customer &amp; Fulfillment
              </h2>
              <p className="mt-2 font-medium text-[#1C1714]">{order.customerName}</p>
              <p className="text-[#635951]">{order.customerPhone}</p>
              <p className="mt-1 capitalize text-[#1C1714]">
                {order.fulfillmentType}
                {order.deliveryAreaName ? ` — ${order.deliveryAreaName}` : ''}
              </p>
              {order.deliveryAddress && (
                <p className="text-[#635951]">{order.deliveryAddress}</p>
              )}
            </div>
            <div>
              <h2 className="text-xs font-semibold text-[#635951] uppercase">Payment &amp; Status</h2>
              <p className="mt-2 text-[#1C1714]">
                Order Status:{' '}
                <strong className="uppercase">{order.orderStatus.replace(/_/g, ' ')}</strong>
              </p>
              <p className="text-[#635951]">
                Payment Method:{' '}
                <span className="uppercase">{order.paymentMethod.replace(/_/g, ' ')}</span>
              </p>
              <p className="text-[#635951]">
                Payment Status:{' '}
                <span className="uppercase">{order.paymentStatus.replace(/_/g, ' ')}</span>
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-xs font-semibold text-[#635951] uppercase">Ordered Items</h2>
            <ul className="mt-3 divide-y divide-[#E4DDD2] text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between py-2.5">
                  <div>
                    <span className="font-medium text-[#1C1714]">
                      {item.quantity} × {item.itemName}
                    </span>
                    <span className="block text-xs text-[#635951]">
                      {item.variationLabel}
                      {item.spicePreference ? ` · ${item.spicePreference}` : ''}
                    </span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatPkr(item.lineTotalPkr)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-1.5 border-t border-[#E4DDD2] pt-4 text-sm">
              <div className="flex justify-between text-[#635951]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPkr(order.subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#635951]">
                <span>Delivery Fee</span>
                <span className="font-mono tabular-nums">{formatPkr(order.deliveryFeePkr)}</span>
              </div>
              {order.discountPkr > 0 && (
                <div className="flex justify-between text-[#4A5942]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatPkr(order.discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-bold text-[#1C1714]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatPkr(order.totalPkr)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={`/track-order?ref=${encodeURIComponent(order.orderRef)}&k=${encodeURIComponent(
                effectiveKey
              )}&token=${encodeURIComponent(order.trackingToken)}`}
            >
              <Button type="button" variant="primary">
                <span>Track Live Order Status</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/menu">
              <Button type="button" variant="outline">
                Return to Menu
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
