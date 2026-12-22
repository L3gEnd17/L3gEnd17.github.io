export type PermissionCategory =
  | 'General'
  | 'Membership'
  | 'Text'
  | 'Voice'
  | 'Apps & Events'
  | 'Other';

export interface DiscordPermissionDef {
  bit: number;
  flag: string;
  label: string;
  category: PermissionCategory;
  description: string;
  elevated?: boolean;
}

export interface DecodedPermission {
  bit: number;
  flag: string;
  label: string;
  category: PermissionCategory;
  description: string;
  hex: string;
  elevated: boolean;
}

export interface DecodedPermissionsResult {
  valid: boolean;
  hasAdministrator: boolean;
  integer: string;
  hex: string;
  permissions: DecodedPermission[];
  grouped: Array<{ category: PermissionCategory; items: DecodedPermission[] }>;
}

const CATEGORY_ORDER: readonly PermissionCategory[] = [
  'General',
  'Membership',
  'Text',
  'Voice',
  'Apps & Events',
  'Other',
];

export const DISCORD_PERMISSIONS: readonly DiscordPermissionDef[] = [
  {
    bit: 0,
    flag: 'CREATE_INSTANT_INVITE',
    label: 'Create Invite',
    category: 'Membership',
    description: 'Create invite links for server channels.',
  },
  {
    bit: 1,
    flag: 'KICK_MEMBERS',
    label: 'Kick Members',
    category: 'Membership',
    description: 'Remove members from the server.',
    elevated: true,
  },
  {
    bit: 2,
    flag: 'BAN_MEMBERS',
    label: 'Ban Members',
    category: 'Membership',
    description: 'Permanently ban members from the server.',
    elevated: true,
  },
  {
    bit: 3,
    flag: 'ADMINISTRATOR',
    label: 'Administrator',
    category: 'General',
    description: 'Grants all permissions and bypasses channel overrides.',
    elevated: true,
  },
  {
    bit: 4,
    flag: 'MANAGE_CHANNELS',
    label: 'Manage Channels',
    category: 'General',
    description: 'Create, edit, or delete server channels.',
    elevated: true,
  },
  {
    bit: 5,
    flag: 'MANAGE_GUILD',
    label: 'Manage Server',
    category: 'General',
    description: 'Modify server settings, name, and overview.',
    elevated: true,
  },
  {
    bit: 6,
    flag: 'ADD_REACTIONS',
    label: 'Add Reactions',
    category: 'Text',
    description: 'Add new emoji reactions to messages.',
  },
  {
    bit: 7,
    flag: 'VIEW_AUDIT_LOG',
    label: 'View Audit Log',
    category: 'General',
    description: 'Read server moderation and administrative action logs.',
  },
  {
    bit: 8,
    flag: 'PRIORITY_SPEAKER',
    label: 'Priority Speaker',
    category: 'Voice',
    description: 'Speak louder than others in voice channels.',
  },
  {
    bit: 9,
    flag: 'STREAM',
    label: 'Video',
    category: 'Voice',
    description: 'Share screen or video in voice channels.',
  },
  {
    bit: 10,
    flag: 'VIEW_CHANNEL',
    label: 'View Channels',
    category: 'General',
    description: 'See text and voice channels.',
  },
  {
    bit: 11,
    flag: 'SEND_MESSAGES',
    label: 'Send Messages',
    category: 'Text',
    description: 'Post messages in text channels.',
  },
  {
    bit: 12,
    flag: 'SEND_TTS_MESSAGES',
    label: 'Send Text-to-Speech Messages',
    category: 'Text',
    description: 'Send /tts voice-read messages.',
  },
  {
    bit: 13,
    flag: 'MANAGE_MESSAGES',
    label: 'Manage Messages',
    category: 'Text',
    description: 'Delete or pin messages sent by other users.',
    elevated: true,
  },
  {
    bit: 14,
    flag: 'EMBED_LINKS',
    label: 'Embed Links',
    category: 'Text',
    description: 'Send rich embeds and link previews.',
  },
  {
    bit: 15,
    flag: 'ATTACH_FILES',
    label: 'Attach Files',
    category: 'Text',
    description: 'Upload images, audio, and file attachments.',
  },
  {
    bit: 16,
    flag: 'READ_MESSAGE_HISTORY',
    label: 'Read Message History',
    category: 'Text',
    description: 'Read past messages sent in channels.',
  },
  {
    bit: 17,
    flag: 'MENTION_EVERYONE',
    label: 'Mention @everyone, @here & Roles',
    category: 'Text',
    description: 'Ping @everyone, @here, or non-mentionable roles.',
    elevated: true,
  },
  {
    bit: 18,
    flag: 'USE_EXTERNAL_EMOJIS',
    label: 'Use External Emojis',
    category: 'Text',
    description: 'Use custom emojis from other servers.',
  },
  {
    bit: 19,
    flag: 'VIEW_GUILD_INSIGHTS',
    label: 'View Server Insights',
    category: 'General',
    description: 'Access server analytics and growth insights.',
  },
  {
    bit: 20,
    flag: 'CONNECT',
    label: 'Connect',
    category: 'Voice',
    description: 'Join voice channels.',
  },
  {
    bit: 21,
    flag: 'SPEAK',
    label: 'Speak',
    category: 'Voice',
    description: 'Speak inside voice channels.',
  },
  {
    bit: 22,
    flag: 'MUTE_MEMBERS',
    label: 'Mute Members',
    category: 'Voice',
    description: 'Server-mute members in voice channels.',
    elevated: true,
  },
  {
    bit: 23,
    flag: 'DEAFEN_MEMBERS',
    label: 'Deafen Members',
    category: 'Voice',
    description: 'Server-deafen members in voice channels.',
    elevated: true,
  },
  {
    bit: 24,
    flag: 'MOVE_MEMBERS',
    label: 'Move Members',
    category: 'Voice',
    description: 'Move members between voice channels.',
    elevated: true,
  },
  {
    bit: 25,
    flag: 'USE_VAD',
    label: 'Use Voice Activity',
    category: 'Voice',
    description: 'Transmit audio without push-to-talk.',
  },
  {
    bit: 26,
    flag: 'CHANGE_NICKNAME',
    label: 'Change Nickname',
    category: 'Membership',
    description: 'Change own nickname in the server.',
  },
  {
    bit: 27,
    flag: 'MANAGE_NICKNAMES',
    label: 'Manage Nicknames',
    category: 'Membership',
    description: 'Edit nicknames of other members.',
    elevated: true,
  },
  {
    bit: 28,
    flag: 'MANAGE_ROLES',
    label: 'Manage Roles',
    category: 'General',
    description: 'Create, edit, and assign roles below the bot.',
    elevated: true,
  },
  {
    bit: 29,
    flag: 'MANAGE_WEBHOOKS',
    label: 'Manage Webhooks',
    category: 'General',
    description: 'Create, edit, and delete channel webhooks.',
    elevated: true,
  },
  {
    bit: 30,
    flag: 'MANAGE_GUILD_EXPRESSIONS',
    label: 'Manage Expressions',
    category: 'General',
    description: 'Manage custom emojis, stickers, and sounds.',
    elevated: true,
  },
  {
    bit: 31,
    flag: 'USE_APPLICATION_COMMANDS',
    label: 'Use Application Commands',
    category: 'Apps & Events',
    description: 'Use slash commands and context menu actions.',
  },
  {
    bit: 32,
    flag: 'REQUEST_TO_SPEAK',
    label: 'Request to Speak',
    category: 'Voice',
    description: 'Request speaking access in Stage channels.',
  },
  {
    bit: 33,
    flag: 'MANAGE_EVENTS',
    label: 'Manage Events',
    category: 'Apps & Events',
    description: 'Edit and cancel scheduled server events.',
    elevated: true,
  },
  {
    bit: 34,
    flag: 'MANAGE_THREADS',
    label: 'Manage Threads',
    category: 'Text',
    description: 'Rename, archive, delete, and view private threads.',
    elevated: true,
  },
  {
    bit: 35,
    flag: 'CREATE_PUBLIC_THREADS',
    label: 'Create Public Threads',
    category: 'Text',
    description: 'Start public threads from messages.',
  },
  {
    bit: 36,
    flag: 'CREATE_PRIVATE_THREADS',
    label: 'Create Private Threads',
    category: 'Text',
    description: 'Start invite-only private threads.',
  },
  {
    bit: 37,
    flag: 'USE_EXTERNAL_STICKERS',
    label: 'Use External Stickers',
    category: 'Text',
    description: 'Send custom stickers from other servers.',
  },
  {
    bit: 38,
    flag: 'SEND_MESSAGES_IN_THREADS',
    label: 'Send Messages in Threads',
    category: 'Text',
    description: 'Post messages inside public and private threads.',
  },
  {
    bit: 39,
    flag: 'USE_EMBEDDED_ACTIVITIES',
    label: 'Use Activities',
    category: 'Apps & Events',
    description: 'Launch embedded Discord Activities in voice channels.',
  },
  {
    bit: 40,
    flag: 'MODERATE_MEMBERS',
    label: 'Timeout Members',
    category: 'Membership',
    description: 'Temporarily time out members from chatting or joining voice.',
    elevated: true,
  },
  {
    bit: 41,
    flag: 'VIEW_CREATOR_MONETIZATION_ANALYTICS',
    label: 'View Monetization Analytics',
    category: 'General',
    description: 'View role subscription insights and payouts.',
  },
  {
    bit: 42,
    flag: 'USE_SOUNDBOARD',
    label: 'Use Soundboard',
    category: 'Voice',
    description: 'Play soundboard clips in voice channels.',
  },
  {
    bit: 43,
    flag: 'CREATE_GUILD_EXPRESSIONS',
    label: 'Create Expressions',
    category: 'General',
    description: 'Add new emojis, stickers, and sounds to the server.',
  },
  {
    bit: 44,
    flag: 'CREATE_EVENTS',
    label: 'Create Events',
    category: 'Apps & Events',
    description: 'Create new scheduled server events.',
  },
  {
    bit: 45,
    flag: 'USE_EXTERNAL_SOUNDS',
    label: 'Use External Sounds',
    category: 'Voice',
    description: 'Play soundboard sounds from other servers.',
  },
  {
    bit: 46,
    flag: 'SEND_VOICE_MESSAGES',
    label: 'Send Voice Messages',
    category: 'Text',
    description: 'Send recorded voice message clips.',
  },
  {
    bit: 49,
    flag: 'SEND_POLLS',
    label: 'Create Polls',
    category: 'Text',
    description: 'Create interactive polls in text channels.',
  },
  {
    bit: 50,
    flag: 'USE_EXTERNAL_APPS',
    label: 'Use External Apps',
    category: 'Apps & Events',
    description: 'Use user-installed apps in server channels.',
  },
];

