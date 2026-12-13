# Phase VIII — Encyclopaedic Maturity and Information Showcase

EM01 authorised to commence by author, 12 December 2026. Baseline main 45a4279b34f9350955c67891cb09c723c4ef2058; push CI #417 (48968669572) completed successfully. Phase VII dossier records 434 accepted articles (433 substantive codices and one guide), 144 original provenance records and 289 expansions. No fresh production rendering audit performed in EM01. Phase VI AS07–AS10 remain paused. Phase VII house style, living-encyclopaedia standard, release safeguards and original provenance remain authoritative.

## Scope and sequence

| Package | Deliverable |
| --- | --- |
| EM01 | Standards, visual canon framework, baseline and approval gates |
| EM02 | National infobox and layout prototype; existing source unchanged |
| EM03 | Archon Sphere source-to-section mapping and flagship reconstruction proposal |
| EM04 | Historical narrative and chronology integration |
| EM05 | Evidence-led tables, maps, charts and diagrams |
| EM06 | Archonian visual archive, asset review and contextual placement |
| EM07 | Civilian and cultural specificity gap analysis; new lore separately approved |
| EM08 | Historical citations and archival provenance |
| EM09 | Extension to other national flagships, individually approved |
| EM10 | Whole-site regression, visual acceptance and explicit release approval |

No blanket approval for future source edits, new canon, or release. EM01 changes only this work plan. The Archon Sphere is an immutable ER03 pilot: first map source and propose targeted author-approved change control (archival original, protected passage mapping, equivalent or stronger regression assertions); no exception presumed. All other pilot sources remain byte-for-byte immutable. No weakening existing safeguards. Preserve article IDs, relationship graph, anchors (or approved compatible alias mapping), original maps, 200 events, 15 eras, calendar, quotes, factual limits, tables, technical figures and protected Phase V passages. Do not promote article status without explicit approval.

## National flagship standard

Lead: concise national identity, origins, geography, institutions, contemporary economy and significance. Infobox: verified facts only; omit unavailable population, area, leaders, symbols and statistics rather than inventing. Section order: etymology where attested, history, geography, government/law, foreign relations, military, economy, infrastructure, demographics, society, religion, science/technology, culture, national identity/heritage, references. Adjust to polity; retain legacy anchors and avoid duplication. Distinguish physical regional identities from administrative divisions; no unapproved boundaries or population rankings. Use coherent prose before contextual main-article links; keep complete existing relationship graph and search discoverability. Specialist coverage must not be replaced by thin summaries or link clusters. Historical narrative follows master chronology, distinguishes contemporary institutions from earlier practice, and makes no unsupported intermediate events. Concrete names and dates only when verified from codices. British English, neutral in-world register; private gap register distinguishes author-unsettled facts from in-world historical uncertainty. Each new synthesis records source article/path, blob, passage, destination, rationale, protected content and canonical limitations; do not fabricate sources, quotations, artist attributions or exact dates.

## Visual canon framework

Images are authored fictional representations, not genuine historical evidence. The public caption should identify subject, date or era if established, and depiction type (historical reconstruction, illustrative cityscape, etc.). Do not invent a historical artist, archival institution, photographic date, exact event participants or documentary provenance. Store generation provenance, concept/revision details, source paths, approved canon claims and speculative elements in a private editorial record (repository working records are public; no secrets). Distinguish image approval from approval of new canon. No generated borders, watermarks, labels or invented heraldry by default. Existing parchment site styling provides framing.

Historical artwork: era-appropriate murals, manuscripts, engravings, oil paintings and portraits. Industrial era: lithographs, period photography and technical drawings. Contemporary 1762 A.Di.: restrained interwar documentary aesthetic, practical civilian clothing, conventional machinery and established magical applications. Avoid generic medieval-fantasy uniformity, modern vehicles, unsupported airships, futuristic infrastructure and exaggerated steampunk. Maintain character and architectural continuity with approved reference sheets. No national symbols invented by the generator; authoritative map geometry only, no generated geography. Diagram figures must be data-driven and checked against sources. Use neutral, specific alt text; captions separate. Appropriate landscape/portrait aspect ratio; preserve uncropped master, optimise publication derivatives, responsive sizes, lazy-load below fold; no text-only information confined to an image. Test both themes and mobile, no-JavaScript content and accessible captions/links.

