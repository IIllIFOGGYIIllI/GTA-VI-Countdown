# Vice City Hub

**An unofficial GTA VI player companion for exploring Leonida, tracking collectibles and working towards 100% completion.**

[Open Vice City Hub](https://iillifoggyiilli.github.io/Vice-City-Hub/) · [Interactive Map](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-collectible-map.html) · [Report an Issue](https://github.com/IIllIFOGGYIIllI/Vice-City-Hub/issues/new)

![Development Preview](https://img.shields.io/badge/status-development%20preview-ff1493)
![Version](https://img.shields.io/badge/version-0.1.1-00ced1)
![License](https://img.shields.io/badge/license-MIT-informational)
[![Verify Vice City Hub](https://github.com/IIllIFOGGYIIllI/Vice-City-Hub/actions/workflows/quality-check.yml/badge.svg)](https://github.com/IIllIFOGGYIIllI/Vice-City-Hub/actions/workflows/quality-check.yml)

## About

Vice City Hub is a map-first, spoiler-conscious companion built for GTA VI players, with a responsive Vice City-inspired interface and an installable progressive web app (PWA). It is actively being developed and is not yet a stable v1.0 release.

The companion is independent of the game: progression is manually tracked by the player, not read from a console or Rockstar save file.

## Features

| Area | What is available |
| --- | --- |
| Interactive Leonida Map | Searchable locations, category and area filters, semantic icons, map styles, pinned shortcuts, route planning and found/not-found tracking. |
| Collectibles & activities | Collection sets, location directories, challenges, quest-related locations and Illegal Operations. |
| Completion | Tracker for 35 documented requirements, 55 trophy guides, mission reference pages and progress summaries. |
| Vehicles & garages | Searchable vehicle records, acquisition wishlist, garage tracking, chapter prerequisites and documented missable opportunities. |
| Player workspace | Recent activity, collection goals, session tracking, personal filters and manual progress backups. |
| Accounts & cloud sync | Optional Firebase email/Google sign-in, local guest access and cross-device progress synchronisation. |
| News & patch notes | Reviewed official announcements and title update history, with spoiler-conscious editorial summaries. |
| Installable app | Desktop and mobile layout, app shortcuts, offline app shell and update controls. |

Map and catalogue totals are source records, not official console completion percentages. The app displays evidence and source information where available; individual pin coordinates, unlock conditions and catalogue coverage are still under review.

## Getting started

1. [Open the companion](https://iillifoggyiilli.github.io/Vice-City-Hub/).
2. Explore the map or open My Progress to start tracking.
3. Sign in if you want cloud synchronisation, or continue as a guest.
4. Export a progress backup periodically.

Install from the App Settings page in a supported browser. On iPhone or iPad, use Safari's Share → Add to Home Screen. The first visit and live map/catalogue data require a connection.

### Quick links

- [Map](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-collectible-map.html)
- [My Progress](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-progress.html)
- [100% Completion](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-completion.html)
- [Trophies](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-all-trophies.html)
- [Vehicles](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-vehicles.html)
- [Garages](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-garages.html)
- [Location Verification](https://iillifoggyiilli.github.io/Vice-City-Hub/guide-verification.html)
- [News](https://iillifoggyiilli.github.io/Vice-City-Hub/news.html) / [Patch Notes](https://iillifoggyiilli.github.io/Vice-City-Hub/patch-notes.html)

## Development status

Current public version: **v0.1.1 — Development Preview**

- v0.1.x — core reliability, accuracy and bug fixes.
- v0.2.x onward — incremental functionality and refinement.
- v0.9.x — feature-complete beta and release preparation.
- v1.0.0 — first stable release, after the core map, progression, content and device compatibility meet release criteria.

Historical version numbers predate the development reset; they are not stable-release milestones. [Archived development history](docs/archive/legacy-development-history.md) is retained for reference.

### Latest development changes — v0.1.1

- Linked marked, reviewed required gang-operation identities to the 100% tracker; bonus and uncertain reports are excluded from its derived total.
- Linked explicitly reviewed aliases without replacing existing pin keys or coordinates.
- Strengthened published atlas accounting and coordinate-evidence validation. Source-derived evidence is not independent gameplay confirmation.

### Release priorities

- Verify map locations and reconcile missing or conflicting records.
- Improve guide accuracy, including prerequisites and missables.
- Test progress consistency across the map, catalogues and accounts.
- Validate desktop, mobile and installed-app behavior.
- Maintain reliable automated verification and publication.

## Technical overview

See [Repository architecture](docs/development/architecture.md) for the source layout, build contract and test entry points.

The frontend is a static multi-page HTML/CSS/JavaScript application hosted on GitHub Pages. Python scripts stage and validate licensed datasets during publication. Optional Firebase Authentication and Firestore provide account and cloud-sync functionality. No game-save integration is used.

| Path | Purpose |
| --- | --- |
| `index.html` | Home page |
| `pages/` | Organised source pages (map, progress, guides, missions, catalogues, account, news, archive and legal) |
| `pages/routes.json` | Stable public URL to source-file mapping |
| `assets/` | Feature-grouped JavaScript, CSS, account configuration and branding |
| `assets/routes.json` | Stable public asset URL to organised source-file mapping |
| `data/` | Atlas, catalogues, editorial, guides and progression source datasets |
| `data/routes.json` | Stable public data URL to source-file mapping |
| `scripts/` | Feature folders: atlas, build, catalogues, editorial, media and validation |
| `tests/unit/`, `tests/browser/` | Python/Node regression tests and Playwright browser QA |
| `manifest.webmanifest`, `sw.js` | App installation and offline caching |
| `.github/workflows/` | Automated QA, deployment and reviewed news workflows |
| `firestore.rules` | Account data access rules |

### Run locally

Requires Python 3; Node.js is required for browser QA.

```sh
python scripts/build/build_site.py dist
python -m http.server 8000 --directory dist
```

Edit the HTML source under `pages/`, not the generated `dist/` directory. The build flattens the source pages to their original public filenames; add new source pages to `pages/routes.json`. Asset sources are grouped under `assets/`; their public filenames are unchanged through `assets/routes.json`. Register newly added asset files there. Data sources are grouped under `data/` and published at their original paths using `data/routes.json`. The OBS and broadcast directories remain unchanged. Rebuild after editing.

Open http://localhost:8000/. Generated map and knowledge snapshots are staged during publication and may be unavailable in a plain checkout. See the [deployment workflow](.github/workflows/deploy-pages.yml) for staging steps and upstream dependencies.

### Test and publish

```sh
python -m unittest discover -s tests/unit -p 'test_*.py' -v
npm install
npx playwright install chromium
npm run test:browser
```

GitHub Pages uses **GitHub Actions**, not direct branch publication. The deployment pipeline verifies the site, runs browser QA, stages source datasets, validates published content and publishes the generated static site. Do not bypass validation to publish incomplete content.

See [Cloud Setup](docs/accounts/cloud-setup.md) for Firebase configuration. Do not change storage keys or cloud project identity as part of cosmetic/version changes. Keep the service-worker cache namespace increasing independently of the public version.

## Editorial and data policy

Official news monitoring creates review issues only. Publication requires a human-reviewed headline and summary; the public feed is read from `data/editorial/news.json`. Story content is opt-in where supported. See [Spoiler Policy](https://iillifoggyiilli.github.io/Vice-City-Hub/spoilers.html).

Community map and catalogue sources include GTA6Help, Open GTA 6 Map, GTADB, GTA Town, GTA Atlas and GTA6Gang. See the in-app source credits and [catalogue source configuration](data/catalogues/knowledge-sources.json) for specific licences and attribution. Source coverage and structural validation do not establish that every record is independently verified in-game.

## Feedback

Report incorrect locations, broken links, missing data or functionality issues through [GitHub Issues](https://github.com/IIllIFOGGYIIllI/Vice-City-Hub/issues). Include the relevant page, location or record name, and evidence where possible. Avoid posting unmarked story spoilers, account credentials or private progress exports.

## Licence and disclaimer

Vice City Hub is an independent fan project, not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related trademarks belong to their respective owners.

Project software is licensed under the [MIT License](LICENSE). Third-party artwork, datasets and trademarks retain their original rights and applicable licences. Historical launch material remains available in the website archive, but is no longer the project's primary focus.
