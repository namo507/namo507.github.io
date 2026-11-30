# Namit Shrivastava - Academic Personal Website

[![Pages Build Deployment](https://github.com/namo507/namo507.github.io/actions/workflows/pages.yml/badge.svg)](https://github.com/namo507/namo507.github.io/actions/workflows/pages.yml)

Welcome to my academic personal website repository! This website showcases my research, publications, projects, and professional activities.

🔗 **Live Website**: [https://namo507.github.io](https://namo507.github.io) · mirror on [Cloudflare Workers](https://portfolio.namit507.workers.dev/)

## About Me

I'm a **Graduate Researcher** at the **University of Maryland** specializing in **survey methodology and data science**. I bridge traditional survey research with cutting-edge AI technologies to advance automated data collection, quality assurance, and responsible measurement at scale.

Currently, I serve as a **Research Assistant** at the **University of Michigan's Institute for Social Research**, where I conduct geospatial epidemiological research analyzing COVID-19 patterns across 129,000+ U.S. census tracts.

## Website Sections

### 🏠 [Home](https://namo507.github.io)
Welcome page with an overview of my background, current work, and research metrics including:
- 129K+ Census Tracts Analyzed
- 1.1M+ Social Posts Processed
- 2.4M Images in ML Pipeline
- 91.6% Model Accuracy

### 📄 [CV](https://namo507.github.io/cv/)
Comprehensive curriculum vitae featuring:
- Education: M.S. in Survey & Data Science (UMD), B.E. in Civil Engineering (BITS Pilani)
- Professional Experience
- Research Summary
- Awards and Honors

### 📚 [Publications](https://namo507.github.io/publications/)
Scholarly work including:
- **Journal Articles**: Research on supply chain sustainability (Springer, 2024)
- **Conference Papers**: EV sentiment analysis presented at AAPOR 2025

### 💼 [Projects](https://namo507.github.io/portfolio/)
Showcase of technical projects:
- Performance Based Seismic Design
- Voice Gender Recognition (96% accuracy)
- Website Development - Indian Red Cross Society

### 🧑‍💻 [GitHub](https://namo507.github.io/github/)
Repository showcase featuring research repositories, starred spotlights, and linked project mappings.

### 🧠 [Copilot Prompts](https://namo507.github.io/copilot-prompts/)
Prompt library mapping GitHub repositories to portfolio and LinkedIn project context for GitHub Copilot Chat.

### 🎤 [Talks](https://namo507.github.io/talks/)
Conference presentations and talks:
- AAPOR 2025: Electric Vehicles sentiment analysis

### 👨‍🏫 [Teaching](https://namo507.github.io/teaching/)
Teaching experience:
- SURV735: Data Privacy and Confidentiality (Teaching Assistant)
- Canvas LMS Infrastructure & Course Administration (Graduate Assistant)

## Research Interests

- Survey Methodology
- Causal Inference
- Transformer NLP
- Geospatial Analysis
- Privacy-Preserving AI
- Statistical Modeling
- Deep Learning
- Sentiment Analysis

## Key Highlights

✨ Published in Springer's Advances in Data-Driven Computing and Intelligent Systems
✨ Presented at the 80th AAPOR Annual Conference (May 2025)
✨ Awarded JPSM Dean's Fellowship for Academic Year 2025-26
✨ Processing 129,572 U.S. census tracts for COVID-19 geospatial analysis
✨ Built ML pipelines processing 2.4M+ images

## Technology Stack

This website is built using:
- **Jekyll** - Static site generator
- **GitHub Pages** - Hosting platform
- **Academic Pages** - Template theme (fork of Minimal Mistakes)
- **Markdown** - Content formatting

### Animated homepage

`index.html` is served ahead of the Jekyll pages and renders a React single-page
portfolio. The two views share the `theme` localStorage key, so the light/dark
choice carries across the whole site.

| File | Role |
| --- | --- |
| `assets/cosmic/app.jsx` | The React app. Compiled with pinned esbuild and bundled with React into the committed `app.min.js`. Run `npm ci && npm run build:cosmic` after editing. |
| `assets/cosmic/styles.css` | Design tokens and every component class. `scripts/site_doctor` parses this file directly, so its token names and tile selectors are mirrored in `scripts/site_doctor/config.py`. |
| `assets/cosmic/explainers-3d.js` | Per-section Three.js scenes, mounted onto `[data-scene]` elements. One WebGL context renders every scene through scissored viewports, so adding sections does not add contexts. |
| `assets/cosmic/intro-3d.js` | The first-visit opening sequence, bundled into `explainers-3d.min.js` so the page carries one copy of Three.js. |
| `assets/cosmic/data.js` | Hand-authored site content (`window.SITE`). Cards show a one-line `hook`; the full text opens in an overlay. `findings`, `projects[].featured` and `projects[].themes` drive the hero findings strip, the six featured project tiles and the project-index filters. |
| `assets/cosmic/portfolio-sync.generated.js` | Machine-managed overlay from the weekly ESD sync. |
| `assets/cosmic/linkedin.generated.js` | Machine-managed LinkedIn snapshot. The homepage only takes the validated profile URL from it; the snapshot itself renders on the classic pages. |

The homepage uses progressive disclosure: each section shows a short first
layer, and detail is one click away (a card overlay, the collapsed project
index, or a "show more" toggle). Tile grids use fixed column counts matched to
their item counts, so no breakpoint leaves a half-empty row.

Type and motion follow one system. Headlines and big numbers use Bricolage
Grotesque; wrapping words in `*asterisks*` in a title (or in `profile.headline`)
sets them as the italic Instrument Serif accent in the second accent colour;
labels, meta and chips use JetBrains Mono. Headline words rise out of masks as
sections reveal, the hero metrics settle like a split-flap board, the
"currently building" word swaps through a blur, affiliations scroll on a
marquee, the experience gutter leads with each role's start year, and wide
screens get a chapter rail with scroll progress. All motion is transform,
opacity or filter only and is switched off under `prefers-reduced-motion`.
The light theme is warm paper; both themes share the indigo interactive accent.

#### Opening sequence

A first visit opens on a five-second flight: an original, code-modelled ship
glides in over a starfield, jumps to warp, and drops out beside a dotted
globe. That globe is the hero globe, built with the same geometry, materials
and projection and placed where the hero draws it, so when a lens opens from
its centre the dots carry straight on into the page while the headline, nav
and metrics play their entrance. On phones, where the hero globe sits below the
fold, the lens opens from the centre instead.

- **When it plays:** once per visitor every seven days. Never with reduced
  motion, data saver, 2G, low-memory devices, bots or automated browsers, deep
  links, or a tab opened in the background. `?intro=1` forces it (the footer's
  "Replay intro" link) and `?intro=0` turns it off.
- **Skipping:** any key, click, tap, scroll or swipe jumps to the reveal.
- **Failure path:** the gate in `index.html` paints the overlay with the first
  frame and preloads the bundle. If the scene is not running within 2.6 s, or
  WebGL fails, the overlay fades and the page is simply there.
- **Cost:** the scene compiles its shaders before the clock starts, caps its
  drawing buffer near 2.6 MP, steps quality down once on a slow device, and
  frees every GPU resource and its context when it ends. The section scenes
  hold while it flies. `data-intro` on `<html>` (`cover`, `running`, `leaving`,
  `landed`) drives the hand-off styles, and `window.PORTFOLIO_INTRO.revealed`
  resolves as the page shows.

Both generated files are optional at runtime: the loader resolves on error and
the app renders from `window.SITE` alone, so a failed or stale sync degrades to
a smaller page rather than a broken one.

## Repository Structure

```
.
├── _data/              # Site data and navigation
├── _pages/             # Main content pages
├── _portfolio/         # Project entries
├── _publications/      # Publication entries
├── _talks/             # Talk entries
├── _teaching/          # Teaching entries
├── assets/             # CSS, JS, and other assets
├── files/              # PDFs and downloadable files
├── images/             # Image assets
├── talkmap/            # Talk-map embed; scripts/scrape_talks.py geocodes _talks/
└── _config.yml         # Site configuration
```

The classic pages share the homepage's type and colour system (Bricolage
Grotesque, Instrument Sans, JetBrains Mono; indigo accent; warm paper and
near-black themes), set as tokens in `_sass/theme/_default_{light,dark}.scss`
and `_sass/_themes.scss`. Heavy libraries load only where a page asks for them:
add `math: true` to a page's front matter for MathJax, `mermaid: true` for
Mermaid diagrams, and Plotly loads by itself on a page with a ` ```plotly `
block. There are no blog posts; the feed link and the sitemap's Posts heading
appear again once `_posts/` has entries.

## Running Locally

To preview the website locally:

### Prerequisites
- Ruby 3.3 (matches Docker and CI)
- Bundler 2.4.19
- Node.js 24

### Installation

1. Clone the repository:
```bash
git clone https://github.com/namo507/namo507.github.io.git
cd namo507.github.io
```

2. Install dependencies:
```bash
bundle install
npm ci
npm run build:cosmic
```

3. Run the local server:
```bash
bundle exec jekyll serve -l -H localhost
```

4. Visit `http://localhost:4000` in your browser

### Using Docker

Alternatively, use Docker:
```bash
npm ci && npm run build:cosmic
docker compose up --build -d --wait
```

## Build, deployment, and health checks

The same production Jekyll output is served from two places:

- **GitHub Pages** (primary): <https://namo507.github.io>. Every push to `main`
  runs the Pages workflow, which builds, verifies and deploys the site.
- **Cloudflare Workers** (mirror): <https://portfolio.namit507.workers.dev>,
  published by hand with `npm run deploy`.

Jekyll writes absolute asset URLs from `url`, so each host gets its own build:
GitHub Pages builds with `_config.yml` alone, and the Cloudflare build layers
`_config.cloudflare.yml` on top to point `url` at the Workers domain. Both keep
running after the local preview or Docker container stops.

Cloudflare deploys use the [Cloudflare CLI](https://developers.cloudflare.com/cf/)
(`cf`, pinned to `1.0.0-rc.1`). It supports Node 22, 24 and 26 only, so the
commands below run it under Node 24 through `npx` whatever Node is installed.
The Jekyll build needs Ruby 3.x (on macOS, put Homebrew's Ruby first on `PATH`;
the system Ruby 2.6 cannot build the site).

Sign in once. This opens a browser page to approve a device code:

```bash
npx -y -p node@24 -p cf@1.0.0-rc.1 cf auth login
```

Then, from the repository root, build and publish an update:

```bash
npm ci
bundle install
npm run deploy
python3 scripts/ci/check_http.py https://portfolio.namit507.workers.dev
```

`npm run deploy` rebuilds the homepage bundle, runs the production Jekyll build
with the Cloudflare config and uploads `_site` to the `portfolio` Worker
described in `cloudflare.config.ts`. Add `--dry-run` to the final `cf deploy`
command to check a build without uploading it. When the homepage CSS or JS
changes, bump the `?v=` query on those files in `index.html` so caches fetch
the new ones.

The GitHub Pages workflow also builds the Docker image and checks the deployed
routes. The Cloudflare mirror only changes when you run `npm run deploy`, so
run it after pushing a change you want on both hosts.

The daily Site Health workflow rechecks links, themes, mobile layouts, keyboard
controls, and motion. Safe source repairs must pass a fresh build and audit
before being committed. Scrapers use bounded network requests and preserve the
last validated content when an upstream source is unavailable. Health reports
separate broken links from sites that require login or block automated checks.

Docker Compose binds the preview to `http://localhost:4000`, checks HTTP health,
and restarts an exited container unless it was deliberately stopped. A Docker
health status alone does not restart a hung process.

Run deterministic checks locally:

```bash
python -m pip install -r scripts/site_doctor/requirements.txt -r scripts/requirements-linkedin-sync.txt
npm ci --prefix scripts/site_doctor
node scripts/site_doctor/test_visual.mjs
bundle exec jekyll build
python scripts/site_doctor/doctor.py --check --strict --only data contrast alignment asset --no-visual
```

The rendered CI audit runs against desktop and mobile sizes in both light and
dark themes, checks real motion before stabilizing screenshots, exercises
filters and dialogs, and checks reduced-motion behavior. Reports and screenshots
are retained in Actions artifacts. Scraping cannot guarantee that third-party
sites will remain available or permit anonymous access; blocked responses are
reported without replacing known-good data with empty results.

## GitHub Showcase Automation

The GitHub showcase data is generated automatically rather than maintained by hand.

- Source metadata for curated repositories lives in `scripts/github_showcase_source.json`
- Generated site data is written to `_data/github.yml`
- Refresh locally with `python3 scripts/sync_github_showcase.py`
- Scheduled refresh runs via `.github/workflows/sync_github_showcase.yml`
- The homepage reads the same file: `index.html` inlines its repository
  counts, language mix and recent pushes at build time (`window.SITE_LIVE`),
  falling back to the hand-authored values in `assets/cosmic/data.js`

## Live profile data on the homepage

Changes made on the profiles below reach the site without editing it. Each
bot commits only validated, changed data, and the Pages workflow rebuilds when
any of them finishes (`workflow_run`, since pushes made with `GITHUB_TOKEN`
trigger nothing on their own).

| Source | Workflow (schedule) | Data file | Shown on the homepage |
| --- | --- | --- | --- |
| GitHub | `sync_github_showcase.yml` (every 6 h) | `_data/github.yml` | Repository counts, language mix, recently pushed |
| ORCID | `sync_research_profiles.yml` (daily) | `_data/research_profiles.json` | "In the pipeline" list and its count in the Research title |
| Google Scholar | `sync_research_profiles.yml` (daily) | `_data/research_profiles.json` | Citations, h-index, i10-index; "Cited by" on each paper |
| LinkedIn | `sync_linkedin_profile.yml` (every 5 days) | `_data/linkedin_*`, `assets/cosmic/linkedin.generated.js` | Canonical profile link; the snapshot renders on the classic pages |

`scripts/sync_research_profiles.py` reads ORCID's official public API. Google
Scholar has no API, so the script makes one request per run for the public
profile page, which Scholar's robots.txt allows (`Allow: /citations?user=`);
pagination is disallowed there and never requested. If a source errors,
returns a bot-check page or changes its markup, the last validated snapshot
is kept and the run reports the source as `blocked` or `error` in its summary.
The script never retries around bot detection. Parser regression tests live
in `scripts/tests/` and run in both the sync and the Pages workflows.

Pushing changes to files under `.github/workflows/` needs a token with the
`workflow` scope (`gh auth refresh -h github.com -s workflow`).

## LinkedIn Portfolio Sync

The LinkedIn integration is machine-managed and intentionally conservative.

- Target profile URL resolves from `_config.yml` `author.linkedin` unless `--profile-url` is passed.
- Public-profile fetch, parse, and schema validation run through `scripts/sync_linkedin_content.py`.
- If `scripts/linkedin_seed.yml` is present, the sync command can promote that curated seed into the first successful validated snapshot when live public fetches are blocked.
- Generated site data is written to `_data/linkedin_profile.yml`, `_data/linkedin_experience.yml`, `_data/linkedin_featured.yml`, `_data/linkedin_updates.yml`, `_data/linkedin_sync_meta.yml`, and `_data/linkedin_snapshot.json`.
- The animated homepage consumes `assets/cosmic/linkedin.generated.js` (for the canonical profile link), which is generated from the same validated snapshot and loaded through a no-cache script loader before the React app mounts.
- Existing generated data is preserved when LinkedIn returns a blocked or unavailable response such as HTTP `999`, an auth wall, a short response, or suspiciously empty content.
- Once a real public snapshot succeeds, blocked fetches stop overwriting it with the curated seed; the seed is only there to establish and maintain the first validated fallback path.

Current site surfaces consuming LinkedIn-derived data:

- `_pages/about.md` loads `_includes/linkedin-sync-classic.html` for the classic/about view.
- `_pages/cv.md` loads `_includes/linkedin-sync-cv.html` for the CV page.
- `index.html` loads `assets/cosmic/linkedin.generated.js`, and `assets/cosmic/app.jsx` only renders the LinkedIn section when the validated sync status is `ok`.

Generated files:

- `_data/linkedin_profile.yml`
- `_data/linkedin_experience.yml`
- `_data/linkedin_featured.yml`
- `_data/linkedin_updates.yml`
- `_data/linkedin_sync_meta.yml`
- `_data/linkedin_snapshot.json`
- `assets/cosmic/linkedin.generated.js`

Curated fallback seed:

- `scripts/linkedin_seed.yml`

Refresh locally:

```bash
python3 -m pip install -r scripts/requirements-linkedin-sync.txt
python3 scripts/sync_linkedin_content.py
python3 scripts/sync_linkedin_content.py --dry-run
python3 scripts/sync_linkedin_content.py --verbose
python3 scripts/sync_linkedin_content.py --no-write
python3 scripts/sync_linkedin_content.py --bootstrap-placeholders
python3 scripts/sync_linkedin_content.py --seed-file scripts/linkedin_seed.yml --dry-run --verbose
python3 scripts/sync_linkedin_content.py --source-file scripts/fixtures/linkedin_public_profile.sample.html --dry-run --verbose
```

Useful flags:

- `--no-write` validates fetch, parse, diff, and schema output without touching generated files.
- `--source-file` lets you parse a saved HTML or JSON response for offline testing.
- `--seed-file` points to a curated YAML or JSON seed used only when live public fetches cannot produce the first successful validated snapshot.
- `--bootstrap-placeholders` writes the machine-managed files once so templates and the homepage script can load safely before the first successful live sync.

Layout-safety protections:

- LinkedIn content is normalized into a strict internal schema before templates read it.
- Generated preview fields are capped (`headline_short`, `about_short`, `description_short`, `summary_short`) so long public text cannot blow out cards or headings.
- Reusable card styles clamp preview text, enable `overflow-wrap:anywhere`, and keep grids stable even when item counts vary.
- The Jekyll includes and the animated homepage gate rendering on `linkedin_sync_meta.sync_status == ok`, so blocked or partial data never creates malformed UI.
- The GitHub Actions workflow runs `bundle exec jekyll build` before any commit, so invalid generated data never lands if the site stops building.

Fail-safe behavior:

- Fetch failures keep the current machine-managed files unchanged.
- Parse or schema-validation failures keep the current machine-managed files unchanged.
- Suspiciously empty responses are rejected when they collapse too far relative to the previous validated snapshot.
- If no validated public snapshot exists yet, the workflow can fall back to `scripts/linkedin_seed.yml` so the LinkedIn section stays populated without trusting blocked public responses.
- Whitespace-only or equivalent normalized content changes do not produce a commit.
- The workflow commits only generated LinkedIn files, and only after a successful Jekyll build.

Automation details:

- Scheduled refresh runs every five days via `.github/workflows/sync_linkedin_profile.yml`.
- The workflow only commits generated LinkedIn files after `bundle exec jekyll build` succeeds.
- There is no push trigger, so the workflow cannot create a commit loop.
- Disable the automation by turning off the `Sync LinkedIn Profile` workflow in the GitHub Actions UI or by removing the schedule from `.github/workflows/sync_linkedin_profile.yml`.

## Weekly ESD Portfolio Sync

The ESD portfolio sync is machine-managed and only promotes publicly safe, generalized bullets into the **Data Scientist II** role at the Institute for Mind and Brain, University of South Carolina — the role the weekly lab agenda describes.

- The orchestrator lives in `scripts/sync_esd_portfolio.py`.
- Supporting modules live under `scripts/portfolio_sync/`.
- The committed state manifest lives at `scripts/portfolio_sync/state_manifest.json`.
- The frontend overlay is generated into `assets/cosmic/portfolio-sync.generated.js`.
- Backend role updates are written symmetrically into `_data/cv_site.yml`, `_data/cv.yml`, and `_data/cv.json`.
- Validation runs through `scripts/validate_esd_portfolio_sync.py` and blocks any commit when generated text fails redaction checks or the site stops building.
- Scheduled automation runs via `.github/workflows/sync_esd_portfolio.yml`.

### Retargeting the sync to a different role

`TARGET_ROLE_MATCH` in `scripts/portfolio_sync/config.py` is the single source of truth. Its three entries must match the role verbatim in `_data/cv_site.yml` + `_data/cv.yml` (`organization` / `role`), `_data/cv.json` (`company` / `position`), and `assets/cosmic/data.js` (`org` / `role`). The React overlay joins on the `(org, role)` pair, so a mismatch there would silently drop every generated bullet — `validate_cosmic_merge_key()` fails the run instead.

### Why the writers are line-targeted

The sync owns exactly one key per file (`generated_bullets` / `generatedHighlights`). `scripts/portfolio_sync/surgical_edit.py` splices that key in place instead of re-serializing the document, because a full YAML/JSON round-trip rewrites every unrelated line — reflowing long strings, dropping blank-line grouping, expanding inline arrays — which turns a two-line content change into a ~440-line diff and makes the weekly pull request unreviewable. Hand-maintained formatting in the CV data files therefore survives every run.

Required GitHub secrets and variables:

- `ESD_PORTFOLIO_GITHUB_TOKEN`: read-only token scoped to the two private evidence repositories.
- `ESD_LAB_SLACK_BOT_TOKEN`: read-only Slack bot token.
- `ESD_LAB_SLACK_MCP_COMMAND` or `ESD_LAB_SLACK_MCP_URL`: how GitHub Actions should reach the Slack MCP server.
- `ESD_LAB_SLACK_MCP_TOOL`: MCP tool name for reading the weekly agenda canvas.
- `ESD_LAB_SLACK_MCP_TOOL_ARGS_JSON`: optional JSON arguments merged into the Slack MCP tool call.
- `ESD_LAB_SLACK_CANVAS_ID`: optional explicit canvas identifier when the MCP tool expects one.

Refresh locally:

```bash
python3 -m pip install -r scripts/requirements-portfolio-sync.txt
python3 scripts/sync_esd_portfolio.py --dry-run --verbose --agenda-source-file path/to/agenda.md
python3 scripts/validate_esd_portfolio_sync.py
```

## Contact & Connect

- 📧 **Email**: [namit507@gmail.com](mailto:namit507@gmail.com)
- 🎓 **Google Scholar**: [Profile](https://scholar.google.com/citations?user=7bvTB-sAAAAJ&hl=en)
- 🔬 **ORCID**: [0009-0005-7920-8350](https://orcid.org/0009-0005-7920-8350)
- 💼 **LinkedIn**: [namit-shrivastava-baab47204](https://www.linkedin.com/in/namit-shrivastava-baab47204)
- 🐙 **GitHub**: [@namo507](https://github.com/namo507)
- 🐦 **X (Twitter)**: [@Namit507](https://twitter.com/Namit507)

## License

This website is based on the [Academic Pages template](https://github.com/academicpages/academicpages.github.io), which is released under the MIT License.

© 2025 Namit Shrivastava. All rights reserved.

---

*Site last updated: December 18, 2025*
