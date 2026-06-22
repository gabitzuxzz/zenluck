import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../utils/api';
import RarityBadge from '../components/RarityBadge';

const RARITIES = ['ALL', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#8fa893',
  UNCOMMON: '#4ade80',
  RARE: '#60a5fa',
  EPIC: '#a78bfa',
  LEGENDARY: '#fb923c',
  MYTHIC: '#f87171',
};

interface Deliverable {
  id: string;
  content: string;
  status: string;
}

interface InventoryItem {
  id: string;
  createdAt: string;
  deliverableId: string | null;
  deliverable: Deliverable | null;
  caseItem: {
    id: string;
    name: string;
    imageUrl: string | null;
    rarity: string;
    value: number;
    case: { id: string; name: string; slug: string; price: number };
  };
}

export default function Inventory() {
  const [filter, setFilter] = useState('ALL');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [claimResult, setClaimResult] = useState<{ content: string } | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const queryClient = useQueryClient();

  const { data: items, isLoading } = useQuery<InventoryItem[]>({
    queryKey: ['inventory', filter],
    queryFn: () => api.get('/inventory', { params: filter !== 'ALL' ? { rarity: filter } : {} }).then((r) => r.data),
  });

  const claimMutation = useMutation({
    mutationFn: (inventoryItemId: string) => api.post('/inventory/claim', { inventoryItemId }).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      if (data.alreadyClaimed) {
        setClaimResult({ content: data.content });
      } else if (data.noDeliverable) {
        toast.error('No deliverable available for this item');
      } else {
        setClaimResult({ content: data.content });
        setShowReveal(true);
      }
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Claim failed'),
  });

  const sortedItems = [...(items || [])].sort(
    (a, b) => Object.keys(RARITY_COLORS).indexOf(b.caseItem.rarity) - Object.keys(RARITY_COLORS).indexOf(a.caseItem.rarity)
  );

  const totalValue = sortedItems.reduce((sum, item) => sum + item.caseItem.value, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Inventory</h1>
            <p className="text-zen-foreground-muted">
              {sortedItems.length} items &middot; Total value: <span className="text-zen-green font-medium">${totalValue.toFixed(2)}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {RARITIES.map((rarity) => (
            <button
              key={rarity}
              onClick={() => setFilter(rarity)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                filter === rarity
                  ? 'bg-zen-green-muted/50 text-zen-foreground border border-zen-green/20'
                  : 'text-zen-foreground-muted hover:text-zen-foreground hover:bg-zen-green-muted/30'
              }`}
            >
              {rarity === 'ALL' ? 'All Items' : rarity.charAt(0) + rarity.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-zen-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-zen-foreground-muted">No items yet. Open some cases to build your collection!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {sortedItems.map((item: InventoryItem, idx: number) => {
              const hasDeliverable = !!item.deliverable || (item as any).deliverableId !== null;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.02 }}
                  onClick={() => { setSelectedItem(item); setClaimResult(null); }}
                  className="card-hover p-4 text-center group cursor-pointer relative"
                >
                  {hasDeliverable && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-zen-green flex items-center justify-center z-10" title="Has deliverable">
                      <svg className="w-3 h-3 text-zen-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  <div
                    className="w-full aspect-square rounded-xl mb-3 flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: `${RARITY_COLORS[item.caseItem.rarity] || '#2ecc71'}12` }}
                  >
                    {item.caseItem.imageUrl ? (
                      <img src={item.caseItem.imageUrl} alt={item.caseItem.name} className="w-full h-full object-contain p-2" />
                    ) : (
                      <span className="text-2xl font-bold" style={{ color: RARITY_COLORS[item.caseItem.rarity] || '#2ecc71' }}>
                        {item.caseItem.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium truncate mb-1">{item.caseItem.name}</p>
                  <RarityBadge rarity={item.caseItem.rarity} />
                  <p className="text-xs text-zen-foreground-muted mt-1">${item.caseItem.value.toFixed(2)}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && !showReveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md card p-0 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full aspect-square flex items-center justify-center" style={{ backgroundColor: `${RARITY_COLORS[selectedItem.caseItem.rarity]}10` }}>
                {selectedItem.caseItem.imageUrl ? (
                  <img src={selectedItem.caseItem.imageUrl} alt={selectedItem.caseItem.name} className="w-48 h-48 object-contain" />
                ) : (
                  <span className="text-6xl font-bold" style={{ color: RARITY_COLORS[selectedItem.caseItem.rarity] }}>
                    {selectedItem.caseItem.name.charAt(0)}
                  </span>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold">{selectedItem.caseItem.name}</h2>
                  <span className="text-xl font-bold text-zen-green">${selectedItem.caseItem.value.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <RarityBadge rarity={selectedItem.caseItem.rarity} />
                </div>
                <div className="space-y-2 text-sm mb-6">
                  <div className="flex justify-between py-2 border-b border-zen-border">
                    <span className="text-zen-foreground-muted">From Case</span>
                    <span className="font-medium">{selectedItem.caseItem.case.name}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-zen-border">
                    <span className="text-zen-foreground-muted">Case Price</span>
                    <span className="font-medium">${selectedItem.caseItem.case.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-zen-border">
                    <span className="text-zen-foreground-muted">Won On</span>
                    <span className="font-medium">{new Date(selectedItem.createdAt).toLocaleDateString()} {new Date(selectedItem.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-zen-foreground-muted">ROI</span>
                    <span className={`font-medium ${selectedItem.caseItem.value >= selectedItem.caseItem.case.price ? 'text-zen-green' : 'text-red-400'}`}>
                      {selectedItem.caseItem.value >= selectedItem.caseItem.case.price ? '+' : ''}
                      {((selectedItem.caseItem.value - selectedItem.caseItem.case.price) / selectedItem.caseItem.case.price * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                {(selectedItem.deliverable || selectedItem.deliverableId) ? (
                  <button
                    onClick={() => { setClaimResult({ content: selectedItem.deliverable!.content }); setShowReveal(true); }}
                    className="w-full bg-zen-green text-zen-dark font-semibold py-3 rounded-2xl hover:bg-zen-green-light transition-all active:scale-[0.98]"
                  >
                    View Deliverable
                  </button>
                ) : (
                  <button
                    onClick={() => claimMutation.mutate(selectedItem.id)}
                    disabled={claimMutation.isPending}
                    className="w-full bg-zen-green text-zen-dark font-semibold py-3 rounded-2xl hover:bg-zen-green-light transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {claimMutation.isPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-zen-dark border-t-transparent rounded-full animate-spin" />
                        Claiming...
                      </span>
                    ) : (
                      'Claim Prize'
                    )}
                  </button>
                )}
                <button onClick={() => setSelectedItem(null)} className="w-full mt-2 btn-ghost text-sm">Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reveal Modal */}
      <AnimatePresence>
        {showReveal && claimResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
            onClick={() => { setShowReveal(false); setSelectedItem(null); setClaimResult(null); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative rounded-3xl border-2 overflow-hidden" style={{ borderColor: RARITY_COLORS[selectedItem?.caseItem.rarity || 'COMMON'] + '60' }}>
                <div className="absolute inset-0 bg-gradient-to-b from-zen-dark via-zen-dark to-zen-darker" />
                <div className="relative p-8 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', damping: 12 }}
                    className="w-24 h-24 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                    style={{ backgroundColor: RARITY_COLORS[selectedItem?.caseItem.rarity || 'COMMON'] + '20' }}
                  >
                    {selectedItem?.caseItem.imageUrl ? (
                      <img src={selectedItem.caseItem.imageUrl} alt="" className="w-full h-full object-contain p-2" />
                    ) : (
                      <svg className="w-10 h-10" style={{ color: RARITY_COLORS[selectedItem?.caseItem.rarity || 'COMMON'] }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                      </svg>
                    )}
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-xs text-zen-foreground-muted uppercase tracking-widest mb-2"
                  >
                    Your deliverable
                  </motion.p>
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-xl font-bold mb-6"
                  >
                    {selectedItem?.caseItem.name}
                  </motion.h2>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-zen-dark/80 border border-zen-border rounded-2xl p-5 mb-6"
                  >
                    <p className="text-xs text-zen-foreground-muted mb-2 uppercase tracking-wider">Code / Credentials</p>
                    <p className="font-mono text-lg text-zen-foreground break-all leading-relaxed select-all">
                      {claimResult.content}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="flex gap-3"
                  >
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(claimResult.content);
                        toast.success('Copied to clipboard!');
                      }}
                      className="flex-1 bg-zen-green text-zen-dark font-semibold py-3 rounded-2xl hover:bg-zen-green-light transition-all active:scale-[0.98]"
                    >
                      Copy to Clipboard
                    </button>
                    <button
                      onClick={() => { setShowReveal(false); setSelectedItem(null); setClaimResult(null); }}
                      className="btn-secondary"
                    >
                      Done
                    </button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
