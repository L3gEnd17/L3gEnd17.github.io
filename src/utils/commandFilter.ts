import { BotCommand, BotId, LegalDocType } from '../data/botTypes';

export interface CommandFilterOptions {
  bot: BotId;
  category: string;
  query: string;
}

export interface LegalRouteSelection {
  botId: BotId;
  docType: LegalDocType;
}

const VALID_DOC_TYPES = new Set<LegalDocType>(['terms', 'privacy', 'readme']);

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

    const haystack = `${cmd.slash} ${cmd.name} ${cmd.prefix} ${cmd.category} ${cmd.scope} ${cmd.description}`.toLowerCase();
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

export function parseLegalHash(hash: string, validBotIds?: readonly string[]): LegalRouteSelection | null {
  const normalized = hash.trim().toLowerCase();
  const match = normalized.match(/^#([a-z0-9_-]+)-(terms|privacy|readme)$/);
  if (!match) return null;

  const botId = match[1];
  const docType = match[2] as LegalDocType;
  if (!VALID_DOC_TYPES.has(docType)) return null;
  if (validBotIds && !validBotIds.includes(botId)) return null;

  return { botId, docType };
}

export function formatLegalHash(selection: LegalRouteSelection): string {
  return `#${selection.botId}-${selection.docType}`;
}
