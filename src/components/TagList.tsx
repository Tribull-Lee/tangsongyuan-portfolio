type TagListProps = {
  tags: string[];
  className?: string;
};

export function TagList({ tags, className = "" }: TagListProps) {
  return (
    <ul
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium leading-5 tracking-[0.12em] text-ink-muted ${className}`}
      aria-label="标签"
    >
      {tags.map((tag, index) => (
        <li key={tag} className="flex items-center gap-2.5">
          <span>{tag}</span>
          {index < tags.length - 1 && (
            <span aria-hidden="true" className="text-line">
              /
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
