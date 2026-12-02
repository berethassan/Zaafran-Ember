import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, MapPin, Plus, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../config/brandConfig';
import {
  deleteUserAddress,
  fetchCustomerOrders,
  fetchUserAddresses,
  SavedAddressRecord,
  saveUserAddress,
} from '../services/firestoreService';
import { OrderRecord } from '../types/restaurant';
import { Button } from '../components/ui/Button';

export const AccountPage: React.FC = () => {
  const { user, authReady, isAdmin, signInWithGoogle, logout } = useAuth();
  const { deliveryAreas } = useStore();
  const [orders, setOrders] = useState<(OrderRecord & { docId: string; trackingLookupHash: string })[]>([]);
  const [addresses, setAddresses] = useState<SavedAddressRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: '',
    areaId: deliveryAreas[0]?.id ?? 1,
    streetDetails: '',
    instructions: '',
  });
  const [error, setError] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [ords, addrs] = await Promise.all([
        fetchCustomerOrders(user.uid),
        fetchUserAddresses(user.uid),
      ]);
      setOrders(ords);
      setAddresses(addrs);
    } catch (err: any) {
      setError(err?.message || 'Failed to load account records.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadAccountData();
  }, [user, loadAccountData]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newAddr.label.trim() || !newAddr.streetDetails.trim()) return;
    const area = deliveryAreas.find((a) => a.id === newAddr.areaId);
    try {
      await saveUserAddress(user.uid, {
        label: newAddr.label,
        areaId: newAddr.areaId,
        areaName: area?.name || 'Lahore',
        streetDetails: newAddr.streetDetails,
        instructions: newAddr.instructions,
      });
      setNewAddr({
        label: '',
        areaId: deliveryAreas[0]?.id ?? 1,
        streetDetails: '',
        instructions: '',
      });
      await loadAccountData();
    } catch (err: any) {
      setError(err?.message || 'Unable to save address.');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-[#635951]">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#FAF7F2] py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="border border-[#E4DDD2] bg-white p-8">
            <div className="flex items-center gap-3">
              <User className="h-6 w-6 text-[#B84A24]" />
              <h1 className="font-display text-3xl font-semibold text-[#1C1714]">Customer Account</h1>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#635951]">
              Sign in with Google to save your Lahore delivery addresses and view past orders. Guest checkout is always available without signing in.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="button" variant="primary" onClick={() => void signInWithGoogle()}>
                Sign In with Google
              </Button>
              <Link to="/order">
                <Button type="button" variant="outline">
                  Continue as Guest &amp; Order
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] py-12">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD2] pb-6">
          <div>
            <span className="text-xs font-semibold text-[#9A3B1A] uppercase">Signed-In Guest</span>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1C1714]">
              {user.displayName || user.email}
            </h1>
            <p className="text-sm text-[#635951]">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link to="/admin">
                <Button type="button" variant="dark">
                  Open Admin Dashboard
                </Button>
              </Link>
            )}
            <Button type="button" variant="outline" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {error && (
          <div className="border border-[#B84A24] bg-[#B84A24]/10 p-4 text-sm text-[#9A3B1A]">
            {error}
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Saved Addresses */}
          <div className="space-y-6 lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1714]">
              Saved Lahore Addresses
            </h2>

            {addresses.length === 0 ? (
              <p className="border border-[#E4DDD2] bg-white p-5 text-sm text-[#635951]">
                No saved addresses yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="flex items-start justify-between gap-3 border border-[#E4DDD2] bg-white p-4"
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A24]" />
                      <div>
                        <p className="text-sm font-semibold text-[#1C1714]">
                          {addr.label} · <span className="text-[#9A3B1A]">{addr.areaName}</span>
                        </p>
                        <p className="text-xs text-[#635951]">{addr.streetDetails}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete address"
                      onClick={() => void deleteUserAddress(user.uid, addr.id).then(loadAccountData)}
                      className="text-[#635951] hover:text-[#B84A24] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-3 border border-[#E4DDD2] bg-[#F1ECE3] p-5">
              <h3 className="text-sm font-semibold text-[#1C1714]">Add Delivery Address</h3>
              <input
                type="text"
                required
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                placeholder="Label (e.g. Home, Office)"
                className="w-full border border-[#E4DDD2] bg-white px-3 py-2 text-sm"
              />
              <select
                value={newAddr.areaId}
                onChange={(e) => setNewAddr({ ...newAddr, areaId: Number(e.target.value) })}
                className="w-full border border-[#E4DDD2] bg-white px-3 py-2 text-sm"
              >
                {deliveryAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newAddr.streetDetails}
                onChange={(e) => setNewAddr({ ...newAddr, streetDetails: e.target.value })}
                placeholder="House, street, block..."
                className="w-full border border-[#E4DDD2] bg-white px-3 py-2 text-sm"
              />
              <Button type="submit" variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                <span>Save Address</span>
              </Button>
            </form>
          </div>

          {/* Order History */}
          <div className="space-y-6 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#1C1714]">Order History</h2>
            {loading ? (
              <p className="text-sm text-[#635951]">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="border border-[#E4DDD2] bg-white p-8 text-center">
                <p className="text-sm text-[#635951]">You haven’t placed any orders while signed in yet.</p>
                <Link to="/menu" className="mt-4 inline-block">
                  <Button type="button" variant="primary" size="sm">
                    Explore Menu
                  </Button>
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {orders.map((ord) => (
                  <li
                    key={ord.docId}
                    className="flex flex-wrap items-center justify-between gap-4 border border-[#E4DDD2] bg-white p-5"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#1C1714]">
                        {ord.orderRef}
                      </span>
                      <span className="ml-3 text-xs text-[#635951] uppercase">
                        {ord.orderStatus.replace(/_/g, ' ')}
                      </span>
                      <p className="mt-1 text-xs text-[#635951]">
                        {new Date(ord.createdAt).toLocaleString('en-PK')} · {ord.fulfillmentType}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatPkr(ord.totalPkr)}
                      </span>
                      <Link
                        to={`/track-order?ref=${encodeURIComponent(ord.orderRef)}&k=${encodeURIComponent(
                          ord.trackingLookupHash
                        )}&token=${encodeURIComponent(ord.trackingToken)}`}
                        className="text-xs font-semibold text-[#B84A24] hover:underline"
                      >
                        Track
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
