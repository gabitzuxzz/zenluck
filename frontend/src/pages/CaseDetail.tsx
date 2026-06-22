import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../utils/auth';
import RarityBadge from '../components/RarityBadge';

interface CaseItemData {
  id: string;
  name: string;
  imageUrl: string | null;
  rarity: string;
  value: number;
  weight: number;
}

interface CaseData {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  color: string;
  imageUrl: string | null;
  items: CaseItemData[];
}

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#8fa893',
  UNCOMMON: '#4ade80',
  RARE: '#60a5fa',
  EPIC: '#a78bfa',
  LEGENDARY: '#fb923c',
  MYTHIC: '#f87171',
};

const ITEM_WIDTH = 130;
const ITEM_GAP = 12;
const REEL_LENGTH = 60;

function generateReel(items: CaseItemData[]): CaseItemData[] {
  const reel: CaseItemData[] = [];
  for (let i = 0; i < REEL_LENGTH; i++) {
    reel.push(items[Math.floor(Math.random() * items.length)]);
  }
  return reel;
}

function SpinnerReel({
  items,
  winningItem,
  onComplete,
}: {
  items: CaseItemData[];
  winningItem: CaseItemData;
  onComplete: (item: CaseItemData) => void;
}) {
  const [reel] = useState(() => generateReel(items));
  const containerRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const [spinning, setSpinning] = useState(true);
  const hasCompleted = useRef(false);

  const totalItems = reel.length;
  const centerIndex = Math.floor(totalItems / 2);
  const finalReel = [...reel];
  finalReel[centerIndex] = winningItem;

  const finalOffset = centerIndex * (ITEM_WIDTH + ITEM_GAP) - (containerRef.current?.clientWidth || 600) / 2 + ITEM_WIDTH / 2;

  useEffect(() => {
    const el = reelRef.current;
    if (!el) return;

    el.style.transition = 'none';
    el.style.transform = 'translateX(0px)';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = 'transform 4.5s cubic-bezier(0.15, 0.85, 0.20, 1)';
        el.style.transform = `translateX(-${finalOffset}px)`;
      });
    });

    const handleEnd = () => {
      if (hasCompleted.current) return;
      hasCompleted.current = true;
      setSpinning(false);
      onComplete(winningItem);
    };

    el.addEventListener('transitionend', handleEnd, { once: true });
    return () => el.removeEventListener('transitionend', handleEnd);
  }, []);

  return (
    <div className="relative">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-full bg-zen-green z-20 pointer-events-none"
        style={{ boxShadow: '0 0 12px 2px rgba(46,204,113,0.3)' }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[134px] h-full border-x-2 border-zen-green/40 z-20 pointer-events-none rounded-md" />

      <div ref={containerRef} className="overflow-hidden rounded-2xl bg-zen-darker/80 border border-zen-border">
        <div ref={reelRef} className="flex py-5 px-2">
          {finalReel.map((item, idx) => {
            const isWin = idx === centerIndex && !spinning;
            return (
              <div
                key={`${item.id}-${idx}`}
                className="flex-shrink-0 rounded-xl border transition-all duration-500 mx-[6px]"
                style={{
                  width: ITEM_WIDTH,
                  borderColor: isWin ? RARITY_COLORS[item.rarity] : 'rgba(26,46,34,0.3)',
                  backgroundColor: isWin ? `${RARITY_COLORS[item.rarity]}12` : 'rgba(11,15,12,0.5)',
                  boxShadow: isWin ? `0 0 20px ${RARITY_COLORS[item.rarity]}20` : 'none',
                }}
              >
                <div className="p-3">
                  <div
                    className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: `${RARITY_COLORS[item.rarity]}10` }}
                  >
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="text-xl font-bold" style={{ color: RARITY_COLORS[item.rarity] }}>
                        {item.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium truncate text-center leading-tight">{item.name}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function CaseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [opening, setOpening] = useState(false);
  const [result, setResult] = useState<{ item: CaseItemData; roll: number; hasDeliverable?: boolean } | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const { data: caseItem, isLoading } = useQuery<CaseData>({
    queryKey: ['case', slug],
    queryFn: () => api.get(`/cases/${slug}`).then((r) => r.data),
    enabled: !!slug,
  });

  const handleOpen = async () => {
    if (!user) {
      toast.error('Please login to open a case');
      navigate('/login');
      return;
    }
    if (!caseItem || opening) return;

    setOpening(true);
    setResult(null);
    setShowAnimation(false);
    setShowResult(false);

    try {
      const { data } = await api.post('/cases/open', { caseId: caseItem.id });
      setResult(data);
      setShowAnimation(true);
      await refreshUser();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to open case');
      setOpening(false);
    }
  };

  const handleAnimationComplete = useCallback(async () => {
    setShowResult(true);
    setOpening(false);
  }, []);

  if (isLoading || !caseItem) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-zen-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sortedItems = [...caseItem.items].sort((a, b) => b.weight - a.weight);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button onClick={() => navigate('/cases')} className="btn-ghost mb-8">
        &larr; Back to cases
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card p-8 mb-6">
            <div className="flex items-center gap-6 mb-8">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: caseItem.color + '20' }}
              >
                {caseItem.imageUrl ? (
                  <img src={caseItem.imageUrl} alt={caseItem.name} className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="text-3xl font-bold" style={{ color: caseItem.color }}>
                    {caseItem.name.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-1">{caseItem.name}</h1>
                <p className="text-zen-foreground-muted text-sm">{caseItem.description}</p>
                <p className="text-zen-green font-semibold text-sm mt-1">{caseItem.items.length} items</p>
              </div>
            </div>

            <div className="mb-6">
              {showAnimation && result ? (
                <SpinnerReel
                  items={sortedItems}
                  winningItem={result.item}
                  onComplete={handleAnimationComplete}
                />
              ) : (
                <div className="rounded-2xl bg-zen-darker/60 border border-zen-border py-6 px-4">
                  <div className="flex justify-center gap-3 overflow-hidden">
                    {sortedItems.slice(0, 7).map((item) => (
                      <div
                        key={item.id}
                        className="flex-shrink-0 rounded-xl border border-zen-border/30 p-3 opacity-40"
                        style={{ width: ITEM_WIDTH }}
                      >
                        <div
                          className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center"
                          style={{ backgroundColor: `${RARITY_COLORS[item.rarity]}10` }}
                        >
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" />
                          ) : (
                            <span className="text-lg font-bold" style={{ color: RARITY_COLORS[item.rarity] }}>
                              {item.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-medium truncate text-center">{item.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <AnimatePresence>
              {showResult && result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="mb-6 p-6 rounded-2xl border text-center"
                  style={{
                    borderColor: RARITY_COLORS[result.item.rarity] + '40',
                    backgroundColor: RARITY_COLORS[result.item.rarity] + '08',
                  }}
                >
                  <p className="text-xs text-zen-foreground-muted uppercase tracking-wider mb-2">You won</p>
                  <div
                    className="w-20 h-20 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                    style={{ backgroundColor: RARITY_COLORS[result.item.rarity] + '15' }}
                  >
                    {result.item.imageUrl ? (
                      <img src={result.item.imageUrl} alt={result.item.name} className="w-full h-full object-contain p-2" />
                    ) : (
                      <span className="text-3xl font-bold" style={{ color: RARITY_COLORS[result.item.rarity] }}>
                        {result.item.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-bold mb-1" style={{ color: RARITY_COLORS[result.item.rarity] }}>
                    {result.item.name}
                  </p>
                  <RarityBadge rarity={result.item.rarity} />
                  <p className="text-zen-green text-sm mt-2">Value: ${result.item.value.toFixed(2)}</p>
                  {result.hasDeliverable && (
                    <p className="text-xs text-zen-foreground-muted mt-2">
                      This item has a deliverable. Claim it from your <button onClick={() => navigate('/inventory')} className="text-zen-green hover:underline font-medium">Inventory</button>.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleOpen}
              disabled={opening}
              className="btn-primary w-full text-lg !py-4 disabled:opacity-60"
            >
              {opening ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-zen-dark border-t-transparent rounded-full animate-spin" />
                  Opening...
                </span>
              ) : (
                `Open Case — $${caseItem.price.toFixed(2)}`
              )}
            </button>
          </div>
        </div>

        <div>
          <div className="card p-6 sticky top-24">
            <h3 className="text-lg font-semibold mb-4">Possible Rewards</h3>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {sortedItems.map((item) => {
                const chance = ((item.weight / sortedItems.reduce((s, i) => s + i.weight, 0)) * 100).toFixed(1);
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-zen-darker/30 hover:bg-zen-green-muted/15 transition-colors"
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${RARITY_COLORS[item.rarity]}12` }}
                    >
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <span className="text-sm font-bold" style={{ color: RARITY_COLORS[item.rarity] }}>
                          {item.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <RarityBadge rarity={item.rarity} />
                        <span className="text-[10px] text-zen-foreground-muted">{chance}%</span>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-zen-foreground-muted whitespace-nowrap">
                      ${item.value.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
