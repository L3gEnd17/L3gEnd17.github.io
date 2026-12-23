import { BotRecord, DEVELOPER_PROFILE } from '../data/botTypes';
import { decodeDiscordPermissions } from './discordPermissions';
import {
  ACCENT_OPTIONS,
  AccentColor,
  DensityMode,
  THEME_OPTIONS,
  ThemeMode,
  UiPreferences,
} from './preferences';
import { formatBotDocPath, formatBotPath } from './router';

export type SearchScope =
  | 'all'
  | 'current'
  | 'actions'
  | 'commands'
  | 'permissions'
  | 'docs'
  | 'features'
  | 'appearance';

export type PaletteGroup =
  | 'This bot'
  | 'Actions'
  | 'Pages'
  | 'Commands'
  | 'Permissions'
  | 'Features'
  | 'Docs'
  | 'Appearance';

export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle: string;
  keywords: string;
  botId?: string;
  kind:
    | 'navigate'
    | 'command'
    | 'external'
    | 'copy'
    | 'theme'
    | 'accent'
    | 'density'
    | 'toggle-sidebar'
    | 'command-view';
  path?: string;
  hash?: string;
  url?: string;
  commandId?: string;
  copyText?: string;
  prefixText?: string;
  theme?: ThemeMode;
  accent?: AccentColor;
  density?: DensityMode;
  commandView?: 'grid' | 'table';
  isActive?: boolean;
  priority?: number;
}

export interface SearchPaletteOptions {
  items: readonly PaletteItem[];
  query: string;
  scope: SearchScope;
  activeBotId: string | null;
  limit?: number;
}

