# Open-source qualification dashboard

Automated, evidence-based snapshot for **[saftman](https://github.com/saftman)**. It compares public account data with the current [Claude for Open Source program page](https://claude.com/contact-sales/claude-for-oss) and [Terms and Conditions](https://www.anthropic.com/claude-for-oss-terms).

[![Refresh qualification data](https://github.com/saftman/open-source-qualification/actions/workflows/update.yml/badge.svg)](https://github.com/saftman/open-source-qualification/actions/workflows/update.yml)

> **Generated:** 2027-01-02T12:21:09.100Z · [Detailed report](report.md) · [Methodology](methodology.md) · [Raw snapshot](data/account.json)

[![maintainer routes verified](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fqualification.json)](#claude-for-open-source-checks) [![OSI-licensed projects](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fosi-projects.json)](#maintained-projects) [![GitHub account age](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Faccount-age.json)](#general-requirements) [![external merged PRs in 12 months](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fexternal-merged-prs-12mo.json)](#claude-for-open-source-checks) [![external contributors](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fexternal-contributors.json)](#maintained-projects) [![GitHub dependents](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fdependents.json)](#additional-metrics) [![verified monthly downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsaftman%2Fopen-source-qualification%2Fmain%2Fdata%2Fshields%2Fdownloads.json)](#package-registry-checks)

## Current assessment

No numeric threshold route is verified by public data. The program is discretionary; the Ecosystem Impact Track and general manual requirements need review before applying.

**No automatic route is a guarantee.** Anthropic reviews applications in context and in its sole discretion. The discretionary Ecosystem Impact Track and manual general requirements are listed below.

**Public snapshot:** 56 public repositories (15 source · 41 forks) · 6 stars · 14 unique contributors · 13 external contributors · 35 external merged PRs in source repositories (all time) · 24 merged PRs authored in external repositories (12 months) · 17 dependent repos / 1 dependent package(s) · 0 verified monthly downloads.

## Claude for Open Source checks

Official rules checked: **2027-01-02** · [Program page](https://claude.com/contact-sales/claude-for-oss) · [Terms](https://www.anthropic.com/claude-for-oss-terms) · Application form: [https://claude.com/open-source-max](https://claude.com/open-source-max).

### Track criteria (at least one)

| Criterion | Threshold | Current public evidence | Status | Source |
| --- | --- | --- | --- | --- |
| Maintainer: dependent projects or packages | 500 dependent repositories OR 100 dependent packages | 17 dependent repositories; 1 dependent package | ❌ Not met | [source](https://github.com/saftman/streamkit/network/dependents) |
| Maintainer: package downloads | 200,000 or more combined monthly downloads across public package registries | 0 verified monthly downloads from owned published packages | ❌ Not met | [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#6-package-registry-checks-and-downloads), [source](https://github.com/saftman/open-source-qualification/blob/main/methodology.md#package-publishing-and-monthly-downloads) |
| Maintainer: recognized foundation or language project | Listed committer or maintainer on a recognized foundation or language project | No public-API verification; requires manual evidence | ❓ Not verified | [source](https://www.anthropic.com/claude-for-oss-terms) |
| Maintainer: merged pull requests in external repositories | 100 or more authored pull requests merged into public repositories you do not own in the last 12 months | 24 merged external pull requests in the last 12 months | ❌ Not met | [source](https://github.com/search?q=is%3Apr%20is%3Amerged%20author%3Asaftman%20-user%3Asaftman%20merged%3A%3E%3D2026-01-02&type=pullrequests) |
| Maintainer: external contributors on one repository | 20 or more unique external contributors with merged pull requests in one repository in the last 12 months | Largest maintained repository: 12 unique external contributors with merged PRs in 12 months | ❌ Not met | [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#3-maintained-source-repositories) |
| Maintainer: OpenSSF criticality score | OpenSSF criticality score of 0.4 or higher for a maintained repository | No maintained repository appears in the official OpenSSF Criticality dataset snapshot | ❓ Not verified | [source](https://github.com/ossf/criticality_score/tree/main/data) |
| Ecosystem Impact Track (discretionary) | No numeric threshold; explain the project’s ecosystem significance in the application | Requires a written explanation and discretionary review | 📝 Manual / discretionary | [source](https://www.anthropic.com/claude-for-oss-terms), [source](https://claude.com/contact-sales/claude-for-oss) |

### General requirements (all required)

| Requirement | Current public evidence | Status | Source |
| --- | --- | --- | --- |
| Natural person, age of majority, legal residence, not subject to restrictions | Cannot be verified from public APIs; manual attestation required | ❓ Not verified | [source](https://www.anthropic.com/claude-for-oss-terms) |
| GitHub account in good standing and at least two years old | Account created 2021-03-04T11:30:29Z (5.83 years); good standing requires manual verification | ✅ Age met; good standing manual | [source](https://api.github.com/users/saftman) |
| Public open-source activity in the last 90 days | 203 qualifying public event(s) in the last 90 days | ✅ Met | [source](https://api.github.com/users/saftman/events/public) |
| Maintain or contribute to a project with an OSI-approved license | 7 maintained source repositories with a verified OSI-approved license | ✅ Met | [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#3-maintained-source-repositories) |
| Not an Anthropic employee, contractor, agent or immediate household member | Cannot be verified from public APIs; manual attestation required | ❓ Not verified | [source](https://www.anthropic.com/claude-for-oss-terms) |

**How to read this:** “Met” means the public data satisfies a threshold. “Not verified” means public data cannot establish it (or the official dataset has no entry). “Manual / discretionary” needs a person to provide evidence. Exact sources and formulas are in [methodology.md](methodology.md) and [report.md](report.md).

## Maintained projects

Source repositories (non-forks). Forks are listed in the [full report](report.md) and excluded from maintained-project metrics because their upstream history belongs to other projects.

| Repository | Stars | Unique contributors | External contributors | External merged PRs (12 mo) | Releases | License | Community health | Scorecard | Criticality |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| [streamkit](https://github.com/saftman/streamkit) | 3 | 13 | 12 | 33 | 4 | MIT (OSI) | 100% | — | — |
| [saftman](https://github.com/saftman/saftman) | 0 | 1 | 0 | 0 | 0 | — | 28% | — | — |
| [open-source-qualification](https://github.com/saftman/open-source-qualification) | 0 | 1 | 0 | 0 | 0 | MIT (OSI) | 42% | — | — |
| [realfit](https://github.com/saftman/realfit) | 1 | 3 | 2 | 2 | 0 | GPL-3.0 (OSI) | 100% | — | — |
| [irl-toolkit](https://github.com/saftman/irl-toolkit) | 0 | 1 | 0 | 0 | 0 | MIT (OSI) | 42% | — | — |
| [mcrender](https://github.com/saftman/mcrender) | 1 | 1 | 0 | 0 | 1 | GPL-3.0-or-later (OSI) | 57% | — | — |
| [sc5_360](https://github.com/saftman/sc5_360) | 0 | 1 | 0 | 0 | 0 | — | 0% | — | — |
| [transcriber-fakeyou](https://github.com/saftman/transcriber-fakeyou) | 1 | 1 | 0 | 0 | 0 | MIT (OSI) | 28% | — | — |
| [projecta](https://github.com/saftman/projecta) | 0 | 1 | 0 | 0 | 0 | MIT (OSI) | 28% | — | — |
| [mc-server-logger-dc](https://github.com/saftman/mc-server-logger-dc) | 0 | 1 | 0 | 0 | 0 | — | 28% | — | — |
| [realtm](https://github.com/saftman/realtm) | 0 | 1 | 0 | 0 | 0 | — | 14% | — | — |
| [streams](https://github.com/saftman/streams) | 0 | 1 | 0 | 0 | 0 | — | 14% | — | — |
| [ytstreams](https://github.com/saftman/ytstreams) | 0 | 0 | 0 | 0 | 0 | — | 0% | — | — |
| [fake-discord-nitro](https://github.com/saftman/fake-discord-nitro) | 0 | 0 | 0 | 0 | 0 | — | 28% | — | — |
| [DiscordBot](https://github.com/saftman/DiscordBot) | 0 | 0 | 0 | 0 | 0 | — | 0% | — | — |

- Releases across maintained projects: **5** (110 release-asset downloads, context only)
- Recent default-branch commits (90 days): **212**
- Largest external-contributor base in one repo (12 months): **12** in [streamkit](https://github.com/saftman/streamkit)
- External contributors in source repositories: **13**; unique contributors: **14**

## Package registry checks

Candidate packages come from repository manifests. A package is counted only if the registry metadata links back to the matching `saftman` repository. Same-name projects owned by others are excluded.

| Repository | Registry | Package | Status | Monthly downloads | Note |
| --- | --- | --- | --- | ---: | --- |
| streamkit | PyPI | `streamkit` | name_collision | — | A same-name PyPI project exists, but its metadata does not link to the matching saftman repository. Excluded from downloads. |
| open-source-qualification | npm | `saftman-open-source-qualification` | not_published_private | — | Manifest declares the package private or publish=false; no public registry download metric. |
| realfit | Google Play / APK | `—` | not_a_registry_package | — | Android application; no public package-registry download metric. |
| irl-toolkit | PyPI | `irl-toolkit` | not_published | — | No PyPI project with this name was found; not published on PyPI. |
| mcrender | crates.io | `realtm-launcher` | not_published_private | — | Manifest declares the package private or publish=false; no public registry download metric. |
| mcrender | npm | `realtm-render-studio` | not_published_private | — | Manifest declares the package private or publish=false; no public registry download metric. |
| projecta | PyPI | `rvc-beta` | not_published | — | No PyPI project with this name was found; not published on PyPI. |

**Verified monthly downloads across owned published packages:** 0 (threshold: 200,000).

## Additional metrics

- **OpenSSF Criticality Score:** no maintained repository appears in the official snapshot `20250725_all.json.gz` · [Dataset archive](https://github.com/ossf/criticality_score/tree/main/data) · checked 2027-01-02. An absent entry is not a score of 0.
- **OpenSSF Scorecard:** No published official Scorecard result was found for any of the 15 maintained repositories; each official API lookup returned HTTP 404 at collection time. Official API: `https://api.securityscorecards.dev/projects/github.com/saftman/{repo}`.
- **deps.dev:** None of the 15 maintained repositories was indexed on deps.dev; each official API lookup returned HTTP 404 at collection time. Official API: `https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2F{repo}`.
- **Libraries.io:** unavailable because no API key is configured; no data was scraped or estimated.
- **CHAOSS-style derived indicators:** bus factor at 50%, 90-day commits, release counts and GitHub community health. These are derived formulas documented in [methodology.md](methodology.md), not an official CHAOSS score.
- **GitHub contributions:** 88 merged PRs authored on GitHub in total; 24 merged into repositories not owned by `saftman` in the last 12 months. [Search link](https://github.com/search?q=is%3Apr%20is%3Amerged%20author%3Asaftman%20-user%3Asaftman%20merged%3A%3E%3D2026-01-02&type=pullrequests).

## Data quality and limits

- Public data only; no email addresses, private repos, tokens, or private account data are stored.
- Fork repositories are excluded from contributor and qualification totals; full inventory is in [report.md](report.md).
- GitHub dependents counts are approximate by GitHub’s notice. GitHub’s REST dependents endpoint returned 404 for these repositories; the public dependents page is used and listed as the source.
- Public Events API data covers at most 300 events / 90 days. Search totals and API `incomplete_results` flags are preserved in [data/account.json](data/account.json).
- No OpenSSF score, CHAOSS score, download count or dependency count is estimated. Missing data is shown as unavailable or not verified.

## Automation

Daily refresh: **05:23 UTC** in this repository ([workflow](.github/workflows/update.yml)) and **05:47 UTC** for the profile section in `saftman/saftman`; both support manual dispatch. The workflow runs tests first, uses only the GitHub-provided token and free public APIs, and commits changed data and Markdown. See [methodology.md](methodology.md#automation) for rate-limit and source details.
