# Methodology

This dashboard collects public evidence and compares it with the current official [Claude for Open Source program page](https://claude.com/contact-sales/claude-for-oss) and [Terms and Conditions](https://www.anthropic.com/claude-for-oss-terms), checked on the generation date shown in [data/summary.json](data/summary.json). Nothing in this repository is an official Anthropic evaluation, and meeting a threshold does not guarantee acceptance.

## Official requirements used

The terms define two tracks. Applicants must meet at least one track criterion **and** all general requirements in Section 2.3. Anthropic evaluates applications in context and in its sole discretion.

### Track criteria (Section 2.1 and 2.2)

| Track | Criterion | Threshold |
| --- | --- | --- |
| Maintainer | Dependent projects | 500 or more dependent repositories in aggregate, **or** 100 or more dependent packages |
| Maintainer | Package downloads | 200,000 or more combined monthly downloads across public package registries |
| Maintainer | Foundation or language project | Listed committer or maintainer of a recognized foundation or language project |
| Maintainer | External merged pull requests | 100 or more authored PRs merged into public repositories you do not own in the last 12 months |
| Maintainer | Community builders | A repository you maintain had 20 or more unique external contributors with merged PRs in the last 12 months |
| Maintainer | Critical infrastructure | A repository you maintain has an OpenSSF criticality score of 0.4 or higher |
| Ecosystem Impact | Discretionary | Maintain or significantly contribute to a project the ecosystem depends on; explain its significance in the application |

### General requirements (Section 2.3, all required)

- Natural person, at least 18 years old (or age of majority where you live).
- Legal resident of a country or region where Claude.ai is offered; not subject to U.S. export-control or sanctions restrictions.
- Existing GitHub account in good standing and at least two years old.
- Public open-source activity (commits, pull requests, reviews or releases) in the 90 days before applying.
- Maintain or contribute to at least one project under an OSI-approved open-source license.
- Not an employee, contractor, agent, or immediate family/household member of Anthropic or its affiliates.

The official page also invites people who do not fit a threshold to apply under the discretionary Ecosystem Impact Track and explain their project’s significance. Application form: [https://claude.com/open-source-max](https://claude.com/open-source-max). The program has a recipient cap and can close or change at any time; see the official terms.

## Data collection and formulas

All data is public or accessible with the workflow’s GitHub token. The updater uses the GitHub REST API, GitHub public repository pages, public package registries, and official OpenSSF endpoints. No private account data, email addresses, API keys or secrets are stored in the repository.

### Repository inventory and scope

- Scope: all public repositories owned by `saftman`, fetched from `GET /users/saftman/repos?type=owner` with pagination (public data; works with the GitHub Actions installation token and public access).
- **Source repositories**: public repositories that are not forks. They are used for contributor, pull request, release, license, dependents and package checks.
- **Fork repositories**: included in the inventory for transparency, but excluded from qualification totals. Upstream contributors and upstream history are not treated as contributions to `saftman`-maintained projects.
- Empty, archived or unavailable repository endpoints are recorded as unavailable rather than silently counted as zero where the API does not return a value.

### External contributors and unique contributors

- Source: `GET /repos/saftman/{repo}/contributors?anon=1&per_page=100`, paginated, for each source repository.
- Bot accounts (`login` ending in `[bot]` or API type `Bot`) are excluded from human counts. GitHub anonymous commit entries are reported separately.
- `external_contributors` = identified, non-bot contributor logins other than `saftman`, unique per repository and deduplicated across repositories for the account total.
- `unique_contributors` = identified, non-bot contributor logins (including `saftman`).
- These are repository default-branch contributor statistics from GitHub; they can lag or omit contribution types GitHub does not attribute through this endpoint.

### Merged pull requests from external contributors

- Source: `GET /repos/saftman/{repo}/pulls?state=closed&per_page=100`, paginated, for each source repository.
- A PR counts only when `merged_at` is non-null. Bots and `saftman` are excluded from external counts.
- The 12-month window uses the UTC generation time minus 365 days against `merged_at`. The per-repository community-builder metric counts unique external PR authors in that window.
- Lists of external merged PRs in the report are limited to the collected source repositories; PRs in forks or external repositories are not included in these per-repository counts.

### Authored contributions in external repositories

- Source: GitHub Search API query `is:pr is:merged author:saftman -user:saftman`, plus `merged:>=YYYY-MM-DD` for the 12-month count.
- `-user:saftman` excludes repositories owned by the applicant, matching the terms (“repositories you do not own”).
- Search API totals and `incomplete_results` are recorded with the query URL. The report lists the collected merged PRs.
- All-time and 12-month authored merged PR counts are also shown as GitHub contribution statistics.

### Dependent repositories and packages

- Source: official public GitHub Dependency Graph page `https://github.com/saftman/{repo}/network/dependents` for each source repository.
- The page’s visible repository and package counts are parsed. GitHub labels these counts as approximate and says they may not match the displayed list.
- The REST dependents endpoint returned HTTP 404 for these repositories during collection; that is recorded as a limitation and the public dependents page is used instead.
- Totals sum the parsed per-repository counts. Unavailable pages are listed separately and never replaced with invented values.
- Package-registry dependents are not estimated; no third-party score is substituted.

### Package publishing and monthly downloads

- Manifests discovered from each source repository tree (`pyproject.toml`, `package.json`, `Cargo.toml`, `build.gradle.kts`, `go.mod`) identify candidate packages. Private or unpublished candidates are marked and not counted.
- For public candidates, the updater queries the registry and verifies ownership by checking that registry metadata links to `github.com/saftman/{repo}`. A same-name project owned by someone else is marked as a name collision and excluded.
- npm monthly downloads: official npm downloads API `https://api.npmjs.org/downloads/point/last-month/{package}`.
- PyPI monthly downloads: PyPI does not provide a download-count API; for an owned PyPI package the updater queries `https://pypistats.org/api/packages/{package}/recent`, which derives `last_month` from the public PyPI download dataset. The source URL and value are stored with the package record.
- crates.io downloads, if an owned crate is found, use the public crates.io API; its API exposes total downloads, so a missing monthly figure is marked unavailable and not added to the monthly total.
- Only verified monthly downloads from owned published packages are summed. Registry check failures make the download result “not verified” rather than zero.
- GitHub release-asset downloads are reported separately as project activity; they are not package-registry downloads and are not counted toward the 200,000 monthly-download threshold.

### Releases and repository activity

- Source: `GET /repos/saftman/{repo}/releases`, paginated, excluding drafts. Latest release is selected by `published_at`; prereleases are labelled. Asset download counts are summed as context only.
- Recent commits in the last 90 days: `GET /repos/saftman/{repo}/commits?since=<90 days ago>&per_page=1`; the `Link` last-page number gives the exact default-branch commit count without downloading every commit.
- Repository metadata (stars, forks, language, creation and push timestamps, open issues/PRs, archive state, license) comes from the repository API.
- Community profile data (`GET /repos/saftman/{repo}/community/profile`) reports GitHub’s health percentage and which community files GitHub detects. It is context, not a program requirement.

### GitHub account and 90-day public activity

- Account creation date and public repository count come from `GET /user`. Account age is calculated against UTC generation time; only the two-year age part is automatically verifiable. “Good standing” is not inferable from public APIs.
- Public activity in the last 90 days uses `GET /users/saftman/events/public?per_page=100`, up to three pages (GitHub caps this feed at 300 events / 90 days). Qualifying event types are `PushEvent`, `PullRequestEvent`, `PullRequestReviewEvent` and `ReleaseEvent`. The result proves presence of public activity if at least one qualifying event is found; the feed is not a complete historical commit count.

### OpenSSF Criticality Score

- Official source: the public data directory of `ossf/criticality_score` (`https://github.com/ossf/criticality_score/tree/main/data`), which is now the canonical archive after the hosted Google Cloud dataset was turned down in August 2026.
- The updater checks the latest commit touching `data`, compares it with the previous snapshot commit, and reuses the checked result when unchanged. When it changes, it streams the latest `*_all.json.gz` snapshot and the latest `*_github_urls.csv.gz` list and looks for exact `https://github.com/saftman/...` repository URLs.
- Only the official `default_score` value and metadata from a matching record are stored. Absence from the snapshot is reported as **not listed**, not as score 0. No locally approximated criticality score is used for qualification.

### OpenSSF Scorecard and deps.dev

- Scorecard: `GET https://api.securityscorecards.dev/projects/github.com/saftman/{repo}`. HTTP 404 means no published result was found at collection time; it is displayed as “no published result”, not as a score of 0. Scores are shown only when the official API returns them.
- deps.dev: `GET https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2F{repo}`. HTTP 404 means the project is not indexed there; no substitution is made.

### Libraries.io

- Libraries.io requires an API key. If the optional repository secret `LIBRARIES_IO_API_KEY` is configured, the updater can query `https://libraries.io/api/github/saftman/{repo}`; without it the dashboard records “unavailable (API key not set)” and does not scrape or estimate Libraries.io data. Keys are never written to data files or logs.

### CHAOSS-style derived indicators

The dashboard shows derived community-health indicators, not an official CHAOSS score:

- **Bus factor at 50%** = smallest number of top human contributors whose cumulative commits reach at least 50% of identified contributor commits (GitHub contributors API data).
- **Recent commits (90 days)** and **releases (12 months)** show activity.
- **Community health percentage** and detected files come from GitHub’s community profile API.
- **Stars, forks and open issues/PRs** show adoption and maintenance load.

### Qualification evaluation

Each track and general requirement is evaluated with the exact threshold from the official terms. Status meanings:

- **Met**: the observed public data satisfies the threshold.
- **Not met**: the observed public data is below the numeric threshold.
- **Not verified**: the official data needed is absent, unavailable, or the criterion requires manual attestation.
- **Manual / discretionary**: no numeric threshold; a person must provide evidence or a written explanation.

The overall result lists the verified threshold routes. “No numeric threshold route is verified” does not mean ineligible: the program is discretionary, and the Ecosystem Impact Track and manual general criteria are outside automated verification.

## Limitations

- This is an independent evidence dashboard, not an Anthropic determination. Anthropic can discount trivial, duplicative, automated or manipulated activity and makes the final decision in its sole discretion.
- Forks are excluded from maintained-project metrics. Private repositories and private contributions are not inspected.
- Public APIs can lag, cap pagination, or change shape. The workflow records unavailable values and errors rather than filling gaps.
- GitHub Dependents counts are approximate by GitHub’s own notice. Downloads depend on registry availability and ownership verification. OpenSSF Scorecard/deps.dev coverage is limited to what those services publish.
- Profile section updates happen in the separate `saftman/saftman` repository workflow, which fetches the generated section from this repository; public GitHub raw content must be available.

## Automation

- `saftman/open-source-qualification`: daily workflow at 05:23 UTC and manual dispatch; runs tests, collects data, regenerates this methodology, `README.md`, `report.md`, `data/*.json` and Shields badge JSON, then commits changes with the workflow token.
- `saftman/saftman`: daily workflow at 05:47 UTC and manual dispatch; fetches `data/profile-section.md` and replaces only the marked section in the profile README, preserving all other content.
- No paid hosting, external database, analytics or secrets are required. `GITHUB_TOKEN` is provided by GitHub Actions; `LIBRARIES_IO_API_KEY` is optional.
