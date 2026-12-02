import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, Truck } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/utils';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, fetchCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    customer_email: user?.email || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address_line1 || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_pincode: user?.pincode || '',
    payment_method: 'razorpay',
  });
  const [placing, setPlacing] = useState(false);

  const shipping = subtotal >= 1999 ? 0 : 99;
  const total = subtotal + shipping;

  async function submitOrder(paymentDetails = {}) {
    const { data } = await api.post('/orders', { ...form, ...paymentDetails });
    await fetchCart();
    toast.success(`Order ${data.order.order_number} placed!`);
    navigate('/orders');
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      setPlacing(true);
      if (form.payment_method === 'cod') {
        await submitOrder();
        return;
      }

      // Razorpay-ready flow
      const { data: rp } = await api.post('/orders/razorpay-order', { amount: total });

      if (rp.test_mode || !window.Razorpay) {
        // Test mode placeholder simulation
        await submitOrder({
          razorpay_order_id: rp.razorpay_order_id,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: 'test_mode_signature',
        });
        return;
      }

      const options = {
        key: rp.key_id,
        amount: rp.amount,
        currency: rp.currency,
        name: 'WEARVIBE',
        description: 'Menswear Order Payment',
        order_id: rp.razorpay_order_id,
        prefill: {
          name: form.shipping_name,
          email: user?.email,
          contact: form.shipping_phone,
        },
        theme: { color: '#b36630' },
        handler: async (response) => {
          await submitOrder({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl font-bold text-stone-900">Checkout</h1>

      <form onSubmit={handleCheckout} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-stone-900">Shipping Address</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                required
                value={form.shipping_name}
                onChange={(e) => setForm({ ...form, shipping_name: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email (for order updates)</label>
              <input
                type="email"
                required
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone Number</label>
              <input
                required
                value={form.shipping_phone}
                onChange={(e) => setForm({ ...form, shipping_phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Street Address</label>
            <textarea
              required
              rows={2}
              value={form.shipping_address}
              onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">City</label>
              <input
                required
                value={form.shipping_city}
                onChange={(e) => setForm({ ...form, shipping_city: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">State</label>
              <input
                required
                value={form.shipping_state}
                onChange={(e) => setForm({ ...form, shipping_state: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">PIN Code</label>
              <input
                required
                value={form.shipping_pincode}
                onChange={(e) => setForm({ ...form, shipping_pincode: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <h2 className="pt-4 text-lg font-bold text-stone-900">Payment Method</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                form.payment_method === 'razorpay'
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-stone-200'
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="razorpay"
                checked={form.payment_method === 'razorpay'}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
              />
              <CreditCard className="h-5 w-5 text-brand-600" />
              <div className="text-xs">
                <div className="font-bold">Razorpay / UPI / Cards</div>
                <div className="text-stone-500">Test mode enabled</div>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                form.payment_method === 'cod' ? 'border-brand-600 bg-brand-50' : 'border-stone-200'
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="cod"
                checked={form.payment_method === 'cod'}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
              />
              <Truck className="h-5 w-5 text-brand-600" />
              <div className="text-xs">
                <div className="font-bold">Cash on Delivery</div>
                <div className="text-stone-500">Pay at your doorstep</div>
              </div>
            </label>
          </div>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-bold text-stone-900">Order Total</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Items ({items.length})</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Payable</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={placing}
            className="mt-6 w-full rounded-full bg-stone-900 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {placing ? 'Processing...' : `Place Order · ${formatINR(total)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
