// Runs the built background script against a fake browser, to check who may read the cookie.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function load(cookie) {
  let listener;
  vm.runInNewContext(readFileSync("dist/browser/background.js", "utf8"), {
    chrome: {
      runtime: { id: "me", onMessage: { addListener: (fn) => (listener = fn) } },
      cookies: { get: async (query) => (query.name === "steamLoginSecure" ? cookie : undefined) },
    },
    fetch: async () => ({}),
  });
  return (message, sender) =>
    new Promise((resolve) => {
      const handled = listener(message, sender, resolve);
      if (!handled) resolve("ignored");
    });
}

test("only our script on the Steam store gets the login cookie", async () => {
  const ask = load({ value: "secret-value" });
  const store = { id: "me", url: "https://store.steampowered.com/wishlist/" };
  assert.equal((await ask({ type: "loginCookie" }, store)).value, "secret-value");
  assert.equal(await ask({ type: "loginCookie" }, { ...store, id: "other" }), "ignored");
  assert.equal(
    await ask({ type: "loginCookie" }, { id: "me", url: "https://evil.example/" }),
    "ignored",
  );
  assert.equal(
    await ask({ type: "loginCookie" }, { id: "me", url: "https://store.steampowered.com.evil.example/" }),
    "ignored",
  );
});

test("a missing cookie is answered with nothing", async () => {
  const ask = load(null);
  const store = { id: "me", url: "https://store.steampowered.com/wishlist/" };
  const reply = await ask({ type: "loginCookie" }, store);
  assert.notEqual(reply, "ignored");
  assert.equal(reply.value, undefined);
});
