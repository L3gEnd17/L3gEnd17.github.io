import { BotRecord, DEVELOPER_PROFILE, LegalDocType } from '../data/botTypes';
import { LocationLike, OAuthCallbackRoute, parseCallbackRoute } from './oauthCallback';

export type BotSectionTab = 'overview' | 'commands' | 'permissions' | 'docs';

export type AppRoute =
  | { page: 'home' }
  | { page: 'bot'; botId: string }
  | { page: 'doc'; botId: string; docType: LegalDocType }
  | { page: 'callback'; callback: OAuthCallbackRoute };

export const DOC_TITLES: Record<LegalDocType, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  readme: 'Public README',
};

const VALID_BOT_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const BOT_DOC_PATH_RE = /^\/bots\/([^/]+)\/(terms|privacy|readme)\/?$/i;
const BOT_DETAIL_PATH_RE = /^\/bots\/([^/]+)\/?$/i;
const LEGACY_DOC_HASH_RE = /^#([a-z0-9][a-z0-9-]*)-(terms|privacy|readme)\/?$/i;
const LEGACY_SHOWCASE_HASH_RE = /^#([a-z0-9][a-z0-9-]*)-showcase\/?$/i;

export function formatBotPath(botId: string): string {
  return `/bots/${botId}`;
}

export function formatBotDocPath(botId: string, docType: LegalDocType): string {
  return `/bots/${botId}/${docType}`;
}

export function parseBotSectionHash(hash: string): BotSectionTab {
  const clean = (hash ?? '').trim().toLowerCase();
  if (clean === '#commands') return 'commands';
  if (clean === '#permissions' || clean === '#specs') return 'permissions';
  if (clean === '#docs') return 'docs';
  return 'overview';
}

export function formatBotSectionHash(tab: BotSectionTab): string {
  return tab === 'overview' ? '' : `#${tab}`;
}

/**
 * Returns the destination { path, hash } when switching from the current page to another bot,
 * preserving the active section (e.g. #permissions -> #permissions, /terms -> /terms).
 */
export function getBotSwitchTarget(
  targetBotId: string,
  currentRoute: AppRoute,
  currentHash: string,
  hasTargetReadme = true,
): { path: string; hash: string } {
  if (currentRoute.page === 'bot') {
    const tab = parseBotSectionHash(currentHash);
    return { path: formatBotPath(targetBotId), hash: formatBotSectionHash(tab) };
  }
  if (currentRoute.page === 'doc') {
    const docType = currentRoute.docType === 'readme' && !hasTargetReadme ? 'terms' : currentRoute.docType;
    return { path: formatBotDocPath(targetBotId, docType), hash: '' };
  }
  return { path: formatBotPath(targetBotId), hash: '' };
}

export function parseAppRoute(location: LocationLike): AppRoute {
  const callback = parseCallbackRoute(location);
  if (callback) {
    return { page: 'callback', callback };
  }

  const pathname = (location.pathname ?? '').trim();

  const docMatch = pathname.match(BOT_DOC_PATH_RE);
  if (docMatch) {
    const botId = docMatch[1].toLowerCase();
    if (VALID_BOT_ID_RE.test(botId)) {
      return {
        page: 'doc',
        botId,
        docType: docMatch[2].toLowerCase() as LegalDocType,
      };
    }
  }

  const botMatch = pathname.match(BOT_DETAIL_PATH_RE);
  if (botMatch) {
    const botId = botMatch[1].toLowerCase();
    if (VALID_BOT_ID_RE.test(botId)) {
      return { page: 'bot', botId };
    }
  }

  return { page: 'home' };
}

/**
 * Maps legacy single-page hash links (e.g. #luca-terms, #syntra-showcase)
 * to dedicated clean paths (/bots/luca/terms, /bots/syntra).
 * Unknown bot IDs and normal home section anchors (#bots, #commands, #support) return null.
 */
export function resolveLegacyHashRedirect(hash: string, validBotIds: readonly string[]): string | null {
  const trimmed = (hash ?? '').trim();
  if (!trimmed) return null;

  const allowed = new Set(validBotIds.map((id) => id.toLowerCase()));

  const docMatch = trimmed.match(LEGACY_DOC_HASH_RE);
  if (docMatch) {
    const botId = docMatch[1].toLowerCase();
    const docType = docMatch[2].toLowerCase() as LegalDocType;
    if (allowed.has(botId)) {
      return formatBotDocPath(botId, docType);
    }
    return null;
  }

  const showcaseMatch = trimmed.match(LEGACY_SHOWCASE_HASH_RE);
  if (showcaseMatch) {
    const botId = showcaseMatch[1].toLowerCase();
    if (allowed.has(botId)) {
      return formatBotPath(botId);
    }
    return null;
  }

  return null;
}

export function formatRouteTitle(route: AppRoute, bots: readonly BotRecord[]): string {
  const handle = DEVELOPER_PROFILE.handle;
  if (route.page === 'home') {
    return `${handle} — Indie Discord Bot Developer`;
  }

  if (route.page === 'bot') {
    const bot = bots.find((item) => item.id === route.botId);
    return bot ? `${bot.name} — ${handle}` : `Bot Not Found — ${handle}`;
  }

  if (route.page === 'doc') {
    const bot = bots.find((item) => item.id === route.botId);
    return bot
      ? `${bot.name} · ${DOC_TITLES[route.docType]} — ${handle}`
      : `Document Not Found — ${handle}`;
  }

  const bot = bots.find((item) => item.id === route.callback.botId);
  if (!bot) return `OAuth2 Callback — ${handle}`;
  const statusLabel = route.callback.status === 'error' ? 'Authorization Cancelled' : 'Added to Server';
  return `${bot.name} · ${statusLabel} — ${handle}`;
}

export function isPlainLeftClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
