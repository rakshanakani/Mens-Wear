import { useEffect, useState } from 'react';
import { IndianRupee, ShoppingBag, Users, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../lib/api';
import { formatINR } from '../../lib/utils';
import AdminLayout from '../../components/admin/AdminLayout';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalUsers: 0,
    lowStockCount: 0,
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    api.get('/orders/admin/stats').then((r) => {
      setStats(r.data.stats);
      setChartData(r.data.salesChart || []);
    });
  }, []);

  const cards = [
    {
      label: 'Total Sales',
      value: formatINR(stats.totalSales),
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Low Stock Alerts',
      value: stats.lowStockCount,
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase">{c.label}</p>
              <p className="mt-2 text-2xl font-bold text-stone-900">{c.value}</p>
            </div>
            <div className={`rounded-2xl p-3 ${c.color}`}>
              <c.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-stone-900">Revenue Trend (Last 30 Days)</h2>
        {chartData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-stone-400">
            No order revenue recorded in the last 30 days yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#b36630" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#b36630" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#b36630"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
