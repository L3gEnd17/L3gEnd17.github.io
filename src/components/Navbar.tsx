import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BotId, DEVELOPER_PROFILE, LegalDocType } from '../data/botTypes';

interface NavbarProps {
  defaultBotId: BotId;
  onOpenLegal: (botId: BotId, docType: LegalDocType) => void;
}

export function Navbar({ defaultBotId, onOpenLegal }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLegalClick = () => {
    setMobileOpen(false);
    onOpenLegal(defaultBotId, 'terms');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090A0F]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1800px] items-center justify-between px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Zone 1: Brand emblem + wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-amber-300"
        >
          <img
            src="/favicon.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full ring-1 ring-white/15"
          />
          <span>{DEVELOPER_PROFILE.handle}</span>
        </a>

        {/* Zone 2: Concise single-line desktop nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-sm font-medium text-[#A1A8BD] md:flex">
          <a href="#bots" className="whitespace-nowrap transition-colors hover:text-white">
            Bots
          </a>
          <a href="#commands" className="whitespace-nowrap transition-colors hover:text-white">
            Commands
          </a>
          <a href="#support" className="whitespace-nowrap transition-colors hover:text-white">
            Support
          </a>
          <button
            type="button"
            onClick={handleLegalClick}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-white"
          >
            Legal
          </button>
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href={DEVELOPER_PROFILE.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#090A0F] transition-colors hover:bg-amber-300 sm:px-4 sm:text-sm"
          >
            Contact on Discord
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/[0.1] bg-[#11131C] text-[#D7DCE8] transition-colors hover:border-white/25 hover:text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#0D0F17] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-[#C5CCD9]">
            <a
              href="#bots"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Bots Showcase
            </a>
            <a
              href="#commands"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Command Explorer
            </a>
            <a
              href="#support"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Support
            </a>
            <button
              type="button"
              onClick={handleLegalClick}
              className="cursor-pointer rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Terms &amp; Privacy
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
