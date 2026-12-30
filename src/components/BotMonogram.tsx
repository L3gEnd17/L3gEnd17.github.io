import { useEffect, useState } from 'react';
import { getBotMonogramGlyph } from '../utils/botTheme';

interface BotMonogramProps {
  name: string;
  index: number;
  iconUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<BotMonogramProps['size']>, string> = {
  xs: 'h-6 w-6 rounded-md text-[11px]',
  sm: 'h-8 w-8 rounded-lg text-xs',
  md: 'h-10 w-10 rounded-xl text-sm',
  lg: 'h-12 w-12 rounded-xl text-lg',
};

const PALETTE_CLASSES = ['bot-mono-0', 'bot-mono-1', 'bot-mono-2', 'bot-mono-3'];

export function BotMonogram({ name, index, iconUrl, size = 'md' }: BotMonogramProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [iconUrl]);

  if (iconUrl && !imgFailed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-surface-elevated ring-1 ring-line-strong select-none ${SIZE_CLASSES[size]}`}
      >
        <img
          src={iconUrl}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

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
