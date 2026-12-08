# Batch 12 — Artwork and Visual Archives: consolidation audit

Base: main at 8f3ff258ae37751bde0e01fef0fa60925084d65b, merged PR #13, successful production workflow 47966979578.

## Delivered scope

Infrastructure-only migration. Five unique visual collections and seventeen unique associated articles are defined in src/data/visual-collections.json. Gallery renders collection anchors and forward links; shared article template renders backlinks only on associated articles. Thirty-four directed archive links are separate from the existing reciprocal article metadata graph. The archive explicitly states that original illustrations are unavailable. No original artwork has been uploaded, inspected or approved; no substitutes have been generated.

## Consolidation audit

Branch comparison before this report: six commits ahead, zero behind, five changed files (source inventory, validation script, Gallery component, visual collections dataset, shared article template). No existing article markdown, chronology, calendar, gallery image dataset or atlas data changed. Independently checked all seventeen unique article identifiers against the existing validation roster; no unknown identifiers. Five unique collection IDs, source-level anchor and backlink implementation, conditional article filtering and empty image/atlas datasets confirmed. Full rendered-site checks remain pending CI.

| Metric | Baseline | Expected |
| --- | ---: | ---: |
| Reference articles | 144 | 144 |
| Static routes | 157 | 157 |
| Reciprocal article metadata references | 2380 | 2380 |
| Historical reference rows | 1347 | 1347 |
| Canonical events | 200 | 200 |
| Historical eras | 15 | 15 |
| Visual collections | 0 | 5 |
| Bidirectional archive associations | 0 | 17 |
| Published gallery images | 0 | 0 |

## Deferred visual migration

Eight raw-file materialisation attempts failed with the authorized raw-byte access restriction. Library filenames establish discovery only. A final verified asset roster is not available. Original files supplied directly by the author may provide a recovery path, subject to byte access and comparison against controlling references. Preserve definitive master map geography and final rank specifications; verify revisions before inclusion. Do not describe infrastructure-only delivery as completion of original artwork migration.

## Acceptance gate

Open pull request and verify build, unit tests, full site checks and archive associations on exact head. Obtain explicit author approval for infrastructure-only merge. Verify production workflow on exact merge commit. Actual artwork recovery and integration remain outstanding even after infrastructure deployment.
