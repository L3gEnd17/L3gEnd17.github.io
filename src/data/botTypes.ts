export type BotId = string;
export type LegalDocType = 'terms' | 'privacy' | 'readme';
export type BotAccent = 'indigo' | 'sky' | 'amber' | 'emerald';

export interface BotCommandInput {
  name: string;
  prefix?: string;
  category: string;
  scope: string;
  description: string;
}

export interface BotCommand {
  id: string;
  bot: BotId;
  category: string;
  slash: string;
  name: string;
  prefix: string;
  scope: string;
  description: string;
}

export interface BotLinks {
  serverName?: string;
  serverInvite?: string;
  invite?: string;
  support?: string;
  website?: string;
  docs?: string;
}

export interface ReactionControl {
  emoji: string;
  label: string;
  action: string;
  detail: string;
}

export interface BotPillar {
  title: string;
  detail: string;
}

export interface BotModule {
  id: string;
  name: string;
  commandGroup: string;
  summary: string;
  highlights: string[];
}

export interface BotMetaJson {
  id: string;
  name: string;
  alias?: string;
  role: string;
  tagline: string;
  prefix: string;
  version: string;
  updatedAt: string;
  accent?: BotAccent;
  order?: number;
  slashSupport?: boolean;
  heroSummary?: string;
  summaryLine?: string;
  links?: BotLinks;
  highlights: string[];
  pillars?: BotPillar[];
  reactions?: ReactionControl[];
  modules?: BotModule[];
  commands: BotCommandInput[];
}

export interface BotRecord {
  id: string;
  name: string;
  alias?: string;
  role: string;
  tagline: string;
  prefix: string;
  version: string;
  updatedAt: string;
  updatedLabel: string;
  accent: BotAccent;
  order: number;
  slashSupport: boolean;
  heroSummary: string;
  summaryLine: string;
  links: BotLinks;
  highlights: string[];
  pillars: BotPillar[];
  reactions: ReactionControl[];
  modules: BotModule[];
  commands: BotCommand[];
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
