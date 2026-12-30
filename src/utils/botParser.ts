import {
  BotAccent,
  BotChangelogEntry,
  BotCommand,
  BotFaqItem,
  BotHighlight,
  BotIntegration,
  BotLinks,
  BotMetaJson,
  BotPermissions,
  BotRecord,
  BotStat,
  DEVELOPER_PROFILE,
} from '../data/botTypes';
import { sanitizeSafeUrl } from './sanitizeHtml';

export interface BotGlobSources {
  metaModules: Record<string, BotMetaJson>;
  readmeModules: Record<string, string>;
  termsModules: Record<string, string>;
  privacyModules: Record<string, string>;
  iconModules?: Record<string, string>;
}

const PREFERRED_ORDER: Record<string, number> = {
  luca: 0,
  syntra: 1,
};

const KNOWN_ACCENTS: Record<string, BotAccent> = {
  luca: 'indigo',
  syntra: 'sky',
};

function extractBotFolderId(modulePath: string): string | null {
  const match = modulePath.match(/\/bots\/([^/]+)\/[^/]+$/);
  return match ? match[1].toLowerCase() : null;
}

function indexByFolder<T>(modules: Record<string, T>): Record<string, T> {
  const indexed: Record<string, T> = {};
  for (const [path, value] of Object.entries(modules)) {
    const id = extractBotFolderId(path);
    if (id) {
      indexed[id] = value;
    }
  }
  return indexed;
}

function sanitizeLinks(rawLinks: BotLinks | undefined): BotLinks {
  const developer = sanitizeSafeUrl(rawLinks?.developer) ?? DEVELOPER_PROFILE.discordUrl;
  const support = sanitizeSafeUrl(rawLinks?.support) ?? DEVELOPER_PROFILE.coffeeUrl;
  const invite = sanitizeSafeUrl(rawLinks?.invite) ?? undefined;
  const community = sanitizeSafeUrl(rawLinks?.community) ?? undefined;
  const website = sanitizeSafeUrl(rawLinks?.website) ?? undefined;
  const docs = sanitizeSafeUrl(rawLinks?.docs) ?? undefined;
  const status = sanitizeSafeUrl(rawLinks?.status) ?? undefined;

  return {
    developer,
    support,
    ...(invite ? { invite } : {}),
    ...(community ? { community } : {}),
    ...(website ? { website } : {}),
    ...(docs ? { docs } : {}),
    ...(status ? { status } : {}),
  };
}

export function formatUpdatedAt(value: string): string {
  const trimmed = value.trim();
  const isoDateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateMatch) {
    const year = Number.parseInt(isoDateMatch[1], 10);
    const month = Number.parseInt(isoDateMatch[2], 10) - 1;
    const day = Number.parseInt(isoDateMatch[3], 10);
    const date = new Date(Date.UTC(year, month, day));
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date);
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(parsed);
  }

  return trimmed;
}

