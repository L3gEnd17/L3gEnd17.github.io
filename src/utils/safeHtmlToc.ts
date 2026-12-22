import { SafeElementNode, SafeHtmlNode } from './sanitizeHtml';

export interface TocEntry {
  id: string;
  text: string;
  level: 1 | 2 | 3;
}

function collectText(nodes: readonly SafeHtmlNode[]): string {
  let out = '';
  for (const node of nodes) {
    if (node.type === 'text') {
      out += node.value;
    } else {
      out += collectText(node.children);
    }
  }
  return out;
}

export function slugifyHeading(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return slug || 'section';
}

export function extractHeadingToc(nodes: readonly SafeHtmlNode[]): {
  toc: TocEntry[];
  headingIds: Map<SafeElementNode, string>;
} {
  const toc: TocEntry[] = [];
  const headingIds = new Map<SafeElementNode, string>();
  const usedCounts = new Map<string, number>();

  const walk = (list: readonly SafeHtmlNode[]) => {
    for (const node of list) {
      if (node.type === 'text') continue;
      const el = node;
      if (el.tag === 'h1' || el.tag === 'h2' || el.tag === 'h3') {
        const text = collectText(el.children).trim();
        if (text) {
          const base = slugifyHeading(text);
          const count = usedCounts.get(base) ?? 0;
          usedCounts.set(base, count + 1);
          const id = count === 0 ? base : `${base}-${count + 1}`;
          headingIds.set(el, id);
          if (el.tag === 'h2' || el.tag === 'h3' || toc.length === 0) {
            toc.push({
              id,
              text,
              level: el.tag === 'h1' ? 1 : el.tag === 'h2' ? 2 : 3,
            });
          }
        }
      }
      walk(el.children);
    }
  };

  walk(nodes);
  return { toc, headingIds };
}

export function estimateReadingMinutes(nodes: readonly SafeHtmlNode[]): number {
  const words = collectText(nodes)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}
