import { Link, useParams } from "react-router-dom";
import { MarkdownContent } from "../components/MarkdownContent";
import { Seo } from "../components/Seo";
import { TagList } from "../components/TagList";
import { getAdjacentNotes, getNoteBySlug } from "../content/notes";
import { formatDate, formatDateDot } from "../lib/utils";
import NotFoundPage from "./NotFoundPage";

export default function NoteDetailPage() {
  const { slug } = useParams();
  const note = getNoteBySlug(slug);

  if (!note) return <NotFoundPage variant="note" />;

  const { previous, next } = getAdjacentNotes(note.slug);

  return (
    <article>
      <Seo
        title={note.title}
        description={note.excerpt}
        path={`/notes/${note.slug}`}
        image={note.image}
        type="article"
      />

      <header className="site-container pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Link to="/notes" className="link-quiet">
          <span aria-hidden="true">←</span>
          返回笔记列表
        </Link>

        <div className="mx-auto mt-12 max-w-6xl">
          <p className="eyebrow flex-wrap">
            {formatDateDot(note.date)}
            {note.tags.length > 0 && (
              <>
                <span aria-hidden="true">/</span>
                {note.tags.join(" · ")}
              </>
            )}
            <span aria-hidden="true">/</span>
            阅读 {note.readingMinutes} 分钟
          </p>
          <h1 className="display-title mt-6 text-[clamp(2.5rem,5.4vw,5.4rem)] leading-[1.15]">
            {note.title}
          </h1>
          <p className="mt-6 max-w-3xl text-[17px] leading-[1.95] text-ink-soft sm:text-lg">
            {note.excerpt}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <TagList tags={note.tags} />
            <time
              dateTime={note.date}
              className="hidden text-xs tracking-[0.08em] text-ink-muted sm:block"
            >
              {formatDate(note.date)}
            </time>
          </div>
        </div>
      </header>

      <div className="site-container pb-20 sm:pb-28">
        <div className="mx-auto max-w-3xl border-t border-line pt-10 sm:pt-14">
          <MarkdownContent content={note.content} />
        </div>
      </div>

      <nav aria-label="笔记导航" className="border-t border-line">
        <div className="site-container grid sm:grid-cols-2">
          {previous && (
            <Link
              to={`/notes/${previous.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:border-b-0 sm:border-r sm:pr-8"
            >
              <span className="eyebrow">上一篇笔记</span>
              <span className="font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-ink sm:text-3xl">
                {previous.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              to={`/notes/${next.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:col-start-2 sm:items-end sm:justify-self-end sm:border-b-0 sm:pl-8 sm:text-right"
            >
              <span className="eyebrow">下一篇笔记</span>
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
