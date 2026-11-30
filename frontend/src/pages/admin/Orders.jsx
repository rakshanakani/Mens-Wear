import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { formatINR } from '../../lib/utils';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';

export default function Orders() {
  const [orders, setOrders] = useState([]);

  async function loadData() {
    const { data } = await api.get('/orders');
    setOrders(data.orders || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateOrder(id, payload) {
    try {
      await api.put(`/orders/${id}/status`, payload);
      toast.success('Order updated & notification sent');
      loadData();
    } catch {
      toast.error('Failed to update order');
    }
  }

  const columns = [
    { header: 'Order ID', accessor: 'order_number', sortable: true },
    {
      header: 'Customer',
      accessor: 'customer_name',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-stone-900">{row.customer_name}</div>
          <div className="text-xs text-stone-500">{row.customer_email}</div>
        </div>
      ),
    },
    {
      header: 'Total',
      accessor: 'total_amount',
      sortable: true,
      render: (row) => <span className="font-semibold">{formatINR(row.total_amount)}</span>,
    },
    {
      header: 'Payment',
      accessor: 'payment_status',
      sortable: true,
      render: (row) => (
        <select
          value={row.payment_status}
          onChange={(e) => updateOrder(row.id, { payment_status: e.target.value })}
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none focus:border-brand-500"
        >
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      ),
    },
    {
      header: 'Order Status',
      accessor: 'order_status',
      sortable: true,
      render: (row) => (
        <select
          value={row.order_status}
          onChange={(e) => updateOrder(row.id, { order_status: e.target.value })}
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none focus:border-brand-500"
        >
          <option value="placed">Placed</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      ),
    },
  ];

  return (
    <AdminLayout title="Orders Management">
      <DataTable
        data={orders}
        columns={columns}
        searchPlaceholder="Search by order ID or customer..."
      />
    </AdminLayout>
  );
}
