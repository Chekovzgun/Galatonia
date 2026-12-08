# Phase II — Progress ledger

Baseline: 1ca4737195b4be92e7cf30fe0763f6002f322ea1. Work plan: PHASE-2-WORK-PLAN.md. All changes remain on refinement/phase-2-encyclopaedia; no production merge without explicit author approval.

## Package tracker

| Package | Status |
| --- | --- |
| R01 Work plan and ledger | Complete |
| R02 Global design and public notices | Complete |
| R03 Homepage and article pilot | Complete |
| R04 Foundational and historical content | Complete |
| R05 Peoples, nations and geography | Complete |
| R06 Religion, magic and technology | In progress |
| R07 Military institutions and equipment | Pending |
| R08 Historical figures and remaining pages | Pending |
| R09 Whole-site quality assurance | Pending |
| R10 Consolidation and review handover | Pending |

## Article tracker

Fully reviewed: 88 / 144 (84 previously reviewed, plus four communications and manufacturing articles; latest cohort source-level review complete, CI pending). Do not count template-only changes as editorial review. Preserve original provenance, historical mappings and reciprocal metadata. Baseline Git commit preserves all original article files.

## Checkpoint 2026-12-08

- 4ed9c3a: work plan and editorial standard committed.
- 41a7b01: preliminary warm parchment palette, warm dark mode, double rules, infobox styling.
- ff2723f: default light parchment unless explicitly selected dark reading mode; remove worldbuilding language from default site metadata.
- 97877b6: public article template removes editorial placeholder and development notice; internal article status and provenance unchanged.
- No original artwork recovered; no new artwork, canon, routes or articles added.
- Rendered build/CI and visual verification pending. Further R02 work: inspect section index, homepage, timeline, atlas, calendar, gallery and search copy for immersion-breaking labels; preserve unconfigured data and working routes; update relevant tests only as needed. Then R03 homepage and article pilot. Preserve all baseline source history and document uncertainties. A draft PR will provide incremental CI; read its status before advancing.

Outstanding review: actual rendered mobile/desktop appearance not inspected. The external Fandom references were not retrievable in the earlier review; Halopedia structural reference and author's aesthetic direction govern the design.

## Immediate automation session 01 — 2026-12-08

Previous draft PR #15 head c5f8d7fbded45a1bd8a7cc6f4131656a6debc092 passed CI run 47991584349. Main baseline unchanged; PR remains draft.

R02 public interface copy and empty-feature presentation milestone:
- 65bf9f3: section listings no longer render placeholder labels or empty development notices.
- 264a873: neutral calendar navigation description.
- 481ac8d: hide empty image gallery, retain archive collections and associations.
- d9dee2f: neutral archive collection descriptions; original descriptions remain in baseline git history and source inventory.
- 039d29f: replace obsolete empty-gallery development-notice assertions with absence of empty image frames and recovery notice; retain all existing collection, article and image integrity tests.
- ad7e447: unconfigured calendar points to existing reference articles; configuration unchanged.
- f5715b6: unconfigured atlas points to existing geographical references; map/markers unchanged.
- c0c3e47: reader-facing historical timeline terminology; canonical data, era grouping and filters unchanged.
- 6f00621: neutral search fallback.
- 1d8932f: homepage tool link terminology.

CI for 1d8932ffc07bfe321e5b953ba5a0ae232f463a27 was in progress at last check (run 47992196686); verify latest exact head after this ledger commit and fix any failures before new work. R01 complete, R02 remains in progress pending responsive accessibility/style checks and CI, R03–R10 pending. 0/144 article markdown files fully reviewed. No article source or canon changed. No visual/browser inspection performed. Next: finish R02 responsive accessibility and check rendered global navigation, then R03 homepage portal, lead/contents/infobox arrangement and Ka12 RICA / Archon Sphere pilot editorial reviews with internal provenance. Keep draft PR unmerged and production unchanged.

## Manual session 02 — 2026-12-08

