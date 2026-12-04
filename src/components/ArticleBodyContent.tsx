import { MarkdownContent } from "@/lib/markdown";
import { isArticleHtml, sanitizeArticleHtml } from "@/lib/article-body";
import { annotateHtmlHeadings } from "@/lib/content-toc";

export function ArticleBodyContent({
  text,
  className = "prose-content",
}: {
  text: string;
  className?: string;
}) {
  if (!text.trim()) return null;

  if (isArticleHtml(text)) {
    const html = sanitizeArticleHtml(annotateHtmlHeadings(text).html);
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return <MarkdownContent text={text} className={className} />;
}
