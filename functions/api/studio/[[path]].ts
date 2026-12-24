import {
  clearCookie,
  createSessionCookie,
  getStudioOrigin,
  hasStudioAuthConfig,
  isAllowedLogin,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
  randomToken,
  readCookie,
  readStudioSession,
  serializeCookie,
  SESSION_COOKIE,
  type StudioEnv,
} from "../../_lib/studioAuth";
import {
  serializeStudioPost,
  studioCommitMessage,
  studioPostPath,
  studioPublicPath,
  validateStudioPost,
  type StudioApiError,
  type StudioCreateResponse,
  type StudioFieldErrors,
} from "../../../src/lib/studio";

const GITHUB_OAUTH_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_OAUTH_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_API_URL = "https://api.github.com";
const GITHUB_REPOSITORY = "Tribull-Lee/tangsongyuan-portfolio";
const GITHUB_BRANCH = "main";
const GITHUB_SCOPES = "read:user public_repo";
const GITHUB_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "tangsongyuan-portfolio-studio",
};

type PagesContext = {
  request: Request;
  env: StudioEnv;
};

class ApiFailure extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: StudioFieldErrors,
  ) {
    super(message);
  }
}

function json(body: unknown, status = 200, headers = new Headers()) {
  headers.set("Cache-Control", "no-store");
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

function failure(status: number, code: string, message: string, fields?: StudioFieldErrors) {
  const body: StudioApiError = { ok: false, error: { code, message, fields } };
  return json(body, status);
}

function redirectTo(location: string, headers = new Headers()) {
  headers.set("Cache-Control", "no-store");
  headers.set("Location", location);
  return new Response(null, { status: 302, headers });
}

function studioErrorRedirect(origin: string, code: string, headers = new Headers()) {
  headers.append("Set-Cookie", clearCookie(OAUTH_STATE_COOKIE));
  return redirectTo(`${origin}/studio?studio_error=${encodeURIComponent(code)}`, headers);
}

function assertSameOrigin(request: Request, env: StudioEnv) {
  const origin = request.headers.get("Origin");
  if (origin !== getStudioOrigin(env)) {
    throw new ApiFailure(403, "forbidden_origin", "只接受来自写作台的请求。");
  }
}

function assertJsonRequest(request: Request) {
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new ApiFailure(415, "unsupported_media_type", "请求格式不正确。");
  }
}

async function readJsonBody(request: Request) {
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > 200_000) {
    throw new ApiFailure(413, "payload_too_large", "内容过长，请缩短后重试。");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiFailure(400, "invalid_json", "提交的内容无法解析，请重试。");
  }
}

function githubAuthorization(token: string) {
  return { ...GITHUB_HEADERS, Authorization: `Bearer ${token}` };
}

