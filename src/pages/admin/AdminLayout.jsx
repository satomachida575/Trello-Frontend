import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/workspaces', label: 'Workspaces' },
  { to: '/admin/audit', label: 'Audit Log' },
  { to: '/admin/billing', label: 'Billing' },
];

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-56 bg-gray-900 text-gray-300 flex flex-col">
        <div className="h-12 flex items-center px-4 font-bold text-white border-b border-gray-800">
          Admin Panel
        </div>
        <nav className="flex-1 py-3">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `block px-4 py-2 text-sm ${isActive ? 'bg-primary text-white' : 'hover:bg-gray-800'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-800 text-xs">
          <p className="text-white">{user?.name}</p>
          <p className="text-gray-500">{user?.systemRole}</p>
          <Link to="/" className="text-primary hover:underline mt-1 inline-block">← Back to app</Link>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
