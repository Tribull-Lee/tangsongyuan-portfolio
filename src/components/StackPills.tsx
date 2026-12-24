type StackPillsProps = {
  items: readonly string[];
  label?: string;
  className?: string;
};

export function StackPills({
  items,
  label = "技术栈",
  className = "",
}: StackPillsProps) {
  return (
    <ul
      aria-label={label}
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
    >
      {items.map((item) => (
        <li
          key={item}
          className="whitespace-nowrap rounded-full border border-ink/15 bg-paper/70 px-2.5 py-1 font-mono text-[10px] font-medium leading-4 tracking-[0.02em] text-ink-soft"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
