export type BotId = 'luca' | 'syntra';
export type LegalDocType = 'terms' | 'privacy';

export interface BotCommand {
  id: string;
  bot: BotId;
  category: string;
  slash: string;
  prefix: string;
  scope: 'All Members' | 'Manage Channels' | 'Manage Server' | 'Manage Roles' | 'Admin / Configured';
  description: string;
}

export interface ReactionControl {
  emoji: string;
  label: string;
  action: string;
  detail: string;
}

export interface SyntraModule {
  id: string;
  name: string;
  commandGroup: string;
  summary: string;
  highlights: string[];
}

export interface LegalSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  botId: BotId;
  botName: string;
  docType: LegalDocType;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const DEVELOPER_PROFILE = {
  handle: 'L3gEnd',
  title: 'Indie Discord Bot Developer',
  discordUrl: 'https://discord.com/users/882310881793437737',
  coffeeUrl: 'https://buymeacoffee.com/L3gEnd',
  starverseInviteUrl: 'https://discord.gg/ytB2JQSY',
} as const;

export const LUCA_PROFILE = {
  id: 'luca' as const,
  name: 'Luca',
  role: 'Personal Flagship AI Project',
  tagline:
    'A conversational AI companion built for Discord with multi-provider Gemini and Mistral routing, smart auto-respond, multimodal comprehension, optional voice replies, and rolling PostgreSQL memory.',
  prefix: 'la ',
  slashSupport: true,
  pillars: [
    {
      title: 'Resilient Multi-Model Routing',
      detail:
        'Primary model chains across Google Gemini (Gemini 4 Hydrogen, Gemini 3.x / 2.5 Flash & Lite, Gemma 4) and Mistral (Large 3, Medium 3.5, Small 4, Ministral 3, Codestral) with automatic backup API-key rotation, per-tier time budgets, and early fallback.',
    },
    {
      title: 'Context-Aware Auto-Respond',
      detail:
        'Uses Gemini Decisions to weigh channel history, reply targets, message timestamps, and quiet/sleep states before chiming in naturally—plus instant direct triggers via @Luca, reply, or saying "luca".',
    },
    {
      title: 'Multimodal & Google Search',
      detail:
        'Processes attached or linked images, audio clips, video (including YouTube links), and PDF, CSV, or text files alongside real-time Google Search grounding when needed.',
    },
    {
      title: 'Voice, Emojis & Persistent Memory',
      detail:
        'Delivers optional voice replies via ElevenLabs (v3 / Multilingual v2) and Gemini Live TTS, expresses herself with usable server emojis, stickers, and custom Application Emojis, and retains a 100-message rolling PostgreSQL memory per channel with dual-database sync.',
    },
  ],
  reactions: [
    {
      emoji: '🎲',
      label: 'Regenerate Reply',
      action: 'Re-roll Luca’s answer to the referenced message',
      detail:
        'Re-runs the prompt chain against the current context to offer a fresh take without cluttering the channel.',
    },
    {
      emoji: '🔄',
      label: 'Continue Thought',
      action: 'Extend Luca’s latest message seamlessly',
      detail:
        'Appends or follows up from where Luca paused so longer explanations or conversations flow naturally.',
    },
    {
      emoji: '🗑️',
      label: 'Delete & Re-Sync',
      action: 'Remove Luca’s message and clean channel memory',
      detail:
        'Deletes the message and synchronizes the rolling PostgreSQL conversation history so deleted turns are forgotten.',
    },
  ] satisfies ReactionControl[],
};

