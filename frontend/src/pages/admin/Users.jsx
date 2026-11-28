import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';

export default function Users() {
  const [users, setUsers] = useState([]);

  async function loadData() {
    const { data } = await api.get('/users');
    setUsers(data.users || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function changeRole(id, role) {
    try {
      await api.put(`/users/${id}/role`, { role });
      toast.success('Role updated');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  }

  const columns = [
    { header: 'Name', accessor: 'name', sortable: true },
    { header: 'Email', accessor: 'email', sortable: true },
    {
      header: 'Role',
      accessor: 'role',
      sortable: true,
      render: (row) => (
        <select
          value={row.role}
          onChange={(e) => changeRole(row.id, e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize outline-none focus:border-brand-500"
        >
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      ),
    },
    {
      header: 'Joined Date',
      accessor: 'created_at',
      sortable: true,
      render: (row) => new Date(row.created_at).toLocaleDateString('en-IN'),
    },
    {
      header: 'Actions',
      render: (row) => (
        <button
          onClick={() => handleDelete(row.id)}
          className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
          title="Delete user"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="Users Management">
      <DataTable data={users} columns={columns} searchPlaceholder="Search by name or email..." />
    </AdminLayout>
  );
}
