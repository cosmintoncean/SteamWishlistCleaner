Fixes scans that failed with `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`.

## What happened

Steam's December 2026 store redesign retired the page that handed out the sign-in token. It
now returns a web page, even when you're signed in, so every scan failed.

## What changed

- **Browser extension:** gets the token from Steam's login cookie instead. This adds the
  `cookies` permission and access to `store.steampowered.com`, so your browser will ask you to
  accept the update, and may turn the extension off until you do. The token is used in memory
  only. It is not stored, logged or sent anywhere except Steam. See the
  [privacy policy](https://comaapps.dev/steam-wishlist-cleaner/privacy.html).
- **Millennium and Decky:** read the same cookie through Steam's local debugger.
- If Steam sends a web page, the error now says so and what to do, rather than a parser message.

## Install or update

Edge and Chrome update from their stores:
[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/steam-wishlist-cleaner/feljepenkddfhfmopgkfpdfbcbbkhlen),
[Chrome Web Store](https://chromewebstore.google.com/detail/steam-wishlist-cleaner/fppnhlbhhceonmlikhbenkeecnkaogpl).
The store versions may take a few days to be reviewed. For other installs, see the
[README](https://github.com/cosmintoncean/SteamWishlistCleaner#download-and-install).

## Downloads

| File | For | Status |
|---|---|---|
| `steam-wishlist-cleaner-browser-1.0.1.zip` | Manual install in Edge, Chrome or other Chromium browsers | Scan confirmed after the fix |
| `steam-wishlist-cleaner-millennium-1.0.1.star` | Steam desktop client with Millennium 3.4+ | **Fix not yet confirmed** |
| `steam-wishlist-cleaner-decky-1.0.1.zip` | Steam Deck with Decky Loader | **Experimental; fix not yet confirmed** |
| `SHA256SUMS.txt` | Checking your downloads | |

Not affiliated with or endorsed by Valve, Microsoft or Sony. Written with AI assistance.
