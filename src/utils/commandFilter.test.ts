import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { BotMetaJson, DEVELOPER_PROFILE } from '../data/botTypes';
import { buildBotRegistry, formatUpdatedAt } from './botParser';
import {
  filterCommands,
  formatLegalHash,
  getCategoriesForBot,
  getCategoryCounts,
  parseLegalHash,
} from './commandFilter';
import { parseSafeHtml, parseSafeMarkdown, SafeElementNode, SafeHtmlNode, sanitizeSafeUrl } from './sanitizeHtml';

function loadDiskBotSources() {
  const botsDir = path.resolve(process.cwd(), 'src/data/bots');
  const metaModules: Record<string, BotMetaJson> = {};
  const readmeModules: Record<string, string> = {};
  const termsModules: Record<string, string> = {};
  const privacyModules: Record<string, string> = {};

  for (const entry of fs.readdirSync(botsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const id = entry.name;
    const dir = path.join(botsDir, id);
    const metaPath = path.join(dir, 'meta.json');
    if (fs.existsSync(metaPath)) {
      metaModules[`./bots/${id}/meta.json`] = JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as BotMetaJson;
    }
    const readmePath = path.join(dir, 'README.md');
    if (fs.existsSync(readmePath)) {
      readmeModules[`./bots/${id}/README.md`] = fs.readFileSync(readmePath, 'utf-8');
    }
    const termsPath = path.join(dir, 'terms.html');
    if (fs.existsSync(termsPath)) {
      termsModules[`./bots/${id}/terms.html`] = fs.readFileSync(termsPath, 'utf-8');
    }
    const privacyPath = path.join(dir, 'privacy.html');
    if (fs.existsSync(privacyPath)) {
      privacyModules[`./bots/${id}/privacy.html`] = fs.readFileSync(privacyPath, 'utf-8');
    }
  }

  return { metaModules, readmeModules, termsModules, privacyModules };
}

function collectTagsAndAttrs(nodes: SafeHtmlNode[]): { tags: string[]; attrs: Record<string, string>[]; text: string } {
  const tags: string[] = [];
  const attrs: Record<string, string>[] = [];
  let text = '';

  const walk = (list: SafeHtmlNode[]) => {
    for (const node of list) {
      if (node.type === 'text') {
        text += node.value;
      } else {
        const el = node as SafeElementNode;
        tags.push(el.tag);
        attrs.push(el.attrs);
        walk(el.children);
      }
    }
  };
  walk(nodes);
  return { tags, attrs, text };
}

const BOTS = buildBotRegistry(loadDiskBotSources());
const BOT_COMMANDS = BOTS.flatMap((b) => b.commands);
const BOT_MAP = Object.fromEntries(BOTS.map((b) => [b.id, b]));

describe('dynamic bot folder loader', () => {
  it('loads luca and syntra folders from disk in order with complete metadata and docs', () => {
    assert.deepEqual(
      BOTS.map((b) => b.id),
      ['luca', 'syntra'],
    );
    assert.equal(BOT_MAP.luca.updatedLabel, 'December 18, 2026');
    assert.equal(formatUpdatedAt('2026-12-18'), 'December 18, 2026');
    assert.ok(BOT_MAP.luca.readmeMarkdown.includes('# Luca'));
    assert.ok(BOT_MAP.syntra.readmeMarkdown.includes('# §YNTRA'));
    assert.ok(BOT_MAP.luca.pillars.length === 4);
    assert.ok(BOT_MAP.luca.reactions.length === 3);
    assert.ok(BOT_MAP.syntra.modules.length === 7);
    assert.equal(BOT_MAP.syntra.links.serverInvite, 'https://discord.gg/ytB2JQSY');
    assert.equal(BOT_MAP.luca.links.serverInvite, undefined);
  });

  it('automatically supports future minimal bot folders without optional UI fields', () => {
    const registry = buildBotRegistry({
      metaModules: {
        './bots/nova/meta.json': {
          id: 'nova',
          name: 'Nova',
          tagline: 'Lightweight moderation utility.',
          prefix: 'nv ',
          role: 'Community Utility',
          version: '0.1.0',
          updatedAt: '2027-01-10',
          highlights: ['Auto-moderation filters', 'Fast slash commands'],
          links: {
            support: 'javascript:alert(1)',
            invite: 'https://discord.com/oauth2/authorize',
          },
          commands: [
            {
              name: '/status',
              category: 'Utility',
              scope: 'All Members',
              description: 'Check uptime.',
            },
          ],
        },
      },
      readmeModules: { './bots/nova/README.md': '# Nova\n\nMinimal bot README.' },
      termsModules: { './bots/nova/terms.html': '<p>Nova terms.</p>' },
      privacyModules: { './bots/nova/privacy.html': '<p>Nova privacy.</p>' },
    });

    assert.equal(registry.length, 1);
    assert.equal(registry[0].id, 'nova');
    assert.equal(registry[0].commands[0].prefix, 'nv status');
    assert.equal(registry[0].links.support, undefined);
    assert.equal(registry[0].links.invite, 'https://discord.com/oauth2/authorize');
  });
});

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
    assert.equal(paranoiaMatches[0].slash, '/paranoia [@member] [rating]');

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

describe('HTML & Markdown sanitization safeguards', () => {
  it('blocks dangerous schemes, strips scripts/handlers/styles, and hardens external links', () => {
    assert.equal(sanitizeSafeUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeSafeUrl('&#106;avascript:alert(1)'), null);
    assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), null);
    assert.equal(sanitizeSafeUrl('vbscript:msgbox(1)'), null);
    assert.equal(sanitizeSafeUrl('https://discord.gg/ytB2JQSY'), 'https://discord.gg/ytB2JQSY');
    assert.equal(sanitizeSafeUrl('#section-1'), '#section-1');

    const malicious =
      '<p onclick="evil()" style="color:red">Safe text</p>' +
      '<script>alert("xss")</script>' +
      '<iframe src="https://evil.example">hidden</iframe>' +
      '<svg onload="alert(1)"><circle/></svg>' +
      '<a href="javascript:alert(1)" onmouseover="x()">Bad Link</a>' +
      '<a href="https://discord.com/users/882310881793437737">Discord</a>';

    const result = collectTagsAndAttrs(parseSafeHtml(malicious));
    assert.ok(!result.tags.includes('script'));
    assert.ok(!result.tags.includes('iframe'));
    assert.ok(!result.tags.includes('svg'));
    assert.ok(!result.text.includes('alert("xss")'));
    assert.ok(!result.text.includes('hidden'));
    assert.ok(result.text.includes('Safe text'));
    assert.ok(result.attrs.every((a) => !('onclick' in a) && !('style' in a) && !('onmouseover' in a)));

    const linkAttrs = result.attrs.filter((a) => 'href' in a);
    assert.equal(linkAttrs.length, 1);
    assert.equal(linkAttrs[0].href, 'https://discord.com/users/882310881793437737');
    assert.equal(linkAttrs[0].rel, 'noopener noreferrer');
  });

  it('safely parses Markdown without interpreting raw HTML or javascript links', () => {
    const md = '# Title\n\nParagraph with [bad](javascript:alert(1)) and [good](https://buymeacoffee.com/L3gEnd) and `<script>`.';
    const result = collectTagsAndAttrs(parseSafeMarkdown(md));
    assert.ok(result.tags.includes('h1'));
    assert.ok(!result.tags.includes('script'));
    const linkAttrs = result.attrs.filter((a) => 'href' in a);
    assert.equal(linkAttrs.length, 1);
    assert.equal(linkAttrs[0].href, 'https://buymeacoffee.com/L3gEnd');
  });
});

