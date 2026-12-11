# Changelog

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
