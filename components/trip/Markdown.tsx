"use client";

import ReactMarkdown from "react-markdown";

/** Renders user notes as markdown. Raw HTML is ignored; unsafe URLs are stripped. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-notes break-words">
      <ReactMarkdown
        skipHtml
        components={{
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
