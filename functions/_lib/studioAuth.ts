const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const DEFAULT_STUDIO_ORIGIN = "https://tangsongyuan-portfolio.pages.dev";
export const SESSION_COOKIE = "studio_session";
export const OAUTH_STATE_COOKIE = "studio_oauth_state";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;
export const OAUTH_STATE_TTL_SECONDS = 60 * 10;

export type StudioEnv = {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
  STUDIO_ALLOWED_GITHUB_LOGIN?: string;
  STUDIO_ORIGIN?: string;
};

export type StudioSession = {
  login: string;
  token: string;
  exp: number;
};

export function getStudioOrigin(env: StudioEnv) {
  try {
    return new URL(env.STUDIO_ORIGIN ?? DEFAULT_STUDIO_ORIGIN).origin;
  } catch {
    return DEFAULT_STUDIO_ORIGIN;
  }
}

export function getAllowedLogin(env: StudioEnv) {
  return (env.STUDIO_ALLOWED_GITHUB_LOGIN ?? "Tribull-Lee").trim().toLowerCase();
}

export function isAllowedLogin(login: string, env: StudioEnv) {
  return login.toLowerCase() === getAllowedLogin(env);
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("Cookie");
  if (!header) return undefined;

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() === name) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

export function serializeCookie(
  name: string,
  value: string,
  options: { maxAge: number; path?: string },
) {
  return [
    `${name}=${encodeURIComponent(value)}`,
    `Max-Age=${options.maxAge}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
  ].join("; ");
}

export function clearCookie(name: string) {
  return `${name}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function randomToken(byteLength = 24) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return bytesToBase64Url(bytes);
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function encryptionKey(secret: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

async function encryptSession(session: StudioSession, secret: string) {
  const key = await encryptionKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify(session)),
  );
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.length);
  return bytesToBase64Url(combined);
}

async function decryptSession(token: string, secret: string) {
  try {
    const bytes = base64UrlToBytes(token);
    if (bytes.length <= 12) return null;
    const key = await encryptionKey(secret);
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.subarray(0, 12) },
      key,
      bytes.subarray(12),
    );
    const parsed: unknown = JSON.parse(decoder.decode(plaintext));
    if (!parsed || typeof parsed !== "object") return null;
    const session = parsed as Partial<StudioSession>;
    if (
      typeof session.login !== "string" ||
      typeof session.token !== "string" ||
      typeof session.exp !== "number"
    ) {
      return null;
    }
    return session as StudioSession;
  } catch {
    return null;
  }
}

export async function createSessionCookie(
  login: string,
  token: string,
  secret: string,
) {
  const session: StudioSession = {
    login,
    token,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  const encrypted = await encryptSession(session, secret);
  return serializeCookie(SESSION_COOKIE, encrypted, {
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function readStudioSession(request: Request, env: StudioEnv) {
  if (!env.SESSION_SECRET) return null;
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;

  const session = await decryptSession(token, env.SESSION_SECRET);
  if (!session) return null;
  if (session.exp <= Date.now()) return null;
  if (!isAllowedLogin(session.login, env)) return null;
  return session;
}

export function hasStudioAuthConfig(env: StudioEnv) {
  return Boolean(
    env.GITHUB_CLIENT_ID &&
      env.GITHUB_CLIENT_SECRET &&
      env.SESSION_SECRET &&
      env.SESSION_SECRET.length >= 24,
  );
}
