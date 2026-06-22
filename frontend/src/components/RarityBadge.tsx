const RARITY_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  COMMON: { bg: 'bg-zen-green-muted/30', text: 'text-zen-foreground-muted', dot: 'bg-zen-foreground-muted' },
  UNCOMMON: { bg: 'bg-green-900/30', text: 'text-green-400', dot: 'bg-green-400' },
  RARE: { bg: 'bg-blue-900/30', text: 'text-blue-400', dot: 'bg-blue-400' },
  EPIC: { bg: 'bg-purple-900/30', text: 'text-purple-400', dot: 'bg-purple-400' },
  LEGENDARY: { bg: 'bg-orange-900/30', text: 'text-orange-400', dot: 'bg-orange-400' },
  MYTHIC: { bg: 'bg-red-900/30', text: 'text-red-400', dot: 'bg-red-400' },
};

export default function RarityBadge({ rarity }: { rarity: string }) {
  const colors = RARITY_COLORS[rarity] || RARITY_COLORS.COMMON;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {rarity.charAt(0) + rarity.slice(1).toLowerCase()}
    </span>
  );
}
