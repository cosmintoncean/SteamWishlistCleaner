"""Backend for the Decky plugin.

Wishlist requests need the signed-in store session, so they run inside an open
Steam Store page, reached through Steam's local debugger (which Decky relies on).
"""

import asyncio
import json

import aiohttp
import decky

DEBUGGER_TABS = "http://localhost:8080/json"
STORE = "https://store.steampowered.com/"
ACTIONS = ("removefromwishlist", "addtowishlist")
LOGIN_COOKIE = "steamLoginSecure"

TOKEN_SCRIPT = """
fetch("/pointssummary/ajaxgetasyncconfig", {credentials: "include"})
    .then((res) => (res.ok && !res.redirected ? res.json() : null))
    .catch(() => null)
    .then((body) => body?.data?.webapi_token || "")
"""

CHANGE_SCRIPT = """
(async (action, appid) => {
    const sessionid = document.cookie.match(/(?:^|;\\s*)sessionid=([^;]+)/)?.[1];
    if (!sessionid) return false;
    const res = await fetch("/api/" + action, {
        method: "POST",
        credentials: "include",
        body: new URLSearchParams({sessionid, appid: String(appid)}),
    });
    return res.ok && Boolean((await res.json())?.success);
})(%s, %d)
"""


async def _send(method: str, params: dict) -> dict:
    """Sends one command to an open Steam Store page and returns its result."""
    async with aiohttp.ClientSession() as session:
        async with session.get(DEBUGGER_TABS) as res:
            tabs = await res.json(content_type=None)
        # Only ever talk to a page on the store's own origin.
        tab = next(
            (
                t
                for t in tabs
                if t.get("url", "").startswith(STORE) and t.get("webSocketDebuggerUrl")
            ),
            None,
        )
        if tab is None:
            raise RuntimeError("Open the Steam Store, then try again.")
        async with session.ws_connect(tab["webSocketDebuggerUrl"], max_msg_size=0) as ws:
            await ws.send_json({"id": 1, "method": method, "params": params})
            async for message in ws:
                reply = message.json()
                if reply.get("id") != 1:
                    continue
                if "error" in reply:
                    raise RuntimeError("The Steam Store page couldn't complete the request.")
                return reply.get("result", {})
    raise RuntimeError("Lost the connection to the Steam Store page.")


async def evaluate_in_store(expression: str):
    result = await asyncio.wait_for(
        _send(
            "Runtime.evaluate",
            {"expression": expression, "awaitPromise": True, "returnByValue": True},
        ),
        timeout=20,
    )
    if "exceptionDetails" in result:
        raise RuntimeError("The Steam Store page couldn't complete the request.")
    return result.get("result", {}).get("value")


async def login_cookie():
    """Steam's login cookie, which holds the access token. Page scripts can't see it."""
    result = await asyncio.wait_for(
        _send("Network.getCookies", {"urls": [STORE]}), timeout=20
    )
    for cookie in result.get("cookies", []):
        if cookie.get("name") == LOGIN_COOKIE:
            return cookie.get("value")
    return None


class Plugin:
    async def get_token(self) -> dict:
        """Returns Steam's login cookie and, if Steam still gives one out, the old token."""
        try:
            cookie = await login_cookie()
        except RuntimeError as error:
            return {"ok": False, "error": str(error)}
        except Exception as error:
            # Log the type only, so nothing sensitive ends up in the log.
            decky.logger.error("Reading the Steam session failed: %s", type(error).__name__)
            return {"ok": False, "error": "Couldn't reach the Steam Store page."}
        try:
            token = await evaluate_in_store(TOKEN_SCRIPT) or ""
        except Exception:
            token = ""  # the old way; since December 2026 Steam usually sends a web page
        if not cookie and not token:
            return {"ok": False, "error": "Sign in to the Steam Store, then try again."}
        return {"ok": True, "cookie": cookie, "token": token}

    async def change_wishlist(self, action: str, appid: int) -> bool:
        if action not in ACTIONS or type(appid) is not int or appid <= 0:
            return False
        try:
            script = CHANGE_SCRIPT % (json.dumps(action), appid)
            return await evaluate_in_store(script) is True
        except Exception as error:
            decky.logger.error("Wishlist change failed: %s", type(error).__name__)
            return False

    async def _main(self):
        decky.logger.info("Steam Wishlist Cleaner loaded")

    async def _unload(self):
        decky.logger.info("Steam Wishlist Cleaner unloaded")
