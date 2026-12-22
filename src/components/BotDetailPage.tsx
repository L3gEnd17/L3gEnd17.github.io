import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Layers,
  Link2,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { MouseEvent, useEffect, useState } from 'react';
import { BotId, BotRecord, LegalDocType } from '../data/botTypes';
import { decodeDiscordPermissions } from '../utils/discordPermissions';
import { CommandViewMode } from '../utils/preferences';
import { formatBotDocPath, isPlainLeftClick } from '../utils/router';
import { BalancedGrid } from './BalancedGrid';
import { BotMonogram } from './BotMonogram';
import { CommandBrowser } from './CommandBrowser';

type BotTab = 'overview' | 'commands' | 'specs' | 'docs';

interface BotDetailPageProps {
  botId: BotId;
  bots: readonly BotRecord[];
  commandView: CommandViewMode;
  onChangeCommandView: (mode: CommandViewMode) => void;
  onNavigate: (path: string, sectionHash?: string) => void;
}

const DOC_META: Record<LegalDocType, { title: string; description: string }> = {
  terms: {
    title: 'Terms of Service',
    description: 'Usage rules, disclaimers, and server administrator responsibilities.',
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'What data is stored, retention details, and how to request removal.',
  },
  readme: {
    title: 'README',
    description: 'Project overview, setup notes, and general documentation.',
  },
};