describe('legal route hashing and privacy safeguards', () => {
  it('parses and formats dynamic legal and README hashes cleanly', () => {
    assert.deepEqual(parseLegalHash('#luca-terms', ['luca', 'syntra']), { botId: 'luca', docType: 'terms' });
    assert.deepEqual(parseLegalHash('#SYNTRA-PRIVACY', ['luca', 'syntra']), { botId: 'syntra', docType: 'privacy' });
    assert.deepEqual(parseLegalHash('#nova-readme', ['luca', 'syntra', 'nova']), { botId: 'nova', docType: 'readme' });
    assert.equal(parseLegalHash('#unknown-terms', ['luca', 'syntra']), null);
    assert.equal(parseLegalHash('#commands'), null);
    assert.equal(formatLegalHash({ botId: 'syntra', docType: 'terms' }), '#syntra-terms');
  });

  it('preserves strict privacy rules across every seeded bot file', () => {
    const botsDir = path.resolve(process.cwd(), 'src/data/bots');
    for (const botId of ['luca', 'syntra']) {
      for (const file of ['meta.json', 'README.md', 'terms.html', 'privacy.html']) {
        const content = fs.readFileSync(path.join(botsDir, botId, file), 'utf-8');
        assert.ok(!/github\.com/i.test(content), `Found GitHub link in ${botId}/${file}`);
        assert.ok(!/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(content), `Found email in ${botId}/${file}`);
        assert.ok(!/bishwajeet/i.test(content), `Found personal name in ${botId}/${file}`);
      }
    }
    assert.equal(DEVELOPER_PROFILE.discordUrl, 'https://discord.com/users/882310881793437737');
    assert.equal(DEVELOPER_PROFILE.coffeeUrl, 'https://buymeacoffee.com/L3gEnd');
  });
});
