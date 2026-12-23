import {
  ArrowUpRight,
  Bot,
  Check,
  Coffee,
  Copy,
  FileText,
  Home,
  Link2,
  MessageCircle,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BotRecord } from '../data/botTypes';
import {
  buildPaletteIndex,
  groupPaletteResults,
  PaletteItem,
  searchPalette,
  SearchScope,
} from '../utils/paletteSearch';
import { UiPreferences } from '../utils/preferences';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  bots: readonly BotRecord[];
  activeBotId: string | null;
  prefs: UiPreferences;
  onChangePrefs: (next: UiPreferences) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
  onOpenCommand: (botId: string, commandId: string, commandName: string) => void;
}

const SCOPE_LABELS: ReadonlyArray<{ id: SearchScope; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'actions', label: 'Actions' },
  { id: 'commands', label: 'Commands' },
  { id: 'permissions', label: 'Permissions' },
  { id: 'features', label: 'Features' },
  { id: 'docs', label: 'Docs' },
  { id: 'appearance', label: 'Theme' },
];

export function CommandPalette({
  open,
  onClose,
  bots,
  activeBotId,
  prefs,
  onChangePrefs,
  onNavigate,
  onOpenCommand,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const activeBot = useMemo(
    () => (activeBotId ? bots.find((b) => b.id === activeBotId) : undefined),
    [bots, activeBotId],
  );

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setScope('all');
    setActiveIndex(0);
    setCopiedId(null);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const items = useMemo(
    () => buildPaletteIndex(bots, prefs, activeBotId),
    [bots, prefs, activeBotId],
  );

  const results = useMemo(
    () => searchPalette({ items, query, scope, activeBotId, limit: 30 }),
    [items, query, scope, activeBotId],
  );

  const grouped = useMemo(() => groupPaletteResults(results), [results]);

  // Flat list aligned with rendered section order so ArrowUp/ArrowDown match visuals exactly
  const orderedResults = useMemo(
    () => grouped.flatMap((section) => section.items),
    [grouped],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-palette-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const copyCommand = async (item: PaletteItem) => {
    if (!item.copyText) return;
    try {
      await navigator.clipboard.writeText(item.copyText);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1200);
    } catch {
      setCopiedId(null);
    }
  };

  const runItem = (item: PaletteItem) => {
    if (item.kind === 'external' && item.url) {
      const anchor = listRef.current?.querySelector<HTMLAnchorElement>(
        `[data-palette-idx="${activeIndex}"] a[href]`,
      );
      anchor?.click();
      onClose();
      return;
    }
    if (item.kind === 'copy' && item.copyText) {
      void copyCommand(item);
      return;
    }
    if (item.kind === 'command' && item.botId && item.commandId) {
      onOpenCommand(item.botId, item.commandId, item.title);
      onClose();
      return;
    }
    if (item.kind === 'navigate' && item.path) {
      onNavigate(item.path, item.hash);
      onClose();
      return;
    }
    if (item.kind === 'theme' && item.theme) {
      onChangePrefs({ ...prefs, theme: item.theme });
      onClose();
      return;
    }
    if (item.kind === 'accent' && item.accent) {
      onChangePrefs({ ...prefs, accent: item.accent });
      onClose();
      return;
    }
    if (item.kind === 'density' && item.density) {
      onChangePrefs({ ...prefs, density: item.density });
      onClose();
      return;
    }
    if (item.kind === 'command-view' && item.commandView) {
      onChangePrefs({ ...prefs, commandView: item.commandView });
      onClose();
      return;
    }
    if (item.kind === 'toggle-sidebar') {
      onChangePrefs({ ...prefs, sidebarCollapsed: !prefs.sidebarCollapsed });
      onClose();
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
        setActiveIndex((prev) => (orderedResults.length === 0 ? 0 : (prev + 1) % orderedResults.length));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          orderedResults.length === 0 ? 0 : (prev - 1 + orderedResults.length) % orderedResults.length,
        );
      } else if (event.key === 'Enter' && orderedResults[activeIndex]) {
        event.preventDefault();
        runItem(orderedResults[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  const iconForItem = (item: PaletteItem) => {
    if (item.id.startsWith('action-invite-')) return UserPlus;
    if (item.id.startsWith('action-community-') || item.id === 'action-global-discord') return MessageCircle;
    if (item.id === 'action-global-support') return Coffee;
    if (item.kind === 'copy') return Copy;
    if (item.kind === 'external') return Link2;
    if (item.group === 'This bot' || (item.group === 'Pages' && item.id.startsWith('nav-bot-'))) return Bot;
    if (item.group === 'Pages') return Home;
    if (item.group === 'Docs') return FileText;
    if (item.group === 'Commands') return Terminal;
    if (item.group === 'Permissions') return ShieldCheck;
    if (item.group === 'Features') return Sparkles;
    return Palette;
  };

  const scopeOptions: ReadonlyArray<{ id: SearchScope; label: string }> = activeBot
    ? [
        SCOPE_LABELS[0],
        { id: 'current', label: `${activeBot.name} only` },
        ...SCOPE_LABELS.slice(1),
      ]
    : SCOPE_LABELS;

  let runningIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-3 pt-[10vh] backdrop-blur-xs sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-line-strong bg-surface-elevated shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-fg-subtle" />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label="Search bots, commands, permissions, docs, or themes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeBot
                ? `Search ${activeBot.name}, commands, permissions, docs, or themes...`
                : 'Search bots, commands, permissions, docs, or themes...'
            }
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-canvas px-2 font-mono text-[10px] text-fg-subtle transition-colors hover:border-line-strong hover:text-fg"
          >
            Esc
          </button>
        </div>

        {/* Context Scope Chips */}
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto overflow-y-hidden border-b border-line bg-sidebar/50 px-3 py-2"
          role="group"
          aria-label="Filter search context"
        >
          {scopeOptions.map((option) => {
            const active = scope === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScope(option.id)}
                className={`h-7 shrink-0 cursor-pointer rounded-md border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft text-accent-text'
                    : 'border-transparent bg-transparent text-fg-muted hover:bg-surface-hover hover:text-fg'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Grouped Results */}
        <div ref={listRef} className="max-h-[400px] overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm text-fg-muted">
                No results for &ldquo;{query}&rdquo;
                {scope !== 'all' ? ` in ${scopeOptions.find((s) => s.id === scope)?.label}` : ''}.
              </p>
              {scope !== 'all' && (
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-lg border border-line-strong bg-canvas px-3 text-xs font-medium text-fg hover:bg-surface-hover"
                >
                  Search across All
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {grouped.map((section) => (
                <div key={section.group}>
                  <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold tracking-wider text-fg-subtle uppercase">
                    {section.group}
                  </p>
                  <ul className="space-y-0.5">
                    {section.items.map((item) => {
                      const idx = runningIdx++;
                      const isActive = idx === activeIndex;
                      const Icon = iconForItem(item);
                      const isCopied = copiedId === item.id;
                      const isExternal = item.kind === 'external' && Boolean(item.url);

                      const innerContent = (
                        <>
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-accent-text' : 'text-fg-subtle'
                            }`}
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={`flex items-center gap-2 truncate text-sm font-medium text-fg ${
                                item.kind === 'command' ? 'font-mono text-[13px]' : ''
                              }`}
                            >
                              <span className="truncate">{item.title}</span>
                              {item.isActive && (
                                <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent-text">
                                  Active
                                </span>
                              )}
                            </span>
                            <span className="block truncate text-xs text-fg-subtle">
                              {item.subtitle}
                            </span>
                          </span>
                        </>
                      );

                      return (
                        <li
                          key={item.id}
                          data-palette-idx={idx}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex items-center gap-1 rounded-lg transition-colors ${
                            isActive ? 'bg-accent-soft' : 'hover:bg-surface-hover'
                          }`}
                        >
                          {isExternal ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onClose()}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left"
                            >
                              {innerContent}
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => runItem(item)}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left"
                            >
                              {innerContent}
                            </button>
                          )}

                          {item.kind === 'command' && item.copyText ? (
                            <button
                              type="button"
                              onClick={() => void copyCommand(item)}
                              aria-label={`Copy ${item.copyText}`}
                              className="mr-1.5 inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-line bg-canvas px-2 font-mono text-[10px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-ok" />
                                  <span className="text-ok">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          ) : item.kind === 'copy' ? (
                            <span className="mr-2.5 inline-flex shrink-0 items-center gap-1 font-mono text-[10px]">
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-ok" />
                                  <span className="text-ok">Copied</span>
                                </>
                              ) : isActive ? (
                                <span className="text-fg-subtle">Copy</span>
                              ) : null}
                            </span>
                          ) : isExternal ? (
                            <ArrowUpRight className="mr-2.5 h-3.5 w-3.5 shrink-0 text-fg-subtle" />
                          ) : (
                            <span className="mr-2.5 shrink-0 font-mono text-[10px] text-fg-subtle">
                              {isActive ? '↵' : ''}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Context-Aware Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-sidebar/60 px-4 py-2 font-mono text-[10px] text-fg-subtle">
          <span>
            {activeBot ? `Context: ${activeBot.name} (boosted)` : 'Context: Entire workspace'}
          </span>
          <span>↑↓ Navigate · ↵ Open · / or ⌘K Toggle</span>
        </div>
      </div>
    </div>
  );
}
