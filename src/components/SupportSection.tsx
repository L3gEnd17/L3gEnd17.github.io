import { ArrowUpRight, Coffee } from 'lucide-react';
import { BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { formatProseNameList } from '../utils/layout';

interface SupportSectionProps {
  bots: readonly BotRecord[];
}

export function SupportSection({ bots }: SupportSectionProps) {
  const botListLabel = formatProseNameList(bots.map((bot) => bot.name));
  const botListLead = botListLabel ? botListLabel[0].toUpperCase() + botListLabel.slice(1) : '';
  const supportHost = DEVELOPER_PROFILE.coffeeUrl.replace(/^https?:\/\//, '');
  const verb = bots.length === 1 ? 'is' : 'are';

  return (
    <section id="support" className="scroll-mt-20 border-b border-white/[0.08] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-col justify-between gap-8 rounded-2xl border border-amber-400/20 bg-[#11131C] p-7 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">Support the Developer</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Keep the bots fast, online, and ad-free.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A8B0C4] sm:text-base">
              {botListLead ? (
                <>
                  <span className="font-medium text-white">{botListLead}</span> {verb} developed and maintained
                  independently without paywalls or ad clutter.
                </>
              ) : (
                <>All bots are developed and maintained independently without paywalls or ad clutter.</>
              )}{' '}
              Optional contributions help cover cloud hosting, PostgreSQL database storage, and third-party AI &amp;
              voice API usage.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end">
            <a
              href={DEVELOPER_PROFILE.coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-amber-300"
            >
              <Coffee className="h-4 w-4" />
              Buy Me a Coffee
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <span className="text-xs text-[#7F879E]">Optional support via {supportHost}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
