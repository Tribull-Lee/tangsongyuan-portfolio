import { Component, type ErrorInfo, type ReactNode } from "react";
import { site } from "../content/site";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
  resetKey?: string | number;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("页面渲染出错：", error, info);
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps) {
    if (
      previousProps.resetKey !== this.props.resetKey &&
      this.state.hasError
    ) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function PageErrorFallback() {
  return (
    <section className="site-container py-24 sm:py-36" role="alert">
      <p className="eyebrow">出了点小差错</p>
      <h1 className="display-title mt-6 text-[clamp(3rem,7vw,6.5rem)]">
        这一页暂时无法显示。
      </h1>
      <p className="mt-6 max-w-xl text-base leading-8 text-ink-muted">
        可能是内容在加载时遇到了意外。你可以重新载入这一页，或者先回到首页继续浏览。
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary"
          onClick={() => window.location.reload()}
        >
          重新载入
        </button>
        <a href="/" className="btn-secondary">
          返回首页
        </a>
      </div>
    </section>
  );
}

export function FatalErrorFallback() {
  return (
    <main className="flex min-h-[100svh] items-center bg-paper px-6 py-20 text-ink">
      <div className="mx-auto w-full max-w-2xl">
        <p className="eyebrow">网站暂时中断</p>
        <h1 className="display-title mt-6 text-[clamp(2.75rem,7vw,5.5rem)]">
          页面没有顺利打开。
        </h1>
        <p className="mt-6 text-base leading-8 text-ink-muted">
          请重新载入页面再试一次。如果问题仍然存在，可以直接写信联系：
          <a
            className="ml-1 text-pine underline underline-offset-4"
            href={`mailto:${site.email}`}
          >
            {site.email}
          </a>
          。
        </p>
        <button
          type="button"
          className="btn-primary mt-8"
          onClick={() => window.location.reload()}
        >
          重新载入
        </button>
      </div>
    </main>
  );
}
