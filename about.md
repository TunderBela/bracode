# Lidl Product Finder

A quick product search: type a name, brand or number to see the product code.

## Searching

1. Tap the **Search** box.
2. Start typing. The list updates as you type.
3. Tap **×** to clear.

- You can search by **name, brand, size or number**.
- You can type several words, **in any order**.
- Capital letters and accents do not matter.
- When you type a number, the exact match comes first. `42` also finds `042`.
- Matching text is **highlighted in yellow**.

## Categories

Tap a button to see only that category. **ALL** shows everything.

- **AMB**: ambient
- **FRU**: fruit
- **VEG**: vegetables
- **CHI**: chilled
- **FRO**: frozen
- **NOF**: non-food
- **BUL**: bulk

While you search, the small number on each button shows how many results are in that category. A faded button has none. If your category has no results, tap **Show all results**.

## Product cards

- Top: brand (left) and size (right).
- Middle: product name.
- Bottom left: product code.
- Bottom right: PLU number, if there is one.
- A **red** code means a substituted item.

## Updates and offline use

The data comes from a Google Sheet. The page updates when you open it, when your connection returns, and when you come back to it after 5 minutes.

- **✅ Up to date**: you see the latest list.
- **⚠️ Offline, saved data**: you see the last list saved on your phone.

If the page is already open, search works without internet. Reopening it without internet may not work.

## For sheet editors

The column order matters:

- **A**: name
- **B**: category (`amb`, `fru`, `veg`, `chi`, `fro`, `nof`, `bul`; or `ambient`, `fruit`, `cold`, `frozen`, `non-food`, `bulk`)
- **C**: product code (shows `0` if empty)
- **D**: PLU (padded to 3 digits, hidden if only zeros)
- **E, F**: not used
- **G**: size
- **H**: brand

Add `*` to the code or PLU to make the code red. The sheet must be viewable by anyone with the link.

## Files

- `index.html`: the page
- `about.md`: this help text

Keep both files **in the same folder**. To change the help text, edit `about.md`.