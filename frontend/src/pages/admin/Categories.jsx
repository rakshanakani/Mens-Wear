import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { handleImageError, FALLBACK_IMAGE } from '../../lib/utils';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import CategoryModal from '../../components/admin/CategoryModal';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  async function loadData() {
    const { data } = await api.get('/categories');
    setCategories(data.categories || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id) {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  }

  const columns = [
    {
      header: 'Category',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image_url || FALLBACK_IMAGE}
            alt={row.name}
            onError={handleImageError}
            className="h-10 w-10 rounded-lg object-cover"
          />
          <span className="font-semibold text-stone-900">{row.name}</span>
        </div>
      ),
    },
    { header: 'Slug', accessor: 'slug', sortable: true },
    { header: 'Products', accessor: 'product_count', sortable: true },
    {
      header: 'Featured',
      accessor: 'is_featured',
      render: (row) => (row.is_featured ? 'Yes' : 'No'),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setEditing(row);
              setModalOpen(true);
            }}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-brand-600"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Categories Management">
      <DataTable
        data={categories}
        columns={columns}
        searchPlaceholder="Search categories..."
        actions={
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        }
      />

      <CategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        category={editing}
        onSaved={loadData}
      />
    </AdminLayout>
  );
}
