# Batch 10 — Consolidation and consistency audit

Audit date: 8 December 2026. Branch: lore/batch-10-equipment. Pre-audit head: b2409c30a49c972499d949c6351c716258838618. Main baseline: 337f06e267ad6b8ddb85f76f67b60ef776e92a32.

## Static structural verification

| Check | Result |
| --- | --- |
| Planned equipment articles | 24/24 |
| Section and placeholder status | 24/24 |
| Canonical historical rows | 233/233 exact dates, titles and event IDs |
| Duplicate historical rows within equipment entries | 0 |
| General equipment overview links | 23/23 |
| Archon equipment index links | 10/10 (verified at EQP015; unchanged by subsequent migration) |
| New reciprocal directed references | 394 (197 reciprocal pairs) |
| Removed related-article references | 0 |
| Added article body links checked against repository paths | 250; no missing targets |
| Equipment article duplicate related IDs or self-links | 0 |
| Newly added equipment Markdown files | 24 |
| Changed article files before audit | 71 |
| Article roster | 142 migrated articles, plus the pre-existing history index |
| Expected rendered routes | 155 (142 article IDs plus 13 existing routes) |
| Active timeline versus main | Identical |
| Active timeline versus canonical records | Identical parsed data |
| Historical master article body versus main | Identical |
| Active calendar versus main | Identical |

All 24 equipment sources were independently fetched in two groups, compared against the 200-event canonical timeline and checked for duplicate historical rows, section, status and unique related IDs. The branch comparison supplied all changed-file patches; every newly added related-article edge has its exact reverse and no existing related edge was removed. Every added article-link target resolves to a Markdown file in the repository tree. This is an incremental graph audit against the previously accepted main baseline, not a new execution of the full rendered site or whole-repository graph checks. The initial attempt to fetch the entire linked article graph exceeded the connector tool-call limit and was replaced by these bounded checks.

Historical reference counts EQP001–EQP024: 22, 12, 17, 17, 12, 5, 5, 5, 6, 5, 6, 5, 5, 5, 5, 9, 6, 13, 7, 12, 13, 13, 13, 15. Total 233.

## Source reconciliation

Targeted retrieval during this audit returned user-attributed naming material for Ka279 Rothschild Automatic Weapon (23 November 2026 21:19:44 UTC), Ka7 Rothschild Heavy Automatic (21:24:09 UTC), Ra9 Reusable Explosive Armour Penetration System (21:50:45 UTC), and Ka350-c Tebetlin Multi-Barrel Field Gun, Ka36 Tebetlin Portable Artillery System (T-PAS) LIM and Ka48 Rudinsger Medium Infantry Gun (RUDMIG) MIM (24 November 2026 12:46:34 UTC). The audit also retrieved author-attributed material supporting Ka17-b's name and conventional classification. Retrieved material is not a complete original transcript; supplementary codex claims, exact specifications and other recorded timestamps are not all independently reverified.

- EQP006: Ka12 RICA is established in project context. The expanded name and manufacturer attribution are retained but explicitly provisional; the original author wording could not be independently recovered. This avoids elevating an earlier migration report to direct author evidence.
- EQP011: Ka350-c full designation independently corroborated by retrieved author-attributed material; earlier assistant proposal and supplemental characteristics remain distinguished from the name.
- EQP015: a retrieved author-attributed account from 23 November 2026 at 21:29:39 UTC corroborates the four-grenade (two pairs) kit and twelve extra strips, resolving the conflicting earlier shorthand. Approved uniform artwork remains for Batch 12.
- EQP018: conventional towed artillery, magical integration and Mage Corps substitution for infantry mortars remain established in existing project material. The precise claim that the artillery corps is a subset of the Mage Corps is retained as a provisional source lead, not newly verified author testimony. The institutional cross-reference has been aligned.
- EQP017, EQP019–EQP024: existing summary-level limitations are retained, including magical ammunition wording, detection staffing, specific Golem artillery platforms and the pufferfish analogy. No new model introduction dates or equipment configurations are inferred.
- DSR remains deferred. Classified Algonian projects remain unspecified. The three Dwarven smithing disciplines remain integral to ordinary manufacture; Oceanic and River Mermaid equipment is not generalised across habitats.

All 24 articles remain drafts. Earlier migration retrieval notes are retained as an editorial record, not automatically treated as fresh source verification.

## Acceptance gates

The validation script now additionally asserts 233 equipment historical references, 155 expected routes and unique article IDs. The source inventory and provenance corrections are committed on the development branch. No changes to the canonical chronology, active calendar or production branch are authorised by this audit.

Remaining: create pull request, execute full build and automated checks, obtain explicit owner approval, merge and verify production deployment. Static audit completion does not establish successful CI or final canon acceptance.

## CI correction

PR #12 initial workflow run 47885655906 passed unit tests and the site build, then failed the site validation because the assertion expected “does not establish” while the unchanged overview correctly reads “did not establish”. The assertion was aligned to the historical wording without altering the article. All 70 article-specific Batch 10 regular-expression assertions were checked against their source articles before the correction; this was the sole mismatch. A new full CI run is required.
