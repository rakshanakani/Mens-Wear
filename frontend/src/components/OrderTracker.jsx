import { CheckCircle2, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'We have received your order', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', desc: 'Packed & quality checked', icon: PackageCheck },
  { key: 'shipped', label: 'Shipped', desc: 'Out with courier partner', icon: Truck },
  { key: 'delivered', label: 'Delivered', desc: 'Handed over to customer', icon: CheckCircle2 },
];

export default function OrderTracker({ status = 'placed' }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        <XCircle className="h-5 w-5 shrink-0" />
        <div>
          <span className="font-semibold">Order Cancelled</span> — If you paid online, your refund
          will be processed within 5–7 business days.
        </div>
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );
  const progressPercent = (activeIdx / (STEPS.length - 1)) * 100;

  return (
    <div className="py-2">
      {/* Progress bar */}
      <div className="relative mx-6 mb-4 hidden h-1.5 rounded-full bg-stone-200 sm:block">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STEPS.map((step, idx) => {
          const done = idx <= activeIdx;
          const isCurrent = idx === activeIdx;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex items-start gap-2.5 sm:flex-col sm:items-center sm:text-center">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  done
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-stone-300 bg-white text-stone-400'
                } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p
                  className={`text-xs font-bold ${
                    done ? 'text-stone-900' : 'text-stone-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[11px] text-stone-500">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
