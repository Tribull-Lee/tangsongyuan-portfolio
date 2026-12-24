type TagFilterProps = {
  options: string[];
  active: string;
  onChange: (tag: string) => void;
  label?: string;
};

export function TagFilter({
  options,
  active,
  onChange,
  label = "按标签筛选",
}: TagFilterProps) {
  const allTags = ["全部", ...options];
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-5 sm:gap-x-8"
    >
      <span className="shrink-0 text-[11px] font-medium leading-6 tracking-[0.18em] text-ink-muted">
        筛选
      </span>
      {allTags.map((tag) => {
        const activeTag = active === tag;
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={activeTag}
            onClick={() => onChange(tag)}
            className={`border-b pb-1 text-sm leading-6 transition-[color,border-color,opacity] duration-300 hover:opacity-60 ${
              activeTag
                ? "border-ink text-ink"
                : "border-transparent text-ink-muted"
            }`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
