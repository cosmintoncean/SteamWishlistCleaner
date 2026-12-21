// Steam's login cookie ("steamLoginSecure") holds "<SteamID>||<access token>". Since Steam's
// December 2026 store redesign it is the way to get the access token: the old store
// endpoint now returns a web page. The cookie is hidden from page scripts, so only the
// browser extension's background script can read it.

export type TokenAttempt = { token: string } | { why: string };

export const LOOKS_LIKE_TOKEN = /^[\w-]+\.[\w-]+\.[\w-]+$/;

/** Takes the access token out of the cookie value, unless it has expired. */
export function tokenFromLoginCookie(raw: string | undefined, nowMs = Date.now()): TokenAttempt {
  if (!raw) return { why: "no Steam login cookie" };
  let value = raw;
  try {
    value = decodeURIComponent(raw); // stored as 7656...%7C%7Ceyj...
  } catch {
    // already plain text
  }
  const token = value.split("||")[1]?.trim();
  if (!token || !LOOKS_LIKE_TOKEN.test(token)) {
    return { why: "the Steam login cookie has an unexpected format" };
  }
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload.exp === "number" && payload.exp * 1000 < nowMs) {
      return { why: "the Steam login has expired" };
    }
  } catch {
    return { why: "the Steam login cookie has an unexpected format" };
  }
  return { token };
}
