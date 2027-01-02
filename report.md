# Detailed open-source qualification report

**Generated:** 2027-01-02T12:21:09.100Z · **Account:** [saftman](https://github.com/saftman) · [Dashboard](README.md) · [Methodology](methodology.md) · [Raw snapshot](data/account.json)

Official rules: [Claude for Open Source program page](https://claude.com/contact-sales/claude-for-oss) · [Terms and Conditions](https://www.anthropic.com/claude-for-oss-terms) (checked 2027-01-02). This report is evidence, not an Anthropic decision.

## 1. Executive summary

No numeric threshold route is verified by public data. The program is discretionary; the Ecosystem Impact Track and general manual requirements need review before applying.

- Public repositories: **56** (15 source, 41 forks; 0 archived)
- Unique contributors in source repositories: **14**; external: **13**
- External merged PRs in source repositories: **35** all-time, **35** in the last 12 months
- Merged PRs authored by `saftman` in external repositories: **24** in the last 12 months (24 all-time)
- Largest external contributor group on one repository in the last 12 months: **12** (streamkit)
- GitHub dependents: **17** repositories, **1** packages (approximate GitHub page counts)
- Verified owned package downloads: **0** monthly; **0** owned published package(s) found
- GitHub account created: **2021-03-04** (5.83 years) · qualifying public events in last 90 days: **203**
- OSI-licensed maintained source repositories: **7**

## 2. Official checklist

### Track criteria (at least one)

| Criterion | Threshold | Current evidence | Status | Notes and exact source |
| --- | --- | --- | --- | --- |
| Maintainer: dependent projects or packages | 500 dependent repositories OR 100 dependent packages | 17 dependent repositories; 1 dependent package | ❌ Not met |  [source](https://github.com/saftman/streamkit/network/dependents) |
| Maintainer: package downloads | 200,000 or more combined monthly downloads across public package registries | 0 verified monthly downloads from owned published packages | ❌ Not met |  [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#6-package-registry-checks-and-downloads), [source](https://github.com/saftman/open-source-qualification/blob/main/methodology.md#package-publishing-and-monthly-downloads) |
| Maintainer: recognized foundation or language project | Listed committer or maintainer on a recognized foundation or language project | No public-API verification; requires manual evidence | ❓ Not verified | Examples in the official terms include CPython, Rust team, Node.js TSC, Apache PMC, CNCF, Kubernetes, Linux kernel, Django and Rails. [source](https://www.anthropic.com/claude-for-oss-terms) |
| Maintainer: merged pull requests in external repositories | 100 or more authored pull requests merged into public repositories you do not own in the last 12 months | 24 merged external pull requests in the last 12 months | ❌ Not met |  [source](https://github.com/search?q=is%3Apr%20is%3Amerged%20author%3Asaftman%20-user%3Asaftman%20merged%3A%3E%3D2026-01-02&type=pullrequests) |
| Maintainer: external contributors on one repository | 20 or more unique external contributors with merged pull requests in one repository in the last 12 months | Largest maintained repository: 12 unique external contributors with merged PRs in 12 months | ❌ Not met |  [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#3-maintained-source-repositories) |
| Maintainer: OpenSSF criticality score | OpenSSF criticality score of 0.4 or higher for a maintained repository | No maintained repository appears in the official OpenSSF Criticality dataset snapshot | ❓ Not verified | An absent entry is not a score of 0. The official project stopped updating its hosted dataset after the July 2025 snapshot; no alternative score is invented. [source](https://github.com/ossf/criticality_score/tree/main/data) |
| Ecosystem Impact Track (discretionary) | No numeric threshold; explain the project’s ecosystem significance in the application | Requires a written explanation and discretionary review | 📝 Manual / discretionary | Anthropic evaluates this track based on factors such as downstream dependents, usage breadth, criticality and the applicant’s role. [source](https://www.anthropic.com/claude-for-oss-terms), [source](https://claude.com/contact-sales/claude-for-oss) |

### General requirements (all required)

| Requirement | Current evidence | Status | Notes and exact source |
| --- | --- | --- | --- |
| Natural person, age of majority, legal residence, not subject to restrictions | Cannot be verified from public APIs; manual attestation required | ❓ Not verified |  [source](https://www.anthropic.com/claude-for-oss-terms) |
| GitHub account in good standing and at least two years old | Account created 2021-03-04T11:30:29Z (5.83 years); good standing requires manual verification | ✅ Age met; good standing manual | Only the public account creation date is automatically verified. [source](https://api.github.com/users/saftman) |
| Public open-source activity in the last 90 days | 203 qualifying public event(s) in the last 90 days | ✅ Met |  [source](https://api.github.com/users/saftman/events/public) |
| Maintain or contribute to a project with an OSI-approved license | 7 maintained source repositories with a verified OSI-approved license | ✅ Met |  [source](https://github.com/saftman/open-source-qualification/blob/main/report.md#3-maintained-source-repositories) |
| Not an Anthropic employee, contractor, agent or immediate household member | Cannot be verified from public APIs; manual attestation required | ❓ Not verified |  [source](https://www.anthropic.com/claude-for-oss-terms) |

### Alternative evidence and manual next steps

No numeric threshold route is verified by public data yet. The [program page](https://claude.com/contact-sales/claude-for-oss) invites applicants who do not fit a threshold to apply under the discretionary Ecosystem Impact Track and explain why their project matters. The [terms](https://www.anthropic.com/claude-for-oss-terms) list dependents, usage breadth, criticality and the applicant’s role as review factors. This dashboard records those public signals, but the explanation must be written by the applicant and eligibility is not guaranteed.

Manual evidence still needed: natural person/age/residence/export restrictions; GitHub good standing; Anthropic employment/household relationship; foundation/language-project maintainer status if claiming that route.

## 3. Maintained source repositories

All public non-fork repositories. Forks are excluded from qualification metrics.

| Repository | Type | Stars | Forks | Language | License | Last push | Releases | Commits 90d | Unique contrib. | External contrib. | Ext. merged PRs all / 12mo | Dependents repos / pkg | Health | Bus factor | Scorecard | deps.dev | Criticality |
| --- | --- | ---: | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| [streamkit](https://github.com/saftman/streamkit) | source | 3 | 16 | Python | MIT (OSI) | 2027-01-02 | 4 | 172 | 13 | 12 | 33 / 33 | 17 / 1 | 100% | 1 | no_published_result | not_indexed | not_listed |
| [saftman](https://github.com/saftman/saftman) | source | 0 | 0 | JavaScript | — | 2027-01-01 | 0 | 13 | 1 | 0 | 0 / 0 | 0 / 0 | 28% | 1 | no_published_result | not_indexed | not_listed |
| [open-source-qualification](https://github.com/saftman/open-source-qualification) | source | 0 | 0 | JavaScript | MIT (OSI) | 2027-01-01 | 0 | 10 | 1 | 0 | 0 / 0 | 0 / 0 | 42% | 1 | no_published_result | not_indexed | not_listed |
| [realfit](https://github.com/saftman/realfit) | source | 1 | 2 | Kotlin | GPL-3.0 (OSI) | 2027-01-01 | 0 | 11 | 3 | 2 | 2 / 2 | 0 / 0 | 100% | 1 | no_published_result | not_indexed | not_listed |
| [irl-toolkit](https://github.com/saftman/irl-toolkit) | source | 0 | 0 | Python | MIT (OSI) | 2026-12-25 | 0 | 4 | 1 | 0 | 0 / 0 | 0 / 0 | 42% | 1 | no_published_result | not_indexed | not_listed |
| [mcrender](https://github.com/saftman/mcrender) | source | 1 | 0 | TypeScript | GPL-3.0-or-later (OSI) | 2026-12-13 | 1 | 2 | 1 | 0 | 0 / 0 | 0 / 0 | 57% | 1 | no_published_result | not_indexed | not_listed |
| [sc5_360](https://github.com/saftman/sc5_360) | source | 0 | 0 | HTML | — | 2025-02-15 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 0% | 1 | no_published_result | not_indexed | not_listed |
| [transcriber-fakeyou](https://github.com/saftman/transcriber-fakeyou) | source | 1 | 0 | Python | MIT (OSI) | 2023-10-25 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 28% | 1 | no_published_result | not_indexed | not_listed |
| [projecta](https://github.com/saftman/projecta) | source | 0 | 0 | Python | MIT (OSI) | 2023-09-11 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 28% | 1 | no_published_result | not_indexed | not_listed |
| [mc-server-logger-dc](https://github.com/saftman/mc-server-logger-dc) | source | 0 | 0 | Python | — | 2023-06-30 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 28% | 1 | no_published_result | not_indexed | not_listed |
| [realtm](https://github.com/saftman/realtm) | source | 0 | 0 | — | — | 2023-06-20 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 14% | 1 | no_published_result | not_indexed | not_listed |
| [streams](https://github.com/saftman/streams) | source | 0 | 0 | Batchfile | — | 2021-11-20 | 0 | 0 | 1 | 0 | 0 / 0 | 0 / 0 | 14% | 1 | no_published_result | not_indexed | not_listed |
| [ytstreams](https://github.com/saftman/ytstreams) | source | 0 | 0 | — | — | 2021-11-20 | 0 | 0 | 0 | 0 | 0 / 0 | — / — | 0% | — | no_published_result | not_indexed | not_listed |
| [fake-discord-nitro](https://github.com/saftman/fake-discord-nitro) | source | 0 | 2 | — | — | 2021-11-08 | 0 | 0 | 0 | 0 | 0 / 0 | 0 / 0 | 28% | — | no_published_result | not_indexed | not_listed |
| [DiscordBot](https://github.com/saftman/DiscordBot) | source | 0 | 0 | — | — | 2021-04-14 | 0 | 0 | 0 | 0 | 0 / 0 | — / — | 0% | — | no_published_result | not_indexed | not_listed |

### Per-repository evidence

### [streamkit](https://github.com/saftman/streamkit)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-25 / 2027-01-02
- **Stars / forks / open issues+PRs:** 3 / 16 / 46
- **License:** MIT (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/streamkit)
- **Contributors:** 13 identified non-bot · 12 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 166 total · 33 external all-time · 33 external in last 12 months (12 unique external authors)
- **Dependents (GitHub page):** 17 repositories / 1 packages · [source](https://github.com/saftman/streamkit/network/dependents)
- **Community profile:** health 100% · files: code_of_conduct, code_of_conduct_file, contributing, license, pull_request_template, readme
- **Recent default-branch commits (90 days):** 172
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/streamkit)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fstreamkit)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**Releases**
- [v1.0.0](https://github.com/saftman/streamkit/releases/tag/v1.0.0) — 2026-12-28, 12 asset(s), 39 asset download(s)
- [v0.3.0-alpha](https://github.com/saftman/streamkit/releases/tag/v0.3.0-alpha) — 2026-12-26 (prerelease), 12 asset(s), 23 asset download(s)
- [v0.1.0-alpha](https://github.com/saftman/streamkit/releases/tag/v0.1.0-alpha) — 2026-12-26 (prerelease), 9 asset(s), 24 asset download(s)
- [v0.2.0-alpha](https://github.com/saftman/streamkit/releases/tag/v0.2.0-alpha) — 2026-12-26 (prerelease), 12 asset(s), 19 asset download(s)

**External merged PRs in last 12 months (up to 12 shown)**
- [#294 fix: improve dashboard text and input border contrast](https://github.com/saftman/streamkit/pull/294) — @diyaahh-18, merged 2027-01-01
- [#280 docs: add parse_ingest API documentation](https://github.com/saftman/streamkit/pull/280) — @parigupta4213-dotcom, merged 2026-12-29
- [#229 docs: add approved Handoff logo assets](https://github.com/saftman/streamkit/pull/229) — @umarcodes, merged 2026-12-28
- [#227 feat: add batch JSON Lines mode to parse and mask](https://github.com/saftman/streamkit/pull/227) — @Djekia, merged 2026-12-28
- [#225 feat: add offline Twitch IRC parser](https://github.com/saftman/streamkit/pull/225) — @Djekia, merged 2026-12-27
- [#223 feat(cli): inspect MediaMTX v3 paths and connections](https://github.com/saftman/streamkit/pull/223) — @elmehdibajji45-lang, merged 2026-12-27
- [#221 feat(setup): prepare isolated portable OBS Studio instance on Windows](https://github.com/saftman/streamkit/pull/221) — @elmehdibajji45-lang, merged 2026-12-27
- [#219 feat(dashboard): connect history page to session records](https://github.com/saftman/streamkit/pull/219) — @ShashankS1011, merged 2026-12-27
- [#217 feat(dashboard): support read-only MediaMTX metrics through a local tunnel](https://github.com/saftman/streamkit/pull/217) — @elmehdibajji45-lang, merged 2026-12-27
- [#194 feat: use empty-state kit in Alerts (Fixes #175)](https://github.com/saftman/streamkit/pull/194) — @diyaahh-18, merged 2026-12-27
- [#193 ci: add first dashboard browser smoke test](https://github.com/saftman/streamkit/pull/193) — @codewithshreyasshetty, merged 2026-12-27
- [#170 feat(cli): add --text-source option to streamkit brb](https://github.com/saftman/streamkit/pull/170) — @elmehdibajji45-lang, merged 2026-12-27

**Package candidates**
- PyPI `streamkit`: name_collision — A same-name PyPI project exists, but its metadata does not link to the matching saftman repository. Excluded from downloads.

### [saftman](https://github.com/saftman/saftman)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-26 / 2027-01-01
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/saftman)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/saftman/network/dependents)
- **Community profile:** health 28% · files: readme
- **Recent default-branch commits (90 days):** 13
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/saftman)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fsaftman)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [open-source-qualification](https://github.com/saftman/open-source-qualification)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-27 / 2027-01-01
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** MIT (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/open-source-qualification)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/open-source-qualification/network/dependents)
- **Community profile:** health 42% · files: license, readme
- **Recent default-branch commits (90 days):** 10
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/open-source-qualification)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fopen-source-qualification)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**Package candidates**
- npm `saftman-open-source-qualification`: not_published_private — Manifest declares the package private or publish=false; no public registry download metric.

### [realfit](https://github.com/saftman/realfit)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-26 / 2027-01-01
- **Stars / forks / open issues+PRs:** 1 / 2 / 18
- **License:** GPL-3.0 (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/realfit)
- **Contributors:** 3 identified non-bot · 2 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 4 total · 2 external all-time · 2 external in last 12 months (2 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/realfit/network/dependents)
- **Community profile:** health 100% · files: code_of_conduct, code_of_conduct_file, contributing, license, pull_request_template, readme
- **Recent default-branch commits (90 days):** 11
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/realfit)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Frealfit)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**External merged PRs in last 12 months (up to 12 shown)**
- [#23 Test the time-weighted GPS speed in workout history](https://github.com/saftman/realfit/pull/23) — @shi1720, merged 2026-12-29
- [#18 docs: explain level thresholds in CONTRIBUTING.md (#16)](https://github.com/saftman/realfit/pull/18) — @Song-d-s, merged 2026-12-26

**Package candidates**
- Google Play / APK `—`: not_a_registry_package — Android application; no public package-registry download metric.

### [irl-toolkit](https://github.com/saftman/irl-toolkit)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-25 / 2026-12-25
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** MIT (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/irl-toolkit)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/irl-toolkit/network/dependents)
- **Community profile:** health 42% · files: license, readme
- **Recent default-branch commits (90 days):** 4
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/irl-toolkit)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Firl-toolkit)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**Package candidates**
- PyPI `irl-toolkit`: not_published — No PyPI project with this name was found; not published on PyPI.

### [mcrender](https://github.com/saftman/mcrender)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2026-12-13 / 2026-12-13
- **Stars / forks / open issues+PRs:** 1 / 0 / 0
- **License:** GPL-3.0-or-later (OSI-approved) · evidence: package_manifest · [repository license metadata](https://github.com/saftman/mcrender)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/mcrender/network/dependents)
- **Community profile:** health 57% · files: contributing, license, readme
- **Recent default-branch commits (90 days):** 2
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/mcrender)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fmcrender)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**Releases**
- [v0.2.1](https://github.com/saftman/mcrender/releases/tag/v0.2.1) — 2026-12-13, 2 asset(s), 5 asset download(s)

**Package candidates**
- crates.io `realtm-launcher`: not_published_private — Manifest declares the package private or publish=false; no public registry download metric.
- npm `realtm-render-studio`: not_published_private — Manifest declares the package private or publish=false; no public registry download metric.

### [sc5_360](https://github.com/saftman/sc5_360)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2025-02-15 / 2025-02-15
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/sc5_360)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/sc5_360/network/dependents)
- **Community profile:** health 0% · files: none detected
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/sc5_360)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fsc5_360)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [transcriber-fakeyou](https://github.com/saftman/transcriber-fakeyou)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2023-06-17 / 2023-10-25
- **Stars / forks / open issues+PRs:** 1 / 0 / 0
- **License:** MIT (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/transcriber-fakeyou)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/transcriber-fakeyou/network/dependents)
- **Community profile:** health 28% · files: license, readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/transcriber-fakeyou)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Ftranscriber-fakeyou)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [projecta](https://github.com/saftman/projecta)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2023-09-11 / 2023-09-11
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** MIT (OSI-approved) · evidence: github_license_api · [repository license metadata](https://github.com/saftman/projecta)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/projecta/network/dependents)
- **Community profile:** health 28% · files: license, readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/projecta)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fprojecta)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

**Package candidates**
- PyPI `rvc-beta`: not_published — No PyPI project with this name was found; not published on PyPI.

### [mc-server-logger-dc](https://github.com/saftman/mc-server-logger-dc)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2023-06-29 / 2023-06-30
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/mc-server-logger-dc)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/mc-server-logger-dc/network/dependents)
- **Community profile:** health 28% · files: readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/mc-server-logger-dc)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fmc-server-logger-dc)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [realtm](https://github.com/saftman/realtm)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2023-06-20 / 2023-06-20
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/realtm)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/realtm/network/dependents)
- **Community profile:** health 14% · files: readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/realtm)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Frealtm)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [streams](https://github.com/saftman/streams)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2021-11-20 / 2021-11-20
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/streams)
- **Contributors:** 1 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: 1
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/streams/network/dependents)
- **Community profile:** health 14% · files: readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/streams)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fstreams)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [ytstreams](https://github.com/saftman/ytstreams)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2021-11-20 / 2021-11-20
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/ytstreams)
- **Contributors:** 0 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: —
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** unavailable repositories / unavailable packages · [source](https://github.com/saftman/ytstreams/network/dependents)
- **Community profile:** health 0% · files: none detected
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/ytstreams)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Fytstreams)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [fake-discord-nitro](https://github.com/saftman/fake-discord-nitro)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2021-12-08 / 2021-11-08
- **Stars / forks / open issues+PRs:** 0 / 2 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/fake-discord-nitro)
- **Contributors:** 0 identified non-bot · 0 external · 1 anonymous commit entries · bus factor at 50%: —
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** 0 repositories / 0 packages · [source](https://github.com/saftman/fake-discord-nitro/network/dependents)
- **Community profile:** health 28% · files: readme
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/fake-discord-nitro)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2Ffake-discord-nitro)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)

### [DiscordBot](https://github.com/saftman/DiscordBot)

- **Type / state:** source repository · active · default branch `main`
- **Created / last push:** 2021-04-14 / 2021-04-14
- **Stars / forks / open issues+PRs:** 0 / 0 / 0
- **License:** none detected (not verified as OSI-approved) · [repository license metadata](https://github.com/saftman/DiscordBot)
- **Contributors:** 0 identified non-bot · 0 external · 0 anonymous commit entries · bus factor at 50%: —
- **Merged PRs:** 0 total · 0 external all-time · 0 external in last 12 months (0 unique external authors)
- **Dependents (GitHub page):** unavailable repositories / unavailable packages · [source](https://github.com/saftman/DiscordBot/network/dependents)
- **Community profile:** health 0% · files: none detected
- **Recent default-branch commits (90 days):** 0
- **OpenSSF Scorecard:** no_published_result · [API](https://api.securityscorecards.dev/projects/github.com/saftman/DiscordBot)
- **deps.dev:** not_indexed · [API](https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2FDiscordBot)
- **OpenSSF Criticality:** not_listed · [dataset](https://github.com/ossf/criticality_score/tree/main/data)


## 4. All public repositories inventory

| Repository | Type | State | Stars | Forks | Language | License | Last push |
| --- | --- | --- | ---: | ---: | --- | --- | --- |
| [streamkit](https://github.com/saftman/streamkit) | source | active | 3 | 16 | Python | MIT | 2027-01-02 |
| [tequila-contributions](https://github.com/saftman/tequila-contributions) | fork | active | 0 | 0 | HLSL | GPL-3.0 | 2027-01-01 |
| [saftman](https://github.com/saftman/saftman) | source | active | 0 | 0 | JavaScript | — | 2027-01-01 |
| [open-source-qualification](https://github.com/saftman/open-source-qualification) | source | active | 0 | 0 | JavaScript | MIT | 2027-01-01 |
| [realfit](https://github.com/saftman/realfit) | source | active | 1 | 2 | Kotlin | GPL-3.0 | 2027-01-01 |
| [CeraUI](https://github.com/saftman/CeraUI) | fork | active | 0 | 0 | — | GPL-3.0 | 2026-12-27 |
| [belaUI](https://github.com/saftman/belaUI) | fork | active | 0 | 0 | — | GPL-3.0 | 2026-12-27 |
| [OSSDrop](https://github.com/saftman/OSSDrop) | fork | active | 0 | 0 | — | NOASSERTION | 2026-12-27 |
| [youpdated](https://github.com/saftman/youpdated) | fork | active | 0 | 0 | — | MIT | 2026-12-27 |
| [design-system-atomic](https://github.com/saftman/design-system-atomic) | fork | active | 0 | 0 | — | MIT | 2026-12-27 |
| [ordo](https://github.com/saftman/ordo) | fork | active | 0 | 0 | — | Apache-2.0 | 2026-12-27 |
| [open-apps](https://github.com/saftman/open-apps) | fork | active | 0 | 0 | — | NOASSERTION | 2026-12-27 |
| [sql-rewrite-scorecard](https://github.com/saftman/sql-rewrite-scorecard) | fork | active | 0 | 0 | — | Apache-2.0 | 2026-12-27 |
| [Deixis](https://github.com/saftman/Deixis) | fork | active | 0 | 0 | — | Apache-2.0 | 2026-12-27 |
| [ultramod](https://github.com/saftman/ultramod) | fork | active | 0 | 0 | — | MIT | 2026-12-27 |
| [DockSec](https://github.com/saftman/DockSec) | fork | active | 0 | 0 | — | MIT | 2026-12-27 |
| [awesome-streaming-tools](https://github.com/saftman/awesome-streaming-tools) | fork | active | 0 | 0 | — | MIT | 2026-12-27 |
| [awesome-video](https://github.com/saftman/awesome-video) | fork | active | 0 | 0 | — | CC0-1.0 | 2026-12-27 |
| [awesome-twitch-stuff](https://github.com/saftman/awesome-twitch-stuff) | fork | active | 0 | 0 | — | — | 2026-12-27 |
| [awesome-broadcasting](https://github.com/saftman/awesome-broadcasting) | fork | active | 0 | 0 | — | NOASSERTION | 2026-12-27 |
| [awesome-twitch](https://github.com/saftman/awesome-twitch) | fork | active | 0 | 0 | — | — | 2026-12-27 |
| [awesome-irl-streaming](https://github.com/saftman/awesome-irl-streaming) | fork | active | 0 | 0 | — | — | 2026-12-27 |
| [awesome-obs](https://github.com/saftman/awesome-obs) | fork | active | 0 | 0 | — | CC0-1.0 | 2026-12-27 |
| [devcontainer-features](https://github.com/saftman/devcontainer-features) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [claude-cookbooks](https://github.com/saftman/claude-cookbooks) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [branchweft](https://github.com/saftman/branchweft) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [occupancy-engine](https://github.com/saftman/occupancy-engine) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [entry-exit-fixtures](https://github.com/saftman/entry-exit-fixtures) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [Pillow](https://github.com/saftman/Pillow) | fork | active | 0 | 0 | — | NOASSERTION | 2026-12-26 |
| [AutonomousVehicleControlBeginnersGuide](https://github.com/saftman/AutonomousVehicleControlBeginnersGuide) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [module-script-html](https://github.com/saftman/module-script-html) | fork | active | 0 | 0 | — | MIT | 2026-12-26 |
| [retrocam](https://github.com/saftman/retrocam) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [doc-kit](https://github.com/saftman/doc-kit) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [Musical-Match-Saga](https://github.com/saftman/Musical-Match-Saga) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [ridgehop](https://github.com/saftman/ridgehop) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [RelayGo](https://github.com/saftman/RelayGo) | fork | active | 0 | 0 | — | — | 2026-12-25 |
| [simpleobsws](https://github.com/saftman/simpleobsws) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [irl-toolkit](https://github.com/saftman/irl-toolkit) | source | active | 0 | 0 | Python | MIT | 2026-12-25 |
| [es3d](https://github.com/saftman/es3d) | fork | active | 0 | 0 | — | Apache-2.0 | 2026-12-25 |
| [FastMDXplora](https://github.com/saftman/FastMDXplora) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [SELLABLE](https://github.com/saftman/SELLABLE) | fork | active | 0 | 0 | — | MIT | 2026-12-25 |
| [fullstack-audit-skill](https://github.com/saftman/fullstack-audit-skill) | fork | active | 0 | 0 | — | — | 2026-12-25 |
| [Crust](https://github.com/saftman/Crust) | fork | active | 0 | 0 | — | NOASSERTION | 2026-12-25 |
| [mcrender](https://github.com/saftman/mcrender) | source | active | 1 | 0 | TypeScript | GPL-3.0-or-later | 2026-12-13 |
| [nrc-server-mappings](https://github.com/saftman/nrc-server-mappings) | fork | active | 0 | 0 | JavaScript | GPL-3.0 | 2025-08-19 |
| [sc5_360](https://github.com/saftman/sc5_360) | source | active | 0 | 0 | HTML | — | 2025-02-15 |
| [transcriber-fakeyou](https://github.com/saftman/transcriber-fakeyou) | source | active | 1 | 0 | Python | MIT | 2023-10-25 |
| [projecta](https://github.com/saftman/projecta) | source | active | 0 | 0 | Python | MIT | 2023-09-11 |
| [mc-server-logger-dc](https://github.com/saftman/mc-server-logger-dc) | source | active | 0 | 0 | Python | — | 2023-06-30 |
| [realtm](https://github.com/saftman/realtm) | source | active | 0 | 0 | — | — | 2023-06-20 |
| [streams](https://github.com/saftman/streams) | source | active | 0 | 0 | Batchfile | — | 2021-11-20 |
| [ytstreams](https://github.com/saftman/ytstreams) | source | active | 0 | 0 | — | — | 2021-11-20 |
| [fake-discord-nitro](https://github.com/saftman/fake-discord-nitro) | source | active | 0 | 2 | — | — | 2021-11-08 |
| [Discord-Fake-Mute-Deafen-Plugin](https://github.com/saftman/Discord-Fake-Mute-Deafen-Plugin) | fork | active | 0 | 0 | — | — | 2021-05-13 |
| [DiscordBot](https://github.com/saftman/DiscordBot) | source | active | 0 | 0 | — | — | 2021-04-14 |
| [discord-webhooks](https://github.com/saftman/discord-webhooks) | fork | active | 0 | 0 | — | — | 2020-11-14 |

## 5. External contributions authored by saftman

- All-time merged PRs authored on GitHub: **88**
- Merged PRs authored in public repositories not owned by `saftman` in the last 12 months: **24**
- Search query: `is:pr is:merged author:saftman -user:saftman merged:>=2026-01-02` · [search source](https://github.com/search?q=is%3Apr%20is%3Amerged%20author%3Asaftman%20-user%3Asaftman%20merged%3A%3E%3D2026-01-02&type=pullrequests)

| Pull request | Title | Merged |
| --- | --- | --- |
| [design-system-atomic#37](https://github.com/adam-atomic-git/design-system-atomic/pull/37) | fix(audit): exit 2 when --max, --icons or --config has no value | 2026-12-29 |
| [CeraUI#984](https://github.com/CERALIVE/CeraUI/pull/984) | fix(test): make the frontend Vitest pure project run on Windows | 2026-12-27 |
| [CeraUI#986](https://github.com/CERALIVE/CeraUI/pull/986) | fix(live): rename preview disclosure state module to avoid a case-insensitive collision | 2026-12-27 |
| [CeraUI#985](https://github.com/CERALIVE/CeraUI/pull/985) | fix(i18n): translate the last Arabic string and clear the translation-debt baseline | 2026-12-27 |
| [awesome-streaming-tools#215](https://github.com/juancarlospaco/awesome-streaming-tools/pull/215) | Add StreamKit to Desktop Apps | 2026-12-27 |
| [belaUI#65](https://github.com/pjeweb/belaUI/pull/65) | Document the WebSocket protocol | 2026-12-27 |
| [belaUI#68](https://github.com/pjeweb/belaUI/pull/68) | Validate pipeline IDs by own properties | 2026-12-27 |
| [belaUI#66](https://github.com/pjeweb/belaUI/pull/66) | Validate WiFi channel names by own properties | 2026-12-27 |
| [belaUI#64](https://github.com/pjeweb/belaUI/pull/64) | Ignore WireGuard and Tailscale interfaces | 2026-12-27 |
| [belaUI#63](https://github.com/pjeweb/belaUI/pull/63) | Redact secrets in log metadata | 2026-12-27 |
| [belaUI#62](https://github.com/pjeweb/belaUI/pull/62) | Reject prototype-chain names as WebSocket auth tokens | 2026-12-27 |
| [ordo#89](https://github.com/Gabrielbprado/ordo/pull/89) | fix(cli): warn when a program is disguised as a document (nota.pdf.exe) | 2026-12-27 |
| [sql-rewrite-scorecard#60](https://github.com/zuhalsicim/sql-rewrite-scorecard/pull/60) | fix(rules): accept top-level WHERE col IS NOT NULL filters (#36) | 2026-12-27 |
| [OSSDrop#269](https://github.com/OSSDrop/OSSDrop/pull/269) | Add StreamKit to Creator / Media | 2026-12-27 |
| [Deixis#127](https://github.com/EschatiaLabs/Deixis/pull/127) | fix(mines): ignore player flags in hint solver | 2026-12-27 |
| [ultramod#111](https://github.com/mertkayacs/ultramod/pull/111) | fix(secrets): list allowed paths when the guard is off | 2026-12-27 |
| [retrocam#3](https://github.com/quangshuynh/retrocam/pull/3) | fix: release the previous video URL when returning to the file picker | 2026-12-26 |
| [occupancy-engine#3](https://github.com/takumi-dev/occupancy-engine/pull/3) | Test late arrivals correcting a historical occupancy peak | 2026-12-26 |
| [SELLABLE#293](https://github.com/HarshDubey23/SELLABLE/pull/293) | Deduplicate repeated --category and --forbid in mission new | 2026-12-26 |
| [entry-exit-fixtures#3](https://github.com/takumi-dev/entry-exit-fixtures/pull/3) | Test delayed entry on either side of the exit | 2026-12-26 |
| [AutonomousVehicleControlBeginnersGuide#685](https://github.com/ShisatoYano/AutonomousVehicleControlBeginnersGuide/pull/685) | docs: clarify LineArcCourse docstrings | 2026-12-26 |
| [branchweft#82](https://github.com/metraflaxtech-png/branchweft/pull/82) | test: cover SHA-256 repository history | 2026-12-26 |
| [module-script-html#68](https://github.com/jeeem/module-script-html/pull/68) | Document cross-origin modules and import maps | 2026-12-26 |
| [Musical-Match-Saga#702](https://github.com/hannahro15/Musical-Match-Saga/pull/702) | fix(achievements): unlock First Match for any match, including Zen mode | 2026-12-25 |

## 6. Package registry checks and downloads

| Repository | Registry | Package | Declaration | Status | Monthly downloads | Total downloads | Note |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| streamkit | PyPI | `streamkit` | public candidate | name_collision | — | — | A same-name PyPI project exists, but its metadata does not link to the matching saftman repository. Excluded from downloads. |
| open-source-qualification | npm | `saftman-open-source-qualification` | private | not_published_private | — | — | Manifest declares the package private or publish=false; no public registry download metric. |
| realfit | Google Play / APK | `—` | public candidate | not_a_registry_package | — | — | Android application; no public package-registry download metric. |
| irl-toolkit | PyPI | `irl-toolkit` | public candidate | not_published | — | — | No PyPI project with this name was found; not published on PyPI. |
| mcrender | crates.io | `realtm-launcher` | private | not_published_private | — | — | Manifest declares the package private or publish=false; no public registry download metric. |
| mcrender | npm | `realtm-render-studio` | private | not_published_private | — | — | Manifest declares the package private or publish=false; no public registry download metric. |
| projecta | PyPI | `rvc-beta` | public candidate | not_published | — | — | No PyPI project with this name was found; not published on PyPI. |

Verified monthly downloads total: **0**. Package checks failed: **0**. Same-name packages from other owners are excluded and never counted.

## 7. Additional open-source metrics

- **OpenSSF Criticality Score:** status **not_listed**; snapshot **20250725_all.json.gz**; checked **2027-01-02T12:21:09.100Z**; dataset commit **0e76c6a99d865dddcbd89dff4117f0a54b1abfb8**. No maintained saftman repository appears in this official OpenSSF Criticality dataset snapshot. Absence is recorded as not listed, not as a score of 0. Source: [official data directory](https://github.com/ossf/criticality_score/tree/main/data).
- **OpenSSF Scorecard:** No published official Scorecard result was found for any of the 15 maintained repositories; each official API lookup returned HTTP 404 at collection time. No score is shown when the official API returns 404.
- **deps.dev:** None of the 15 maintained repositories was indexed on deps.dev; each official API lookup returned HTTP 404 at collection time.
- **Libraries.io:** unavailable — LIBRARIES_IO_API_KEY is not configured; no Libraries.io data was collected or estimated..
- **CHAOSS-style derived metrics:** bus factor at 50% of identified contributor commits, default-branch commits in the last 90 days, releases in the last 12 months, GitHub community-profile health, stars/forks/open issues. These are transparent derived indicators, not an official CHAOSS score.
- **GitHub public events (90-day window):** 300 events retrieved, 203 qualifying (commits, PRs, reviews, releases). GitHub returns at most 300 events / 90 days; this proves activity presence, not full historical volume.
- **Release assets (context only):** 110 downloads across 5 releases; not counted as package-registry downloads.

## 8. Data limitations

- Only public data is collected. Private repositories, email addresses, tokens and non-public profile fields are not stored.
- Forks are included in the inventory but excluded from source-project metrics and qualification checks. Upstream contributors are not attributed to `saftman`.
- The GitHub REST dependents endpoint returned HTTP 404 for these repositories; the official public dependents page is parsed and its counts are approximate by GitHub’s notice.
- Public Events API data is capped at 300 events / 90 days. Search totals are stored with their queries and `incomplete_results` flags.
- Package download figures require registry ownership verification. A registry failure marks downloads unverified. PyPI has no native download API; an owned PyPI package would use PyPistats’ public-dataset `last_month` figure.
- OpenSSF criticality is shown only from the official archived dataset. Absence is “not listed”, not 0. Scorecard and deps.dev results are shown only when their official APIs return a record.
- This repository is not affiliated with Anthropic and is not an official eligibility decision. The program terms can change; the official pages are the authority.

## 9. Collection errors and unavailable values

No collection errors were recorded.
