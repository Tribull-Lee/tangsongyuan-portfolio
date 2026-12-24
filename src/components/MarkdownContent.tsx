import { Children, isValidElement, type ReactElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

type MarkdownContentProps = {
  content: string;
};

const components: Components = {
  a({ node: _node, href, children, ...props }) {
    const external = Boolean(href && /^https?:\/\//i.test(href));
    return (
      <a
        href={href}
        {...props}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
  img({ node: _node, src, alt, ...props }) {
    return (
      <img
        src={typeof src === "string" ? src : undefined}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
        {...props}
      />
    );
  },
  table({ node: _node, children, ...props }) {
    return (
      <div
        className="table-scroll"
        role="region"
        aria-label="数据表格"
        tabIndex={0}
      >
        <table {...props}>{children}</table>
      </div>
    );
  },
  pre({ node: _node, children, ...props }) {
    const firstChild = Children.toArray(children).find(isValidElement) as
      | ReactElement<{ className?: string }>
      | undefined;
    const language =
      firstChild?.props.className?.match(/\blanguage-([\w-]+)\b/)?.[1] ??
      "text";

    return (
      <div className="code-block">
        <div className="code-block__bar" aria-hidden="true">
          <span>{language}</span>
          <span>示例代码</span>
        </div>
        <pre
          {...props}
          tabIndex={0}
          role="region"
          aria-label={`${language.toUpperCase()} 代码示例`}
        >
          {children}
        </pre>
      </div>
    );
  },
};

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div className="prose-editorial">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: false }]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