function slugifyCommand(botId: string, name: string, index: number): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${botId}-${slug || 'cmd'}-${index}`;
}

function derivePrefixCommand(botPrefix: string, commandName: string): string {
  const cleanPrefix = botPrefix.trim();
  const primary = commandName.split('·')[0].trim();
  const withoutSlash = primary.replace(/^\//, '');
  if (!cleanPrefix) return withoutSlash;
  return `${cleanPrefix} ${withoutSlash}`;
}

function resolveAccent(botId: string, index: number): BotAccent {
  if (KNOWN_ACCENTS[botId]) {
    return KNOWN_ACCENTS[botId];
  }
  const cycle: BotAccent[] = ['indigo', 'sky', 'amber', 'emerald'];
  return cycle[index % cycle.length];
}

function parseHighlights(raw: unknown): BotHighlight[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as BotHighlight).title === 'string' &&
      (item as BotHighlight).title.trim().length > 0 &&
      typeof (item as BotHighlight).description === 'string' &&
      (item as BotHighlight).description.trim().length > 0
    ) {
      return [
        {
          title: (item as BotHighlight).title.trim(),
          description: (item as BotHighlight).description.trim(),
        },
      ];
    }
    return [];
  });
}

function parseStringArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  return items.length > 0 ? items.map((item) => item.trim()) : undefined;
}

function parsePermissions(raw: unknown): BotPermissions | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const candidate = raw as { integer?: unknown; scopes?: unknown; intents?: unknown };
  let integer: string | null = null;
  if (typeof candidate.integer === 'string' && /^\d+$/.test(candidate.integer)) {
    integer = candidate.integer;
  } else if (typeof candidate.integer === 'number' && Number.isInteger(candidate.integer) && candidate.integer >= 0) {
    integer = String(candidate.integer);
  }
  if (integer === null) return undefined;
  if (!Array.isArray(candidate.scopes) || !Array.isArray(candidate.intents)) return undefined;
  return {
    integer,
    scopes: candidate.scopes.filter((s): s is string => typeof s === 'string' && s.trim().length > 0),
    intents: candidate.intents.filter((s): s is string => typeof s === 'string' && s.trim().length > 0),
  };
}

function parseStats(raw: unknown): BotStat[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items: BotStat[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as { label?: unknown; value?: unknown };
    if (typeof candidate.label !== 'string' || candidate.label.trim().length === 0) continue;
    if (typeof candidate.value === 'string' && candidate.value.trim().length > 0) {
      items.push({ label: candidate.label.trim(), value: candidate.value.trim() });
    } else if (typeof candidate.value === 'number' && Number.isFinite(candidate.value)) {
      items.push({ label: candidate.label.trim(), value: String(candidate.value) });
    }
  }
  return items.length > 0 ? items : undefined;
}

function parseIntegrations(raw: unknown): BotIntegration[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw.filter(
    (item): item is BotIntegration =>
      Boolean(
        item &&
          typeof item === 'object' &&
          typeof (item as BotIntegration).name === 'string' &&
          (item as BotIntegration).name.trim().length > 0 &&
          typeof (item as BotIntegration).description === 'string' &&
          (item as BotIntegration).description.trim().length > 0,
      ),
  );
  return items.length > 0 ? items : undefined;
}

function parseFaq(raw: unknown): BotFaqItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw.filter(
    (item): item is BotFaqItem =>
      Boolean(
        item &&
          typeof item === 'object' &&
          typeof (item as BotFaqItem).question === 'string' &&
          (item as BotFaqItem).question.trim().length > 0 &&
          typeof (item as BotFaqItem).answer === 'string' &&
          (item as BotFaqItem).answer.trim().length > 0,
      ),
  );
  return items.length > 0 ? items : undefined;
}

function parseChangelog(raw: unknown): BotChangelogEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw.filter(
    (item): item is BotChangelogEntry =>
      Boolean(
        item &&
          typeof item === 'object' &&
          typeof (item as BotChangelogEntry).version === 'string' &&
          (item as BotChangelogEntry).version.trim().length > 0 &&
          typeof (item as BotChangelogEntry).date === 'string' &&
          (item as BotChangelogEntry).date.trim().length > 0 &&
          typeof (item as BotChangelogEntry).summary === 'string' &&
          (item as BotChangelogEntry).summary.trim().length > 0,
      ),
  );
  return items.length > 0 ? items : undefined;
}

export function buildBotRegistry(sources: BotGlobSources): BotRecord[] {
  const metaById = indexByFolder(sources.metaModules);
  const readmeById = indexByFolder(sources.readmeModules);
  const termsById = indexByFolder(sources.termsModules);
  const privacyById = indexByFolder(sources.privacyModules);
  const iconById = sources.iconModules ? indexByFolder(sources.iconModules) : {};

  const rawEntries = Object.entries(metaById).sort(([idA], [idB]) => {
    const orderA = PREFERRED_ORDER[idA] ?? 100;
    const orderB = PREFERRED_ORDER[idB] ?? 100;
    if (orderA !== orderB) return orderA - orderB;
    return idA.localeCompare(idB);
  });

  return rawEntries.map(([folderId, raw], index) => {
    const id = (raw.id || folderId).trim().toLowerCase();
    const prefix = raw.prefix ?? '';
    const version =
      typeof raw.version === 'string' && raw.version.trim().length > 0 ? raw.version.trim() : null;
    const updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : '';

    const commands: BotCommand[] = (raw.commands ?? []).map((cmd, cmdIdx) => ({
      id: slugifyCommand(id, cmd.name, cmdIdx),
      bot: id,
      name: cmd.name,
      prefix: derivePrefixCommand(prefix, cmd.name),
      category: cmd.category,
      scope: cmd.scope,
      description: cmd.description,
    }));

    const highlights = parseHighlights(raw.highlights);

    const reactions = Array.isArray(raw.reactions)
      ? raw.reactions.filter(
          (item): item is { emoji: string; description: string } =>
            Boolean(item && typeof item.emoji === 'string' && typeof item.description === 'string'),
        )
      : [];

    const badges = parseStringArray(raw.badges);
    const permissions = parsePermissions(raw.permissions);
    const stats = parseStats(raw.stats);
    const integrations = parseIntegrations(raw.integrations);
    const faq = parseFaq(raw.faq);
    const changelog = parseChangelog(raw.changelog);
    const extras =
      raw.extras && typeof raw.extras === 'object' && !Array.isArray(raw.extras) ? raw.extras : undefined;

    const iconUrl = iconById[folderId] || iconById[id] || undefined;

    return {
      id,
      name: raw.name,
      tagline: raw.tagline,
      prefix,
      role: raw.role,
      version,
      updatedAt,
      updatedLabel: updatedAt ? formatUpdatedAt(updatedAt) : 'Unknown',
      accent: resolveAccent(id, index),
      ...(iconUrl ? { iconUrl } : {}),
      links: sanitizeLinks(raw.links),
      highlights,
      commands,
      reactions,
      ...(badges ? { badges } : {}),
      ...(permissions ? { permissions } : {}),
      ...(stats ? { stats } : {}),
      ...(integrations ? { integrations } : {}),
      ...(faq ? { faq } : {}),
      ...(changelog ? { changelog } : {}),
      ...(extras ? { extras } : {}),
      readmeMarkdown: readmeById[folderId] ?? '',
      termsHtml: termsById[folderId] ?? '<p>Terms of Service are not yet available for this bot.</p>',
      privacyHtml: privacyById[folderId] ?? '<p>Privacy Policy is not yet available for this bot.</p>',
    };
  });
}
