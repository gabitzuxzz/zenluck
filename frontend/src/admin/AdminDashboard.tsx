import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import adminApi from '../utils/adminApi';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.get('/stats').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, color: 'text-blue-400' },
    { label: 'Total Cases', value: stats?.totalCases || 0, color: 'text-zen-green' },
    { label: 'Transactions', value: stats?.totalTransactions || 0, color: 'text-yellow-400' },
    { label: 'Total Deposits', value: `$${(stats?.totalDeposits || 0).toFixed(2)}`, color: 'text-green-400' },
    { label: 'Total Spent (Cases)', value: `$${(stats?.totalSpent || 0).toFixed(2)}`, color: 'text-purple-400' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-5"
          >
            <p className="text-xs text-zen-foreground-muted mb-1">{c.label}</p>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
        <div className="space-y-2">
          {stats?.recentTransactions?.length === 0 && (
            <p className="text-sm text-zen-foreground-muted">No transactions yet.</p>
          )}
          {stats?.recentTransactions?.map((tx: any) => (
            <div key={tx.id} className="flex items-center justify-between py-3 px-4 rounded-xl bg-zen-darker/30">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  tx.status === 'CONFIRMED' ? 'bg-green-500' :
                  tx.status === 'PENDING' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <div>
                  <p className="text-sm font-medium">{tx.description || tx.type}</p>
                  <p className="text-xs text-zen-foreground-muted">
                    {tx.user?.username || 'Unknown'} &middot; {new Date(tx.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <span className={`text-sm font-medium ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