export function buildPaletteIndex(
  bots: readonly BotRecord[],
  prefs: UiPreferences,
  activeBotId: string | null,
): PaletteItem[] {
  const items: PaletteItem[] = [];
  const totalCommands = bots.reduce((sum, b) => sum + b.commands.length, 0);

  // Global pages
  items.push({
    id: 'nav-home',
    group: 'Pages',
    title: 'Overview',
    subtitle: `${bots.length} bots · ${totalCommands} commands`,
    keywords: 'home dashboard overview index',
    kind: 'navigate',
    path: '/',
    hash: '#top',
    priority: 100,
  });

  items.push({
    id: 'nav-all-commands',
    group: 'Pages',
    title: 'All Commands',
    subtitle: `Search across all ${totalCommands} commands`,
    keywords: 'commands explorer slash prefix all search',
    kind: 'navigate',
    path: '/',
    hash: '#commands',
    priority: 95,
  });

  for (const bot of bots) {
    const isCurrent = bot.id === activeBotId;
    const group: PaletteGroup = isCurrent ? 'This bot' : 'Pages';
    const permResult = bot.permissions ? decodeDiscordPermissions(bot.permissions.integer) : null;
    const permCount = permResult?.valid ? permResult.permissions.length : 0;

    items.push({
      id: `nav-bot-${bot.id}`,
      group,
      title: `${bot.name} — Overview`,
      subtitle: `${bot.role} · ${bot.commands.length} commands`,
      keywords: `${bot.id} ${bot.name} ${bot.role} ${bot.tagline} ${bot.prefix} overview bot`,
      botId: bot.id,
      kind: 'navigate',
      path: formatBotPath(bot.id),
      priority: isCurrent ? 140 : 88,
    });

    items.push({
      id: `nav-bot-cmds-${bot.id}`,
      group,
      title: `${bot.name} — Commands`,
      subtitle: `Browse ${bot.commands.length} commands${bot.prefix.trim() ? ` · prefix ${bot.prefix.trim()}` : ''}`,
      keywords: `${bot.id} ${bot.name} commands slash prefix ${bot.prefix}`,
      botId: bot.id,
      kind: 'navigate',
      path: formatBotPath(bot.id),
      hash: '#commands',
      priority: isCurrent ? 136 : 82,
    });

    items.push({
      id: `nav-bot-perms-${bot.id}`,
      group,
      title: `${bot.name} — Permissions`,
      subtitle: permResult?.valid
        ? `${permCount} flags · integer ${permResult.integer}`
        : 'Specs, metadata, and permissions',
      keywords: `${bot.id} ${bot.name} permissions specs bitfield integer oauth intents scopes ${
        bot.permissions ? `${bot.permissions.integer} ${bot.permissions.scopes.join(' ')} ${bot.permissions.intents.join(' ')}` : ''
      }`,
      botId: bot.id,
      kind: 'navigate',
      path: formatBotPath(bot.id),
      hash: '#permissions',
      priority: isCurrent ? 134 : 80,
    });

    // Quick Bot Actions (Invite, Links, Copy helpers)
    if (bot.links.invite) {
      items.push({
        id: `action-invite-${bot.id}`,
        group: 'Actions',
        title: `Invite ${bot.name}`,
        subtitle: `Add ${bot.name} to a Discord server`,
        keywords: `${bot.id} ${bot.name} invite add server oauth authorize discord link bot`,
        botId: bot.id,
        kind: 'external',
        url: bot.links.invite,
        priority: isCurrent ? 132 : 86,
      });

      items.push({
        id: `action-copy-invite-${bot.id}`,
        group: 'Actions',
        title: `Copy ${bot.name} invite link`,
        subtitle: 'Copy Discord OAuth2 invite URL',
        keywords: `${bot.id} ${bot.name} copy invite url link oauth authorize`,
        botId: bot.id,
        kind: 'copy',
        copyText: bot.links.invite,
        priority: isCurrent ? 116 : 64,
      });
    }

    if (bot.links.community) {
      items.push({
        id: `action-community-${bot.id}`,
        group: 'Actions',
        title: `${bot.name} Community`,
        subtitle: `Join the ${bot.name} Discord server`,
        keywords: `${bot.id} ${bot.name} community discord server support join`,
        botId: bot.id,
        kind: 'external',
        url: bot.links.community,
        priority: isCurrent ? 124 : 74,
      });
    }

    if (bot.links.website) {
      items.push({
        id: `action-website-${bot.id}`,
        group: 'Actions',
        title: `${bot.name} Website`,
        subtitle: `Open external website for ${bot.name}`,
        keywords: `${bot.id} ${bot.name} website homepage external link`,
        botId: bot.id,
        kind: 'external',
        url: bot.links.website,
        priority: isCurrent ? 118 : 66,
      });
    }

    if (bot.links.docs) {
      items.push({
        id: `action-ext-docs-${bot.id}`,
        group: 'Actions',
        title: `${bot.name} External Docs`,
        subtitle: `Open external documentation for ${bot.name}`,
        keywords: `${bot.id} ${bot.name} external docs documentation guide link`,
        botId: bot.id,
        kind: 'external',
        url: bot.links.docs,
        priority: isCurrent ? 114 : 62,
      });
    }

    if (bot.links.status) {
      items.push({
        id: `action-status-${bot.id}`,
        group: 'Actions',
        title: `${bot.name} Status`,
        subtitle: `Check uptime and status for ${bot.name}`,
        keywords: `${bot.id} ${bot.name} status uptime health monitor`,
        botId: bot.id,
        kind: 'external',
        url: bot.links.status,
        priority: isCurrent ? 112 : 60,
      });
    }

    items.push({
      id: `action-copy-link-${bot.id}`,
      group: 'Actions',
      title: `Copy ${bot.name} page link`,
      subtitle: formatBotPath(bot.id),
      keywords: `${bot.id} ${bot.name} copy share link url page`,
      botId: bot.id,
      kind: 'copy',
      copyText:
        typeof window !== 'undefined'
          ? `${window.location.origin}${formatBotPath(bot.id)}`
          : formatBotPath(bot.id),
      priority: isCurrent ? 110 : 54,
    });

    if (bot.permissions?.integer) {
      items.push({
        id: `action-copy-perms-${bot.id}`,
        group: 'Actions',
        title: `Copy ${bot.name} permission integer`,
        subtitle: bot.permissions.integer,
        keywords: `${bot.id} ${bot.name} copy permission integer bitfield ${bot.permissions.integer}`,
        botId: bot.id,
        kind: 'copy',
        copyText: bot.permissions.integer,
        priority: isCurrent ? 106 : 50,
      });
    }

    if (bot.prefix.trim()) {
      items.push({
        id: `action-copy-prefix-${bot.id}`,
        group: 'Actions',
        title: `Copy ${bot.name} prefix`,
        subtitle: `Prefix: ${bot.prefix.trim()}`,
        keywords: `${bot.id} ${bot.name} copy prefix ${bot.prefix.trim()}`,
        botId: bot.id,
        kind: 'copy',
        copyText: bot.prefix.trim(),
        priority: isCurrent ? 102 : 46,
      });
    }

    // Docs
    items.push({
      id: `doc-terms-${bot.id}`,
      group: 'Docs',
      title: `${bot.name} — Terms of Service`,
      subtitle: `Policy document · /bots/${bot.id}/terms`,
      keywords: `${bot.id} ${bot.name} terms tos legal policy rules`,
      botId: bot.id,
      kind: 'navigate',
      path: formatBotDocPath(bot.id, 'terms'),
      priority: isCurrent ? 110 : 60,
    });

    items.push({
      id: `doc-privacy-${bot.id}`,
      group: 'Docs',
      title: `${bot.name} — Privacy Policy`,
      subtitle: `Policy document · /bots/${bot.id}/privacy`,
      keywords: `${bot.id} ${bot.name} privacy data storage retention policy legal`,
      botId: bot.id,
      kind: 'navigate',
      path: formatBotDocPath(bot.id, 'privacy'),
      priority: isCurrent ? 109 : 59,
    });

    if (bot.readmeMarkdown) {
      items.push({
        id: `doc-readme-${bot.id}`,
        group: 'Docs',
        title: `${bot.name} — README`,
        subtitle: `Documentation · /bots/${bot.id}/readme`,
        keywords: `${bot.id} ${bot.name} readme documentation guide setup overview`,
        botId: bot.id,
        kind: 'navigate',
        path: formatBotDocPath(bot.id, 'readme'),
        priority: isCurrent ? 108 : 58,
      });
    }

    // Decoded Permissions
    if (permResult?.valid) {
      for (const perm of permResult.permissions) {
        items.push({
          id: `perm-${bot.id}-${perm.flag}`,
          group: 'Permissions',
          title: `${perm.label}`,
          subtitle: `${bot.name} · ${perm.category} · bit ${perm.bit}${perm.elevated ? ' · Elevated' : ''}`,
          keywords: `${bot.id} ${bot.name} permission perm ${perm.label} ${perm.flag} ${perm.category} ${perm.description} bit ${perm.bit} ${perm.elevated ? 'elevated' : ''}`,
          botId: bot.id,
          kind: 'navigate',
          path: formatBotPath(bot.id),
          hash: '#permissions',
          priority: isCurrent ? 68 : 42,
        });
      }
    }

    // Highlights & Integrations & FAQ
    for (const highlight of bot.highlights) {
      items.push({
        id: `feat-${bot.id}-${highlight.title}`,
        group: 'Features',
        title: highlight.title,
        subtitle: `${bot.name} · ${highlight.description}`,
        keywords: `${bot.id} ${bot.name} feature capability highlight ${highlight.title} ${highlight.description}`,
        botId: bot.id,
        kind: 'navigate',
        path: formatBotPath(bot.id),
        priority: isCurrent ? 62 : 36,
      });
    }

    if (bot.integrations) {
      for (const integration of bot.integrations) {
        items.push({
          id: `int-${bot.id}-${integration.name}`,
          group: 'Features',
          title: integration.name,
          subtitle: `${bot.name} · Integration · ${integration.description}`,
          keywords: `${bot.id} ${bot.name} integration ${integration.name} ${integration.description}`,
          botId: bot.id,
          kind: 'navigate',
          path: formatBotPath(bot.id),
          priority: isCurrent ? 60 : 34,
        });
      }
    }

    if (bot.faq) {
      for (const entry of bot.faq) {
        items.push({
          id: `faq-${bot.id}-${entry.question}`,
          group: 'Features',
          title: entry.question,
          subtitle: `${bot.name} · FAQ · ${entry.answer}`,
          keywords: `${bot.id} ${bot.name} faq question ${entry.question} ${entry.answer}`,
          botId: bot.id,
          kind: 'navigate',
          path: formatBotPath(bot.id),
          priority: isCurrent ? 56 : 30,
        });
      }
    }

    // Commands
    for (const cmd of bot.commands) {
      items.push({
        id: `cmd-${cmd.id}`,
        group: 'Commands',
        title: cmd.name,
        subtitle: `${bot.name} · ${cmd.category}${cmd.prefix ? ` · ${cmd.prefix}` : ''} — ${cmd.description}`,
        keywords: `${bot.id} ${bot.name} command slash prefix ${cmd.name} ${cmd.prefix} ${cmd.category} ${cmd.scope} ${cmd.description}`,
        botId: bot.id,
        kind: 'command',
        path: formatBotPath(bot.id),
        hash: '#commands',
        commandId: cmd.id,
        copyText: cmd.name,
        prefixText: cmd.prefix || undefined,
        priority: isCurrent ? 74 : 48,
      });
    }
  }

  // Global Actions
  items.push({
    id: 'action-global-discord',
    group: 'Actions',
    title: `Discord — ${DEVELOPER_PROFILE.handle}`,
    subtitle: 'Open developer Discord profile',
    keywords: 'discord contact developer profile message handle owner',
    kind: 'external',
    url: DEVELOPER_PROFILE.discordUrl,
    priority: 72,
  });

  items.push({
    id: 'action-global-support',
    group: 'Actions',
    title: 'Support development',
    subtitle: 'Buy Me a Coffee — optional support',
    keywords: 'support donate coffee buy me a coffee tip sponsor help',
    kind: 'external',
    url: DEVELOPER_PROFILE.coffeeUrl,
    priority: 70,
  });

  items.push({
    id: 'action-copy-current-url',
    group: 'Actions',
    title: 'Copy current page link',
    subtitle: 'Copy URL to clipboard',
    keywords: 'copy share current page url link clipboard',
    kind: 'copy',
    copyText: typeof window !== 'undefined' ? window.location.href : '/',
    priority: 62,
  });

  // Appearance & Workspace Actions
  for (const theme of THEME_OPTIONS) {
    items.push({
      id: `theme-${theme.id}`,
      group: 'Appearance',
      title: `Theme: ${theme.label}`,
      subtitle: prefs.theme === theme.id ? 'Currently active' : 'Switch color theme',
      keywords: `theme color mode dark light appearance ${theme.id} ${theme.label} ${theme.isLight ? 'bright' : 'night'}`,
      kind: 'theme',
      theme: theme.id,
      isActive: prefs.theme === theme.id,
      priority: 26,
    });
  }

  for (const accent of ACCENT_OPTIONS) {
    items.push({
      id: `accent-${accent.id}`,
      group: 'Appearance',
      title: `Accent: ${accent.label}`,
      subtitle: prefs.accent === accent.id ? 'Currently active' : 'Switch accent color',
      keywords: `accent color highlight theme appearance ${accent.id} ${accent.label}`,
      kind: 'accent',
      accent: accent.id,
      isActive: prefs.accent === accent.id,
      priority: 24,
    });
  }

  for (const mode of ['cozy', 'compact'] as DensityMode[]) {
    items.push({
      id: `density-${mode}`,
      group: 'Appearance',
      title: `Density: ${mode[0].toUpperCase()}${mode.slice(1)}`,
      subtitle: prefs.density === mode ? 'Currently active' : 'Adjust spacing and padding',
      keywords: `density spacing layout padding cozy compact ${mode}`,
      kind: 'density',
      density: mode,
      isActive: prefs.density === mode,
      priority: 20,
    });
  }

  items.push({
    id: 'view-grid',
    group: 'Appearance',
    title: 'Commands view: Cards',
    subtitle: prefs.commandView === 'grid' ? 'Currently active' : 'Show commands as cards',
    keywords: 'commands view layout cards grid',
    kind: 'command-view',
    commandView: 'grid',
    isActive: prefs.commandView === 'grid',
    priority: 18,
  });

  items.push({
    id: 'view-table',
    group: 'Appearance',
    title: 'Commands view: Table',
    subtitle: prefs.commandView === 'table' ? 'Currently active' : 'Show commands as a table',
    keywords: 'commands view layout table list rows',
    kind: 'command-view',
    commandView: 'table',
    isActive: prefs.commandView === 'table',
    priority: 18,
  });

  items.push({
    id: 'toggle-sidebar',
    group: 'Appearance',
    title: prefs.sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar',
    subtitle: 'Toggle navigation rail visibility',
    keywords: 'sidebar navigation rail toggle collapse expand hide show',
    kind: 'toggle-sidebar',
    priority: 16,
  });

  return items;
}

