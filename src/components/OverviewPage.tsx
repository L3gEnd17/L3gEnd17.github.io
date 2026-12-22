import { ArrowRight, ArrowUpRight, Coffee, FileText, Terminal } from 'lucide-react';
import { MouseEvent } from 'react';
import { BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { CommandViewMode } from '../utils/preferences';
import { formatBotDocPath, formatBotPath, isPlainLeftClick } from '../utils/router';
import { BotMonogram } from './BotMonogram';
import { CommandBrowser } from './CommandBrowser';

interface OverviewPageProps {
  bots: readonly BotRecord[];
  commandView: CommandViewMode;
  onChangeCommandView: (mode: CommandViewMode) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
}

export function OverviewPage({
  bots,
  commandView,
  onChangeCommandView,
  onNavigate,
}: OverviewPageProps) {
  const totalCommands = bots.reduce((sum, bot) => sum + bot.commands.length, 0);
  const prefixes = bots
    .map((b) => b.prefix.trim())
    .filter(Boolean);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    onNavigate(path, sectionHash);
  };

  return (
    <div className="density-page mx-auto w-full max-w-7xl">
      {/* Compact Workspace Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            {DEVELOPER_PROFILE.handle}&rsquo;s Discord Bots
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-muted">
            Built with Python and PostgreSQL. Pick a bot to browse its features, inspect permissions, or search across every command below.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs text-fg-subtle tabular-nums">
          <span>
            <strong className="font-semibold text-fg">{bots.length}</strong> bots
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-fg">{totalCommands}</strong> commands
          </span>
          {prefixes.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <span>Prefixes</span>
                {prefixes.map((prefix) => (
                  <code
                    key={prefix}
                    className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-fg"
                  >
                    {prefix}
                  </code>
                ))}
              </span>
            </>
          )}
        </div>
      </section>

      {/* Symmetric Bot Cards Grid (Zero mismatched clipart!) */}
      <section aria-label="Bots">
        <div className="density-grid grid grid-cols-1 xl:grid-cols-2">
          {bots.map((bot, idx) => {
            const botPath = formatBotPath(bot.id);
            const cleanPrefix = bot.prefix.trim();
            const topHighlights = bot.highlights.slice(0, 3);

            return (
              <article
                key={bot.id}
                className="density-card flex flex-col justify-between rounded-xl border border-line bg-surface transition-colors hover:border-line-strong"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <BotMonogram name={bot.name} index={idx} size="lg" />
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold text-fg">
                          <a href={botPath} onClick={handleLink(botPath)} className="hover:text-accent-text">
                            {bot.name}
                          </a>
                        </h2>
                        <p className="text-xs leading-snug text-fg-subtle">
                          {bot.role}
                          {bot.version ? ` · v${bot.version}` : ''}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-xs text-fg-subtle tabular-nums">
                      {bot.commands.length} cmds
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-fg-muted">{bot.tagline}</p>

                  {topHighlights.length > 0 && (
                    <dl className="mt-4 space-y-2.5 border-t border-line pt-4">
                      {topHighlights.map((item) => (
                        <div key={item.title} className="min-w-0">
                          <dt className="text-xs font-medium text-fg">{item.title}</dt>
                          <dd className="mt-0.5 line-clamp-1 text-xs leading-snug text-fg-subtle">
                            {item.description}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={botPath}
                      onClick={handleLink(botPath)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>

                    {bot.links.invite && (
                      <a
                        href={bot.links.invite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-line-strong bg-canvas px-3 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
                      >
                        <span>Invite</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-fg-subtle">
                    <span className="hidden font-mono sm:inline">
                      {cleanPrefix ? `prefix ${cleanPrefix}` : 'slash only'}
                    </span>
                    <a
                      href={formatBotDocPath(bot.id, 'terms')}
                      onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                      className="hover:text-fg"
                    >
                      Terms
                    </a>
                    <a
                      href={formatBotDocPath(bot.id, 'privacy')}
                      onClick={handleLink(formatBotDocPath(bot.id, 'privacy'))}
                      className="hover:text-fg"
                    >
                      Privacy
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cross-Bot Command Browser */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-accent-text" />
            <h2 className="text-base font-semibold text-fg">Command Explorer</h2>
          </div>
          <span className="text-xs text-fg-subtle">Click any row or card to inspect</span>
        </div>

        <CommandBrowser
          bots={bots}
          initialBot="all"
          viewMode={commandView}
          onChangeViewMode={onChangeCommandView}
        />
      </div>

      {/* Compact Docs & Support Row */}
      <section className="density-grid grid grid-cols-1 border-t border-line pt-6 lg:grid-cols-2">
        <div className="density-card rounded-xl border border-line bg-surface">
          <div className="flex items-center gap-2 text-sm font-semibold text-fg">
            <FileText className="h-4 w-4 text-accent-text" />
            <span>Documentation &amp; Policies</span>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {bots.map((bot) => (
              <li key={bot.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <span className="font-medium text-fg">{bot.name}</span>
                <div className="flex items-center gap-3 text-fg-muted">
                  <a
                    href={formatBotDocPath(bot.id, 'terms')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'terms'))}
                    className="hover:text-accent-text"
                  >
                    Terms
                  </a>
                  <a
                    href={formatBotDocPath(bot.id, 'privacy')}
                    onClick={handleLink(formatBotDocPath(bot.id, 'privacy'))}
                    className="hover:text-accent-text"
                  >
                    Privacy
                  </a>
                  {bot.readmeMarkdown && (
                    <a
                      href={formatBotDocPath(bot.id, 'readme')}
                      onClick={handleLink(formatBotDocPath(bot.id, 'readme'))}
                      className="hover:text-accent-text"
                    >
                      README
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="density-card flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Coffee className="h-4 w-4 text-accent-text" />
              <span>Support development</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-fg-muted sm:text-sm">
              Every bot runs independently with zero ads or paywalls. Optional support helps cover hosting, PostgreSQL storage, and API costs.
            </p>
          </div>
          <div>
            <a
              href={DEVELOPER_PROFILE.coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-4 text-xs font-semibold text-fg transition-colors hover:bg-surface-hover"
            >
              <span>Buy Me a Coffee</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
