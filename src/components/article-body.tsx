import { Fragment, type ReactNode } from "react";

/**
 * Minimal Markdown renderer for article bodies.
 *
 * Supports the subset the editor produces: h2/h3, paragraphs, unordered and
 * ordered lists, blockquotes, bold and links. Everything is rendered as React
 * elements — no HTML string is ever injected — so article content cannot
 * introduce markup or scripts.
 */

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Bold (**text**) and links ([text](href)) in one pass.
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined) {
      nodes.push(<strong key={`${keyPrefix}-b${i}`}>{match[1]}</strong>);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const href = match[3];
      const external = /^https?:\/\//.test(href);
      nodes.push(
        <a
          key={`${keyPrefix}-a${i}`}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {match[2]}
        </a>,
      );
    }

    lastIndex = pattern.lastIndex;
    i += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export default function ArticleBody({ body }: { body: string }) {
  const blocks = body.replace(/\r\n/g, "\n").split(/\n{2,}/);

  return (
    <div className="prose-article">
      {blocks.map((raw, index) => {
        const block = raw.trim();
        if (!block) return null;
        const key = `b${index}`;

        if (block.startsWith("### ")) {
          return <h3 key={key}>{renderInline(block.slice(4), key)}</h3>;
        }
        if (block.startsWith("## ")) {
          return <h2 key={key}>{renderInline(block.slice(3), key)}</h2>;
        }
        if (block.startsWith("> ")) {
          return (
            <blockquote key={key}>
              {renderInline(block.replace(/^> ?/gm, ""), key)}
            </blockquote>
          );
        }

        const lines = block.split("\n");

        if (lines.every((line) => /^[-*] /.test(line.trim()))) {
          return (
            <ul key={key}>
              {lines.map((line, li) => (
                <li key={`${key}-${li}`}>{renderInline(line.trim().slice(2), `${key}-${li}`)}</li>
              ))}
            </ul>
          );
        }

        if (lines.every((line) => /^\d+[.)] /.test(line.trim()))) {
          return (
            <ol key={key}>
              {lines.map((line, li) => (
                <li key={`${key}-${li}`}>
                  {renderInline(line.trim().replace(/^\d+[.)] /, ""), `${key}-${li}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={key}>
            {lines.map((line, li) => (
              <Fragment key={`${key}-${li}`}>
                {li > 0 && <br />}
                {renderInline(line, `${key}-${li}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Plain text version, used for meta descriptions and structured data. */
export function stripMarkdown(body: string, limit = 300): string {
  const text = body
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+[.)]\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
}