Asset lifecycle: proposed -> concept -> canon review -> author approved -> integrated -> rendered accepted -> released. Stable IDs AS-AV02-001 etc.; record title, subject, depiction type, era, article targets, source references, visual constraints, speculative design decisions, version, generation provenance, checksum, dimensions, master and derivative paths, alt, caption, approval and CI/rendered evidence. Do not imply any unapproved concepts are published. Counts distinguish unique assets from article placements, concepts from approved assets.

| Batch | Subject | Provisional target |
| --- | --- | ---: |
| AV01 | National identity and authorised map | 3 |
| AV02 | Historical artwork | 12 |
| AV03 | Historical figures | 10 |
| AV04 | Geography and settlements | 10 |
| AV05 | Government | 6 |
| AV06 | Economy and infrastructure | 10 |
| AV07 | Civilian society | 10 |
| AV08 | Culture | 10 |
| AV09 | Military history | 12 |
| AV10 | Historical artefacts | 8 |

91 provisional unique assets, two external chat concepts, zero approved, zero integrated. Do not create images merely to meet numerical targets. Initial concept review:
- AS-AV02-001: Great Settlement, 851 A.Di. Existing concept rejected for publication: central male human instead of Tekan (female High Elf), speculative banners, precise participants/setting and signing ceremony unsupported. Source: src/content/articles/great-settlement.md, tekan.md. New depiction should present Tekan centrally in a restrained allegorical reconstruction of dialogue, not an asserted precise historical signing scene. No post-1127 gunpowder equipment in 851.
- AS-AV04-001: Fornstein, 1762 A.Di. Existing concept rejected for publication: unsupported airship, speculative national banners, ornamental border, unverified landmark design, overly romantic styling. Source: src/content/articles/fornstein.md, archon-sphere.md. Revised concept: ordinary urban street/railway district, historically layered architecture, period vehicles, diverse residents, no invented flags/identifiable landmarks. Visual specifics still subject to author review. Neither concept file is stored in this repository.

## Acceptance and release

One consolidated commit per approved bounded package. Draft PR until explicit release approval. Verify exact-head prior CI before advancing; failures repaired without weakening assertions. Separate planning from implementation and visual acceptance. Require source mappings and canon pass/fail; preserve Phase VII rubric (90/100 target, no critical defects), no automated scores. Desktop/mobile screenshots both themes, actual inspection recorded; test captions, layout, load performance, table facts, links, anchors, no-JavaScript content, accessibility, full roster. Production only after explicit approval, successful exact-head CI, merge and verified push deployment. No AS07–AS10 resumption.

EM01: framework committed pending exact-head CI; no public article, asset, validation or canonical source modifications. Next: EM02 proposal after validation; reconstructing immutable flagship requires explicit narrowly scoped change control before source editing.


---

# EM02 — National presentation prototype (Option C)

Author approved 12 December 2026. Previous exact-head CI #418 completed successfully (48975618945). EM01 baseline aeefa8c94af2e47bcdd12b2a1bf06d4d6cdc96c2.

Archon Sphere only: retain all six existing infobox fields and add sixteen source-linked facts (22 total); preserve original order, prose, anchors, TOC, figure metadata, related links and existing progressive disclosure. Existing source article status unchanged. Reusable national-profile component uses explicit opt-in configuration; no other polity affected. Regional atlas link uses the existing atlas article rather than inventing map geometry. Extended profile opens on desktop, is initially collapsed on mobile with native disclosure, remains open without JavaScript, and is expanded for printing. Original parchment and dark theme tokens retained.

No approved new visual assets yet: media array empty; no visible placeholders or fabricated flags, national symbols, demographics, statistics or landmarks. Contextual figure placement, charts, galleries and major article restructuring remain staged for EM03–EM06; existing illustration and navigation components remain intact. New unit test checks original corpus and explicit source evidence; additive browser validation captures 20 screenshots at five widths in both themes and tests no-JavaScript, source links and non-pilot exclusion. Existing regression assertions are unchanged. CI and actual screenshot inspection remain required before acceptance. AS07–AS10 paused; no deployment or merge authorised.

## CI #419 corrective follow-up

