import { ArrowUpRight, BookOpen, Bot, Command, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BotAccent, BotId, BotRecord, LegalDocType } from '../data/botTypes';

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
    prefixText: string;
    panelBorder: string;
    tabActive: string;
    actionText: string;
    inviteBtn: string;
    bulletDot: string;
    codeAccent: string;
    filterLink: string;
  }
> = {
  indigo: {
    eyebrow: 'text-indigo-300',
    primaryBtn: 'bg-indigo-500 text-white hover:bg-indigo-400',
    prefixText: 'text-indigo-200',
    panelBorder: 'border-indigo-400/20',
    tabActive: 'border-indigo-400/60 bg-indigo-500/20 text-white',
    actionText: 'text-indigo-200',
    inviteBtn: 'border-indigo-400/35 bg-indigo-400/10 text-indigo-200 hover:border-indigo-400/60 hover:bg-indigo-400/15',
    bulletDot: 'bg-indigo-400',
    codeAccent: 'text-indigo-300',
    filterLink: 'text-indigo-300 hover:text-indigo-200',
  },
  sky: {
    eyebrow: 'text-sky-300',
    primaryBtn: 'bg-sky-500 text-[#090A0F] hover:bg-sky-400',
    prefixText: 'text-sky-200',
    panelBorder: 'border-sky-400/20',
    tabActive: 'border-sky-400/50 bg-sky-500/15 text-white',
    actionText: 'text-sky-200',
    inviteBtn: 'border-sky-400/35 bg-sky-400/10 text-sky-200 hover:border-sky-400/60 hover:bg-sky-400/15',
    bulletDot: 'bg-sky-400',
    codeAccent: 'text-sky-300',
    filterLink: 'text-sky-300 hover:text-sky-200',
  },
  amber: {
    eyebrow: 'text-amber-300',
    primaryBtn: 'bg-amber-400 text-[#090A0F] hover:bg-amber-300',
    prefixText: 'text-amber-200',
    panelBorder: 'border-amber-400/20',
    tabActive: 'border-amber-400/50 bg-amber-500/15 text-white',
    actionText: 'text-amber-200',
    inviteBtn: 'border-amber-400/35 bg-amber-400/10 text-amber-200 hover:border-amber-400/60 hover:bg-amber-400/15',
    bulletDot: 'bg-amber-400',
    codeAccent: 'text-amber-300',
    filterLink: 'text-amber-300 hover:text-amber-200',
  },
  emerald: {
    eyebrow: 'text-emerald-300',
    primaryBtn: 'bg-emerald-500 text-[#090A0F] hover:bg-emerald-400',
    prefixText: 'text-emerald-200',
    panelBorder: 'border-emerald-400/20',
    tabActive: 'border-emerald-400/50 bg-emerald-500/15 text-white',
    actionText: 'text-emerald-200',
    inviteBtn: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-400/15',
    bulletDot: 'bg-emerald-400',
    codeAccent: 'text-emerald-300',
    filterLink: 'text-emerald-300 hover:text-emerald-200',
  },
};

