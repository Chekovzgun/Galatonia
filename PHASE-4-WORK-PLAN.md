# Phase IV — Reading experience and information architecture

Baseline: Phase III, 270 articles, merge 1ad9ec2. Preserve canon, content, illustrations, source records, chronology and map data.

- UX01: shared article sections — native disclosures, mobile collapsed, desktop expanded, visible introduction, expand/collapse all, deep links, no-JavaScript and print fallback. Implemented and validated (CI 48467132060).
- UX02: mobile layout and spacing — scoped compact reading sheet, 17px prose, 1.62 line-height, responsive headings and 44px disclosure targets. Implemented and validated (CI 48467612124). Mobile coverage expanded to 33 route/viewport configurations.
- UX03: desktop/mobile contents navigation — single preserved contents list, mobile collapsed by default, compact hierarchy, active section indicator and return shortcut, keyboard focus and deep links. Implemented and validated (CI 48467825373).
- UX04: compact infoboxes and reference tables — first five original facts visible on narrow screens when a fact list exceeds six rows; all remaining facts available through native disclosure. Tables with ten or more body rows receive an optional disclosure without removing table semantics, rows or local horizontal scrolling. Desktop initially expanded, mobile initially collapsed, full no-JavaScript and print fallback. Implemented and validated (CI 48469364842).
- UX05: main article and further information links — 44 explicit Markdown hatnotes across four flagship articles, linking existing registered related targets. Accessible without JavaScript; styling enhanced in browser. No prose removed. Implemented and validated after corrective commit (CI 48469993727).
- UX06: flagship article condensation — conservative first pass across four articles; 10077 to 9125 Markdown body tokens. Exact table duplication checked against specialist catalogues, heading IDs and distinct links preserved. Full original passages retained in editorial ledger. Implemented and validated (CI 48470207226).
- UX07: remove redundant prose with source-preservation checks — deeper pass on Armed Forces and Land Forces, 6474 to 5748 Markdown body tokens. Preserved all original headings, distinct links, table rows and frontmatter. Detailed originals and specialist destinations recorded in repetition ledger. Implemented; CI pending.
- UX08: search and section navigation integration — enable Pagefind heading-level sub-results; retain existing index and article-level links. Fragment navigation reveals the relevant section, nested reference tables and infobox facts; real index and mobile browser tests added. Implemented; CI pending.
- UX09: whole-site visual and functional testing.
- UX10: release and production deployment following author approval.

UX01 uses progressive enhancement rather than rewriting article markdown or changing the indexed static HTML. Existing H2/H3 IDs, links, table contents and theme variables are preserved. The layout breakpoint is 900 px, aligned with the site's navigation breakpoint. All sections remain available without JavaScript. Only top-level H2 headings are collapsible at this stage. No lore edits.
