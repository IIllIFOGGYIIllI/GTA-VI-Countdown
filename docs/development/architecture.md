# Repository architecture

Vice City Hub is a static, map-first application with a generated GitHub Pages publication directory. Source organisation and public URL structure are deliberately independent.

| Source directory | Responsibility |
| --- | --- |
| `pages/{account,archive,catalogues,guides,legal,map,missions,news,progress}/` | HTML source pages |
| `assets/{account,archive,branding,guides,map,news,progress,shared}/` | JavaScript, CSS, configuration and artwork |
| `data/{atlas,catalogues,editorial,guides,progress}/` | Source datasets, evidence and reviewed editorial content |
| `scripts/{atlas,build,catalogues,editorial,media,validation}/` | Build and data pipeline |
| `tests/unit/` | Python and Node regression tests |
| `tests/browser/` | Playwright tests against generated public site |
| `docs/{accounts,archive,development}/` | Operational, historical and development documentation |
| `obs/`, `broadcast/` | Independent existing broadcast surfaces |

## Stable publication contract

The three route manifests in `pages/routes.json`, `assets/routes.json` and `data/routes.json` map public URLs to their source paths. The builder copies bytes into the original public locations; no page links, module imports, service worker URLs or saved progress keys need to change. The source manifests are not published. Register new source files in their corresponding manifest. Keep `index.html`, `sw.js`, `manifest.webmanifest`, Firebase project configuration, Firestore rules, package metadata and GitHub workflows in their conventional entry-point locations.

## Local build and QA

```sh
python3 scripts/build/build_site.py dist
python3 -m http.server 8000 --directory dist
python3 -m unittest discover -s tests/unit -p 'test_*.py' -v
node tests/unit/test_launch.cjs
node tests/unit/test_launch_week.cjs
node tests/unit/cloud-core.mjs
npm install
npx playwright install chromium
npm run test:browser
```

The generated site can be rebuilt without committing `dist/`. Browser QA builds its own ignored preview directories. Production-only map and catalogue snapshots are staged by the deployment workflow, followed by content validation. All publishing and news workflows run from the repository root. Edit the grouped source files, not generated output.

## Data and accounts

The source refactor does not change game record IDs, coordinate values, cloud configuration, local-storage keys or public URLs. Map evidence is not proof of gameplay verification. See [cloud setup](../accounts/cloud-setup.md) and the [project README](../../README.md).
