# Privacy policy

Last updated: 21 December 2026

Steam Wishlist Cleaner runs on your own device. Its authors run no server, collect nothing and
receive none of your data. It has no analytics or advertising.

## What it reads

- Your Steam access token. Steam keeps it in your login cookie on the store site. The browser
  extension reads that cookie (`steamLoginSecure`) to get the token. The Millennium and Decky
  versions get it from Steam's local debugger. It is used in memory only, and is not saved,
  logged or sent anywhere except Steam.
- Your Steam ID (contained in that token), wishlist and Steam Family library.

## Where requests go

| Site | What is sent | Why |
|---|---|---|
| `store.steampowered.com` | Your normal signed-in session | Get the token; remove or restore wishlist games |
| `api.steampowered.com` | Access token, Steam ID, family group ID | Read your wishlist and family library |
| `api.steampowered.com` | Wishlisted game IDs and your country code | Look up game names (only if a pass is ticked) |
| `catalog.gamepass.com`, `displaycatalog.mp.microsoft.com` | Country code and catalog product IDs | Read the Game Pass catalog (only if ticked) |
| `www.playstation.com` | Country code | Read the PS Plus catalog (only if ticked) |

No Steam token or Steam ID is sent to Microsoft or PlayStation. As with any web request,
each site can see your IP address.

## What is stored

Only on your device: your **Check against** choices, your country code, and the list of
games from your latest removal. The access token is not saved or logged. Uninstalling the
browser extension deletes its stored data. The Millennium and Decky versions keep it in
Steam's local web storage.

## Limited Use

Steam Wishlist Cleaner's use of information it receives adheres to the Chrome Web Store User
Data Policy, including the Limited Use requirements:

- Data is used only to provide the feature you see: finding and removing wishlist games.
- Data is sent only to the sites listed above, only as needed for that feature.
- Data is never sold, used for advertising, or used to assess creditworthiness.
- No person at ComaApps can read your data, because none of it is sent to us.

## Your choices

- Nothing is read until you click **Scan wishlist**, and nothing is removed until you confirm.
- You choose which catalogs are checked. Unticked ones are not contacted.
- To stop all access, disable or uninstall Steam Wishlist Cleaner, or sign out of Steam.
- Your wishlist and family library stay in your Steam account, where you can view and change
  them. The authors hold no copy, so there is nothing for us to access, correct or delete.

## Links

The panel links to `comaapps.dev` and `ko-fi.com`. Nothing is loaded from or sent to those
sites unless you open a link.

## Contact

Questions about this policy or your data: cosmintoncean@gmail.com
