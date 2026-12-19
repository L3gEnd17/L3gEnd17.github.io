import { ArrowUpRight } from 'lucide-react';
import { BotId, BotRecord, DEVELOPER_PROFILE, LegalDocType } from '../data/botTypes';
import { formatNameList } from '../utils/layout';

interface FooterProps {
  bots: readonly BotRecord[];
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

export function Footer({ bots, onOpenLegal }: FooterProps) {
  const botSummary = formatNameList(bots.map((b) => b.name));

  return (
    <footer className="bg-[#090A0F] py-12">
      <div className="mx-auto flex w-full max-w-[1800px] flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-10 xl:px-14">
        <div>
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-amber-300"
          >
            <img
              src="/favicon.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-full ring-1 ring-white/15"
            />
            <span>{DEVELOPER_PROFILE.handle}</span>
          </a>
          <p className="mt-1.5 text-xs text-[#7F879E]">
            Independent Discord Bot Developer · Creator of {botSummary}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#A1A8BD]">
          <a href="#top" className="transition-colors hover:text-white">
            Home
          </a>

          {bots.map((bot) => (
            <div key={bot.id} className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#7F879E]">{bot.name} Legal:</span>
              <button
                type="button"
                onClick={() => onOpenLegal(bot.id, 'terms')}
                className="cursor-pointer transition-colors hover:text-white"
              >
                Terms
              </button>
              <span aria-hidden="true" className="text-white/20">
                /
              </span>
              <button
                type="button"
                onClick={() => onOpenLegal(bot.id, 'privacy')}
                className="cursor-pointer transition-colors hover:text-white"
              >
                Privacy
              </button>
            </div>
          ))}

          <a
            href={DEVELOPER_PROFILE.coffeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-amber-300 transition-colors hover:text-amber-200"
          >
            Buy Me a Coffee
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <a
            href={DEVELOPER_PROFILE.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-white transition-colors hover:text-amber-300"
          >
            Contact {DEVELOPER_PROFILE.handle} on Discord
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
