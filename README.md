# BraCode

A fast, phone-friendly product code search for colleagues, with optional in-app editing. The data lives in a Google Sheet.

> Unofficial tool. Not affiliated with, endorsed by or supported by any retailer.

## Features

- Instant search by name, description, brand, size, code (EAN / IAN) or PLU
- Words in any order, accents and capital letters ignored, matches highlighted
- Category filters with a live result count on each button
- "Show all results" when the chosen category has no match
- Installable on Android and iPhone, updates itself
- Opens and searches offline after the first visit
- PIN-protected adding, editing and hiding of products
- Private change log of who changed what
- Built-in help window (`about.md`)

## Using the app

### Install

- **Android:** tap **Install** in the app, or use the browser menu.
- **iPhone:** **Share → Add to Home Screen → Add**.

### Search

1. Type in the **Search** box. The list updates as you type.
2. Tap a category to filter: **ALL, AMB** (ambient), **FRU** (fruit), **VEG** (vegetables), **CHI** (chilled), **FRO** (frozen), **NOF** (non-food), **BUL** (bulk).
3. Tap **×** to clear.

Each card shows the brand, size, name, product code and PLU (if any). A **red** code means a substituted item.

The status under the buttons shows **✅ Up to date** or **⚠️ Offline, saved data**.

### Edit (PIN required)

1. Tap **✎** next to the search box and enter your 6-digit PIN.
2. Tap **✎** on a card to change it, or **+** to add a product. If a search finds nothing, you can also tap **Add this product**.
3. Fill in the form. A name, a category and a code or PLU are required.
4. Tap **Preview**, check the card, then **Confirm**. You are warned if the code or PLU is already used.
5. Tap **✎** next to the search box again to finish.

**Hide this product** removes an item from the normal list. In editing mode you can see hidden items and show them again. Editing closes after 15 minutes without changes, or when the page is reloaded.

## How it works

```
Phone ── reads CSV ──────────────> Google Sheet
Phone ── PIN + changes ──> Apps Script ──> Google Sheet
                                    └────> Change log (private)
```

| File | Purpose |
|---|---|
| `index.html` | The app |
| `about.md` | Text of the in-app help |
| `manifest.webmanifest` | App name, colours and icons |
| `sw.js` | Offline copy and updates |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons |
| `Code.gs` | Editing backend. A copy for reference; it runs in Google Apps Script |
| `README.md` | This document |

## Google Sheet layout

The first tab is used, with a header row.

| Column | Content |
|---|---|
| A | Full name: `=E2 & " " & F2` |
| B | Category: `AMB`, `FRU`, `VEG`, `CHI`, `FRO`, `NOF`, `BUL` |
| C | Product code (EAN / IAN) |
| D | PLU (optional) |
| E | Product name |
| F | Description (quality, origin, flavour) |
| G | Size |
| H | Brand |
| I | ID (filled by the script, do not change) |
| J | Hidden (any text hides the product) |

A `*` after the code or PLU marks it as substituted. Share the sheet as **Anyone with the link: Viewer**.

## Setup

1. At [script.google.com](https://script.google.com), create a **standalone** project and paste in `Code.gs`.
2. Set `SHEET_ID` in `Code.gs` to your sheet's ID (the long part of its address).
3. In **Project Settings → Script properties**, add `USERS` with the value `Name:123456, Other:654321` (use your own PINs).
4. In the editor, run `setup` once and allow access. It adds columns I and J and creates the change log.
5. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**.
6. In `index.html`, set `CSV_URL` to your sheet's CSV export address and `API_URL` to the web app address ending in `/exec`.
7. Publish all files except `Code.gs` and `README.md` in the same folder over HTTPS (for example with GitHub Pages).

## Maintenance

**Add a user:** edit the `USERS` script property, add `, Name:PIN` and save. PINs are 6 digits and must be different. No redeployment is needed.

**Remove a user or change a PIN:** edit the same property and save.

**Change the script:** save, then **Deploy → Manage deployments → Edit → New version**. The address stays the same.

**Review changes:** open **Product Finder - change log** in the owner's Google Drive.

**Delete a product permanently:** only in the sheet itself.

**Publish an update:** upload the changed file to GitHub. Installed apps pick it up the next time they are opened with internet.

## Troubleshooting

| Problem | What to check |
|---|---|
| "Editing is not set up yet" | `API_URL` is empty in `index.html` |
| "Wrong PIN" | Format of `USERS`: `Name:123456`, separated by commas |
| "Too many wrong PINs" | Wait 10 minutes |
| "Could not connect" | Internet connection; web app access must be **Anyone** |
| Script changes have no effect | Deploy a **New version** |
| Old version of the page | Reload; GitHub Pages can take a few minutes to update |

## Security

- Never put PINs, passwords or tokens in this repository. PINs belong only in the script properties.
- Anyone with the sheet link can read the product data, so keep personal or confidential information out of it.
- After 20 wrong PINs, sign-in is locked for everyone for 10 minutes.
