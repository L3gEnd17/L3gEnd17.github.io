export type SafeHtmlElementTag =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'p'
  | 'ul'
  | 'ol'
  | 'li'
  | 'strong'
  | 'b'
  | 'em'
  | 'i'
  | 'code'
  | 'pre'
  | 'blockquote'
  | 'br'
  | 'hr'
  | 'a'
  | 'div'
  | 'section'
  | 'span'
  | 'table'
  | 'thead'
  | 'tbody'
  | 'tr'
  | 'th'
  | 'td';

export interface SafeTextNode {
  type: 'text';
  value: string;
}

export interface SafeElementNode {
  type: 'element';
  tag: SafeHtmlElementTag;
  attrs: Record<string, string>;
  children: SafeHtmlNode[];
}

export type SafeHtmlNode = SafeTextNode | SafeElementNode;

const ALLOWED_TAGS = new Set<string>([
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'code',
  'pre',
  'blockquote',
  'br',
  'hr',
  'a',
  'div',
  'section',
  'span',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
]);

const VOID_TAGS = new Set<string>(['br', 'hr']);

const DROP_CONTENT_TAGS = new Set<string>([
  'script',
  'style',
  'nav',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'template',
  'noscript',
  'form',
  'textarea',
  'select',
  'option',
  'button',
  'head',
  'title',
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  ndash: '\u2013',
  mdash: '\u2014',
  copy: '\u00a9',
  reg: '\u00ae',
  sect: '\u00a7',
  middot: '\u00b7',
  hellip: '\u2026',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201c',
  rdquo: '\u201d',
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity: string) => {
    const lower = entity.toLowerCase();
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return match;
    }
    if (lower.startsWith('#')) {
      const code = Number.parseInt(lower.slice(1), 10);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return match;
    }
    return NAMED_ENTITIES[lower] ?? match;
  });
}

export function sanitizeSafeUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = decodeHtmlEntities(raw)
    .replace(/[\u0000-\u001f\u007f]+/g, '')
    .trim();
  if (!cleaned) return null;
  if (cleaned.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]*$/.test(cleaned) ? cleaned : null;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function parseSafeAttributes(tag: string, rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    if (name.startsWith('on') || name === 'style' || name === 'srcdoc' || name === 'formaction') {
      continue;
    }
    if (tag === 'a' && name === 'href') {
      const safeHref = sanitizeSafeUrl(rawVal);
      if (safeHref) {
        attrs.href = safeHref;
        if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
          attrs.target = '_blank';
          attrs.rel = 'noopener noreferrer';
        }
      }
      continue;
    }
    if (name === 'title') {
      const cleanTitle = decodeHtmlEntities(rawVal).trim();
      if (cleanTitle) attrs.title = cleanTitle;
      continue;
    }
    if ((tag === 'th' || tag === 'td') && (name === 'colspan' || name === 'rowspan')) {
      const parsed = Number.parseInt(rawVal, 10);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 12) {
        attrs[name] = String(parsed);
      }
    }
  }
  return attrs;
}

/**
 * Pure, allowlist-based HTML fragment parser returning safe React-renderable AST nodes.
 * Strips script/style/nav/head/iframe/svg/form containers and contents, unwraps
 * document wrappers (html/body), drops inline event handlers/styles, and validates URLs.
 */
export function parseSafeHtml(html: string): SafeHtmlNode[] {
  const root: SafeElementNode = { type: 'element', tag: 'div', attrs: {}, children: [] };
  const stack: SafeElementNode[] = [root];

  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');
  const tokenRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+)/g;

  let droppingTag: string | null = null;
  let droppingDepth = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(withoutComments)) !== null) {
    const fullToken = match[0];
    const tagNameRaw = match[1];
    const rawAttrs = match[2] ?? '';
    const textChunk = match[3];

    if (textChunk !== undefined) {
      if (droppingTag) continue;
      const decoded = decodeHtmlEntities(textChunk);
      if (decoded.length === 0) continue;
      stack[stack.length - 1].children.push({ type: 'text', value: decoded });
      continue;
    }

    const tag = tagNameRaw.toLowerCase();
    const isClosing = fullToken.startsWith('</');
    const isSelfClosing = fullToken.endsWith('/>') || VOID_TAGS.has(tag);

    if (droppingTag) {
      if (tag === droppingTag) {
        if (isClosing) {
          droppingDepth -= 1;
          if (droppingDepth <= 0) {
            droppingTag = null;
            droppingDepth = 0;
          }
        } else if (!isSelfClosing) {
          droppingDepth += 1;
        }
      }
      continue;
    }

    if (!isClosing && DROP_CONTENT_TAGS.has(tag)) {
      if (!isSelfClosing) {
        droppingTag = tag;
        droppingDepth = 1;
      }
      continue;
    }

    if (isClosing) {
      if (!ALLOWED_TAGS.has(tag)) continue;
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      continue;
    }

    const element: SafeElementNode = {
      type: 'element',
      tag: tag as SafeHtmlElementTag,
      attrs: parseSafeAttributes(tag, rawAttrs),
      children: [],
    };
    stack[stack.length - 1].children.push(element);

    if (!isSelfClosing) {
      stack.push(element);
    }
  }

  return root.children;
}