const KNOWN_BITS = new Map<number, DiscordPermissionDef>(
  DISCORD_PERMISSIONS.map((def) => [def.bit, def]),
);

function parseBitfield(raw: string | number): bigint | null {
  const cleaned = String(raw).trim();
  if (!/^\d+$/.test(cleaned)) return null;
  try {
    return BigInt(cleaned);
  } catch {
    return null;
  }
}

export function decodeDiscordPermissions(raw: string | number): DecodedPermissionsResult {
  const integer = String(raw).trim();
  const bitfield = parseBitfield(integer);

  if (bitfield === null) {
    return {
      valid: false,
      hasAdministrator: false,
      integer,
      hex: '',
      permissions: [],
      grouped: [],
    };
  }

  const permissions: DecodedPermission[] = [];
  let remaining = bitfield;
  let bit = 0;

  while (remaining > 0n) {
    if ((remaining & 1n) === 1n) {
      const def = KNOWN_BITS.get(bit);
      const mask = 1n << BigInt(bit);
      const hex = `0x${mask.toString(16).toUpperCase()}`;

      if (def) {
        permissions.push({
          bit: def.bit,
          flag: def.flag,
          label: def.label,
          category: def.category,
          description: def.description,
          hex,
          elevated: Boolean(def.elevated),
        });
      } else {
        permissions.push({
          bit,
          flag: `BIT_${bit}`,
          label: `Permission bit ${bit}`,
          category: 'Other',
          description: `Discord permission flag at bit position ${bit}.`,
          hex,
          elevated: false,
        });
      }
    }
    remaining >>= 1n;
    bit += 1;
  }

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: permissions.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return {
    valid: true,
    hasAdministrator: (bitfield & (1n << 3n)) !== 0n,
    integer: bitfield.toString(10),
    hex: `0x${bitfield.toString(16).toUpperCase()}`,
    permissions,
    grouped,
  };
}
