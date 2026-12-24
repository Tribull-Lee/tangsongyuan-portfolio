import type { ReactNode } from "react";

type LoadingStateProps = {
  label: string;
  rows?: number;
};

export function LoadingState({ label, rows = 3 }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-state="loading"
      className="border-t border-line py-9"
    >
      <p className="text-sm leading-6 text-ink-muted">{label}</p>
      <div aria-hidden="true" className="mt-8 space-y-10">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="grid gap-5 border-b border-line/70 pb-10 md:grid-cols-[15rem_minmax(0,1fr)]"
          >
            <div className="skeleton-line aspect-[4/3] w-full" />
            <div className="space-y-4 pt-1">
              <div className="skeleton-line h-2.5 w-24" />
              <div className="skeleton-line h-8 w-2/3" />
              <div className="skeleton-line h-3 w-full" />
              <div className="skeleton-line h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type InlineLoadingStateProps = {
  label: string;
  rows?: number;
};

export function InlineLoadingState({
  label,
  rows = 3,
}: InlineLoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-state="loading"
      className="border-t border-line py-7"
    >
      <p className="text-sm leading-6 text-ink-muted">{label}</p>
      <div aria-hidden="true" className="mt-5 space-y-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="border-b border-line/70 pb-4 last:border-b-0"
          >
            <div className="skeleton-line h-3 w-1/3" />
            <div className="skeleton-line mt-3 h-2.5 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
  retryLabel?: string;
};

export function ErrorState({
  title = "内容没有顺利抵达。",
  description = "可能是加载时的一时停顿。请重新试一次，或者稍后再回来看看。",
  onRetry,
  retryLabel = "重新加载",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-state="error"
      className="border-y border-ink/15 py-12 sm:py-16"
    >
      <p className="eyebrow">加载中断</p>
      <p className="mt-5 font-display text-[clamp(2rem,4vw,3.3rem)] font-medium leading-tight tracking-[-0.04em] text-ink">
        {title}
      </p>
      <p className="mt-4 max-w-xl text-[15px] leading-8 text-ink-muted">
        {description}
      </p>
      <button type="button" className="btn-secondary mt-7" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}

type EmptyStateProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({
  title = "这里暂时是空白。",
  description = "换一个标签看看，也许会遇到更合适的内容。",
  action,
}: EmptyStateProps) {
  return (
    <div
      data-state="empty"
      className="border-y border-ink/15 py-12 sm:py-16"
    >
      <p className="eyebrow">暂无内容</p>
      <p className="mt-5 font-display text-[clamp(2rem,4vw,3.3rem)] font-medium leading-tight tracking-[-0.04em] text-ink">
        {title}
      </p>
      <p className="mt-4 max-w-xl text-[15px] leading-8 text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
