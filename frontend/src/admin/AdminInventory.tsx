import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import adminApi from '../utils/adminApi';

export default function AdminInventory() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-inventory', page],
    queryFn: () => adminApi.get('/inventory', { params: { page } }).then((r) => r.data),
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Inventory</h1>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zen-border">
                <th className="text-left p-4 text-zen-foreground-muted font-medium">User</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Item</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Rarity</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Value</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">From Case</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.items?.map((item: any) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-zen-border/50 hover:bg-zen-green-muted/10 transition-colors"
                >
                  <td className="p-4">
                    <span className="font-medium">{item.user?.username || '—'}</span>
                    <p className="text-xs text-zen-foreground-muted">{item.user?.email}</p>
                  </td>
                  <td className="p-4 font-medium">{item.caseItem?.name}</td>
                  <td className="p-4">
                    <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${
                      item.caseItem?.rarity === 'COMMON' ? 'bg-gray-500/20 text-gray-400' :
                      item.caseItem?.rarity === 'UNCOMMON' ? 'bg-green-500/20 text-green-400' :
                      item.caseItem?.rarity === 'RARE' ? 'bg-blue-500/20 text-blue-400' :
                      item.caseItem?.rarity === 'EPIC' ? 'bg-purple-500/20 text-purple-400' :
                      item.caseItem?.rarity === 'LEGENDARY' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {item.caseItem?.rarity}
                    </span>
                  </td>
                  <td className="p-4">${item.caseItem?.value?.toFixed(2)}</td>
                  <td className="p-4 text-zen-foreground-muted">{item.caseItem?.case?.name || '—'}</td>
                  <td className="p-4 text-zen-foreground-muted text-xs">{new Date(item.createdAt).toLocaleString()}</td>
                </motion.tr>
              ))}
              {data?.items?.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-zen-foreground-muted">No inventory items.</td></tr>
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
