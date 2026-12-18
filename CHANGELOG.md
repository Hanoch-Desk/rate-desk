# Changelog

## v0.5.7 — 2026-12-18

Quote templates, multi-date filtering and multi-row picking in **Rates**, plus parser and paste fixes from user feedback. No change to the `localStorage` key, the data shape when no template has been created, or the CSV / JSON export formats.

- **Quote templates.** A new `Template` button in **Quote** opens a manager for named quote layouts. Each template has a body layout (`Compact` = the existing block, `Numbered` or `Email`), optional header and footer text, and an optional customer name that applies it automatically for that customer. Placeholders `{customer}`, `{date}`, `{etd}`, `{lane}`, `{carrier}`, `{price}`, `{pol}`, `{pod}` are filled from the picked rates. The first template becomes the default; `No template` switches back to the built-in compact layout without deleting anything. Templates live in the same saved JSON as the rest of the desk (exported, imported and auto-saved with it) and are merged by name on import. With no templates defined, the quote text is byte-for-byte the same as before.
- **Paste with runs of spaces.** Pasting text collapses runs of two or more spaces (ASCII, full-width or non-breaking) to a single space in the paste box, so text copied from chat or e-mail parses the same as clean text. Tabs and newlines are left alone, so spreadsheet (TSV) pastes still take the grid path.
- **Parser fixes.** A voyage written `8350/10400` is no longer read as a voyage number and swallowed; `drop USD500/1000` lines are treated as surcharges instead of 20GP/40HQ prices; `VIA KHOR` is recognised as Khor Fakkan.
- **Rates: filter by date, several dates at once.** The date filter is now a multi-select dropdown: tick `ETD 12.10`, `ETD 12.18`, `ETD 12.30` (each with a row count) and the list shows all three lanes; `Select all` / `Clear all` toggles the lot. The menu stays open while you tick, closes on `Esc` or an outside click, and the button reads `All dates`, `ETD 12.18` or `N dates`.
- **Rates: picking and deleting.** Tick rows as before, or hold `Shift` while clicking a row to take the whole range in the current order. The redundant `Select all` button next to the selection bar is gone (the header checkbox still takes everything the current filter matched), and deleting goes through the single `Delete` on the selection bar. The filter bar's `Reset` and `n / m` count now sit on the same line.

## v0.5.6 — 2026-12-17

Hardening pass from a cross-browser / offline / storage-quota test run (Chromium, Firefox, WebKit). The page still works from `file://` and makes no requests until you drop a spreadsheet.

- **Offline shell.** On the hosted site (`http(s)`), a small service worker (`sw.js`) and a web app manifest (`manifest.webmanifest`) are now registered: once the page has loaded, reloading it with the network down brings the desk back instead of the browser's offline error. Only the app page is cached; the xlsx reader is still fetched from the CDN when you drop a workbook, so an offline `.xlsx` drop says so and a retry after the network returns works in the same session. From `file://`, or on a plain-`http` origin that is not localhost, registration is skipped silently.
- **Spreadsheet reader retry.** A failed CDN load (offline, blocked CDN) used to be remembered for the whole page session, so retrying after the network came back still failed until a reload. The failed `<script>` is now removed and the next drop tries the CDNs again.
- **Copy fallback.** Where the clipboard API is unavailable or refused and the legacy copy command also fails, the toast now says `Copy failed — select manually` instead of claiming `Copied`.
- **Importing a JSON export from the local app.** Files wrapped as `{ app, data: { rates, ... } }` or with `price20 / price40 / priceAir / currency / remark / updatedAt` field names are now read: fields are mapped, numeric prices are stored as strings, currency defaults to `USD`. A merge that changes nothing now says `Nothing new · n skipped` instead of a bare `Merged`, and `Merged` keeps the `n skipped` note when some rows were unchanged.
- **Storage meter.** Usage is now measured in UTF-16 code units (non-Latin-1 characters count double, as browsers charge them), so a book heavy in CJK text shows the `Storage 80% full` bar before the quota is actually hit instead of staying green until writes start failing.
- **Auto-save menu.** `Auto-save to file…` is hidden in browsers without `showSaveFilePicker` (Firefox, Safari), where it could never work, instead of sitting in the menu as a dead item.

## v0.5.5 — 2026-12-11

Date columns written as real Excel dates now import, on the 8-sheet `东南亚202601211.xlsx` sample.

- `ETD` / `CLS` / `VALIDITY` cells that Excel stores as date serials (`46374`) were read as plain numbers and dropped, so most Shanghai→Bangkok rows came in with an empty Date while only the one row written as text (`12-18/12-23`) survived. Serials are now converted to `MM.DD`; a serial in `VALIDITY` also fills `validFrom/validTo`.
- Header mapping is one-column-per-field now. `TT` was being claimed as the transshipment column, so `direct 8~10days` landed in Note while the TT column stayed blank; `TT` now feeds transit time (`8-10`), and `VIA`/`中转` alone feeds via. A sheet with both `VIA` and `TT` (Tianjin) previously shifted `LSS`/`VALIDITY` one column left.
- Checked across all 228 rows of the sample: every row has a Date (163 ETD + 65 CLS) and a validity value; transit times land in TT instead of Note.

## v0.5.4 — 2026-12-11

Batch lane correction, for when a POD/POL was typed wrong across a whole sheet.

- Ticking rows in **Rates** now shows **Set lane** next to Delete: set POL and/or POD once and it applies to every selected rate (`Shenzhen` → `Ain Sokhna`, `Sh`/`Sokhna` aliases normalised to the full port names).
- A field is prefilled when every selected rate already shares that value; otherwise leave it blank to keep each row's own port, so you can fix only the wrong side.
- Rows that end up identical carrier + lane + currency are folded together immediately, and the selection clears.

