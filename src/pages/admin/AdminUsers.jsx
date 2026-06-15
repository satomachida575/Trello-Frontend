import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { usePermission } from '../../hooks/usePermission';
import { useAuthStore } from '../../store/auth.store';

const ROLES = ['USER', 'ADMIN', 'SUPER_ADMIN'];

export default function AdminUsers() {
  const qc = useQueryClient();
  const { isSuperAdmin } = usePermission();
  const me = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', search, page],
    queryFn: () => adminApi.listUsers({ search, page, limit: 20 }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'users'] });
  const setRole = useMutation({ mutationFn: ({ id, role }) => adminApi.setUserRole(id, role), onSuccess: invalidate });
  const setLock = useMutation({ mutationFn: ({ id, locked }) => adminApi.setUserLock(id, locked), onSuccess: invalidate });
  const del = useMutation({ mutationFn: (id) => adminApi.deleteUser(id), onSuccess: invalidate });

  const items = data?.items || [];
  const total = data?.total || 0;
  const pages = Math.ceil(total / 20) || 1;

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Users ({total})</h1>
      <input
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        placeholder="Search name or email..."
        className="border rounded px-3 py-1.5 text-sm w-72 mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>}
            {items.map((u) => {
              const self = u.id === me?.id;
              return (
                <tr key={u.id} className="border-t">
                  <td className="px-4 py-2">{u.name}{self && <span className="text-xs text-gray-400"> (you)</span>}</td>
                  <td className="px-4 py-2 text-gray-600">{u.email}</td>
                  <td className="px-4 py-2">
                    {isSuperAdmin && !self ? (
                      <select
                        value={u.systemRole}
                        onChange={(e) => setRole.mutate({ id: u.id, role: e.target.value })}
                        className="border rounded px-2 py-1 text-xs"
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className="text-xs font-medium">{u.systemRole}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {u.isLocked
                      ? <span className="text-xs text-red-600 font-medium">Locked</span>
                      : <span className="text-xs text-green-600">Active</span>}
                  </td>
                  <td className="px-4 py-2 text-right space-x-2">
                    {!self && (
                      <>
                        <button
                          onClick={() => setLock.mutate({ id: u.id, locked: !u.isLocked })}
                          className="text-xs text-amber-600 hover:underline"
                        >
                          {u.isLocked ? 'Unlock' : 'Lock'}
                        </button>
                        <button
                          onClick={() => window.confirm(`Delete ${u.email}?`) && del.mutate(u.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No users</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pager page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center gap-2 mt-4 text-sm">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className="btn-ghost disabled:opacity-40">Prev</button>
      <span className="text-gray-600">{page} / {pages}</span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)} className="btn-ghost disabled:opacity-40">Next</button>
    </div>
  );
}
