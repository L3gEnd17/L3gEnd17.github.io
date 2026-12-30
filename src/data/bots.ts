import { buildBotRegistry } from '../utils/botParser';
import { BotMetaJson, BotRecord, DEVELOPER_PROFILE } from './botTypes';

export type {
  BotAccent,
  BotChangelogEntry,
  BotCommand,
  BotCommandInput,
  BotCommandScope,
  BotFaqItem,
  BotHighlight,
  BotId,
  BotIntegration,
  BotLinks,
  BotMetaJson,
  BotPermissions,
  BotReaction,
  BotRecord,
  BotStat,
  LegalDocType,
} from './botTypes';
export { DEVELOPER_PROFILE };

const metaModules = import.meta.glob<BotMetaJson>('./bots/*/meta.json', {
  eager: true,
  import: 'default',
});

const readmeModules = import.meta.glob<string>('./bots/*/README.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const termsModules = import.meta.glob<string>('./bots/*/terms.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const privacyModules = import.meta.glob<string>('./bots/*/privacy.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const iconModules = import.meta.glob<string>(
  ['./bots/*/icon.png', './bots/*/icon.webp', './bots/*/icon.jpg'],
  {
    eager: true,
    import: 'default',
  },
);

export const BOTS: BotRecord[] = buildBotRegistry({
  metaModules,
  readmeModules,
  termsModules,
  privacyModules,
  iconModules,
});

export const BOT_MAP: Record<string, BotRecord> = Object.fromEntries(BOTS.map((bot) => [bot.id, bot]));

export const BOT_IDS: string[] = BOTS.map((bot) => bot.id);

export const BOT_COMMANDS = BOTS.flatMap((bot) => bot.commands);
