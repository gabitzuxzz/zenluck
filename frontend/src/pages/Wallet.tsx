import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuth } from '../utils/auth';
import api from '../utils/api';

export default function Wallet() {
  const { user, refreshUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const { data: history } = useQuery({
    queryKey: ['wallet-history'],
    queryFn: () => api.get('/wallet/history').then((r) => r.data),
    refetchInterval: 10_000,
  });

  const handleDeposit = async () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount < 1) {
      toast.error('Minimum deposit is $1');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/wallet/deposit', { amount: numAmount });
      if (data.invoice_url) {
        window.open(data.invoice_url, '_blank');
      }
      toast.success('Invoice created! Complete payment in the opened window.');
      setAmount('');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to create deposit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Wallet</h1>
          <p className="text-zen-foreground-muted">Manage your balance and deposits</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="card p-8">
            <p className="text-sm text-zen-foreground-muted mb-1">Available Balance</p>
            <p className="text-4xl font-bold text-zen-green mb-6">
              ${user?.wallet?.balance?.toFixed(2) || '0.00'}
            </p>
            <div className="space-y-4">
              <div>
                <input
                  type="number"
                  placeholder="Amount (USD)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field"
                  min={1}
                  step={0.01}
                />
              </div>
              <button
                onClick={handleDeposit}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Creating invoice...' : 'Deposit with Crypto'}
              </button>
              <p className="text-xs text-zen-foreground-muted text-center">
                Powered by NOWPayments. You&apos;ll be redirected to complete payment.
              </p>
            </div>
          </div>

          <div className="card p-8">
            <h3 className="text-lg font-semibold mb-1">Quick Deposit</h3>
            <p className="text-sm text-zen-foreground-muted mb-6">Select a preset amount</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[10, 25, 50, 100, 250, 500].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(preset.toString())}
                  className="p-3 rounded-2xl border border-zen-border bg-zen-darker/30 
                             text-sm font-medium transition-all duration-300
                             hover:border-zen-green/30 hover:bg-zen-green-muted/20"
                >
                  ${preset}
                </button>
              ))}
            </div>
            <p className="text-xs text-zen-foreground-muted">
              Crypto payments are processed securely via NOWPayments. Funds are credited after network confirmation.
            </p>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
          {!history || history.length === 0 ? (
            <p className="text-sm text-zen-foreground-muted">No transactions yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((tx: any) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-3 px-4 rounded-2xl bg-zen-darker/30"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      tx.status === 'CONFIRMED' ? 'bg-zen-green' :
                      tx.status === 'PENDING' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <p className="text-sm font-medium">{tx.description || tx.type}</p>
                      <p className="text-xs text-zen-foreground-muted">
                        {new Date(tx.createdAt).toLocaleDateString()} &middot; {tx.status.toLowerCase()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${
                    tx.amount > 0 ? 'text-zen-green' : 'text-zen-foreground'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
