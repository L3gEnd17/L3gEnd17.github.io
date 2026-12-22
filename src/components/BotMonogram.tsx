import { getBotMonogramGlyph } from '../utils/botTheme';

interface BotMonogramProps {
  name: string;
  index: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<BotMonogramProps['size']>, string> = {
  xs: 'h-6 w-6 rounded-md text-[11px]',
  sm: 'h-8 w-8 rounded-lg text-xs',
  md: 'h-10 w-10 rounded-xl text-sm',
  lg: 'h-12 w-12 rounded-xl text-lg',
};

const PALETTE_CLASSES = [
  'bg-blue-500/15 text-blue-500 ring-1 ring-blue-500/30',
  'bg-violet-500/15 text-violet-500 ring-1 ring-violet-500/30',
  'bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30',
  'bg-amber-500/15 text-amber-500 ring-1 ring-amber-500/30',
];

export function BotMonogram({ name, index, size = 'md' }: BotMonogramProps) {
  const glyph = getBotMonogramGlyph(name);
  const palette = PALETTE_CLASSES[Math.abs(index) % PALETTE_CLASSES.length];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center font-mono font-semibold select-none ${SIZE_CLASSES[size]} ${palette}`}
    >
      {glyph}
    </span>
  );
}
