import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api from '../lib/api';
import { formatINR, handleImageError, FALLBACK_IMAGE } from '../lib/utils';
import OrderTracker from '../components/OrderTracker';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((r) => setOrders(r.data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-bold text-stone-900">My Orders</h1>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-stone-200 bg-white py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-stone-400" />
          <p className="mt-3 text-stone-600">You haven’t placed any orders yet.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3 text-sm">
                <div>
                  <span className="font-bold text-stone-900">{order.order_number}</span>
                  <span className="ml-3 text-xs text-stone-500">
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold capitalize text-stone-800">
                    {order.order_status}
                  </span>
                  <span className="font-bold text-stone-900">
                    {formatINR(order.total_amount)}
                  </span>
                  <Link
                    to={`/track-order/${order.order_number}`}
                    className="rounded-full border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700 transition hover:border-brand-600 hover:text-brand-600"
                  >
                    Track
                  </Link>
                </div>
              </div>

              <div className="my-4 border-b border-stone-100 pb-4">
                <OrderTracker status={order.order_status} />
              </div>

              <div className="mt-4 space-y-3">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 text-sm">
                    <img
                      src={item.product_image || FALLBACK_IMAGE}
                      alt={item.product_name}
                      onError={handleImageError}
                      className="h-14 w-12 rounded-lg object-cover"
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
          ))}
        </div>
      )}
    </div>
  );
}
