import { ArrowUpRight } from 'lucide-react';
import { BotId, DEVELOPER_PROFILE, LegalDocType } from '../data/bots';

interface FooterProps {
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  return (
    <footer className="bg-[#090A0F] py-12">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
        <div>
          <a href="#top" className="font-display text-lg font-bold tracking-tight text-white">
            {DEVELOPER_PROFILE.handle}
          </a>
          <p className="mt-1.5 text-xs text-[#7F879E]">
            Independent Discord Bot Developer · Creator of Luca &amp; §YNTRA (Falling Stars)
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#A1A8BD]">
          <a href="#top" className="transition-colors hover:text-white">
            Home
          </a>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#7F879E]">Luca Legal:</span>
            <button
              type="button"
              onClick={() => onOpenLegal('luca', 'terms')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Terms
            </button>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <button
              type="button"
              onClick={() => onOpenLegal('luca', 'privacy')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Privacy
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#7F879E]">§YNTRA Legal:</span>
            <button
              type="button"
              onClick={() => onOpenLegal('syntra', 'terms')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Terms
            </button>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <button
              type="button"
              onClick={() => onOpenLegal('syntra', 'privacy')}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Privacy
            </button>
          </div>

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
