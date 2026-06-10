import { useAuthStore } from '../store/auth.store';

const RANK = { USER: 0, ADMIN: 1, SUPER_ADMIN: 2 };

export function usePermission() {
  const user = useAuthStore((s) => s.user);
  const systemRole = user?.systemRole || 'USER';

  return {
    systemRole,
    hasRole: (role) => RANK[systemRole] >= RANK[role],
    isAdmin: RANK[systemRole] >= RANK.ADMIN,
    isSuperAdmin: systemRole === 'SUPER_ADMIN',
  };
}
