import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';

const CARDS = [
  { key: 'users', label: 'Users' },
  { key: 'lockedUsers', label: 'Locked Users' },
  { key: 'workspaces', label: 'Workspaces' },
  { key: 'boards', label: 'Boards' },
  { key: 'cards', label: 'Cards' },
];

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['admin', 'stats'], queryFn: adminApi.stats });

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 mb-6">Dashboard</h1>
      {isLoading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {CARDS.map((c) => (
            <div key={c.key} className="bg-white rounded-lg shadow p-5">
              <p className="text-3xl font-bold text-gray-800">{stats?.[c.key] ?? 0}</p>
              <p className="text-sm text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
