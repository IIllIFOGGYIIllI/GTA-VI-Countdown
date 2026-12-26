# Legacy development history (archived)

This is a historical snapshot of the pre-v0.1.0 README. Earlier version labels, feature descriptions, and configuration instructions are retained for reference and may no longer be current. See the [current README](../../README.md) for the active project.

---

# Development Preview — v0.1.0

The public version has been reset to a pre-1.0 development baseline following the repository rename to `Vice-City-Hub`. Prior release numbers below are historical; no functionality, progress keys or Git history have been reset. The first stable release will be v1.0.0 after core map, data, progression and cross-device reliability have been verified.

New address: https://iillifoggyiilli.github.io/Vice-City-Hub/ . Existing installed apps may need reinstalling at the new address; export or sync progress first. Browser storage keys and Firebase project remain unchanged.

---


# Vice City Hub — GTA VI

An independent, spoiler-conscious Grand Theft Auto VI information hub and installable PWA, hosted on GitHub Pages.

## Features

- Live days / hours / minutes / seconds countdown to **19 November 2026 at midnight in the selected timezone**, based on the official Rockstar Support schedule.
- Automatic device timezone detection, full available IANA timezone list and persistent user selection.
- Official, **manually reviewed** launch / pre-load news with source links; no automatic feeds, story spoilers or leaks.
- Responsive Vice City-inspired original artwork, PWA installation and offline countdown with a service worker.
- Privacy Policy, Terms of Use and Spoiler Policy.
- Leonida Field Guide hub linking the vehicle, property, collectible, location, missable-content and local progress catalogues.
- No backend, tracking, ads, analytics, external JavaScript libraries or GPS permission requests.

## Publishing

GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save**.

Website (once GitHub Pages is enabled): https://iillifoggyiilli.github.io/Vice-City-Hub/

For installation, open the site in a supported browser. Android/desktop may show an Install action; on iPhone/iPad, use Safari **Share → Add to Home Screen**. The first visit requires internet; a successful service-worker installation enables an offline countdown.

## Editorial news updates

The news section intentionally does **not** auto-import unreviewed headlines, videos or images. To add a new item, verify it against the Rockstar Newswire or Rockstar Support, confirm the summary contains no story details, then add a matching article to the news section of index.html. Update the "verified" date. Maintain the spoiler rules documented in spoilers.html.

## Launch time accuracy

Rockstar's current regional launch guidance: https://support.rockstargames.com/articles/29jV3Cv2cCgvwM1XgtMO5o/grand-theft-auto-vi-regional-pre-load-and-release-times-on-playstation-5-and-xbox-series-x-or-s

The countdown calculates the UTC epoch corresponding to **2026-11-19 00:00 in the selected IANA timezone** using built-in Intl timezone rules. This is a region-relative countdown, not one shared global release time; platform account region may differ from a user's current location.

## Updating / debugging

- Main styles: styles.css
- Countdown and timezone logic: app.js
- App metadata: manifest.webmanifest
- Offline cache: sw.js (increment CACHE version after deployment changes)
- Legal / spoiler pages: privacy.html, terms.html, spoilers.html
- PWA icons: assets/icon-192.png, assets/icon-512.png, assets/icon.svg

Open a GitHub issue for bugs and requests. Please do not post story spoilers.

## Disclaimer

Independent fan-made project. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Their trademarks remain their property. The site is provided as-is. See Terms of Use.

Licensed under the MIT license in this repository (software code only; does not grant rights to third-party trademarks).


## Official trailers and screenshots

A user-initiated reveal section links all five official Rockstar videos (including YouTube) and the full official Rockstar gallery of 138 screenshots. The site **does not** embed YouTube or host Rockstar's promotional images. Titles and direct outbound links are intentionally hidden until the visitor chooses to reveal them. Video and image galleries on external sites may contain spoilers. The media page was verified 15 November 2026.

Official Rockstar collections:
- https://www.rockstargames.com/VI/media/videos
- https://www.rockstargames.com/VI/media/screenshots
- https://www.rockstargames.com/VI/launch-gallery

## PWA startup performance

From v1.1 onward the service worker caches the full app shell and uses a cache-first strategy for repeat navigations, refreshing cached HTML in the background. This is intended to improve installed-app startup latency on slow networks. Initial navigation remains subject to GitHub Pages and connection speed.

## Full in-site screenshot gallery (v1.2)

An opt-in 138-image screenshot catalogue is sourced from Rockstar's official GTA VI media page. The catalogue lives in data/screenshots.json.

- All 138 Rockstar screenshot entries are represented.
- Images are not requested until the visitor clicks Reveal official media.
- Filter by region, or browse characters; search screenshot titles.
- Show more thumbnails 18 at a time, open fullscreen, navigate with keyboard arrows, on-screen buttons and touch swipe.
- Screenshots load directly from Rockstar Games and are not copied into this repository or offline PWA cache.
- External source: https://www.rockstargames.com/VI/media/screenshots
- Update screenshot entries if Rockstar changes its URLs. Their official gallery remains linked as a fallback.

