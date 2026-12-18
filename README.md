# Rate Desk

<p><img src="assets/mark.svg" width="48" height="48" alt="Rate Desk mark"></p>

A one-file quote desk for freight forwarders. Paste what the carrier or desk sent you, and get a clean quote block you can send to the customer.

No build step, no server, no account. One `index.html`, runs from `file://`. On the hosted site two small companion files (`sw.js`, `manifest.webmanifest`) add an offline shell so the page reloads with the network down.

![Quote view](docs/quote.png)

## The problem

Ocean rates arrive from a dozen places — carrier emails, WeChat, a colleague's spreadsheet — in a dozen shapes. Most of them are near-identical, and every customer asks for the same three lanes. Retyping them into a quote is the part of the job that never ends.

Rate Desk keeps one record per **carrier × lane × currency**, and lets you pick the rows you want and copy a fixed-format quote block.

## What it does

- **Paste to parse.** Drop any carrier message into the box. Carriers, ports, 20GP/40HQ, air rate (`$9.4/KG`), ETD or validity, transit time and free days are all picked out. Pasting collapses runs of two or more spaces to one (tabs and line breaks are kept, so copied spreadsheet cells still paste as a grid). There is no Parse button: the table fills in as you paste, and re-reads 400ms after you stop typing. Anything typed into POL / POD / Source above the box wins over what the text says; clear the field and the parsed value comes back.
- **Spreadsheets too.** Copy cells out of Excel and paste: the header row (`POD POL 20GP 40GP 40HQ CARRIER CLS/ETD T/T LSS VALIDITY REMARK`) is mapped column by column, merged POD cells carry down, `40HQ` beats `40GP`, `VIA KHOR FAKKAN` becomes the transshipment port. Or drop `.xlsx` / `.xls` / `.csv` onto the box — every sheet in the workbook is read, surcharges are picked out of whichever column they were typed into, and `10天FREE TIME` becomes 10 free days.
- **Tag a row as a local charge.** The parsed table has a `Scope` column. Type `Origin`, `OWS`, whatever it is, and that row is written into Local charges as `carrier: "USD 550/1100"`; change the price or clear the tag and the entry follows.
- **One row per lane.** Re-entering the same carrier + lane + currency updates that row instead of duplicating it, and keeps the previous 40HQ price so you get a `↓` / `↑` marker. Only the fields you actually wrote are updated: re-paste a line with nothing but a 40HQ price and the stored 20GP, transit, free days and validity stay where they were. Case, spaces and punctuation don't count, so `CMA CGM` and `CMA-CGM` are the same carrier and can never become two rows; on load any such duplicates already in the data are folded into one (newest price wins, `↑` kept) and the desk settles on a single spelling for each carrier and port. Search matches the same way — typing `cma cgm` finds `CMA-CGM`. Tick boxes for batch delete, header box for everything currently filtered. Sortable headers are reachable with `Tab`, toggled with `Enter` or `Space`, and announce their state. The table scrolls inside a fixed pane with its header pinned, so a large rate book never stretches the page.
- **Stale rates are visible.** A red `Expired` chip when the validity date has passed, a grey `Sailed` chip when the ETD is behind you. _Select expired_ in the toolbar ticks every stale row in the current filter in one click, and the ticked rows go in a single confirmed delete.
- **Markup per customer.** Fixed per box or percentage, remembered per customer name, applied to container prices only (air stays as quoted). In **History** each customer row has **Edit** — change the name, the type or the value in place; renaming a customer carries over to the quotes already saved under the old name, so the _Used_ count stays true. The customer list searches by name and draws 8 rows at a time with _Show 8 more_, so a long customer book never pushes the quote history off the page.
- **Clean output.** The quote block format below, sorted by 40HQ price, blank line between carriers.
- **History.** Every saved quote is kept, with a "use last quote" line so you don't undercut yourself on a repeat enquiry. The list is searchable — customer, lane, carrier, date or any word in the quote text — and only the newest 30 rows are drawn, with _Show 30 more_ for the rest, so a few thousand quotes never turn into one endless page. Ticking rows (or the header box, which takes everything the search matched) and pressing **Delete** clears a batch; **Clear all** sits at the right of the search bar for a clean slate.

## The quote block

```
CMA
$5800/7100
ETD 12.13
TT 43 days
21 free days
```

One carrier per block, blocks separated by a blank line. Surcharges that came in with the rate print under the free-days line (`Drop-off USD400/800`), and `CLS 12.15` is kept when the sheet quoted a closing date rather than an ETD. `Valid 12.20` replaces the ETD line when the rate is quoted as a validity window. **Lane header** puts a `Shenzhen - Los Angeles` line above each lane; the checkbox is obeyed exactly, including when you pick several lanes — leave it on there, or the blocks read alike.

The text box is editable. Type over the generated block, add a line, drop a carrier — whatever you send is what you get. If you then change the selection or the markup, `Regenerate` appears next to the buttons and rewrites the block from the current picks.

Picking rates: click the row, its checkbox, or hold `Shift` while clicking another row to take the whole range in the order shown; the header box takes everything the current search, POL/POD and date filter matched (click it again to drop the lot). In **Rates** the date filter is a dropdown with checkboxes — tick several dates (`ETD 12.10`, `ETD 12.18`, …) to see all of them at once, with `Select all` / `Clear all` for the lot. **Clear** at the right of the filter bar empties the selection in one go, and each picked rate also has its own `×` below the table.

**Templates** shape the quote text: the `Template` button in **Quote** opens a manager for named layouts — a body style (`Compact`, `Numbered` or `Email`), optional header and footer with placeholders such as `{customer}`, `{date}`, `{etd}`, `{lane}`, `{carrier}`, `{price}`, `{pol}`, `{pod}`, and an optional customer name to apply it automatically. `No template` returns to the built-in compact block; with no templates created the output is unchanged.

