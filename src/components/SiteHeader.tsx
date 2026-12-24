import { Link, NavLink } from "react-router-dom";
import { site } from "../content/site";
import { cn, isExternalHref } from "../lib/utils";
import { EmailButton } from "./EmailButton";

function HeroHeader() {
  return (
    <header className="theme-dark absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 px-6 pt-6 text-white sm:px-10 sm:pt-8">
      <div
        className="anim-fade-up min-w-0 shrink-0"
        style={{ animationDelay: "800ms" }}
      >
        <Link
          to="/"
          className="inline-block text-white transition-opacity duration-300 hover:opacity-70"
        >
          <span className="block font-display text-[15px] font-medium leading-6 tracking-[0.16em] sm:text-base">
            {site.name}
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase leading-4 tracking-[0.16em] text-white">
            {site.nameLatin}
          </span>
          <span className="mt-0.5 block whitespace-nowrap font-mono text-[9px] leading-4 tracking-[0.04em] text-white">
            {site.hero.meta.path} <span aria-hidden="true">·</span>{" "}
            {site.hero.meta.prompt}
          </span>
          <span className="sr-only">（返回首页）</span>
        </Link>
      </div>

      <div className="hidden shrink-0 items-start gap-8 text-sm leading-6 text-white sm:flex lg:gap-16">
        <div
          className="anim-fade-up text-right"
          style={{ animationDelay: "900ms" }}
        >
          <p className="text-sm leading-6 text-white">{site.year}</p>
          <p className="mt-1 whitespace-nowrap font-mono text-[9px] leading-4 tracking-[0.04em] text-white">
            {site.hero.meta.status}
          </p>
        </div>

        <nav aria-label="首屏导航">
          <ul className="flex flex-col gap-0.5 text-sm leading-6">
            {site.navigation.map((item, index) => (
              <li
                key={item.to}
                className="anim-fade-up"
                style={{ animationDelay: `${1000 + index * 80}ms` }}
              >
                <Link to={item.to} className="hero-link block text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="社交链接">
          <ul className="flex flex-col gap-0.5 text-sm leading-6">
            {site.socials.map((social, index) => {
              const external = isExternalHref(social.href);
              return (
                <li
                  key={social.label}
                  className="anim-fade-up"
                  style={{ animationDelay: `${1330 + index * 80}ms` }}
                >
                  {social.action === "email" ? (
                    <EmailButton className="hero-link block text-white" />
                  ) : (
                    <a
                      href={social.href}
                      {...(external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      className="hero-link block text-white"
                    >
                      {social.label}
                      {external && (
                        <span className="sr-only">（在新窗口打开）</span>
                      )}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function InnerHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="site-container flex h-[72px] items-center justify-between">
        <div className="flex items-baseline gap-3">
          <Link
            to="/"
            aria-label={`${site.name} · 首页`}
            className="font-display text-[17px] font-semibold tracking-[0.14em] text-ink transition-opacity duration-300 hover:opacity-65"
          >
            {site.name}
          </Link>
          <span className="hidden text-[11px] tracking-[0.08em] text-ink-muted md:inline">
            {site.major} · {site.cohort}
          </span>
        </div>

        <nav aria-label="主导航" className="hidden sm:block">
          <ul className="flex items-center gap-7 text-[13px] leading-6 lg:gap-10">
            {site.navigation.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "inline-block border-b pb-1 transition-[opacity,transform,border-color] duration-300 hover:-translate-y-0.5 hover:opacity-60",
                      isActive
                        ? "border-ink text-ink"
                        : "border-transparent text-ink-soft",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

type SiteHeaderProps = {
  overlay?: boolean;
};

export function SiteHeader({ overlay = false }: SiteHeaderProps) {
  return overlay ? <HeroHeader /> : <InnerHeader />;
}
