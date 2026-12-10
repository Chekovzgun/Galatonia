# Phase V — LE10 release audit

## Candidate and evidence

- Audited content head: aa0c8f7d6eb4ad9efb3c78b107b86552c5e6373a
- Phase IV baseline: 5beec61076757b7c8706c19766d8fb7d91dbd164
- Draft PR: #20; content head 24 commits ahead, zero behind baseline at inspection.
- Exact-content-head CI: [48506653062](https://github.com/Chekovzgun/Galatonia/actions/runs/48506653062), completed successfully; deployment skipped.
- npm test, build, static site checks, baseline checks and browser validation passed.
- Original chronology data, article IDs and route inventory were not changed by the Phase V diff. Source-level preservation tests and the per-package provenance records passed; this is not an independent re-verification of every historical claim across the entire encyclopaedia.

## Regression evidence

| Measure | Result |
| --- | ---: |
| Codex entries | 270 |
| Indexed articles including records guide | 271 |
| Public routes | 283 |
| Route/viewport combinations | 566 (390 and 1440 px) |
| Internal links checked | 14,181 |
| Fragments checked | 4,100 |
| Whole-site regression failures | 0 |
| Whole-site page overflow observations | 0 |
| Additional desktop layout checks | 20, zero failures |
| Additional mobile layout checks | 33, zero failures |
| Dark-theme representative routes | 6, zero reported errors |

Evidence: final-regression artifact 16383907123; desktop 16383777124; mobile 16383732251; reading 16383457315. All belong to the audited content head. Artifacts are subject to GitHub retention.

## Representative visual review

Inspected actual screenshots from the exact-content-head run: 1440-nation.png, 1024-lore.png, 1440-geography.png, dark-article.png, 320-flagship.png, 390-flagship-expanded.png, aaf-reference-diagram-dark-mobile.png and mobile-expanded-reference-table.png. The parchment and dark themes, article hierarchy, collapsible contents and readable reference diagram are visibly present. Wide reference tables use local horizontal scrolling rather than forcing page overflow. A cosmetic limitation remains: long infobox labels may split mid-word at 320 px. This is recorded for a later polish pass, not represented as resolved. Representative visual review does not mean every route was manually inspected.

## Editorial and asset inventory

17 distinct article files changed: the AAF flagship, Lorraine Voltrune, eight contemporary political flagships and seven foundational articles. No new codex entries. One new source-grounded SVG reference diagram (VIS04); zero recovered original artworks. LE05 identified 97 library metadata records, not 97 verified image assets. LE06 remains partial: approved regional master atlas, rank charts, uniforms, historical art and other original files require accessible raw bytes and visual verification. The visual programme and military-culture proposal register remain separate from public canon. Wider specialist article refinement is deferred; no claim of full encyclopaedia editorial coverage.

The Voltrune maxim identifies her name and rank and links the extant biographical reference; its exact occasion and date remain unknown. Six existing named works by Tarson and Korilane provide context without fabricated publication dates.

## Release gate

The priority textual programme and representative visual QA are complete. This audit records the reviewed content head; the following documentation-only commit must receive its own successful exact-head CI. The partial artwork package is disclosed and remains an outstanding scope decision for the author. PR stays draft until explicit approval to release the completed scope, with artwork recovery deferred. No production deployment or merge is authorised by this record.
