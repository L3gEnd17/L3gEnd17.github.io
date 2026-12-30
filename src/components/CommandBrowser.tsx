import { Check, Copy, LayoutGrid, List, Search, Terminal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BotId, BotRecord } from '../data/botTypes';
import { CommandViewMode } from '../utils/preferences';
import { BotMonogram } from './BotMonogram';

export interface CommandFocusSeed {
  botId?: BotId;
  commandId: string;
  query?: string;
  nonce: number;
}

interface CommandBrowserProps {
  bots: readonly BotRecord[];
  initialBot?: BotId | 'all';
  lockedBotId?: BotId;
  focusSeed?: CommandFocusSeed | null;
  viewMode: CommandViewMode;
  onChangeViewMode: (mode: CommandViewMode) => void;
}

const INITIAL_LIMIT = 18;

export function CommandBrowser({
  bots,
  initialBot = 'all',
  lockedBotId,
  focusSeed,
  viewMode,
  onChangeViewMode,
}: CommandBrowserProps) {
  const [botFilter, setBotFilter] = useState<string>(lockedBotId ?? initialBot);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [limit, setLimit] = useState<number>(INITIAL_LIMIT);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const skipLimitResetRef = useRef(false);

  useEffect(() => {
    if (lockedBotId) {
      setBotFilter(lockedBotId);
      setCategoryFilter('All');
    }
  }, [lockedBotId]);

  useEffect(() => {
    if (!focusSeed) return;
    if (lockedBotId && focusSeed.botId && focusSeed.botId !== lockedBotId) return;
    skipLimitResetRef.current = true;
    if (!lockedBotId && focusSeed.botId) {
      setBotFilter(focusSeed.botId);
    }
    setCategoryFilter('All');
    setQuery(focusSeed.query ?? '');
    setSelectedId(focusSeed.commandId);
    setLimit(Number.MAX_SAFE_INTEGER);
  }, [focusSeed, lockedBotId]);

  const botIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    bots.forEach((b, i) => map.set(b.id, i));
    return map;
  }, [bots]);

  const botNameMap = useMemo(() => {
    const map = new Map<string, string>();
    bots.forEach((b) => map.set(b.id, b.name));
    return map;
  }, [bots]);

  const botIconMap = useMemo(() => {
    const map = new Map<string, string | undefined>();
    bots.forEach((b) => map.set(b.id, b.iconUrl));
    return map;
  }, [bots]);

  const scopedCommands = useMemo(() => {
    if (botFilter === 'all') return bots.flatMap((b) => b.commands);
    return bots.find((b) => b.id === botFilter)?.commands ?? [];
  }, [bots, botFilter]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = ['All'];
    for (const cmd of scopedCommands) {
      if (!seen.has(cmd.category)) {
        seen.add(cmd.category);
        list.push(cmd.category);
      }
    }
    return list;
  }, [scopedCommands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedCommands.filter((cmd) => {
      if (categoryFilter !== 'All' && cmd.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        cmd.name.toLowerCase().includes(q) ||
        cmd.prefix.toLowerCase().includes(q) ||
        cmd.category.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        (botNameMap.get(cmd.bot)?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [scopedCommands, categoryFilter, query, botNameMap]);

  useEffect(() => {
    if (skipLimitResetRef.current) {
      skipLimitResetRef.current = false;
      return;
    }
    setLimit(INITIAL_LIMIT);
  }, [botFilter, categoryFilter, query]);

  const selectedCommand = useMemo(() => {
    if (selectedId) {
      const hit = filtered.find((c) => c.id === selectedId);
      if (hit) return hit;
    }
    return filtered[0] ?? null;
  }, [filtered, selectedId]);

  const visible = filtered.slice(0, limit);
  const hasMore = filtered.length > visible.length;

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section id="commands" className="scroll-mt-20 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {!lockedBotId && (
            <div
              className="inline-flex rounded-lg border border-line bg-surface p-0.5"
              role="tablist"
              aria-label="Filter by bot"
            >
              <button
                type="button"
                role="tab"
                aria-selected={botFilter === 'all'}
                onClick={() => {
                  setBotFilter('all');
                  setCategoryFilter('All');
                }}
                className={`h-8 cursor-pointer rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                  botFilter === 'all' ? 'bg-accent text-accent-fg' : 'text-fg-muted hover:text-fg'
                }`}
              >
                All ({bots.reduce((sum, b) => sum + b.commands.length, 0)})
              </button>
              {bots.map((bot) => {
                const active = botFilter === bot.id;
                return (
                  <button
                    key={bot.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setBotFilter(bot.id);
                      setCategoryFilter('All');
                    }}
                    className={`h-8 cursor-pointer rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      active ? 'bg-accent text-accent-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {bot.name} ({bot.commands.length})
                  </button>
                );
              })}
            </div>
          )}
          <span className="font-mono text-xs text-fg-subtle tabular-nums">
            {filtered.length} matching
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-fg-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter commands..."
              aria-label="Filter commands"
              className="h-9 w-full rounded-lg border border-line bg-surface pr-9 pl-8 text-xs text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className="inline-flex shrink-0 rounded-lg border border-line bg-surface p-0.5"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => onChangeViewMode('grid')}
              aria-label="Card view"
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-surface-hover text-fg' : 'text-fg-subtle hover:text-fg'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => onChangeViewMode('table')}
              aria-label="Table view"
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors ${
                viewMode === 'table' ? 'bg-surface-hover text-fg' : 'text-fg-subtle hover:text-fg'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          {categories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(cat)}
                className={`h-7 cursor-pointer rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft text-accent-text'
                    : 'border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Command Preview Bar */}
      {selectedCommand && (
        <div className="density-preview flex flex-col gap-3 rounded-xl border border-line bg-surface-elevated sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
              <Terminal className="h-3.5 w-3.5 text-accent-text" />
              <span className="font-medium text-fg-muted">{botNameMap.get(selectedCommand.bot)}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedCommand.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedCommand.scope}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <button
                type="button"
                onClick={() => void copyText(selectedCommand.name, `sel-slash-${selectedCommand.id}`)}
                title="Click to copy slash command"
                className="-mx-1.5 cursor-pointer rounded-md px-1.5 py-0.5 font-mono text-base font-semibold text-accent-text transition-colors hover:bg-accent-soft"
              >
                {selectedCommand.name}
              </button>
              {selectedCommand.prefix && (
                <button
                  type="button"
                  onClick={() => void copyText(selectedCommand.prefix, `sel-prefix-${selectedCommand.id}`)}
                  title="Click to copy prefix command"
                  className="cursor-pointer rounded-md px-1.5 py-0.5 font-mono text-xs text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
                >
                  {selectedCommand.prefix}
                </button>
              )}
            </div>
            <p className="text-sm text-fg-muted">{selectedCommand.description}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void copyText(selectedCommand.name, `sel-slash-${selectedCommand.id}`)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 font-mono text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              {copiedKey === `sel-slash-${selectedCommand.id}` ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === `sel-slash-${selectedCommand.id}` ? 'Copied' : 'Copy slash'}</span>
            </button>

            {selectedCommand.prefix && (
              <button
                type="button"
                onClick={() => void copyText(selectedCommand.prefix, `sel-prefix-${selectedCommand.id}`)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 font-mono text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                {copiedKey === `sel-prefix-${selectedCommand.id}` ? (
                  <Check className="h-3.5 w-3.5 text-ok" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-fg-subtle" />
                )}
                <span>{copiedKey === `sel-prefix-${selectedCommand.id}` ? 'Copied' : 'Copy prefix'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-fg">No commands match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setQuery('');
              if (!lockedBotId) setBotFilter('all');
            }}
            className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-lg border border-line-strong bg-canvas px-3 text-xs font-medium text-fg hover:bg-surface-hover"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="density-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((cmd) => {
            const active = selectedCommand?.id === cmd.id;
            const copied = copiedKey === `grid-${cmd.id}`;
            const botIdx = botIndexMap.get(cmd.bot) ?? 0;
            return (
              <article
                key={cmd.id}
                className={`density-card relative flex cursor-pointer flex-col justify-between rounded-xl border transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft/50'
                    : 'border-line bg-surface hover:border-line-strong hover:bg-surface-hover'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(cmd.id)}
                      className="block w-full cursor-pointer text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-canvas"
                    >
                      <code className="block font-mono text-[13px] font-semibold break-all text-fg">
                        {cmd.name}
                      </code>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-fg-muted">{cmd.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyText(cmd.name, `grid-${cmd.id}`)}
                    aria-label={`Copy ${cmd.name}`}
                    className="relative z-10 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-canvas text-fg-muted transition-colors hover:border-line-strong hover:text-fg sm:h-7 sm:w-7"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-fg-subtle">
                  <span className="truncate">
                    {cmd.category} · {cmd.scope}
                  </span>
                  {botFilter === 'all' && (
                    <span className="inline-flex shrink-0 items-center gap-1.5">
                      <BotMonogram
                        name={botNameMap.get(cmd.bot) ?? 'B'}
                        index={botIdx}
                        iconUrl={botIconMap.get(cmd.bot)}
                        size="xs"
                      />
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-line bg-sidebar/60 text-xs font-medium text-fg-subtle">
                <th className="px-4 py-2.5">Command</th>
                {botFilter === 'all' && <th className="hidden px-4 py-2.5 md:table-cell">Bot</th>}
                <th className="hidden px-4 py-2.5 sm:table-cell">Category</th>
                <th className="hidden px-4 py-2.5 lg:table-cell">Scope</th>
                <th className="px-4 py-2.5">Description</th>
                <th className="px-4 py-2.5 text-right">Copy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((cmd) => {
                const active = selectedCommand?.id === cmd.id;
                const copied = copiedKey === `row-${cmd.id}`;
                return (
                  <tr
                    key={cmd.id}
                    onClick={() => setSelectedId(cmd.id)}
                    className={`cursor-pointer transition-colors ${
                      active ? 'bg-accent-soft/50' : 'hover:bg-surface-hover'
                    }`}
                  >
                    <td className="density-row px-4 align-top">
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(cmd.id);
                        }}
                        className="cursor-pointer rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <code className="block font-mono text-xs font-semibold text-fg sm:text-[13px]">
                          {cmd.name}
                        </code>
                        {cmd.prefix && (
                          <span className="block font-mono text-[11px] text-fg-subtle">{cmd.prefix}</span>
                        )}
                      </button>
                    </td>
                    {botFilter === 'all' && (
                      <td className="density-row hidden px-4 align-top text-xs text-fg-muted md:table-cell">
                        {botNameMap.get(cmd.bot)}
                      </td>
                    )}
                    <td className="density-row hidden px-4 align-top text-xs text-fg-muted sm:table-cell">
                      {cmd.category}
                    </td>
                    <td className="density-row hidden px-4 align-top text-xs text-fg-subtle lg:table-cell">
                      {cmd.scope}
                    </td>
                    <td className="density-row px-4 align-top text-xs leading-relaxed text-fg-muted sm:text-[13px]">
                      {cmd.description}
                    </td>
                    <td className="density-row px-4 text-right align-top">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void copyText(cmd.name, `row-${cmd.id}`);
                        }}
                        aria-label={`Copy ${cmd.name}`}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-line bg-canvas px-2.5 font-mono text-[11px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg sm:h-7 sm:px-2"
                      >
                        {copied ? <Check className="h-3 w-3 text-ok" /> : <Copy className="h-3 w-3" />}
                        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {hasMore && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + INITIAL_LIMIT)}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-line-strong bg-surface px-4 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
          >
            Show more ({visible.length} of {filtered.length})
          </button>
          <button
            type="button"
            onClick={() => setLimit(filtered.length)}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-medium text-fg-subtle transition-colors hover:bg-surface-hover hover:text-fg"
          >
            Show all {filtered.length}
          </button>
        </div>
      )}
    </section>
  );
}