Exact head b3d0cb44c380ebe546df81f75c9d57dd9f9dc77f failed in check-reading-browser.mjs:118 (22 !== 6), because the added definition lists matched the legacy fact-panel selector. Existing six facts and their original markup remain unchanged. The supplementary profile uses four native, accessible labelled tables with row headers, source links and the same sixteen facts. New EM02 assertions verify original definition count and all supplemental table rows separately in both JS and no-JS configurations; wait for profile enhancement before testing disclosure. No legacy tests changed. Screenshot artifacts were skipped on #419, so no rendered acceptance claimed. Require fresh exact-head CI and actual evidence inspection before EM03. Author's EM03 Option C approval recorded; no flagship source editing until EM02 acceptance.

## CI #420 corrective follow-up

Exact head 97145a3167b12bcf6b96722e7de592e755874577 passed the prior reading-mode assertion and subsequent browser checks until the existing ER11 protected-tree assertion rejected the newly added Phase VIII review file under sources/editorial/. Relocated this complete review record into the root Phase VIII work plan, outside the protected source tree. No legacy assertion, article, protected source, data or asset changed. Fresh exact-head CI and rendered acceptance remain mandatory.

## EM02 rendered acceptance and EM03.1 staged reconstruction

Exact-head CI #421 (48978822217) passed at 93eff354a67c5b4dd829f7fb27c540d619a8da80. Retrieved artifact 16618891933, inspected all 20 initial and expanded profile screenshots at five widths in both themes; manifest reports 10 configurations and no-JavaScript pass, no document horizontal overflow. Accepted as prototype, with minor follow-ups: 320px long label wrapping and 1024px expanded profile height. These are not clipping or missing content. Final production design acceptance deferred to subsequent visual QA. EM03 Option C author approved, narrow Archon Sphere-only source migration with archival baseline, preservation and passage mapping. Staged original source archive, draft and ledger outside the protected sources tree at phase-viii/archon-sphere-baseline.md, phase-viii/archon-sphere-reconstruction-draft.md, phase-viii/archon-sphere-passage-map.json. 87 original substantive paragraphs retained verbatim, 30 legacy heading labels retained, 147 distinct original body destinations retained; ten source-grounded additions. No public article or legacy test modified in this staging commit; no new canon or release. Next: exact-head validation of staging, then narrowly scoped public migration with strong baseline-aware checks and rendered acceptance. AS07–AS10 remain paused.

## EM03.2 — Authorised flagship migration

CI #422 (48979903925) passed at c2c13d1fdd74b9f5b64882c8d678256fb14a1945. Migrated exactly the staged Archon Sphere reconstruction blob 73e6f0a116972ced3354b308f963811a6e7c2e2d to its public article source on the draft branch. Original blob 69ac1653c78d21f6391c65212169817b7f7063c4 remains archived and verified against Phase VII production; archive, mapping and draft locked to the validated staging commit. Exactly one article source may differ; all remaining 433 article sources, public assets, data and original provenance remain byte-identical under ER11 protected-tree comparison. LE08.1 exact original heading assertion retained against archive, with exact staged sequence and all legacy labels enforced in current source. Original Phase V integrations, links, tables and unrelated checks retained. ER03 checks unchanged for the other nine pilots (additional paragraph/link assertion added); for Archon, compare each original rendered paragraph and inline link, every original heading/anchor/TOC target, all original facts, tables and relationships, and verify exact 45-heading staged sequence. 52 dedicated expanded section screenshots across 13 sections, desktop/mobile and both themes, in addition to existing ER03 comparative evidence. Require exact-head CI and manual rendered acceptance. No new lore, merge or deployment authorised. AS07–AS10 paused.

## EM03 acceptance and EM04 historical proposal

Exact-head CI #423 (48981849802) passed at 7ae1dfa2a07f3a615773a23971cb6d30c8529b79. Retrieved ER03 artifact 16620291546 and inspected all 52 EM03 section captures via contact sheets in both themes at desktop and mobile widths. No visible clipping or structural failure; accepted EM03. Follow-up issues: dense government/legal prose and repetitive further-information lines, to address via authorised later presentation/editorial packages. EM04 staged source-grounded history proposal at phase-viii/em04-archon-history-proposal.md and evidence ledger at phase-viii/em04-archon-history-evidence.json. All 13 original history passages retained verbatim, two existing subsection labels retained, 12 proposed subsections and 12 additions; event links anchored to unchanged master chronology and source passages recorded. Public article remains exact accepted EM03 blob, pending separate author approval for EM04 migration. No new canon, asset, source data or regression exception. AS07–AS10 paused.

