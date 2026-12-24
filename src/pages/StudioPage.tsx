import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MarkdownContent } from "../components/MarkdownContent";
import { PageIntro } from "../components/PageIntro";
import { Seo } from "../components/Seo";
import {
  estimateReadingMinutes,
  STUDIO_CONTENT_TYPES,
  studioContentConfig,
  suggestedStudioSlug,
  validateStudioPost,
  type StudioContentType,
  type StudioCreateResponse,
  type StudioFieldErrors,
} from "../lib/studio";
import { cn } from "../lib/utils";

type StudioFormState = {
  type: StudioContentType;
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  tags: string;
  content: string;
};

type StudioSessionState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "signed-out"; configured: boolean }
  | { status: "signed-in"; login: string };

const DRAFT_KEY = "tangsongyuan-studio-draft-v1";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  not_configured: "写作台的 GitHub 登录还没有配置完成。",
  oauth_denied: "你取消了 GitHub 授权，登录没有完成。",
  invalid_state: "GitHub 登录验证已失效，请再试一次。",
  oauth_failed: "GitHub 暂时没有完成登录，请稍后再试。",
  account_not_allowed: "这个 GitHub 账号没有写作台权限。",
};

function todayInLocalTime() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function emptyForm(type: StudioContentType = "note"): StudioFormState {
  return {
    type,
    title: "",
    slug: "",
    date: todayInLocalTime(),
    excerpt: "",
    tags: "",
    content: "",
  };
}

function loadSavedForm(): StudioFormState | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Partial<StudioFormState>;
    if (
      (candidate.type !== "note" && candidate.type !== "essay") ||
      typeof candidate.title !== "string" ||
      typeof candidate.slug !== "string" ||
      typeof candidate.date !== "string" ||
      typeof candidate.excerpt !== "string" ||
      typeof candidate.tags !== "string" ||
      typeof candidate.content !== "string"
    ) {
      return null;
    }
    return candidate as StudioFormState;
  } catch {
    return null;
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm leading-6 text-error">
      {message}
    </p>
  );
}

