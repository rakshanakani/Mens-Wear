import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { formatINR, handleImageError, FALLBACK_IMAGE } from '../../lib/utils';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import ProductModal from '../../components/admin/ProductModal';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  async function loadData() {
    const [pRes, cRes] = await Promise.all([
      api.get('/products?includeAll=true&limit=100'),
      api.get('/categories'),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  }

  const columns = [
    {
      header: 'Product',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.images?.[0] || FALLBACK_IMAGE}
            alt={row.name}
            onError={handleImageError}
            className="h-11 w-10 rounded-lg object-cover"
          />
          <div>
            <div className="font-semibold text-stone-900">{row.name}</div>
            <div className="text-xs text-stone-500">{row.brand}</div>
          </div>
        </div>
      ),
    },
    { header: 'Category', accessor: 'category_name', sortable: true },
    {
      header: 'Price',
      accessor: 'price',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-semibold">{formatINR(row.discount_price || row.price)}</span>
          {row.discount_price && (
            <span className="ml-1.5 text-xs text-stone-400 line-through">
              {formatINR(row.price)}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Stock',
      accessor: 'stock',
      sortable: true,
      render: (row) => (
        <span className={row.stock <= 10 ? 'font-bold text-amber-600' : 'text-stone-700'}>
          {row.stock}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (row) => (
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
            row.status === 'active'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-stone-200 text-stone-700'
          }`}
        >
          {row.status.replace('_', ' ')}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link
            to={`/product/${row.id}`}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            title="View"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            onClick={() => {
              setEditing(row);
              setModalOpen(true);
            }}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-brand-600"
            title="Edit"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Products Management">
      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search products or brands..."
        actions={
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        }
      />

      <ProductModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        product={editing}
        categories={categories}
        onSaved={loadData}
      />
    </AdminLayout>
  );
}
