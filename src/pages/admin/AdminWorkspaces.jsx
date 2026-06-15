import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';

export default function AdminWorkspaces() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'workspaces', search, page],
    queryFn: () => adminApi.listWorkspaces({ search, page, limit: 20 }),
  });

  const del = useMutation({
    mutationFn: (id) => adminApi.deleteWorkspace(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'workspaces'] }),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const pages = Math.ceil(total / 20) || 1;

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Workspaces ({total})</h1>
      <input
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        placeholder="Search workspace..."
        className="border rounded px-3 py-1.5 text-sm w-72 mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Members</th>
              <th className="px-4 py-2">Boards</th>
              <th className="px-4 py-2">Created</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>}
            {items.map((w) => (
              <tr key={w.id} className="border-t">
                <td className="px-4 py-2">{w.name}</td>
                <td className="px-4 py-2 text-gray-600">{w._count?.members ?? 0}</td>
                <td className="px-4 py-2 text-gray-600">{w._count?.boards ?? 0}</td>
                <td className="px-4 py-2 text-gray-500 text-xs">{new Date(w.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => window.confirm(`Delete workspace "${w.name}"? This removes all its boards.`) && del.mutate(w.id)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No workspaces</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center gap-2 mt-4 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost disabled:opacity-40">Prev</button>
          <span className="text-gray-600">{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="btn-ghost disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