## v2.0 — Vice City: Ocean Drive overhaul

- Sitewide pastel-neon / Miami art deco refresh across header, typography, cards, countdown, newsroom, media lounge, screenshot gallery, PWA panel, and policy pages.
- Original locally hosted vector skyline and palms in assets/vice-city-skyline.svg.
- Style overrides in assets/vice-city-theme.css, loaded after the core stylesheet. No third-party fonts, trackers, or artwork.

## Official Newswire monitoring + manual publishing

**The scheduled workflow NEVER publishes a headline or screenshot automatically.** It creates review issues only. The public PWA reads only approved entries from data/news.json.

- The workflow in .github/workflows/news-check.yml is scheduled every six hours while GitHub Actions is enabled. It queries Rockstar's public Newswire GraphQL endpoint, considers recently published release / pre-load logistics, excludes sensitive topics, and creates at most four review issues per run with the news-review label.
- Newswire has no documented RSS feed, and the underlying GraphQL API may change. A failure leaves the website unchanged. Inspect Actions → Check Official GTA VI News (review only), or use Run workflow to test manually.
- The review issue contains an official link and ID, not a republished article or its images. Review the source carefully offsite; the source itself may contain spoilers.
- To publish: go to Actions → Publish Reviewed GTA VI News → Run workflow. Enter an OPEN review issue number, a carefully written spoiler-free headline and summary, the category (launch / preload / updates), a short label, and official publication date in YYYY-MM-DD format.
- The publish script validates the issue, Rockstar domain and editorial text; commits an approved entry to data/news.json and closes the issue only after successful push. A rejected item can be closed without publishing.
- GitHub Issues in a public repo are publicly readable, but their contents do NOT automatically appear on the website. Avoid entering story details even in review issue comments.
- News is safely rendered as DOM text, never untrusted HTML. Existing approved cards are retained as an offline fallback.
- The PWA fetches the approved news JSON over the network on each visit, with a cached approved feed available offline. Images and trailers remain opt-in.

**Operational note:** GitHub Actions must be enabled in Settings → Actions. These workflow files are installed, but execution and successful API responses must be checked on the repository's Actions tab.

## v2.1 — Vice City visual polish

- Joined the VICE / CITY display lockup and attached the neon period to CITY.
- Removed the page-wide scanline treatment; kept subtle texture inside the scenic backdrop only.
- Enhanced skyline colour, copy readability, countdown typography, timer contrast, and time-zone metadata.
- Unified the below-the-fold cards and the Privacy, Terms and Spoiler Policy pages with the Ocean Drive theme.
- Rebuilt the PWA cache version (`vice-city-countdown-v5`) for stylesheet changes. No countdown, news, or gallery JavaScript behaviour changed.

## v2.2 — Remove heading punctuation and repair installed PWA updates

- Remove ornamental periods from all headings, titles, site logos, news-card art and policy pages; ordinary prose punctuation remains unchanged.
- A separate `Refresh to latest version` control on the PWA panel issues an update check and navigates with a cache-busting query parameter.
- Install the service worker with `updateViaCache: none`, check for updates when the application is opened or focused, and reload after the next service worker takes control.
- Use **network-first navigation** rather than serving old cached HTML by default. Maintain an offline cached fallback.
- Publish a new service worker cache version (`v6`), versioned JS/CSS asset URLs, and an update stamp (`APP v2.2`).
- The first load of an already-installed older PWA may still use its existing service worker. Use the new Refresh control once available, or do one hard refresh of the PWA/browser to pick up the new worker.

## v2.3 — Mobile and news reliability

### Mobile experience
- Four-button bottom navigation for Countdown, News, Media and App, with safe-area padding on iOS and Android.
- A responsive hero structure presents the countdown immediately after the Vice City title on phones; secondary description and buttons appear below it.
- More compact countdown typography, larger tap targets, horizontally scrollable filter chips, and improved card grids.
- Full-screen screenshot viewer with navigation controls and swipe support on small touch screens.
- Smaller PWA install section, optimized backgrounds and fewer decorative mobile animations.
- The desktop design is retained. assets/mobile-experience.css is loaded after the main theme and included in the offline PWA shell.
- PWA v2.3 and cache v7 keep the existing update functionality.

### News checker reliability
- scripts/check_news.py now tries Rockstar's standard Newswire GraphQL query and a minimal fallback query, using official metadata only. Both are read-only. If both fail, public website content remains unchanged.
- Duplicate Newswire post IDs are suppressed within each run.
- tests/test_news.py verifies date parsing, spoiler-topic exclusions, strict Rockstar-only source links, GraphQL fallback and review-only operation.
- tests/test_site.py verifies HTML IDs, mobile navigation, approved-news sources, 138-image gallery and offline mobile CSS.
- GitHub Actions Verify GTA VI Countdown runs Python tests and JavaScript / JSON validation whenever main changes.
- The scheduled news-check workflow runs its safety tests before contacting Rockstar.

**Operational note:** The workflows are committed, but a successful scheduled Newswire fetch has not been independently verified in this chat. View the repository Actions tab; GitHub can delay or disable scheduled jobs. Manually run Check Official GTA VI News (review only) to verify connectivity and permissions. Publication still requires a separate maintainer action.


