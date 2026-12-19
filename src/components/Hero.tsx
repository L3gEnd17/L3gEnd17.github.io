import { ArrowDownRight, ArrowUpRight, Bot, Coffee, Layers, Sparkles } from 'lucide-react';
import { BotAccent, BotId, BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';

import { formatPrefixBadge } from '../utils/layout';

interface HeroProps {
  bots: readonly BotRecord[];
  onSelectBotFocus: (botId: BotId) => void;
}

const ACCENT_CARD_STYLES: Record<
  BotAccent,
  {
    border: string;
    icon: string;
    role: string;
    link: string;
  }
> = {
  indigo: {
    border: 'border-indigo-400/20',
    icon: 'text-indigo-300',
    role: 'text-indigo-300',
    link: 'text-indigo-300 hover:text-indigo-200',
  },
  sky: {
    border: 'border-sky-400/20',
    icon: 'text-sky-300',
    role: 'text-sky-300',
    link: 'text-sky-300 hover:text-sky-200',
  },
  amber: {
    border: 'border-amber-400/20',
    icon: 'text-amber-300',
    role: 'text-amber-300',
    link: 'text-amber-300 hover:text-amber-200',
  },
  emerald: {
    border: 'border-emerald-400/20',
    icon: 'text-emerald-300',
    role: 'text-emerald-300',
    link: 'text-emerald-300 hover:text-emerald-200',
  },
};

function renderBotIcon(bot: BotRecord, className: string) {
  if (bot.id === 'luca') return <Sparkles className={className} />;
  if (bot.id === 'syntra') return <Layers className={className} />;
  return <Bot className={className} />;
}

export function Hero({ bots, onSelectBotFocus }: HeroProps) {
  const totalCommands = bots.reduce((sum, bot) => sum + bot.commands.length, 0);
  const hasPrefixBots = bots.some((bot) => bot.prefix.trim().length > 0);
  const interfaceSummary = hasPrefixBots ? 'Hybrid / & Prefix' : 'Slash / only';

  return (
    <section className="relative overflow-hidden border-b border-white/[0.08] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-4xl bg-gradient-to-b from-amber-500/[0.06] via-indigo-500/[0.04] to-transparent blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-[1800px] items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 xl:gap-16 xl:px-14">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">
              {DEVELOPER_PROFILE.handle} · {DEVELOPER_PROFILE.title}
            </p>

            <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.25rem,4.2vw,4rem)] leading-[1.06] font-bold tracking-tight text-white">
              Building resilient Discord bots for AI conversation &amp; live communities.
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#A8B0C4] sm:text-lg">
              Independent software developer engineering high-uptime{' '}
              <span className="font-medium text-white">discord.py</span> and PostgreSQL systems
              {bots.length > 0 && (
                <>
                  {' '}
                  powering{' '}
                  {bots.map((bot, idx) => {
                    const styles = ACCENT_CARD_STYLES[bot.accent];
                    const isLast = idx === bots.length - 1;
                    const isSecondLast = idx === bots.length - 2;
                    return (
                      <span key={bot.id}>
                        <a
                          href={`#${bot.id}-showcase`}
                          onClick={() => onSelectBotFocus(bot.id)}
                          className={`font-medium transition-colors ${styles.link}`}
                        >
                          {bot.name}
                        </a>
                        {!isLast && (bots.length === 2 ? ' and ' : isSecondLast ? ', and ' : ', ')}
                      </span>
                    );
                  })}
                </>
              )}
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#bots"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-amber-300"
              >
                Explore Bots
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <a
                href={DEVELOPER_PROFILE.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.14] bg-[#11131C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-[#171A27]"
              >
                Contact on Discord
                <ArrowUpRight className="h-4 w-4 text-[#A1A8BD]" />
              </a>

              <a
                href={DEVELOPER_PROFILE.coffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-sm font-medium text-amber-200 transition-colors hover:border-amber-400/45 hover:bg-amber-400/10"
              >
                <Coffee className="h-4 w-4 text-amber-300" />
                Buy Me a Coffee
              </a>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-[#7F879E]">Active Systems</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">
                {bots.length} Production {bots.length === 1 ? 'Bot' : 'Bots'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#7F879E]">Indexed Commands</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-white tabular-nums sm:text-xl">
                {totalCommands} {totalCommands === 1 ? 'Command' : 'Commands'}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-xs font-medium text-[#7F879E]">Core Stack</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#D7DCE8] sm:text-base">Python · PostgreSQL</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <span className="font-mono text-xs font-medium tracking-wide text-[#8C95AD] uppercase">
                Featured Projects
              </span>
              <span className="font-mono text-xs text-[#7F879E]">{interfaceSummary}</span>
            </div>

            <div className="mt-5 space-y-4">
              {bots.map((bot) => {
                const styles = ACCENT_CARD_STYLES[bot.accent];
                const prefixBadge = formatPrefixBadge(bot.prefix);
                return (
                  <div key={bot.id} className={`rounded-xl border ${styles.border} bg-[#151826] p-4`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {renderBotIcon(bot, `h-4 w-4 shrink-0 ${styles.icon}`)}
                        <div>
                          <h2 className="font-display text-base font-semibold text-white">
                            {bot.name}
                            {bot.version && (
                              <span className="ml-2 font-mono text-[11px] font-normal text-[#8C95AD]">
                                v{bot.version}
                              </span>
                            )}
                          </h2>
                          <p className={`text-xs ${styles.role}`}>{bot.role}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#9AA4BC]">{prefixBadge}</span>
                    </div>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#A8B0C4]">{bot.tagline}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <a
                        href={`#${bot.id}-showcase`}
                        onClick={() => onSelectBotFocus(bot.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${styles.link}`}
                      >
                        Inspect {bot.name} details
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      </a>
                      <span className="font-mono text-[11px] text-[#7F879E]">{bot.updatedLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-[#7F879E]">
            All bots run on private source codebases and support clean server data resets via{' '}
            <code className="text-[#C5CCD9]">/reset</code> and automated guild-removal cleanup.
          </p>
        </div>
      </div>
    </section>
  );
}
