import { ArrowUpRight, X } from 'lucide-react';
import { useEffect } from 'react';
import { BotId, DEVELOPER_PROFILE, LEGAL_DOCUMENTS, LegalDocType } from '../data/bots';

interface LegalModalProps {
  isOpen: boolean;
  botId: BotId;
  docType: LegalDocType;
  onChangeSelection: (botId: BotId, docType: LegalDocType) => void;
  onClose: () => void;
}

export function LegalModal({ isOpen, botId, docType, onChangeSelection, onClose }: LegalModalProps) {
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

  if (!isOpen) return null;

  const doc = LEGAL_DOCUMENTS[botId][docType];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#11131C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Switchers */}
        <div className="border-b border-white/[0.08] bg-[#141724] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#8C95AD]">
                {doc.botName} · Last updated {doc.updated}
              </p>
              <h2 id="legal-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
                {doc.title}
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
            {/* Bot Switcher */}
            <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#0D0F17] p-1">
              <button
                type="button"
                onClick={() => onChangeSelection('luca', docType)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  botId === 'luca' ? 'bg-indigo-500 text-white' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                Luca
              </button>
              <button
                type="button"
                onClick={() => onChangeSelection('syntra', docType)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  botId === 'syntra' ? 'bg-sky-500 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                §YNTRA (Falling Stars)
              </button>
            </div>

            {/* Document Type Switcher */}
            <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#0D0F17] p-1">
              <button
                type="button"
                onClick={() => onChangeSelection(botId, 'terms')}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  docType === 'terms' ? 'bg-amber-400 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => onChangeSelection(botId, 'privacy')}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  docType === 'privacy' ? 'bg-amber-400 text-[#090A0F]' : 'text-[#9AA4BC] hover:text-white'
                }`}
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Legal Content */}
        <div className="overflow-y-auto px-6 py-6 text-sm leading-relaxed text-[#C5CCD9]">
          <p>{doc.intro}</p>

          <div className="mt-6 space-y-6">
            {doc.sections.map((section, index) => (
              <section key={section.heading ?? index}>
                {section.heading && (
                  <h3 className="font-display text-base font-semibold text-white">{section.heading}</h3>
                )}
                {section.paragraphs?.map((para, pIdx) => (
                  <p key={pIdx} className="mt-2 text-[#B2BACD]">
                    {para}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[#B2BACD]">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-5 text-xs">
            <a
              href={DEVELOPER_PROFILE.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200"
            >
              Contact {DEVELOPER_PROFILE.handle} on Discord
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            {botId === 'syntra' && (
              <a
                href={DEVELOPER_PROFILE.starverseInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200"
              >
                §tarVerse ✨ Discord Server
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
