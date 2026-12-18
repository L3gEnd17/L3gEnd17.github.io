import { ReactNode } from 'react';
import { SafeElementNode, SafeHtmlNode } from '../utils/sanitizeHtml';

interface SafeHtmlProps {
  nodes: SafeHtmlNode[];
}

function renderElement(node: SafeElementNode, key: string): ReactNode {
  const children = node.children.map((child, idx) =>
    child.type === 'text' ? child.value : renderElement(child, `${key}-${idx}`),
  );

  const title = node.attrs.title;

  switch (node.tag) {
    case 'h1':
      return (
        <h3 key={key} title={title} className="mt-2 font-display text-xl font-bold text-white first:mt-0">
          {children}
        </h3>
      );
    case 'h2':
      return (
        <h4 key={key} title={title} className="mt-6 font-display text-base font-semibold text-white first:mt-0">
          {children}
        </h4>
      );
    case 'h3':
      return (
        <h3 key={key} title={title} className="font-display text-base font-semibold text-white">
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4 key={key} title={title} className="mt-4 font-display text-sm font-semibold text-white">
          {children}
        </h4>
      );
    case 'p':
      return (
        <p key={key} title={title} className="mt-2.5 leading-relaxed text-[#B2BACD] first:mt-0">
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
        <ul key={key} title={title} className="mt-2.5 list-disc space-y-1.5 pl-5 text-[#B2BACD]">
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} title={title} className="mt-2.5 list-decimal space-y-1.5 pl-5 text-[#B2BACD]">
          {children}
        </ol>
      );
    case 'li':
      return (
        <li key={key} title={title} className="leading-relaxed">
          {children}
        </li>
      );
    case 'strong':
    case 'b':
      return (
        <strong key={key} title={title} className="font-semibold text-white">
          {children}
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key} title={title} className="italic text-[#D7DCE8]">
          {children}
        </em>
      );
    case 'code':
      return (
        <code
          key={key}
          title={title}
          className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-[#E4E8F2]"
        >
          {children}
        </code>
      );
    case 'pre':
      return (
        <pre
          key={key}
          title={title}
          className="mt-3 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090A0F] p-4 font-mono text-xs leading-relaxed text-[#D7DCE8]"
        >
          {children}
        </pre>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          title={title}
          className="mt-3 border-l-2 border-amber-400/50 pl-4 italic text-[#A8B0C4]"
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
          className="font-medium text-amber-300 underline decoration-amber-400/40 underline-offset-2 transition-colors hover:text-amber-200"
        >
          {children}
        </a>
      );
    }
    case 'hr':
      return <hr key={key} className="my-5 border-white/[0.08]" />;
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
        <div key={key} className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08]">
          <table className="w-full border-collapse text-left text-xs text-[#B2BACD]">{children}</table>
        </div>
      );
    case 'thead':
      return (
        <thead key={key} className="border-b border-white/[0.08] bg-[#151824] text-white">
          {children}
        </thead>
      );
    case 'tbody':
      return (
        <tbody key={key} className="divide-y divide-white/[0.06]">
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
          className="px-3 py-2 font-semibold"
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
          className="px-3 py-2"
        >
          {children}
        </td>
      );
  }
}

export function SafeHtml({ nodes }: SafeHtmlProps) {
  return (
    <div className="space-y-2 text-sm leading-relaxed text-[#C5CCD9]">
      {nodes.map((node, index) =>
        node.type === 'text' ? <span key={`t-${index}`}>{node.value}</span> : renderElement(node, `e-${index}`),
      )}
    </div>
  );
}