- Automation confirmed paused; manual workflow resumed. Prior exact head 743eee73ae69d2b99086162a6ecdf0255467030a passed workflow 47992285444 (#37).
- 1ab9d30: global leather-brown masthead, parchment reading sheet, ornamental rules, serif article body, wrapping mobile masthead and footer, minimum navigation touch targets, responsive layout constraints, focus states and reduced-motion treatment; light default and optional dark theme preserved.
- 76b013f: keyboard-focusable skip target and progressively enabled theme toggle (no inactive button without JavaScript).
- 6fe4777: shared shell assertions across existing routes, palette contrast regression checks and category placeholder regression checks; all prior canon/route/graph checks retained. Independent calculation of tested solid colour pairs: light text minimum 5.26:1, dark text minimum 6.91:1; header control border contrast 4.17:1 light, 4.51:1 dark. These are token checks, not full browser accessibility certification.
- R02 implementation checkpoint reached; retain In progress until CI is confirmed. R01 complete, 0/144 articles reviewed, no article or canonical source data changed. No browser rendering or mobile/device testing performed; reserve visual QA for R09 and review against actual screenshots if available.
- CI for 6fe47772a0869932cef22944c953378ed91e5eef not yet returned at last check. Next: confirm exact latest head CI, resolve any failures, mark R02 complete (visual QA remains R09), then implement R03 homepage portal and article layout pilot. Production main unchanged; PR #15 remains draft and unmerged.

## Manual session 03 — Homepage portal

- Exact previous head 945120c79ce2dd1c46f7b26e68508232394867bc passed workflow 47996634186 (#41). R02 implementation and automated gate complete; actual browser visual QA deferred to R09.
- 34d6277: redesigned homepage as reader-facing portal, with welcome/frontispiece, prominent search, featured Amalgamation, Age of Catastrophe spotlight, Aurora and Age of Gunpowder facts, five peoples links, existing subject navigation and reference tool links. Read the-amalgamation.md, age-of-catastrophe.md, aurora.md and age-of-gunpowder.md at the previous head before composing excerpts; no new facts or artwork introduced. Featured subjects chosen as representative foundational lore.
- 8045432: responsive parchment portal styles, leather heading bands, ornamental rules, serif panel prose and mobile-first grids.
- e3b5d6e: homepage portal structure, canonical date phrases, existing article links and search link regression checks; no prior tests removed.
- R01/R02 complete; R03 in progress. 0/144 articles fully reviewed; source articles and canonical timeline/calendar unchanged. No browser screenshots available; CI for new head pending.
- Next: verify CI on the latest exact head, then R03 shared article template: title and lead, compact right-side infobox, collapsible contents, responsive tables and mobile flow. Inspect Ka12 RICA and Archon Sphere source and content-sensitive tests before pilot prose edits; preserve internal provenance and historical mappings. No merge without approval.

## Manual session 04 — Shared article layout

- Previous exact head d07f2ebdc4da2362cdb0123834ac1d76c7bb5bfc passed workflow 47996984793 (#45), confirming the homepage portal implementation and existing validation gates.
- f768ff5: reorganise shared article template into title, summary lead, native collapsible contents, fact panel and article body. Preserve all source content, figures, related metadata and visual archive associations. Add progressive semantic table scroll wrappers with keyboard access for overflow; no-JavaScript content remains available.
- 18c4500: compact leather-headed infobox with alternating parchment fact rows; wide-screen right-side placement at 1100px and stacked reading order on narrower screens; improved heading hierarchy, table styling and related link presentation. No links culled yet. The wide-screen breakpoint and fact row proportions are design choices subject to actual browser review.
- d3ab66d: regression checks for all 144 migrated articles plus history-index, including lead/contents/fact panel order, collapsible contents and anchor targets. No existing tests removed.
- R01/R02 complete, R03 in progress. 0/144 article markdown files fully reviewed. No source prose, chronology, calendar or gallery assets changed. Actual browser/device appearance and table overflow behaviour not yet verified; CI for latest checkpoint pending.
- Next: verify CI against exact latest head; fix any issues. Then perform pilot editorial revisions of Ka12 RICA and Archon Sphere with exact source reads and internal provenance ledger, adapting source-sensitive tests only as necessary. Do not count template changes as article edits. PR #15 remains draft, production main unchanged.

## Manual session 05 — Editorial pilot

- Previous exact head 31a7cc1214c04124543912b628a2d223fd0c79c3 passed workflow 47997450828 (#49). Shared article layout CI confirmed.
- 8b51c01: create non-rendered sources/editorial/refinement-ledger.json with exact baseline source paths, commit and blob SHAs, complete original editorial scope text, withheld details and all 29 historical mappings (Ka12: 5; Archon Sphere: 24).
- 118e1c3: Ka12 RICA rewritten in encyclopaedic prose. Withhold unverified expanded designation and manufacturer, omit unspecified introduction date and speculative specifications; retain established classification, characteristics, role and historical context without implying adoption dates. 5 original historical rows preserved internally, four linked naturally in public prose.
- 01f6e49: Archon Sphere rewritten with history, government, society, geography, industry, military and relations sections. Remove out-of-world Earth comparison, development commentary and redundant timeline table; retain established political and historical facts, 24 original historical rows internally, selected links in prose.
- 7073fbd: adapt retrospective and equipment historical validation to read preserved internal mappings for refined articles while retaining date/title checks and source counts; replace unverified Ka12 name assertions with provenance/withholding and established-fact checks; add Archon facts and editorial phrase regression checks. No unrelated tests removed.
- Independently re-read exact production-baseline source files: both baseline blob SHAs, all 29 historical row mappings and reciprocal related frontmatter lists match. No new lore, article routes or artwork. Source-level review complete for 2/144; latest CI pending. R03 remains in progress until CI confirms pilot. Browser review deferred to R09. Remaining articles may still contain unverified or editorial phrases, including references to these two articles; resolve systematically in later cohorts.
- Next: verify exact head CI, correct failures if any; consolidate R03 and proceed R04 foundational/historical articles. Reuse ledger pattern, verify every original row and relevant content-sensitive test before moving it. Preserve genuine in-world uncertainty and useful subject-specific chronologies. Production main remains unchanged.

## Manual session 06 — Foundational history cohort I

- Exact previous head 49f67d28728f24d1761c8189f62cf18437f0fec4 passed workflow 47998988094 (#54). R03 validated and complete; R04 commenced.
- 02e9f54: extend non-rendered sources/editorial/refinement-ledger.json with six articles, original baseline blob SHAs and editorial scope, withheld details and 60 historical mappings. Cumulative internal ledger: 8 articles, 89 mappings.
- 60a5332: galatonia — Known World overview; remove storyline/reference-year framing and redundant chronology table, incorporate principal dated events in prose; preserve biographical index link and Galatonia's status as encyclopaedia title, not world name.
- c04320e: book-of-all-things — preserve cosmology and unknown cause of Closing; omit unsupported origin, current condition and reopening details, retain historical mappings internally.
- 1b661e5: the-amalgamation — retain cosmological, geographical, cultural and metaphysical consequences; integrate selected historical references in prose.
- 302b71b: racial-interpretations-of-the-amalgamation — retain established traditions and comparison table, omit unsupported specific beliefs and editorial source commentary.
- f3a6743: pre-recorded-history — retain five historical eras and all 18 selected chronology rows, remove editorial terminology.
- 0de8596: age-of-catastrophe — retain all 15 chronology rows and established alliance, Wall and peace accounts, remove source-era commentary.
- 6b0d9c4: extend exact expected mapping counts, editorial-language and retained chronology checks; validate key foundational facts. Existing tests retained.
- Independently compared each of the six exact baseline blobs and historical row mappings against ledger; all match, reciprocal related metadata unchanged, no tested editorial phrase regressions in source. No changes to timeline or calendar data, routes, artwork or canon. Latest CI pending; rendered visual QA deferred to R09.
- Next: verify latest head CI, then remaining foundational articles (aurora, beginning-of-recorded-history, age-of-gunpowder, galatonia-in-1762) and suitable historical/calendar articles; inspect Aurora-specific tests before revising. Preserve useful chronologies, exact source text requirements and genuine historical uncertainty. R01–R03 complete; R04 ongoing; 8/144 reviewed. PR #15 remains draft; production unchanged.

## Manual session 07 — Foundational history cohort II and chronology reference

- Exact previous head 19b3267041088c1d3ca7f02bc79b7e695e6c5522 passed workflow 48000229510 (#59). R04 continues.
- 6938086: preserve six more exact baseline source blobs and editorial records, including 36 original historical mappings. Cumulative ledger: 14 articles, 125 mappings.
- 8563591: aurora — immersive biography, retains historical context without assigning personal participation in pre-alliance events; preserves unknown circumstances and fate; twelve event mappings retained internally.
- d54d226: beginning-of-recorded-history — retain epoch, dating examples, earlier written/oral traditions and political transition; no precise epoch day or new calendar mechanics asserted.
- 551c28a: age-of-gunpowder — preserve all ten chronological rows and era boundaries; distinguish modern technological legacy from the historical era.
- 8aa6330: galatonia-in-1762 — retitle display to The Known World in 1762 A.Di., stable route; preserve geopolitical, technological and cultural descriptions, remove real-world comparison and storyline framing, incorporate selected late events in prose.
- e3e1d46: dating-conventions — retain exact abbreviations, no year zero, chronological intervals and examples, remove source-administration and proposal discussion.
- 737abdf: historical-eras — retain all 15 era names/ranges/entry counts and summaries; remove project and real-world framing.
- 74cab92: extend historical mapping checks, adapt Aurora-specific checks to factual prose and non-rendered mappings, preserve exact period chronology and date arithmetic tests. No unrelated validations removed.
- Independently re-read six baseline files: source blob SHAs, historical mappings and reciprocal related lists match; no tested public editorial phrase regressions. All ten foundational articles now reviewed. Latest CI pending; no visual browser verification performed.
- Canon decision deferred: concordant-calendar, months-of-the-year and days-of-the-week explicitly document unapproved calendar proposals (12 names/lengths, seven weekday names, leap rule, proposed 1 Aurelis epoch day; epoch weekday unassigned). These three articles remain unchanged and are NOT counted as refined. Do not promote proposals to canon or alter active calendar configuration without explicit approval. Need later decision whether to approve the existing proposals or preserve them in non-rendered records and publish only established timekeeping facts. Continue independent work in the meantime.
- Next: verify exact head CI, then review master-historical-chronology and five racial chronological articles, inspecting their full exact source material and tests before editing. Preserve every dated event and description; distinguish presentation-only wording from immutable source text. R04 remains open due to chronology work and calendar decision. PR #15 remains draft; main unchanged.

## Manual session 08 — Historical chronologies

- Exact previous head f5285461185db348ac17085eb7e9eba50eff95ad passed workflow 48001263609 (#66).
- e1e0402: strictly scoped history-presentation module. Only event-200 receives reader-facing title The Known World in 1762 A.Di., removal of Earth-era comparison and neutral restatement of final sentence. No changes to original canonical event.
- 1297538: ledger records original source paths/blobs, editorial framing and exact chronology selection IDs (master 200; Elven 100; Human 104; Gnomish 83; Dwarven 85; Mermaid 103). These 675 chronology appearances are tracked separately from 125 table-reference mappings. Original texts remain in Git and master source files.
- 4583c2b, 5879962, bc4000c, 6ebd86e, cab6d7f, f262d28: refine master and five racial chronology summaries/infoboxes/intros and remove editorial footers; apply only the defined final-event presentation exception to historical bodies. Independently compared all six bodies to their exact original cores with that single exception; all match. Related metadata unchanged.
- b75e552: apply same event-200 reader-facing transformation in interactive timeline, without altering canonical JSON, IDs, order, dates or eras. e146102: refine historical records guide (additional route, not part of 144 article count). 1f7157d: keep exact original data checks and compare master body to deterministic presentation, racial selections to canonical event text with the same explicit exception; retain all other validations. Tests also check underlying event-200 original title and comparison.
- Verified byte-identical blob SHAs against production baseline for timeline.json, calendar.json, canonical records.json, racial-selections.json and all three original master chronology source files. No new canon, routes or artwork. Some unrefined articles may still display original event-200 reference title; address in their own cohorts/R09. Latest CI pending; browser review outstanding.
- R01–R03 complete; R04 chronology work done at source level, pending CI and deferred canon decision on three proposed calendar articles. 20/144 reviewed, plus historical records guide. Next: verify exact head CI; if successful, continue R05 peoples, nations and geography (first cohort races-and-peoples, elves, high-elves, humans, gnomes, dwarves, mermaids as appropriate; inspect exact roster and checks). Record R04 as deferred calendar confirmation, not fully complete until resolved. No merge or production deployment.

## Manual session 09 — Principal peoples

- Recovered handover from previous chat; exact prior head a61ae91ce94b495a379a88bcf7fb8da65f85af45 passed workflow 48002217278. R04 historical chronology validated; the three proposed calendar articles remain deferred pending explicit author canon confirmation. R05 commenced.
- 793203904694b2c374dffd3e5c1e75dac49f1c05: atomic source, ledger and regression-test commit covering races-and-peoples, elves, high-elves, humans, gnomes, dwarves and mermaids. Removed public editorial-scope footers, unspecified-detail notices and repetitive historical-reference tables; retained descriptive comparisons, established biology, culture, history and political distinctions; integrated selected historical event links and subject links naturally. British spelling corrected where applicable. No new articles, routes, artwork or lore.
- Preserved all 117 original historical mappings (7, 14, 9, 20, 24, 23, 20 respectively), exact original source blobs, original scope text and withheld details in internal ledger. Cumulative 27 articles, 242 historical reference mappings plus 675 chronology appearances tracked separately. Independently re-read the seven exact baseline blobs and committed files; verified every original mapping, source SHA and reciprocal related list. Seven source-level editorial regression checks passed; full rendered site CI pending.
- Next: verify latest exact head CI and resolve any failures; continue R05 remaining peoples (world-tree, great-human-diaspora, lumos, paradisians, sofogos, ozimanthus, forusins, lekoa, oceanic-mermaids, river-mermaids), bounded according to tool limits. Preserve canonical source data and existing status metadata. Browser/device QA deferred to R09. PR #15 remains draft; no production merge or deployment.

## Author approval and CI repair — 2026-12-08

- Author supplied a screenshot of the last message in the previous chat: "The months and the days are approved". Record this as explicit approval of the proposed twelve months and seven weekdays, including their existing order and ordinary month durations. Exact spellings: Aurelis, Vaelis, Thalen, Elaris, Sylven, Lumeris, Solanis, Avaris, Serath, Velaris, Morven, Nivaris; Dawneday, Earthday, Forgeday, Tideday, Starday, Hearthday, Restday. No new names or dates introduced. Distinguish proposed leap-year calculation, proposed exact epoch date, unassigned epoch weekday and B.A. leap treatment from the approved month and weekday scheme; do not infer separate approval for those mechanics. Retain source proposal internally and do not assign historical month/day values. Calendar configuration remains unchanged until safe implementation is validated.
- Workflow 48004934400 failed at test:site because the expanded reference-count roster contained one extra closing bracket; unit tests, build and 157 generated routes succeeded. cab71a5b2c4818f32fbc14cf63e9682b3cc90435 removes the extra bracket without changing assertion coverage or article data. Confirm exact latest head CI before further article changes.
- Next: prioritise the three deferred R04 calendar articles and consider partial calendar presentation without unapproved mechanics once CI passes. Then resume R05 remaining peoples. 27/144 source-level reviewed; PR #15 draft, production unchanged. No visual QA performed.

## Manual session 10 — Calendar refinement

- Exact prior head efb9d9b4fe1217cd2f85ed0a4c552760fd60bab4 passed workflow 48006250495, including repaired R05 test roster.
- 5da199628fcd51f5df89c10279a9dba870220b85: refined concordant-calendar, months-of-the-year and days-of-the-week using explicitly approved twelve month names, ordinary lengths and seven weekdays. Preserved original source blobs, full proposal text, approval and withheld details internally; retained existing status metadata and related lists. Display approved static calendar reference on calendar route; configured remains false, epoch/leapRule null, so year-specific calculations remain disabled. No historical event dates changed. Omit unapproved exact epoch date, epoch weekday, day-hour convention, leap rules, seasonal/regional claims; preserve original proposal and leap arithmetic in internal records. Independently checked source SHAs, full original proposal, relationships, 365-day sum, and unchanged timeline and canonical records blobs. New tests retain original proposal arithmetic and check static reference and disabled date calculations.
- 30/144 source-level reviewed. R04 editorial work complete subject to CI; unapproved mechanics are recorded deferred canon decisions, not further editorial work. R05 remains in progress; next cohort world-tree, great-human-diaspora, lumos, paradisians, sofogos, ozimanthus, forusins, lekoa, oceanic-mermaids, river-mermaids, bounded according to tool limits. Verify exact latest head CI before advancing. PR #15 draft; production unchanged. Browser QA deferred to R09.

## Manual session 11 — World Tree and Human cultural identities

- Exact prior head dbbc3c1db57baed7184988465e301ea1f8c0dee7 passed workflow 48007313248. R04 complete; separately unapproved calendar calculations remain withheld.
- ff6e7683b97e1dc1cf814e7c58d8580d1ade7f1c: refined world-tree, great-human-diaspora, lumos, paradisians and sofogos. Removed editorial scope and redundant public historical tables, linked established events and preserved ethnocultural rather than sovereign identities. Retained original baseline blobs, scope, withheld notes and all 48 historical reference mappings. Independently verified original blobs, all mappings and exact frontmatter for all five articles. Added regression tests. No new articles, lore or routes. The initial ten-article tool operation exceeded the connector call limit before any write; split into five-article cohorts.
- 35/144 source-level reviewed; R01–R04 complete, R05 in progress. Next: confirm exact latest head CI; refine ozimanthus, forusins, lekoa, oceanic-mermaids and river-mermaids, removing orphan table separator from river-mermaids. Then proceed to nations and geography. PR #15 remains draft, no production deployment. Browser QA deferred to R09.

## Manual session 12 — Dwarven and Mermaid peoples

- Exact prior head 3f0ccd9123d5fc744d522053b8ef2ca729ac236c passed workflow 48008465389. R01–R04 complete; R05 in progress.
- 6a41fdc17e795e4d25683b3650b6b9d362070dac: refined ozimanthus, forusins, lekoa, oceanic-mermaids and river-mermaids. Retained three distinct smithing disciplines, supporting industrial processes, marine/freshwater adaptations, independent historical trajectories, political organisations and all existing dates. Removed redundant historical tables and editorial scope, linked established events, consolidated repetitive Lekoa paragraphs, removed orphan River Mermaids table separator, retained comparative tables. The source guard caught an initial replacement affecting River Mermaids summary; no write occurred; revised to edit article bodies only. Verified all five original blobs, exact frontmatter and 61 original mappings; 351 historical mappings recorded cumulatively. No new lore, articles, artwork or routes.
- 40/144 source-level reviewed, all 17 peoples articles reviewed, latest CI pending. Next: verify exact latest head CI, then proceed with nations-and-civilisations, daelilai, lorelei-conclaves, loretician-empire and arkos-empire. Archon Sphere already reviewed in R03; do not double-count. Continue remaining nations and geography thereafter. PR #15 remains draft; production unchanged; browser/device visual QA deferred to R09.

## Manual session 13 — Nations overview and early Elven political history

- Exact previous head 54e00abe71c15fb797eab1b1328306b69c064c04 passed workflow 48009202375. All 17 peoples articles validated. R01–R04 complete; R05 in progress.
- 19483e1ff06f489e1d9e520aad6403b73d590278: refined nations-and-civilisations, daelilai, lorelei-conclaves, loretician-empire and arkos-empire. Preserved eight contemporary entities or groups, historical predecessors, imperial transitions, dates, political distinctions, Arkos racial hierarchy and three civil wars. Removed editorial terminology and redundant reference tables; restored missing headers on three historical overview tables and added heading to Arkos overview. Preserved exact source blobs, original scope, withheld details, all 60 historical mappings and unchanged frontmatter. Independently checked original and revised versions. Cumulative historical mappings retained: 411. No new lore, routes, articles or artwork.
- 45/144 source-level reviewed; latest CI pending. Next: verify exact head CI, then refine misan-republic, cradle-parliament, league-of-principalities and algonian-tri-city-kingdom; continue remaining nations and geography. Archon Sphere already reviewed and not counted again. PR #15 draft, no production deployment; browser/device QA deferred to R09.

## Manual session 14 — Continental political institutions

- Exact previous head 50c129460d68b7913c7898a3df05f99c916ffaae passed workflow 48010980645. R01–R04 complete; R05 in progress.
- a41512a064392aa909d46318e0e6f59512de7a70: refined misan-republic, cradle-parliament, league-of-principalities and algonian-tri-city-kingdom. Preserved Misan party-based democracy and mercenary institutions, Cradle professional blocs and voluntary authority, League confederation and defeat, and Algonian sovereignty, three cities and foundation in 719 A.Di. Removed development commentary, redundant historical tables and unverified draft particulars; retained source provenance, exact frontmatter and 59 historical mappings, independently checked against baseline. Rukia's middle-hill working geography and unverified ancestral Misan threats remain in internal notes rather than presented as confirmed. Cumulative historical mappings retained: 470. No new lore, routes, articles or artwork.
- 49/144 source-level reviewed; latest CI pending. Next: verify exact head CI, then refine dwarven-city-states, council-of-city-elders, mesomaic-matriarchy and thalassian-concord; proceed to geography. Archon Sphere already reviewed and not counted twice. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 15 — CI recovery

- Workflow 48011518931 at c5ab2c9d5d3efdf09fdf024319809ce56c633977 passed unit tests and build but failed test:site: existing assertion requires 1476 A.Di. in Cradle Parliament public source. The historical mapping remained in the internal ledger, but visible date was lost on removing the redundant table.
- 20d11bcdc5acee8f5979c4235c794f6f1538768f restores the Bushfire War's 1471 A.Di. outbreak and 1476 A.Di. conclusion in the Collective crises narrative, grounded in canonical event-151 and event-154; preserves autonomy and War Bloc coordination, unchanged frontmatter, existing tests and timeline. No new lore. Article count remains 49/144. Verify corrected exact head CI before resuming four remaining nations. PR #15 remains draft, production unchanged.

## Manual session 16 — Dwarven and Mermaid political institutions

- Exact previous head 1afb079acd7cd6579975d89958f7ebe07c914ce0 passed corrective workflow 48012372757. R01–R04 complete; R05 in progress.
- 629dd72644152f7d8fea37c4455d2ebea7e78bf0: refined dwarven-city-states, council-of-city-elders, mesomaic-matriarchy and thalassian-concord. Preserved independent city-state governance, voluntary inter-city attendance and binding situational decisions, Mesomaic hierarchy and two-thirds Vote of Pursuance, Human status and historical coastal territories, Concord pack autonomy and non-sovereign Confluence Assembly, and formal recognition rather than founding in 1 B.A. Removed development commentary and redundant historical tables; retained exact frontmatter, original source provenance, withheld details and 89 historical mappings, independently checked against baseline. Cumulative historical mappings retained: 559. No new lore, routes, articles or artwork.
- 53/144 source-level reviewed; latest CI pending. All 14 nations articles refined, including Archon Sphere from R03, pending cohort validation. Next: verify exact head CI, then begin geography (geography-of-the-known-world, atlas-of-the-known-world, the-cradle, the-wall, misantha-river and remaining regional articles in bounded cohorts). PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 17 — Geography and principal landmarks

- Exact previous head 75ab3d320207d11df3206f0fd9da02b55b70bcf9 passed workflow 48013925343. All 14 nations articles validated. R01–R04 complete; R05 in progress.
- 911cd8f87328741e6462e324f5a5163b3f8b5ef1: refined geography-of-the-known-world, atlas-of-the-known-world, the-cradle, the-wall and misantha-river. Retained relative geographical positions, regional not planetary atlas scope, recorded colour legend, Wall bottleneck and unknown continental land beyond, distinct Cradle homeland and parliamentary authority, Misan/Concord geographical overlap. Removed editorial and implementation commentary; retained 58 historical mappings, source provenance and withheld details. Independently verified all baseline mappings, relationships and original frontmatter (atlas public summary and infobox revised; original frontmatter explicitly preserved). No new map, marker, boundary, distance, artwork, article or route. Atlas data remains exactly unchanged (map null, markers empty); original master map image absent from repository and not independently image-verified. Original cartographical constraints retained internally; map retrieval remains deferred per work plan. Withheld unverified Misantha dangerous aquatic creature and hunting-party descriptions consistently with prior Misan Republic review. Cumulative historical mappings retained: 617.
- 58/144 source-level reviewed; latest CI pending. Geography 5/12 refined. Next: verify exact head CI, then refine direwolf-forests, aglecian-mountain-range, archon-territories, mesomaic-coastal-territories and the three Algonian cities rukia, sodono, revitide in bounded cohorts. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 18 — Regional geography

- Exact previous head 3a5fe66647eb6c0a693d7765cb2d007119afb07b passed workflow 48038919901. R01–R04 complete; R05 in progress.
- b4f2b0b6ef67d7eced223320b894a6c14bcd6306: refined direwolf-forests, aglecian-mountain-range, archon-territories and mesomaic-coastal-territories. Retained Lorelei Frontier Campaigns (491–540 A.Di.), Loretician foundation (567 A.Di.), central Archon geography and neighbouring territories, Mesomaic coastal buffer policy and Human populations. Removed editorial and cartographical implementation commentary; preserved exact source blobs, frontmatter, scope and all 38 historical reference mappings, independently verified. Added natural historical links and dates already established in related historical articles. No new lore, routes, geography, artwork or boundaries. Withheld unverified ecology, exact borders, administrative subdivisions, demographics and settlement locations. Master map image remains unavailable in repository; configuration untouched. Cumulative historical mappings retained: 655.
- 62/144 source-level reviewed; latest CI pending. Geography 9/12 refined. Next: verify exact head CI, then refine rukia, sodono and revitide; complete R05 once all validated, then begin R06 religion, magic and technology. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 19 — Algonian constituent cities

- Exact previous head 7684d9a607a9ee51d913b7ba7dc27b4582544bac passed workflow 48040170270. R01–R04 complete.
- 0f8db9306d60a95808c57ddd1137d5b188c6f881: refined rukia, sodono and revitide using canonical events 097, 104 and 105. Confirmed three fortified hilltop cities, Rukia as capital and holy city of Selemina, Kingdom establishment in 719 A.Di. distinct from individual settlement foundation dates. Removed working geography assertions and editorial commentary from prose and public metadata; exact original frontmatter, source provenance, withheld details, all 16 historical mappings and unchanged related lists preserved and independently verified. The middle-hill assertion from G009 is retained internally as provisional rather than presented as confirmed, consistent with the prior Algonia and League refinements. No individual city position, economic specialisation, religious institution, coastal connection or founding date invented. No new lore, map, routes or artwork. Master map remains unavailable; original geographic constraints preserved. Cumulative historical mappings retained: 671.
- 65/144 source-level reviewed. R05 editorial cohorts complete (17 peoples, 14 nations, 12 geography); package completion subject to latest CI. Next: verify exact head CI, mark R05 complete on success and begin R06 religion with religion-and-pantheons, world-tree-worship, gorgonian-faith and paradisian-pantheon; then remaining religious articles, magic and technology. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 20 — Religious traditions

- Exact previous head 9631cd019d5bc83d7377662fa855936f12e3dba8 passed workflow 48055308692. Session 19 had already completed the three Algonian cities; verified progress and ledger rather than duplicating edits. R01–R05 complete; R06 in progress. Original master map recovery remains deferred.
- 4790c208af823b44f6041f51e07470abc42cfdd4: refined religion-and-pantheons, world-tree-worship, gorgonian-faith and paradisian-pantheon. Retained the six documented traditions, World Tree physiological connection and druidic rites, Gorgos and both established priestly effects, Urdat/Eagle/Freedom, Roson/Snake/Fortune, Samithia/Boar/War. Removed editorial references and repetitive historical tables, preserved exact frontmatter and original provenance and 26 historical mappings; independently checked against baseline. Updated religion validation to check canonical mappings via historicalRows for refined and unrefined articles, retaining count, date, title, ID, status and overview link checks. No new powers, deities, doctrine, dates, artwork, routes or articles. Original complete religious discussions not independently recovered; unconfirmed claims and limitations preserved internally. Cumulative historical mappings retained: 697.
- 69/144 source-level reviewed; latest CI pending. Religion 4/7 refined. Next: verify exact head CI, then refine seleminism, tidal-pantheon and church-of-the-one-eyed-serpent before magic and technology. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 21 — Remaining religious traditions

- Exact previous head 99756625568fa13201ff58d2f34335c75502cc59 passed workflow 48058306271. R01–R05 complete; R06 in progress.
- 0cf0b399a083f95c1a701ee51128e54f993e63e6: refined seleminism, tidal-pantheon and church-of-the-one-eyed-serpent. Preserved Seleminist creation belief distinct from cosmological account, priests' area-based effects strengthening courage, will and belief among allies with continued prayer and concentration; personal intention and martial/coral devotion, Great Coral Restoration (1042 A.Di.); Serpent's unexplained emergence, conversions without apparent prior exposure and cross-cultural following. Removed editorial commentary and repetitive historical references while retaining exact frontmatter, original source provenance, withheld details and 25 historical mappings, independently verified against baseline. Original complete religious discussions not independently recovered. No invented powers, clergy, doctrines, exact emergence dates, routes, articles or artwork. Cumulative historical mappings retained: 722.
- 72/144 source-level reviewed; latest CI pending. All seven religion articles refined, subject to latest validation. Next: verify exact head CI, then refine magic-and-mana, mana, incantation-magic and formulaic-magic; continue inked-magic, faith-magic, mana-containers and ley-lines in the next bounded cohort. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 22 — Foundational magic and mana

- Exact previous head ba898950b8575ee8d7c97d5c3c12349a2b91b573 passed workflow 48059121915. All seven religion articles validated. R01–R05 complete; R06 in progress.
- 825cc18b5a41a057101cb509a26553e2500cc758: refined magic-and-mana, mana, incantation-magic and formulaic-magic. Preserved four-discipline classification, finite renewable internal mana and depletion effects, environmental manipulation, three charging methods, ley-line depletion and re-seeding constraints, exact example incantation ful'do velia foruiso and qualitative fireball comparison without numerical efficiency claims. Removed editorial commentary and redundant historical tables; preserved exact frontmatter, source provenance and 11 historical mappings independently checked against baseline. Magic migration test now uses historicalRows for ledger-backed articles, retaining canonical date/title/ID and per-article counts, status and overview links. No new spell, equations, numerical mana mechanics, invention dates, artwork or routes. Batch 07 source summaries remain attributable; complete original transcripts and codexes not independently recovered. Cumulative historical mappings retained: 733.
- 76/144 source-level reviewed; latest CI pending. Magic 4/8 refined. Next: verify exact head CI, then refine inked-magic, faith-magic, mana-containers and ley-lines; proceed to technology after successful validation. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 23 — Remaining magical disciplines and mana infrastructure

- Exact previous head e5ef3c04d200be316c76855ecd8ddd5bc62e1e2d passed workflow 48065327248. R01–R05 complete; R06 in progress.
- b46527076f6bf0aa8e57fcad1e99fb2545cec82a: refined inked-magic, faith-magic, mana-containers and ley-lines. Preserved mana-imbued spell memory and reactivation, roughly equivalent mana expenditure to Incantation Magic, distinct Dwarven Runic Smithing, divine-conduit mechanism and deity-dependent potency, three charging methods and distinction between fastest and most popular, gradual thinning of deposits and requirement for simultaneous equivalent mana release to re-seed at impractical financial cost. Removed editorial commentary and redundant historical tables; exact frontmatter, original source provenance and all 14 historical mappings independently verified against baseline. Original full transcripts/codexes not recovered. No new spells, ink formulations, divine abilities, container designs, numerical parameters, geography, discovery dates, artwork or routes. Cumulative historical mappings retained: 747.
- 80/144 source-level reviewed; latest CI pending. All eight magic articles refined, subject to latest validation. Next: verify exact head CI, then begin the technology cohort (science-and-technology, gnomish-magi-technology, golems and aux-letter-sender, according to exact existing roster). PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 24 — Technology foundations and Gnomish engineering

- Exact previous head 65d9a03f27176353e3002dae2cdb8c0b1d258a00 passed workflow 48071471591. All eight magic articles validated. R01–R05 complete; R06 in progress.
- 69d742133bf1594f97e36854302aac924e68556b: refined science-and-technology, gnomish-magi-technology, golems and aux-letter-sender. Preserved distinct engineering traditions, Dwarven specialised smithing, historical industrial and transportation milestones, Gnomish decentralised enterprise, early construct materials and economic context, modern military Golem controls distinct from civilian/historical arrangements, and the two-sheet magical telegram and institutional significance. Removed out-of-world Earth benchmark from public overview prose and infobox, preserving exact original frontmatter and benchmark in internal ledger; other frontmatter and all relationships unchanged. Removed editorial commentary and redundant tables; all 50 historical mappings and source provenance independently verified. Technology tests now use historicalRows for canonical mapping validation with count/date/title/ID, duplicate detection, status and overview links retained. Complete technical transcripts/codexes not independently recovered; specific network architecture and Volume Engine internals remain provisional and deferred to dedicated review. No new machinery specifications, procedures, invention dates, canon, artwork or routes. Cumulative historical mappings retained: 797.
- 84/144 source-level reviewed; latest CI pending. Technology 4/14 refined. Next: verify exact head CI, then refine aux-computer, aux-communications-networks, radio-communications and dwarven-manufacturing-and-metallurgy in bounded cohort. PR #15 draft, production unchanged; browser/device QA deferred to R09.

## Manual session 25 — Communications and Dwarven manufacturing

- Exact previous head 3a56cbee5a9de410a365f82ed0d4bd9fcc2620b2 passed workflow 48073017079. R01–R05 complete; R06 in progress.
- b4f8a373bb281a89acb2bdf9f025919268b10d42: refined aux-computer, aux-communications-networks, radio-communications and dwarven-manufacturing-and-metallurgy. Targeted recovery corroborated Gnomish computing progression and the conventional-radio economic distinction; detailed original Aux hardware/network passages not independently recovered. Preserved unverified summary-level hardware, micro-inscriptions, universal keys, routing, relay stations, handshake, data centres, ordinary unencrypted network, separately inscribed military networks and vibration-related sound limitations in internal ledger and baseline, with original infobox frontmatter preserved. Withholding does not reject or alter those possible canon details; owner verification required before public restoration. Retained established written/administrative Aux versus conventional voice radio distinction, civilian radio adoption, and Dwarven three-arts normal manufacturing rule, including mechanised supporting operations and qualified Dwarven participation in specialised stages. Original Earth benchmark retained internally. Removed editorial commentary and redundant historical tables; all 30 historical mappings, provenance and relationships independently verified against baseline. Adjusted Dwarven stage-level test to match equivalent in-world wording, added regressions preserving Aux provisional details and established mechanics. No new hardware, protocol, industrial specifications, invention dates, canon, artwork or routes. Cumulative historical mappings retained: 827.
- 88/144 source-level reviewed; latest CI pending. Technology 8/14 refined. Next: verify exact head CI, then refine dwarven-railways, automobiles, powered-aviation and volume-engine in bounded cohort, preserving provisional internal Volume Engine design for owner review. Finish mermaid-biological-technology and industrial-development-and-technical-exchange thereafter. PR #15 draft, production unchanged; browser/device QA deferred to R09.
