import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BotRecord } from '../data/botTypes';
import { buildPaletteIndex, groupPaletteResults, searchPalette } from './paletteSearch';
import { DEFAULT_PREFERENCES } from './preferences';

const SAMPLE_BOTS: BotRecord[] = [
  {
    id: 'alpha',
    name: 'Alpha',
    role: 'AI Bot',
    version: '1.0.0',
    tagline: 'Smart helper with voice.',
    prefix: 'ap',
    updatedAt: '2026-12-22',
    updatedLabel: 'Today',
    accent: 'indigo',
    links: {
      invite: 'https://discord.com/oauth2/authorize?client_id=1',
      support: 'https://buymeacoffee.com/L3gEnd',
      community: 'https://discord.gg/alpha',
      developer: 'https://discord.com/users/1',
    },
    highlights: [{ title: 'Voice Synthesis', description: 'Speaks replies aloud.' }],
    reactions: [],
    commands: [
      { id: 'alpha-help', bot: 'alpha', name: '/help', prefix: 'ap help', category: 'General', scope: 'Global', description: 'Show Alpha help.' },
      { id: 'alpha-chat', bot: 'alpha', name: '/chat', prefix: 'ap chat', category: 'AI', scope: 'Channel', description: 'Talk to Alpha.' },
    ],
    permissions: { integer: '412317248576', scopes: ['bot'], intents: ['Message Content'] },
    termsHtml: '',
    privacyHtml: '',
    readmeMarkdown: '# Alpha',
  },
  {
    id: 'beta',
    name: 'Beta',
    role: 'Community Bot',
    version: '1.0.0',
    tagline: 'Leveling and moderation tools.',
    prefix: 'bt',
    updatedAt: '2026-12-22',
    updatedLabel: 'Today',
    accent: 'sky',
    links: {
      invite: 'https://discord.com/oauth2/authorize?client_id=2',
      support: 'https://buymeacoffee.com/L3gEnd',
      community: 'https://discord.gg/beta',
      developer: 'https://discord.com/users/1',
    },
    highlights: [{ title: 'YouTube Alerts', description: 'Real-time upload alerts.' }],
    reactions: [],
    commands: [
      { id: 'beta-help', bot: 'beta', name: '/help', prefix: 'bt help', category: 'General', scope: 'Global', description: 'Show Beta help.' },
      { id: 'beta-rank', bot: 'beta', name: '/rank', prefix: 'bt rank', category: 'Leveling', scope: 'Server', description: 'View XP rank card.' },
    ],
    permissions: { integer: '1374658489568', scopes: ['bot'], intents: ['Server Members'] },
    termsHtml: '',
    privacyHtml: '',
    readmeMarkdown: '# Beta',
  },
];

describe('paletteSearch context-aware ranking', () => {
  it('boosts the currently viewed bot above other bots for shared commands', () => {
    const items = buildPaletteIndex(SAMPLE_BOTS, DEFAULT_PREFERENCES, 'beta');
    const results = searchPalette({
      items,
      query: '/help',
      scope: 'all',
      activeBotId: 'beta',
    });

    assert.ok(results.length >= 2);
    assert.equal(results[0].id, 'cmd-beta-help');
    assert.equal(results[1].id, 'cmd-alpha-help');
  });

  it('matches prefix commands, decoded permissions, features, and appearance controls', () => {
    const items = buildPaletteIndex(SAMPLE_BOTS, DEFAULT_PREFERENCES, null);

    const prefixHit = searchPalette({ items, query: 'bt rank', scope: 'all', activeBotId: null });
    assert.equal(prefixHit[0]?.id, 'cmd-beta-rank');

    const permHit = searchPalette({ items, query: 'timeout members', scope: 'permissions', activeBotId: null });
    assert.ok(permHit.some((r) => r.botId === 'beta' && r.hash === '#permissions'));

    const featHit = searchPalette({ items, query: 'youtube alerts', scope: 'features', activeBotId: null });
    assert.ok(featHit.some((r) => r.botId === 'beta' && r.title === 'YouTube Alerts'));

    const themeHit = searchPalette({ items, query: 'paper', scope: 'appearance', activeBotId: null });
    assert.ok(themeHit.some((r) => r.kind === 'theme' && r.theme === 'paper'));
  });

  it('scopes cleanly to the active bot and groups results without empty sections', () => {
    const items = buildPaletteIndex(SAMPLE_BOTS, DEFAULT_PREFERENCES, 'alpha');
    const scoped = searchPalette({ items, query: '', scope: 'current', activeBotId: 'alpha' });
    assert.ok(scoped.length > 0);
    assert.ok(scoped.every((item) => item.botId === 'alpha'));

    const grouped = groupPaletteResults(scoped);
    assert.ok(grouped.every((section) => section.items.length > 0));
    assert.equal(grouped[0].group, 'This bot');
  });

  it('indexes invite, community, support, and copy actions under Actions scope', () => {
    const items = buildPaletteIndex(SAMPLE_BOTS, DEFAULT_PREFERENCES, 'beta');
    const inviteHit = searchPalette({ items, query: 'invite', scope: 'actions', activeBotId: 'beta' });
    assert.equal(inviteHit[0]?.id, 'action-invite-beta');
    assert.equal(inviteHit[0]?.kind, 'external');

    const permCopy = searchPalette({ items, query: 'permission integer', scope: 'actions', activeBotId: 'beta' });
    assert.equal(permCopy[0]?.id, 'action-copy-perms-beta');
    assert.equal(permCopy[0]?.kind, 'copy');

    const emptyContext = searchPalette({ items, query: '', scope: 'all', activeBotId: 'beta' });
    assert.ok(emptyContext.some((item) => item.group === 'Actions' && item.id === 'action-invite-beta'));
    assert.ok(emptyContext.some((item) => item.group === 'Actions' && item.id === 'action-community-beta'));
  });
});
