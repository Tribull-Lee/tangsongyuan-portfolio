import type { RefObject } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../content/site";
import { cn, isExternalHref } from "../lib/utils";
import { EmailButton } from "./EmailButton";

type MobileMenuToggleProps = {
  open: boolean;
  overlay: boolean;
  onToggle: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
};

export function MobileMenuToggle({
  open,
  overlay,
  onToggle,
  buttonRef,
}: MobileMenuToggleProps) {
  const barColor = open || overlay ? "bg-white" : "bg-ink";
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={open ? "关闭菜单" : "打开菜单"}
      aria-expanded={open}
      aria-controls="mobile-menu"
      onClick={onToggle}
      className={cn(
        "z-50 flex h-10 w-10 items-center justify-center p-0 sm:hidden",
        overlay
          ? "theme-dark anim-fade-up absolute right-4 top-4"
          : "fixed right-4 top-4",
        open && "pointer-events-none",
      )}
      style={overlay ? { animationDelay: "900ms" } : undefined}
    >
      <span className="relative block h-4 w-6" aria-hidden="true">
        <span
          className={cn(
            "absolute left-0 top-0 block h-[1.5px] w-6 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]",
            barColor,
            open && "translate-y-[7px] rotate-45",
          )}
        />
        <span
          className={cn(
            "absolute left-0 top-[7px] block h-[1.5px] w-6 transition-opacity duration-300",
            barColor,
            open ? "opacity-0" : "opacity-100",
          )}
        />
        <span
          className={cn(
            "absolute left-0 top-[14px] block h-[1.5px] w-6 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]",
            barColor,
            open && "-translate-y-[7px] -rotate-45",
          )}
        />
      </span>
    </button>
  );
}

type MobileDrawerProps = {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
};

const revealClass =
  "transition-[transform,opacity] duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)]";

export function MobileDrawer({
  open,
  onClose,
  panelRef,
}: MobileDrawerProps) {
  return (
    <>
      <div
        data-testid="mobile-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "theme-dark fixed inset-0 z-40 bg-[#0b1514]/65 backdrop-blur-sm transition-opacity duration-500 sm:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-label="站内菜单"
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        className={cn(
          "theme-dark fixed inset-y-0 right-0 z-40 flex w-[80%] max-w-sm flex-col gap-10 overflow-y-auto bg-pine-deep px-8 py-10 text-white transition-transform duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)] sm:hidden",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <button
          type="button"
          aria-label="关闭菜单"
          onClick={onClose}
          className={cn(
            "absolute right-6 top-6 z-50 flex h-[26px] w-[26px] items-center justify-center p-0 text-white",
            open
              ? "rotate-0 opacity-100"
              : "pointer-events-none rotate-90 opacity-0",
          )}
          style={{
            transition:
              "transform 500ms cubic-bezier(0.76, 0, 0.24, 1), opacity 400ms",
            transitionDelay: open ? "300ms" : "0ms",
          }}
        >
          <X size={26} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div>
          <p
            id="mobile-site-index-label"
            className={cn(
              "mb-4 text-xs uppercase leading-[normal] tracking-[0.2em] text-white/65",
              revealClass,
              open
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0",
            )}
            style={{ transitionDelay: open ? "250ms" : "0ms" }}
          >
            站内索引
          </p>
          <nav aria-labelledby="mobile-site-index-label">
            {site.navigation.map((item, index) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  "block text-4xl leading-tight text-white",
                  revealClass,
                  open
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0",
                )}
                style={{
                  transitionDelay: open ? `${300 + index * 80}ms` : "0ms",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <p
            id="mobile-find-me-label"
            className={cn(
              "mb-4 text-xs uppercase leading-[normal] tracking-[0.2em] text-white/65",
              revealClass,
              open
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0",
            )}
            style={{ transitionDelay: open ? "700ms" : "0ms" }}
          >
            关注我
          </p>
          <ul
            aria-labelledby="mobile-find-me-label"
            className="flex flex-wrap gap-x-6 gap-y-3"
          >
            {site.socials.map((social, index) => {
              const external = isExternalHref(social.href);
              return (
                <li key={social.label}>
                  {social.action === "email" ? (
                    <EmailButton
                      className={cn(
                        "inline-block text-sm leading-[normal] text-white",
                        revealClass,
                        open
                          ? "translate-y-0 opacity-100"
                          : "translate-y-6 opacity-0",
                      )}
                      style={{
                        transitionDelay: open
                          ? `${760 + index * 60}ms`
                          : "0ms",
                      }}
                    />
                  ) : (
                    <a
                      href={social.href}
                      {...(external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      onClick={onClose}
                      className={cn(
                        "inline-block text-sm leading-[normal] text-white",
                        revealClass,
                        open
                          ? "translate-y-0 opacity-100"
                          : "translate-y-6 opacity-0",
                      )}
                      style={{
                        transitionDelay: open
                          ? `${760 + index * 60}ms`
                          : "0ms",
                      }}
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
        </div>
      </aside>
    </>
  );
}
