import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../utils/auth';

const NAV_ITEMS = [
  { path: '/cases', label: 'Cases' },
  { path: '/inventory', label: 'Inventory' },
];

const AUTH_NAV = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/wallet', label: 'Wallet' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  if (isLanding && !user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zen-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-zen-green flex items-center justify-center">
                  <span className="text-zen-dark font-bold text-sm">$</span>
                </div>
                <span className="font-semibold text-lg tracking-tight">ZenLuck</span>
              </Link>
              <nav className="hidden sm:flex items-center gap-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                      location.pathname === item.path
                        ? 'text-zen-foreground bg-zen-green-muted/50'
                        : 'text-zen-foreground-muted hover:text-zen-foreground hover:bg-zen-green-muted/30'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {AUTH_NAV.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`hidden sm:block px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                        location.pathname === item.path
                          ? 'text-zen-foreground bg-zen-green-muted/50'
                          : 'text-zen-foreground-muted hover:text-zen-foreground hover:bg-zen-green-muted/30'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="flex items-center gap-3 pl-3 border-l border-zen-border">
                    <Link to="/wallet" className="flex items-center gap-2 text-sm">
                      <span className="text-zen-green font-semibold">
                        ${user.wallet?.balance?.toFixed(2) || '0.00'}
                      </span>
                    </Link>
                    <span className="text-zen-foreground-muted text-sm">{user.username}</span>
                    <button onClick={logout} className="btn-ghost text-sm">
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm">Log in</Link>
                  <Link to="/register" className="btn-primary text-sm !py-2">Sign up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