export const SYNTRA_PROFILE = {
  id: 'syntra' as const,
  name: '§YNTRA',
  alias: 'Falling Stars',
  role: 'Built for §tarVerse ✨',
  tagline:
    'An all-in-one modular community and utility bot built for the §tarVerse ✨ gaming server—powering deep XP leveling, 6-category server logging, math-aware counting streaks, timezone birthdays, instant YouTube alerts, party games, and server boost perks.',
  prefix: 'fs ',
  slashSupport: true,
  serverName: '§tarVerse ✨',
  serverInviteUrl: DEVELOPER_PROFILE.starverseInviteUrl,
  modules: [
    {
      id: 'leveling',
      name: 'Leveling & XP',
      commandGroup: '/level · fs level',
      summary:
        'Message, voice (with anti-AFK mute/deaf checks), and reaction XP with effort bonuses, Linear/Quadratic/Flat curves, and automated recaps.',
      highlights: [
        'Stack or replace Role Rewards plus automatic #1 leaderboard role',
        'Role, channel, and global XP multipliers with No-XP ignore filters & caps',
        'Weekly, Monthly, and Custom Top-10 Highlights recaps',
      ],
    },
    {
      id: 'logging',
      name: '6-Category Server Logging',
      commandGroup: '/log · fs log',
      summary:
        'Granular routing across six independent event streams with audit-log attribution and Jump to Message links—without archiving message text in the database.',
      highlights: [
        'join_leave (invite attribution & new-account age warnings) and moderation (audit-log attribution)',
        'messages (edits, deletes & bulk delete transcripts), members, server updates & voice activity',
        'Dedicated ignore lists for channels, categories, roles, bots, and automated role changes',
      ],
    },
    {
      id: 'counting',
      name: 'Counting Games',
      commandGroup: '/count · fs count',
      summary:
        'Per-player matching styles and optional AST math expressions paired with streak protection and milestone chance awards.',
      highlights: [
        'Per-user Number Only, Start of Message, or Anywhere matching + math (2+2, 2³)',
        'Milestone and recurring chance saves plus streak_protection_limit (1m timeout + DM without resetting count)',
        'Personal best records, failure roles, edit/delete warnings, and streak leaderboards',
      ],
    },
    {
      id: 'birthdays',
      name: 'Timezone Birthdays',
      commandGroup: '/birthday · fs bday',
      summary:
        'Timezone-aware celebration scheduler supporting IANA zones and UTC offsets, custom announcement templates, and leap-year handling.',
      highlights: [
        'Configurable daily greeting hour and minute per channel',
        'Dynamic {mention}, {user}, and {age} templates plus optional alert role pings',
        'Upcoming birthday queue (/birthday next) and visual preview testing',
      ],
    },
    {
      id: 'youtube',
      name: 'Instant YouTube Alerts',
      commandGroup: '/yt · fs yt',
      summary:
        'Real-time YouTube WebSub push notifications paired with RSS polling backup, channel-level Shorts controls, and custom ping templates.',
      highlights: [
        'Include or exclude YouTube Shorts globally or per tracked creator',
        'Per-channel role ping overrides and custom message tags ({channel}, {title}, {url}, {type})',
        'Instant upload preview (/yt test) and manual sync check (/yt check)',
      ],
    },
    {
      id: 'truthordare',
      name: 'Truth or Dare & Secret Paranoia',
      commandGroup: '/tod · /truth · /paranoia',
      summary:
        'Interactive party game suite featuring button controls, age-rating guardrails, anti-repeat decks, and Secret Paranoia coin flips.',
      highlights: [
        'Secret Paranoia (@member): private ephemeral peek followed by a 50/50 Heads/Tails reveal flip',
        'PG, PG-13, R (NSFW channels only), and Any ratings plus custom per-channel prompts',
        'Player stats tracking, per-user cooldowns, and reshuffle controls',
      ],
    },
    {
      id: 'boost',
      name: 'Server Boosts & Perks',
      commandGroup: '/boost · fs boost',
      summary:
        'Automated boost announcements, unboost alerts, booster thank-you DMs, and automatic reward role synchronization.',
      highlights: [
        'Custom public embeds, thank-you DMs, and tier progress tracker (/boost info)',
        'Role sync command (/boost sync) to keep active booster rewards accurate',
        'Test simulation modes for boost, unboost, and DM payloads',
      ],
    },
  ] satisfies SyntraModule[],
};

