# Galatonia Wiki — Phase II: Encyclopaedic Refinement

Author direction, 8 December 2026: pause new articles; make the wiki a reader-facing, immersive encyclopaedia, with parchment-tome visual identity and established fan-wiki information architecture. References: https://www.halopedia.org/ ; https://www.halopedia.org/UNSC_Marine_Corps ; https://masseffect.fandom.com/wiki/Mass_Effect_Wiki ; https://naruto.fandom.com/wiki/Narutopedia ; https://starwars.fandom.com/wiki/Main_Page . Halopedia structure inspected; other sites could not be opened in the prior inspection. These are design inspirations, not assets to copy.

Baseline: production commit 1ca4737195b4be92e7cf30fe0763f6002f322ea1, 144 migrated reference articles, 157 routes, 2380 reciprocal metadata references, 1347 historical article reference rows, 200 events, 15 eras, 5 visual collections, 17 archive associations. Branch: refinement/phase-2-encyclopaedia. Production remains unchanged until explicit author approval.

## Editorial standard

- Neutral, authoritative encyclopaedic voice in British English. Treat Galatonia's world as real within the articles; Galatonia is the encyclopaedia title, not an established in-world geographical name.
- Remove public author/project/chat/repository/migration/codex provenance, draft/placeholder notices, verification commentary and references to editorial process from body, summary, infobox, headings, tool labels, search metadata and generated pages. Do not simply conceal content via CSS. Preserve internal status and provenance outside src/public and the rendered output, including git history and an internal editorial ledger with article IDs, baseline source locations, removed/unconfirmed details, historical reference rows and reasons for material edits.
- State supported facts directly, with natural internal links. Omit unverified assertions rather than laundering them into canon. Preserve genuine in-world uncertainty (e.g. Aurora's disappearance), avoid inventing sources, quotations, dates, names, images or details. No new articles or lore.
- Remove repetitive historical-reference tables when not relevant to a subject; retain useful chronologies and event links naturally in prose. Preserve exact existing canonical timeline and calendar source data. Keep displaced event mappings in internal ledger for verification.
- Curate See also lists for readers without deleting the reciprocal metadata graph; keep long chronological articles where appropriate. Preserve article URLs, navigation, accessibility, search and link integrity. Do not remove facts to achieve a cosmetic pass; if uncertain, record and defer.

## Design specification

- Warm light parchment by default independent of system dark preference; optional warm dark reading mode, explicit user selection persisted. Restrained texture via CSS, no external asset dependency; serif headings and readable body, brown ink, muted gold rules, leather accents, accessible contrast, reduced-motion and keyboard support.
- Fan-wiki portal with welcome masthead, prominent search, compact navigation, featured existing article, historical spotlight, curated verified facts and subject links. No invented quotations, artwork or inaccessible images. Avoid public unfinished-project language.
- Articles: title, lead summary, compact right-side fact panel on desktop, contents after/alongside lead, mobile layout with collapsible navigation/contents and readable infobox, natural heading hierarchy, responsive tables and curated related links. Use existing Astro architecture and project base paths; preserve all existing routes. No Fandom branding or third-party copied layout/assets.
- Maintain working timeline, archive, atlas and calendar routes. For unconfigured features, show meaningful existing content or neutral navigation, not development notices or invented configurations. Original map and artwork retrieval remains deferred. No new illustrations without explicit author direction.

## Work packages (sequential, bounded checkpoints)

| ID | Deliverable | Status |
| --- | --- | --- |
| R01 | Work plan, editorial standard, source baseline and progress ledger | Complete |
| R02 | Parchment design tokens, site shell, global public notices, responsive accessibility | Complete |
| R03 | Homepage portal and article-layout pilot; Ka12 RICA and Archon Sphere examples | Complete |
| R04 | Foundational, history, calendar and racial chronologies | Complete |
| R05 | Peoples, nations, geography | Complete |
| R06 | Religion, magic and technology | Complete |
| R07 | Military institutions and equipment | Complete |
| R08 | Historical figures, all remaining articles, sections, archive/search/tool copy | Complete |
| R09 | Curated related links, historical citations, mobile and desktop QA, search/link tests, whole-site editorial audit | Complete |
| R10 | Consolidation, final PR CI on exact head and review handover | Complete — validated deliverables; release-head CI gate pending |

Use the actual article roster in scripts/check-site.mjs, reconcile all 144 migrated articles exactly once in a progress ledger; also review history-index and other generated pages. Re-read each source before editing. Bounded cohorts (roughly 6–12 articles per iteration, adjusted to tool limits). Preserve original Markdown in baseline Git commit; record removed uncertain details and historical event IDs with exact original source path/commit in internal notes as each article is migrated. Never count a partial article as complete. Track blockers and next exact cohort in repository progress ledger. For existing tests dependent on editorial prose or historical row format, update assertions only with corresponding source changes: validate preserved facts, exact timeline/calendar data and retained internal event mappings, avoid weakening unrelated checks. Add rendered HTML checks for development-language regressions without catching legitimate in-world references.

## Review and production gates

All edits on the refinement branch; one draft PR for incremental CI, keep it unmerged. Before each iteration inspect branch, PR and ledger; avoid duplicate writes or overwriting concurrent changes. Resolve failures before advancing. When tool access or approval is needed, record blocker, report honestly, do not guess. Each run commits coherent changes, updates ledger with exact SHAs, checks CI when available, and reports completed articles / 144, package progress / 10, outstanding issues and next action. No production merges, deployments, destructive changes, new lore, external publications or auto-approval while author is away. At completion provide draft PR, tests, visual inspection limitations, representative before/after articles and manual review checklist. Final explicit author approval required before merging and verifying deployment.

## Automation

A recurring task may advance this plan while the author is on vacation. It must execute bounded GitHub changes, not merely send reminders, and remain subject to connector availability and review gates. Stop substantive edits when plan is review-ready, access is blocked, or new canon decisions are required. Do not assert completion or visual verification without evidence.