Saving is deliberately one-shot: the button turns into **Saved** and stays disabled until something actually changes, and a second click within three seconds on identical text is ignored.

## Local charges

Origin and destination charges are yours, not the carrier's, so they live in their own little store: **Quote → Local charges**.

Each entry has a label, a scope and free text in whatever format you send. Scope is a plain field with a row of one-click categories underneath (`Origin`, `Destination`, `OWS`, `Demurrage`, `Detention`, `Customs`) — no dropdown, and any new category you type is remembered. `{pol}`, `{pod}` and `{date}` are filled in when the block is inserted.

In the quote box, type `@` to insert one:

- `@` lists everything
- `@o` / `@d` narrows by scope (`@o` catches `Origin` and `OWS`), or matches the label and port
- `↑` `↓` to choose, `Enter` or `Tab` to insert, `Esc` to dismiss
- `Ctrl`/`⌘`-click to pick several (or `Shift`+`Enter` on the keyboard), then `Enter` or **Insert n** drops them in together, one per line

The block drops in at the caret, right where you typed `@`, with no extra lines added, and stays editable afterwards.

Charges grow into a long list, so the manager has a search field and a scrolling compact rows view; new and edited entries open in a form only when needed. **Export** writes a plain-text file, the easiest thing to keep by hand: `[Scope] Label` on the first line, the charge text as-is below it, one blank line between entries. A table version (CSV) sits behind the same button for spreadsheet work. **Import** reads that text file, the CSV, or a JSON backup, and merges by scope + label instead of overwriting.

## Views

| View | What it's for |
| --- | --- |
| **Entry** | Paste a message, fix anything the parser got wrong, save to the rate list |
| **Rates** | The rate book, grouped by lane, sortable, with edit/delete |
| **Quote** | Pick rows, set markup, copy the block |
| **History** | Saved quotes and per-customer markup |

![Entry view](docs/entry.png)

![Rates view](docs/lib.png)

## Details worth knowing

- **Saving is automatic.** Every change — a pasted rate, a markup edit, a saved quote — is written to `localStorage` immediately, with no save button and no save status in the way.
- **Storage ceiling is visible.** Browsers cap `localStorage` around 5 MiB (roughly 20,000 rates). Past 80% a thin bar appears under the header with a one-click **Export JSON**; if a write actually fails, the bar turns into a warning and the page refuses to close silently without a backup first.
- **Auto-save to a file.** Export → *Auto-save to file…* picks a JSON file once. From then on every change is written to that file on disk (debounced, ~1s), so your rate book exists outside the browser. Chrome and Edge only; the browser re-asks for permission once per session.
- **Sorting.** Click any column header. Numeric columns sort by value, `0` is a real value, empty cells always sink to the bottom whichever direction you sort, dates default to newest first. Sortable headers also take keyboard focus — `Tab` to reach one, `Enter` or `Space` to flip it.
- **Export.** CSV for Excel (one row per rate, UTF-8 BOM so Excel opens it cleanly) or JSON for a full backup including customers, quote history and quote templates. Cells starting with `= + - @` get a leading apostrophe so a pasted note can never turn into an Excel formula.
- **Import.** Accepts `.json` and `.csv`, and **merges — it never overwrites the file in the app**. Rates dedupe on carrier + lane + currency, newer timestamps win, older ones are skipped; fields the imported row leaves empty keep the value already stored, rows with no price at all are skipped and counted. Semicolon CSVs are read too, and a CSV with an unclosed quote is reported instead of half-imported. Importing the same file twice adds nothing.
- **Bad dates are caught.** `ETD 13.45` is not saved as a date — the field turns red in the preview, the value is dropped, and the quote simply omits the ETD line.
- **Suggestions without a dropdown.** Start typing a customer (or a POL / POD / source on Entry) and a short list appears under the field. `↑` `↓` to move, `Enter` to take the first or highlighted one, `Esc` to dismiss — no arrow on the field, and the browser's own autofill list is turned off.
- **Keyboard.** `Ctrl/Cmd + Enter` saves on Entry and copies on Quote. `Esc` closes the dialog. `Enter` on the paste preview jumps to the same column of the next row.

## Data

Everything lives in `localStorage` under `quote_desk_v2`, written on every change. Nothing is sent anywhere — the page makes no network requests at all, apart from fetching the xlsx reader from a public CDN the first time you drop a spreadsheet. Data does not travel between machines: export a JSON (or link an auto-save file) and import it on the other computer. Clearing site data clears the desk, so keep a file backup.

## Run it

```bash
open index.html          # macOS
start index.html         # Windows
python3 -m http.server   # or serve it on http://localhost:8000
```

## Deploy

Pages serves straight from the repo root, since the app *is* `index.html`:

1. Push to GitHub.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`.**

Keep `sw.js` and `manifest.webmanifest` next to `index.html`: the page registers `./sw.js` and links `manifest.webmanifest`, both by relative URL so they work under the `/rate-desk/` sub-path. If you rename or move `index.html`, update `APP_URL` in `sw.js` and `start_url` in the manifest.

## Brand

The mark is the quote block itself: five bars on a 64 grid — carrier, price, ETD, transit, free days — with the price row drawn full width. The app icon is the same drawing cut to three bars so it survives 16px, and the wordmark is type only with a hairline under it for the desk edge.

- `assets/mark.svg` — primary mark, five bars
- `assets/tile.svg` — app icon
- `assets/favicon.svg`, `favicon.ico` — 16 / 32 / 48
- [`brand.html`](brand.html) — the four studies, with the three chosen options marked

## License

MIT