function renderBotIcon(bot: BotRecord) {
  if (bot.id === 'luca') return <Sparkles className="h-4 w-4 shrink-0" />;
  if (bot.id === 'syntra') return <Layers className="h-4 w-4 shrink-0" />;
  return <Bot className="h-4 w-4 shrink-0" />;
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
  const [activeModuleId, setActiveModuleId] = useState(bot.modules[0]?.id ?? '');

  const orderLabel = String(index + 1).padStart(2, '0');
  const selectedReaction = bot.reactions[selectedReactionIndex] ?? bot.reactions[0];
  const activeModule = bot.modules.find((mod) => mod.id === activeModuleId) ?? bot.modules[0];

  const primaryInviteUrl = bot.links.serverInvite ?? bot.links.invite;
  const primaryInviteLabel = bot.links.serverName
    ? `Join ${bot.links.serverName}`
    : bot.links.serverInvite
      ? 'Join Community'
      : 'Invite Bot';

  return (
    <article
      id={`${bot.id}-showcase`}
      className="rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className={`flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase ${styles.eyebrow}`}>
            {renderBotIcon(bot)}
            <span>
              {orderLabel} · {bot.role}
            </span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {bot.name}
            {bot.alias && (
              <>
                {' '}
                <span className="text-lg font-medium text-[#8C95AD]">({bot.alias})</span>
              </>
            )}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B2BACD] sm:text-base">{bot.tagline}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
          <button
            type="button"
            onClick={() => onExploreCommands(bot.id)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${styles.primaryBtn}`}
          >
            <Command className="h-4 w-4" />
            Explore Commands
          </button>

          {primaryInviteUrl && (
            <a
              href={primaryInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${styles.inviteBtn}`}
            >
              {primaryInviteLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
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

      {/* Unboxed metadata line — zero pills */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[#8C95AD]">{bot.summaryLine}</p>
        {bot.readmeMarkdown && (
          <button
            type="button"
            onClick={() => onOpenLegal(bot.id, 'readme')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold transition-colors ${styles.filterLink}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Read README
          </button>
        )}
      </div>

      {/* Core Pillars Grid (when present, e.g., Luca) */}
      {bot.pillars.length > 0 && (
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {bot.pillars.map((pillar) => (
            <div key={pillar.title} className="rounded-xl border border-white/[0.07] bg-[#151824] p-5">
              <h4 className="font-display text-base font-semibold text-white">{pillar.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A8BD]">{pillar.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* Fallback Highlights Grid for future minimal meta.json bots without pillars or modules */}
      {bot.pillars.length === 0 && bot.modules.length === 0 && bot.highlights.length > 0 && (
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {bot.highlights.map((highlight) => (
            <div
              key={highlight}
              className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#151824] p-4"
            >
              <span aria-hidden="true" className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${styles.bulletDot}`} />
              <p className="text-sm leading-relaxed text-[#B2BACD]">{highlight}</p>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Reaction Controls Preview (when present, e.g., Luca) */}
      {bot.reactions.length > 0 && selectedReaction && (
        <div className={`mt-7 rounded-xl border bg-[#141724] p-5 ${styles.panelBorder}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h4 className="font-display text-sm font-semibold text-white">Message Reaction Controls</h4>
              <p className="mt-0.5 text-xs text-[#9AA4BC]">
                Click a reaction below to inspect how users control {bot.name}’s replies inline inside Discord.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:shrink-0" role="tablist" aria-label={`${bot.name} reaction controls`}>
              {bot.reactions.map((item, idx) => {
                const active = idx === selectedReactionIndex;
                return (
                  <button
                    key={item.emoji}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedReactionIndex(idx)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm ${
                      active
                        ? styles.tabActive
                        : 'border-white/[0.1] bg-[#0D0F17] text-[#A8B0C4] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1 border-t border-white/[0.07] pt-3.5 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className={`font-medium ${styles.actionText}`}>
              {selectedReaction.emoji} {selectedReaction.action}
            </p>
            <p className="text-xs leading-relaxed text-[#A1A8BD] sm:max-w-xl sm:text-right">
              {selectedReaction.detail}
            </p>
          </div>
        </div>
      )}

      {/* Interactive Module Selector + Detail View (when present, e.g., §YNTRA) */}
      {bot.modules.length > 0 && activeModule && (
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-1.5 lg:col-span-5" role="tablist" aria-label={`${bot.name} feature modules`}>
            {bot.modules.map((mod) => {
              const active = mod.id === activeModule.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveModuleId(mod.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? styles.tabActive
                      : 'border-white/[0.06] bg-[#151824] text-[#A8B0C4] hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="font-display text-sm font-semibold">{mod.name}</span>
                  <span className="shrink-0 font-mono text-xs text-[#8C95AD]">{mod.commandGroup}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#151824] p-6 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-4">
                <h4 className="font-display text-xl font-bold text-white">{activeModule.name}</h4>
                <code className={`font-mono text-xs ${styles.codeAccent}`}>{activeModule.commandGroup}</code>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#C5CCD9]">{activeModule.summary}</p>

              <ul className="mt-5 space-y-2.5">
                {activeModule.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A1A8BD]">
                    <span aria-hidden="true" className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${styles.bulletDot}`} />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs text-[#8C95AD]">
              <span>
                Interactive setup hub via <code className="text-[#C5CCD9]">/setup</code> &amp; permission-aware{' '}
                <code className="text-[#C5CCD9]">/help</code>
              </span>
              <button
                type="button"
                onClick={() => onExploreCommands(bot.id)}
                className={`cursor-pointer font-semibold transition-colors ${styles.filterLink}`}
              >
                Filter commands →
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function BotShowcase({ bots, onExploreCommands, onOpenLegal }: BotShowcaseProps) {
  return (
    <section id="bots" className="border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">Bot Portfolio</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Two purpose-built systems, engineered for reliability.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A1A8BD]">
            Each bot pairs responsive Discord UI interactions with PostgreSQL persistence, dual-database sync, and strict
            per-channel or per-guild concurrency locks.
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
