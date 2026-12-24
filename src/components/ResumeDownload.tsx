import { useEffect, useState } from "react";

type ResumeStatus = "checking" | "available" | "unavailable";

export function ResumeDownload() {
  const [status, setStatus] = useState<ResumeStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    async function checkResume() {
      try {
        const response = await fetch("/resume.pdf", {
          method: "HEAD",
          cache: "no-store",
          signal: controller.signal,
        });
        const contentType = response.headers.get("content-type") ?? "";
        const isPdf =
          response.ok &&
          /application\/pdf|application\/octet-stream/i.test(contentType);
        setStatus(isPdf ? "available" : "unavailable");
      } catch {
        if (!controller.signal.aborted) setStatus("unavailable");
      }
    }

    void checkResume();
    return () => controller.abort();
  }, []);

  if (status === "available") {
    return (
      <a href="/resume.pdf" download className="btn-primary">
        下载简历
        <span aria-hidden="true">↓</span>
      </a>
    );
  }

  if (status === "checking") {
    return (
      <button type="button" className="btn-secondary" disabled aria-busy="true">
        正在检查简历…
      </button>
    );
  }

  return (
    <div>
      <button type="button" className="btn-secondary" disabled>
        简历准备中
      </button>
      <p className="mt-2 text-xs leading-6 text-ink-muted">
        PDF 简历尚未提供，可先通过邮箱或 GitHub 了解我的项目与笔记。
      </p>
    </div>
  );
}