## v2.4 — Launch-day experience

- At the selected region's midnight on **19 November 2026**, the live countdown automatically switches to a **GTA VI HAS LAUNCHED** panel and the standalone launch guide. The transition is tied to the selected IANA timezone and the same release timestamp as the original countdown.
- Before the scheduled release, the original countdown stays visible. At midnight, the zeroed-out timer and progress bar are hidden; after launch the panel displays time elapsed since the scheduled release.
- Users can select another region at any time, including one where midnight has **not** arrived. The view switches correctly in either direction without a page reload.
- The site retains its news, trailer links and spoiler-gated screenshot gallery. Nothing in the release transition loads external images or unmasks the media section.
- The launch guide links to official PlayStation, Xbox and Rockstar support, and explains that actual availability depends on the player's platform account, store and eligibility. This is a scheduled-time indicator, **not** a real-time guarantee that an account can access the game.
- The installed PWA caches the launch stylesheet and script under **v2.4 / cache v8**.
- **Tests:** Node integration test tests/test_launch.cjs simulates Sydney midnight, a still-pending Los Angeles release, switching back and elapsed-time behaviour after one day. Static site tests check launch markup and hidden-state CSS. Both run in the GitHub Actions verification workflow.

Official source: https://support.rockstargames.com/articles/29jV3Cv2cCgvwM1XgtMO5o/grand-theft-auto-vi-regional-pre-load-and-release-times-on-playstation-5-and-xbox-series-x-or-s

### Editorial review closure

The November 2026 pre-load review issue #1 was closed as a duplicate: the manually approved news feed already covers the pre-load announcement. This does **not** change automatic review behaviour for future unique announcements.

## v2.5 — Launch Week overhaul

### Five integrated upgrades

1. **Launch Eve effects:** The original countdown enters region-aware phases at 24 hours, 6 hours, 1 hour, 10 minutes and 60 seconds before the selected midnight. Stages change the status banner and deepen sunset/neon accents; motion respects the system reduced-motion preference or the user's chosen setting. After midnight, the already implemented launch-day view remains authoritative.
2. **Shareable cards:** Generate an original, spoiler-free 1080 × 1350 PNG sunset postcard locally via Canvas. No Rockstar screenshots, third-party media, CDN dependencies or backend uploads. A separate copy-text action includes the selected timezone and optional platform.
3. **Personal settings:** Choose PS5, Xbox Series X|S or no platform; reduce effects; opt in to soft UI tones (off by default); and enable Strict spoiler lock. The strict option disables the media reveal control until unlocked. The original opt-in media gate still applies when strict lock is off.
4. **Launch checklist and calendar:** Six tasks can be ticked and saved locally, independently of the chosen timezone. An .ics download targets the selected region's actual scheduled midnight instant in UTC, with a 30-minute reminder to import into a calendar app. A generated calendar file does not automatically configure the user's calendar.
5. **Launch readiness checks:** GitHub Actions runs offline launch phase boundary tests, Sydney timezone rollover and regional reversal, calendar format and safety checks, static mobile/PWA asset integrity, approved-news checks, screenshot catalogue checks, and JavaScript/JSON syntax validation.

### Operational and privacy notes

- Static site and installed PWA version **2.5.0**; offline cache **vice-city-countdown-v9**. Files: assets/launch-week-core.js, assets/launch-week.js, assets/launch-week.css.
- All checklist and preferences data is stored with localStorage on this browser only. Clearing site data resets these items. The saved timezone uses its existing storage key.
- New audio never starts automatically: sounds are off by default and require an explicit user gesture to enable. Unsupported audio silently stays off.
- The app automatically recalculates phase based on the **selected region**, not just device-local time, so travellers and fans choosing a different launch region see the correct phase.
- Spoiler safety is preserved across the launch transition. Official news still requires editorial review; new gameplay media remains hidden unless explicitly revealed, or entirely blocked when Strict spoiler lock is enabled.
- Official launch availability continues to depend on account region, store and eligibility. This independent website is not an account entitlement checker.
- Launch night guidance remains available after the clock reaches zero. The share card becomes an original launch-time card, not a vanished countdown.

### Testing

Run locally: python3 -m unittest discover -s tests -p 'test_*.py' -v; node tests/test_launch.cjs; node tests/test_launch_week.cjs; node --check app.js; node --check sw.js; node --check assets/launch-week-core.js; node --check assets/launch-week.js.

## Cinematic Launch Mode v2.6 (main website and PWA)

The main countdown now provides **Preview the cinematic 60-second countdown** using the region-authoritative release clock. At the genuine scheduled midnight milestone it transitions to **WELCOME TO VICE CITY**. No simulation or pyrotechnic playback is included.

When the selected region's real release clock enters the final 60 seconds, the fullscreen-styled cinematic overlay appears automatically (once per region/session). Visitors can exit, which prevents reopening against their wishes; **Return to Launch Mode** remains available during the remaining minute. The source of truth is the existing window.ViceCountdown.getState() release and selectedZone. The actual milestone shows no unsupported claim of game access; that still depends on the console account and storefront.

