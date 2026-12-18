import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BOT_COMMANDS, DEVELOPER_PROFILE, LEGAL_DOCUMENTS } from '../data/bots';
import {
  filterCommands,
  formatLegalHash,
  getCategoriesForBot,
  getCategoryCounts,
  parseLegalHash,
} from './commandFilter';

describe('commandFilter helpers', () => {
  it('lists ordered categories for each bot starting with All', () => {
    const lucaCategories = getCategoriesForBot(BOT_COMMANDS, 'luca');
    assert.deepEqual(lucaCategories, ['All', 'General', 'Server & DM Admin', 'AI Channels']);

    const syntraCategories = getCategoriesForBot(BOT_COMMANDS, 'syntra');
    assert.equal(syntraCategories[0], 'All');
    assert.ok(syntraCategories.includes('Leveling'));
    assert.ok(syntraCategories.includes('Server Logging'));
    assert.ok(syntraCategories.includes('Counting'));
    assert.ok(syntraCategories.includes('Birthdays'));
    assert.ok(syntraCategories.includes('YouTube Alerts'));
    assert.ok(syntraCategories.includes('Truth or Dare'));
    assert.ok(syntraCategories.includes('Server Boosts'));
  });

  it('filters commands by bot, category, and prefix/slash/description query', () => {
    const whisperMatches = filterCommands(BOT_COMMANDS, {
      bot: 'luca',
      category: 'AI Channels',
      query: 'la ai whisper',
    });
    assert.equal(whisperMatches.length, 1);
    assert.equal(whisperMatches[0].slash, '/ai whisper <instruction>');

    const paranoiaMatches = filterCommands(BOT_COMMANDS, {
      bot: 'syntra',
      category: 'All',
      query: '50/50',
    });
    assert.equal(paranoiaMatches.length, 1);
    assert.equal(paranoiaMatches[0].id, 'syntra-tod-paranoia');

    const mismatch = filterCommands(BOT_COMMANDS, {
      bot: 'luca',
      category: 'Counting',
      query: '',
    });
    assert.equal(mismatch.length, 0);
  });

  it('computes accurate category counts per bot', () => {
    const lucaCounts = getCategoryCounts(BOT_COMMANDS, 'luca');
    const sumLuca = Object.entries(lucaCounts)
      .filter(([key]) => key !== 'All')
      .reduce((acc, [, n]) => acc + n, 0);
    assert.equal(lucaCounts.All, sumLuca);
    assert.ok(lucaCounts.All >= 12);
  });
});

describe('legal route hashing and privacy safeguards', () => {
  it('parses and formats static legal hashes cleanly', () => {
    assert.deepEqual(parseLegalHash('#luca-terms'), { botId: 'luca', docType: 'terms' });
    assert.deepEqual(parseLegalHash('#SYNTRA-PRIVACY'), { botId: 'syntra', docType: 'privacy' });
    assert.equal(parseLegalHash('#commands'), null);
    assert.equal(formatLegalHash({ botId: 'syntra', docType: 'terms' }), '#syntra-terms');
  });

  it('contains complete legal documents and preserves developer privacy boundaries', () => {
    assert.ok(LEGAL_DOCUMENTS.luca.privacy.sections.some((s) => s.bullets?.some((b) => b.includes('/ai removechannel'))));
    assert.ok(
      LEGAL_DOCUMENTS.syntra.privacy.sections.some((s) => s.bullets?.some((b) => b.includes('Message contents are not archived'))),
    );
    assert.equal(DEVELOPER_PROFILE.discordUrl, 'https://discord.com/users/882310881793437737');
    assert.equal(DEVELOPER_PROFILE.coffeeUrl, 'https://buymeacoffee.com/L3gEnd');
    assert.equal(DEVELOPER_PROFILE.starverseInviteUrl, 'https://discord.gg/ytB2JQSY');
  });
});
