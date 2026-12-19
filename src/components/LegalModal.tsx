import { ArrowUpRight, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { BotAccent, BotId, BotRecord, DEVELOPER_PROFILE, LegalDocType } from '../data/botTypes';
import { parseSafeHtml, parseSafeMarkdown } from '../utils/sanitizeHtml';
import { SafeHtml } from './SafeHtml';

interface LegalModalProps {
  bots: readonly BotRecord[];
  isOpen: boolean;
  botId: BotId;
  docType: LegalDocType;
  onChangeSelection: (botId: BotId, docType: LegalDocType) => void;
  onClose: () => void;
}

const ACTIVE_BOT_TAB: Record<BotAccent, string> = {
  indigo: 'bg-indigo-500 text-white',
  sky: 'bg-sky-500 text-[#090A0F]',
  amber: 'bg-amber-400 text-[#090A0F]',
  emerald: 'bg-emerald-500 text-[#090A0F]',
};

const DOC_TITLES: Record<LegalDocType, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  readme: 'Public README',
};

function getCommunityText(bot: BotRecord): string {
  if (bot.id === 'syntra' && bot.role.includes('§tarVerse')) {
    return '§tarVerse ✨ Discord Server';
  }
  return 'Community Discord Server';
}

export function LegalModal({ bots, isOpen, botId, docType, onChangeSelection, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeBot = useMemo(() => bots.find((b) => b.id === botId) ?? bots[0], [bots, botId]);

  const renderedNodes = useMemo(() => {
    if (!activeBot) return [];
    if (docType === 'terms') return parseSafeHtml(activeBot.termsHtml);
    if (docType === 'privacy') return parseSafeHtml(activeBot.privacyHtml);
    return parseSafeMarkdown(activeBot.readmeMarkdown || 'No README available for this bot yet.');
  }, [activeBot, docType]);

  if (!isOpen || !activeBot) return null;

  const metaLine = [
    activeBot.name,
    activeBot.version ? `v${activeBot.version}` : null,
    `Updated ${activeBot.updatedLabel}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#11131C] shadow-2xl xl:max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-white/[0.08] bg-[#141724] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#8C95AD]">{metaLine}</p>
              <h2 id="legal-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
                {DOC_TITLES[docType]}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close legal modal"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.1] bg-[#0D0F17] text-[#A8B0C4] transition-colors hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-lg border border-white/[0.1] bg-[#0D0F17] p-1">
              {bots.map((bot) => (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => onChangeSelection(bot.id, docType)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    bot.id === activeBot.id ? ACTIVE_BOT_TAB[bot.accent] : 'text-[#9AA4BC] hover:text-white'
                  }`}
                >
                  {bot.name}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#0D0F17] p-1">
              <button
                type="button"
                onClick={() => onChangeSelection(activeBot.id, 'terms')}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  docType === 'terms' ? 'bg-amber-400 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => onChangeSelection(activeBot.id, 'privacy')}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  docType === 'privacy' ? 'bg-amber-400 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onChangeSelection(activeBot.id, 'readme')}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  docType === 'readme' ? 'bg-amber-400 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                README
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          <SafeHtml nodes={renderedNodes} />

          <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-5 text-xs">
            <a
              href={activeBot.links.developer}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200"
            >
              Contact {DEVELOPER_PROFILE.handle} on Discord
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            {activeBot.links.community && (
              <a
                href={activeBot.links.community}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200"
              >
                {getCommunityText(activeBot)}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}

            {activeBot.links.website && (
              <a
                href={activeBot.links.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#C5CCD9] hover:text-white"
              >
                Website
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}

            {activeBot.links.docs && (
              <a
                href={activeBot.links.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#C5CCD9] hover:text-white"
              >
                Docs
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}

            {activeBot.links.status && (
              <a
                href={activeBot.links.status}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#C5CCD9] hover:text-white"
              >
                Status
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
