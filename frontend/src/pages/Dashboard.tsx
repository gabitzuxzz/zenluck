import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../utils/auth';
import api from '../utils/api';
import RarityBadge from '../components/RarityBadge';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#8fa893',
  UNCOMMON: '#4ade80',
  RARE: '#60a5fa',
  EPIC: '#a78bfa',
  LEGENDARY: '#fb923c',
  MYTHIC: '#f87171',
};

export default function Dashboard() {
  const { user } = useAuth();

  const { data: recentOpens } = useQuery({
    queryKey: ['recent-opens'],
    queryFn: () => api.get('/wallet/history').then((r) => r.data),
    refetchInterval: 10_000,
  });

  const { data: inventory } = useQuery({
    queryKey: ['inventory-preview'],
    queryFn: () => api.get('/inventory').then((r) => r.data),
  });

  const recentTransactions = recentOpens?.slice(0, 5) || [];
  const inventoryItems = inventory?.slice(0, 8) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-1">
            Welcome back, {user?.username}
          </h1>
          <p className="text-zen-foreground-muted">Here&apos;s an overview of your activity</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="card p-6">
            <p className="text-sm text-zen-foreground-muted mb-1">Balance</p>
            <p className="text-3xl font-bold text-zen-green">
              ${user?.wallet?.balance?.toFixed(2) || '0.00'}
            </p>
            <Link to="/wallet" className="text-sm text-zen-green hover:underline mt-2 inline-block">
              Deposit funds &rarr;
            </Link>
          </div>
          <div className="card p-6">
            <p className="text-sm text-zen-foreground-muted mb-1">Inventory Items</p>
            <p className="text-3xl font-bold">{inventoryItems.length || 0}</p>
            <Link to="/inventory" className="text-sm text-zen-green hover:underline mt-2 inline-block">
              View inventory &rarr;
            </Link>
          </div>
          <div className="card p-6">
            <p className="text-sm text-zen-foreground-muted mb-1">Cases Opened</p>
            <p className="text-3xl font-bold">{recentOpens?.filter((t: any) => t.type === 'CASE_OPEN').length || 0}</p>
            <Link to="/cases" className="text-sm text-zen-green hover:underline mt-2 inline-block">
              Open cases &rarr;
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-zen-foreground-muted">No activity yet. Start by opening a case!</p>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((tx: any) => (
                  <div key={tx.id} className="flex items-center justify-between py-2 border-b border-zen-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{tx.description || tx.type}</p>
                      <p className="text-xs text-zen-foreground-muted">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-sm font-medium ${tx.amount > 0 ? 'text-zen-green' : 'text-zen-foreground'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Items</h3>
              <Link to="/inventory" className="text-sm text-zen-green hover:underline">View all</Link>
            </div>
            {inventoryItems.length === 0 ? (
              <p className="text-sm text-zen-foreground-muted">No items yet. Open a case to get started!</p>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {inventoryItems.map((item: any) => (
                  <div key={item.id} className="card p-3 text-center hover:bg-zen-green-muted/15 transition-colors">
                    <div
                      className="w-full aspect-square rounded-xl mb-2 flex items-center justify-center overflow-hidden"
                      style={{ backgroundColor: `${RARITY_COLORS[item.caseItem.rarity] || '#2ecc71'}10` }}
                    >
                      {item.caseItem.imageUrl ? (
                        <img src={item.caseItem.imageUrl} alt={item.caseItem.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <span className="text-lg font-bold" style={{ color: RARITY_COLORS[item.caseItem.rarity] || '#2ecc71' }}>
                          {item.caseItem.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium truncate">{item.caseItem.name}</p>
                    <RarityBadge rarity={item.caseItem.rarity} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
