# Contributing to Galatonia

Use the ChatGPT Interactive Story project as the source for canon. Publish only material approved there. Use editorial placeholders for gaps and track the approval or reference in the article's References section.

## Run locally

Use Node.js 24 and npm.

    npm ci
    npm run dev
    npm test
    npm run build
    npm run test:site
    npm run preview

Open the local address printed by Astro at /Galatonia/. Pagefind builds its full-text index from the generated HTML, so test search in the production preview after each rebuild.

## Add or update an article

1. Copy the appropriate Markdown file from templates/ into src/content/articles/. Use a stable, lowercase, hyphenated filename. Templates outside the content directory are excluded from the site.
2. Fill in the title, summary and section in YAML frontmatter. Set status to canon after approval, or leave it as placeholder while material is pending.
3. Add level-two and level-three headings for the generated contents. Markdown paragraphs, lists, tables and links work in the article body.
4. Use infobox for short, labelled facts. For a lead illustration, add figure with src, alt and caption. Put the approved asset in public/images/ and use a path such as images/filename.webp.
5. Add related article IDs to related for automatic See also links. Use the filename without .md, or include the folder path for nested articles. For inline Markdown links, use /Galatonia/articles/ followed by the ID and a trailing slash.
6. Put approved images in public/images/. For predictable URLs on GitHub Pages, use lowercase filenames with hyphens.

Valid section IDs are history, peoples, nations, geography, military, magic-technology, religion, calendar, organisations and archives. Rename published IDs only when inbound links have been accounted for.

## Historical timeline

Edit src/data/timeline.json. Each era has id, title and integer order, plus an optional description. Each event has id, title, era (the era ID), order, description, category and date. Optional races and civilisations are arrays of filter labels. Optional article is a published article ID. An optional figure has the same fields as an article illustration.

Use one of these fictional date structures:

    { "kind": "pre-recorded" }
    { "kind": "dated", "year": 123 }
    { "kind": "dated", "year": 123, "approximate": true }
    { "kind": "dated", "year": 123, "month": 2, "day": 3 }

The numbers above illustrate the data format. Pre-recorded entries can have an approved label and approximate flag. Month and day are one-based. A month can stand alone with a year, and a day requires a month. The notation object controls the A.Di label and its position relative to the number. Integer order determines display order within each era, so editors can place uncertain and pre-recorded entries without guessing their dates. Use consistent spelling in filter labels.

## Calendar

Edit src/data/calendar.json after the canonical rules are supplied. Replace the twelve null slots with objects containing name and days. Supply weekdays in their approved order. Set yearZero to true or false and supply epoch with year and weekday, where weekday is the zero-based weekday index of the first day of that year. Set configured to true once the rules are complete.

Keep leapRule null for a fixed-length year. A regular intercalation rule can specify every (cycle length in years), offset (cycle remainder), month (one-based) and extraDays. With year zero omitted, the leap cycle uses sequential year indices, so year 1 has index 0 and year −1 has index −1. The epoch anchors weekday calculations across the entire calendar. If the supplied canon uses rules outside this model, extend the engine and its tests before enabling the calendar.

## Atlas and visual archives

Edit src/data/atlas.json after the approved map arrives. Set map to an object with src, alt, caption and the original width and height in pixels. Each marker needs a title, an article ID, and normalized image coordinates x and y between 0 and 1. The top-left corner is (0, 0). Divide the original pixel coordinates by the corresponding width or height to position a marker. The atlas supports pointer panning, keyboard panning, zoom buttons and a keyboard-accessible list of linked locations.

Edit src/data/gallery.json to publish an archive of approved images. Each entry takes src, alt and caption, plus optional credit and article ID. Both the atlas and archive read images from public/.

## GitHub Pages

In the repository, open Settings → Pages and choose GitHub Actions as the build and deployment source. The workflow validates pull requests and deploys successful builds from main. Manual runs from main can also deploy. The project site is served at https://chekovzgun.github.io/Galatonia/.
