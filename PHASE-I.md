# Phase I implementation report

## Completed

- Astro static site at the GitHub Pages project path /Galatonia/. The homepage links to ten subject sections, with an encyclopaedia sidebar, mobile navigation and a persistent light/dark preference.
- Individual Markdown articles with validated metadata, a generated table of contents, infoboxes, captioned illustrations and related-article links. Ten templates cover the requested article types.
- Pagefind full-text search indexes built HTML and works on a static host.
- The timeline supports eras, pre-recorded history, A.Di years, approximate dates and optional custom month and day values. Events can have illustrations and article links, and visitors can combine race, civilisation and category filters.
- The configurable twelve-month calendar calculates month lengths and weekdays using fictional year arithmetic. The atlas uses image-relative positions and supports zoom, pointer and keyboard panning, linked markers and reset. The archive supports captioned and credited images.
- GitHub Actions validates pull requests and deploys from main. CONTRIBUTING.md covers local development, article editing, data formats and Pages setup. The original README is preserved.

## Verification

- npm test covers date formats, chronology validation and filtering, calendar arithmetic and atlas geometry.
- npm run build generates 13 static pages and the Pagefind search index.
- npm run test:site verifies the 13 routes, project-site paths, linked local assets, article structure and search assets.
- Headless Chromium verified desktop and mobile navigation, theme persistence, a body-text search leading to an article, the contents link, the infobox and the atlas placeholder.
- A separate temporary fixture build verified expanded events, combined timeline filters, filter reset, year selection, atlas zoom, pointer and keyboard panning, map reset, marker navigation, article and gallery captions and a related-article link. Fixture data is excluded from this branch.

## Pending

- Import approved material from the Interactive Story project. Timeline eras and events, canonical calendar rules, the continental map, atlas markers and artwork are awaiting input.
- Review the pull request, select GitHub Actions as the Pages source if needed, and verify the live site after an approved merge. The review workflow validates the build without deploying it.
