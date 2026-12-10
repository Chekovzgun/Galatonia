# Phase V — The Living Encyclopaedia

Author direction: combine encyclopaedic clarity, fictional military and cultural identity, images, historical references and interconnected narrative to make Galatonia feel alive. Approved to begin development; publication requires separate explicit approval.

Baseline: Phase IV merge 5beec61076757b7c8706c19766d8fb7d91dbd164; production CI 48471775074 succeeded. 270 codex entries plus historical records guide (271 indexed articles), 283 public routes. Retain parchment/dark themes, progressive disclosure, stable fragment navigation, Pagefind, calendar, chronology, atlas, original artwork and source/provenance records.

## Work packages

| Package | Scope | Acceptance gate | Status |
| --- | --- | --- | --- |
| LE01 | Definitive editorial standard and pilot brief | Record voice, article hierarchy, visual and documentary rules, canon safeguards, measurable reader checks | Implemented and validated (CI 48482019832) |
| LE02 | Reconstruct the AAF flagship | Standalone coherent lead, logically grouped major topics, useful summaries; preserve every established fact and original link destination, including compatible old heading anchors | Implemented and validated (CI 48482675945; 8 major topics, legacy heading labels retained) |
| LE03 | Historical personalities, events and institutions | Integrate verified named people and formations into historical narrative; explain cause and consequence; preserve master chronology | Implemented and validated (CI 48483103816; 6 historical integrations; source ledger) |
| LE04 | Military identity and culture | Enrich established traditions and everyday service; record proposed new oath, motto, ceremonies, public reputation or culture separately for author review | Implemented and validated (CI 48483464001; four source-grounded cultural integrations; separate proposal register) |
| LE05 | Visual standard and artwork inventory | Inventory actual asset files and provenance; verify existing approved designs; identify gaps and propose era-appropriate artwork | Inventory validated (CI 48484420181); 97 Library records, no repository assets, original-byte recovery blocked; visual programme recorded |
| LE06 | Illustrations, captions, maps and diagrams | Integrate approved, relevant assets with captions, alt text, accessible responsive layouts and provenance; no public placeholder images | Partial implementation; initial CI 48485113683 failed due to a syntax error in the new asset test; corrected path extraction; CI 48485813751 then passed static checks but failed on same-document hash navigation returning no HTTP response; corrected browser test to navigate from another article, replacement CI 48486300028 passed (VIS04 reference diagram and reusable static figures); original art and atlas recovery deferred, explicit blocker |
| LE07 | In-universe documentary references | Use established documents, treatises and historical references; distinguish in-world attribution from project provenance; no invented quotations or citations; use name/title, actual linked source and documented date rather than generic attributed-to captions | Implemented and validated (CI 48486778969; one cited maxim, six named works, contemporary doctrinal debate; two articles) |
| LE08 | Nations and civilisations | Apply validated pilot standard to priority flagship articles; record cohorts, before/after and preserved canon | Completed: all eight contemporary flagships implemented and validated (final CI 48494054087); 9,065 to 13,414 words, 106 new contextual destinations, 183 original headings and 101 original destinations retained; 8 source ledgers |
| LE09 | History, geography, religion, magic and technology | Subject-appropriate editorial and visual treatment; no uniform word-count or image quota; record scope and deferred entries | Completed: LE09.1 Amalgamation validated (CI 48495158416); LE09.2 Age of Catastrophe validated (CI 48498411361); LE09.3 Geography of the Known World validated (CI 48500879344); LE09.4 Religion and Pantheons validated (CI 48502774979); LE09.5 Magic and Mana validated (CI 48503472010); LE09.6 Science and Technology validated (CI 48504996365); LE09.7 Galatonia in 1762 validated (CI 48506653062); all seven priority foundational articles implemented and validated; wider entries and visual assets remain deferred |
| LE10 | Final editorial/visual QA and release | Validate exact release head, inspect representative actual screenshots, audit canon and navigation, obtain explicit author approval before merge/deployment | Audit completed for content head aa0c8f7 (CI 48506653062); representative screenshots inspected; final audit-record commit requires exact-head CI; author approval pending; original artwork deferred |

## Workflow

One coherent package or bounded cohort per manual session. Verify previous commit CI; repair failures before advancing. Work on a dedicated branch and draft PR. Compare source articles to production, retain exact displaced passages and destinations, and log proposed new lore separately. No automatic publication. Maintain count of codex entries, indexed articles, articles reviewed, articles changed, assets reused/added, sources linked and packages completed; do not count review-only or proposed items as completed articles or assets.

Pilot: Archon Armed Forces. LE02–LE07 establish and validate the standard before LE08–LE09 extend it. Larger cohorts may be subdivided into checkpoints rather than declaring the complete encyclopaedia refined prematurely. LE10 is gated on a recorded inventory of completed and deferred work.

Editorial standard: sources/editorial/living-encyclopaedia-standard.md.
Pilot brief: sources/editorial/phase-5-aaf-pilot.md.
