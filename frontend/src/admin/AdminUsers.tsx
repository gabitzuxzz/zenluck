import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import adminApi from '../utils/adminApi';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [balanceInput, setBalanceInput] = useState('');
  const [balanceMode, setBalanceMode] = useState<'add' | 'set'>('set');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: () => adminApi.get('/users', { params: { page, search: search || undefined } }).then((r) => r.data),
  });

  const updateBalance = useMutation({
    mutationFn: ({ userId, amount }: { userId: string; amount: number }) =>
      adminApi.post(`/users/${userId}/balance`, { amount }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(`Balance updated: $${res.data.balance.toFixed(2)}`);
      setEditingUser(null);
      setBalanceInput('');
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Failed'),
  });

  const setBalance = useMutation({
    mutationFn: ({ userId, amount }: { userId: string; amount: number }) =>
      adminApi.put(`/users/${userId}/balance`, { amount }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(`Balance set to $${res.data.balance.toFixed(2)}`);
      setEditingUser(null);
      setBalanceInput('');
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Failed'),
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Users</h1>

      <div className="flex gap-3 mb-6">
        <input
          placeholder="Search username or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="input-field max-w-sm"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zen-border">
                <th className="text-left p-4 text-zen-foreground-muted font-medium">User</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Email</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Balance</th>
                <th className="text-left p-4 text-zen-foreground-muted font-medium">Joined</th>
                <th className="text-right p-4 text-zen-foreground-muted font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.users?.map((user: any) => (
                <tr key={user.id} className="border-b border-zen-border/50 hover:bg-zen-green-muted/10 transition-colors">
                  <td className="p-4">
                    <span className="font-medium">{user.username}</span>
                  </td>
                  <td className="p-4 text-zen-foreground-muted">{user.email}</td>
                  <td className="p-4">
                    <span className="font-semibold text-zen-green">${user.wallet?.balance?.toFixed(2) || '0.00'}</span>
                  </td>
                  <td className="p-4 text-zen-foreground-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    {editingUser?.id === user.id ? (
                      <div className="flex items-center gap-2 justify-end">
                        <select
                          value={balanceMode}
                          onChange={(e) => setBalanceMode(e.target.value as 'add' | 'set')}
                          className="input-field text-xs w-16 !py-1"
                        >
                          <option value="set">Set</option>
                          <option value="add">Add</option>
                        </select>
                        <input
                          type="number"
                          value={balanceInput}
                          onChange={(e) => setBalanceInput(e.target.value)}
                          className="input-field text-xs w-24 !py-1"
                          placeholder="Amount"
                          autoFocus
                        />
                        <button
                          onClick={() => {
                            const amt = parseFloat(balanceInput);
                            if (isNaN(amt)) return toast.error('Invalid amount');
                            if (balanceMode === 'set') {
                              setBalance.mutate({ userId: user.id, amount: amt });
                            } else {
                              updateBalance.mutate({ userId: user.id, amount: amt });
                            }
                          }}
                          className="text-xs text-zen-green hover:underline font-medium"
                        >
                          Save
                        </button>
                        <button onClick={() => setEditingUser(null)} className="text-xs text-zen-foreground-muted hover:underline">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditingUser(user); setBalanceInput(user.wallet?.balance?.toFixed(2) || '0'); }} className="text-xs text-blue-400 hover:underline">
                        Edit Balance
                      </button>
                    )}
                  </td>
                </tr>
              ))}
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