function parseInlineMarkdown(text: string): SafeHtmlNode[] {
  const nodes: SafeHtmlNode[] = [];
  const pattern = /(\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const safeHref = sanitizeSafeUrl(match[3]);
      if (safeHref) {
        const attrs: Record<string, string> = { href: safeHref };
        if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
          attrs.target = '_blank';
          attrs.rel = 'noopener noreferrer';
        }
        nodes.push({
          type: 'element',
          tag: 'a',
          attrs,
          children: [{ type: 'text', value: match[2] }],
        });
      } else {
        nodes.push({ type: 'text', value: match[2] });
      }
    } else if (match[4] !== undefined) {
      nodes.push({
        type: 'element',
        tag: 'code',
        attrs: {},
        children: [{ type: 'text', value: match[4] }],
      });
    } else if (match[5] !== undefined) {
      nodes.push({
        type: 'element',
        tag: 'strong',
        attrs: {},
        children: parseInlineMarkdown(match[5]),
      });
    } else if (match[6] !== undefined) {
      nodes.push({
        type: 'element',
        tag: 'em',
        attrs: {},
        children: parseInlineMarkdown(match[6]),
      });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return nodes;
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2;
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

/**
 * Pure, safe Markdown-to-AST parser supporting headings, paragraphs, lists, GFM tables,
 * blockquotes, fenced code blocks, horizontal rules, inline code, bold, italic, and
 * validated links. Never interprets raw HTML inside Markdown.
 */
export function parseSafeMarkdown(markdown: string): SafeHtmlNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const nodes: SafeHtmlNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      nodes.push({
        type: 'element',
        tag: 'pre',
        attrs: {},
        children: [
          {
            type: 'element',
            tag: 'code',
            attrs: {},
            children: [{ type: 'text', value: codeLines.join('\n') }],
          },
        ],
      });
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      nodes.push({ type: 'element', tag: 'hr', attrs: {}, children: [] });
      i += 1;
      continue;
    }

    // GFM Table support
    if (i + 1 < lines.length && isTableRow(lines[i]) && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }
      nodes.push({
        type: 'element',
        tag: 'table',
        attrs: {},
        children: [
          {
            type: 'element',
            tag: 'thead',
            attrs: {},
            children: [
              {
                type: 'element',
                tag: 'tr',
                attrs: {},
                children: headers.map((header) => ({
                  type: 'element',
                  tag: 'th',
                  attrs: {},
                  children: parseInlineMarkdown(header),
                })),
              },
            ],
          },
          {
            type: 'element',
            tag: 'tbody',
            attrs: {},
            children: bodyRows.map((row) => ({
              type: 'element',
              tag: 'tr',
              attrs: {},
              children: headers.map((_, colIdx) => ({
                type: 'element',
                tag: 'td',
                attrs: {},
                children: parseInlineMarkdown(row[colIdx] ?? ''),
              })),
            })),
          },
        ],
      });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      const tag = `h${level}` as SafeHtmlElementTag;
      nodes.push({
        type: 'element',
        tag,
        attrs: {},
        children: parseInlineMarkdown(headingMatch[2].trim()),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      nodes.push({
        type: 'element',
        tag: 'blockquote',
        attrs: {},
        children: parseInlineMarkdown(quoteLines.join(' ')),
      });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: SafeHtmlNode[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push({
          type: 'element',
          tag: 'li',
          attrs: {},
          children: parseInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, '')),
        });
        i += 1;
      }
      nodes.push({ type: 'element', tag: 'ul', attrs: {}, children: items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: SafeHtmlNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push({
          type: 'element',
          tag: 'li',
          attrs: {},
          children: parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')),
        });
        i += 1;
      }
      nodes.push({ type: 'element', tag: 'ol', attrs: {}, children: items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|[-*]\s+|\d+\.\s+|>|```|---+$)/.test(lines[i].trim()) &&
      !(i + 1 < lines.length && isTableRow(lines[i]) && isTableSeparator(lines[i + 1]))
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    if (paragraphLines.length > 0) {
      nodes.push({
        type: 'element',
        tag: 'p',
        attrs: {},
        children: parseInlineMarkdown(paragraphLines.join(' ')),
      });
    } else {
      i += 1;
    }
  }

  return nodes;
}