function githubContentsUrl(path: string) {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/contents/${encodedPath}`;
}

function utf8ToBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

async function readGithubJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function handleLogin(env: StudioEnv) {
  const origin = getStudioOrigin(env);
  if (!hasStudioAuthConfig(env)) {
    return studioErrorRedirect(origin, "not_configured");
  }

  const state = randomToken(24);
  const authorize = new URL(GITHUB_OAUTH_AUTHORIZE_URL);
  authorize.searchParams.set("client_id", env.GITHUB_CLIENT_ID!);
  authorize.searchParams.set("redirect_uri", `${origin}/api/studio/callback`);
  authorize.searchParams.set("scope", GITHUB_SCOPES);
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("allow_signup", "false");

  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    serializeCookie(OAUTH_STATE_COOKIE, state, {
      maxAge: OAUTH_STATE_TTL_SECONDS,
    }),
  );
  return redirectTo(authorize.toString(), headers);
}

async function exchangeGithubCode(
  env: StudioEnv,
  code: string,
  redirectUri: string,
) {
  const response = await fetch(GITHUB_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": GITHUB_HEADERS["User-Agent"],
    },
    body: new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID!,
      client_secret: env.GITHUB_CLIENT_SECRET!,
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!response.ok) return null;
  const data = await readGithubJson<{ access_token?: unknown }>(response);
  return typeof data?.access_token === "string" ? data.access_token : null;
}

async function handleCallback(request: Request, env: StudioEnv) {
  const origin = getStudioOrigin(env);
  if (!hasStudioAuthConfig(env)) {
    return studioErrorRedirect(origin, "not_configured");
  }

  const url = new URL(request.url);
  const headers = new Headers();
  if (url.searchParams.get("error")) {
    return studioErrorRedirect(origin, "oauth_denied", headers);
  }

  const expectedState = readCookie(request, OAUTH_STATE_COOKIE);
  const actualState = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  if (!expectedState || !actualState || expectedState !== actualState || !code) {
    return studioErrorRedirect(origin, "invalid_state", headers);
  }

  const redirectUri = `${origin}/api/studio/callback`;

  let accessToken: string | null = null;
  try {
    accessToken = await exchangeGithubCode(env, code, redirectUri);
  } catch {
    return studioErrorRedirect(origin, "oauth_failed", headers);
  }
  if (!accessToken) return studioErrorRedirect(origin, "oauth_failed", headers);

  let userResponse: Response;
  try {
    userResponse = await fetch(`${GITHUB_API_URL}/user`, {
      headers: githubAuthorization(accessToken),
    });
  } catch {
    return studioErrorRedirect(origin, "oauth_failed", headers);
  }
  if (!userResponse.ok) {
    return studioErrorRedirect(origin, "oauth_failed", headers);
  }

  const user = await readGithubJson<{ login?: unknown }>(userResponse);
  if (typeof user?.login !== "string" || !isAllowedLogin(user.login, env)) {
    return studioErrorRedirect(origin, "account_not_allowed", headers);
  }

  headers.append("Set-Cookie", clearCookie(OAUTH_STATE_COOKIE));
  headers.append(
    "Set-Cookie",
    await createSessionCookie(user.login, accessToken, env.SESSION_SECRET!),
  );
  return redirectTo(`${origin}/studio`, headers);
}

async function handleSession(request: Request, env: StudioEnv) {
  const session = await readStudioSession(request, env);
  if (session) {
    return json({ authenticated: true, login: session.login });
  }
  const headers = new Headers();
  if (readCookie(request, SESSION_COOKIE)) {
    headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
  }
  return json(
    { authenticated: false, configured: hasStudioAuthConfig(env) },
    200,
    headers,
  );
}

async function handleLogout(request: Request, env: StudioEnv) {
  assertSameOrigin(request, env);
  const headers = new Headers();
  headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
  return json({ ok: true }, 200, headers);
}

async function handleCreatePost(request: Request, env: StudioEnv) {
  assertSameOrigin(request, env);
  assertJsonRequest(request);

  const session = await readStudioSession(request, env);
  if (!session) {
    throw new ApiFailure(401, "unauthorized", "登录已失效，请重新使用 GitHub 登录。");
  }

  const payload = await readJsonBody(request);
  const validation = validateStudioPost(payload);
  if (!validation.ok) {
    throw new ApiFailure(
      400,
      "validation_failed",
      "请检查标出的字段。",
      validation.errors,
    );
  }

  const post = validation.value;
  const path = studioPostPath(post.type, post.slug);
  const contentsUrl = githubContentsUrl(path);
  const githubHeaders = githubAuthorization(session.token);

  let existing: Response;
  try {
    existing = await fetch(`${contentsUrl}?ref=${GITHUB_BRANCH}`, {
      headers: githubHeaders,
    });
  } catch {
    throw new ApiFailure(502, "github_unreachable", "GitHub 暂时没有响应，请稍后再试。");
  }

  if (existing.status === 200) {
    throw new ApiFailure(409, "slug_exists", "这个 slug 已经有内容了，请换一个。", {
      slug: "这个 slug 已经存在，请换一个。",
    });
  }
  if (existing.status === 401) {
    const response = failure(401, "unauthorized", "GitHub 登录已失效，请重新登录。");
    response.headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
    return response;
  }
  if (existing.status !== 404) {
    throw new ApiFailure(502, "github_error", "GitHub 暂时无法完成检查，请稍后再试。");
  }

  const source = serializeStudioPost(post);
  let response: Response;
  try {
    response = await fetch(contentsUrl, {
      method: "PUT",
      headers: { ...githubHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: studioCommitMessage(post),
        content: utf8ToBase64(source),
        branch: GITHUB_BRANCH,
      }),
    });
  } catch {
    throw new ApiFailure(
      502,
      "github_unreachable",
      "无法确认 GitHub 是否收到提交。请先查看仓库提交记录，再决定是否重试。",
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      const unauthorized = failure(401, "unauthorized", "GitHub 登录已失效，请重新登录。");
      unauthorized.headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
      return unauthorized;
    }
    const upstream = await readGithubJson<{ message?: unknown }>(response);
    if (
      response.status === 422 &&
      typeof upstream?.message === "string" &&
      /sha|already exists/i.test(upstream.message)
    ) {
      throw new ApiFailure(409, "slug_exists", "这个 slug 已经有内容了，请换一个。", {
        slug: "这个 slug 已经存在，请换一个。",
      });
    }
    throw new ApiFailure(
      502,
      "github_rejected",
      "GitHub 没有接受这次提交。文章尚未发布，请稍后再试。",
    );
  }

  const result = await readGithubJson<{
    commit?: { sha?: unknown; html_url?: unknown };
  }>(response);
  if (
    typeof result?.commit?.sha !== "string" ||
    typeof result?.commit?.html_url !== "string"
  ) {
    throw new ApiFailure(
      502,
      "unexpected_response",
      "提交可能已经成功，但 GitHub 返回了无法识别的结果。请查看仓库提交记录。",
    );
  }

  const body: StudioCreateResponse = {
    ok: true,
    type: post.type,
    slug: post.slug,
    url: `${getStudioOrigin(env)}${studioPublicPath(post.type, post.slug)}`,
    commitUrl: result.commit.html_url,
    commitSha: result.commit.sha,
  };
  return json(body, 201);
}

async function route(request: Request, env: StudioEnv) {
  const url = new URL(request.url);
  const action = url.pathname.replace(/^\/api\/studio\/?/, "").replace(/\/$/, "");
  const method = request.method.toUpperCase();

  if (method === "GET" && action === "login") return handleLogin(env);
  if (method === "GET" && action === "callback") return handleCallback(request, env);
  if (method === "GET" && action === "session") return handleSession(request, env);
  if (method === "POST" && action === "logout") return handleLogout(request, env);
  if (method === "POST" && action === "posts") return handleCreatePost(request, env);

  if (["login", "callback", "session", "logout", "posts"].includes(action)) {
    return failure(405, "method_not_allowed", "这个地址不支持该请求方式。");
  }
  return failure(404, "not_found", "没有找到这个写作台接口。");
}

export async function onRequest(context: PagesContext) {
  try {
    return await route(context.request, context.env);
  } catch (error) {
    if (error instanceof ApiFailure) {
      return failure(error.status, error.code, error.message, error.fields);
    }
    return failure(500, "internal_error", "写作台暂时出了点问题，请稍后再试。");
  }
}
