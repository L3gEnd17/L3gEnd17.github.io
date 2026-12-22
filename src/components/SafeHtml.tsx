import { ReactNode } from 'react';
import { SafeElementNode, SafeHtmlNode } from '../utils/sanitizeHtml';

interface SafeHtmlProps {
  nodes: SafeHtmlNode[];
  headingIds?: Map<SafeElementNode, string>;
}

function renderElement(
  node: SafeElementNode,
  key: string,
  headingIds?: Map<SafeElementNode, string>,
): ReactNode {
  const children = node.children.map((child, idx) =>
    child.type === 'text' ? child.value : renderElement(child, `${key}-${idx}`, headingIds),
  );

  const title = node.attrs.title;
  const headingId = headingIds?.get(node);

  switch (node.tag) {
    case 'h1':
      return (
        <h2
          key={key}
          id={headingId}
          title={title}
          className="scroll-mt-24 mt-8 text-2xl font-bold tracking-tight text-fg first:mt-0 sm:text-3xl"
        >
          {children}
        </h2>
      );
    case 'h2':
      return (
        <h2
          key={key}
          id={headingId}
          title={title}
          className="scroll-mt-24 mt-8 border-t border-line pt-6 text-xl font-semibold tracking-tight text-fg first:mt-0 first:border-t-0 first:pt-0 sm:text-2xl"
        >
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3
          key={key}
          id={headingId}
          title={title}
          className="scroll-mt-24 mt-6 text-lg font-semibold text-fg"
        >
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4 key={key} title={title} className="mt-4 text-base font-semibold text-fg">
          {children}
        </h4>
      );
    case 'p':
      return (
        <p key={key} title={title} className="mt-3.5 text-[15px] leading-[1.75] text-fg-muted first:mt-0">
          {children}
        </p>
      );
    case 'section':
    case 'div':
      return (
        <section key={key} title={title} className="mt-6 first:mt-0">
          {children}
        </section>
      );
    case 'ul':
      return (
        <ul key={key} title={title} className="mt-3.5 list-disc space-y-2 pl-5 text-[15px] text-fg-muted">
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} title={title} className="mt-3.5 list-decimal space-y-2 pl-5 text-[15px] text-fg-muted">
          {children}
        </ol>
      );
    case 'li':
      return (
        <li key={key} title={title} className="leading-[1.7]">
          {children}
        </li>
      );
    case 'strong':
    case 'b':
      return (
        <strong key={key} title={title} className="font-semibold text-fg">
          {children}
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key} title={title} className="italic text-fg-muted">
          {children}
        </em>
      );
    case 'code':
      return (
        <code
          key={key}
          title={title}
          className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[13px] font-medium text-fg"
        >
          {children}
        </code>
      );
    case 'pre':
      return (
        <pre
          key={key}
          title={title}
          className="mt-4 overflow-x-auto rounded-lg border border-line bg-canvas p-4 font-mono text-xs leading-relaxed text-fg"
        >
          {children}
        </pre>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          title={title}
          className="mt-4 rounded-r-lg border-l-2 border-accent bg-accent-soft/40 px-4 py-3 text-sm italic text-fg"
        >
          {children}
        </blockquote>
      );
    case 'a': {
      const href = node.attrs.href;
      if (!href) {
        return <span key={key}>{children}</span>;
      }
      return (
        <a
          key={key}
          href={href}
          target={node.attrs.target}
          rel={node.attrs.rel}
          title={title}
          className="font-medium text-accent-text underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
        >
          {children}
        </a>
      );
    }
    case 'hr':
      return <hr key={key} className="my-7 border-line" />;
    case 'br':
      return <br key={key} />;
    case 'span':
      return (
        <span key={key} title={title}>
          {children}
        </span>
      );
    case 'table':
      return (
        <div key={key} className="mt-5 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full border-collapse text-left text-xs text-fg-muted sm:text-sm">
            {children}
          </table>
        </div>
      );
    case 'thead':
      return (
        <thead key={key} className="border-b border-line bg-canvas text-xs font-medium text-fg">
          {children}
        </thead>
      );
    case 'tbody':
      return (
        <tbody key={key} className="divide-y divide-line">
          {children}
        </tbody>
      );
    case 'tr':
      return <tr key={key}>{children}</tr>;
    case 'th':
      return (
        <th
          key={key}
          colSpan={node.attrs.colspan ? Number(node.attrs.colspan) : undefined}
          rowSpan={node.attrs.rowspan ? Number(node.attrs.rowspan) : undefined}
          className="px-3.5 py-2.5 font-semibold"
        >
          {children}
        </th>
      );
    case 'td':
      return (
        <td
          key={key}
          colSpan={node.attrs.colspan ? Number(node.attrs.colspan) : undefined}
          rowSpan={node.attrs.rowspan ? Number(node.attrs.rowspan) : undefined}
          className="px-3.5 py-2.5"
        >
          {children}
        </td>
      );
  }
}

export function SafeHtml({ nodes, headingIds }: SafeHtmlProps) {
  return (
    <div className="space-y-2 text-[15px] leading-[1.75] text-fg-muted">
      {nodes.map((node, index) =>
        node.type === 'text' ? (
          <span key={`t-${index}`}>{node.value}</span>
        ) : (
          renderElement(node, `e-${index}`, headingIds)
        ),
      )}
    </div>
  );
}