export const BOT_COMMANDS: BotCommand[] = [
  // Luca Commands
  {
    id: 'luca-help',
    bot: 'luca',
    category: 'General',
    slash: '/help',
    prefix: 'la help',
    scope: 'All Members',
    description: 'List available Luca commands filtered by your permissions.',
  },
  {
    id: 'luca-hello',
    bot: 'luca',
    category: 'General',
    slash: '/hello',
    prefix: 'la hello',
    scope: 'All Members',
    description: 'Greet Luca and confirm she is active in the server or DM.',
  },
  {
    id: 'luca-ping',
    bot: 'luca',
    category: 'General',
    slash: '/ping',
    prefix: 'la ping',
    scope: 'All Members',
    description: 'Measure current Discord gateway latency in milliseconds.',
  },
  {
    id: 'luca-setup',
    bot: 'luca',
    category: 'Server & DM Admin',
    slash: '/setup',
    prefix: 'la setup',
    scope: 'Manage Server',
    description: 'Initialize Luca’s storage and configuration for the current server or DM.',
  },
  {
    id: 'luca-reset',
    bot: 'luca',
    category: 'Server & DM Admin',
    slash: '/reset',
    prefix: 'la reset',
    scope: 'Manage Server',
    description: 'Immediately wipe all stored settings and conversation memory for the server or DM.',
  },
  {
    id: 'luca-ai-addchannel',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai addchannel',
    prefix: 'la ai addchannel',
    scope: 'Manage Channels',
    description: 'Enable Luca in the current server channel or DM so she can participate.',
  },
  {
    id: 'luca-ai-removechannel',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai removechannel',
    prefix: 'la ai removechannel',
    scope: 'Manage Channels',
    description: 'Disable Luca in the current channel and delete its stored conversation memory.',
  },
  {
    id: 'luca-ai-autorespond',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai autorespond <on|off>',
    prefix: 'la ai autorespond <on|off>',
    scope: 'Manage Channels',
    description: 'Toggle context-aware auto-respond vs. responding only to explicit triggers.',
  },
  {
    id: 'luca-ai-filter',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai filter <enable|disable>',
    prefix: 'la ai filter <enable|disable>',
    scope: 'Manage Channels',
    description: 'Enable or disable Luca’s content filter for the current channel.',
  },
  {
    id: 'luca-ai-asterisks',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai asterisks <on|off>',
    prefix: 'la ai asterisks <on|off>',
    scope: 'Manage Channels',
    description: 'Toggle expressive *action* formatting in Luca’s responses for this channel.',
  },
  {
    id: 'luca-ai-whisper',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai whisper <instruction>',
    prefix: 'la ai whisper <instruction>',
    scope: 'Manage Channels',
    description: 'Inject a one-time private steering instruction for Luca’s next reply.',
  },
  {
    id: 'luca-ai-help',
    bot: 'luca',
    category: 'AI Channels',
    slash: '/ai help',
    prefix: 'la ai help',
    scope: 'All Members',
    description: 'List all available AI channel configuration subcommands.',
  },

  // §YNTRA Core & Admin
  {
    id: 'syntra-setup',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/setup',
    prefix: 'fs setup',
    scope: 'Manage Server',
    description: 'Open the interactive Server Setup Hub to toggle modules and launch config panels.',
  },
  {
    id: 'syntra-reset',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/reset',
    prefix: 'fs reset',
    scope: 'Manage Server',
    description: 'Permanently wipe all stored bot configurations and feature data for the server (with confirmation).',
  },
  {
    id: 'syntra-help',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/help',
    prefix: 'fs help',
    scope: 'All Members',
    description: 'Open the permission-aware dropdown command guide covering every module.',
  },
  {
    id: 'syntra-ping',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/ping',
    prefix: 'fs ping',
    scope: 'All Members',
    description: 'Check current bot gateway latency.',
  },
  {
    id: 'syntra-hello',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/hello',
    prefix: 'fs hello',
    scope: 'All Members',
    description: 'Greet Falling Stars (§YNTRA).',
  },
  {
    id: 'syntra-say',
    bot: 'syntra',
    category: 'Core & Admin',
    slash: '/say <text>',
    prefix: 'fs say <text>',
    scope: 'All Members',
    description: 'Send a custom message through the bot in the current channel.',
  },

  // Leveling
  {
    id: 'syntra-level-rank',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level rank [member]',
    prefix: 'fs level rank [member]',
    scope: 'All Members',
    description: 'Inspect rank, level progress, text/voice/reaction XP breakdown, and active multipliers.',
  },
  {
    id: 'syntra-level-lb',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level leaderboard [period]',
    prefix: 'fs level leaderboard [period]',
    scope: 'All Members',
    description: 'View server XP leaderboards across all-time, weekly, or monthly rankings.',
  },
  {
    id: 'syntra-level-rewards',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level rewards',
    prefix: 'fs level rewards',
    scope: 'All Members',
    description: 'View configured level milestone role rewards and #1 leaderboard role.',
  },
  {
    id: 'syntra-level-boosters',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level boosters',
    prefix: 'fs level boosters',
    scope: 'All Members',
    description: 'List all active server, role, and channel XP multipliers.',
  },
  {
    id: 'syntra-level-config',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level config [section]',
    prefix: 'fs level config [section]',
    scope: 'Manage Server',
    description: 'Launch the interactive leveling UI to tune text/voice/reaction XP, curves, highlights & limits.',
  },
  {
    id: 'syntra-level-highlights',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level highlights <weekly|monthly|custom|post|reset>',
    prefix: 'fs level highlights <...>',
    scope: 'Manage Server',
    description: 'Configure scheduled Top-10 Highlights recaps or post a live snapshot immediately.',
  },
  {
    id: 'syntra-level-reward',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level reward <add|remove|mode|firstplace|sync>',
    prefix: 'fs level reward <...>',
    scope: 'Manage Server',
    description: 'Manage level role milestones, stack/replace mode, #1 role, and full member role sync.',
  },
  {
    id: 'syntra-level-xp',
    bot: 'syntra',
    category: 'Leveling',
    slash: '/level xp <add|remove|set|setlevel|reset>',
    prefix: 'fs level xp <...>',
    scope: 'Manage Server',
    description: 'Directly adjust or reset a member’s XP or level.',
  },

  // Server Logging
  {
    id: 'syntra-log-config',
    bot: 'syntra',
    category: 'Server Logging',
    slash: '/log config [section]',
    prefix: 'fs log config [section]',
    scope: 'Manage Server',
    description: 'Open the interactive server logging panel for routing, categories, and filters.',
  },
  {
    id: 'syntra-log-channel',
    bot: 'syntra',
    category: 'Server Logging',
    slash: '/log channel <default|category> [channel]',
    prefix: 'fs log channel <...>',
    scope: 'Manage Server',
    description: 'Set the default log channel or route individual categories (messages, moderation, voice, etc.).',
  },
  {
    id: 'syntra-log-toggle',
    bot: 'syntra',
    category: 'Server Logging',
    slash: '/log enable [category] · /log disable [category]',
    prefix: 'fs log enable · fs log disable',
    scope: 'Manage Server',
    description: 'Enable or pause server logging globally or per category (all or single category).',
  },
  {
    id: 'syntra-log-ignore',
    bot: 'syntra',
    category: 'Server Logging',
    slash: '/log ignore <add|remove|bots|clear>',
    prefix: 'fs log ignore <...>',
    scope: 'Manage Server',
    description: 'Exclude channels, categories, roles, bot activity, or automated bot role changes from logs.',
  },
  {
    id: 'syntra-log-info',
    bot: 'syntra',
    category: 'Server Logging',
    slash: '/log info · /log test [category] · /log reset',
    prefix: 'fs log info · fs log test',
    scope: 'Manage Server',
    description: 'Inspect channel permissions and routing, dispatch test embeds, or reset logging config.',
  },

  // Counting
  {
    id: 'syntra-count-channel',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count addchannel · /count removechannel',
    prefix: 'fs count addchannel · fs count removechannel',
    scope: 'Manage Channels',
    description: 'Enable or remove a channel for counting games.',
  },
  {
    id: 'syntra-count-config',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count config',
    prefix: 'fs count config',
    scope: 'Manage Channels',
    description: 'Configure failure roles, chance rules, edit/delete alerts, and streak protection visually.',
  },
  {
    id: 'syntra-count-prefs',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count prefs · /count mode · /count expressions',
    prefix: 'fs count prefs · fs count mode',
    scope: 'All Members',
    description: 'Set personal matching style (Number Only, Start, Anywhere) and toggle AST math expressions.',
  },
  {
    id: 'syntra-count-chance',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count chance <view|set|add|remove|every|reset>',
    prefix: 'fs count chance <...>',
    scope: 'Manage Channels',
    description: 'Manage milestone and recurring interval numbers that award mistake-saving chances.',
  },
  {
    id: 'syntra-count-sp',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count streakprotection <view|set|disable>',
    prefix: 'fs count streakprotection <...>',
    scope: 'Manage Channels',
    description: 'Protect active streaks with a 1-minute timeout + DM warning instead of breaking the chain.',
  },
  {
    id: 'syntra-count-lb',
    bot: 'syntra',
    category: 'Counting',
    slash: '/count info · /count leaderboard [page]',
    prefix: 'fs count info · fs count lb',
    scope: 'All Members',
    description: 'Check next expected number, personal best, active rules, and channel streak leaderboard.',
  },

  // Birthdays
  {
    id: 'syntra-bday-channel',
    bot: 'syntra',
    category: 'Birthdays',
    slash: '/birthday addchannel · /birthday removechannel',
    prefix: 'fs bday addchannel · fs bday removechannel',
    scope: 'Manage Channels',
    description: 'Designate or remove a birthday announcement channel.',
  },
  {
    id: 'syntra-bday-user',
    bot: 'syntra',
    category: 'Birthdays',
    slash: '/birthday add <date> [member] · /birthday remove [member]',
    prefix: 'fs bday add <date> · fs bday remove',
    scope: 'All Members',
    description: 'Save or delete your birthday (admins can manage birthdays for other members).',
  },
  {
    id: 'syntra-bday-list',
    bot: 'syntra',
    category: 'Birthdays',
    slash: '/birthday list · /birthday next · /birthday info',
    prefix: 'fs bday list · fs bday next',
    scope: 'All Members',
    description: 'Browse all saved birthdays, see the next celebration countdown, or view channel settings.',
  },
  {
    id: 'syntra-bday-schedule',
    bot: 'syntra',
    category: 'Birthdays',
    slash: '/birthday timezone <tz> · /birthday time <HH:MM> · /birthday message [text]',
    prefix: 'fs bday config',
    scope: 'Manage Channels',
    description: 'Set timezone (IANA/UTC offset), daily greeting time, ping role, custom template, or run /birthday test.',
  },

  // YouTube
  {
    id: 'syntra-yt-channel',
    bot: 'syntra',
    category: 'YouTube Alerts',
    slash: '/yt addchannel · /yt removechannel · /yt config',
    prefix: 'fs yt addchannel · fs yt config',
    scope: 'Manage Channels',
    description: 'Enable a channel for YouTube alerts and open its interactive configuration panel.',
  },
  {
    id: 'syntra-yt-track',
    bot: 'syntra',
    category: 'YouTube Alerts',
    slash: '/yt add <channel> [role] [shorts] [message] · /yt remove <channel>',
    prefix: 'fs yt add <channel> · fs yt remove',
    scope: 'Manage Channels',
    description: 'Follow or unfollow YouTube handles, URLs, or channel IDs with per-creator overrides.',
  },
  {
    id: 'syntra-yt-shorts',
    bot: 'syntra',
    category: 'YouTube Alerts',
    slash: '/yt shorts <on|off> [channel] · /yt setrole <role> [channel]',
    prefix: 'fs yt shorts · fs yt setrole',
    scope: 'Manage Channels',
    description: 'Control Shorts inclusion and alert ping roles at channel default or creator level.',
  },
  {
    id: 'syntra-yt-list',
    bot: 'syntra',
    category: 'YouTube Alerts',
    slash: '/yt list · /yt test [channel] · /yt check · /yt info',
    prefix: 'fs yt list · fs yt test · fs yt check',
    scope: 'All Members',
    description: 'List tracked creators, preview latest upload alerts, or trigger an immediate feed check.',
  },

  // Truth or Dare
  {
    id: 'syntra-tod-play',
    bot: 'syntra',
    category: 'Truth or Dare',
    slash: '/truth [rating] · /dare [rating] · /wyr [rating] · /nhie [rating]',
    prefix: 'fs truth · fs dare · fs wyr · fs nhie',
    scope: 'All Members',
    description: 'Draw Truth, Dare, Would You Rather, or Never Have I Ever prompts with interactive buttons.',
  },
  {
    id: 'syntra-tod-paranoia',
    bot: 'syntra',
    category: 'Truth or Dare',
    slash: '/paranoia [@member] [rating]',
    prefix: 'fs paranoia [@member] [rating]',
    scope: 'All Members',
    description: 'Play public Paranoia or tag a @member for Secret Paranoia with a private peek and 50/50 reveal flip.',
  },
  {
    id: 'syntra-tod-start',
    bot: 'syntra',
    category: 'Truth or Dare',
    slash: '/tod start · /tod random [rating] · /tod stats [member]',
    prefix: 'fs tod start · fs tod stats',
    scope: 'All Members',
    description: 'Post a Truth / Dare / Random starter panel or inspect player participation stats.',
  },
  {
    id: 'syntra-tod-admin',
    bot: 'syntra',
    category: 'Truth or Dare',
    slash: '/tod config · /tod rating · /tod maxrating · /tod cooldown · /tod addcustom',
    prefix: 'fs tod config · fs tod addcustom',
    scope: 'Manage Channels',
    description: 'Set PG/PG-13/R rating caps, cooldowns (0–30s), custom prompt mixing, and anti-repeat resets.',
  },

  // Server Boosts
  {
    id: 'syntra-boost-info',
    bot: 'syntra',
    category: 'Server Boosts',
    slash: '/boost info · /boost boosters',
    prefix: 'fs boost info · fs boost boosters',
    scope: 'All Members',
    description: 'Inspect server boost tier progress, perks breakdown, and paginated list of current boosters.',
  },
  {
    id: 'syntra-boost-config',
    bot: 'syntra',
    category: 'Server Boosts',
    slash: '/boost config [section] · /boost channel [channel] · /boost enable · /boost disable',
    prefix: 'fs boost config · fs boost channel',
    scope: 'Manage Server',
    description: 'Customize public boost embeds, unboost alerts, booster thank-you DMs, and reward roles.',
  },
  {
    id: 'syntra-boost-sync',
    bot: 'syntra',
    category: 'Server Boosts',
    slash: '/boost sync · /boost test [boost|unboost|dm] · /boost reset',
    prefix: 'fs boost sync · fs boost test',
    scope: 'Manage Server',
    description: 'Synchronize reward roles across active boosters, simulate notifications, or reset settings.',
  },
];