## EM04 — Option C implementation

Author approved twelve proposed historical subsections. Exact-head CI #424 (48983527003) passed at 96bc2c093199cf4810ec286c802bbf0925f255f0. Replaced only the History section with the exact approved proposal, retaining all 107 EM03 text blocks, including the 13 original history passages, and all 45 EM03 heading labels. Added 12 sourced paragraphs referencing 19 unchanged master events; 55 total headings. Original Phase VII archive and accepted EM03 source both locked to their exact blobs; approved EM04 article blob 9be86adc2051b09f4cf4d4219be645361832c1d0 archived at phase-viii/em04-approved-article.md. EM04 tests reconstruct public source from the exact EM03 baseline plus proposal, verify all historical passage source blobs, dates, descriptions, links and placements. Original ER03 rendered paragraph/link/anchor checks retained, all other nine pilots unchanged; 52 existing expanded section captures plus 48 new history subsection captures. No new canon, no other article changes, no deployment or merge. Await exact-head CI and rendered acceptance. AS07–AS10 paused.

## EM04 acceptance and EM05 proposal

Exact-head CI #425 (48984518891) passed at 8a42741843a653ac63d4b496e8867021f44a5e46. Retrieved ER03 visual artifact 16620434369 and inspected all 48 historical subsection screenshots at 1440px and 390px in both themes. All rendered without visible clipping or structural defects; EM04 accepted. Dense imperial and Third Civil War text remains candidate for contextual EM06 artwork. EM05 proposal and source ledger staged: seven source-grounded exhibits (Council allocation, constitutional structure, regions and settlements, chronology, manufacturers, atlas reference, departments). No new canon, map geometry, article edits, assets or regression changes in staging. Author approval, exact-head CI and rendered acceptance required. AS07–AS10 paused.

## EM05 — Option C implementation

Author approved all seven information exhibits. Exact-head CI #426 (48985420519) passed at 14ca5ac82ee7e942103c391031aa82a46e4f163e. Implemented Archon-only SSR supplemental reference collection with contextual progressive placement; all accepted article sources, protected data, assets and original provenance remain byte-identical. Seven exhibits derive from the approved evidence ledger (allocation chart and native table, constitutional diagram, two regional tables, selected chronology, manufacturer catalogue, atlas link, departments). The atlas remains an authoritative link, not a reconstructed map. Existing ER11 typography semantic comparison isolates supplemental exhibits only on Archon; new dedicated checks compare all original source DOM, seven exhibits, table contents, references, responsive containment, no-JS fallback and print. 42 exhibit screenshots (seven at three widths, both themes), one no-JS capture; five tested widths in both themes. Exact-head CI and manual evidence acceptance mandatory. AS07–AS10 paused. No release.

## EM05 — CI #427 corrective follow-up

Exact head 82cbbb65c09dcd45a6db8401323ae61629881916, CI #427 (48986664637), failed desktop layout validation because six new contextual tables were inserted after the original scroll-wrapper pass. Restored the existing contract: native server-rendered exhibit wrappers use the canonical article-table-scroll class; original enhancement reuses these wrappers, adds hints and preserves keyboard focus; contextual placement occurs before the original lengthy-table disclosure pass. Three long exhibit tables therefore participate in the established desktop/mobile disclosure, deep-link and print handling. Natural word wrapping and local scrolling retained; supplemental semantic comparisons remove only generated table hints and summary labels, retaining all exhibit text, links and table contents. Dedicated checks require six canonical wrappers, three long disclosures, natural wrapping and focusability. No legacy assertions changed. No source, canon, data, asset or provenance changes. Require fresh exact-head CI and rendered acceptance. AS07–AS10 paused.

## EM05 acceptance and EM06.1 map recovery

