export type BotId = string;
export type LegalDocType = 'terms' | 'privacy' | 'readme';
export type BotAccent = 'indigo' | 'sky' | 'amber' | 'emerald';
export type BotCommandScope = 'Global' | 'Server' | 'Channel';

export interface BotHighlight {
  title: string;
  description: string;
}

export interface BotCommandInput {
  name: string;
  category: string;
  scope: BotCommandScope;
  description: string;
}

export interface BotCommand {
  id: string;
  bot: BotId;
  name: string;
  prefix: string;
  category: string;
  scope: BotCommandScope;
  description: string;
}

export interface BotReaction {
  emoji: string;
  description: string;
}

export interface BotPermissionsInput {
  integer: string | number;
  scopes: string[];
  intents: string[];
}

export interface BotPermissions {
  integer: string;
  scopes: string[];
  intents: string[];
}

export interface BotStatInput {
  label: string;
  value: string | number;
}

export interface BotStat {
  label: string;
  value: string;
}

export interface BotIntegration {
  name: string;
  description: string;
}

export interface BotFaqItem {
  question: string;
  answer: string;
}

export interface BotChangelogEntry {
  version: string;
  date: string;
  summary: string;
}

export interface BotLinks {
  developer: string;
  support: string;
  invite?: string;
  community?: string;
  website?: string;
  docs?: string;
  status?: string;
}

export interface BotMetaJson {
  id: string;
  name: string;
  tagline: string;
  prefix: string;
  role: string;
  version: string | null;
  updatedAt: string;
  links: BotLinks;
  highlights: BotHighlight[];
  commands: BotCommandInput[];
  reactions?: BotReaction[];
  badges?: string[];
  permissions?: BotPermissionsInput;
  stats?: BotStatInput[];
  integrations?: BotIntegration[];
  faq?: BotFaqItem[];
  changelog?: BotChangelogEntry[];
  extras?: Record<string, unknown>;
}

export interface BotRecord {
  id: string;
  name: string;
  tagline: string;
  prefix: string;
  role: string;
  version: string | null;
  updatedAt: string;
  updatedLabel: string;
  accent: BotAccent;
  iconUrl?: string;
  links: BotLinks;
  highlights: BotHighlight[];
  commands: BotCommand[];
  reactions: BotReaction[];
  badges?: string[];
  permissions?: BotPermissions;
  stats?: BotStat[];
  integrations?: BotIntegration[];
  faq?: BotFaqItem[];
  changelog?: BotChangelogEntry[];
  extras?: Record<string, unknown>;
  readmeMarkdown: string;
  termsHtml: string;
  privacyHtml: string;
}

export const DEVELOPER_PROFILE = {
  handle: 'L3gEnd',
  title: 'Indie Discord Bot Developer',
  discordUrl: 'https://discord.com/users/882310881793437737',
  coffeeUrl: 'https://buymeacoffee.com/L3gEnd',
} as const;
