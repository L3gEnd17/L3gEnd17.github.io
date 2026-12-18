import { ArrowUpRight, Command, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BotId, LegalDocType, LUCA_PROFILE, SYNTRA_PROFILE } from '../data/bots';

interface BotShowcaseProps {
  onExploreCommands: (botId: BotId) => void;
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

export function BotShowcase({ onExploreCommands, onOpenLegal }: BotShowcaseProps) {
  const [selectedReactionIndex, setSelectedReactionIndex] = useState(0);
  const [activeSyntraModuleId, setActiveSyntraModuleId] = useState(SYNTRA_PROFILE.modules[0].id);

  const selectedReaction = LUCA_PROFILE.reactions[selectedReactionIndex];
  const activeSyntraModule =
    SYNTRA_PROFILE.modules.find((mod) => mod.id === activeSyntraModuleId) ?? SYNTRA_PROFILE.modules[0];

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
          {/* 01 · Luca Showcase */}
          <article
            id="luca-showcase"
            className="rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-8 lg:p-10"
          >
            <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] text-indigo-300 uppercase">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>01 · {LUCA_PROFILE.role}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {LUCA_PROFILE.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B2BACD] sm:text-base">{LUCA_PROFILE.tagline}</p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onExploreCommands('luca')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-indigo-400"
                >
                  <Command className="h-4 w-4" />
                  Explore Commands
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('luca', 'terms')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-[#9AA4BC]" />
                  Terms
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('luca', 'privacy')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#9AA4BC]" />
                  Privacy
                </button>
              </div>
            </div>

            {/* Unboxed metadata line — zero pills */}
            <p className="mt-5 font-mono text-xs text-[#8C95AD]">
              Commands: Slash / &amp; Prefix <span className="text-indigo-200">la </span> · Providers: Google Gemini,
              Mistral AI, ElevenLabs · Persistence: Rolling PostgreSQL (100 msgs/ch)
            </p>

            {/* Core Pillars Grid */}
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              {LUCA_PROFILE.pillars.map((pillar) => (
                <div key={pillar.title} className="rounded-xl border border-white/[0.07] bg-[#151824] p-5">
                  <h4 className="font-display text-base font-semibold text-white">{pillar.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A8BD]">{pillar.detail}</p>
                </div>
              ))}
            </div>

            {/* Interactive Reaction Controls Preview */}
            <div className="mt-7 rounded-xl border border-indigo-400/20 bg-[#141724] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h4 className="font-display text-sm font-semibold text-white">Message Reaction Controls</h4>
                  <p className="mt-0.5 text-xs text-[#9AA4BC]">
                    Click a reaction below to inspect how users control Luca’s replies inline inside Discord.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 lg:shrink-0" role="tablist" aria-label="Luca reaction controls">
                  {LUCA_PROFILE.reactions.map((item, idx) => {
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
                            ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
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
                <p className="font-medium text-indigo-200">
                  {selectedReaction.emoji} {selectedReaction.action}
                </p>
                <p className="text-xs leading-relaxed text-[#A1A8BD] sm:max-w-xl sm:text-right">
                  {selectedReaction.detail}
                </p>
              </div>
            </div>
          </article>

          {/* 02 · §YNTRA (Falling Stars) Showcase */}
          <article
            id="syntra-showcase"
            className="rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-8 lg:p-10"
          >
            <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] text-sky-300 uppercase">
                  <Layers className="h-4 w-4 shrink-0" />
                  <span>02 · {SYNTRA_PROFILE.role}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {SYNTRA_PROFILE.name}{' '}
                  <span className="text-lg font-medium text-[#8C95AD]">({SYNTRA_PROFILE.alias})</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B2BACD] sm:text-base">{SYNTRA_PROFILE.tagline}</p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => onExploreCommands('syntra')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#090A0F] transition-colors hover:bg-sky-400"
                >
                  <Command className="h-4 w-4" />
                  Explore Commands
                </button>

                {/* Scoped §tarVerse ✨ community link exclusively inside §YNTRA's showcase */}
                <a
                  href={SYNTRA_PROFILE.serverInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-400/10 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-sky-400/15"
                >
                  Join {SYNTRA_PROFILE.serverName}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onOpenLegal('syntra', 'terms')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-[#9AA4BC]" />
                  Terms
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('syntra', 'privacy')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#161925] px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#9AA4BC]" />
                  Privacy
                </button>
              </div>
            </div>

            <p className="mt-5 font-mono text-xs text-[#8C95AD]">
              Commands: Slash / &amp; Prefix <span className="text-sky-200">fs </span> · Home Community:{' '}
              {SYNTRA_PROFILE.serverName} · Persistence: PostgreSQL (automatic guild cleanup on removal)
            </p>

            {/* Interactive Module Selector + Detail View */}
            <div className="mt-7 grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-1.5 lg:col-span-5" role="tablist" aria-label="§YNTRA feature modules">
                {SYNTRA_PROFILE.modules.map((mod) => {
                  const active = mod.id === activeSyntraModule.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSyntraModuleId(mod.id)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                        active
                          ? 'border-sky-400/50 bg-sky-500/15 text-white'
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
                    <h4 className="font-display text-xl font-bold text-white">{activeSyntraModule.name}</h4>
                    <code className="font-mono text-xs text-sky-300">{activeSyntraModule.commandGroup}</code>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#C5CCD9]">{activeSyntraModule.summary}</p>

                  <ul className="mt-5 space-y-2.5">
                    {activeSyntraModule.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A1A8BD]">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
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
                    onClick={() => onExploreCommands('syntra')}
                    className="cursor-pointer font-semibold text-sky-300 transition-colors hover:text-sky-200"
                  >
                    Filter commands →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
