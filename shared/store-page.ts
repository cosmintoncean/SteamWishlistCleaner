// Same-origin requests for code running on a store.steampowered.com page.
import type { WishlistAction } from "./change-many";
import { LOOKS_LIKE_TOKEN, tokenFromLoginCookie, type TokenAttempt } from "./login-cookie";

const TOKEN_ADDRESS = "/pointssummary/ajaxgetasyncconfig";

/** The old way. Since December 2026 Steam answers with a web page, signed in or not. */
async function tokenFromSteam(): Promise<TokenAttempt> {
  let res: Response;
  try {
    res = await fetch(TOKEN_ADDRESS, { credentials: "include" });
  } catch {
    return { why: "the request failed" };
  }
  if (res.redirected) {
    return { why: `Steam redirected the request to ${new URL(res.url).pathname}` };
  }
  if (!res.ok) return { why: `HTTP ${res.status}` };
  let body: any;
  try {
    body = await res.json();
  } catch {
    return { why: "Steam sent a web page" };
  }
  const token = body?.data?.webapi_token;
  return typeof token === "string" && token ? { token } : { why: "Steam sent no token" };
}

/** Some store pages carry the token themselves. It can be old on a page left open. */
function tokenFromPage(): string | undefined {
  const raw = document
    .getElementById("application_config")
    ?.getAttribute("data-loyalty_webapi_token");
  if (!raw) return undefined;
  let value: unknown = raw;
  try {
    value = JSON.parse(raw); // the page stores it as a quoted string
  } catch {
    // already plain text
  }
  return typeof value === "string" && LOOKS_LIKE_TOKEN.test(value) ? value : undefined;
}

/**
 * Gets the signed-in user's access token. `readLoginCookie` returns the value of Steam's
 * login cookie where the platform can read it (the browser extension).
 */
export async function getToken(
  readLoginCookie?: () => Promise<string | undefined>,
): Promise<string> {
  const reasons: string[] = [];
  if (readLoginCookie) {
    let raw: string | undefined;
    try {
      raw = await readLoginCookie();
    } catch {
      raw = undefined;
    }
    const attempt = tokenFromLoginCookie(raw);
    if ("token" in attempt) return attempt.token;
    reasons.push(attempt.why);
  }
  const fromSteam = await tokenFromSteam();
  if ("token" in fromSteam) return fromSteam.token;
  reasons.push(fromSteam.why);
  const fromPage = tokenFromPage();
  if (fromPage) return fromPage;
  throw new Error(
    `Couldn't get your Steam sign-in token (${reasons.join("; ")}). ` +
      "Sign in to the Steam store in this browser, reload the page and try again.",
  );
}

export async function changeWishlist(action: WishlistAction, appid: number): Promise<boolean> {
  const sessionid = document.cookie.match(/(?:^|;\s*)sessionid=([^;]+)/)?.[1];
  if (!sessionid) return false;
  const res = await fetch(`/api/${action}`, {
    method: "POST",
    credentials: "include",
    body: new URLSearchParams({ sessionid, appid: String(appid) }),
  });
  if (!res.ok) return false;
  try {
    return Boolean((await res.json())?.success);
  } catch {
    return false; // a web page instead of an answer: treat as not done
  }
}
