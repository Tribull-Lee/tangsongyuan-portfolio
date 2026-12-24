import { Link } from "react-router-dom";
import { site } from "../content/site";
import { isExternalHref } from "../lib/utils";
import { EmailButton } from "./EmailButton";

export function SiteFooter() {
  return (
    <footer className="theme-dark bg-pine-deep text-white">
      <div className="site-container grid gap-12 pb-14 pt-16 md:grid-cols-12 md:gap-8 md:pb-20 md:pt-24">
        <div className="md:col-span-4">
          <p className="text-[11px] font-medium leading-6 tracking-[0.16em] text-white/80">
            {site.major} · {site.cohort}
          </p>
          <p className="mt-6 font-display text-[clamp(3rem,5.6vw,5.25rem)] font-medium leading-none tracking-[-0.055em] text-white">
            {site.name}
          </p>
          <p className="mt-6 max-w-xs text-sm leading-7 text-white/80">
            {site.shortBio}
          </p>
        </div>

        <nav aria-label="页脚导航" className="md:col-span-2 md:col-start-6">
          <p className="text-[11px] font-medium leading-6 tracking-[0.16em] text-white/80">
            站内
          </p>
          <ul className="mt-5 space-y-2.5 text-sm leading-6">
            <li>
              <Link
                to="/"
                className="inline-block text-white/85 transition-[opacity,transform] duration-300 hover:-translate-y-0.5 hover:text-white hover:opacity-70"
              >
                首页
              </Link>
            </li>
            {site.navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-block text-white/85 transition-[opacity,transform] duration-300 hover:-translate-y-0.5 hover:text-white hover:opacity-70"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="页脚社交链接" className="md:col-span-2">
          <p className="text-[11px] font-medium leading-6 tracking-[0.16em] text-white/80">
            社交
          </p>
          <ul className="mt-5 space-y-2.5 text-sm leading-6">
            {site.socials.map((social) => {
              const external = isExternalHref(social.href);
              return (
                <li key={social.label}>
                  {social.action === "email" ? (
                    <EmailButton className="inline-block text-white/85 transition-[opacity,transform] duration-300 hover:-translate-y-0.5 hover:text-white hover:opacity-70" />
                  ) : (
                    <a
                      href={social.href}
                      {...(external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      className="inline-block text-white/85 transition-[opacity,transform] duration-300 hover:-translate-y-0.5 hover:text-white hover:opacity-70"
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

        <div className="md:col-span-3">
          <p className="text-[11px] font-medium leading-6 tracking-[0.16em] text-white/80">
            联系
          </p>
          <ul className="mt-5 space-y-2.5 text-sm leading-6 text-white/85">
            <li>
              <a
                href={`mailto:${site.email}`}
                className="break-all text-white/85 underline decoration-white/30 underline-offset-4 transition-[opacity,color] duration-300 hover:text-white hover:opacity-70"
              >
                {site.email}
              </a>
            </li>
            <li>{site.location}</li>
            <li>{site.availability}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="site-container flex flex-col gap-2 py-5 text-xs leading-6 text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {site.year} {site.name} 以代码与文字记录学习</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>React · TypeScript · Vite</p>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link
              to="/studio"
              className="text-white/60 underline decoration-white/25 underline-offset-4 transition-colors duration-300 hover:text-white hover:decoration-white/60"
            >
              写作台
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
