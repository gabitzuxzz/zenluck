import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';

interface CaseItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string | null;
  color: string;
  items: { id: string; name: string; rarity: string; imageUrl: string | null }[];
}

export default function Cases() {
  const { data: cases, isLoading } = useQuery<CaseItem[]>({
    queryKey: ['cases'],
    queryFn: () => api.get('/cases').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-zen-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Cases</h1>
        <p className="text-zen-foreground-muted">Pick a case, open it, win rewards</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cases?.map((c, idx) => {
          const topItems = [...c.items].sort((a, b) => {
            const rarityOrder: Record<string, number> = { MYTHIC: 6, LEGENDARY: 5, EPIC: 4, RARE: 3, UNCOMMON: 2, COMMON: 1 };
            return (rarityOrder[b.rarity] || 0) - (rarityOrder[a.rarity] || 0);
          }).slice(0, 3);

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Link to={`/cases/${c.slug}`} className="block card-hover group overflow-hidden">
                <div
                  className="w-full aspect-[4/3] flex items-center justify-center relative overflow-hidden"
                  style={{ backgroundColor: c.color + '10' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-zen-dark/60 to-transparent z-10" />
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="w-24 h-24 object-contain" />
                  ) : (
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: c.color + '25' }}
                    >
                      <span className="text-4xl font-bold" style={{ color: c.color }}>
                        {c.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 right-3 z-20">
                    <div className="flex gap-1.5">
                      {topItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex-1 h-8 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `var(--rarity-bg)` }}
                        >
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-0.5" />
                          ) : (
                            <span className="text-[10px] font-medium truncate px-1">{item.name.split(' ')[0]}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold mb-1 group-hover:text-zen-green transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-sm text-zen-foreground-muted mb-4 line-clamp-2">{c.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-zen-green font-bold text-lg">${c.price.toFixed(2)}</span>
                    <span className="text-xs text-zen-foreground-muted bg-zen-darker/50 px-2.5 py-1 rounded-full">
                      {c.items.length} items
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