function splitTags(value: string) {
  return value
    .split(/[,，\n]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function StudioPage() {
  const [searchParams] = useSearchParams();
  const oauthError = searchParams.get("studio_error");
  const [initialForm] = useState<StudioFormState>(
    () => loadSavedForm() ?? emptyForm(),
  );
  const [session, setSession] = useState<StudioSessionState>({
    status: "loading",
  });
  const [sessionAttempt, setSessionAttempt] = useState(0);
  const [form, setForm] = useState<StudioFormState>(initialForm);
  const [slugTouched, setSlugTouched] = useState(() =>
    Boolean(initialForm.slug),
  );
  const [fieldErrors, setFieldErrors] = useState<StudioFieldErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<StudioCreateResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setSession({ status: "loading" });

    fetch("/api/studio/session", {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        const contentType = response.headers.get("content-type") ?? "";
        if (!response.ok || !contentType.includes("application/json")) {
          throw new Error("Studio API unavailable");
        }
        const data: unknown = await response.json();
        if (!data || typeof data !== "object") throw new Error("Invalid session");
        const payload = data as {
          authenticated?: unknown;
          login?: unknown;
          configured?: unknown;
        };
        if (!active) return;
        if (payload.authenticated === true && typeof payload.login === "string") {
          setSession({ status: "signed-in", login: payload.login });
        } else {
          setSession({
            status: "signed-out",
            configured: payload.configured !== false,
          });
        }
      })
      .catch(() => {
        if (active && !controller.signal.aborted) {
          setSession({ status: "error" });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionAttempt]);

  useEffect(() => {
    try {
      const isEmpty =
        !form.title &&
        !form.slug &&
        !form.excerpt &&
        !form.tags &&
        !form.content;
      if (isEmpty) window.sessionStorage.removeItem(DRAFT_KEY);
      else window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // A blocked storage area should not block writing.
    }
  }, [form]);

  useEffect(() => {
    if (slugTouched) return;
    setForm((current) => ({
      ...current,
      slug: suggestedStudioSlug(current.type, current.title, current.date),
    }));
  }, [form.type, form.title, form.date, slugTouched]);

  const previewMinutes = useMemo(
    () => estimateReadingMinutes(form.content),
    [form.content],
  );

  function updateField<K extends keyof StudioFormState>(
    key: K,
    value: StudioFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    if (key !== "type") {
      setFieldErrors((current) => ({ ...current, [key]: undefined }));
    }
    setNotice(null);
  }

  async function handleLogout() {
    setSubmitting(true);
    try {
      await fetch("/api/studio/logout", { method: "POST" });
    } finally {
      setSubmitting(false);
      setSession({ status: "signed-out", configured: true });
      setSuccess(null);
      setNotice(null);
      setFieldErrors({});
      setForm(emptyForm(form.type));
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Nothing else to do when storage is unavailable.
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    setSuccess(null);

    const payload = {
      type: form.type,
      title: form.title,
      slug: form.slug,
      date: form.date,
      excerpt: form.excerpt,
      tags: splitTags(form.tags),
      content: form.content,
    };
    const check = validateStudioPost(payload);
    if (!check.ok) {
      setFieldErrors(check.errors);
      setNotice("请检查标出的字段。");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/studio/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        // The response is handled as a plain failure below.
      }

      if (!response.ok) {
        const failure = data as
          | { error?: { message?: unknown; fields?: StudioFieldErrors } }
          | null;
        if (failure?.error?.fields) setFieldErrors(failure.error.fields);
        if (response.status === 401) {
          setSession({ status: "signed-out", configured: true });
          setNotice(
            "GitHub 登录已失效。请重新登录；表单内容会保存在当前浏览器标签页里。",
          );
          return;
        }
        setNotice(
          typeof failure?.error?.message === "string"
            ? failure.error.message
            : "这次提交没有成功，请稍后再试。",
        );
        return;
      }

      if (
        !data ||
        typeof data !== "object" ||
        (data as { ok?: unknown }).ok !== true
      ) {
        setNotice("GitHub 返回了无法识别的结果。请先查看仓库提交记录，再决定是否重试。");
        return;
      }

      setSuccess(data as StudioCreateResponse);
      setFieldErrors({});
      setSlugTouched(false);
      setForm(emptyForm(form.type));
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Nothing else to do when storage is unavailable.
      }
    } catch {
      setNotice(
        "网络暂时没有回应。内容仍保留在表单里；不确定是否已提交时，请先查看 GitHub 提交记录。",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleContinue() {
    setSuccess(null);
    setNotice(null);
    setFieldErrors({});
    setSlugTouched(false);
    setForm(emptyForm(success?.type ?? "note"));
  }

  const loginUnavailable =
    session.status === "signed-out" && session.configured === false;

  return (
    <>
      <Seo
        title="写作台"
        description="站主使用的笔记与随笔写作台。"
        path="/studio"
        noIndex
      />

      <PageIntro
        index="Studio"
        label="写作台"
        title="写作台"
        description="写一篇新的笔记或随笔。发布后 Cloudflare Pages 会自动重新构建这个静态网站。"
        meta="仅站主 / GitHub 登录"
      />

      <section className="site-container pb-20 pt-10 sm:pb-28 lg:pb-36">
        {oauthError && (
          <p
            role="alert"
            className="mb-8 max-w-3xl border border-error/40 bg-paper-soft px-5 py-4 text-sm leading-7 text-error"
          >
            {OAUTH_ERROR_MESSAGES[oauthError] ?? "GitHub 登录没有完成，请再试一次。"}
          </p>
        )}

        {session.status === "loading" && (
          <p role="status" className="text-sm leading-7 text-ink-muted">
            正在确认登录状态…
          </p>
        )}

        {session.status === "error" && (
          <div
            role="alert"
            className="max-w-2xl border-y border-line py-8 text-sm leading-7 text-ink-soft"
          >
            <p>写作台服务暂时连不上。请检查网络后重试。</p>
            <button
              type="button"
              className="btn-secondary mt-5"
              onClick={() => setSessionAttempt((value) => value + 1)}
            >
              重新连接
            </button>
          </div>
        )}

        {session.status === "signed-out" && (
          <div className="max-w-2xl border-y border-line py-9">
            {notice && (
              <p
                role="alert"
                className="mb-5 border border-error/40 bg-paper-soft px-5 py-4 text-sm leading-7 text-error"
              >
                {notice}
              </p>
            )}
            <p className="text-sm leading-8 text-ink-soft">
              写作台只对站主开放。使用 GitHub 登录后，就可以新建一篇笔记或随笔。
            </p>
            {loginUnavailable ? (
              <p role="alert" className="mt-4 text-sm leading-7 text-error">
                写作台的登录配置还没有完成，请稍后再来。
              </p>
            ) : (
              <a className="btn-primary mt-6" href="/api/studio/login">
                使用 GitHub 登录
              </a>
            )}
            <p className="mt-5 text-xs leading-6 text-ink-muted">
              仅允许 GitHub 账号 Tribull-Lee。登录后可随时从{" "}
              <Link to="/" className="underline underline-offset-4">
                首页
              </Link>{" "}
              返回。
            </p>
          </div>
        )}

        {session.status === "signed-in" && (
          <>
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4 text-sm">
              <p className="text-ink-soft">
                已登录 <span className="font-mono">@{session.login}</span>
              </p>
              <button
                type="button"
                className="link-quiet disabled:opacity-50"
                onClick={handleLogout}
                disabled={submitting}
              >
                退出登录
              </button>
            </div>

            {success ? (
              <div
                role="status"
                aria-live="polite"
                className="max-w-3xl border border-pine/30 bg-paper-soft px-5 py-8 sm:px-8"
              >
                <p className="eyebrow">已提交</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
                  文章已经提交到 GitHub。
                </h2>
                <p className="mt-4 text-sm leading-8 text-ink-soft">
                  Cloudflare Pages 通常会在 1–2 分钟内完成自动构建。构建成功后，文章会出现在{" "}
                  <span className="break-all font-mono text-xs">{success.url}</span>{" "}
                  的公开页面上，以及笔记或随笔列表和首页中。
                </p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                  <a
                    className="underline underline-offset-4"
                    href={success.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看线上地址（构建后可用）
                  </a>
                  <a
                    className="underline underline-offset-4"
                    href={success.commitUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看 GitHub 提交
                  </a>
                </div>
                <button
                  type="button"
                  className="btn-secondary mt-7"
                  onClick={handleContinue}
                >
                  继续写下一篇
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <fieldset>
                  <legend className="field-label">类型</legend>
                  <div className="mt-2 grid max-w-md grid-cols-2 gap-3">
                    {STUDIO_CONTENT_TYPES.map((type) => (
                      <label
                        key={type}
                        className={cn(
                          "flex cursor-pointer flex-col gap-1 border px-4 py-3 transition-colors duration-200",
                          form.type === type
                            ? "border-pine bg-pine text-white"
                            : "border-line bg-transparent text-ink hover:border-ink/60",
                        )}
                      >
                        <input
                          type="radio"
                          name="studio-type"
                          value={type}
                          checked={form.type === type}
                          onChange={() => {
                            updateField("type", type);
                            setFieldErrors((current) => ({
                              ...current,
                              type: undefined,
                              tags: undefined,
                            }));
                          }}
                          className="sr-only"
                        />
                        <span className="text-sm font-medium">
                          {studioContentConfig[type].label}
                        </span>
                        <span className="text-xs opacity-75">
                          {type === "note" ? "技术笔记" : "个人随笔"}
                        </span>
                      </label>
                    ))}
                  </div>
                  <FieldError id="studio-type-error" message={fieldErrors.type} />
                </fieldset>

                <div className="grid gap-6 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label htmlFor="studio-title" className="field-label">
                      标题
                    </label>
                    <input
                      id="studio-title"
                      name="title"
                      className="field-input"
                      value={form.title}
                      onChange={(event) => updateField("title", event.target.value)}
                      maxLength={120}
                      autoComplete="off"
                      aria-invalid={Boolean(fieldErrors.title)}
                      aria-describedby={
                        fieldErrors.title ? "studio-title-error" : undefined
                      }
                      placeholder="给这篇文章起个标题"
                    />
                    <FieldError id="studio-title-error" message={fieldErrors.title} />
                  </div>
                  <div>
                    <label htmlFor="studio-date" className="field-label">
                      日期
                    </label>
                    <input
                      id="studio-date"
                      name="date"
                      type="date"
                      className="field-input"
                      value={form.date}
                      onChange={(event) => updateField("date", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.date)}
                      aria-describedby={
                        fieldErrors.date ? "studio-date-error" : undefined
                      }
                    />
                    <FieldError id="studio-date-error" message={fieldErrors.date} />
                  </div>
                </div>

                <div>
                  <label htmlFor="studio-slug" className="field-label">
                    链接标识（slug）
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-ink-muted">
                      /{studioContentConfig[form.type].directory}/
                    </span>
                    <input
                      id="studio-slug"
                      name="slug"
                      className="field-input min-w-[12rem] flex-1 font-mono text-sm"
                      value={form.slug}
                      onChange={(event) => {
                        setSlugTouched(true);
                        updateField("slug", event.target.value);
                      }}
                      maxLength={80}
                      autoComplete="off"
                      spellCheck={false}
                      aria-invalid={Boolean(fieldErrors.slug)}
                      aria-describedby={
                        fieldErrors.slug ? "studio-slug-error" : "studio-slug-help"
                      }
                      placeholder="example-post"
                    />
                    <button
                      type="button"
                      className="link-quiet text-xs"
                      onClick={() => {
                        setSlugTouched(false);
                        setFieldErrors((current) => ({
                          ...current,
                          slug: undefined,
                        }));
                      }}
                    >
                      重新生成
                    </button>
                  </div>
                  <p id="studio-slug-help" className="mt-2 text-xs leading-6 text-ink-muted">
                    小写字母、数字和单个连字符。这是文章的固定链接，发布后不要改。
                  </p>
                  <FieldError id="studio-slug-error" message={fieldErrors.slug} />
                </div>

                {form.type === "note" && (
                  <div>
                    <label htmlFor="studio-tags" className="field-label">
                      标签（可选）
                    </label>
                    <input
                      id="studio-tags"
                      name="tags"
                      className="field-input"
                      value={form.tags}
                      onChange={(event) => updateField("tags", event.target.value)}
                      autoComplete="off"
                      aria-invalid={Boolean(fieldErrors.tags)}
                      aria-describedby={
                        fieldErrors.tags ? "studio-tags-error" : "studio-tags-help"
                      }
                      placeholder="React, 性能, 工程实践"
                    />
                    <p id="studio-tags-help" className="mt-2 text-xs leading-6 text-ink-muted">
                      用中文逗号或英文逗号分隔，最多 8 个。
                    </p>
                    <FieldError id="studio-tags-error" message={fieldErrors.tags} />
                  </div>
                )}

                <div>
                  <label htmlFor="studio-excerpt" className="field-label">
                    摘要（可选）
                  </label>
                  <textarea
                    id="studio-excerpt"
                    name="excerpt"
                    className="field-input min-h-20 resize-y py-2"
                    value={form.excerpt}
                    onChange={(event) => updateField("excerpt", event.target.value)}
                    maxLength={240}
                    rows={2}
                    aria-invalid={Boolean(fieldErrors.excerpt)}
                    aria-describedby={
                      fieldErrors.excerpt ? "studio-excerpt-error" : undefined
                    }
                    placeholder="留空会自动取正文开头约 120 字"
                  />
                  <FieldError id="studio-excerpt-error" message={fieldErrors.excerpt} />
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                  <div>
                    <label htmlFor="studio-content" className="field-label">
                      正文 · Markdown
                    </label>
                    <textarea
                      id="studio-content"
                      name="content"
                      className="field-input min-h-[28rem] resize-y px-3 py-3 font-mono text-sm leading-7"
                      value={form.content}
                      onChange={(event) => updateField("content", event.target.value)}
                      maxLength={50_000}
                      spellCheck={false}
                      aria-invalid={Boolean(fieldErrors.content)}
                      aria-describedby={
                        fieldErrors.content ? "studio-content-error" : "studio-content-help"
                      }
                      placeholder={"从这里开始写正文。\n\n支持标题、列表、引用、表格、代码块和图片链接。"}
                    />
                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs leading-6 text-ink-muted">
                      <p id="studio-content-help">
                        可以使用 Markdown；原始 HTML 不会被执行。
                      </p>
                      <p>约 {previewMinutes} 分钟</p>
                    </div>
                    <FieldError id="studio-content-error" message={fieldErrors.content} />
                  </div>

                  <div
                    role="region"
                    aria-label="Markdown 实时预览"
                    className="min-w-0 border border-line bg-paper px-5 py-6 sm:px-7"
                  >
                    <p className="eyebrow">实时预览</p>
                    <p className="mt-4 font-display text-2xl font-medium leading-snug tracking-[-0.03em] text-ink sm:text-3xl">
                      {form.title.trim() || "未命名文章"}
                    </p>
                    {form.excerpt.trim() && (
                      <p className="mt-3 text-sm leading-7 text-ink-muted">
                        {form.excerpt.trim()}
                      </p>
                    )}
                    <div className="mt-7 border-t border-line pt-6">
                      {form.content.trim() ? (
                        <MarkdownContent content={form.content} />
                      ) : (
                        <p className="text-sm leading-7 text-ink-muted">
                          开始写正文后，这里会显示排版后的预览。
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {notice && (
                  <p
                    role="alert"
                    className="max-w-3xl border border-error/40 bg-paper-soft px-5 py-4 text-sm leading-7 text-error"
                  >
                    {notice}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-6">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? "正在提交…" : "提交并发布"}
                  </button>
                  <p className="text-xs leading-6 text-ink-muted">
                    会创建一次 GitHub 提交，并由 Cloudflare Pages 自动上线。
                  </p>
                </div>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
