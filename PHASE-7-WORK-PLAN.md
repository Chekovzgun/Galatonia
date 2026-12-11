# Phase VII — Encyclopaedic Refinement and Editorial Consolidation

Author approval: 11 December 2026. Production baseline `6ac5c0d022507bc73c7d186a8e01d890fedd28f5`, PR #23, CI #347 passed. Phase VI AS07–AS10 remain paused. No new lore or codices. Review denominator: 434 article files (433 substantive codices and historical records guide); 144 original provenance records and 289 expansions remain intact.

| Package | Scope | Primary articles |
| --- | --- | ---: |
| ER01 | Baseline, inventory, review ledger and safeguards | — |
| ER02 | Language and British English house style, terminology, diagnostics | Cross-cutting |
| ER03 | Reading experience, templates, leads, infoboxes, tables, mobile and desktop | Cross-cutting |
| ER04 | Foundational lore and chronology | 22 |
| ER05 | Peoples, nations and civilisations | 25 |
| ER06 | Geography and settlements | 24 |
| ER07 | Religion, magic and technology | 43 |
| ER08 | Military institutions and equipment | 160 |
| ER09 | Government, law, historical events and figures | 64 |
| ER10 | Civilian society and economy | 96 |
| ER11 | Cross-article and visual consolidation | Cross-cutting |
| ER12 | Final QA and explicit release approval | Cross-cutting |

Primary ownership is non-overlapping. Cross-cutting packages do not inflate the individually completed counter. Keep parchment-inspired visual identity; use Wikipedia, Halopedia and Tolkien Gateway as presentation benchmarks, not as sources of canon or imported content.

## Workflow and release gates

1. Verify exact previous development head and successful PR CI before advancing. Prepare bounded consolidated packages for explicit author approval. This plan does not approve later rewrites, new lore or production release.
2. Record original blob and passages, replacements, rationale, provenance, preserved qualifications and destination of moved material. Track uncertainties privately; never transform author-unsettled details into in-world historical ignorance. Preserve genuine limitations and uncertainty.
3. One consolidated commit per approved package or approved bounded subpackage. Non-forced branch updates with expected head. Keep PR draft until explicit release approval. Record CI run and exact head at each checkpoint; pending or failed CI blocks advancement.
4. Preserve existing validation assertions, canonical source files, dates, 200 events, 15 eras, atlas boundaries, calendar, original artwork, technical figures, institutions, article IDs, relationships, legacy anchors, provenance and prior decisions. No status promotion without explicit approval. Never weaken checks to make CI pass. Any anchor migration must retain equivalent or stronger tests and an explicit mapping. Report factual conflicts for author decision.
5. Preserve full relationship graph, search discoverability, no-JavaScript fallback and accessibility. Inspect actual rendered desktop/mobile in both themes; record visual evidence before visual sign-off. Initial live inspection was not completed and is required for release.
6. Individually assess ten approved criteria: language 10, encyclopaedic quality 15, hierarchy 15, concision 10, immersion 15, terminology 10, references 5, visual readability 5, links 5, consistency 10. Aim for 90/100, zero critical defects, independent pass/fail canon preservation; no automatic scores from lint. Evidence all 434 reviews.
7. Explicit author release approval, exact-head CI, mark PR ready, merge, verify push production CI against merge SHA, inspect published site and reconcile roster. AS07–AS10 stay paused until separately authorised.

See sources/editorial/phase-7-inventory.json for exact paths, blob hashes, byte sizes, provenance, primary packages and provisional archetypes; phase-7-diagnostic.md for evidence and ER02 seed; phase-7-progress.json for counts. Existing living-encyclopaedia standard remains authoritative. ER01 changes no public source.
