import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Bot,
  ChevronDown,
  Command,
  FileText,
  Globe,
  History,
  Layers,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { BotAccent, BotId, BotRecord, LegalDocType } from '../data/botTypes';
import { formatUpdatedAt } from '../utils/botParser';
import { BalancedGrid } from './BalancedGrid';

interface BotShowcaseProps {
  bots: readonly BotRecord[];
  onExploreCommands: (botId: BotId) => void;
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

const ACCENT_STYLES: Record<
  BotAccent,
  {
    eyebrow: string;
    primaryBtn: string;
    panelBorder: string;
    tabActive: string;
    actionText: string;
    inviteBtn: string;
    linkText: string;
    prefixText: string;
  }
> = {
  indigo: {
    eyebrow: 'text-indigo-300',
    primaryBtn: 'bg-indigo-500 text-white hover:bg-indigo-400',
    panelBorder: 'border-indigo-400/20',
    tabActive: 'border-indigo-400/60 bg-indigo-500/20 text-white',
    actionText: 'text-indigo-200',
    inviteBtn:
      'border-indigo-400/35 bg-indigo-400/10 text-indigo-200 hover:border-indigo-400/60 hover:bg-indigo-400/15',
    linkText: 'text-indigo-300 hover:text-indigo-200',
    prefixText: 'text-indigo-200',
  },
  sky: {
    eyebrow: 'text-sky-300',
    primaryBtn: 'bg-sky-500 text-[#090A0F] hover:bg-sky-400',
    panelBorder: 'border-sky-400/20',
    tabActive: 'border-sky-400/50 bg-sky-500/15 text-white',
    actionText: 'text-sky-200',
    inviteBtn: 'border-sky-400/35 bg-sky-400/10 text-sky-200 hover:border-sky-400/60 hover:bg-sky-400/15',
    linkText: 'text-sky-300 hover:text-sky-200',
    prefixText: 'text-sky-200',
  },
  amber: {
    eyebrow: 'text-amber-300',
    primaryBtn: 'bg-amber-400 text-[#090A0F] hover:bg-amber-300',
    panelBorder: 'border-amber-400/20',
    tabActive: 'border-amber-400/50 bg-amber-500/15 text-white',
    actionText: 'text-amber-200',
    inviteBtn: 'border-amber-400/35 bg-amber-400/10 text-amber-200 hover:border-amber-400/60 hover:bg-amber-400/15',
    linkText: 'text-amber-300 hover:text-amber-200',
    prefixText: 'text-amber-200',
  },
  emerald: {
    eyebrow: 'text-emerald-300',
    primaryBtn: 'bg-emerald-500 text-[#090A0F] hover:bg-emerald-400',
    panelBorder: 'border-emerald-400/20',
    tabActive: 'border-emerald-400/50 bg-emerald-500/15 text-white',
    actionText: 'text-emerald-200',
    inviteBtn:
      'border-emerald-400/35 bg-emerald-400/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-400/15',
    linkText: 'text-emerald-300 hover:text-emerald-200',
    prefixText: 'text-emerald-200',
  },
};

function renderBotIcon(bot: BotRecord) {
  if (bot.id === 'luca') return <Sparkles className="h-4 w-4 shrink-0" />;
  if (bot.id === 'syntra') return <Layers className="h-4 w-4 shrink-0" />;
  return <Bot className="h-4 w-4 shrink-0" />;
}

function getCommunityLabel(bot: BotRecord): string {
  if (bot.id === 'syntra' && bot.role.includes('§tarVerse')) {
    return 'Join §tarVerse ✨';
  }
  return 'Join Community';
}

interface BotCardProps {
  bot: BotRecord;
  index: number;
  onExploreCommands: (botId: BotId) => void;
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

function BotCard({ bot, index, onExploreCommands, onOpenLegal }: BotCardProps) {
  const styles = ACCENT_STYLES[bot.accent];
  const [selectedReactionIndex, setSelectedReactionIndex] = useState(0);

  const orderLabel = String(index + 1).padStart(2, '0');
  const cleanPrefix = bot.prefix.trim();
  const selectedReaction = bot.reactions[selectedReactionIndex] ?? bot.reactions[0];
  const metaParts = [
    bot.version ? `v${bot.version}` : null,
    `Updated ${bot.updatedLabel}`,
    `${bot.commands.length} ${bot.commands.length === 1 ? 'command' : 'commands'}`,
  ].filter(Boolean);

  return (
    <article
      id={`${bot.id}-showcase`}
      className="scroll-mt-20 rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className={`flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase ${styles.eyebrow}`}>
            {renderBotIcon(bot)}
            <span>
              {orderLabel} · {bot.role}
            </span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{bot.name}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B2BACD] sm:text-base">{bot.tagline}</p>

          {bot.badges && bot.badges.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${bot.name} capabilities`}>
              {bot.badges.map((badge) => (
                <li
                  key={badge}
                  className="rounded-md border border-white/[0.09] bg-[#151824] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#C5CCD9]"
                >
                  {badge}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:max-w-xl lg:justify-end">
          <button
            type="button"
            onClick={() => onExploreCommands(bot.id)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${styles.primaryBtn}`}
          >
            <Command className="h-4 w-4" />
            Explore Commands
          </button>

          {bot.links.invite && (
            <a
              href={bot.links.invite}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${styles.inviteBtn}`}
            >
              Invite Bot
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          {bot.links.community && (
            <a
              href={bot.links.community}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${styles.inviteBtn}`}
            >
              {getCommunityLabel(bot)}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          {bot.links.website && (
            <a
              href={bot.links.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
            >
              <Globe className="h-3.5 w-3.5 text-[#9AA4BC]" />
              Website
              <ArrowUpRight className="h-3.5 w-3.5 text-[#7F879E]" />
            </a>
          )}

          {bot.links.docs && (
            <a
              href={bot.links.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#9AA4BC]" />
              Docs
              <ArrowUpRight className="h-3.5 w-3.5 text-[#7F879E]" />
            </a>
          )}

          {bot.links.status && (
            <a
              href={bot.links.status}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
            >
              <Activity className="h-3.5 w-3.5 text-[#9AA4BC]" />
              Status
              <ArrowUpRight className="h-3.5 w-3.5 text-[#7F879E]" />
            </a>
          )}

          <button
            type="button"
            onClick={() => onOpenLegal(bot.id, 'terms')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
          >
            <FileText className="h-3.5 w-3.5 text-[#9AA4BC]" />
            Terms
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal(bot.id, 'privacy')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#9AA4BC]" />
            Privacy
          </button>
        </div>
      </div>

      {/* Subtle metadata strip: interface, optional version, formatted updatedAt, command count, README trigger */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[#8C95AD]">
          {cleanPrefix ? (
            <>
              Slash / &amp; Prefix <span className={styles.prefixText}>{cleanPrefix}</span>
            </>
          ) : (
            <>Slash / only</>
          )}{' '}
          · {metaParts.join(' · ')}
        </p>
        {bot.readmeMarkdown && (
          <button
            type="button"
            onClick={() => onOpenLegal(bot.id, 'readme')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold transition-colors ${styles.linkText}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Read README
          </button>
        )}
      </div>

      {/* Optional Public Metrics Strip */}
      {bot.stats && bot.stats.length > 0 && (
        <BalancedGrid
          items={bot.stats}
          keyExtractor={(stat) => stat.label}
          minCardWidth={180}
          maxColsCap={4}
          gap={16}
          className="mt-6"
          renderItem={(stat) => (
            <div className="h-full rounded-xl border border-white/[0.07] bg-[#141722] px-4 py-3.5">
              <p className="text-[11px] font-medium tracking-wide text-[#7F879E] uppercase">{stat.label}</p>
              <p className="mt-1 font-display text-lg font-semibold text-white tabular-nums">{stat.value}</p>
            </div>
          )}
        />
      )}

      {/* Automatically Balanced Highlights Grid (fills every row evenly for any card count) */}
      {bot.highlights.length > 0 && (
        <BalancedGrid
          items={bot.highlights}
          keyExtractor={(item) => item.title}
          minCardWidth={250}
          maxColsCap={4}
          gap={20}
          className="mt-7"
          renderItem={(item) => (
            <div className="h-full rounded-xl border border-white/[0.07] bg-[#151824] p-5">
              <h4 className="font-display text-base font-semibold text-white">{item.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A8BD]">{item.description}</p>
            </div>
          )}
        />
      )}

      {/* Optional Third-Party Integrations */}
      {bot.integrations && bot.integrations.length > 0 && (
        <div className="mt-7">
          <h4 className="text-xs font-semibold tracking-[0.14em] text-[#8C95AD] uppercase">Integrations</h4>
          <BalancedGrid
            items={bot.integrations}
            keyExtractor={(item) => item.name}
            minCardWidth={260}
            maxColsCap={4}
            gap={16}
            className="mt-3"
            renderItem={(item) => (
              <div className="h-full rounded-xl border border-white/[0.07] bg-[#141722] p-4">
                <p className={`font-display text-sm font-semibold ${styles.eyebrow}`}>{item.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A8BD]">{item.description}</p>
              </div>
            )}
          />
        </div>
      )}

      {/* Optional Message Reactions Block ({ emoji, description }) */}
      {bot.reactions.length > 0 && selectedReaction && (
        <div className={`mt-7 rounded-xl border bg-[#141724] p-5 ${styles.panelBorder}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h4 className="font-display text-sm font-semibold text-white">Message Reaction Controls</h4>
              <p className="mt-0.5 text-xs text-[#9AA4BC]">
                React directly on {bot.name}’s messages inside Discord to trigger inline reply actions.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:shrink-0" role="tablist" aria-label={`${bot.name} reaction controls`}>
              {bot.reactions.map((item, idx) => {
                const active = idx === selectedReactionIndex;
                return (
                  <button
                    key={`${item.emoji}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedReactionIndex(idx)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                      active
                        ? styles.tabActive
                        : 'border-white/[0.1] bg-[#0D0F17] text-[#A8B0C4] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    <span>{item.description.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className={`mt-4 border-t border-white/[0.07] pt-3.5 text-sm font-medium ${styles.actionText}`}>
            <span aria-hidden="true" className="mr-2">
              {selectedReaction.emoji}
            </span>
            {selectedReaction.description}
          </p>
        </div>
      )}

      {/* Optional Discord Invite Permissions Summary */}
      {bot.permissions && (
        <div className="mt-7 rounded-xl border border-white/[0.08] bg-[#141722] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#9AA4BC]" />
              <h4 className="font-display text-sm font-semibold text-white">Invite Permissions &amp; Intents</h4>
            </div>
            <span className="font-mono text-xs text-[#9AA4BC]">
              Permissions Integer: <code className="text-white">{bot.permissions.integer}</code>
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {bot.permissions.scopes.length > 0 && (
              <div>
                <p className="text-[11px] font-medium tracking-wide text-[#7F879E] uppercase">OAuth Scopes</p>
                <p className="mt-1 font-mono text-xs text-[#C5CCD9]">{bot.permissions.scopes.join(', ')}</p>
              </div>
            )}
            {bot.permissions.intents.length > 0 && (
              <div>
                <p className="text-[11px] font-medium tracking-wide text-[#7F879E] uppercase">Gateway Intents</p>
                <p className="mt-1 font-mono text-xs text-[#C5CCD9]">{bot.permissions.intents.join(', ')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Optional FAQ & Changelog */}
      {(bot.faq?.length || bot.changelog?.length) && (
        <div className={`mt-7 grid gap-6 ${bot.faq?.length && bot.changelog?.length ? 'lg:grid-cols-2' : ''}`}>
          {bot.faq && bot.faq.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-[#141722] p-5">
              <h4 className="font-display text-sm font-semibold text-white">Frequently Asked Questions</h4>
              <div className="mt-3 divide-y divide-white/[0.07]">
                {bot.faq.map((entry) => (
                  <details key={entry.question} className="group py-3 first:pt-0 last:pb-0">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-[#D7DCE8] transition-colors hover:text-white">
                      <span>{entry.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#7F879E] transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-[#A1A8BD]">{entry.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}

          {bot.changelog && bot.changelog.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-[#141722] p-5">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#9AA4BC]" />
                <h4 className="font-display text-sm font-semibold text-white">Release Changelog</h4>
              </div>
              <ol className="mt-3 divide-y divide-white/[0.07]">
                {bot.changelog.map((release) => (
                  <li key={`${release.version}-${release.date}`} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-mono text-xs font-semibold ${styles.eyebrow}`}>v{release.version}</span>
                      <span className="font-mono text-[11px] text-[#7F879E]">{formatUpdatedAt(release.date)}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A8BD]">{release.summary}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function BotShowcase({ bots, onExploreCommands, onOpenLegal }: BotShowcaseProps) {
  return (
    <section id="bots" className="scroll-mt-20 border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">Bot Portfolio</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Purpose-built Discord systems, unified under one showcase.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A1A8BD]">
            Each bot pairs responsive Discord interactions with PostgreSQL persistence, clean permission boundaries, and
            built-in Terms, Privacy, and README documentation.
          </p>
        </div>

        <div className="mt-12 space-y-12">
          {bots.map((bot, index) => (
            <BotCard
              key={bot.id}
              bot={bot}
              index={index}
              onExploreCommands={onExploreCommands}
              onOpenLegal={onOpenLegal}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
