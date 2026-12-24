import { Link, useParams } from "react-router-dom";
import { MarkdownContent } from "../components/MarkdownContent";
import { Seo } from "../components/Seo";
import { getAdjacentEssays, getEssayBySlug } from "../content/essays";
import { formatDate, formatDateDot } from "../lib/utils";
import NotFoundPage from "./NotFoundPage";

export default function EssayDetailPage() {
  const { slug } = useParams();
  const essay = getEssayBySlug(slug);

  if (!essay) return <NotFoundPage variant="essay" />;

  const { previous, next } = getAdjacentEssays(essay.slug);

  return (
    <article>
      <Seo
        title={essay.title}
        description={essay.excerpt}
        path={`/essays/${essay.slug}`}
        type="article"
      />

      <header className="site-container pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Link to="/essays" className="link-quiet">
          <span aria-hidden="true">←</span>
          返回随笔列表
        </Link>

        <div className="mx-auto mt-12 max-w-5xl">
          <p className="eyebrow flex-wrap">
            随笔
            <span aria-hidden="true">/</span>
            {formatDateDot(essay.date)}
            <span aria-hidden="true">/</span>
            阅读 {essay.readingMinutes} 分钟
          </p>
          <h1 className="display-title mt-6 text-[clamp(2.5rem,5.4vw,5.4rem)] leading-[1.15]">
            {essay.title}
          </h1>
          <p className="mt-6 max-w-3xl text-[17px] leading-[1.95] text-ink-soft sm:text-lg">
            {essay.excerpt}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 font-mono text-[11px] tracking-[0.08em] text-ink-muted">
            <span>随笔</span>
            <time dateTime={essay.date}>{formatDate(essay.date)}</time>
          </div>
        </div>
      </header>

      <div className="site-container pb-20 sm:pb-28">
        <div className="mx-auto max-w-3xl border-t border-line pt-10 sm:pt-14">
          <MarkdownContent content={essay.content} />
        </div>
      </div>

      <nav aria-label="随笔导航" className="border-t border-line">
        <div className="site-container grid sm:grid-cols-2">
          {previous && (
            <Link
              to={`/essays/${previous.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:border-b-0 sm:border-r sm:pr-8"
            >
              <span className="eyebrow">上一篇随笔</span>
              <span className="font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-ink sm:text-3xl">
                {previous.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              to={`/essays/${next.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:col-start-2 sm:items-end sm:justify-self-end sm:border-b-0 sm:pl-8 sm:text-right"
            >
              <span className="eyebrow">下一篇随笔</span>
              <span className="font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-ink sm:text-3xl">
                {next.title}
              </span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
