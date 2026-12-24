import type { ReactNode } from "react";

type PageIntroProps = {
  index: string;
  label: string;
  title: string;
  description?: string;
  meta?: ReactNode;
};

export function PageIntro({
  index,
  label,
  title,
  description,
  meta,
}: PageIntroProps) {
  return (
    <header className="border-b border-line">
      <div className="site-container pb-14 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <p className="eyebrow">
              {index} / {label}
            </p>
            <h1 className="display-title mt-7 text-[clamp(4.5rem,11vw,10rem)]">
              {title}
            </h1>
          </div>
          {(description || meta) && (
            <div className="max-w-md lg:col-span-4 lg:justify-self-end lg:pb-2">
              {description && (
                <p className="text-[15px] leading-[1.9] text-ink-soft sm:text-base">
                  {description}
                </p>
              )}
              {meta && (
                <div className="mt-5 text-xs leading-6 tracking-[0.1em] text-ink-muted">
                  {meta}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