function matchesScope(item: PaletteItem, scope: SearchScope, activeBotId: string | null): boolean {
  switch (scope) {
    case 'all':
      return true;
    case 'current':
      return Boolean(activeBotId) && item.botId === activeBotId;
    case 'actions':
      return item.group === 'Actions';
    case 'commands':
      return item.group === 'Commands';
    case 'permissions':
      return item.group === 'Permissions' || item.id.startsWith('nav-bot-perms-');
    case 'docs':
      return item.group === 'Docs';
    case 'features':
      return item.group === 'Features';
    case 'appearance':
      return item.group === 'Appearance';
  }
}

function scoreItem(item: PaletteItem, tokens: readonly string[], fullQuery: string, activeBotId: string | null): number {
  const title = item.title.toLowerCase();
  const prefix = (item.prefixText ?? '').toLowerCase();
  const keywords = item.keywords.toLowerCase();
  const subtitle = item.subtitle.toLowerCase();
  const combined = `${title} ${prefix} ${subtitle} ${keywords}`;

  // Every query token must match somewhere in the item
  for (const token of tokens) {
    if (!combined.includes(token)) return -1;
  }

  let score = item.priority ?? 0;

  // Boost matches belonging to the currently open bot when searching globally
  if (activeBotId && item.botId === activeBotId) {
    score += 45;
  }

  if (title === fullQuery || prefix === fullQuery) {
    score += 180;
  } else if (title.startsWith(fullQuery) || (prefix && prefix.startsWith(fullQuery))) {
    score += 120;
  } else if (title.includes(fullQuery) || (prefix && prefix.includes(fullQuery))) {
    score += 75;
  } else if (subtitle.includes(fullQuery)) {
    score += 35;
  } else {
    score += 15;
  }

  // Slightly reward shorter exact command/permission titles
  score -= Math.min(20, Math.floor(title.length / 4));
  return score;
}