No third-party imagery, autoplay audio, commercial music or story spoilers are introduced. Animations respect both system reduced-motion settings and the existing launch-kit preference. ESC/close and keyboard focus management make the overlay dismissible. The real selected timezone continues to drive the background page exactly as before. This new mode is pre-cached by **vice-city-countdown-v10** for offline PWA use. Browser QA covers 60-second preview, final-ten transitions, real T−60 activation, user dismissal, real region launch, mobile layouts and privacy.


### v2.6.1 visual polish

The final-ten presentation highlights the last ten seconds. The welcome transition is based on the real selected-region milestone; the region clock and spoiler controls remain unchanged.


## v2.8.0 — Editorial Newswire and opt-in Rockstar information guide

As of 16 November 2026, the editor-approved neutral Newswire contains **11** verified Rockstar news stories (formerly three), covering launch times, pre-loading, pre-orders, the launch trailer, the extended presentation, launch gallery, soundtrack, original score by Justice, in-game radio and podcasts, and the 21 November festival. Editorial review is manual: automated checks never publish.

The new **Leonida Files** section between News and Media contains **19 source-backed official records**: the confirmed story premise, Jason Duval, Lucia Caminos, six other featured character profiles, six announced locations and four world/technical topics. Records are in `data/official-guide.json` and never displayed until the visitor selects **Show Story Details**. The guide has category filters, search, Rockstar source links and a **Hide Story Details** action. Hiding clears all cards from the DOM, and reveals reset when the page reloads.

The pre-existing **Strict Spoiler Lock** overrides the guide and media gallery: it disables reveals and immediately hides any open promotional details. The optional guide JSON is fetched only after a deliberate reveal, not downloaded during PWA installation. No new visitor tracking, automatic screenshots or commercial music are added. The spoiler and privacy policies explain this behaviour.

Versioned v2.8.0 assets: `assets/official-guide.css`, `assets/official-guide.js`, `data/official-guide.json` and the editor-approved `data/news.json`. The offline cache namespace is `vice-city-countdown-v15`. Chromium QA tests 11 Newswire cards, 19 official detail records, lazy reveal, filters, search, strict locking, mobile layout and offline PWA reload. No leaks, rumours or unreleased plot events are included.


### Editorial artwork v2.9.0

The 11 editor-approved Newswire cards now use distinct **official scenic GTA VI screenshots** sourced from Rockstar's already verified public 138-image catalogue. The 19 opt-in Leonida Files cards use matching character, world or location screenshots from the same catalogue. All 30 JSON records include a validated official `image` URL and descriptive `imageAlt`. Photos appear above each article with a subtle overlay and Rockstar credit; they fall back to the existing branded gradient/monogram if the network or official CDN fails. This is not an assumption that a given scenic screenshot came from that particular news story — it is clearly labeled as an illustrative official promotional screenshot.

The website displays Rockstar-hosted, optimized image URLs lazily (`imwidth=960` for News and `imwidth=800` for optional character/location photos). It does **not** redistribute or bundle Rockstar's original photographs in the GitHub repository. Only same-origin JSON, JS and CSS are pre-cached for the PWA. News thumbnails are suppressed and never requested under **Strict Spoiler Lock**. Character/location imagery is not requested before the user selects Show Story Details; hiding clears it from the DOM and strict lock immediately revokes reveal. This matches the privacy/spoiler policies updated in the same release. Cache namespace: `vice-city-countdown-v16`.


### v2.9.1 editorial image review

A contact sheet of all 27 official Vice City scenic screenshots was used to select more relevant images for each news story. Pre-loading uses a marina overview, the festival uses nightlife, the gallery and release-time announcements use city panoramas, music stories use nightlife imagery and the extended presentation uses an aerial resort screenshot. All 30 published thumbnails remain distinct Rockstar-hosted assets, and character images remain hidden until opt-in. Image attribution appears only once a picture actually loads, and mobile browser QA waits for the image before capturing screenshots. The optional guide remains excluded from PWA install-time caching (cache v18); it can be fetched and cached only after deliberate reveal.

## v3.7 — After Launch hub

- A dedicated `after-launch.html` route extends the site beyond the countdown without changing regional release calculations, the cinematic launch mode, or OBS scenes.
- Dynamic, selected-region milestone readout uses the existing read-only `assets/region-clock.js`; it describes a **scheduled midnight milestone**, not confirmed entitlement or real-time gameplay access.
- Spoiler-conscious news cards display at most three approved entries from `data/news.json`. There is no automatic publication and no media or image preload.
- A five-item first-session checklist is stored only in this browser under `vc-first-session-v1`, with an explicit reset control.
- Quick routes to news, launch help, media, Leonida Files, Vice City History, and PWA settings each open their own page.
- Shared desktop/page-menu navigation, home page directory and banner, PWA shortcuts, and offline shell include the new route.
- The service-worker cache namespace is `vice-city-countdown-v34`. Versioned after-launch CSS is loaded on the home page and dedicated page.
- Privacy notice explicitly includes the new local checklist. Release news remains manually reviewed.