export function BotDetailPage({
  botId,
  bots,
  commandView,
  onChangeCommandView,
  onNavigate,
}: BotDetailPageProps) {
  const index = bots.findIndex((item) => item.id === botId);
  const bot = index >= 0 ? bots[index] : undefined;

  const [activeTab, setActiveTab] = useState<BotTab>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#commands') {
      return 'commands';
    }
    return 'overview';
  });
  const [selectedReactionIdx, setSelectedReactionIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const syncHashTab = () => {
      if (window.location.hash === '#commands') {
        setActiveTab('commands');
      } else {
        setActiveTab('overview');
      }
    };
    syncHashTab();
    setSelectedReactionIdx(0);
    window.addEventListener('hashchange', syncHashTab);
    return () => window.removeEventListener('hashchange', syncHashTab);
  }, [botId]);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    onNavigate(path, sectionHash);
  };

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  if (!bot) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-xl items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-xl border border-line bg-surface p-8 text-center">
          <p className="font-mono text-xs text-fg-subtle">Not found</p>
          <h1 className="mt-2 text-2xl font-bold text-fg">Bot not found</h1>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            No bot matching{' '}
            <code className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs text-fg">
              {botId}
            </code>{' '}
            exists in this workspace.
          </p>
          <a
            href="/"
            onClick={handleLink('/', '#top')}
            className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to overview</span>
          </a>
        </div>
      </div>
    );
  }

  const cleanPrefix = bot.prefix.trim();
  const docsList: LegalDocType[] = bot.readmeMarkdown ? ['terms', 'privacy', 'readme'] : ['terms', 'privacy'];
  const activeReaction = bot.reactions[selectedReactionIdx] ?? bot.reactions[0];

  const tabs: ReadonlyArray<{ id: BotTab; label: string; icon: typeof Layers; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'commands', label: 'Commands', icon: Terminal, count: bot.commands.length },
    { id: 'specs', label: 'Permissions & Specs', icon: ShieldCheck },
    { id: 'docs', label: 'Docs', icon: FileText, count: docsList.length },
  ];

  const metaRows: ReadonlyArray<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Identifier', value: bot.id, mono: true },
    { label: 'Prefix', value: cleanPrefix || 'Slash commands only', mono: Boolean(cleanPrefix) },
    { label: 'Version', value: bot.version ? `v${bot.version}` : 'Rolling', mono: true },
    { label: 'Last updated', value: bot.updatedLabel },
    { label: 'Commands', value: String(bot.commands.length), mono: true },
    { label: 'Role', value: bot.role },
  ];

  const decodedPermissions = bot.permissions
    ? decodeDiscordPermissions(bot.permissions.integer)
    : null;

  return (
    <div className="density-page mx-auto w-full max-w-7xl">
      {/* Compact Workspace Header */}
      <section className="space-y-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <BotMonogram name={bot.name} index={index} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{bot.name}</h1>
                {bot.version && (
                  <span className="font-mono text-xs text-fg-subtle">v{bot.version}</span>
                )}
              </div>
              <p className="mt-1 text-xs font-medium text-fg-subtle">
                {bot.role} · Updated {bot.updatedLabel}
                {cleanPrefix ? (
                  <>
                    {' '}
                    · Prefix <code className="font-mono text-fg-muted">{cleanPrefix}</code>
                  </>
                ) : null}
              </p>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-fg-muted">{bot.tagline}</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {bot.links.invite && (
              <a
                href={bot.links.invite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
              >
                <span>Invite {bot.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}

            {bot.links.community && (
              <a
                href={bot.links.community}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <span>Community</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
              </a>
            )}

            {bot.links.website && (
              <a
                href={bot.links.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <span>Website</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
              </a>
            )}

            {bot.links.docs && (
              <a
                href={bot.links.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <span>External Docs</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
              </a>
            )}

            {bot.links.status && (
              <a
                href={bot.links.status}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <span>Status</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
              </a>
            )}

            <button
              type="button"
              onClick={() => void copyText(window.location.href, 'page-link')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              {copiedKey === 'page-link' ? (
                <Check className="h-3.5 w-3.5 text-ok" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'page-link' ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <div
          className="flex gap-1 overflow-x-auto border-b border-line"
          role="tablist"
          aria-label={`${bot.name} sections`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative -mb-px inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                  active
                    ? 'border-accent text-accent-text'
                    : 'border-transparent text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="font-mono text-[11px] text-fg-subtle tabular-nums">{tab.count}</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="density-stack">
          {/* Optional Stats Strip */}
          {bot.stats && bot.stats.length > 0 && (
            <div className="density-grid grid grid-cols-2 sm:grid-cols-4">
              {bot.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="density-card rounded-xl border border-line bg-surface"
                >
                  <p className="text-xs text-fg-subtle">{stat.label}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-fg tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Highlights Grid */}
          {bot.highlights.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-fg">Capabilities</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('commands')}
                  className="cursor-pointer text-xs font-medium text-accent-text hover:underline"
                >
                  Browse {bot.commands.length} commands
                </button>
              </div>
              <BalancedGrid
                items={bot.highlights}
                keyExtractor={(item) => item.title}
                minCardWidth={260}
                maxColsCap={3}
                gap={12}
                renderItem={(item) => (
                  <div className="density-card h-full rounded-xl border border-line bg-surface">
                    <h3 className="text-sm font-semibold text-fg">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted sm:text-[13px]">
                      {item.description}
                    </p>
                  </div>
                )}
              />
            </section>
          )}

          {/* Interactive Reaction Controls */}
          {bot.reactions.length > 0 && activeReaction && (
            <section className="density-card rounded-xl border border-line bg-surface">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-fg">Reaction controls</h2>
                  <p className="mt-0.5 text-xs text-fg-subtle">
                    Select a reaction emoji to preview what it triggers in Discord.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Reaction controls">
                  {bot.reactions.map((reaction, idx) => {
                    const active = idx === selectedReactionIdx;
                    return (
                      <button
                        key={reaction.emoji}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedReactionIdx(idx)}
                        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border text-lg transition-colors ${
                          active
                            ? 'border-accent bg-accent-soft'
                            : 'border-line bg-canvas hover:border-line-strong hover:bg-surface-hover'
                        }`}
                      >
                        <span aria-hidden="true">{reaction.emoji}</span>
                        <span className="sr-only">{reaction.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-lg border border-line bg-canvas px-4 py-3">
                <span className="text-xl leading-none" aria-hidden="true">
                  {activeReaction.emoji}
                </span>
                <p className="text-sm text-fg-muted">{activeReaction.description}</p>
              </div>
            </section>
          )}

          {/* Integrations */}
          {bot.integrations && bot.integrations.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-fg">Integrations</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {bot.integrations.map((integration) => (
                  <div
                    key={integration.name}
                    className="density-card rounded-xl border border-line bg-surface"
                  >
                    <h3 className="text-sm font-semibold text-fg">{integration.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted sm:text-[13px]">
                      {integration.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQ Accordion */}
          {bot.faq && bot.faq.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-fg">FAQ</h2>
              <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                {bot.faq.map((entry) => (
                  <details key={entry.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-sm font-medium text-fg transition-colors hover:bg-surface-hover">
                      <span>{entry.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-fg-subtle transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-5 pb-4 text-xs leading-relaxed text-fg-muted sm:text-sm">
                      {entry.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Changelog */}
          {bot.changelog && bot.changelog.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-fg">Changelog</h2>
              <ol className="divide-y divide-line rounded-xl border border-line bg-surface">
                {bot.changelog.map((entry) => (
                  <li
                    key={`${entry.version}-${entry.date}`}
                    className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                  >
                    <div className="flex shrink-0 items-baseline gap-2.5 sm:w-44">
                      <span className="font-mono text-xs font-semibold text-accent-text">
                        v{entry.version}
                      </span>
                      <span className="font-mono text-[11px] text-fg-subtle">{entry.date}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-fg-muted sm:text-sm">
                      {entry.summary}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {activeTab === 'commands' && (
        <CommandBrowser
          bots={bots}
          lockedBotId={bot.id}
          viewMode={commandView}
          onChangeViewMode={onChangeCommandView}
        />
      )}

      {activeTab === 'specs' && (
        <div className="density-stack">
          <div className="density-grid grid grid-cols-1 lg:grid-cols-2">
            {/* Metadata Ledger */}
            <section className="density-card rounded-xl border border-line bg-surface">
              <h2 className="text-sm font-semibold text-fg">Summary</h2>
              <dl className="mt-3 divide-y divide-line text-sm">
                {metaRows.map((row) => (
                  <div key={row.label} className="density-row flex items-center justify-between gap-4">
                    <dt className="text-xs text-fg-subtle">{row.label}</dt>
                    <dd className={`text-right text-xs font-medium text-fg ${row.mono ? 'font-mono' : ''}`}>
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {bot.badges && bot.badges.length > 0 && (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-xs text-fg-subtle">Highlights</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {bot.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-fg-muted"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Permissions Manifest Header */}
            <section className="density-card rounded-xl border border-line bg-surface">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-fg">Discord Permissions</h2>
                {decodedPermissions?.valid && (
                  <span className="font-mono text-[11px] text-fg-subtle tabular-nums">
                    {decodedPermissions.permissions.length}{' '}
                    {decodedPermissions.permissions.length === 1 ? 'permission' : 'permissions'}
                  </span>
                )}
              </div>
              {bot.permissions ? (
                <div className="mt-3 space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[11px] text-fg-subtle">
                        Permission integer
                        {decodedPermissions?.hex ? (
                          <span className="ml-2 font-mono text-fg-subtle">({decodedPermissions.hex})</span>
                        ) : null}
                      </p>
                      <code className="block truncate font-mono text-sm font-semibold text-fg tabular-nums">
                        {bot.permissions.integer}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyText(bot.permissions!.integer, 'perm-int')}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 font-mono text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
                    >
                      {copiedKey === 'perm-int' ? (
                        <Check className="h-3.5 w-3.5 text-ok" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-fg-subtle" />
                      )}
                      <span>{copiedKey === 'perm-int' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {bot.permissions.scopes.length > 0 && (
                    <div>
                      <p className="text-xs text-fg-subtle">OAuth2 scopes</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {bot.permissions.scopes.map((scope) => (
                          <code
                            key={scope}
                            className="rounded-md border border-line bg-canvas px-2 py-1 font-mono text-xs text-accent-text"
                          >
                            {scope}
                          </code>
                        ))}
                      </div>
                    </div>
                  )}

                  {bot.permissions.intents.length > 0 && (
                    <div>
                      <p className="text-xs text-fg-subtle">Gateway intents</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {bot.permissions.intents.map((intent) => (
                          <code
                            key={intent}
                            className="rounded-md border border-line bg-canvas px-2 py-1 font-mono text-xs text-fg-muted"
                          >
                            {intent}
                          </code>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-fg-muted">
                  No permission manifest has been exported for {bot.name} yet. Discord will show exact requested permissions on the authorization screen when you invite the bot.
                </p>
              )}
            </section>
          </div>

          {/* Decoded Bitfield Breakdown */}
          {decodedPermissions?.valid && decodedPermissions.permissions.length > 0 && (
            <section className="density-card rounded-xl border border-line bg-surface">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-fg">
                    Decoded Permissions ({decodedPermissions.permissions.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-fg-subtle">
                    Exact flags included in integer{' '}
                    <code className="font-mono text-fg-muted">{decodedPermissions.integer}</code>.
                  </p>
                </div>
                {decodedPermissions.hasAdministrator && (
                  <span className="inline-flex w-fit items-center rounded-md bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
                    Includes Administrator
                  </span>
                )}
              </div>

              <div className="mt-5 columns-1 gap-[var(--d-grid-gap)] lg:columns-2">
                {decodedPermissions.grouped.map((group) => (
                  <div
                    key={group.category}
                    className="mb-[var(--d-grid-gap)] break-inside-avoid overflow-hidden rounded-lg border border-line bg-canvas"
                  >
                    <div className="flex items-center justify-between border-b border-line bg-sidebar/60 px-3.5 py-2">
                      <h3 className="text-xs font-semibold text-fg">{group.category}</h3>
                      <span className="font-mono text-[11px] text-fg-subtle tabular-nums">
                        {group.items.length}
                      </span>
                    </div>
                    <ul className="divide-y divide-line">
                      {group.items.map((perm) => (
                        <li key={perm.flag} className="density-row flex items-start justify-between gap-3 px-3.5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-medium text-fg">{perm.label}</span>
                              {perm.elevated && (
                                <span className="rounded bg-warn-soft px-1.5 py-0.5 text-[10px] font-medium text-warn">
                                  Elevated
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-fg-subtle">
                              {perm.description}
                            </p>
                          </div>
                          <code
                            title={`Bit ${perm.bit} · ${perm.hex}`}
                            className="shrink-0 font-mono text-[10px] text-fg-subtle tabular-nums"
                          >
                            bit {perm.bit}
                          </code>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === 'docs' && (
        <div className="density-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {docsList.map((docType) => {
            const path = formatBotDocPath(bot.id, docType);
            const info = DOC_META[docType];
            const Icon = docType === 'readme' ? BookOpen : FileText;
            return (
              <a
                key={docType}
                href={path}
                onClick={handleLink(path)}
                className="density-card group flex flex-col justify-between rounded-xl border border-line bg-surface transition-colors hover:border-accent"
              >
                <div>
                  <div className="flex items-center gap-2.5 text-fg">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-semibold group-hover:text-accent-text">{info.title}</h3>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-fg-muted">{info.description}</p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent-text">
                  <span>Read document</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
