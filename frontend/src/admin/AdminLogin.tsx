import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAdmin } from '../utils/adminAuth';

export default function AdminLogin() {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAdmin();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Enter admin token');
      return;
    }
    setLoading(true);
    const ok = await login(token.trim());
    setLoading(false);
    if (ok) {
      navigate('/admin-panel-zenluck/dashboard');
    } else {
      setError('Invalid admin token');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zen-dark px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 font-bold text-xl">A</span>
          </div>
          <h1 className="text-2xl font-semibold">Admin Panel</h1>
          <p className="text-zen-foreground-muted text-sm mt-1">Authenticate with your admin token</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              placeholder="Admin token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="input-field font-mono text-sm"
              autoFocus
            />
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500 text-white font-semibold py-3 rounded-2xl transition-all hover:bg-red-400 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Authenticate'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
