import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BotRecord } from '../data/botTypes';
import {
  formatBotDocPath,
  formatBotPath,
  formatBotSectionHash,
  formatRouteTitle,
  getBotSwitchTarget,
  isPlainLeftClick,
  parseAppRoute,
  parseBotSectionHash,
  resolveLegacyHashRedirect,
} from './router';

const MOCK_BOTS: BotRecord[] = [
  {
    id: 'luca',
    name: 'Luca',
    accent: 'indigo',
    tagline: 'AI assistant bot.',
    prefix: 'la ',
    role: 'AI Companion',
    version: '1.0.0',
    updatedAt: '2026-12-21T00:00:00Z',
    updatedLabel: 'December 21, 2026',
    links: {
      developer: 'https://discord.com/users/882310881793437737',
      support: 'https://buymeacoffee.com/L3gEnd',
    },
    highlights: [],
    reactions: [],
    commands: [],
    readmeMarkdown: '',
    termsHtml: '',
    privacyHtml: '',
  },
  {
    id: 'syntra',
    name: '§YNTRA',
    accent: 'sky',
    tagline: 'Community utility bot.',
    prefix: 'fs ',
    role: 'Community Bot',
    version: '1.0.0',
    updatedAt: '2026-12-21T00:00:00Z',
    updatedLabel: 'December 21, 2026',
    links: {
      developer: 'https://discord.com/users/882310881793437737',
      support: 'https://buymeacoffee.com/L3gEnd',
    },
    highlights: [],
    reactions: [],
    commands: [],
    readmeMarkdown: '',
    termsHtml: '',
    privacyHtml: '',
  },
];