## v3.8 — Simplified Midnight Presentation

- The midnight overlay now transitions cleanly from the final countdown to **Welcome To Vice City** without particle effects or an external graphics engine.
- OBS scenes keep their regional release trackers and final welcome screen. Their scripts and styling no longer load external visual effect libraries.
- Retired the old standalone prototype and its engine assets; removed obsolete controls, PWA precache references and preview code from deployment.
- The PWA cache namespace is `vice-city-countdown-v35`. For an installed PWA, use its refresh control if an old cached layout appears.

## v4.0 — Vice City Hub and independent pages

The website now opens to **Vice City Hub**, a permanent post-launch destination rather than an expired countdown. The homepage is only a landing page with a short approved-news preview and direct routes to dedicated News, Leonida Files, Media, Vice City History, Player Hub, and App pages.

- **Player Hub:** `player-hub.html` provides a local-only first-session checklist and links to separate sections; no tracking service or account required.
- **Launch Archive:** `countdown-archive.html` preserves the original regional countdown and midnight presentation for historical purposes.
- **Legacy paths:** `after-launch.html` and the launch information/kit pages remain available, but are not primary tabs.
- **PWA:** same manifest ID/scope so existing installs can update; display name becomes Vice City Hub, offline cache changes to `vice-city-hub-v1` and removes legacy cache namespaces.
- **Repository:** The existing `GTA-VI-Countdown` repository and GitHub Pages path are retained for URL continuity. Renaming the GitHub repository can be performed later in its Settings if desired; the website's public branding is independent of the repository slug.

## v4.1 — Official GTA VI Poster Art and Leonida Map

- **Homepage artwork:** The full official GTA VI cover-art poster appears prominently on the Vice City Hub homepage, with credit and a direct Rockstar source link.
- **Dedicated Leonida Map:** `leonida-map.html` has a standalone map poster viewer with wheel zoom, click/drag panning, pinch-to-zoom, touch drag, keyboard arrows, +/- and 0, reset, and optional fullscreen. It is a zoomable static poster, not GPS, an in-game map, or a geospatial map.
- **Poster source:** The same exact illustrations the owner supplied. The build stages screen-sized JPEG copies from `https://leonidainteractive.com/img/media/Cover_Art_Poster.jpg` and `https://leonidainteractive.com/img/media/Leonida_Map_Poster.jpg`. Both depict Rockstar's official cover art and Leonida map released on 19 November 2026. Rights remain with Rockstar Games and Take-Two Interactive.
- **Reliable delivery:** `scripts/stage_official_posters.py` downloads those files into the GitHub Pages output folder. Failure is nonfatal: the browser falls back to the public mirror and offers a Rockstar source link. The original printable map ZIP is linked directly from Rockstar's media CDN.
- **Spoiler and PWA safeguards:** Neither poster is pre-cached during installation, though the service worker may cache a successfully visited local copy. Story and screenshot databases are still opt-in. The PWA cache is `vice-city-hub-v2`.
- **Separate pages:** Desktop navigation, mobile bar, page menu and app shortcut link to `leonida-map.html`. News, Media, History, Player Hub and Leonida Files remain independent HTML pages.

## v4.3 — Separate, spoiler-free Story Journal

- Created `story-journal.html` and `assets/story-journal.css` for a standalone atmospheric reading experience.
- The first entry is **Chapter 1: Just Like Paradise**, a short original introduction that names no mission objectives, resolutions or major twists. The text is editorial mood-setting, not a factual plot recap.
- **Unwanted Attention** is one of the missions within Chapter 1, not the chapter title. Its story details are intentionally omitted.
- Story Journal has its own desktop and Pages menu links; a homepage feature and Player Hub card lead directly to the reading page. Other categories remain independently navigable.
- No unreviewed mission details, spoilers, new remote data requests, analytics or new libraries were introduced.
- PWA `vice-city-hub-v5` includes the journal HTML and stylesheet for offline reading. The deployment pipeline publishes the page alongside the existing website.

## v4.4 — GTA VI Guides and Spoiler-Controlled Walkthroughs

- Dedicated Guides landing page: `guides.html`, with search and category filters. Content topics are independent HTML pages (`guide-beginners.html`, `guide-money-police.html`, `guide-missions.html`, `guide-completion.html`), not hidden application panels.
- Beginner settings and travel guide, money/cars/police mechanics, early missions, chapter transition warnings, and a local-only 100% planning checklist. Sources include Rockstar Support, PowerPyx, gta.guide and Red Bull; the site paraphrases and credits them.
- **Spoilers are opt-in:** Specific mission steps, late unlocks and checklist details live in `data/guides-spoilers.json`, not in the guide pages. `assets/guides.js` fetches this file only after a visitor selects a corresponding Reveal button, displays text via safe DOM primitives, and clears it when hidden.
- Strict Spoiler Lock disables revealing and immediately clears opened panels. Neither the PWA precache nor service-worker runtime cache stores `guides-spoilers.json`; fetch requests use no-store. Avoid embedding spoilers in preview metadata, card headings, images or search indexes.
- The separate Story Journal and editorial Newswire remain spoiler-free. Outbound walkthrough sources are clearly identified as potentially spoiler-containing.
- The completion checklist is manually maintained in this browser only under `vc-guide-planner-v1` and can be reset; it does not read or write the actual game save.
- The shared Pages menu and desktop navigation include Guides, and the home page + Player Hub link to it directly.
- Updated tests validate independent guide pages, strict-mode safety, and request-on-reveal behaviour. PWA cache `vice-city-hub-v6` includes guide page shells, HTML/CSS/JS but never the spoiler JSON data.

