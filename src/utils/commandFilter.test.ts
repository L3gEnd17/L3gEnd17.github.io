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

describe('unified bot data contract loader', () => {
  it('loads luca and syntra conforming to the unified schema', () => {
    assert.deepEqual(
      BOTS.map((b) => b.id),
      ['luca', 'syntra'],
    );

    // Luca has version 1.0.0, ISO UTC timestamp, structured highlights, 3 reactions
    assert.equal(BOT_MAP.luca.version, '1.0.0');
    assert.equal(BOT_MAP.luca.updatedLabel, formatUpdatedAt(BOT_MAP.luca.updatedAt));
    assert.match(BOT_MAP.luca.updatedLabel, /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    assert.equal(formatUpdatedAt('2026-12-19T17:15:22Z'), 'December 19, 2026');
    assert.ok(BOT_MAP.luca.highlights.length > 0);
    assert.ok(BOT_MAP.luca.highlights.every((h) => h.title.length > 0 && h.description.length > 0));
    assert.equal(BOT_MAP.luca.reactions.length, 3);
    assert.equal(BOT_MAP.luca.links.developer, 'https://discord.com/users/882310881793437737');
    assert.equal(BOT_MAP.luca.links.support, 'https://buymeacoffee.com/L3gEnd');
    assert.equal(BOT_MAP.luca.links.community, undefined);

    // §YNTRA has version 1.0.0, community invite, structured highlights, no reactions
    assert.equal(BOT_MAP.syntra.version, '1.0.0');
    assert.equal(BOT_MAP.syntra.updatedLabel, formatUpdatedAt(BOT_MAP.syntra.updatedAt));
    assert.match(BOT_MAP.syntra.updatedLabel, /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    assert.ok(BOT_MAP.syntra.highlights.length > 0);
    assert.ok(BOT_MAP.syntra.highlights.every((h) => h.title.length > 0 && h.description.length > 0));
    assert.equal(BOT_MAP.syntra.reactions.length, 0);
    assert.equal(BOT_MAP.syntra.links.community, 'https://discord.gg/g4KfDM25pM');
  });

  it('gracefully handles future bots with omitted and populated optional fields', () => {
    const registry = buildBotRegistry({
      metaModules: {
        './bots/nova/meta.json': {
          id: 'nova',
          name: 'Nova',
          tagline: 'Lightweight moderation utility.',
          prefix: 'nv ',
          role: 'Community Utility',
          version: null,
          updatedAt: '2027-01-10T00:00:00Z',
          links: {
            developer: 'https://discord.com/users/882310881793437737',
            support: 'https://buymeacoffee.com/L3gEnd',
            invite: 'javascript:alert(1)',
            docs: 'https://docs.example.com',
          },
          highlights: [{ title: 'Auto-Mod', description: 'Clean automated filters.' }],
          commands: [
            {
              name: '/status',
              category: 'General',
              scope: 'Global',
              description: 'Check uptime.',
            },
          ],
          badges: ['Slash Commands'],
          permissions: {
            integer: '274878221376',
            scopes: ['bot', 'applications.commands'],
            intents: ['guilds'],
          },
          stats: [{ label: 'Modules', value: '3' }],
          integrations: [{ name: 'PostgreSQL', description: 'Per-server settings.' }],
          faq: [{ question: 'How do I reset?', answer: 'Run /reset.' }],
          changelog: [{ version: '0.1.0', date: '2027-01-10', summary: 'Initial beta.' }],
          extras: { beta: true },
        },
        './bots/pulse/meta.json': {
          id: 'pulse',
          name: 'Pulse',
          tagline: 'Numeric optional fields check.',
          prefix: '!',
          role: 'Utility',
          version: '1.2.3',
          updatedAt: '2027-01-15',
          links: {
            developer: 'https://discord.com/users/882310881793437737',
            support: 'https://buymeacoffee.com/L3gEnd',
          },
          highlights: [{ title: 'Fast', description: 'Low latency checks.' }],
          commands: [
            {
              name: '/ping',
              category: 'General',
              scope: 'Global',
              description: 'Check latency.',
            },
          ],
          permissions: {
            integer: 274878221376,
            scopes: ['bot', 'applications.commands'],
            intents: ['guilds'],
          },
          stats: [
            { label: 'Commands', value: 42 },
            { label: 'Uptime', value: '99.9%' },
            { label: 'Bad', value: Number.NaN },
          ],
        },
      },
      readmeModules: { './bots/nova/README.md': '# Nova\n\nMinimal bot README.' },
      termsModules: { './bots/nova/terms.html': '<p>Nova terms.</p>' },
      privacyModules: { './bots/nova/privacy.html': '<p>Nova privacy.</p>' },
    });

    assert.equal(registry.length, 2);
    const nova = registry.find((bot) => bot.id === 'nova')!;
    const pulse = registry.find((bot) => bot.id === 'pulse')!;

    assert.equal(nova.version, null);
    assert.equal(nova.updatedLabel, 'January 10, 2027');
    assert.equal(nova.links.invite, undefined);
    assert.equal(nova.links.community, undefined);
    assert.equal(nova.links.docs, 'https://docs.example.com/');
    assert.equal(nova.reactions.length, 0);
    assert.deepEqual(nova.badges, ['Slash Commands']);
    assert.equal(nova.permissions?.integer, '274878221376');
    assert.equal(nova.stats?.[0].label, 'Modules');
    assert.equal(nova.integrations?.[0].name, 'PostgreSQL');
    assert.equal(nova.faq?.[0].question, 'How do I reset?');
    assert.equal(nova.changelog?.[0].version, '0.1.0');
    assert.deepEqual(nova.extras, { beta: true });
    assert.equal(nova.commands[0].prefix, 'nv status');

    assert.equal(pulse.updatedLabel, 'January 15, 2027');
    assert.equal(pulse.permissions?.integer, '274878221376');
    assert.deepEqual(pulse.stats, [
      { label: 'Commands', value: '42' },
      { label: 'Uptime', value: '99.9%' },
    ]);
  });

  it('drops non-canonical plain-string highlights in botParser', () => {
    const registry = buildBotRegistry({
      metaModules: {
        './bots/drift/meta.json': {
          id: 'drift',
          name: 'Drift',
          tagline: 'Invalid highlight test.',
          prefix: '',
          role: 'Test Bot',
          version: null,
          updatedAt: '2027-01-10T00:00:00Z',
          links: {
            developer: 'https://discord.com/users/882310881793437737',
            support: 'https://buymeacoffee.com/L3gEnd',
          },
          highlights: ['Plain string should be ignored' as unknown as { title: string; description: string }],
          commands: [],
        },
      },
      readmeModules: {},
      termsModules: {},
      privacyModules: {},
    });

    assert.equal(registry[0].highlights.length, 0);
  });
});

describe('commandFilter helpers', () => {
  it('lists ordered categories for each bot starting with All', () => {
    assert.deepEqual(getCategoriesForBot(BOT_COMMANDS, 'luca'), ['All', 'General', 'Admin & Setup', 'AI']);

    const syntraCategories = getCategoriesForBot(BOT_COMMANDS, 'syntra');
    assert.equal(syntraCategories[0], 'All');
    assert.ok(syntraCategories.includes('General'));
    assert.ok(syntraCategories.includes('Admin & Setup'));
    assert.ok(syntraCategories.includes('Leveling'));
    assert.ok(syntraCategories.includes('Server Logging'));
    assert.ok(syntraCategories.includes('Counting'));
    assert.ok(syntraCategories.includes('Birthdays'));
    assert.ok(syntraCategories.includes('YouTube Alerts'));
    assert.ok(syntraCategories.includes('Truth or Dare'));
    assert.ok(syntraCategories.includes('Server Boosts'));
  });

  it('filters commands by bot, category, and prefix/name/description query', () => {
    const whisperMatches = filterCommands(BOT_COMMANDS, {
      bot: 'luca',
      category: 'AI',
      query: 'la ai whisper',
    });
    assert.equal(whisperMatches.length, 1);
    assert.equal(whisperMatches[0].name, '/ai whisper');

    const paranoiaMatches = filterCommands(BOT_COMMANDS, {
      bot: 'syntra',
      category: 'All',
      query: 'Secret Paranoia',
    });
    assert.equal(paranoiaMatches.length, 1);
    assert.ok(paranoiaMatches[0].name.toLowerCase().includes('paranoia'));
  });

  it('computes accurate category counts per bot', () => {
    const lucaCounts = getCategoryCounts(BOT_COMMANDS, 'luca');
    const sumLuca = Object.entries(lucaCounts)
      .filter(([key]) => key !== 'All')
      .reduce((acc, [, n]) => acc + n, 0);
    assert.equal(lucaCounts.All, sumLuca);
    assert.equal(lucaCounts.All, BOT_COMMANDS.filter((c) => c.bot === 'luca').length);
    assert.ok(lucaCounts.All > 0);
  });
});

describe('HTML & Markdown sanitization safeguards', () => {
  it('strips html/head/body/style/nav/script/iframe/svg, handlers, and unsafe URLs', () => {
    assert.equal(sanitizeSafeUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeSafeUrl('&#106;avascript:alert(1)'), null);
    assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), null);
    assert.equal(sanitizeSafeUrl('https://discord.gg/ytB2JQSY'), 'https://discord.gg/ytB2JQSY');

    const malicious =
      '<html><head><style>body{display:none}</style><title>Evil</title></head><body>' +
      '<nav><a href="/evil">Hidden Nav</a></nav>' +
      '<p onclick="evil()" style="color:red">Safe text</p>' +
      '<script>alert("xss")</script>' +
      '<iframe src="https://evil.example">hidden</iframe>' +
      '<svg onload="alert(1)"><circle/></svg>' +
      '<a href="javascript:alert(1)" onmouseover="x()">Bad Link</a>' +
      '<a href="https://discord.com/users/882310881793437737">Discord</a>' +
      '</body></html>';

    const result = collectTagsAndAttrs(parseSafeHtml(malicious));
    for (const forbidden of ['html', 'head', 'body', 'style', 'nav', 'script', 'iframe', 'svg', 'title']) {
      assert.ok(!result.tags.includes(forbidden), `Forbidden tag remained: ${forbidden}`);
    }
    assert.ok(!result.text.includes('Hidden Nav'));
    assert.ok(!result.text.includes('alert("xss")'));
    assert.ok(!result.text.includes('hidden'));
    assert.ok(result.text.includes('Safe text'));
    assert.ok(result.attrs.every((a) => !('onclick' in a) && !('style' in a) && !('onmouseover' in a)));

    const linkAttrs = result.attrs.filter((a) => 'href' in a);
    assert.equal(linkAttrs.length, 1);
    assert.equal(linkAttrs[0].href, 'https://discord.com/users/882310881793437737');
    assert.equal(linkAttrs[0].rel, 'noopener noreferrer');
  });

  it('parses Luca README GFM tables safely without allowing raw HTML', () => {
    const result = collectTagsAndAttrs(parseSafeMarkdown(BOT_MAP.luca.readmeMarkdown));
    assert.ok(result.tags.includes('table'));
    assert.ok(result.tags.includes('thead'));
    assert.ok(result.tags.includes('tbody'));
    assert.ok(result.tags.includes('th'));
    assert.ok(result.tags.includes('td'));
    assert.ok(!result.tags.includes('script'));
  });
});

