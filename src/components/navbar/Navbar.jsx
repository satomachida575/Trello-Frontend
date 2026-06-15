import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useNotificationStore } from '../../store/notification.store';
import { authApi } from '../../api/auth.api';
import { searchApi } from '../../api/search.api';
import { usePermission } from '../../hooks/usePermission';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { isAdmin } = usePermission();
  const notifications = useNotificationStore((s) => s.notifications);
  const unread = notifications.filter((n) => !n.isRead).length;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    const q = e.target.value;
    setQuery(q);
    if (q.length >= 2) {
      const data = await searchApi.search(q);
      setResults(data || []);
    } else {
      setResults([]);
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-[#0052cc] text-white h-12 flex items-center px-4 gap-4 relative z-50">
      <Link to="/" className="font-bold text-lg tracking-tight">Trello</Link>

      <div className="relative ml-4">
        <input
          value={query}
          onChange={handleSearch}
          placeholder="Search cards..."
          className="bg-white/20 text-white placeholder-white/70 rounded px-3 py-1 text-sm w-56 focus:outline-none focus:bg-white focus:text-gray-800 focus:placeholder-gray-400"
        />
        {results.length > 0 && (
          <div className="absolute top-full mt-1 left-0 bg-white text-gray-800 rounded shadow-lg w-72 max-h-64 overflow-y-auto z-50">
            {results.map((card) => (
              <div
                key={card.id}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                onClick={() => {
                  navigate(`/b/${card.list.board.id}`);
                  setResults([]);
                  setQuery('');
                }}
              >
                <p className="font-medium">{card.title}</p>
                <p className="text-xs text-gray-500">{card.list.board.name} - {card.list.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        {isAdmin && (
          <Link to="/admin" className="text-sm px-2 py-1 rounded bg-white/20 hover:bg-white/30">Admin</Link>
        )}
        <div className="relative">
          <button className="relative p-1 rounded hover:bg-white/20">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {unread}
              </span>
            )}
          </button>
        </div>

        <div className="relative group">
          <button className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center font-semibold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </button>
          <div className="absolute right-0 top-full mt-1 bg-white text-gray-800 rounded shadow-lg w-48 hidden group-hover:block">
            <div className="px-3 py-2 border-b">
              <p className="font-medium text-sm">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
