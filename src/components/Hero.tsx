import { ArrowDownRight, ArrowUpRight, Coffee, Layers, Sparkles } from 'lucide-react';
import { BotId, DEVELOPER_PROFILE, LUCA_PROFILE, SYNTRA_PROFILE } from '../data/bots';

interface HeroProps {
  onSelectBotFocus: (botId: BotId) => void;
}

export function Hero({ onSelectBotFocus }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-white/[0.08] py-16 sm:py-24">
      {/* Subtle non-intrusive radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-4xl bg-gradient-to-b from-amber-500/[0.06] via-indigo-500/[0.04] to-transparent blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Primary Typography & Actions */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">
              {DEVELOPER_PROFILE.handle} · {DEVELOPER_PROFILE.title}
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-white">
              Building resilient Discord bots for AI conversation &amp; live communities.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A8B0C4] sm:text-lg">
              Independent software developer engineering high-uptime{' '}
              <span className="font-medium text-white">discord.py</span> and PostgreSQL systems—from multimodal AI
              companionship in <span className="font-medium text-indigo-300">Luca</span> to modular community
              infrastructure in <span className="font-medium text-sky-300">§YNTRA</span>.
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

          {/* Unboxed key summary row */}
          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
            <div>
              <dt className="text-xs font-medium text-[#7F879E]">Active Systems</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">2 Production Bots</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#7F879E]">Core Stack</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#D7DCE8] sm:text-base">Python · PostgreSQL</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#7F879E]">Command Interface</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-[#D7DCE8] sm:text-base">Slash / · Prefix</dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Dual Bot Architectural Directory */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#11131C] p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <span className="font-mono text-xs font-medium tracking-wide text-[#8C95AD] uppercase">
                Featured Projects
              </span>
              <span className="font-mono text-xs text-[#7F879E]">Hybrid / &amp; Prefix</span>
            </div>

            {/* Luca summary */}
            <div className="mt-5 rounded-xl border border-indigo-400/20 bg-[#151826] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-indigo-300" />
                  <div>
                    <h2 className="font-display text-base font-semibold text-white">{LUCA_PROFILE.name}</h2>
                    <p className="text-xs text-indigo-300">{LUCA_PROFILE.role}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9AA4BC]">la · /</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#A8B0C4]">
                Multi-provider Gemini &amp; Mistral routing, smart auto-respond, multimodal comprehension, optional
                ElevenLabs / Gemini Live voice replies, and rolling memory.
              </p>
              <a
                href="#luca-showcase"
                onClick={() => onSelectBotFocus('luca')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
              >
                Inspect Luca details
                <ArrowDownRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* §YNTRA summary */}
            <div className="mt-4 rounded-xl border border-sky-400/20 bg-[#151826] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 shrink-0 text-sky-300" />
                  <div>
                    <h2 className="font-display text-base font-semibold text-white">
                      {SYNTRA_PROFILE.name}{' '}
                      <span className="text-xs font-normal text-[#8C95AD]">({SYNTRA_PROFILE.alias})</span>
                    </h2>
                    <p className="text-xs text-sky-300">{SYNTRA_PROFILE.role}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#9AA4BC]">fs · /</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#A8B0C4]">
                Modular community suite powering Leveling, 6-category Logging, Counting, Birthdays, instant YouTube
                WebSub alerts, Truth or Dare, and Server Boosts.
              </p>
              <a
                href="#syntra-showcase"
                onClick={() => onSelectBotFocus('syntra')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 transition-colors hover:text-sky-200"
              >
                Inspect §YNTRA details
                <ArrowDownRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-[#7F879E]">
            Both bots run on private source codebases and serve active Discord communities cleanly with{' '}
            <code className="text-[#C5CCD9]">/reset</code> and automated guild-removal cleanup.
          </p>
        </div>
      </div>
    </section>
  );
}
