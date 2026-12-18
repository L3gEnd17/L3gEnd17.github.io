import { BotCommand, BotId, LegalDocType } from '../data/bots';

export interface CommandFilterOptions {
  bot: BotId;
  category: string;
  query: string;
}

export interface LegalRouteSelection {
  botId: BotId;
  docType: LegalDocType;
}

export function getCategoriesForBot(commands: readonly BotCommand[], bot: BotId): string[] {
  const seen = new Set<string>();
  const categories: string[] = ['All'];
  for (const cmd of commands) {
    if (cmd.bot === bot && !seen.has(cmd.category)) {
      seen.add(cmd.category);
      categories.push(cmd.category);
    }
  }
  return categories;
}

export function filterCommands(
  commands: readonly BotCommand[],
  { bot, category, query }: CommandFilterOptions,
): BotCommand[] {
  const normalizedQuery = query.trim().toLowerCase();

  return commands.filter((cmd) => {
    if (cmd.bot !== bot) return false;
    if (category !== 'All' && cmd.category !== category) return false;
    if (!normalizedQuery) return true;

    const haystack = `${cmd.slash} ${cmd.prefix} ${cmd.category} ${cmd.scope} ${cmd.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getCategoryCounts(commands: readonly BotCommand[], bot: BotId): Record<string, number> {
  const counts: Record<string, number> = { All: 0 };
  for (const cmd of commands) {
    if (cmd.bot !== bot) continue;
    counts.All += 1;
    counts[cmd.category] = (counts[cmd.category] ?? 0) + 1;
  }
  return counts;
}

const HASH_TO_LEGAL: Record<string, LegalRouteSelection> = {
  '#luca-terms': { botId: 'luca', docType: 'terms' },
  '#luca-privacy': { botId: 'luca', docType: 'privacy' },
  '#syntra-terms': { botId: 'syntra', docType: 'terms' },
  '#syntra-privacy': { botId: 'syntra', docType: 'privacy' },
};

export function parseLegalHash(hash: string): LegalRouteSelection | null {
  const normalized = hash.trim().toLowerCase();
  return HASH_TO_LEGAL[normalized] ?? null;
}

export function formatLegalHash(selection: LegalRouteSelection): string {
  return `#${selection.botId}-${selection.docType}`;
}
