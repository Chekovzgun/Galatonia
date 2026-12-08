# Batch 12 — Artwork and Visual Archives: source inventory

Base: main at 8f3ff258ae37751bde0e01fef0fa60925084d65b (PR #13, successful production workflow 47966979578). Baseline 144 reference articles, 157 static routes, 2380 reciprocal references, 1347 historical reference rows, 200 events, 15 eras.

## Recovery and provenance

Project conversation retrieval confirms artwork was explicitly deferred to Batch 12. The author-supplied commissioned officer chart of 7 December 2026 supersedes earlier designs. The final enlisted specification of 24 November controls enlisted insignia. Uniform depictions must preserve separate enlisted/officer and male/female references. The original annotated regional master map controls geography; derived maps must preserve Wall extent and national boundaries.

Personal Library recursive listing returned numerous candidate PNG files in Interactive Story. Filenames are discovery evidence only; original bytes and visual conformity have not yet been inspected. Multiple revisions must not be treated as equally authoritative. The current conversation contains no attachments. The direct folder listing unexpectedly returned no items, despite the recursive listing finding files; further pagination and individual materialisation are required.

## Preliminary candidate inventory (not final roster)

| Group | Candidate filenames or series | Target articles |
| --- | --- | --- |
| Cartography | Galatonia Central Continent Atlas.png; The Atlas of Galatonia: Central Continent.png; Galatonia: The Known World, 1762.png; Galatonia: Physical Geography Map.png; Atlas of Galatonia: Mountain Pass Wall.png; numerous earlier atlas/map variants | atlas-of-the-known-world, geography-of-the-known-world, the-wall |
| Historical art | Weathered World Tree Myth Mural.png; Age of Catastrophe: Aurora’s Alliance.png | the-amalgamation, world-tree, age-of-catastrophe, aurora |
| Organisation | Archon Infantry Battalion Field Manual series; Archon_Infantry_Battalion_Verified series; Battalion Headquarters Company Field Manual.png; Combat Support Company Field Manual series; Logistics Company Field Manual Infographic.png | respective Archon organisation articles |
| Insignia | Archon Sphere Officer Ranks Infographic.png; Archon Sphere Enlisted Ranks Poster.png; earlier rank chart variants | archon-military-ranks-and-uniforms |
| Uniforms | Archon Sphere Field Uniforms Infographic.png; Archon Sphere Field Uniforms.png; Archon Sphere Field Uniforms(1).png | archon-military-ranks-and-uniforms |
| Equipment | Ka17-b Anti-Material Specialist Field Manual.png; Reconnaissance Rifleman Field Manual.png; Reconnaissance Rifleman: Ka10 Field Guide.png | respective equipment articles |

Further recovery required for authoritative annotated master map, digital grid map, exact final rank chart, separate uniform images, emblem, platoon/company diagrams, other equipment and remaining library pages. No final count asserted.

## Existing repository audit

The atlas article explicitly records that the original annotated map has not yet been inspected and the digital atlas is proposed. The rank and uniform article records the controlling officer chart and final enlisted specification, but original artwork is not reproduced and garment colours/emblem remain pending verification. The Amalgamation and Age of Catastrophe articles have no image/artwork references in the inspected source. Repository code search for artwork returned no results; this is not proof of an exhaustive binary asset inventory.

## Acceptance and workflow

Materialise candidate originals, inspect and compare against controlling references, exclude superseded or inaccurate revisions, record provenance and exact filenames, establish final roster, and integrate verified assets into archive and relevant article pages. Preserve existing chronology and calendar. Do not silently generate replacements or assert that a filename establishes approval. Verify asset transfer, image rendering, accessibility, links, build and CI before requesting explicit author approval for merge. No artwork uploaded or modified at this stage.

## Infrastructure and recovery checkpoint

Eight individual materialisation attempts (five cartographical files, two historical illustrations, one officer rank infographic) returned no artifacts and the same authorized raw-byte materialisation restriction. File records remain discoverable; neither original contents nor definitive versions have been verified. No images have been transferred to GitHub. An author-supplied upload of original files into the active conversation is a possible recovery route, subject to actual byte access and visual review. Do not replace originals by regeneration without author approval.

The existing Gallery and Atlas components, article figure schema and archive section were inspected. The existing gallery and atlas image datasets remain empty. Added five editorial visual collections and seventeen article associations in src/data/visual-collections.json. The gallery displays collection links and an accurate empty-gallery notice; the shared article template renders backlinks to collection anchors. These 34 directed archive links are separate from the 2380 existing reciprocal article metadata references. No new article routes, historical events or calendar changes are intended. Extended scripts/check-site.mjs to check collection anchors, both directions of links, absence of irrelevant sections and gallery availability. CI execution remains pending.

Infrastructure-only delivery is not equivalent to completed artwork migration. The outstanding originals, definitive map, exact insignia references and revision verification remain deferred until accessible. No final asset roster or count is asserted.
