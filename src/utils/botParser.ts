import { BotAccent, BotCommand, BotLinks, BotMetaJson, BotRecord } from '../data/botTypes';
import { sanitizeSafeUrl } from './sanitizeHtml';

export interface BotGlobSources {
  metaModules: Record<string, BotMetaJson>;
  readmeModules: Record<string, string>;
  termsModules: Record<string, string>;
  privacyModules: Record<string, string>;
}

const VALID_ACCENTS = new Set<BotAccent>(['indigo', 'sky', 'amber', 'emerald']);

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

function sanitizeLinks(links: BotLinks | undefined): BotLinks {
  if (!links) return {};
  const result: BotLinks = {};
  if (typeof links.serverName === 'string' && links.serverName.trim()) {
    result.serverName = links.serverName.trim();
  }
  for (const key of ['serverInvite', 'invite', 'support', 'website', 'docs'] as const) {
    const safeUrl = sanitizeSafeUrl(links[key]);
    if (safeUrl) {
      result[key] = safeUrl;
    }
  }
  return result;
}

export function formatUpdatedAt(value: string): string {
  const trimmed = value.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!isoMatch) return trimmed;
  const year = Number.parseInt(isoMatch[1], 10);
  const month = Number.parseInt(isoMatch[2], 10) - 1;
  const day = Number.parseInt(isoMatch[3], 10);
  const date = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(date.getTime())) return trimmed;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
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

function resolveAccent(accent: string | undefined, index: number): BotAccent {
  if (accent && VALID_ACCENTS.has(accent as BotAccent)) {
    return accent as BotAccent;
  }
  const cycle: BotAccent[] = ['indigo', 'sky', 'amber', 'emerald'];
  return cycle[index % cycle.length];
}

export function buildBotRegistry(sources: BotGlobSources): BotRecord[] {
  const metaById = indexByFolder(sources.metaModules);
  const readmeById = indexByFolder(sources.readmeModules);
  const termsById = indexByFolder(sources.termsModules);
  const privacyById = indexByFolder(sources.privacyModules);

  const rawEntries = Object.entries(metaById).sort(([idA, metaA], [idB, metaB]) => {
    const orderA = typeof metaA.order === 'number' ? metaA.order : 999;
    const orderB = typeof metaB.order === 'number' ? metaB.order : 999;
    if (orderA !== orderB) return orderA - orderB;
    return idA.localeCompare(idB);
  });

  return rawEntries.map(([folderId, raw], index) => {
    const id = (raw.id || folderId).trim().toLowerCase();
    const prefix = raw.prefix ?? '';
    const links = sanitizeLinks(raw.links);

    const commands: BotCommand[] = (raw.commands ?? []).map((cmd, cmdIdx) => ({
      id: slugifyCommand(id, cmd.name, cmdIdx),
      bot: id,
      category: cmd.category,
      slash: cmd.name,
      name: cmd.name,
      prefix: cmd.prefix ?? derivePrefixCommand(prefix, cmd.name),
      scope: cmd.scope,
      description: cmd.description,
    }));

    const defaultSummary = `Version ${raw.version} · Prefix ${prefix.trim() || 'slash /'}${
      links.serverName ? ` · Home Community: ${links.serverName}` : ''
    }`;

    return {
      id,
      name: raw.name,
      alias: raw.alias,
      role: raw.role,
      tagline: raw.tagline,
      prefix,
      version: raw.version,
      updatedAt: raw.updatedAt,
      updatedLabel: formatUpdatedAt(raw.updatedAt),
      accent: resolveAccent(raw.accent, index),
      order: typeof raw.order === 'number' ? raw.order : 999,
      slashSupport: raw.slashSupport !== false,
      heroSummary: raw.heroSummary ?? raw.tagline,
      summaryLine: raw.summaryLine ?? defaultSummary,
      links,
      highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
      pillars: Array.isArray(raw.pillars) ? raw.pillars : [],
      reactions: Array.isArray(raw.reactions) ? raw.reactions : [],
      modules: Array.isArray(raw.modules) ? raw.modules : [],
      commands,
      readmeMarkdown: readmeById[folderId] ?? '',
      termsHtml: termsById[folderId] ?? '<p>Terms of Service are not yet available for this bot.</p>',
      privacyHtml: privacyById[folderId] ?? '<p>Privacy Policy is not yet available for this bot.</p>',
    };
  });
}
