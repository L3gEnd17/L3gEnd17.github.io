export interface BotMonogramStyle {
  softBg: string;
  ring: string;
  text: string;
  dotBg: string;
}

const MONOGRAM_STYLES: readonly BotMonogramStyle[] = [
  {
    softBg: 'bg-blue-500/12',
    ring: 'ring-blue-500/30',
    text: 'text-blue-400',
    dotBg: 'bg-blue-500',
  },
  {
    softBg: 'bg-violet-500/12',
    ring: 'ring-violet-500/30',
    text: 'text-violet-400',
    dotBg: 'bg-violet-500',
  },
  {
    softBg: 'bg-emerald-500/12',
    ring: 'ring-emerald-500/30',
    text: 'text-emerald-400',
    dotBg: 'bg-emerald-500',
  },
  {
    softBg: 'bg-amber-500/12',
    ring: 'ring-amber-500/30',
    text: 'text-amber-400',
    dotBg: 'bg-amber-500',
  },
];

export function getBotMonogramStyle(index: number): BotMonogramStyle {
  return MONOGRAM_STYLES[Math.abs(index) % MONOGRAM_STYLES.length];
}

export function getBotMonogramGlyph(name: string): string {
  const clean = name.trim();
  if (!clean) return 'B';
  // Preserve leading symbol/letter cleanly for uniform 1-2 char emblems
  return Array.from(clean).slice(0, 1).join('').toUpperCase();
}