export function searchPalette({
  items,
  query,
  scope,
  activeBotId,
  limit = 28,
}: SearchPaletteOptions): PaletteItem[] {
  const scoped = items.filter((item) => matchesScope(item, scope, activeBotId));
  const cleanQuery = query.trim().toLowerCase();

  if (!cleanQuery) {
    if (scope === 'all') {
      // Curated context-aware empty state: active bot first, then quick actions, pages, docs, commands, themes
      const thisBot = scoped.filter((i) => i.group === 'This bot');
      const actions = activeBotId
        ? scoped
            .filter((i) => i.group === 'Actions' && (i.botId === activeBotId || !i.botId))
            .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
            .slice(0, 6)
        : scoped
            .filter((i) => i.group === 'Actions' && (i.kind === 'external' || i.id === 'action-copy-current-url'))
            .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
            .slice(0, 5);
      const pages = scoped.filter((i) => i.group === 'Pages');
      const docs = activeBotId
        ? scoped.filter((i) => i.group === 'Docs' && i.botId === activeBotId)
        : scoped.filter((i) => i.group === 'Docs').slice(0, 4);
      const commands = (
        activeBotId ? scoped.filter((i) => i.group === 'Commands' && i.botId === activeBotId) : scoped.filter((i) => i.group === 'Commands')
      ).slice(0, 5);
      const appearance = scoped.filter((i) => i.group === 'Appearance' && (i.kind === 'theme' || i.kind === 'density')).slice(0, 4);
      return [...thisBot, ...actions, ...pages, ...docs, ...commands, ...appearance];
    }

    return [...scoped]
      .sort((a, b) => {
        const aBoost = activeBotId && a.botId === activeBotId ? 100 : 0;
        const bBoost = activeBotId && b.botId === activeBotId ? 100 : 0;
        return (b.priority ?? 0) + bBoost - ((a.priority ?? 0) + aBoost);
      })
      .slice(0, limit);
  }

  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: PaletteItem; score: number }> = [];

  for (const item of scoped) {
    const score = scoreItem(item, tokens, cleanQuery, activeBotId);
    if (score >= 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, limit).map((entry) => entry.item);
}

export const GROUP_ORDER: readonly PaletteGroup[] = [
  'This bot',
  'Actions',
  'Pages',
  'Commands',
  'Permissions',
  'Features',
  'Docs',
  'Appearance',
];

export function groupPaletteResults(
  results: readonly PaletteItem[],
): Array<{ group: PaletteGroup; items: PaletteItem[] }> {
  return GROUP_ORDER.map((group) => ({
    group,
    items: results.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);
}