## v4.6 — Dedicated Later Chapters, Trophies, Collectibles & Story Choices

- Added genuine standalone `guide-chapter-2.html` through `guide-chapter-5.html` with spoiler-free preparation, separate mission-milestone reveals and optional story content. Each page references PowerPyx’s complete mission index rather than claiming a complete on-site mission transcript.
- Added `guide-trophies.html`: PS5 Platinum roadmap and reported 55-trophy totals, selected activity targets, cheat/save warnings and opt-in story-related trophy unlocks.
- Added `guide-collectibles.html`: published 100% threshold table, WAiNK and wildlife guidance, stunt routing and a separate local-only six-step research checklist (`assets/guide-personal.js`).
- Added `guide-choices.html`: three opt-in reveal levels—early decisions, late-story planning and explicit ending results. The highest level references PC Gamer’s published bridge-ending explanation; other outcomes are not represented as exhaustive.
- The Guides directory contains 13 searchable independent pages. Each guide has its own URL; no hidden sections pretending to be pages.
- Updated `data/guides-spoilers.json` with reviewed chapter and outcome guides, behind explicit Reveal buttons. Strict Spoiler Lock prevents reveal and removes any displayed details; the PWA service worker always fetches spoiler JSON with no-store and never precaches it.
- GitHub Pages includes all 7 new pages, and PWA cache `vice-city-hub-v8` includes page shells and scripts. Browser and Python tests cover page separation, new controls, spoiler fetching and mobile layout.

## v4.7 — Interactive collectible map and individual missions

- Added ten Chapter 1 mission URLs and a separate `guide-collectible-map.html` using the documented Open GTA 6 Map embed (fbritoferreira and contributors, CC BY 4.0). The map is an external community viewer, not an independently verified native dataset; its progress is separate from the Hub's tracker. Original Rockstar poster remains independent.
- Three new mission entries (Gear Up, Lab Fees and Pipework) and seven existing entries now have individual pages. Optional Rockstar regional images are illustrative, not exact mission screenshots; source walkthrough links remain available on reveal.
- Directory includes 24 independent guide destinations, keyword matching, category filters, sorting and clear controls. The new map and screenshots are explicitly opt-in and blocked by Strict Spoiler Lock. Offline page shells are cached, not the external map or spoiler JSON.

## v4.8 — Official patch notes archive

- Dedicated patch notes page with four reported game builds, official notes for two, neutral summaries, and clear unpublished labels. Added to navigation, homepage, news, deployment and offline cache.

## v4.9 — Gameplay and completion companion

- Added 11 source-linked individual mission summaries across Chapters 2–5, reachable after explicit milestone reveal; later names and content stay out of the public page shells. Added opt-in missable-content warnings.
- Added local trophy count and selected achievement checklist, 11 numeric collectible targets, mission completion marks, and portable JSON progress backup/merge. Existing completion tracker remains intact.
- Added searchable starter vehicle and weapon references with external catalogue links. Not exhaustive copies of third-party databases.
- Added separate browser QA workflow (not a production deployment gate), plus companion smoke checks at four viewport sizes.

## v5.0 — Locally hosted knowledge base

- All records from 15 openly licensed catalogue exports are staged into static site JSON at deployment; no visitor-side external API requests. GTA Town CC BY 4.0; GTA Atlas CC BY-SA 4.0; GTA6Gang CC BY 4.0. Source records and licenses retained, no fabricated fields. Minimum coverage checked against publisher counts at 2 Dec 2026; unavailable source builds fail rather than publish a partial sample, or retain a validated dated cache.
- Independent searchable, grouped, paginated catalogue pages with expandable fields, individual local tracking and JSON backups. All catalogue data requires deliberate reveal, is blocked by Strict Spoiler Lock, and is not pre-cached. Existing guides and trackers are retained. Current sources do not guarantee every in-game item or every objective has been discovered; mission objectives are a separate licensed dataset.

## v5.0.1 — Native-first browsing

- Third-party guide links collapsed as citations; matching native catalogue destinations are presented first. The external map iframe is replaced by a local searchable coordinate plot with shared collectible progress. Plot is not a road or terrain map. Source credits remain available. Minimum collectible snapshot now 4,310 rows.

## v5.1 — Interactive Leonida Atlas and December News

