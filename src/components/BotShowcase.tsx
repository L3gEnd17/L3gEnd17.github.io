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
    bulletDot: string;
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
    bulletDot: 'bg-indigo-300',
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
    bulletDot: 'bg-sky-300',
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
    bulletDot: 'bg-amber-300',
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
    bulletDot: 'bg-emerald-300',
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
  const selectedReaction = bot.reactions[selectedReactionIndex] ?? bot.reactions[0];
  const metaParts = [
    bot.version ? `v${bot.version}` : null,
    `Updated ${bot.updatedLabel}`,
    `${bot.commands.length} commands`,
  ].filter(Boolean);

  return (
    <article
      id={`${bot.id}-showcase`}
      className="rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-8 lg:p-10"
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

      {/* Subtle metadata strip: prefix, optional version, formatted updatedAt, command count, README trigger */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[#8C95AD]">
          Slash / &amp; Prefix <span className={styles.prefixText}>{bot.prefix}</span> · {metaParts.join(' · ')}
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

      {/* Unified Highlights Grid (handles both { title, description } cards and plain string highlights) */}
      {bot.highlights.length > 0 && (() => {
        const hasTitles = bot.highlights.some((item) => Boolean(item.title));
        const gridClass = hasTitles
          ? 'mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
          : 'mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4';
        return (
          <div className={gridClass}>
            {bot.highlights.map((item, idx) => {
              const isTrailingOddMd =
                hasTitles && bot.highlights.length % 2 === 1 && idx === bot.highlights.length - 1;
              const isTrailingOddXl =
                hasTitles && bot.highlights.length % 3 === 1 && idx === bot.highlights.length - 1;
              const isSevenLast = hasTitles && bot.highlights.length === 7 && idx === 6;
              return (
                <div
                  key={item.title ?? `${bot.id}-hl-${idx}`}
                  className={`rounded-xl border border-white/[0.07] bg-[#151824] p-5 ${
                    isTrailingOddMd ? 'md:col-span-2' : ''
                  } ${isTrailingOddXl ? 'xl:col-span-3' : ''} ${
                    isSevenLast ? '2xl:col-span-2' : isTrailingOddXl ? '2xl:col-span-1' : ''
                  }`}
                >
                  {item.title ? (
                    <>
                      <h4 className="font-display text-base font-semibold text-white">{item.title}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#A1A8BD]">{item.description}</p>
                    </>
                  ) : (
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${styles.bulletDot}`}
                      />
                      <p className="text-sm leading-relaxed text-[#C5CCD9]">{item.description}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })()}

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
    </article>
  );
}

export function BotShowcase({ bots, onExploreCommands, onOpenLegal }: BotShowcaseProps) {
  return (
    <section id="bots" className="border-b border-white/[0.08] py-20 sm:py-24">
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
