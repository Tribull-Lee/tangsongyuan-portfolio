import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "../functions/api/studio/[[path]]";
import {
  createSessionCookie,
  OAUTH_STATE_COOKIE,
  readCookie,
  readStudioSession,
  SESSION_COOKIE,
} from "../functions/_lib/studioAuth";
import {
  parseMarkdownDocument,
  serializeMarkdownDocument,
} from "../src/lib/markdownFrontmatter";
import {
  estimateReadingMinutes,
  isValidStudioDate,
  validateStudioPost,
} from "../src/lib/studio";

const ORIGIN = "https://tangsongyuan-portfolio.pages.dev";
const SECRET = "a-test-session-secret-that-is-long-enough-for-tests";
const ENV = {
  GITHUB_CLIENT_ID: "client-id",
  GITHUB_CLIENT_SECRET: "client-secret",
  SESSION_SECRET: SECRET,
  STUDIO_ALLOWED_GITHUB_LOGIN: "Tribull-Lee",
  STUDIO_ORIGIN: ORIGIN,
};

async function sessionCookie(login = "Tribull-Lee") {
  const header = await createSessionCookie(login, "github-token", SECRET);
  return header.split(";")[0];
}

function baseInput(overrides: Record<string, unknown> = {}) {
  return {
    type: "note",
    title: "写作台测试笔记",
    slug: "studio-test-note",
    date: "2026-12-24",
    excerpt: "",
    tags: ["测试", " 测试 ", " React "],
    content: "## 小标题\n\n这是一段带有 `code` 的正文。",
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("markdown frontmatter", () => {
  it("round-trips metadata and content without changing the body", () => {
    const data = {
      title: "标题：带冒号与引号「测试」",
      date: "2026-12-24",
      excerpt: "摘要里有逗号，也有---横线。",
      tags: ["React", "性能"],
      readingMinutes: 3,
    };
    const content = "第一段\n\n---\n\n## 小标题\n\n```ts\nconst x = 1;\n```\n";
    const source = serializeMarkdownDocument(data, content);
    const parsed = parseMarkdownDocument(source);

    expect(parsed.data).toEqual(data);
    expect(parsed.content).toBe(content);
  });

  it("rejects missing or malformed frontmatter", () => {
    expect(() => parseMarkdownDocument("plain markdown")).toThrow(/frontmatter/);
    expect(() => parseMarkdownDocument("---\n- just\n- a list\n---\nbody")).toThrow(
      /字段对象/,
    );
  });
});

describe("studio payload validation", () => {
  it("normalizes tags, derives an excerpt, and estimates reading time", () => {
    const result = validateStudioPost(baseInput());
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.tags).toEqual(["测试", "React"]);
    expect(result.value.excerpt).toContain("小标题");
    expect(result.value.excerpt.length).toBeLessThanOrEqual(121);
    expect(result.value.readingMinutes).toBeGreaterThanOrEqual(1);
    expect(result.value.readingMinutes).toBe(
      estimateReadingMinutes(result.value.content),
    );
  });

  it("rejects invalid dates, slugs, and blank content", () => {
    expect(isValidStudioDate("2026-02-30")).toBe(false);
    expect(isValidStudioDate("2026-2-3")).toBe(false);
    expect(isValidStudioDate("2026-12-24")).toBe(true);

    const result = validateStudioPost(
      baseInput({
        date: "2026-02-30",
        slug: "../escape",
        content: "  ",
      }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.date).toBeTruthy();
    expect(result.errors.slug).toBeTruthy();
    expect(result.errors.content).toBeTruthy();
  });

  it("drops note tags for essay payloads", () => {
    const result = validateStudioPost(baseInput({ type: "essay", tags: ["x"] }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.tags).toEqual([]);
  });
});

describe("studio session cookies", () => {
  it("encrypts the GitHub token in a secure HttpOnly cookie", async () => {
    const header = await createSessionCookie("Tribull-Lee", "github-token", SECRET);
    const token = readCookie(
      new Request(ORIGIN, { headers: { Cookie: header.split(";")[0] } }),
      SESSION_COOKIE,
    );

    expect(header).toContain("HttpOnly");
    expect(header).toContain("Secure");
    expect(header).toContain("SameSite=Lax");
    expect(header).not.toContain("github-token");
    expect(token).toBeTruthy();

    const request = new Request(ORIGIN, { headers: { Cookie: header.split(";")[0] } });
    const session = await readStudioSession(request, ENV);
    expect(session?.login).toBe("Tribull-Lee");
    expect(session?.token).toBe("github-token");
  });

  it("rejects tampered cookies and other GitHub accounts", async () => {
    const header = await createSessionCookie("Tribull-Lee", "github-token", SECRET);
    const cookie = header.split(";")[0];
    const tampered = `${cookie.slice(0, -3)}abc`;
    const tamperedRequest = new Request(ORIGIN, {
      headers: { Cookie: tampered },
    });
    expect(await readStudioSession(tamperedRequest, ENV)).toBeNull();

    const stranger = await sessionCookie("someone-else");
    const strangerRequest = new Request(ORIGIN, { headers: { Cookie: stranger } });
    expect(await readStudioSession(strangerRequest, ENV)).toBeNull();
  });
});

describe("create post API", () => {
  it("creates a note through one GitHub Contents API commit", async () => {
    const cookie = await sessionCookie();
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === "PUT") {
        return jsonResponse(
          {
            commit: {
              sha: "abc123",
              html_url:
                "https://github.com/Tribull-Lee/tangsongyuan-portfolio/commit/abc123",
            },
          },
          201,
        );
      }
      return jsonResponse({ message: "Not Found" }, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const request = new Request(`${ORIGIN}/api/studio/posts`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: ORIGIN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(baseInput()),
    });
    const response = await onRequest({ request, env: ENV });
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toMatchObject({
      ok: true,
      type: "note",
      slug: "studio-test-note",
      commitSha: "abc123",
      commitUrl: "https://github.com/Tribull-Lee/tangsongyuan-portfolio/commit/abc123",
      url: `${ORIGIN}/notes/studio-test-note`,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [getUrl, getInit] = fetchMock.mock.calls[0];
    expect(String(getUrl)).toBe(
      "https://api.github.com/repos/Tribull-Lee/tangsongyuan-portfolio/contents/src/content/notes/studio-test-note.md?ref=main",
    );
    expect((getInit?.headers as Record<string, string>).Authorization).toBe(
      "Bearer github-token",
    );

    const [putUrl, putInit] = fetchMock.mock.calls[1];
    expect(String(putUrl)).toContain("/contents/src/content/notes/studio-test-note.md");
    expect(putInit?.method).toBe("PUT");
    const putBody = JSON.parse(String(putInit?.body));
    expect(putBody.message).toBe("content: add note studio-test-note");
    expect(putBody.branch).toBe("main");

    const source = Buffer.from(putBody.content, "base64").toString("utf8");
    const document = parseMarkdownDocument(source);
    expect(document.data).toMatchObject({
      title: "写作台测试笔记",
      date: "2026-12-24",
      tags: ["测试", "React"],
    });
    expect(document.data.excerpt).toContain("小标题");
    expect(document.data).not.toHaveProperty("image");
    expect(document.content).toContain("## 小标题");
  });

  it("creates an essay under the essays directory", async () => {
    const cookie = await sessionCookie();
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === "PUT") {
        return jsonResponse(
          {
            commit: {
              sha: "essay123",
              html_url: "https://github.com/example/commit/essay123",
            },
          },
          201,
        );
      }
      return jsonResponse({ message: "Not Found" }, 404);
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/posts`, {
        method: "POST",
        headers: {
          Cookie: cookie,
          Origin: ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          baseInput({
            type: "essay",
            slug: "studio-test-essay",
            title: "写作台测试随笔",
          }),
        ),
      }),
      env: ENV,
    });
    expect(response.status).toBe(201);
    expect(fetchMock.mock.calls[1][0]).toContain(
      "/contents/src/content/essays/studio-test-essay.md",
    );
    const putBody = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    const document = parseMarkdownDocument(
      Buffer.from(putBody.content, "base64").toString("utf8"),
    );
    expect(document.data).not.toHaveProperty("tags");
  });

  it("refuses to overwrite an existing slug", async () => {
    const cookie = await sessionCookie();
    const fetchMock = vi.fn(async () => jsonResponse({ message: "existing" }, 200));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/posts`, {
        method: "POST",
        headers: {
          Cookie: cookie,
          Origin: ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(baseInput()),
      }),
      env: ENV,
    });
    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("slug_exists");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects unauthenticated and cross-origin writes before calling GitHub", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify(baseInput());

    const noCookie = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/posts`, {
        method: "POST",
        headers: { Origin: ORIGIN, "Content-Type": "application/json" },
        body,
      }),
      env: ENV,
    });
    expect(noCookie.status).toBe(401);

    const crossOrigin = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/posts`, {
        method: "POST",
        headers: {
          Cookie: await sessionCookie(),
          Origin: "https://evil.example",
          "Content-Type": "application/json",
        },
        body,
      }),
      env: ENV,
    });
    expect(crossOrigin.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces field errors without submitting to GitHub", async () => {
    const cookie = await sessionCookie();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/posts`, {
        method: "POST",
        headers: {
          Cookie: cookie,
          Origin: ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(baseInput({ slug: "invalid slug" })),
      }),
      env: ENV,
    });
    expect(response.status).toBe(400);
    const result = await response.json();
    expect(result.error.code).toBe("validation_failed");
    expect(result.error.fields.slug).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a session endpoint payload with and without a valid cookie", async () => {
    const unauth = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/session`),
      env: ENV,
    });
    expect(await unauth.json()).toEqual({ authenticated: false, configured: true });

    const auth = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/session`, {
        headers: { Cookie: await sessionCookie() },
      }),
      env: ENV,
    });
    expect(await auth.json()).toEqual({
      authenticated: true,
      login: "Tribull-Lee",
    });
  });
});

describe("GitHub OAuth flow", () => {
  it("starts GitHub authorization with a state cookie", async () => {
    const response = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/login`),
      env: ENV,
    });
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("Location")!);
    expect(location.origin).toBe("https://github.com");
    expect(location.pathname).toBe("/login/oauth/authorize");
    expect(location.searchParams.get("client_id")).toBe("client-id");
    expect(location.searchParams.get("redirect_uri")).toBe(
      `${ORIGIN}/api/studio/callback`,
    );
    expect(location.searchParams.get("scope")).toBe("read:user public_repo");
    const state = location.searchParams.get("state");
    expect(state).toBeTruthy();

    const stateCookie = response.headers
      .getSetCookie()
      .find((cookie) => cookie.startsWith(`${OAUTH_STATE_COOKIE}=`));
    expect(stateCookie).toContain(`=${state};`);
    expect(stateCookie).toContain("HttpOnly");
    expect(stateCookie).toContain("Secure");
  });

  it("exchanges the callback code and creates an encrypted session", async () => {
    const login = await onRequest({
      request: new Request(`${ORIGIN}/api/studio/login`),
      env: ENV,
    });
    const location = new URL(login.headers.get("Location")!);
    const state = location.searchParams.get("state")!;
    const stateCookie = login.headers
      .getSetCookie()
      .find((cookie) => cookie.startsWith(`${OAUTH_STATE_COOKIE}=`))!
      .split(";")[0];

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === "https://github.com/login/oauth/access_token") {
        return jsonResponse({ access_token: "github-oauth-token" });
      }
      if (String(input) === "https://api.github.com/user") {
        return jsonResponse({ login: "Tribull-Lee" });
      }
      return jsonResponse({ message: "unexpected" }, 500);
    });
    vi.stubGlobal("fetch", fetchMock);

    const callback = await onRequest({
      request: new Request(
        `${ORIGIN}/api/studio/callback?code=one-time-code&state=${encodeURIComponent(state)}`,
        { headers: { Cookie: stateCookie } },
      ),
      env: ENV,
    });
    expect(callback.status).toBe(302);
    expect(callback.headers.get("Location")).toBe(`${ORIGIN}/studio`);
    const cookies = callback.headers.getSetCookie();
    expect(cookies.some((cookie) => cookie.startsWith(`${OAUTH_STATE_COOKIE}=;`))).toBe(
      true,
    );
    const sessionCookie = cookies.find((cookie) =>
      cookie.startsWith(`${SESSION_COOKIE}=`),
    );
    expect(sessionCookie).toContain("HttpOnly");
    const session = await readStudioSession(
      new Request(ORIGIN, { headers: { Cookie: sessionCookie!.split(";")[0] } }),
      ENV,
    );
    expect(session?.login).toBe("Tribull-Lee");
    expect(session?.token).toBe("github-oauth-token");

    const tokenCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes("access_token"),
    );
    const tokenBody = tokenCall?.[1]?.body;
    expect(tokenBody).toBeInstanceOf(URLSearchParams);
    expect((tokenBody as URLSearchParams).get("code")).toBe("one-time-code");
    expect((tokenBody as URLSearchParams).get("client_secret")).toBe(
      "client-secret",
    );
  });

  it("rejects a callback with a missing or mismatched state without calling GitHub", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequest({
      request: new Request(
        `${ORIGIN}/api/studio/callback?code=one-time-code&state=wrong`,
        { headers: { Cookie: `${OAUTH_STATE_COOKIE}=expected` } },
      ),
      env: ENV,
    });
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(
      `${ORIGIN}/studio?studio_error=invalid_state`,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
