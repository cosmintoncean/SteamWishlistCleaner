# Changelog

## 1.0.1 (21 December 2026)

- Fix scans failing with `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`. Steam's
  December 2026 store redesign retired the page that handed out the sign-in token, so it now
  returns a web page even when signed in.
- Browser extension: gets the token from Steam's login cookie instead. This adds the
  `cookies` permission and access to `store.steampowered.com`, so browsers will ask you to
  accept the update. The token is used in memory only.
- If Steam sends a web page, the error now says so and what to do, rather than a parser message.
- Millennium and Decky: read the same cookie through Steam's local debugger. The scan is
  confirmed in the browser extension; these two are not yet confirmed against Steam's new store.

## 1.0.0 (26 November 2026)

First official release.

- Find wishlist games shared by your Steam Family, or listed in PC Game Pass, Console Game
  Pass, PS Plus Game Catalog or PS Plus Classics.
- Select the matches to remove, one by one or all at once, and confirm before anything changes.
- Undo the latest removal.
- Credit and optional Ko-fi link in the panel.
- Browser extension tested on a real account in Microsoft Edge.
- Millennium plugin tested on a real account in the Steam desktop client.
- **Experimental:** the Decky Loader plugin has not been tested on a Steam Deck.
