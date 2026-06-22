import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import adminApi from '../utils/adminApi';

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: 'bg-green-500/20 text-green-400',
  PENDING: 'bg-yellow-500/20 text-yellow-400',
  FAILED: 'bg-red-500/20 text-red-400',
};

const TYPE_COLORS: Record<string, string> = {
  DEPOSIT: 'bg-blue-500/20 text-blue-400',
  CASE_OPEN: 'bg-purple-500/20 text-purple-400',
  WITHDRAWAL: 'bg-orange-500/20 text-orange-400',
};

export default function AdminTransactions() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-transactions', page, statusFilter, typeFilter],
    queryFn: () => adminApi.get('/transactions', {
      params: { page, status: statusFilter || undefined, type: typeFilter || undefined },
    }).then((r) => r.data),
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Transactions & Payments</h1>

      <div className="flex gap-3 mb-6 flex-wrap">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field text-sm w-40"
        >
          <option value="">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          className="input-field text-sm w-40"
        >
          <option value="">All Types</option>
          <option value="DEPOSIT">Deposits</option>
          <option value="CASE_OPEN">Case Opens</option>
          <option value="WITHDRAWAL">Withdrawals</option>
        </select>
        <div className="flex items-center gap-3 ml-auto">
          <span className="text-sm text-zen-foreground-muted">
            {data?.total || 0} total &middot; Page {page}/{data?.pages || 1}
          </span>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zen-border">
                <th className="text-left p-4 text-zen-foreground-muted font-medium">User</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Type</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Amount</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Status</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Description</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Payment ID</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.transactions?.map((tx: any) => (
                <motion.tr
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-zen-border/50 hover:bg-zen-green-muted/10 transition-colors"
                >
                  <td className="p-4">
                    <div>
                      <span className="font-medium">{tx.user?.username || '—'}</span>
                      <p className="text-xs text-zen-foreground-muted">{tx.user?.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${TYPE_COLORS[tx.type] || ''}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`font-semibold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${STATUS_COLORS[tx.status] || ''}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="p-4 text-zen-foreground-muted max-w-[200px] truncate">{tx.description || '—'}</td>
                  <td className="p-4 text-zen-foreground-muted font-mono text-xs">{tx.paymentReference || '—'}</td>
                  <td className="p-4 text-zen-foreground-muted text-xs">{new Date(tx.createdAt).toLocaleString()}</td>
                </motion.tr>
              ))}
              {data?.transactions?.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-zen-foreground-muted">No transactions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data?.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">Prev</button>
          <span className="text-sm text-zen-foreground-muted">Page {page} of {data.pages}</span>
          <button onClick={() => setPage(Math.min(data.pages, page + 1))} disabled={page === data.pages} className="btn-ghost text-sm disabled:opacity-30">Next</button>
        </div>
      )}
    </div>
  );
}
