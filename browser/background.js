// api.steampowered.com is cross-origin for the store page, so those requests run here.
// The background script also reads Steam's login cookie, which page scripts can't see.
import { scan } from "../shared/steam-api";

const STORE = "https://store.steampowered.com/";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "loginCookie") {
    // Steam's login cookie is hidden from page scripts. Only this extension's own script,
    // running on the Steam store, may ask for it. It is used in memory and never stored.
    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(STORE)) return false;
    chrome.cookies.get({ url: STORE, name: "steamLoginSecure" }).then(
      (cookie) => sendResponse({ value: cookie?.value }),
      () => sendResponse({}),
    );
    return true;
  }
  if (message?.type !== "scan") return false;
  const fetchPublic = (url) => fetch(url, { credentials: "omit" });
  scan(message.token, fetchPublic, message.options).then(
    (result) => sendResponse({ ok: true, result }),
    (error) => sendResponse({ ok: false, error: error.message }),
  );
  return true; // keep the channel open for the async reply
});
