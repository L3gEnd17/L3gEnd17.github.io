import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Terminal,
  Users,
} from 'lucide-react';
import { MouseEvent, useState } from 'react';
import { BotRecord } from '../data/botTypes';
import { OAuthCallbackRoute } from '../utils/oauthCallback';
import { formatBotPath, isPlainLeftClick } from '../utils/router';

interface OAuthCallbackProps {
  route: OAuthCallbackRoute;
  bots: readonly BotRecord[];
  onNavigate: (path: string, sectionHash?: string) => void;
}

function getCommunityLabel(bot: BotRecord): string {
  if (bot.role.includes('§tarVerse')) {
    return 'Join §tarVerse';
  }
  return 'Join Community';
}

export function OAuthCallback({ route, bots, onNavigate }: OAuthCallbackProps) {
  const [copiedGuildId, setCopiedGuildId] = useState(false);
  const bot = bots.find((item) => item.id === route.botId);

  const handleLink = (path: string, sectionHash?: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    onNavigate(path, sectionHash);
  };

  const handleCopyGuildId = async () => {
    if (!route.guildId) return;
    try {
      await navigator.clipboard.writeText(route.guildId);
      setCopiedGuildId(true);
      window.setTimeout(() => setCopiedGuildId(false), 1800);
    } catch {
      setCopiedGuildId(false);
    }
  };

  if (!bot) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-xl items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-xl border border-line bg-surface p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
            <Bot className="h-5 w-5" />
          </div>
          <p className="mt-4 font-mono text-xs text-fg-subtle">OAuth2 callback</p>
          <h1 className="mt-1.5 text-2xl font-bold text-fg">Unknown bot</h1>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            No bot matching{' '}
            <code className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs text-fg">
              {route.botId}
            </code>{' '}
            was found in this workspace.
          </p>
          <a
            href="/"
            onClick={handleLink('/', '#top')}
            className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Overview</span>
          </a>
        </div>
      </div>
    );
  }

  const cleanPrefix = bot.prefix.trim();

  if (route.status === 'error') {
    const errorCode = route.error ?? 'access_denied';
    return (
      <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-xl items-center px-4 py-12 sm:px-6">
        <div className="w-full overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line bg-warn-soft px-6 py-3 text-xs font-medium text-warn">
            <span>OAuth2 · Cancelled</span>
            <span>{bot.name}</span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warn-soft text-warn">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
                  Authorization Cancelled
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  {bot.name} was not added to your server. No permissions were granted, and you can retry anytime.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-line bg-canvas px-4 py-3">
              <p className="text-xs font-medium text-fg-subtle">Details from Discord</p>
              <p className="mt-1 text-sm text-fg">
                {route.errorDescription ?? 'Authorization was cancelled or declined before completion.'}
              </p>
              <p className="mt-1.5 font-mono text-xs text-warn">Code: {errorCode}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {bot.links.invite && (
                <a
                  href={bot.links.invite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
                >
                  <span>Try Inviting Again</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={formatBotPath(bot.id)}
                onClick={handleLink(formatBotPath(bot.id))}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-4 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>View Bot Page</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-xl items-center px-4 py-12 sm:px-6">
      <div className="w-full overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line bg-ok-soft px-6 py-3 text-xs font-medium text-ok">
          <span>OAuth2 · Confirmed</span>
          <span>{bot.role}</span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ok-soft text-ok">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
                {bot.name} was added to your server!
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{bot.tagline}</p>
            </div>
          </div>

          {route.guildId && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-4 py-3">
              <div>
                <p className="text-[11px] text-fg-subtle">Server ID</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-fg tabular-nums">
                  {route.guildId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyGuildId}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 font-mono text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                {copiedGuildId ? (
                  <Check className="h-3.5 w-3.5 text-ok" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-fg-subtle" />
                )}
                <span>{copiedGuildId ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>
          )}

          <div className="mt-5 rounded-lg border border-line bg-canvas p-4">
            <div className="flex items-start gap-3">
              <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
              <div className="text-xs leading-relaxed text-fg-muted sm:text-sm">
                <p>
                  Quick start: run <code className="font-mono font-semibold text-fg">/help</code> in your Discord server
                  {cleanPrefix ? (
                    <>
                      {' '}
                      (or prefix <code className="font-mono font-semibold text-fg">{cleanPrefix} help</code>)
                    </>
                  ) : null}{' '}
                  to browse available commands.
                </p>
                <a
                  href={`${formatBotPath(bot.id)}#commands`}
                  onClick={handleLink(formatBotPath(bot.id), '#commands')}
                  className="mt-1.5 -ml-2 inline-flex rounded-md px-2 py-1 font-mono text-xs font-medium text-accent-text transition-colors hover:bg-accent-soft"
                >
                  Browse all {bot.commands.length} commands
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href={formatBotPath(bot.id)}
              onClick={handleLink(formatBotPath(bot.id))}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
            >
              View Bot Page
            </a>

            <a
              href={bot.links.support}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
            >
              <Coffee className="h-3.5 w-3.5 text-fg-subtle" />
              <span>Support</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
            </a>

            {bot.links.community && (
              <a
                href={bot.links.community}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-canvas px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
              >
                <Users className="h-3.5 w-3.5 text-fg-subtle" />
                <span>{getCommunityLabel(bot)}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fg-subtle" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
