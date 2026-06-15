import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';

export default function AdminAudit() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'audit', action, page],
    queryFn: () => adminApi.listAudit({ action, page, limit: 30 }),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const pages = Math.ceil(total / 30) || 1;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-gray-800">Audit Log ({total})</h1>
        <button onClick={() => adminApi.exportAuditCsv()} className="btn-primary text-sm">Export CSV</button>
      </div>

      <input
        value={action}
        onChange={(e) => { setAction(e.target.value); setPage(1); }}
        placeholder="Filter by action (e.g. USER_LOCK)..."
        className="border rounded px-3 py-1.5 text-sm w-72 mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-2">Time</th>
              <th className="px-4 py-2">Actor</th>
              <th className="px-4 py-2">Action</th>
              <th className="px-4 py-2">Target</th>
              <th className="px-4 py-2">IP</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>}
            {items.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="px-4 py-2 text-gray-500 text-xs">{new Date(a.createdAt).toLocaleString()}</td>
                <td className="px-4 py-2 text-gray-600">{a.actor?.email || a.actorId}</td>
                <td className="px-4 py-2"><span className="text-xs font-medium bg-gray-100 rounded px-2 py-0.5">{a.action}</span></td>
                <td className="px-4 py-2 text-gray-500 text-xs font-mono">{a.targetId || '-'}</td>
                <td className="px-4 py-2 text-gray-500 text-xs">{a.ipAddress || '-'}</td>
              </tr>
            ))}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No audit records</td></tr>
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
