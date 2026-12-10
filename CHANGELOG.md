# Changelog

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
