import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, PackageSearch, Search } from 'lucide-react';
import api from '../lib/api';
import { formatINR, handleImageError, FALLBACK_IMAGE } from '../lib/utils';
import OrderTracker from '../components/OrderTracker';

export default function TrackOrder() {
  const { orderNumber: paramOrderNumber } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(paramOrderNumber || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function lookupOrder(num) {
    const clean = (num || '').trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(clean)}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Order not found. Check your Order ID and try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (paramOrderNumber) {
      setQuery(paramOrderNumber);
      lookupOrder(paramOrderNumber);
    }
  }, [paramOrderNumber]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/track-order/${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <PackageSearch className="mx-auto h-10 w-10 text-brand-600" />
        <h1 className="mt-3 font-serif text-3xl font-bold text-stone-900">Track Your Order</h1>
        <p className="mt-1 text-sm text-stone-500">
          Enter your WearVibe Order ID (e.g. WV-123456) to check live delivery status.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto mt-7 flex max-w-xl gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-3 left-3.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. WV-123456)"
            className="w-full rounded-full border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase">Order Number</p>
              <h2 className="text-xl font-bold text-stone-900">{order.order_number}</h2>
              <p className="text-xs text-stone-500">
                Placed on{' '}
                {new Date(order.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500">Total Amount</p>
              <p className="text-lg font-bold text-stone-900">{formatINR(order.total_amount)}</p>
              <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-stone-700">
                Payment: {order.payment_status}
              </span>
            </div>
          </div>

          <OrderTracker status={order.order_status} />

          <div className="grid gap-6 border-t border-stone-100 pt-5 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                Delivery Address
              </h3>
              <p className="mt-2 text-sm font-semibold text-stone-900">{order.shipping_name}</p>
              <p className="text-xs text-stone-600">{order.shipping_address}</p>
              <p className="text-xs text-stone-600">
                {order.shipping_city}, {order.shipping_state} - {order.shipping_pincode}
              </p>
              <p className="mt-1 text-xs text-stone-500">Phone: {order.shipping_phone}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                Items in Package ({order.items?.length || 0})
              </h3>
              <div className="mt-2 space-y-2.5">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.product_image || FALLBACK_IMAGE}
                      alt={item.product_name}
                      onError={handleImageError}
                      className="h-12 w-10 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-stone-900">{item.product_name}</p>
                      <p className="text-xs text-stone-500">
                        Size: {item.selected_size} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold">
                      {formatINR(item.unit_price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