Exact-head CI #428 (48987428307) passed at a7ad0791ad4cd7df30be5bd1857cdeed7d771c06. Retrieved artifact 16621739094 and inspected all 43 captures: 42 exhibit images across 320/390/1440 widths and both themes, one no-JS collection. All seven exhibits accepted, with a minor no-JS scrolling-hint improvement noted. EM05 formally accepted. Author supplied three approved continental map images; two generated regional concepts endorsed in chat. Verified five source files, dimensions and SHA-256 checksums; recorded asset provenance and reconciliation in phase-viii/em06-map-register.json and phase-viii/em06-visual-archive-plan.md. The three master images are approved, generated concepts retained pending geographic reconciliation. Original atlas config remains null; exact binary transfer to repository pending. No article, public asset, data, or safeguard changes. Require targeted asset integration and rendered acceptance before EM06 completion. AS07–AS10 paused.


## EM06 initial contextual implementation — draft only

CI #435 (49097797104) passed at 0b448037aeee91d5e294a98e1c04dd38bdbfbc89. All three author-transferred archives, 17 masters and 34 derivatives verified by frozen transport and file checksums. Additive build-time reader independently repeats the frozen verification; only 30 derivatives of 15 contextual candidates become static WebP endpoints. Two archive-only masters and four corresponding derivatives remain outside public output. Six flagship placements and 15 supporting placements across 14 articles; no source Markdown, public asset tree, protected data or provenance change. Browncoat assembly placed under Early associations (previous register had no heading); map captions clarify scale/coordinate limitations. No-JS collection retains linked section targets, JS progressively distributes figures; responsive srcset, dimensions, alternative text, captions and large-derivative links. No generated image edits. Author-approved artwork selection remains distinct from full-resolution certification and final rendered acceptance. Require exact-head CI and inspect 84 screenshot captures across both themes and desktop/phone; no merge or deploy. AS07–AS10 paused.


### EM06 CI #436 corrective review

Exact-head CI #436 (49098600162) failed at ER11.2 typography semantics after successful EM06 browser checks and screenshot artifact upload (16670135665). The only identified assertion discrepancy was the supplementary illustration anchors entering the enhanced original-prose link selector. Preserve the complete original comparison, following the existing EM05 supplementary-reference distinction, but first independently assert the exact approved EM06 figure roster, captions, alt text and two expected anchors per figure, with no original paragraph, heading or table nested in a supplement. Reject unrecognised figures. Compare all original paragraphs, headings, links and tables exactly as before. Strengthen EM06 browser checks with exact served derivative SHA-256 and subsection placement (not merely shared major section). No article, original asset, data, provenance or other regression assertion changes. Await fresh exact-head CI and manual evidence inspection; #436 artwork artifact is preliminary evidence only.


## EM06 initial cohort acceptance and correction triage

Exact-head CI #437 (49099115756) passed at 6ea4125f5fd18a7a97a083122c5747a2fa52c9be. Retrieved artifact 16670365948 (ZIP SHA-256 9f9934d3792918e182f58074152a86a058a1c596141b67f9b2086c9d11b14e8b); both it and CI #436 preliminary artifact pass archive integrity checks. All 84 PNG captures are byte-identical to the previously inspected #436 evidence, with 21 placements, 14 articles, 30 served derivatives and no-JS pass confirmed by manifest. Initial cohort implementation and rendered presentation formally accepted; full-resolution canon certification and final release still outstanding. Two archive-only items stay non-public. No new canon or source edits. EM06 overall remains open, Phase VIII accepted count remains 5/10.

Reopened frozen Stage VII publication register (SHA-256 6dd14c5f537c4b758f942e56cb10e992dcef588741e36aefae54950c93d6272b) and correction queue (CSV SHA-256 5e3212467902d2c91da775a1fd5e08ca12576f3ac30c2715c1c5bff76e8642e0). Reconcile 98 masters: 15 integrated contextual, 2 archive-only, 49 held, 4 alternates, 28 excluded. Queue priority counts: P0 4, P1 10, P2 35. Correction category membership overlaps: VC01 38, VC02 4, VC03 7, VC04 12, VC05 6. No held asset promoted.

P0 correction sequence:
- EM06-M004 and M005: retain regional maps as unpublished concepts. No reconstructed borders, coordinates or distances without authoritative cartography and author approval. Use the accepted continental atlas as the current reference.
- EM06-M044: industrial Fornstein railway/factory scene; remove unsupported embedded c. 1130–1160 A.Di. date in separately versioned artwork, preserve original image and industrial composition, use only source-supported external caption. Require explicit revised artwork approval.
- EM06-M082: municipal mana distribution scene; replace in a separately versioned illustration with conventional municipal service (water or electricity) or source-supported charged-container storage. No pipe-based mana network, ambient charging or new utility canon. Require explicit revised artwork approval.

