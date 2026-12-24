import { Link } from "react-router-dom";
import type { Essay } from "../content/essays";
import { formatDate } from "../lib/utils";

type EssayRowProps = {
  essay: Essay;
  titleAs?: "h2" | "h3";
  showExcerpt?: boolean;
};

export function EssayRow({
  essay,
  titleAs = "h2",
  showExcerpt = true,
}: EssayRowProps) {
  const Heading = titleAs;
  return (
    <article className="group border-t border-line">
      <Link
        to={`/essays/${essay.slug}`}
        className="grid gap-4 py-6 transition-opacity duration-300 hover:opacity-70 sm:py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:gap-8"
      >
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium leading-6 tracking-[0.12em] text-ink-muted md:block">
          <time dateTime={essay.date}>{formatDate(essay.date)}</time>
          <p className="hidden md:mt-2 md:block">阅读 {essay.readingMinutes} 分钟</p>
        </div>
        <div>
          <Heading className="font-display text-[1.45rem] font-medium leading-snug tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-pine sm:text-[1.8rem]">
            {essay.title}
          </Heading>
          {showExcerpt && (
            <p className="mt-3 max-w-[44rem] text-[15px] leading-[1.85] text-ink-muted">
              {essay.excerpt}
            </p>
          )}
          <span className="mt-4 inline-block text-[11px] leading-5 tracking-[0.08em] text-ink-muted md:hidden">
            阅读 {essay.readingMinutes} 分钟
          </span>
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
