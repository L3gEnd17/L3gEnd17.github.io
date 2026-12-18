export type BotId = string;
export type LegalDocType = 'terms' | 'privacy' | 'readme';
export type BotAccent = 'indigo' | 'sky' | 'amber' | 'emerald';

export interface BotHighlight {
  title?: string;
  description: string;
}

export interface BotCommandInput {
  name: string;
  category: string;
  scope: string;
  description: string;
}

export interface BotCommand {
  id: string;
  bot: BotId;
  name: string;
  prefix: string;
  category: string;
  scope: string;
  description: string;
}

export interface BotReaction {
  emoji: string;
  description: string;
}

export interface BotLinks {
  developer: string;
  support: string;
  invite?: string;
  community?: string;
}

export interface BotMetaJson {
  id: string;
  name: string;
  tagline: string;
  prefix: string;
  role: string;
  version?: string | null;
  updatedAt: string;
  links: BotLinks;
  highlights: Array<BotHighlight | string>;
  commands: BotCommandInput[];
  reactions?: BotReaction[];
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
  links: BotLinks;
  highlights: BotHighlight[];
  commands: BotCommand[];
  reactions: BotReaction[];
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
