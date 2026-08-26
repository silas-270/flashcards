"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
}

function renderKaTeX(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      output: "htmlAndMathml",
      trust: false,
      strict: false,
    });
  } catch (err) {
    console.error("KaTeX error:", err);
    return `<span class="text-[color:var(--danger)] font-mono text-sm">[LaTeX Error: ${latex}]</span>`;
  }
}

function renderInlineContent(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const mathRegex = /(\\\([\s\S]*?\\\)|(?<!\\)\$(?:\\\$|[^\$\n])+?(?<!\\)\$)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = mathRegex.exec(text)) !== null) {
    const preText = text.substring(lastIndex, match.index);
    if (preText) {
      parts.push(...renderFormattedText(preText));
    }

    const matchedStr = match[0];
    let latex = "";
    if (matchedStr.startsWith("\\(") && matchedStr.endsWith("\\)")) {
      latex = matchedStr.slice(2, -2);
    } else if (matchedStr.startsWith("$") && matchedStr.endsWith("$")) {
      latex = matchedStr.slice(1, -1);
    }

    const html = renderKaTeX(latex, false);
    parts.push(
      <span
        key={`math-inline-${match.index}`}
        className="katex-inline inline-block px-0.5 align-baseline"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );

    lastIndex = match.index + matchedStr.length;
  }

  const remaining = text.substring(lastIndex);
  if (remaining) {
    parts.push(...renderFormattedText(remaining));
  }

  return parts;
}

function renderFormattedText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const formatRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = formatRegex.exec(text)) !== null) {
    const pre = text.substring(lastIndex, match.index);
    if (pre) {
      parts.push(pre);
    }

    const token = match[0];
    const key = `fmt-${match.index}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-lg bg-[color:var(--bg)] text-[color:var(--accent)] font-mono text-sm"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-[color:var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  const remaining = text.substring(lastIndex);
  if (remaining) {
    parts.push(remaining);
  }

  return parts;
}

export const MathRenderer: React.FC<MathRendererProps> = ({
  content,
  className = "",
  inline = false,
}) => {
  const elements = useMemo(() => {
    if (!content) return null;

    if (inline) {
      return <>{renderInlineContent(content)}</>;
    }

    const displayMathRegex = /(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$)/g;
    const blocks: React.ReactNode[] = [];

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = displayMathRegex.exec(content)) !== null) {
      const textBlock = content.substring(lastIndex, match.index);
      if (textBlock) {
        blocks.push(...parseParagraphs(textBlock, `block-${lastIndex}`));
      }

      const rawMath = match[0];
      let latex = "";
      if (rawMath.startsWith("\\[") && rawMath.endsWith("\\]")) {
        latex = rawMath.slice(2, -2);
      } else if (rawMath.startsWith("$$") && rawMath.endsWith("$$")) {
        latex = rawMath.slice(2, -2);
      }

      const html = renderKaTeX(latex, true);
      blocks.push(
        <div
          key={`disp-math-${match.index}`}
          className="my-4 py-3 px-3 rounded-2xl bg-[color:var(--bg)] overflow-x-auto text-center"
        >
          <div
            className="katex-display inline-block"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      );

      lastIndex = match.index + rawMath.length;
    }

    const remainingText = content.substring(lastIndex);
    if (remainingText) {
      blocks.push(...parseParagraphs(remainingText, `block-last`));
    }

    return blocks;
  }, [content, inline]);

  return (
    <div className={`prose-math leading-relaxed text-[color:var(--text-primary)] ${className}`}>
      {elements}
    </div>
  );
};

function parseParagraphs(text: string, blockKey: string): React.ReactNode[] {
  const lines = text.split("\n");
  const nodes: React.ReactNode[] = [];
  let currentList: { type: "ul" | "ol"; items: React.ReactNode[] } | null = null;
  let paragraphBuffer: string[] = [];

  const flushParagraph = (key: string) => {
    if (paragraphBuffer.length > 0) {
      const pText = paragraphBuffer.join("\n");
      if (pText.trim()) {
        nodes.push(
          <p key={key} className="mb-3 leading-relaxed">
            {renderInlineContent(pText)}
          </p>
        );
      }
      paragraphBuffer = [];
    }
  };

  const flushList = (key: string) => {
    if (currentList && currentList.items.length > 0) {
      if (currentList.type === "ul") {
        nodes.push(
          <ul key={key} className="list-disc list-outside pl-5 mb-3 space-y-1">
            {currentList.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        );
      } else {
        nodes.push(
          <ol key={key} className="list-decimal list-outside pl-5 mb-3 space-y-1.5">
            {currentList.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ol>
        );
      }
      currentList = null;
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph(`p-${blockKey}-${index}`);
      flushList(`list-${blockKey}-${index}`);
      return;
    }

    if (trimmed.startsWith("### ")) {
      flushParagraph(`p-${blockKey}-${index}`);
      flushList(`list-${blockKey}-${index}`);
      nodes.push(
        <h4
          key={`h4-${blockKey}-${index}`}
          className="font-semibold text-base text-[color:var(--accent)] mt-4 mb-1.5"
        >
          {renderInlineContent(trimmed.slice(4))}
        </h4>
      );
      return;
    }

    if (trimmed.startsWith("## ")) {
      flushParagraph(`p-${blockKey}-${index}`);
      flushList(`list-${blockKey}-${index}`);
      nodes.push(
        <h3
          key={`h3-${blockKey}-${index}`}
          className="font-bold text-lg mt-5 mb-2"
        >
          {renderInlineContent(trimmed.slice(3))}
        </h3>
      );
      return;
    }

    const bulletMatch = line.match(/^(\s*)[-*•]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph(`p-${blockKey}-${index}`);
      if (!currentList || currentList.type !== "ul") {
        flushList(`list-prev-${blockKey}-${index}`);
        currentList = { type: "ul", items: [] };
      }
      currentList.items.push(renderInlineContent(bulletMatch[2]));
      return;
    }

    const numMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (numMatch) {
      flushParagraph(`p-${blockKey}-${index}`);
      if (!currentList || currentList.type !== "ol") {
        flushList(`list-prev-${blockKey}-${index}`);
        currentList = { type: "ol", items: [] };
      }
      currentList.items.push(renderInlineContent(numMatch[3]));
      return;
    }

    if (currentList) {
      flushList(`list-prev-${blockKey}-${index}`);
    }
    paragraphBuffer.push(line);
  });

  flushParagraph(`p-final-${blockKey}`);
  flushList(`list-final-${blockKey}`);

  return nodes;
}
