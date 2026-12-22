import { Bot, Check, Copy, FileText, Home, Palette, Search, Terminal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BotRecord } from '../data/botTypes';
import { ThemeMode, UiPreferences } from '../utils/preferences';
import { formatBotDocPath, formatBotPath } from '../utils/router';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  bots: readonly BotRecord[];
  prefs: UiPreferences;
  onChangePrefs: (next: UiPreferences) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
}

interface PaletteItem {
  id: string;
  group: 'Pages' | 'Docs' | 'Commands' | 'Appearance';
  title: string;
  subtitle: string;
  kind: 'navigate' | 'copy' | 'theme';
  path?: string;
  copyText?: string;
  theme?: ThemeMode;
}

export function CommandPalette({
  open,
  onClose,
  bots,
  prefs,
  onChangePrefs,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setCopiedId(null);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const base: PaletteItem[] = [
      { id: 'nav-home', group: 'Pages', title: 'Overview', subtitle: 'Home dashboard', kind: 'navigate', path: '/' },
    ];

    for (const bot of bots) {
      base.push({
        id: `nav-bot-${bot.id}`,
        group: 'Pages',
        title: bot.name,
        subtitle: `${bot.role} · ${bot.commands.length} commands`,
        kind: 'navigate',
        path: formatBotPath(bot.id),
      });
      base.push({
        id: `doc-terms-${bot.id}`,
        group: 'Docs',
        title: `${bot.name} — Terms of Service`,
        subtitle: `/bots/${bot.id}/terms`,
        kind: 'navigate',
        path: formatBotDocPath(bot.id, 'terms'),
      });
      base.push({
        id: `doc-privacy-${bot.id}`,
        group: 'Docs',
        title: `${bot.name} — Privacy Policy`,
        subtitle: `/bots/${bot.id}/privacy`,
        kind: 'navigate',
        path: formatBotDocPath(bot.id, 'privacy'),
      });
      if (bot.readmeMarkdown) {
        base.push({
          id: `doc-readme-${bot.id}`,
          group: 'Docs',
          title: `${bot.name} — README`,
          subtitle: `/bots/${bot.id}/readme`,
          kind: 'navigate',
          path: formatBotDocPath(bot.id, 'readme'),
        });
      }
    }

    for (const bot of bots) {
      for (const cmd of bot.commands) {
        base.push({
          id: `cmd-${cmd.id}`,
          group: 'Commands',
          title: `${cmd.name}`,
          subtitle: `${bot.name} · ${cmd.description}`,
          kind: 'copy',
          copyText: cmd.name,
        });
      }
    }

    (['dark', 'dim', 'light'] as ThemeMode[]).forEach((mode) => {
      base.push({
        id: `theme-${mode}`,
        group: 'Appearance',
        title: `Switch theme to ${mode[0].toUpperCase() + mode.slice(1)}`,
        subtitle: prefs.theme === mode ? 'Active' : 'Apply immediately',
        kind: 'theme',
        theme: mode,
      });
    });

    return base;
  }, [bots, prefs.theme]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...items.filter((i) => i.group === 'Pages'),
        ...items.filter((i) => i.group === 'Appearance'),
        ...items.filter((i) => i.group === 'Docs').slice(0, 4),
        ...items.filter((i) => i.group === 'Commands').slice(0, 8),
      ];
    }
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.copyText?.toLowerCase().includes(q) ?? false),
      )
      .slice(0, 24);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = async (item: PaletteItem) => {
    if (item.kind === 'navigate' && item.path) {
      onNavigate(item.path);
      onClose();
      return;
    }
    if (item.kind === 'theme' && item.theme) {
      onChangePrefs({ ...prefs, theme: item.theme });
      onClose();
      return;
    }
    if (item.kind === 'copy' && item.copyText) {
      try {
        await navigator.clipboard.writeText(item.copyText);
        setCopiedId(item.id);
        window.setTimeout(() => {
          setCopiedId(null);
          onClose();
        }, 420);
      } catch {
        onClose();
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
      } else if (event.key === 'Enter' && results[activeIndex]) {
        event.preventDefault();
        void runItem(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  const iconForGroup = (group: PaletteItem['group']) => {
    if (group === 'Pages') return Home;
    if (group === 'Docs') return FileText;
    if (group === 'Commands') return Terminal;
    return Palette;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line-strong bg-surface-elevated shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-fg-subtle" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a bot, command, doc, or theme..."
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-subtle hover:bg-surface-hover hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-fg-subtle">
              No results matching &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                const Icon = item.group === 'Pages' && item.id.startsWith('nav-bot-') ? Bot : iconForGroup(item.group);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => void runItem(item)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-accent-soft text-fg' : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent-text' : 'text-fg-subtle'}`} />
                        <span className="min-w-0">
                          <span
                            className={`block truncate text-sm font-medium ${
                              item.group === 'Commands' ? 'font-mono text-[13px]' : ''
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="block truncate text-xs text-fg-subtle">{item.subtitle}</span>
                        </span>
                      </span>

                      <span className="shrink-0 font-mono text-[11px] text-fg-subtle">
                        {item.kind === 'copy' ? (
                          copiedId === item.id ? (
                            <span className="inline-flex items-center gap-1 text-ok">
                              <Check className="h-3.5 w-3.5" />
                              Copied
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Copy className="h-3 w-3" />
                              Copy
                            </span>
                          )
                        ) : (
                          item.group
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface px-4 py-2 font-mono text-[11px] text-fg-subtle">
          <span>↑↓ Navigate · Enter Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
