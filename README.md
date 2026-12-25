# Namit Shrivastava · Research and engineering portfolio

[Visit the site](https://namo507.github.io/) · [CV](https://namo507.github.io/cv/) · [Publications](https://namo507.github.io/publications/) · [Projects](https://namo507.github.io/portfolio/) · [GitHub showcase](https://namo507.github.io/github/)

My work spans survey methodology, data science and the design of measurement systems for research. I built this site so a visitor can start with a finding, open the study behind it and follow the work back to the code.

The homepage is a React application with Three.js illustrations. Jekyll publishes the detailed records, including [talks](https://namo507.github.io/talks/), [teaching](https://namo507.github.io/teaching/) and a [Copilot prompt library](https://namo507.github.io/copilot-prompts/). Both views draw on the same project data and carry the visitor's theme choice across pages.

[![Pages build and deployment](https://github.com/namo507/namo507.github.io/actions/workflows/pages.yml/badge.svg)](https://github.com/namo507/namo507.github.io/actions/workflows/pages.yml)

## Follow one update from GitHub to the homepage

A repository changes on GitHub. The next scheduled refresh reads the public metadata, combines it with my [curated project mappings](scripts/github_showcase_source.json) and updates [the GitHub snapshot](_data/github.yml). Jekyll reads that snapshot twice. It builds the [full repository index](_pages/github.md) and embeds a compact summary in [index.html](index.html) as `window.SITE_LIVE`.

```mermaid
flowchart TD
    A["GitHub, ORCID, Scholar and LinkedIn"] --> B["Python refresh and validation"]
    B -->|Valid update| C["Versioned profile snapshots"]
    B -->|Unavailable source| D["Retain last validated values"]
    D --> C
    E["Project records and authored content"] --> F["Jekyll build"]
    C --> F
    G["React and Three.js source"] --> H["esbuild bundles"]
    H --> F
    F --> I["Check routes, data and rendered pages"]
    I --> J["GitHub Pages"]
```

The [React app](assets/cosmic/app.jsx) merges the summary with [authored content](assets/cosmic/data.js). Visitors get repository counts, the language mix and recent activity without making their own requests to GitHub. The full showcase includes a refresh timestamp so readers can judge how current the snapshot is.

## Two design decisions

**One renderer for the section illustrations.** The [scene manager](assets/cosmic/explainers-3d.js) draws each visible illustration into a separate rectangle on one WebGL canvas. It clips drawing to the section's bounds. This keeps the number of WebGL contexts stable as a page grows.

**An opening sequence that can get out of the way.** The [intro](assets/cosmic/intro-3d.js) hands its globe over to the hero, then releases its graphics resources. The [page gate](index.html) normally limits playback to once a week and skips it for reduced motion, data saver and deep links. If startup stalls for 2.6 seconds, the cover yields to the page. Compare [the opening](https://namo507.github.io/?intro=1) with [the direct route](https://namo507.github.io/?intro=0).

## Preview the site

The [CI setup](.github/actions/setup-site/action.yml) uses Ruby 3.3, Bundler 2.4.19, Node.js 24 and Python 3.11. Python supports the checks and refresh scripts. The committed snapshots are sufficient for a local preview.

```sh
git clone https://github.com/namo507/namo507.github.io.git
cd namo507.github.io
bundle install
npm ci
npm run build:cosmic
bundle exec jekyll serve -l -H localhost
```

Open [localhost:4000](http://localhost:4000). For a container preview, run `npm ci && npm run build:cosmic` followed by `docker compose up --build -d --wait` from the checkout.

| To change | Start here |
| --- | --- |
| Homepage copy, featured work and filters | [data.js](assets/cosmic/data.js) supplies the card summaries, findings and project themes. |
| Homepage layout or animation | [app.jsx](assets/cosmic/app.jsx), [styles.css](assets/cosmic/styles.css) and [scene sources](assets/cosmic). Rebuild with `npm run build:cosmic` after JavaScript changes. Update the corresponding `?v=` references in [index.html](index.html) when assets change. |
| Academic records | [Projects](_portfolio), [publications](_publications), [talks](_talks) and [teaching](_teaching) are Jekyll collections. [Navigation](_data/navigation.yml) controls the header. |
| Classic page templates | [Pages](_pages), [layouts](_layouts), [includes](_includes) and [Sass](_sass) define the presentation. Enable math or Mermaid in page front matter where needed. |
| CV and profile data | [CV data](_data/cv_site.yml), [site configuration](_config.yml) and [the CV template](_pages/cv.md). The automation below owns specific generated fields. |

## How the site stays current

| Refresh | Schedule | What reaches the site |
| --- | --- | --- |
| [GitHub](.github/workflows/sync_github_showcase.yml) | Every six hours | Counts, languages, recent pushes and curated links |
| [Research profiles](.github/workflows/sync_research_profiles.yml) | Daily | ORCID works and Google Scholar citation metrics. Each source keeps its last valid values if the next fetch fails. |
| [LinkedIn](.github/workflows/sync_linkedin_profile.yml) | Every five days within the month | Validated profile link for the homepage and a profile snapshot for classic pages |
| [Lab portfolio](.github/workflows/sync_esd_portfolio.yml) | Mondays | Generalized role updates on a review branch after redaction and build checks, when configured |
| [Talk locations](.github/workflows/scrape_talks.yml) | On relevant changes or manual request | Map data for the [talk map](talkmap) |

<details>
<summary>Maintain the profile refresh jobs</summary>

The [research script](scripts/sync_research_profiles.py) reads ORCID's public API and requests the public Scholar profile once. It keeps a per-source status when a response is blocked or fails validation. The [parser tests](scripts/tests) cover snapshot preservation.

The [LinkedIn importer](scripts/sync_linkedin_content.py) validates fields and caps preview lengths. The [curated seed](scripts/linkedin_seed.yml) can establish a first snapshot. Once a live snapshot succeeds, a blocked response leaves it in place. Use the saved fixture to inspect the proposed changes offline.

```sh
python3 -m pip install -r scripts/requirements-linkedin-sync.txt
python3 scripts/sync_linkedin_content.py --source-file scripts/fixtures/linkedin_public_profile.sample.html --dry-run --verbose
```

For a public GitHub refresh, run `python3 scripts/sync_github_showcase.py`. The [generated-file helper](scripts/ci/commit-generated.sh) stages only named paths and checks the build before pushing. Successful scheduled refreshes can start the Pages pipeline through `workflow_run`.

The [weekly lab workflow](scripts/sync_esd_portfolio.py) matches evidence to a role defined in [configuration](scripts/portfolio_sync/config.py). The matching organization and title must agree with each target record. A [targeted writer](scripts/portfolio_sync/surgical_edit.py) changes only the generated bullet fields, preserving the surrounding CV formatting.

This job has separate access requirements. The [workflow](.github/workflows/sync_esd_portfolio.yml) lists the required repository secrets and Slack transport variables. Keep credentials and source material out of the repository. To check existing generated content, run `python3 scripts/validate_esd_portfolio_sync.py`.

</details>

## Checks and publication

The [Pages workflow](.github/workflows/pages.yml) builds a specific revision, runs regression tests, checks the Docker image and audits the rendered site. [Site Doctor](scripts/site_doctor/README.md) checks project data, assets, links, contrast and alignment. Its browser tests exercise mobile and desktop views, both themes, keyboard controls, filters, dialogs and reduced motion.

```sh
python3 -m pip install -r scripts/site_doctor/requirements.txt -r scripts/requirements-linkedin-sync.txt
python3 -m unittest discover -s scripts/tests -v
npm ci --prefix scripts/site_doctor
node scripts/site_doctor/test_visual.mjs
bundle exec jekyll build
python3 scripts/site_doctor/doctor.py --check --strict --only data contrast alignment asset --no-visual
```

For the rendered audit, install Chromium from `scripts/site_doctor` with `npx playwright install chromium`, then run `node scripts/site_doctor/visual_audit.mjs` from the repository root. The [daily health check](.github/workflows/site-health.yml) also verifies any automated stylesheet repairs before committing them.

<details>
<summary>Publish the Cloudflare mirror</summary>

GitHub Pages publishes verified builds from `main`. The [Cloudflare mirror](https://portfolio.namit507.workers.dev/) has a separate manual release. Its [configuration override](_config.cloudflare.yml) changes the base URL used for absolute links. The [deploy script](package.json) rebuilds the bundles and Jekyll output, records the revision and publishes the static files to the [configured Worker](cloudflare.config.ts).

From a configured checkout with authorized access, sign in once and deploy when ready to publish.

```sh
npx -y -p node@24 -p cf@1.0.0-rc.1 cf auth login
npm run deploy
python3 scripts/ci/check_http.py https://portfolio.namit507.workers.dev
```

</details>

## Credits and contact

Built on [Academic Pages](https://github.com/academicpages/academicpages.github.io) and Minimal Mistakes. See the [MIT license](LICENSE) and Michael Rose's original copyright notice. Portfolio content © 2025 Namit Shrivastava. All rights reserved.

[Google Scholar](https://scholar.google.com/citations?user=7bvTB-sAAAAJ&hl=en) · [ORCID](https://orcid.org/0009-0005-7920-8350) · [LinkedIn](https://www.linkedin.com/in/namit-shrivastava-baab47204/) · [GitHub](https://github.com/namo507) · [X](https://twitter.com/Namit507)