export const LEGAL_DOCUMENTS: Record<BotId, Record<LegalDocType, LegalDocument>> = {
  luca: {
    terms: {
      botId: 'luca',
      botName: 'Luca',
      docType: 'terms',
      title: 'Terms of Service',
      updated: 'December 2026',
      intro:
        'By inviting, adding, or interacting with the Luca Discord bot ("Luca", "the Bot"), you agree to these Terms of Service. If you do not agree, do not use the Bot and remove it from your server.',
      sections: [
        {
          heading: '1. Acceptable Use',
          bullets: [
            "You must comply with Discord's Terms of Service and Community Guidelines whenever using Luca.",
            'You may not use Luca to generate illegal content, harass others, spam channels, bypass safety filters, or abuse third-party AI APIs.',
            "Server administrators are responsible for configuring Luca's enabled channels and content filter settings appropriately for their communities.",
          ],
        },
        {
          heading: '2. AI-Generated Content',
          paragraphs: [
            'Luca generates conversational text and voice responses using third-party AI models. Outputs are generated automatically and may occasionally be inaccurate, fictional, or unexpected. Luca is provided for entertainment and conversational use only and does not provide professional, legal, medical, or financial advice.',
          ],
        },
        {
          heading: '3. Availability & Changes',
          paragraphs: [
            'Luca is provided on an "as is" and "as available" basis without warranties of any kind. Features, supported AI models, rate limits, or uptime may change or be discontinued at any time without prior notice.',
          ],
        },
        {
          heading: '4. Enforcement & Termination',
          paragraphs: [
            "Access to Luca may be restricted or revoked for any user or server that abuses the service, violates Discord's policies, or attempts to disrupt the Bot's operation.",
          ],
        },
        {
          heading: '5. Limitation of Liability',
          paragraphs: [
            'To the fullest extent permitted by law, the developer of Luca is not liable for any indirect, incidental, or consequential damages arising from your use of or inability to use the Bot.',
          ],
        },
        {
          heading: '6. Contact',
          paragraphs: [
            'For questions about these Terms, please contact the bot developer (L3gEnd) via Discord.',
          ],
        },
      ],
    },
    privacy: {
      botId: 'luca',
      botName: 'Luca',
      docType: 'privacy',
      title: 'Privacy Policy',
      updated: 'December 2026',
      intro:
        'This Privacy Policy explains what information the Luca Discord bot ("Luca", "the Bot") collects, how it is used, and how you can delete it.',
      sections: [
        {
          heading: '1. Information We Collect',
          paragraphs: [
            'Luca only stores data for Direct Messages or server channels where Luca has been explicitly enabled by a user or server administrator:',
          ],
          bullets: [
            'Discord Identifiers: Server (guild) IDs and channel IDs needed to associate settings and memory with the right channel.',
            'Conversation Memory: Display names, timestamps, and recent message text (up to the 100 most recent messages per enabled channel) so Luca can keep track of ongoing conversations.',
            'Channel Preferences: Per-channel settings such as content filter toggle, auto-respond mode, asterisk style toggle, and temporary whisper instructions.',
            'Transient Media: Images, audio, video, or documents attached to messages directed at Luca are forwarded transiently to generate a reply and are not permanently stored by Luca.',
          ],
        },
        {
          heading: '2. How We Use Information',
          paragraphs: [
            "Collected data is used solely to operate Luca's conversational features, respect channel settings, and maintain short-term chat context. We do not sell, rent, or use your data for advertising.",
          ],
        },
        {
          heading: '3. Third-Party Services',
          paragraphs: [
            'To generate replies, relevant conversation context and message media may be processed by third-party providers according to their own privacy policies:',
          ],
          bullets: [
            'Google Gemini API (text, multimodal understanding, and response decisions)',
            'Mistral AI API (fallback text and multimodal responses)',
            'ElevenLabs API (optional voice responses)',
            'PostgreSQL Database & Cloud Hosting (storing channel settings and rolling conversation memory)',
          ],
        },
        {
          heading: '4. Data Retention & Deletion',
          bullets: [
            'Rolling Limit: Stored conversation history is automatically capped at the 100 most recent messages per enabled channel.',
            'Remove a Channel: Server managers can run /ai removechannel (or la ai removechannel) to immediately delete all stored data and memory for that channel.',
            'Reset All Data: Server managers (or users in DMs) can run /reset (or la reset) to immediately wipe all stored data for that server or DM.',
            'Kick / Remove Bot: Removing Luca from a server automatically deletes all stored data associated with that server.',
          ],
        },
        {
          heading: "5. Children's Privacy",
          paragraphs: [
            "Luca is intended only for users who meet Discord's minimum age requirement. We do not knowingly collect personal information from anyone under Discord's minimum age.",
          ],
        },
        {
          heading: '6. Changes & Contact',
          paragraphs: [
            'This policy may be updated as Luca evolves. For privacy inquiries or manual data deletion requests, please contact the bot developer (L3gEnd) via Discord.',
          ],
        },
      ],
    },
  },
  syntra: {
    terms: {
      botId: 'syntra',
      botName: '§YNTRA (Falling Stars)',
      docType: 'terms',
      title: 'Terms of Service',
      updated: 'December 2026',
      intro:
        'By inviting or using the §YNTRA (Falling Stars) Discord bot ("the Bot") in your Discord server or via direct interaction, you agree to these Terms of Service. If you do not agree, do not use the Bot and remove it from your server.',
      sections: [
        {
          heading: '1. Eligibility & Acceptable Use',
          bullets: [
            "You must comply with Discord's Terms of Service and Community Guidelines at all times when using the Bot.",
            'Server administrators are responsible for configuring permissions, log channels, and feature filters (such as Leveling, Server Logging, Counting, Birthdays, YouTube notifications, Server Boosts, and Truth or Dare) appropriately for their communities.',
            'You may not abuse, spam, or intentionally overload commands or webhook endpoints, attempt unauthorized access to Bot infrastructure, or use custom prompts or announcements to distribute unlawful or harassing content.',
          ],
        },
        {
          heading: '2. Availability & Changes',
          paragraphs: [
            'The Bot is provided on an "as is" and "as available" basis without warranties of uninterrupted uptime or error-free operation. Features, commands, or data schemas may be updated, modified, or discontinued at any time.',
          ],
        },
        {
          heading: '3. Termination & Data Removal',
          paragraphs: [
            'Server administrators may remove the Bot at any time or reset all stored server data using /reset. Access may be restricted or revoked for any user or server found abusing the Bot or violating these terms.',
          ],
        },
        {
          heading: '4. Contact',
          paragraphs: [
            'For questions, bug reports, or removal requests, contact the bot developer (L3gEnd) via Discord or reach out in the §tarVerse ✨ Discord server.',
          ],
        },
      ],
    },
    privacy: {
      botId: 'syntra',
      botName: '§YNTRA (Falling Stars)',
      docType: 'privacy',
      title: 'Privacy Policy',
      updated: 'December 2026',
      intro:
        'This Privacy Policy explains what information the §YNTRA (Falling Stars) Discord bot ("the Bot") collects, how it is used, and how you can delete it.',
      sections: [
        {
          heading: '1. Data We Collect',
          paragraphs: [
            'The Bot stores only the minimum configuration and feature state required to operate its enabled features in PostgreSQL:',
          ],
          bullets: [
            'Server Configurations: Guild IDs, channel IDs, role IDs, feature toggles, announcement templates, and filter settings.',
            'Feature Progress & Stats: User IDs for Leveling XP/ranks, Counting streaks, and user-submitted Birthdays; tracked YouTube channel IDs & recently seen video IDs; custom Truth or Dare prompts and usage counters.',
            'Server Logging: When enabled by an administrator, message edits/deletes and server/member/voice/moderation events are forwarded directly to the server’s chosen log channel. Message contents are not archived in the database.',
          ],
        },
        {
          heading: '2. How Data Is Used',
          paragraphs: [
            'Stored data is used solely to provide and display Bot features inside Discord. We do not sell, rent, or share user or server data with third parties or advertisers.',
          ],
        },
        {
          heading: '3. Data Retention & Deletion',
          bullets: [
            'Automatic Cleanup: Removing the Bot from a Discord server (on_guild_remove) automatically deletes all stored data and configurations for that server.',
            'Manual Reset: Server administrators can permanently wipe all server data anytime using /reset, or reset individual features (such as /log reset, /level reset, /boost reset, or /birthday remove).',
          ],
        },
        {
          heading: '4. Contact',
          paragraphs: [
            'For privacy inquiries or manual deletion requests, contact the bot developer (L3gEnd) via Discord or reach out in the §tarVerse ✨ Discord server.',
          ],
        },
      ],
    },
  },
};
