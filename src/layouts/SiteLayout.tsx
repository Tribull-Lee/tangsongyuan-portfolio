import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ErrorBoundary, PageErrorFallback } from "../components/ErrorBoundary";
import { MobileDrawer, MobileMenuToggle } from "../components/MobileMenu";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function RouteLoading() {
  return (
    <div
      role="status"
      className="site-container py-24 text-sm leading-7 text-ink-muted"
    >
      正在打开页面…
    </div>
  );
}

export function SiteLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 640px)");
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktopQuery.addEventListener("change", handleBreakpointChange);
    return () =>
      desktopQuery.removeEventListener("change", handleBreakpointChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const panel = panelRef.current;
    if (!panel) return;

    const trigger = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          getComputedStyle(element).visibility !== "hidden" &&
          !element.hasAttribute("inert") &&
          element.getAttribute("aria-hidden") !== "true",
      );

    const focusTimer = window.setTimeout(() => {
      const items = getFocusable();
      (items[0] ?? panel).focus({ preventScroll: true });
    }, 100);

    // A native modal dialog (for example the email dialog) owns keyboard
    // handling and focus trapping until it is dismissed.
    const hasOpenDialog = () => document.querySelector("dialog[open]") !== null;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (hasOpenDialog()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const activeIsInside = active ? panel.contains(active) : false;

      if (event.shiftKey) {
        if (active === first || !activeIsInside) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !activeIsInside) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (hasOpenDialog()) return;

      const target = event.target as Node | null;
      if (!target || panel.contains(target) || trigger?.contains(target)) {
        return;
      }
      const items = getFocusable();
      (items[0] ?? panel).focus({ preventScroll: true });
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      if (trigger && document.contains(trigger)) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [closeMenu, menuOpen]);

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <a
        href="#main-content"
        className="skip-link theme-dark"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        跳到主要内容
      </a>

      <div inert={menuOpen ? true : undefined}>
        <SiteHeader overlay={isHome} />
        <main id="main-content" tabIndex={-1} className="outline-none">
          <ErrorBoundary
            resetKey={location.pathname}
            fallback={<PageErrorFallback />}
          >
            <Suspense fallback={<RouteLoading />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        <SiteFooter />
      </div>

      <MobileMenuToggle
        open={menuOpen}
        overlay={isHome}
        onToggle={() => setMenuOpen((value) => !value)}
        buttonRef={menuButtonRef}
      />
      <MobileDrawer open={menuOpen} onClose={closeMenu} panelRef={panelRef} />
    </div>
  );
}