- Added December 8 title update summary and verified news through December 19, including the official Game Awards result.
- Replaced the coordinate plot with native pan/zoom tiled map using documented game-metre conversion, imported GTA6Help location records, filters, marker clusters, selected-pin details, shareable URLs and local map progress backup. Tile artwork is sourced on demand from the attributed Open GTA 6 Map provider; pins are staged locally. Atlas import is non-blocking for news deployment and retains a cached validated snapshot if available. No provider iframe or automatic external navigation. Map progress is separate from the earlier catalogue tracker because source IDs differ.

## v5.2 — Player-first companion

- One canonical interactive atlas; old poster-map URL redirects to it. Maps and practical catalogues open immediately, including when a legacy story spoiler preference is enabled. Story-heavy catalogues and walkthroughs retain optional protection.
- Companion-first home and consistent desktop/mobile navigation: Home, Map, Progress, Guides, News, Patch Notes and Settings. The story journal, gallery, history and launch archive are preserved but only linked in Settings under Archived Website Content.
- Local found-pin and trophy summaries, focused collection and progress links, and updated PWA shortcuts. All previous progress keys are preserved. Fixed the previous deployment's atlas-selection page-isolation test.

## v5.2.1 — Ocean Drive companion identity

- New companion-scoped sunset, mint and midnight design with Racing Sans One, Yellowtail and Barlow (SIL OFL, staged with licence files and local fallbacks). Mobile bottom navigation now uses five equal tabs. Homepage visual hierarchy puts the interactive map and progress first.
- Corrected outdated homepage guide-route test left behind by the companion overhaul. Previous archive content remains accessible from Settings.

## v5.3 — Neon Atlas

- Implemented the approved neon map workspace: original gradient brush-script Vice City wordmark with swoosh, aqua HUB, desktop sidebar, mobile-first category chips and a five-card dashboard. Installed PWA opens the single interactive map by default; the root retains the separate progress/home dashboard. Actual published pin data is used rather than concept artwork or sample counts.
- Map layers group available source records into Collectibles, Locations, Vehicles, Weapons and Challenges (heuristic labels, not guarantees of obtainable vehicle spawns); per-source group and category filters remain available. Existing found progress and all catalogue keys retained.
- Replaced failed Yellowtail download with Kaushan Script (OFL); preserved archive header controls to resolve countdown-page JavaScript exception.

## v5.3.1 — Readable map

- Smart overview defaults to unobstructed map artwork and approximate source-derived area labels, then progressively reveals compact markers as users zoom or choose a category. Added Smart / All Markers / Map Only and Place Names controls. Labels use collision checks; no source points are deleted. Fixed the atlas page navigation identifier. Existing tracking and deep links are unchanged.

## v5.4 — Atlas usability

- Title Case presentation for map names and categories (source IDs and text unchanged, existing acronyms retained). Added collapsible multi-category filters, per-category found counts, view-only results, fit results, distance scale, overlapping-pin chooser at close zoom and persistent map preferences. Selection details sit immediately below the map. Existing progress remains intact.

## v5.5 — Colour Cartography & Semantic Pins

- Added optional Yanis V18 community artwork from GTADB.ORG and contributors (CC BY 4.0), pinned upstream revision. Same 32,768-metre game coordinate grid; no marker coordinates changed. Community reconstruction rather than verified current game satellite imagery. Day and Night retained; existing preferences retained, fresh installs default to Colour. Tiles loaded from credited upstream on demand, with parent-tile fallback when available.
- Original semantic line icons in markers, filters, result lists and overlapping-pin chooser. Exact source-category mapping with fallback for unknown categories; found markers use a check. Icons are not official Rockstar sprites. Existing smart cluster behaviour retained.

## v5.5.1 — Clean Colour Map

- Masks the printed Yanis V18 reference panel in its fixed ocean rectangle (633–827, 165–795 on the 1024px reference grid), using the measured ocean colour. Improved Fit Leonida framing and retained CC BY 4.0 attribution with modification notice. No tile rescaling, point-coordinate changes or progress migration. Day and Night remain unchanged.

## v5.6 — Map Layer Manager

- Explicit Show All/Hide All, independently enabled categories, expandable group switches with found/total counts, area and found/not-found filters, named local filter presets, persistent settings, result sorting by name or distance from map centre, and compact collapsible mobile controls. Existing coordinates, icons and progress keys unchanged.

## v5.7 — No Flushers quest

- Audited all 15 WAiNK tag records plus Andrew Node's Thrax already in GTA6Help's game-file-labelled data. Dedicated quest filter, original toilet-symbol icon, source-key-preserving overlay and shared local map/guide progress. Ten-scan target distinct from 15 possible locations. Existing WAiNK category unchanged. Production atlas fallback includes the same 16 original-coordinate records if missing; no duplicate IDs. Linked from vehicle, collectible and progress pages.
- Original instructions and verified nearby landmarks, with screenshot references instead of unlicensed copies. Remaining individual street-to-coordinate matches, HQ pin, post-story availability, time-of-day and spawn guarantees not verified. Documented conflicting sources and community workaround limitations.

## v5.7.1 — Post-story No Flushers clarification

