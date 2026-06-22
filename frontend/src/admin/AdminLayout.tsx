import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAdmin } from '../utils/adminAuth';

const NAV = [
  { to: '/admin-panel-zenluck/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin-panel-zenluck/cases', label: 'Cases', icon: '🎁' },
  { to: '/admin-panel-zenluck/users', label: 'Users', icon: '👤' },
  { to: '/admin-panel-zenluck/transactions', label: 'Transactions', icon: '💳' },
  { to: '/admin-panel-zenluck/inventory', label: 'Inventory', icon: '📦' },
];

export default function AdminLayout() {
  const { logout } = useAdmin();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin-panel-zenluck');
  };

  return (
    <div className="min-h-screen bg-zen-dark flex">
      <aside className="w-56 border-r border-zen-border bg-zen-darker/50 flex flex-col">
        <div className="p-5 border-b border-zen-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
              <span className="text-red-500 font-bold text-sm">A</span>
            </div>
            <div>
              <span className="font-semibold text-sm">Admin Panel</span>
              <p className="text-[10px] text-zen-foreground-muted">ZenLuck</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                    : 'text-zen-foreground-muted hover:text-zen-foreground hover:bg-zen-green-muted/20'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-zen-border">
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2.5 rounded-xl text-sm font-medium text-zen-foreground-muted hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-left"
          >
            Logout
          </button>
          <a
            href="/"
            className="block mt-1 px-3 py-2 rounded-xl text-xs text-zen-foreground-muted hover:text-zen-foreground transition-all"
          >
            &larr; Back to site
          </a>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
