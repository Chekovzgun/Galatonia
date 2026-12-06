# Batch 08 — Comprehensive editorial and canonical audit

Audit date: 7 December 2026. Audited branch: lore/batch-08-technology. Pre-audit head: 5eaf3834fc7cefe7238a103b18cec48869662907.

## Static source verification

The branch contains fourteen newly migrated technology articles, 93 article IDs in the site test roster and 106 expected routes (93 articles plus 13 existing routes). The article roster has no duplicate IDs.

| Check | Result |
| --- | --- |
| Technology article section and draft status | 14/14 |
| Historical table rows | 156/156 exact canonical dates and titles |
| Duplicate canonical rows within technology articles | 0 |
| Technology overview links to dedicated articles | 13/13 |
| Related references originating in Batch 08 | 164/164 reciprocal |
| Internal directed references | 78 (39 reciprocal pairs) |
| References from technology articles to earlier articles | 86 (86 reciprocal pairs) |
| Earlier articles linked by Batch 08 | 28/28 checked for exact reciprocal references |
| Invalid technology article targets, self-links or duplicate related entries | 0 |
| Canonical records compared with main | Identical |
| Stored active timeline compared with canonical records | Identical data; 200 events and 15 eras |
| Master chronology article body compared with main | Identical |
| Active calendar compared with main | Identical; unconfigured |

The first attempt to fetch the entire article graph exceeded the connector call limit. The audit therefore checked all fourteen technology articles and their 28 linked earlier articles in smaller groups. The independent checks cover all 125 reciprocal relationship pairs involving Batch 08, not every relationship exclusively between earlier articles. The full 93-article graph and rendered link validation remain scheduled for the existing automated site check.

Historical reference counts (TEC001 through TEC014): 14, 15, 11, 10, 8, 8, 4, 10, 12, 11, 9, 4, 16, 24. Total: 156.

## Source boundaries

- TEC005/TEC006: the Aux Computer development sequence is supported by re-recovered user-attributed material. Hardware and detailed networking mechanisms remain earlier-summary material, not independently recovered original passages.
- TEC007: military primacy of radio is distinguished from the canonical record of civilian adoption.
- TEC009/TEC010: documented railway and automobile milestones are not treated as specific dates of each propulsion transition.
- TEC011/TEC012: the hybrid propeller configuration is established in the prior inventory; individual Volume Engine engineering elements remain a provisional assistant proposal. This audit did not recover additional explicit approval.
- TEC013: biological husbandry and surface technology integration are retained; detailed military equipment remains reserved for Batch 10.
- TEC014: industrial chronology is a synthesis, not a new set of historical events.

## Reconciled discrepancy: Dwarven manufacturing

Exact user statements recovered during the audit:

19 November 2026, 15:14:28 UTC: “Only a Dwarf can exercise the ability of their smith tradition and machines cannot replace that.”

19 November 2026, 15:18:42 UTC: “Yes, only specific stages are required for a dwarf”.

23 November 2026, 08:56:17 UTC: “The three smithing arts is normal for Dwarven society. There is no such thing as normal manufacturing without it in their society.”

Event-102 (704 A.Di.) establishes the first Dwarven mechanised production complexes, continued dependence upon qualified craftsmen for extraordinary smithing, and increased efficiency of conventional production.

The previously inventoried 19 November 15:55 statement concerning conventional metallurgy and engineering could not be independently retrieved in this audit. The earlier assistant's conventional/smith-assisted/masterwork categorisation is a descriptive proposal, not established canon.

Editorial reconciliation applied following the user's instruction to proceed: distinguish an ordinary Dwarven manufacturing tradition, founded on the ancestral arts, from conventional mechanical operations undertaken within that tradition. Machinery may carry out supporting stages, but cannot substitute for a smith's specialised ability. The phrase conventional production in event-102 can refer to these mechanical operations without asserting a separate arts-free Dwarven manufacturing industry. This is a stage-level editorial interpretation, not a modification of the master chronology or a new assertion that every component requires a magical property. Final owner approval of the full batch remains pending.

TEC008, TEC010 and TEC014, the technology overview, Dwarves, Dwarven City-States and Dwarven Railways have been aligned with this interpretation. The three dedicated ancestral arts articles already preserve the requirement for qualified smithing and the possibility of mechanical assistance; their descriptions need no change. The discrepancy is editorially reconciled, subject to final batch review.

## Audit changes and remaining gates

The test definition now checks the total of 156 technology historical references, all thirteen overview links, and absence of duplicate historical reference rows, in addition to its existing source and route checks. This static audit is not a successful execution of the site build or CI.

Remaining: full automated test and site build validation, pull request review and explicit owner approval before merge. No changes to canonical chronology data, master article body, active calendar or previously approved historical dates.
