import { ArrowLeft, ArrowUpRight, Check, Link2 } from 'lucide-react';
import { MouseEvent, useEffect, useMemo, useState } from 'react';
import { BotId, BotRecord, LegalDocType } from '../data/botTypes';
import { formatBotDocPath, formatBotPath, isPlainLeftClick } from '../utils/router';
import { estimateReadingMinutes, extractHeadingToc } from '../utils/safeHtmlToc';
import { parseSafeHtml, parseSafeMarkdown } from '../utils/sanitizeHtml';
import { BotMonogram } from './BotMonogram';
import { SafeHtml } from './SafeHtml';

interface BotDocPageProps {
  botId: BotId;
  docType: LegalDocType;
  bots: readonly BotRecord[];
  onNavigate: (path: string, sectionHash?: string) => void;
}

const DOC_LABELS: Record<LegalDocType, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  readme: 'README',
};

export function BotDocPage({ botId, docType, bots, onNavigate }: BotDocPageProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const botIndex = bots.findIndex((item) => item.id === botId);
  const bot = botIndex >= 0 ? bots[botIndex] : undefined;

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadProgress(100);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [botId, docType]);

  const parsedNodes = useMemo(() => {
    if (!bot) return [];
    if (docType === 'terms') return parseSafeHtml(bot.termsHtml);
    if (docType === 'privacy') return parseSafeHtml(bot.privacyHtml);
    return parseSafeMarkdown(bot.readmeMarkdown);
  }, [bot, docType]);

  const { toc, headingIds } = useMemo(() => extractHeadingToc(parsedNodes), [parsedNodes]);
  const readMinutes = useMemo(() => estimateReadingMinutes(parsedNodes), [parsedNodes]);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    onNavigate(path, sectionHash);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  if (!bot) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-xl items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-xl border border-line bg-surface p-8 text-center">
          <p className="font-mono text-xs text-fg-subtle">Not found</p>
          <h1 className="mt-2 text-2xl font-bold text-fg">Document not found</h1>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            No bot matching{' '}
            <code className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs text-fg">
              {botId}
            </code>{' '}
            was found.
          </p>
          <a
            href="/"
            onClick={handleLink('/', '#top')}
            className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to overview</span>
          </a>
        </div>
      </div>
    );
  }

  const tabs: LegalDocType[] = bot.readmeMarkdown ? ['terms', 'privacy', 'readme'] : ['terms', 'privacy'];

  return (
    <div>
      {/* Thin sticky reading progress indicator */}
      <div className="sticky top-[var(--d-topbar-h)] z-10 h-0.5 w-full bg-line">
        <div
          className="h-full origin-left bg-accent transition-transform duration-100"
          style={{ transform: `scaleX(${readProgress / 100})` }}
          aria-hidden="true"
        />
      </div>

      <div className="density-page mx-auto w-full max-w-7xl">
        {/* Header & Doc Switcher */}
        <header className="space-y-4 border-b border-line pb-[var(--d-section-gap)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-fg-subtle">
                <a
                  href={formatBotPath(bot.id)}
                  onClick={handleLink(formatBotPath(bot.id))}
                  className="-ml-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-accent-text"
                >
                  <BotMonogram name={bot.name} index={botIndex} iconUrl={bot.iconUrl} size="xs" />
                  <span>{bot.name}</span>
                </a>
                <span aria-hidden="true">/</span>
                <span>{DOC_LABELS[docType]}</span>
              </nav>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                {DOC_LABELS[docType]}
              </h1>
              <p className="mt-1 text-xs text-fg-subtle">
                {bot.name}
                {bot.version ? ` · v${bot.version}` : ''} · Updated {bot.updatedLabel} · ~{readMinutes} min read
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-ok" /> : <Link2 className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Link copied' : 'Copy link'}</span>
              </button>

              {bot.links.invite && (
                <a
                  href={bot.links.invite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-3 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
                >
                  <span>Invite {bot.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Bot documents" className="flex gap-1 overflow-x-auto">
              {tabs.map((tab) => {
                const isActive = tab === docType;
                return (
                  <a
                    key={tab}
                    href={formatBotDocPath(bot.id, tab)}
                    onClick={handleLink(formatBotDocPath(bot.id, tab))}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent-text'
                        : 'text-fg-muted hover:bg-surface-hover hover:text-fg'
                    }`}
                  >
                    {DOC_LABELS[tab]}
                  </a>
                );
              })}
            </nav>

            {bots.length > 1 && (
              <div
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface p-0.5"
                aria-label="Switch bot while keeping this document type"
              >
                {bots.map((item, itemIdx) => {
                  const isActiveBot = item.id === bot.id;
                  const targetDoc: LegalDocType =
                    docType === 'readme' && !item.readmeMarkdown ? 'terms' : docType;
                  const targetPath = formatBotDocPath(item.id, targetDoc);
                  return (
                    <a
                      key={item.id}
                      href={targetPath}
                      onClick={handleLink(targetPath)}
                      aria-current={isActiveBot ? 'true' : undefined}
                      className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isActiveBot
                          ? 'bg-surface-elevated text-fg ring-1 ring-line-strong'
                          : 'text-fg-muted hover:text-fg'
                      }`}
                    >
                      <BotMonogram name={item.name} index={itemIdx} iconUrl={item.iconUrl} size="xs" />
                      <span>{item.name}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Main Reader + Optional Sticky Right TOC */}
        <div className="density-grid grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px]">
          <article className="min-w-0 max-w-4xl rounded-xl border border-line bg-surface px-5 py-6 sm:px-8 sm:py-8">
            {parsedNodes.length > 0 ? (
              <SafeHtml nodes={parsedNodes} headingIds={headingIds} />
            ) : (
              <p className="text-sm text-fg-muted">No content available for this document yet.</p>
            )}
          </article>

          {toc.length > 1 && (
            <aside className="hidden xl:sticky xl:top-20 xl:block xl:self-start">
              <p className="text-[11px] font-medium text-fg-subtle">On this page</p>
              <ol className="mt-2.5 space-y-0.5 border-l border-line pl-2">
                {toc.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className={`block rounded-md px-2 py-1 text-xs leading-snug text-fg-muted transition-colors hover:bg-surface-hover hover:text-accent-text ${
                        entry.level === 3 ? 'pl-4 text-[11px]' : 'font-medium'
                      }`}
                    >
                      {entry.text}
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
