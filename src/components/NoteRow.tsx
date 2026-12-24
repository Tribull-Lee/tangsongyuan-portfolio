import { Link } from "react-router-dom";
import type { Note } from "../content/notes";
import { formatDate } from "../lib/utils";
import { TagList } from "./TagList";

type NoteRowProps = {
  note: Note;
  titleAs?: "h2" | "h3";
  showExcerpt?: boolean;
};

export function NoteRow({
  note,
  titleAs = "h2",
  showExcerpt = true,
}: NoteRowProps) {
  const Heading = titleAs;
  return (
    <article className="group border-t border-line">
      <Link
        to={`/notes/${note.slug}`}
        className="grid gap-4 py-6 transition-opacity duration-300 hover:opacity-70 sm:py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:gap-8"
      >
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium leading-6 tracking-[0.12em] text-ink-muted md:block">
          <time dateTime={note.date}>{formatDate(note.date)}</time>
          <p className="hidden md:mt-2 md:block">阅读 {note.readingMinutes} 分钟</p>
        </div>
        <div>
          <Heading className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-pine sm:text-[1.8rem]">
            {note.title}
          </Heading>
          {showExcerpt && (
            <p className="mt-3 max-w-[44rem] text-[15px] leading-[1.85] text-ink-muted">
              {note.excerpt}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <TagList tags={note.tags} />
            <span className="text-[11px] leading-5 tracking-[0.08em] text-ink-muted md:hidden">
              阅读 {note.readingMinutes} 分钟
            </span>
          </div>
        </div>
        <span
          aria-hidden="true"
          className="hidden self-center text-xl leading-none text-ink transition-transform duration-300 group-hover:translate-x-1 md:block"
        >
          →
        </span>
      </Link>
    </article>
  );
}
