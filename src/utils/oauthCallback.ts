export type OAuthCallbackStatus = 'success' | 'error';

export interface OAuthCallbackRoute {
  botId: string;
  status: OAuthCallbackStatus;
  error: string | null;
  errorDescription: string | null;
  guildId: string | null;
}

export interface LocationLike {
  pathname: string;
  search: string;
  hash: string;
}

const VALID_BOT_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const GUILD_ID_RE = /^\d{15,22}$/;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

function sanitizeParamText(raw: string | null, maxLength: number): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(CONTROL_CHARS_RE, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength).trimEnd()}…` : cleaned;
}

function sanitizeGuildId(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return GUILD_ID_RE.test(trimmed) ? trimmed : null;
}

function extractCallbackBotId(pathname: string, hashPath: string): string | null {
  const pathMatch = pathname.match(/^\/bots\/([^/]+)\/callback\/?$/i);
  if (pathMatch) {
    const candidate = pathMatch[1].toLowerCase();
    return VALID_BOT_ID_RE.test(candidate) ? candidate : null;
  }

  const hashPathMatch = hashPath.match(/^#\/bots\/([^/]+)\/callback\/?$/i);
  if (hashPathMatch) {
    const candidate = hashPathMatch[1].toLowerCase();
    return VALID_BOT_ID_RE.test(candidate) ? candidate : null;
  }

  const hashSlugMatch = hashPath.match(/^#([a-z0-9][a-z0-9-]*)-callback\/?$/i);
  if (hashSlugMatch) {
    const candidate = hashSlugMatch[1].toLowerCase();
    return VALID_BOT_ID_RE.test(candidate) ? candidate : null;
  }

  return null;
}

function collectQueryParams(search: string, hashQuery: string): URLSearchParams {
  const merged = new URLSearchParams();

  if (search) {
    const beforeHash = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    beforeHash.forEach((value, key) => {
      merged.set(key, value);
    });
  }

  if (hashQuery) {
    const afterHash = new URLSearchParams(hashQuery);
    afterHash.forEach((value, key) => {
      merged.set(key, value);
    });
  }

  return merged;
}

export function parseCallbackRoute(location: LocationLike): OAuthCallbackRoute | null {
  const rawHash = (location.hash ?? '').trim();
  const queryIdx = rawHash.indexOf('?');
  const hashPath = queryIdx >= 0 ? rawHash.slice(0, queryIdx) : rawHash;
  const hashQuery = queryIdx >= 0 ? rawHash.slice(queryIdx + 1) : '';

  const botId = extractCallbackBotId((location.pathname ?? '').trim(), hashPath);
  if (!botId) return null;

  const params = collectQueryParams(location.search ?? '', hashQuery);
  const error = sanitizeParamText(params.get('error'), 120);
  const errorDescription = sanitizeParamText(params.get('error_description'), 400);
  const guildId = sanitizeGuildId(params.get('guild_id'));

  return {
    botId,
    status: error ? 'error' : 'success',
    error,
    errorDescription,
    guildId,
  };
}

/**
 * Restores the original path and query string after GitHub Pages serves /404.html
 * for direct deep links such as /bots/<botId>/callback?guild_id=...
 */
export function restoreSpaRedirect(location: LocationLike): string | null {
  if (!location.search) return null;
  const params = new URLSearchParams(location.search.startsWith('?') ? location.search.slice(1) : location.search);
  const route = params.get('__route');
  if (!route) return null;

  // Guard against open redirects or malformed paths.
  if (!route.startsWith('/') || route.startsWith('//') || route.includes('\\')) {
    return null;
  }

  const query = params.get('__query') ?? '';
  const hash = location.hash ?? '';
  return `${route}${query ? `?${query}` : ''}${hash}`;
}

export function formatCallbackPath(botId: string): string {
  return `/bots/${botId}/callback`;
}

export function formatBotSectionHref(botId: string): string {
  return `/#${botId}-showcase`;
}
