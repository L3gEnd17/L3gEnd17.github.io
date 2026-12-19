import { Check, Copy, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BotAccent, BotId, BotRecord } from '../data/botTypes';
import { filterCommands, getCategoriesForBot, getCategoryCounts } from '../utils/commandFilter';

interface CommandExplorerProps {
  bots: readonly BotRecord[];
  selectedBot: BotId;
  onSelectBot: (botId: BotId) => void;
}

const ACTIVE_TAB_STYLE: Record<BotAccent, string> = {
  indigo: 'bg-indigo-500 text-white',
  sky: 'bg-sky-500 text-[#090A0F]',
  amber: 'bg-amber-400 text-[#090A0F]',
  emerald: 'bg-emerald-500 text-[#090A0F]',
};

const ACTIVE_CATEGORY_STYLE: Record<BotAccent, string> = {
  indigo: 'border-indigo-400/60 bg-indigo-500/20 text-white',
  sky: 'border-sky-400/60 bg-sky-500/20 text-white',
  amber: 'border-amber-400/60 bg-amber-500/20 text-white',
  emerald: 'border-emerald-400/60 bg-emerald-500/20 text-white',
};

export function CommandExplorer({ bots, selectedBot, onSelectBot }: CommandExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeBot = useMemo(() => bots.find((b) => b.id === selectedBot) ?? bots[0], [bots, selectedBot]);
  const allCommands = useMemo(() => bots.flatMap((b) => b.commands), [bots]);

  const categories = useMemo(
    () => (activeBot ? getCategoriesForBot(allCommands, activeBot.id) : ['All']),
    [allCommands, activeBot],
  );
  const counts = useMemo(
    () => (activeBot ? getCategoryCounts(allCommands, activeBot.id) : { All: 0 }),
    [allCommands, activeBot],
  );

  const effectiveCategory = categories.includes(selectedCategory) ? selectedCategory : 'All';

  const matchingCommands = useMemo(
    () =>
      activeBot
        ? filterCommands(allCommands, {
            bot: activeBot.id,
            category: effectiveCategory,
            query,
          })
        : [],
    [allCommands, activeBot, effectiveCategory, query],
  );

  const handleBotSwitch = (botId: BotId) => {
    onSelectBot(botId);
    setSelectedCategory('All');
    setQuery('');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; fail gracefully.
    }
  };

  if (!activeBot) return null;

  return (
    <section id="commands" className="scroll-mt-20 border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">Command Reference</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Searchable Commands Table
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#A1A8BD]">
              Filter commands by bot, category, prefix, scope, or keyword across native Discord slash menus and
              case-insensitive prefix shortcuts.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select bot commands"
            className="inline-flex flex-wrap rounded-xl border border-white/[0.1] bg-[#11131C] p-1"
          >
            {bots.map((bot) => {
              const isSelected = bot.id === activeBot.id;
              return (
                <button
                  key={bot.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleBotSwitch(bot.id)}
                  className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isSelected ? ACTIVE_TAB_STYLE[bot.accent] : 'text-[#A1A8BD] hover:text-white'
                  }`}
                >
                  {bot.name}{' '}
                  <span className="font-mono text-xs opacity-80">
                    ({bot.prefix.trim() || '/'})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/[0.09] bg-[#11131C] p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-lg lg:max-w-xl">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7F879E]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${activeBot.name} commands, categories, or scopes...`}
                aria-label="Search commands"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090A0F] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#6D758C] transition-colors focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            <p className="font-mono text-xs text-[#8C95AD] tabular-nums">
              Showing {matchingCommands.length} of {counts.All ?? 0} commands
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {categories.map((cat) => {
              const active = cat === effectiveCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? ACTIVE_CATEGORY_STYLE[activeBot.accent]
                      : 'border-white/[0.08] bg-[#151824] text-[#A1A8BD] hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat} <span className="ml-1 font-mono opacity-75">{counts[cat] ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 border-t border-white/[0.08]">
            {matchingCommands.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-white">No commands matched “{query}”.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-2 cursor-pointer text-xs font-semibold text-amber-300 hover:text-amber-200"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] font-mono text-[11px] tracking-wider text-[#7F879E] uppercase">
                      <th className="py-3 pr-4 font-medium">Command</th>
                      <th className="py-3 pr-4 font-medium">Category</th>
                      <th className="py-3 pr-4 font-medium">Scope</th>
                      <th className="py-3 pr-4 font-medium">Description</th>
                      <th className="py-3 text-right font-medium">Copy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07]">
                    {matchingCommands.map((cmd) => {
                      const isCopied = copiedId === cmd.id;
                      const firstCommand = cmd.name.split('·')[0].trim();
                      return (
                        <tr key={cmd.id} className="align-top transition-colors hover:bg-white/[0.02]">
                          <td className="py-4 pr-4">
                            <code className="block font-mono text-sm font-semibold text-white">{cmd.name}</code>
                            <span className="mt-1 block font-mono text-xs text-[#7F879E]">
                              {activeBot.prefix.trim() ? `Prefix: ${cmd.prefix}` : 'Slash command'}
                            </span>
                          </td>
                          <td className="py-4 pr-4 text-xs font-medium whitespace-nowrap text-[#D7DCE8]">
                            {cmd.category}
                          </td>
                          <td className="py-4 pr-4 text-xs whitespace-nowrap text-[#9AA4BC]">{cmd.scope}</td>
                          <td className="py-4 pr-4 text-sm leading-relaxed text-[#A8B0C4]">{cmd.description}</td>
                          <td className="py-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleCopy(cmd.id, firstCommand)}
                              aria-label={`Copy ${firstCommand}`}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-white/[0.08] bg-[#151824] px-2.5 py-1 text-[11px] font-medium text-[#9AA4BC] transition-colors hover:border-white/25 hover:text-white"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-400" />
                                  <span className="text-emerald-300">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