- Recorded a firsthand PS5 observation of the NF HQ message appearing after the main story. Distinguishes the confirmed headquarters stage from unverified fresh quest prerequisites and final vehicle registration. Clarified why a visible tag may refuse to scan after the headquarters message arrives. No changes to pins, identifiers or saved progress.

## v5.8 — Shared player progress

- Map-linked collectible checklist and standout/contact vehicle finder share exact atlas IDs, including No Flushers. Category found/total dashboard links to clean map filters. Manual totals and independently sourced catalogues remain separate to avoid false matches. One allowlisted JSON backup includes map, quest, catalogue, manual, legacy planner and map preference/preset state; accepts legacy map/catalogue/companion files and merges without deleting unrelated progress. No cloud or game-save integration. Restores map state on back navigation, corrects vehicle catalogue link. Latest official title update checked 23 December: December 8 remains latest found.

## v5.9 — Optional player accounts (activation pending)

- Added account settings, email/password and Google auth integration, verified-user-only Firestore rules, profile name, verification/reset, deletion, guest migration and transactional progress merge. Local guest mode and backups remain unchanged. The provider config is deliberately disabled until the owner creates a Spark project, publishes rules and supplies public web configuration. See CLOUD-SETUP.md. Live auth, rule enforcement and cross-device tests require the project. No billing enabled.

## v6.0 — Map-first player experience

- Dedicated login and account page with guest access, persistent profile input, verified Firebase display-name update and account links on main pages. Map-first navigation, progression shortcuts and account status on the map and home. Existing settings, guides, storage keys, backups, Firebase configuration and installed PWA map launch retained. Live profile and cross-device testing remains required.

## v6.1 — App-native map selectors

- Replaced browser-native filter popups with styled, searchable selection dialogs and mobile bottom sheets for group, category, area, completion, map style, marker display, sorting and saved presets. Original selects remain the backing state and fallback; keyboard focus, Escape, current selection and reset synchronisation are preserved. Corrected the login-page browser test section selector. No data, Firebase configuration or saved progress keys changed.

## v6.2 — Map-first workspace

- Replaced duplicated desktop navigation and stacked controls with a compact map toolbar, dedicated side filter/result panel and large primary map canvas. Mobile map appears first, with a collapsible filter/results panel and return-to-map control. Moved backup/help beneath the workspace; preserved every map control, category, coordinate, progress ID and Firebase setting. Corrected v6.1's missing function brace that blocked publishing. Added desktop/mobile layout checks and retained picker tests.

## v6.3 — Personal map shortcuts

- Removed the dedicated No Flushers panel; original quest guide, records and deep links remain. Pin categories, individual locations or named current filters; select multiple shortcuts or show all pinned together. Shortcuts are stored separately from found progress, included in full backups and cloud sync. Reset filters does not delete pins.

## v6.3.1 — December 23 editorial review

- Checked official GTA VI Newswire and Support listings. December 8 remains the latest verified patch; December 11 remains the latest dedicated GTA VI Newswire announcement. Added six missing related/archive announcements and patch headlines, updated the review dates, retained source citations and spoiler-conscious summaries. Fixed the ambiguous pinned-location browser test locator. No change to player storage or Firebase configuration.

## v6.4 — Player Experience Overhaul

- Home and My Progress show pinned objectives, remaining collection/challenge categories, recent map activity and resume links. Dashboard counts come from map records; independent catalogue and console totals remain separate. Added on-demand global search for map locations, safe catalogues and internal guide pages, with exact record deep links. Story and character catalogues excluded. Added account last-successful-sync display and progress/backup shortcuts. Activity records are bounded and included in local backup and cloud sync. No Firebase plan, project, rules, news archive or map coordinates changed. News and patch verification dates remain December 23.

## v6.5 — Acquisition planning and map routes

- Independent vehicle, garage and collection wishlist with optional community-sourced starter targets, editable priorities/status/notes and atlas/catalogue links; cloud and full backup support. Manual route stop selection, reorder and nearest-neighbour straight-line suggestion, drawn on the native map. Not a road-routing engine. No existing progression reset, no invented coordinates. Shared reference-card styling. Full per-guide redesign and actual road-routing remain future work.

### v6.5.1

Added category coverage totals, category sorting and wishlist completion on the dashboard. Cached the route lookup for smoother map rendering. Guide cards share the new visual styling; individual guide content remains intact.

### v6.5.2 — Vehicle acquisition reference

Structured chapter milestones, mission names, missable deadlines, locations, trackers, registration fees and glass/tyre/body protection for all 16 suggested targets, with community reference links and explicit unknowns. Added chapter and armour filters. Corrected Stallion roof and Diablo Roofing prerequisite. Reference data is separate from player status and notes; only unedited legacy default notes are rendered with the revised defaults. Existing saved status and custom notes are not overwritten. No new storage keys or cloud rules.

## v6.6 — Playthrough safety planning

Added all 21 documented garages, garage ownership and purchase budget totals, and a spoiler-gated chapter review checklist. Progress is manual and syncs with existing accounts and backups. Garage status is separate from registered vehicles. Known opportunities are not guaranteed exhaustive; prices and availability require in-game confirmation.