## v0.5.3 — 2026-12-11

Surcharges become editable, after a stale `电放 CNY450` kept printing on a PIL row whose source had none.

- **Edit rate** now has a `Surcharges` field, one fee per line. It is the row's actual charge list: delete a line and the fee stops appearing in the quote and CSV; retype one and it is parsed again (`Drop-off USD400/800`, `电放 450 CNY`).
- This is the manual escape hatch for fees that leaked across records in older pastes (v0.5.0 and earlier attached a standalone fee line to whichever row was open).
- Re-importing the source sheet still replaces the row's fee set outright, so a clean workbook wipes old ghosts.

## v0.5.2 — 2026-12-11

Drop target geometry.

- The drag hint was an outline around the whole Entry section — it started at the POL/POD bar and ran past the content edge, so it pointed at the wrong box. It now draws a dashed accent border and a light tint on the paste box itself, exactly where the file lands.
- Highlight clears on `dragend` / window blur as well as on drop, so an abandoned drag no longer leaves the box highlighted.

## v0.5.1 — 2026-12-10

Ghost surcharge fix, prompted by a quote showing `电放费` on a lane where the source sheet has none.

- A fee keyword with **no amount** (a bare `电放费` / `AMS` / `LOCAL` line in a paste, or "运费包括 drop off") is no longer stored as a charge — it stays in the note. Previously it became an amount-less charge and printed as a bare fee name in the customer quote.
- Amount-less charges already stored in old rate books are skipped in quote text and CSV, so legacy ghosts disappear without touching the data.
- Re-importing a spreadsheet now **replaces** the surcharge set of an overwritten carrier+lane row (the sheet is authoritative); a price-only text paste still keeps known fees.
- Load-time dedupe normalises port short codes (`NB`, `SH`, `NSA`…) to full names first, so one lane can no longer split into two rows / two lane headers.

## v0.5.0 — 2026-12-10

End-to-end audit with a live 6-sheet carrier workbook (`中东红海价格表12.4.xls`, 141 rows).

**Parsing**
- Real-world `.xls` (OLE2) import verified: 141 rows across 6 sheets, POL split correct (Shenzhen 18 / Dachan Bay 5 / Nansha 23 / Ningbo 25 / Qingdao 21 / Tianjin 18 / Shanghai 31).
- Surcharges hidden in non-standard columns are now captured: every row is scanned cell by cell, not just the column labelled `REMARK` (this workbook puts `Drop-off`, `OWS`, `电放费`, `取消费` in the `MBL` column). 69 of 141 rows now carry charges.
- `Drop-off` (hyphenated) recognised as a fee, previously only `DROP OFF`.
- Fee labels are humanised in output (`Drop-off USD400/800`, `电放 CNY450/票`) instead of raw uppercase codes.
- CSV / TXT drops fall back to GB18030 when UTF-8 decoding produces replacement characters (Excel on Chinese Windows).

**Rates & Quote**
- Surcharges are persisted with the rate, merged on re-import, exported in a new `Surcharges` CSV column, and re-imported from it.
- Quote blocks now print surcharges (always) and closing dates: `CLS 12.15` no longer disappears between Entry and Quote — `cls` / validity were previously dropped on save.
- CSV export gains a `CLS` column and round-trips it.

**Entry table**
- POL column widened so `Dachan Bay` fits.

## v0.4.1 — 2026-12-10

- Entry accepts spreadsheet pastes: copy cells from Excel / a web table and paste — TAB-separated columns are detected from the header (`POD POL 20GP 40GP 40HQ CARRIER CLS/ETD T/T LSS VALIDITY REMARK`) and mapped field by field.
- Merged POD cells carry down; `40HQ` wins over `40GP`; `ETD/12. 3` → `12.03`; `VIA KHOR FAKKAN` / `法坎转` → transshipment port; `10天FREE TIME` → 10 days free; LSS column becomes a charge.
- `SH` alias added for Shanghai.

## v0.4.0 — 2026-12-10

Parser rewrite (v2) and Entry table polish.

**Parser**
- Split pasted quotes into blank-line blocks; each block is parsed independently as either a labelled key/value sheet or a free-flow stream. Fixes the case where a whole multi-carrier paste collapsed into a single row.
- Lane context (POL/POD/POR) carries across blocks only when a block states no port of its own.
- Unit-aware rate scan: `USD 8,450 / 20GP`, `8800/40HQ`, `8800/HQ`, `7050/8600/8600` (3-tier), `5000//5850`.
- Dates: `CLS 12.22`, `ETD 12.18`, `4截6开`, `2026/12/19-2026/12/19`, `12/18 to 12/18`, `12/06-12/10`.
- Free time: `Free time 14 Days`, `目的港申请14`, `目的港18`, `申14`, `21天FREE TIME`, `免箱免堆`.
- Fee routing: overweight, drop-off, DTT, ENS, storage, re-export, THC/AMS/CCC/WFG etc. kept as charges instead of being mistaken for freight.
- New ports/aliases: Sohar, Mundra, Khor Al Fakkan, Ain Sokhna, Nhava Sheva, Chittagong, Gaoming, Jebel Ali spelling variants.

**Entry table**
- Column widths rebalanced: POL/POD/Date/Type/Carrier no longer clip (`Ain Sokhna`, `Shanghai`, `12.12-12.12` show in full); Note truncates with a hover title.

**Meta**
- Version stamp in the page footer (`v0.4.0`).