describe('path-based app router', () => {
  it('parses home, bot detail, doc, and OAuth2 callback routes cleanly', () => {
    assert.deepEqual(parseAppRoute({ pathname: '/', search: '', hash: '' }), { page: 'home' });
    assert.deepEqual(parseAppRoute({ pathname: '/', search: '', hash: '#commands' }), { page: 'home' });

    assert.deepEqual(parseAppRoute({ pathname: '/bots/luca', search: '', hash: '' }), {
      page: 'bot',
      botId: 'luca',
    });
    assert.deepEqual(parseAppRoute({ pathname: '/bots/SYNTRA/', search: '', hash: '#commands' }), {
      page: 'bot',
      botId: 'syntra',
    });

    assert.deepEqual(parseAppRoute({ pathname: '/bots/luca/terms', search: '', hash: '' }), {
      page: 'doc',
      botId: 'luca',
      docType: 'terms',
    });
    assert.deepEqual(parseAppRoute({ pathname: '/bots/syntra/privacy/', search: '', hash: '' }), {
      page: 'doc',
      botId: 'syntra',
      docType: 'privacy',
    });
    assert.deepEqual(parseAppRoute({ pathname: '/bots/luca/README', search: '', hash: '' }), {
      page: 'doc',
      botId: 'luca',
      docType: 'readme',
    });

    assert.deepEqual(
      parseAppRoute({ pathname: '/bots/luca/callback', search: '?guild_id=123456789012345678', hash: '' }),
      {
        page: 'callback',
        callback: {
          botId: 'luca',
          status: 'success',
          error: null,
          errorDescription: null,
          guildId: '123456789012345678',
        },
      },
    );

    // Invalid bot IDs or extra unknown path segments fall back to home safely
    assert.deepEqual(parseAppRoute({ pathname: '/bots/bad_id', search: '', hash: '' }), { page: 'home' });
    assert.deepEqual(parseAppRoute({ pathname: '/bots/luca/unknown', search: '', hash: '' }), { page: 'home' });
  });

  it('resolves legacy hash URLs to clean paths only for valid bots', () => {
    const validIds = ['luca', 'syntra'];

    assert.equal(resolveLegacyHashRedirect('#luca-terms', validIds), '/bots/luca/terms');
    assert.equal(resolveLegacyHashRedirect('#SYNTRA-PRIVACY', validIds), '/bots/syntra/privacy');
    assert.equal(resolveLegacyHashRedirect('#luca-readme', validIds), '/bots/luca/readme');
    assert.equal(resolveLegacyHashRedirect('#syntra-showcase', validIds), '/bots/syntra');
    assert.equal(resolveLegacyHashRedirect('#LUCA-showcase/', validIds), '/bots/luca');

    // Unknown bots, home anchors, and callback hashes are ignored
    assert.equal(resolveLegacyHashRedirect('#unknown-terms', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#unknown-showcase', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#bots', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#commands', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#support', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#top', validIds), null);
    assert.equal(resolveLegacyHashRedirect('#luca-callback?guild_id=123456789012345678', validIds), null);
  });

  it('formats paths, document titles, and plain left clicks accurately', () => {
    assert.equal(formatBotPath('luca'), '/bots/luca');
    assert.equal(formatBotDocPath('syntra', 'privacy'), '/bots/syntra/privacy');

    assert.equal(formatRouteTitle({ page: 'home' }, MOCK_BOTS), 'L3gEnd — Indie Discord Bot Developer');
    assert.equal(formatRouteTitle({ page: 'bot', botId: 'luca' }, MOCK_BOTS), 'Luca — L3gEnd');
    assert.equal(formatRouteTitle({ page: 'bot', botId: 'missing' }, MOCK_BOTS), 'Bot Not Found — L3gEnd');
    assert.equal(
      formatRouteTitle({ page: 'doc', botId: 'syntra', docType: 'terms' }, MOCK_BOTS),
      '§YNTRA · Terms of Service — L3gEnd',
    );
    assert.equal(
      formatRouteTitle({ page: 'doc', botId: 'missing', docType: 'privacy' }, MOCK_BOTS),
      'Document Not Found — L3gEnd',
    );
    assert.equal(
      formatRouteTitle(
        {
          page: 'callback',
          callback: { botId: 'luca', status: 'error', error: 'access_denied', errorDescription: null, guildId: null },
        },
        MOCK_BOTS,
      ),
      'Luca · Authorization Cancelled — L3gEnd',
    );

    assert.equal(isPlainLeftClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }), true);
    assert.equal(isPlainLeftClick({ button: 1, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }), false);
    assert.equal(isPlainLeftClick({ button: 0, metaKey: true, ctrlKey: false, shiftKey: false, altKey: false }), false);
    assert.equal(isPlainLeftClick({ button: 0, metaKey: false, ctrlKey: true, shiftKey: false, altKey: false }), false);
    assert.equal(isPlainLeftClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: true, altKey: false }), false);
    assert.equal(isPlainLeftClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: true }), false);
  });

  it('parses bot section hashes and preserves section when switching bots', () => {
    assert.equal(parseBotSectionHash(''), 'overview');
    assert.equal(parseBotSectionHash('#overview'), 'overview');
    assert.equal(parseBotSectionHash('#commands'), 'commands');
    assert.equal(parseBotSectionHash('#permissions'), 'permissions');
    assert.equal(parseBotSectionHash('#specs'), 'permissions');
    assert.equal(parseBotSectionHash('#docs'), 'docs');

    assert.equal(formatBotSectionHash('overview'), '');
    assert.equal(formatBotSectionHash('commands'), '#commands');
    assert.equal(formatBotSectionHash('permissions'), '#permissions');
    assert.equal(formatBotSectionHash('docs'), '#docs');

    assert.deepEqual(
      getBotSwitchTarget('syntra', { page: 'bot', botId: 'luca' }, '#permissions'),
      { path: '/bots/syntra', hash: '#permissions' },
    );
    assert.deepEqual(
      getBotSwitchTarget('luca', { page: 'bot', botId: 'syntra' }, '#commands'),
      { path: '/bots/luca', hash: '#commands' },
    );
    assert.deepEqual(
      getBotSwitchTarget('syntra', { page: 'doc', botId: 'luca', docType: 'privacy' }, ''),
      { path: '/bots/syntra/privacy', hash: '' },
    );
    assert.deepEqual(
      getBotSwitchTarget('syntra', { page: 'doc', botId: 'luca', docType: 'readme' }, '', false),
      { path: '/bots/syntra/terms', hash: '' },
    );
    assert.deepEqual(
      getBotSwitchTarget('luca', { page: 'home' }, '#commands'),
      { path: '/bots/luca', hash: '' },
    );
  });
});