describe('legal route hashing and strict privacy rules', () => {
  it('parses and formats dynamic legal and README hashes cleanly', () => {
    assert.deepEqual(parseLegalHash('#luca-terms', ['luca', 'syntra']), { botId: 'luca', docType: 'terms' });
    assert.deepEqual(parseLegalHash('#SYNTRA-PRIVACY', ['luca', 'syntra']), { botId: 'syntra', docType: 'privacy' });
    assert.deepEqual(parseLegalHash('#luca-readme', ['luca', 'syntra']), { botId: 'luca', docType: 'readme' });
    assert.equal(parseLegalHash('#unknown-terms', ['luca', 'syntra']), null);
    assert.equal(formatLegalHash({ botId: 'syntra', docType: 'terms' }), '#syntra-terms');
  });

  it('contains zero GitHub links, repo names, personal info, emails, or bishu1legend across bot data & site', () => {
    const targets: string[] = [path.resolve(process.cwd(), 'index.html')];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (!entry.name.endsWith('.test.ts') && !/\.(jpe?g|png|webp|gif|ico|woff2?)$/i.test(entry.name)) {
          targets.push(full);
        }
      }
    };
    walk(path.resolve(process.cwd(), 'src'));

    const forbiddenPatterns: Array<[string, RegExp]> = [
      ['GitHub link', /github\.com/i],
      ['Private repo name Luca-AI', /Luca-AI/i],
      ['Private repo name Falling-Stars-Bot', /Falling-Stars-Bot/i],
      ['Handle bishu1legend', /bishu1legend/i],
      ['Real name', /bishwajeet/i],
      ['Email address', /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/],
    ];

    for (const file of targets) {
      const content = fs.readFileSync(file, 'utf-8');
      for (const [label, regex] of forbiddenPatterns) {
        assert.ok(!regex.test(content), `Found ${label} in ${path.relative(process.cwd(), file)}`);
      }
    }

    assert.equal(DEVELOPER_PROFILE.discordUrl, 'https://discord.com/users/882310881793437737');
    assert.equal(DEVELOPER_PROFILE.coffeeUrl, 'https://buymeacoffee.com/L3gEnd');
  });
});
