import { BotAccent, BotCommand, BotLinks, BotMetaJson, BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { sanitizeSafeUrl } from './sanitizeHtml';

export interface BotGlobSources {
  metaModules: Record<string, BotMetaJson>;
  readmeModules: Record<string, string>;
  termsModules: Record<string, string>;
  privacyModules: Record<string, string>;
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

  return {
    developer,
    support,
    ...(invite ? { invite } : {}),
    ...(community ? { community } : {}),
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

export function buildBotRegistry(sources: BotGlobSources): BotRecord[] {
  const metaById = indexByFolder(sources.metaModules);
  const readmeById = indexByFolder(sources.readmeModules);
  const termsById = indexByFolder(sources.termsModules);
  const privacyById = indexByFolder(sources.privacyModules);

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

    const highlights = Array.isArray(raw.highlights)
      ? raw.highlights.flatMap((item) => {
          if (typeof item === 'string' && item.trim().length > 0) {
            return [{ description: item.trim() }];
          }
          if (
            item &&
            typeof item === 'object' &&
            typeof item.description === 'string' &&
            item.description.trim().length > 0
          ) {
            return [
              {
                ...(typeof item.title === 'string' && item.title.trim().length > 0
                  ? { title: item.title.trim() }
                  : {}),
                description: item.description.trim(),
              },
            ];
          }
          return [];
        })
      : [];

    const reactions = Array.isArray(raw.reactions)
      ? raw.reactions.filter(
          (item): item is { emoji: string; description: string } =>
            Boolean(item && typeof item.emoji === 'string' && typeof item.description === 'string'),
        )
      : [];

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
      links: sanitizeLinks(raw.links),
      highlights,
      commands,
      reactions,
      readmeMarkdown: readmeById[folderId] ?? '',
      termsHtml: termsById[folderId] ?? '<p>Terms of Service are not yet available for this bot.</p>',
      privacyHtml: privacyById[folderId] ?? '<p>Privacy Policy is not yet available for this bot.</p>',
    };
  });
}
