# BraCode

A quick product search: type a name, brand or number to see the product code.

## Install on your phone

- **Android:** tap **Install** at the top of the list. You can also use the browser menu, then **Install app** or **Add to Home screen**.
- **iPhone:** tap the **Share** button, then **Add to Home Screen**, then **Add**.

The app updates itself. You never need to install it again.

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

## Editing

Only people with a PIN can edit. Editing needs internet.

1. Tap **✎** next to the search box and enter your 6-digit PIN.
2. Tap **✎** on a card to change it, or **+** to add a product.
3. Fill in the form and tap **Preview**.
4. Check the card, then tap **Confirm**.

- You need a **name**, a **category**, and a **code or PLU**.
- If the code or PLU is already used, you get a warning.
- **Hide this product** removes it from the list. In editing mode you can still see it and show it again.
- If a search finds nothing, tap **Add this product**.
- Tap **✎** next to the search box again when you finish. Editing also closes after 15 minutes without changes.

## Updates and offline use

The data comes from a Google Sheet. The page updates when you open it, when your connection returns, and when you come back to it after 5 minutes.

- **✅ Up to date**: you see the latest list.
- **⚠️ Offline, saved data**: you see the last list saved on your phone.

After you have opened it once with internet, BraCode also opens and searches without internet.

## For sheet editors

The column order matters:

- **A**: full name (formula joining E and F)
- **B**: category (`AMB`, `FRU`, `VEG`, `CHI`, `FRO`, `NOF`, `BUL`)
- **C**: product code (EAN / IAN)
- **D**: PLU (not every product has one)
- **E**: product name
- **F**: description
- **G**: size
- **H**: brand
- **I**: ID (filled automatically, do not change)
- **J**: hidden (any text hides the product)

A `*` after the code or PLU makes the code red. Only the sheet owner should delete rows.

## Files

- `index.html`: the page
- `about.md`: this help text
- `manifest.webmanifest`, `sw.js`, icons: make it installable

Keep all files **in the same folder**.