P1: M021 explicit approval pending, M034 exact variant selection pending; M083, M084, M086–M088, M090–M091 civilian heraldry correction; M097 generic military familiarisation illustration held pending markings review. P2: 35 remaining detail-review holds. Review at full resolution and document each decision; caption-only treatment is permissible only when the image does not contradict established canon. Preserve immutable masters, checksum provenance, revised-artwork author approval, exact-head CI and rendered acceptance. No blanket approval for altered imagery. AS07–AS10 paused, no merge or deployment.


### EM06-M044 R02 author approval

CI #438 (49102027989) passed at 4925516076b9187e826c3b417511e9f903fd756f. Author explicitly approved the revised Industrial Fornstein artwork on 13 December 2026. Original M044 master SHA-256 cbd599fb69b85f56e26bfd8421a2454db58b00bfa9eaeed6cbe0b615c44e019f preserved. Separate R02 generation 355cf39f-4f04-4724-bb60-173f97082932, PNG 1618 x 972, 4176968 bytes, SHA-256 25997d59c04704511ed18ec6c744dd71f45eaccc6786a505e334b0ab31417e74. Unsupported date removed; neutral decoration replaces invented heraldry. External caption: Illustrative view of industrial expansion in Fornstein. Proposed placements: Archon Sphere / Industrialisation; Fornstein / Urban districts. R02 approved in chat, not yet transferred to repository, integrated or certified for publication. Remaining correction queue still pending. No article, validation or public asset changes. AS07–AS10 paused.


### EM06-M082 R02 author approval and M021 review

Exact-head CI #439 (49103151305) passed at a900f0cffa2ad51678ba8a03839a466b5fd01628. Author explicitly approved the revised municipal utilities artwork on 13 December 2026. Original M082 master SHA-256 5582009bc70cc366864b4c176708db816564e59469ef797aada0b04681dab8d8 preserved. Separate R02 generation 6c159503-4e05-4082-828a-353927dcbfba, PNG 1619 x 971, 2800672 bytes, SHA-256 31d128c98be15b7b08d24d8ce5cd7e8a954c5f5ea8dcc8016f6d1974918d6310. Conventional municipal water pumping and distribution replaces unsupported mana network, consistent with Archonian Public Utilities drinking water responsibility. Proposed caption: Illustrative documentary-style view of municipal waterworks. R02 approved in chat, binary transfer and rendered acceptance outstanding. M021 exact existing review master recovered and verified at SHA-256 29f2a9351591cad551033a8f36951c0e840cecddea4af176d679fd219e17acdb (3098392 bytes). Explicit author approval outstanding; visible recurring blue/gold banners require heraldry reconciliation before publication, regardless of subject approval. No article, public asset or regression changes. AS07–AS10 paused.


### EM06-M021 R02 approval and grain crisis selection

Exact-head CI #440 (49103828136) passed at d1b41222a561d0d5202c263d5fcf2676e8af3473. Author explicitly approved M021 composition with heraldry correction and subsequently approved generated revision R02. Original M021 SHA-256 29f2a9351591cad551033a8f36951c0e840cecddea4af176d679fd219e17acdb retained. R02 generation d936d60a-8d09-4870-aeaa-49516145fdbd, PNG 1672 x 941, 3133880 bytes, SHA-256 62c9e567ae2e82977cb4d7d5dfd4aa8e95690632e8e7465cf75a9ac2731476aa. Unapproved banners replaced with ornamental textile patterns and neutral awnings. Composition approved, not yet transferred or integrated. Recovered both exact grain crisis variants and verified frozen master SHA-256: M032 a20160b94b340f2951e1af9265eb41259755b69409322a279330ed5708eace95 (3192531 bytes); M034 c85930a26963c9870a869e70f21ba7d17d7adae29f1b032535a0d990a9bd9a47 (3381705 bytes). Recommend M034 as recorded in Stage VII; await explicit selection, retain other variant as alternate. No article, asset or validation changes. No release. AS07–AS10 paused.
