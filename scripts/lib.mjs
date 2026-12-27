export const OWNER = 'saftman';
export const DASHBOARD_REPO = 'open-source-qualification';
export const DASHBOARD_URL = `https://github.com/${OWNER}/${DASHBOARD_REPO}`;
export const DASHBOARD_RAW = `https://raw.githubusercontent.com/${OWNER}/${DASHBOARD_REPO}/main`;
export const OWNER_URL = `https://github.com/${OWNER}`;

export const PROGRAM_URL = 'https://claude.com/contact-sales/claude-for-oss';
export const TERMS_URL = 'https://www.anthropic.com/claude-for-oss-terms';
export const APPLY_URL = 'https://claude.com/open-source-max';

export const OSI_APPROVED = new Set([
  'MIT',
  'GPL-3.0',
  'GPL-3.0-or-later',
  'GPL-2.0',
  'GPL-2.0-or-later',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'MPL-2.0',
  'LGPL-3.0',
  'LGPL-2.1',
  'AGPL-3.0',
]);

export const LICENSE_NAMES = {
  MIT: 'MIT License',
  'GPL-3.0': 'GNU General Public License v3.0',
  'GPL-3.0-or-later': 'GNU General Public License v3.0 or later',
  'GPL-2.0': 'GNU General Public License v2.0',
  'GPL-2.0-or-later': 'GNU General Public License v2.0 or later',
  'Apache-2.0': 'Apache License 2.0',
  'BSD-2-Clause': 'BSD 2-Clause License',
  'BSD-3-Clause': 'BSD 3-Clause License',
  ISC: 'ISC License',
  'MPL-2.0': 'Mozilla Public License 2.0',
  'LGPL-3.0': 'GNU Lesser General Public License v3.0',
  'LGPL-2.1': 'GNU Lesser General Public License v2.1',
  'AGPL-3.0': 'GNU Affero General Public License v3.0',
};

export function isBotLogin(login) {
  return typeof login === 'string' && /\[bot\]$/i.test(login);
}

export function parseNextLink(linkHeader) {
  if (!linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const match = part.match(/<([^>]+)>;\s*rel="next"/);
    if (match) return match[1];
  }
  return null;
}

export function parseLastPage(linkHeader) {
  if (!linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const match = part.match(/<([^>]+)>;\s*rel="last"/);
    if (match) {
      try {
        const page = new URL(match[1]).searchParams.get('page');
        return page ? Number(page) : null;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function parseDependentsHtml(html) {
  const text = String(html || '')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
  const repoMatch = text.match(/(\d[\d,]*)\s+Repositories/);
  const packageMatch = text.match(/(\d[\d,]*)\s+Packages?/);
  const parse = (value) => (value ? Number(value.replace(/,/g, '')) : null);
  return {
    repositories: parse(repoMatch && repoMatch[1]),
    packages: parse(packageMatch && packageMatch[1]),
  };
}

export function normalizeSpdx(value) {
  if (!value || typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || /^(NOASSERTION|OTHER|NONE)$/i.test(text)) return null;
  const known = {
    mit: 'MIT',
    'apache-2.0': 'Apache-2.0',
    'gpl-3.0': 'GPL-3.0',
    'gpl-3.0-only': 'GPL-3.0',
    'gpl-3.0-or-later': 'GPL-3.0-or-later',
    'gpl-2.0': 'GPL-2.0',
    'gpl-2.0-or-later': 'GPL-2.0-or-later',
    'bsd-2-clause': 'BSD-2-Clause',
    'bsd-3-clause': 'BSD-3-Clause',
    isc: 'ISC',
    'mpl-2.0': 'MPL-2.0',
  };
  return known[text.toLowerCase()] || (OSI_APPROVED.has(text) ? text : null);
}

export function detectLicense({ apiSpdx, manifestLicense, licenseText }) {
  let spdx = normalizeSpdx(apiSpdx);
  let source = spdx ? 'github_license_api' : null;
  const normalizedManifest = normalizeSpdx(manifestLicense);
  if (!spdx && normalizedManifest) {
    spdx = normalizedManifest;
    source = 'package_manifest';
  }
  if (!spdx && licenseText) {
    const text = String(licenseText);
    if (/Permission is hereby granted, free of charge/i.test(text) && /MIT License/i.test(text)) {
      spdx = 'MIT';
      source = 'license_file_text';
    } else if (/GNU GENERAL PUBLIC LICENSE/i.test(text) && /Version 3/i.test(text)) {
      spdx = /either version 3 of the License, or \(at your option\) any later version/i.test(text)
        ? 'GPL-3.0-or-later'
        : 'GPL-3.0';
      source = 'license_file_text';
    } else if (/Apache License/i.test(text) && /Version 2\.0/i.test(text)) {
      spdx = 'Apache-2.0';
      source = 'license_file_text';
    }
  }
  return {
    spdx: spdx || null,
    name: spdx ? LICENSE_NAMES[spdx] || spdx : null,
    osi_approved: Boolean(spdx && OSI_APPROVED.has(spdx)),
    source,
    github_api_spdx: apiSpdx || null,
    manifest_license: manifestLicense || null,
  };
}

export function computeBusFactor(contributors, share = 0.5) {
  const rows = contributors
    .filter((item) => item && !isBotLogin(item.login) && item.type !== 'Bot' && item.login)
    .map((item) => ({ login: item.login, contributions: Number(item.contributions) || 0 }))
    .filter((item) => item.contributions > 0)
    .sort((a, b) => b.contributions - a.contributions);
  const total = rows.reduce((sum, item) => sum + item.contributions, 0);
  if (!total) return { bus_factor: null, total_contributions: 0, top_share: null, authors: [] };
  let cumulative = 0;
  let count = 0;
  for (const row of rows) {
    cumulative += row.contributions;
    count += 1;
    if (cumulative >= total * share) break;
  }
  return {
    bus_factor: count,
    total_contributions: total,
    top_share: Number((rows[0].contributions / total).toFixed(4)),
    authors: rows.slice(0, 10).map((row) => ({
      login: row.login,
      contributions: row.contributions,
      share: Number((row.contributions / total).toFixed(4)),
    })),
  };
}

export function summarizeContributors(contributors, owner = OWNER) {
  const rows = Array.isArray(contributors) ? contributors : [];
  const bots = rows.filter((item) => item && (isBotLogin(item.login) || item.type === 'Bot'));
  const anonymous = rows.filter((item) => item && (!item.login || item.type === 'Anonymous'));
  const identified = rows.filter(
    (item) => item && item.login && !isBotLogin(item.login) && item.type !== 'Bot'
  );
  const external = identified.filter((item) => item.login.toLowerCase() !== owner.toLowerCase());
  const uniqueLogins = [...new Set(identified.map((item) => item.login))].sort((a, b) =>
    a.localeCompare(b)
  );
  return {
    unique_contributors: uniqueLogins.length,
    external_contributors: new Set(external.map((item) => item.login)).size,
    bot_contributors: bots.length,
    anonymous_contributors: anonymous.length,
    contributor_logins: uniqueLogins,
    external_contributor_logins: [...new Set(external.map((item) => item.login))].sort((a, b) =>
      a.localeCompare(b)
    ),
    bus_factor_50: computeBusFactor(identified),
  };
}

export function summarizePulls(pulls, owner = OWNER, sinceIso = '') {
  const rows = Array.isArray(pulls) ? pulls : [];
  const cutoff = sinceIso ? new Date(sinceIso).getTime() : 0;
  const merged = rows.filter((pr) => pr && pr.merged_at);
  const external = merged.filter((pr) => {
    const login = pr.user && pr.user.login;
    return login && !isBotLogin(login) && login.toLowerCase() !== owner.toLowerCase();
  });
  const inWindow = cutoff
    ? external.filter((pr) => new Date(pr.merged_at).getTime() >= cutoff)
    : external;
  const mapPr = (pr) => ({
    number: pr.number,
    title: pr.title || '',
    author: pr.user && pr.user.login,
    merged_at: pr.merged_at,
    html_url: pr.html_url || '',
  });
  const sortByDate = (a, b) => new Date(b.merged_at).getTime() - new Date(a.merged_at).getTime();
  return {
    merged_prs_total: merged.length,
    external_merged_prs_total: external.length,
    external_merged_prs_12mo: inWindow.length,
    unique_external_pr_authors_total: new Set(external.map((pr) => pr.user.login)).size,
    unique_external_pr_authors_12mo: [...new Set(inWindow.map((pr) => pr.user.login))].sort((a, b) =>
      a.localeCompare(b)
    ),
    external_merged_prs: external.map(mapPr).sort(sortByDate),
    external_merged_prs_12mo_list: inWindow.map(mapPr).sort(sortByDate),
  };
}

export function summarizeReleases(releases, sinceIso = '') {
  const rows = (Array.isArray(releases) ? releases : []).filter((release) => release && !release.draft);
  const cutoff = sinceIso ? new Date(sinceIso).getTime() : 0;
  const mapped = rows
    .map((release) => ({
      tag_name: release.tag_name,
      name: release.name || release.tag_name,
      html_url: release.html_url || '',
      published_at: release.published_at || release.created_at || '',
      prerelease: Boolean(release.prerelease),
      asset_count: Array.isArray(release.assets) ? release.assets.length : 0,
      asset_downloads: (Array.isArray(release.assets) ? release.assets : []).reduce(
        (sum, asset) => sum + (Number(asset.download_count) || 0),
        0
      ),
    }))
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  const latest = mapped[0] || null;
  const inWindow = cutoff
    ? mapped.filter((release) => new Date(release.published_at).getTime() >= cutoff)
    : mapped;
  return {
    releases_total: mapped.length,
    releases_12mo: inWindow.length,
    prereleases_total: mapped.filter((release) => release.prerelease).length,
    asset_downloads_total: mapped.reduce((sum, release) => sum + release.asset_downloads, 0),
    latest_release: latest,
    releases: mapped,
  };
}

export function parseManifests(manifests) {
  const found = [];
  for (const manifest of manifests || []) {
    const { path, text } = manifest;
    const base = path.split('/').pop().toLowerCase();
    if (base === 'pyproject.toml') {
      const nameMatch = text.match(/^\s*name\s*=\s*["']([^"']+)["']/m);
      const licenseMatch = text.match(/^\s*license\s*=\s*(?:\{[^}]*text\s*=\s*["']([^"']+)["']|["']([^"']+)["'])/m);
      if (nameMatch) {
        found.push({
          path,
          ecosystem: 'pypi',
          registry: 'PyPI',
          name: nameMatch[1],
          declared_private: false,
          manifest_license: (licenseMatch && (licenseMatch[1] || licenseMatch[2])) || null,
        });
      }
    } else if (base === 'package.json') {
      try {
        const data = JSON.parse(text);
        if (data.name) {
          const repoUrl =
            typeof data.repository === 'string'
              ? data.repository
              : data.repository && data.repository.url
                ? data.repository.url
                : '';
          found.push({
            path,
            ecosystem: 'npm',
            registry: 'npm',
            name: data.name,
            declared_private: Boolean(data.private),
            manifest_license: data.license || null,
            manifest_repository_url: repoUrl,
          });
        }
      } catch {
        // Keep parsing other manifests if one is malformed.
      }
    } else if (base === 'cargo.toml') {
      const nameMatch = text.match(/^\s*name\s*=\s*["']([^"']+)["']/m);
      const publishMatch = text.match(/^\s*publish\s*=\s*(false|\[[^\]]*\]|["'][^"']+["'])/m);
      if (nameMatch) {
        const publishValue = publishMatch ? publishMatch[1].trim() : '';
        const declaredPrivate = /^false$/i.test(publishValue);
        found.push({
          path,
          ecosystem: 'crates.io',
          registry: 'crates.io',
          name: nameMatch[1],
          declared_private: declaredPrivate,
          manifest_license: (text.match(/^\s*license\s*=\s*["']([^"']+)["']/m) || [])[1] || null,
        });
      }
    } else if (base === 'build.gradle.kts' || base === 'build.gradle') {
      if (/com\.android\.(application|library)/.test(text)) {
        found.push({
          path,
          ecosystem: 'android',
          registry: 'Google Play / APK',
          name: null,
          declared_private: false,
          published_package: false,
          manifest_license: null,
          note: 'Android application; no public package-registry download metric.',
        });
      }
    } else if (base === 'go.mod') {
      const modMatch = text.match(/^\s*module\s+(\S+)/m);
      if (modMatch) {
        found.push({
          path,
          ecosystem: 'go',
          registry: 'Go module proxy',
          name: modMatch[1],
          declared_private: false,
          manifest_license: null,
          published_package: false,
          note: 'Go module path detected; download statistics are not collected without an explicit package registry lookup.',
        });
      }
    }
  }
  return found;
}

export function evaluateQualification(metrics) {
  const m = metrics || {};
  const depRepos = Number.isFinite(m.dependent_repositories) ? m.dependent_repositories : 0;
  const depPkgs = Number.isFinite(m.dependent_packages) ? m.dependent_packages : 0;
  const downloads = Number.isFinite(m.monthly_downloads_verified) ? m.monthly_downloads_verified : 0;
  const externalPrs = Number.isFinite(m.external_merged_prs_authored_12mo)
    ? m.external_merged_prs_authored_12mo
    : 0;
  const maxExternal = Number.isFinite(m.max_external_contributors_12mo)
    ? m.max_external_contributors_12mo
    : 0;
  const criticalityListed = Boolean(m.criticality_listed);
  const maxCriticality = Number.isFinite(m.max_criticality_score) ? m.max_criticality_score : null;
  const packageCheckFailed = Boolean(m.package_check_failed);
  const criticalityUnavailable = Boolean(m.criticality_unavailable);

  const routes = [
    {
      id: 'dependents',
      title: 'Maintainer: dependent projects or packages',
      threshold: '500 dependent repositories OR 100 dependent packages',
      observed: `${depRepos} dependent repositories; ${depPkgs} dependent package${depPkgs === 1 ? '' : 's'}`,
      observed_value: { dependent_repositories: depRepos, dependent_packages: depPkgs },
      status: depRepos >= 500 || depPkgs >= 100 ? 'met' : 'not_met',
      sources: ['dependents'],
    },
    {
      id: 'downloads',
      title: 'Maintainer: package downloads',
      threshold: '200,000 or more combined monthly downloads across public package registries',
      observed: packageCheckFailed
        ? `${downloads} verified monthly downloads; one or more registry checks failed`
        : `${downloads} verified monthly downloads from owned published packages`,
      observed_value: { monthly_downloads_verified: downloads },
      status: packageCheckFailed ? 'unverified' : downloads >= 200000 ? 'met' : 'not_met',
      sources: ['packages', 'registries'],
    },
    {
      id: 'foundation',
      title: 'Maintainer: recognized foundation or language project',
      threshold: 'Listed committer or maintainer on a recognized foundation or language project',
      observed: 'No public-API verification; requires manual evidence',
      observed_value: null,
      status: 'unverified',
      sources: ['terms'],
      note: 'Examples in the official terms include CPython, Rust team, Node.js TSC, Apache PMC, CNCF, Kubernetes, Linux kernel, Django and Rails.',
    },
    {
      id: 'external_prs',
      title: 'Maintainer: merged pull requests in external repositories',
      threshold: '100 or more authored pull requests merged into public repositories you do not own in the last 12 months',
      observed: `${externalPrs} merged external pull requests in the last 12 months`,
      observed_value: { merged_external_pull_requests_12mo: externalPrs },
      status: externalPrs >= 100 ? 'met' : 'not_met',
      sources: ['external_prs_search'],
    },
    {
      id: 'community',
      title: 'Maintainer: external contributors on one repository',
      threshold: '20 or more unique external contributors with merged pull requests in one repository in the last 12 months',
      observed: `Largest maintained repository: ${maxExternal} unique external contributors with merged PRs in 12 months`,
      observed_value: { max_external_contributors_12mo: maxExternal },
      status: maxExternal >= 20 ? 'met' : 'not_met',
      sources: ['pulls'],
    },
    {
      id: 'criticality',
      title: 'Maintainer: OpenSSF criticality score',
      threshold: 'OpenSSF criticality score of 0.4 or higher for a maintained repository',
      observed: criticalityUnavailable
        ? 'Official dataset could not be checked'
        : criticalityListed
          ? `Highest listed official score: ${maxCriticality}`
          : 'No maintained repository appears in the official OpenSSF Criticality dataset snapshot',
      observed_value: { listed: criticalityListed, max_score: maxCriticality },
      status: criticalityUnavailable
        ? 'unverified'
        : !criticalityListed
          ? 'unverified'
          : maxCriticality !== null
            ? maxCriticality >= 0.4
              ? 'met'
              : 'not_met'
            : 'unverified',
      sources: ['criticality'],
      note:
        'An absent entry is not a score of 0. The official project stopped updating its hosted dataset after the July 2025 snapshot; no alternative score is invented.',
    },
    {
      id: 'ecosystem',
      title: 'Ecosystem Impact Track (discretionary)',
      threshold: 'No numeric threshold; explain the project’s ecosystem significance in the application',
      observed: 'Requires a written explanation and discretionary review',
      observed_value: null,
      status: 'manual',
      sources: ['terms', 'program'],
      note: 'Anthropic evaluates this track based on factors such as downstream dependents, usage breadth, criticality and the applicant’s role.',
    },
  ];

  const accountOlder = Boolean(m.account_older_than_two_years);
  const activity90 = Number(m.qualifying_public_events_90d) || 0;
  const osiCount = Number(m.osi_source_repositories) || 0;
  const general = [
    {
      id: 'natural_person_age_residence',
      title: 'Natural person, age of majority, legal residence, not subject to restrictions',
      observed: 'Cannot be verified from public APIs; manual attestation required',
      status: 'unverified',
      sources: ['terms'],
    },
    {
      id: 'github_account_age',
      title: 'GitHub account in good standing and at least two years old',
      observed: `Account created ${m.account_created_at || 'unknown'} (${m.account_age_years || 'unknown'} years); good standing requires manual verification`,
      status: accountOlder ? 'met_age_only' : 'not_met',
      sources: ['account'],
      note: 'Only the public account creation date is automatically verified.',
    },
    {
      id: 'public_activity_90d',
      title: 'Public open-source activity in the last 90 days',
      observed: `${activity90} qualifying public event(s) in the last 90 days`,
      status: activity90 > 0 ? 'met' : 'not_met',
      sources: ['events'],
    },
    {
      id: 'osi_project',
      title: 'Maintain or contribute to a project with an OSI-approved license',
      observed: `${osiCount} maintained source repositor${osiCount === 1 ? 'y' : 'ies'} with a verified OSI-approved license`,
      status: osiCount > 0 ? 'met' : 'not_met',
      sources: ['licenses'],
    },
    {
      id: 'anthropic_relationship',
      title: 'Not an Anthropic employee, contractor, agent or immediate household member',
      observed: 'Cannot be verified from public APIs; manual attestation required',
      status: 'unverified',
      sources: ['terms'],
    },
  ];

  const metRoutes = routes.filter((route) => route.status === 'met');
  return {
    routes,
    general,
    overall: {
      verified_threshold_routes: metRoutes.map((route) => route.id),
      has_verified_threshold_route: metRoutes.length > 0,
      met_route_count: metRoutes.length,
      maintainer_route_count: routes.filter((route) => route.id !== 'ecosystem').length,
      summary: metRoutes.length
        ? `Public data verifies ${metRoutes.length} threshold route(s). Anthropic still decides in its sole discretion.`
        : 'No numeric threshold route is verified by public data. The program is discretionary; the Ecosystem Impact Track and general manual requirements need review before applying.',
    },
  };
}

export function formatNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toISOString().slice(0, 10);
}

export function statusText(status) {
  const labels = {
    met: '✅ Met',
    met_age_only: '✅ Age met; good standing manual',
    not_met: '❌ Not met',
    unverified: '❓ Not verified',
    manual: '📝 Manual / discretionary',
  };
  return labels[status] || status;
}

export function shieldJson(label, message, color) {
  return JSON.stringify({ schemaVersion: 1, label, message: String(message), color }, null, 2) + '\n';
}

export function badgeUrl(file) {
  const raw = `${DASHBOARD_RAW}/data/shields/${file}`;
  return `https://img.shields.io/endpoint?url=${encodeURIComponent(raw)}`;
}

export function badge(file, alt, link) {
  return `[![${alt}](${badgeUrl(file)})](${link})`;
}

export function buildShields(summary) {
  const t = summary.totals;
  const routes = summary.qualification.routes;
  const routeById = Object.fromEntries(routes.map((route) => [route.id, route]));
  return {
    'account-age.json': shieldJson(
      'GitHub account age',
      `${t.account_age_years} years`,
      t.account_older_than_two_years ? 'brightgreen' : 'red'
    ),
    'osi-projects.json': shieldJson(
      'OSI-licensed projects',
      `${t.osi_source_repositories}`,
      t.osi_source_repositories > 0 ? 'brightgreen' : 'red'
    ),
    'external-contributors.json': shieldJson(
      'external contributors',
      `${t.external_contributors}`,
      'blue'
    ),
    'external-merged-prs.json': shieldJson(
      'external merged PRs',
      `${t.external_merged_prs_total}`,
      'blue'
    ),
    'external-merged-prs-12mo.json': shieldJson(
      'external merged PRs 12mo',
      `${t.external_merged_prs_authored_12mo} / 100`,
      routeById.external_prs.status === 'met' ? 'brightgreen' : 'orange'
    ),
    'community-max.json': shieldJson(
      'max external contributors in one repo 12mo',
      `${t.max_external_contributors_12mo} / 20`,
      routeById.community.status === 'met' ? 'brightgreen' : 'orange'
    ),
    'dependents.json': shieldJson(
      'GitHub dependents',
      `${t.dependent_repositories} repos · ${t.dependent_packages} pkg`,
      routeById.dependents.status === 'met' ? 'brightgreen' : 'orange'
    ),
    'downloads.json': shieldJson(
      'verified monthly downloads',
      `${formatNumber(t.monthly_downloads_verified)} / 200k`,
      routeById.downloads.status === 'met' ? 'brightgreen' : 'orange'
    ),
    'qualification.json': shieldJson(
      'maintainer routes verified',
      `${summary.qualification.overall.met_route_count} / ${summary.qualification.overall.maintainer_route_count}`,
      summary.qualification.overall.met_route_count > 0 ? 'brightgreen' : 'orange'
    ),
  };
}

export function renderProfileSection(summary) {
  const t = summary.totals;
  const routes = summary.qualification.routes;
  const route = Object.fromEntries(routes.map((item) => [item.id, item]));
  const general = Object.fromEntries(summary.qualification.general.map((item) => [item.id, item]));
  const dashboardLink = DASHBOARD_URL;
  const methodLink = `${DASHBOARD_URL}/blob/main/methodology.md`;
  const reportLink = `${DASHBOARD_URL}/blob/main/report.md`;
  const line = (id) => {
    const item = route[id];
    const short = {
      met: 'Met',
      not_met: 'Not met',
      unverified: 'Not verified',
      manual: 'Manual',
    }[item.status] || item.status;
    const label = item.title.replace(/^Maintainer: /, '');
    return `| ${label.charAt(0).toUpperCase() + label.slice(1)} | ${item.observed} | ${short} |`;
  };
  return `<!-- open-source-qualification:start -->
## Open-source qualification

Transparent, automatically refreshed evidence for my open-source work and the [Claude for Open Source program](${PROGRAM_URL}). See the [full dashboard and evidence](${dashboardLink}) and [methodology](${methodLink}). This is evidence, not an Anthropic eligibility decision.

${badge('qualification.json', 'maintainer routes verified', dashboardLink)} ${badge('osi-projects.json', 'OSI-licensed projects', reportLink)} ${badge('external-merged-prs-12mo.json', 'external merged PRs in 12 months', reportLink)} ${badge('external-contributors.json', 'external contributors', reportLink)} ${badge('dependents.json', 'GitHub dependents', dashboardLink)}

| Qualification check | Current public evidence | Status |
| --- | --- | --- |
${line('dependents')}
${line('downloads')}
${line('external_prs')}
${line('community')}
${line('criticality')}
${line('foundation')}

**General checks:** account created ${formatDate(t.account_created_at)} (${t.account_age_years} years old); ${t.qualifying_public_events_90d} qualifying public events in the last 90 days; ${t.osi_source_repositories} OSI-licensed source repositories. Manual attestation is still required for age, residence, good standing and Anthropic-relationship eligibility.

**Overall:** ${summary.qualification.overall.summary} [Detailed report](${reportLink}) · [Raw data](${dashboardLink}/blob/main/data/summary.json) · Refreshed ${formatDate(summary.generated_at)}.
<!-- open-source-qualification:end -->`;
}

export function renderMethodology() {
  return `# Methodology

This dashboard collects public evidence and compares it with the current official [Claude for Open Source program page](${PROGRAM_URL}) and [Terms and Conditions](${TERMS_URL}), checked on the generation date shown in [data/summary.json](data/summary.json). Nothing in this repository is an official Anthropic evaluation, and meeting a threshold does not guarantee acceptance.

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

The official page also invites people who do not fit a threshold to apply under the discretionary Ecosystem Impact Track and explain their project’s significance. Application form: [${APPLY_URL}](${APPLY_URL}). The program has a recipient cap and can close or change at any time; see the official terms.

## Data collection and formulas

All data is public or accessible with the workflow’s GitHub token. The updater uses the GitHub REST API, GitHub public repository pages, public package registries, and official OpenSSF endpoints. No private account data, email addresses, API keys or secrets are stored in the repository.

### Repository inventory and scope

- Scope: all public repositories owned by \`saftman\`, fetched from \`GET /users/saftman/repos?type=owner\` with pagination (public data; works with the GitHub Actions installation token and public access).
- **Source repositories**: public repositories that are not forks. They are used for contributor, pull request, release, license, dependents and package checks.
- **Fork repositories**: included in the inventory for transparency, but excluded from qualification totals. Upstream contributors and upstream history are not treated as contributions to \`saftman\`-maintained projects.
- Empty, archived or unavailable repository endpoints are recorded as unavailable rather than silently counted as zero where the API does not return a value.

### External contributors and unique contributors

- Source: \`GET /repos/saftman/{repo}/contributors?anon=1&per_page=100\`, paginated, for each source repository.
- Bot accounts (\`login\` ending in \`[bot]\` or API type \`Bot\`) are excluded from human counts. GitHub anonymous commit entries are reported separately.
- \`external_contributors\` = identified, non-bot contributor logins other than \`saftman\`, unique per repository and deduplicated across repositories for the account total.
- \`unique_contributors\` = identified, non-bot contributor logins (including \`saftman\`).
- These are repository default-branch contributor statistics from GitHub; they can lag or omit contribution types GitHub does not attribute through this endpoint.

### Merged pull requests from external contributors

- Source: \`GET /repos/saftman/{repo}/pulls?state=closed&per_page=100\`, paginated, for each source repository.
- A PR counts only when \`merged_at\` is non-null. Bots and \`saftman\` are excluded from external counts.
- The 12-month window uses the UTC generation time minus 365 days against \`merged_at\`. The per-repository community-builder metric counts unique external PR authors in that window.
- Lists of external merged PRs in the report are limited to the collected source repositories; PRs in forks or external repositories are not included in these per-repository counts.

### Authored contributions in external repositories

- Source: GitHub Search API query \`is:pr is:merged author:saftman -user:saftman\`, plus \`merged:>=YYYY-MM-DD\` for the 12-month count.
- \`-user:saftman\` excludes repositories owned by the applicant, matching the terms (“repositories you do not own”).
- Search API totals and \`incomplete_results\` are recorded with the query URL. The report lists the collected merged PRs.
- All-time and 12-month authored merged PR counts are also shown as GitHub contribution statistics.

### Dependent repositories and packages

- Source: official public GitHub Dependency Graph page \`https://github.com/saftman/{repo}/network/dependents\` for each source repository.
- The page’s visible repository and package counts are parsed. GitHub labels these counts as approximate and says they may not match the displayed list.
- The REST dependents endpoint returned HTTP 404 for these repositories during collection; that is recorded as a limitation and the public dependents page is used instead.
- Totals sum the parsed per-repository counts. Unavailable pages are listed separately and never replaced with invented values.
- Package-registry dependents are not estimated; no third-party score is substituted.

### Package publishing and monthly downloads

- Manifests discovered from each source repository tree (\`pyproject.toml\`, \`package.json\`, \`Cargo.toml\`, \`build.gradle.kts\`, \`go.mod\`) identify candidate packages. Private or unpublished candidates are marked and not counted.
- For public candidates, the updater queries the registry and verifies ownership by checking that registry metadata links to \`github.com/saftman/{repo}\`. A same-name project owned by someone else is marked as a name collision and excluded.
- npm monthly downloads: official npm downloads API \`https://api.npmjs.org/downloads/point/last-month/{package}\`.
- PyPI monthly downloads: PyPI does not provide a download-count API; for an owned PyPI package the updater queries \`https://pypistats.org/api/packages/{package}/recent\`, which derives \`last_month\` from the public PyPI download dataset. The source URL and value are stored with the package record.
- crates.io downloads, if an owned crate is found, use the public crates.io API; its API exposes total downloads, so a missing monthly figure is marked unavailable and not added to the monthly total.
- Only verified monthly downloads from owned published packages are summed. Registry check failures make the download result “not verified” rather than zero.
- GitHub release-asset downloads are reported separately as project activity; they are not package-registry downloads and are not counted toward the 200,000 monthly-download threshold.

### Releases and repository activity

- Source: \`GET /repos/saftman/{repo}/releases\`, paginated, excluding drafts. Latest release is selected by \`published_at\`; prereleases are labelled. Asset download counts are summed as context only.
- Recent commits in the last 90 days: \`GET /repos/saftman/{repo}/commits?since=<90 days ago>&per_page=1\`; the \`Link\` last-page number gives the exact default-branch commit count without downloading every commit.
- Repository metadata (stars, forks, language, creation and push timestamps, open issues/PRs, archive state, license) comes from the repository API.
- Community profile data (\`GET /repos/saftman/{repo}/community/profile\`) reports GitHub’s health percentage and which community files GitHub detects. It is context, not a program requirement.

### GitHub account and 90-day public activity

- Account creation date and public repository count come from \`GET /user\`. Account age is calculated against UTC generation time; only the two-year age part is automatically verifiable. “Good standing” is not inferable from public APIs.
- Public activity in the last 90 days uses \`GET /users/saftman/events/public?per_page=100\`, up to three pages (GitHub caps this feed at 300 events / 90 days). Qualifying event types are \`PushEvent\`, \`PullRequestEvent\`, \`PullRequestReviewEvent\` and \`ReleaseEvent\`. The result proves presence of public activity if at least one qualifying event is found; the feed is not a complete historical commit count.

### OpenSSF Criticality Score

- Official source: the public data directory of \`ossf/criticality_score\` (\`https://github.com/ossf/criticality_score/tree/main/data\`), which is now the canonical archive after the hosted Google Cloud dataset was turned down in August 2026.
- The updater checks the latest commit touching \`data\`, compares it with the previous snapshot commit, and reuses the checked result when unchanged. When it changes, it streams the latest \`*_all.json.gz\` snapshot and the latest \`*_github_urls.csv.gz\` list and looks for exact \`https://github.com/saftman/...\` repository URLs.
- Only the official \`default_score\` value and metadata from a matching record are stored. Absence from the snapshot is reported as **not listed**, not as score 0. No locally approximated criticality score is used for qualification.

### OpenSSF Scorecard and deps.dev

- Scorecard: \`GET https://api.securityscorecards.dev/projects/github.com/saftman/{repo}\`. HTTP 404 means no published result was found at collection time; it is displayed as “no published result”, not as a score of 0. Scores are shown only when the official API returns them.
- deps.dev: \`GET https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2F{repo}\`. HTTP 404 means the project is not indexed there; no substitution is made.

### Libraries.io

- Libraries.io requires an API key. If the optional repository secret \`LIBRARIES_IO_API_KEY\` is configured, the updater can query \`https://libraries.io/api/github/saftman/{repo}\`; without it the dashboard records “unavailable (API key not set)” and does not scrape or estimate Libraries.io data. Keys are never written to data files or logs.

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
- Profile section updates happen in the separate \`saftman/saftman\` repository workflow, which fetches the generated section from this repository; public GitHub raw content must be available.

## Automation

- \`saftman/open-source-qualification\`: daily workflow at 05:23 UTC and manual dispatch; runs tests, collects data, regenerates this methodology, \`README.md\`, \`report.md\`, \`data/*.json\` and Shields badge JSON, then commits changes with the workflow token.
- \`saftman/saftman\`: daily workflow at 05:47 UTC and manual dispatch; fetches \`data/profile-section.md\` and replaces only the marked section in the profile README, preserving all other content.
- No paid hosting, external database, analytics or secrets are required. \`GITHUB_TOKEN\` is provided by GitHub Actions; \`LIBRARIES_IO_API_KEY\` is optional.
`;
}

export function renderReadme(summary, data) {
  const t = summary.totals;
  const q = summary.qualification;
  const generated = formatDate(summary.generated_at);
  const routeRows = q.routes
    .map(
      (route) =>
        `| ${route.title} | ${route.threshold} | ${route.observed} | ${statusText(route.status)} | ${route.sources.map((key) => `[source](${data.source_urls[key] || '#'})`).join(', ')} |`
    )
    .join('\n');
  const generalRows = q.general
    .map(
      (item) =>
        `| ${item.title} | ${item.observed} | ${statusText(item.status)} | ${item.sources.map((key) => `[source](${data.source_urls[key] || '#'})`).join(', ')} |`
    )
    .join('\n');
  const maintainedRows = data.repositories.maintained
    .map((repo) => {
      const license = repo.license && repo.license.spdx ? repo.license.spdx : '—';
      const scorecard = repo.openssf_scorecard && repo.openssf_scorecard.score !== null ? repo.openssf_scorecard.score : '—';
      const criticality = repo.criticality && repo.criticality.score !== null ? repo.criticality.score : '—';
      return `| [${repo.name}](${repo.html_url}) | ${formatNumber(repo.stars)} | ${repo.contributors.unique_contributors} | ${repo.contributors.external_contributors} | ${repo.pulls.external_merged_prs_12mo} | ${repo.releases.releases_total} | ${license}${repo.license?.osi_approved ? ' (OSI)' : ''} | ${repo.community?.health_percentage ?? '—'}% | ${scorecard} | ${criticality} |`;
    })
    .join('\n');
  const packageRows = (data.packages || [])
    .map(
      (pkg) =>
        `| ${pkg.repo} | ${pkg.registry} | \`${pkg.name || '—'}\` | ${pkg.status} | ${pkg.monthly_downloads === null || pkg.monthly_downloads === undefined ? '—' : formatNumber(pkg.monthly_downloads)} | ${pkg.note || ''} |`
    )
    .join('\n');
  return `# Open-source qualification dashboard

Automated, evidence-based snapshot for **[${OWNER}](${OWNER_URL})**. It compares public account data with the current [Claude for Open Source program page](${PROGRAM_URL}) and [Terms and Conditions](${TERMS_URL}).

[![Refresh qualification data](https://github.com/${OWNER}/${DASHBOARD_REPO}/actions/workflows/update.yml/badge.svg)](${DASHBOARD_URL}/actions/workflows/update.yml)

> **Generated:** ${summary.generated_at} · [Detailed report](report.md) · [Methodology](methodology.md) · [Raw snapshot](data/account.json)

${badge('qualification.json', 'maintainer routes verified', '#claude-for-open-source-checks')} ${badge('osi-projects.json', 'OSI-licensed projects', '#maintained-projects')} ${badge('account-age.json', 'GitHub account age', '#general-requirements')} ${badge('external-merged-prs-12mo.json', 'external merged PRs in 12 months', '#claude-for-open-source-checks')} ${badge('external-contributors.json', 'external contributors', '#maintained-projects')} ${badge('dependents.json', 'GitHub dependents', '#additional-metrics')} ${badge('downloads.json', 'verified monthly downloads', '#package-registry-checks')}

## Current assessment

${q.overall.summary}

**No automatic route is a guarantee.** Anthropic reviews applications in context and in its sole discretion. The discretionary Ecosystem Impact Track and manual general requirements are listed below.

**Public snapshot:** ${formatNumber(t.public_repositories)} public repositories (${t.source_repositories} source · ${t.fork_repositories} forks) · ${formatNumber(t.stars_total)} stars · ${formatNumber(t.unique_contributors)} unique contributors · ${formatNumber(t.external_contributors)} external contributors · ${formatNumber(t.external_merged_prs_total)} external merged PRs in source repositories (all time) · ${formatNumber(t.external_merged_prs_authored_12mo)} merged PRs authored in external repositories (12 months) · ${formatNumber(t.dependent_repositories)} dependent repos / ${t.dependent_packages} dependent package(s) · ${formatNumber(t.monthly_downloads_verified)} verified monthly downloads.

## Claude for Open Source checks

Official rules checked: **${formatDate(summary.generated_at)}** · [Program page](${PROGRAM_URL}) · [Terms](${TERMS_URL}) · Application form: [${APPLY_URL}](${APPLY_URL}).

### Track criteria (at least one)

| Criterion | Threshold | Current public evidence | Status | Source |
| --- | --- | --- | --- | --- |
${routeRows}

### General requirements (all required)

| Requirement | Current public evidence | Status | Source |
| --- | --- | --- | --- |
${generalRows}

**How to read this:** “Met” means the public data satisfies a threshold. “Not verified” means public data cannot establish it (or the official dataset has no entry). “Manual / discretionary” needs a person to provide evidence. Exact sources and formulas are in [methodology.md](methodology.md) and [report.md](report.md).

## Maintained projects

Source repositories (non-forks). Forks are listed in the [full report](report.md) and excluded from maintained-project metrics because their upstream history belongs to other projects.

| Repository | Stars | Unique contributors | External contributors | External merged PRs (12 mo) | Releases | License | Community health | Scorecard | Criticality |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
${maintainedRows}

- Releases across maintained projects: **${t.releases_total}** (${t.release_asset_downloads_total} release-asset downloads, context only)
- Recent default-branch commits (90 days): **${formatNumber(t.commits_90d_total)}**
- Largest external-contributor base in one repo (12 months): **${t.max_external_contributors_12mo}** in [${t.max_external_contributors_repo}](${OWNER_URL}/${t.max_external_contributors_repo})
- External contributors in source repositories: **${t.external_contributors}**; unique contributors: **${t.unique_contributors}**

## Package registry checks

Candidate packages come from repository manifests. A package is counted only if the registry metadata links back to the matching \`saftman\` repository. Same-name projects owned by others are excluded.

| Repository | Registry | Package | Status | Monthly downloads | Note |
| --- | --- | --- | --- | ---: | --- |
${packageRows || '| — | — | — | No candidate packages found | — | — |'}

**Verified monthly downloads across owned published packages:** ${formatNumber(t.monthly_downloads_verified)} (threshold: 200,000).

## Additional metrics

- **OpenSSF Criticality Score:** ${data.datasets.criticality.status === 'not_listed' ? `no maintained repository appears in the official snapshot \`${data.datasets.criticality.snapshot || 'unknown'}\`` : data.datasets.criticality.status === 'listed' ? `official score(s) found: ${data.datasets.criticality.matches.map((m) => `${m.repo_url}: ${m.score}`).join(', ')}` : 'official dataset unavailable'} · [Dataset archive](https://github.com/ossf/criticality_score/tree/main/data) · checked ${formatDate(data.datasets.criticality.checked_at)}. An absent entry is not a score of 0.
- **OpenSSF Scorecard:** ${data.datasets.scorecard_summary}. Official API: \`https://api.securityscorecards.dev/projects/github.com/saftman/{repo}\`.
- **deps.dev:** ${data.datasets.depsdev_summary}. Official API: \`https://api.deps.dev/v3alpha/projects/github.com%2Fsaftman%2F{repo}\`.
- **Libraries.io:** ${data.datasets.libraries_io.status === 'unavailable' ? 'unavailable because no API key is configured; no data was scraped or estimated' : `queried (${data.datasets.libraries_io.status})`}.
- **CHAOSS-style derived indicators:** bus factor at 50%, 90-day commits, release counts and GitHub community health. These are derived formulas documented in [methodology.md](methodology.md), not an official CHAOSS score.
- **GitHub contributions:** ${formatNumber(data.external_contributions.authored_merged_prs_total)} merged PRs authored on GitHub in total; ${formatNumber(t.external_merged_prs_authored_12mo)} merged into repositories not owned by \`saftman\` in the last 12 months. [Search link](${data.source_urls.external_prs_search}).

## Data quality and limits

- Public data only; no email addresses, private repos, tokens, or private account data are stored.
- Fork repositories are excluded from contributor and qualification totals; full inventory is in [report.md](report.md).
- GitHub dependents counts are approximate by GitHub’s notice. GitHub’s REST dependents endpoint returned 404 for these repositories; the public dependents page is used and listed as the source.
- Public Events API data covers at most 300 events / 90 days. Search totals and API \`incomplete_results\` flags are preserved in [data/account.json](data/account.json).
- No OpenSSF score, CHAOSS score, download count or dependency count is estimated. Missing data is shown as unavailable or not verified.

## Automation

Daily refresh: **05:23 UTC** in this repository ([workflow](.github/workflows/update.yml)) and **05:47 UTC** for the profile section in \`saftman/saftman\`; both support manual dispatch. The workflow runs tests first, uses only the GitHub-provided token and free public APIs, and commits changed data and Markdown. See [methodology.md](methodology.md#automation) for rate-limit and source details.
`;
}

export function renderReport(data) {
  const summary = data.summary;
  const t = summary.totals;
  const q = summary.qualification;
  const generated = formatDate(data.generated_at);
  const routeRows = q.routes
    .map(
      (route) =>
        `| ${route.title} | ${route.threshold} | ${route.observed} | ${statusText(route.status)} | ${route.note || ''} ${route.sources.map((key) => `[source](${data.source_urls[key] || '#'})`).join(', ')} |`
    )
    .join('\n');
  const generalRows = q.general
    .map(
      (item) =>
        `| ${item.title} | ${item.observed} | ${statusText(item.status)} | ${item.note || ''} ${item.sources.map((key) => `[source](${data.source_urls[key] || '#'})`).join(', ')} |`
    )
    .join('\n');

  const repoRows = data.repositories.maintained
    .map((repo) => {
      const license = repo.license && repo.license.spdx ? repo.license.spdx : '—';
      const scorecard = repo.openssf_scorecard && repo.openssf_scorecard.score !== null ? repo.openssf_scorecard.score : repo.openssf_scorecard?.status || '—';
      const deps = repo.deps_dev?.status || '—';
      const criticality = repo.criticality && repo.criticality.score !== null ? repo.criticality.score : repo.criticality?.status || '—';
      return `| [${repo.name}](${repo.html_url}) | ${repo.fork ? 'fork' : 'source'} | ${formatNumber(repo.stars)} | ${formatNumber(repo.forks)} | ${repo.language || '—'} | ${license}${repo.license?.osi_approved ? ' (OSI)' : ''} | ${formatDate(repo.pushed_at)} | ${repo.releases.releases_total} | ${repo.commits_90d.count}${repo.commits_90d.capped ? '+' : ''} | ${repo.contributors.unique_contributors} | ${repo.contributors.external_contributors} | ${repo.pulls.external_merged_prs_total} / ${repo.pulls.external_merged_prs_12mo} | ${repo.dependents.repositories ?? '—'} / ${repo.dependents.packages ?? '—'} | ${repo.community?.health_percentage ?? '—'}% | ${repo.contributors.bus_factor_50.bus_factor ?? '—'} | ${scorecard} | ${deps} | ${criticality} |`;
    })
    .join('\n');

  const inventoryRows = data.repositories.all
    .map(
      (repo) =>
        `| [${repo.name}](${repo.html_url}) | ${repo.fork ? 'fork' : 'source'} | ${repo.archived ? 'archived' : 'active'} | ${formatNumber(repo.stars)} | ${formatNumber(repo.forks)} | ${repo.language || '—'} | ${repo.license?.spdx || repo.license?.github_api_spdx || '—'} | ${formatDate(repo.pushed_at)} |`
    )
    .join('\n');

  const packageRows = (data.packages || [])
    .map(
      (pkg) =>
        `| ${pkg.repo} | ${pkg.registry} | \`${pkg.name || '—'}\` | ${pkg.declared_private ? 'private' : 'public candidate'} | ${pkg.status} | ${pkg.monthly_downloads === null || pkg.monthly_downloads === undefined ? '—' : formatNumber(pkg.monthly_downloads)} | ${pkg.total_downloads === null || pkg.total_downloads === undefined ? '—' : formatNumber(pkg.total_downloads)} | ${pkg.note || ''} |`
    )
    .join('\n');

  const externalPrRows = (data.external_contributions.authored_merged_external_prs || [])
    .map(
      (pr) =>
        `| [${pr.repo}#${pr.number}](${pr.html_url}) | ${pr.title} | ${formatDate(pr.merged_at)} |`
    )
    .join('\n');

  const repoDetails = data.repositories.maintained
    .map((repo) => {
      const prList = (repo.pulls.external_merged_prs_12mo_list || [])
        .slice(0, 12)
        .map((pr) => `- [#${pr.number} ${pr.title}](${pr.html_url}) — @${pr.author}, merged ${formatDate(pr.merged_at)}`)
        .join('\n');
      const releaseList = (repo.releases.releases || [])
        .slice(0, 8)
        .map((rel) => `- [${rel.tag_name}](${rel.html_url || repo.html_url + '/releases'}) — ${formatDate(rel.published_at)}${rel.prerelease ? ' (prerelease)' : ''}, ${rel.asset_count} asset(s), ${rel.asset_downloads} asset download(s)`)
        .join('\n');
      const pkgList = (repo.packages || [])
        .map((pkg) => `- ${pkg.registry} \`${pkg.name || '—'}\`: ${pkg.status}${pkg.note ? ` — ${pkg.note}` : ''}`)
        .join('\n');
      return `### [${repo.name}](${repo.html_url})

- **Type / state:** ${repo.fork ? 'fork' : 'source repository'} · ${repo.archived ? 'archived' : 'active'} · default branch \`${repo.default_branch || '—'}\`
- **Created / last push:** ${formatDate(repo.created_at)} / ${formatDate(repo.pushed_at)}
- **Stars / forks / open issues+PRs:** ${formatNumber(repo.stars)} / ${formatNumber(repo.forks)} / ${formatNumber(repo.open_issues)}
- **License:** ${repo.license?.spdx || 'none detected'} (${repo.license?.osi_approved ? 'OSI-approved' : 'not verified as OSI-approved'})${repo.license?.source ? ` · evidence: ${repo.license.source}` : ''} · [repository license metadata](${repo.html_url})
- **Contributors:** ${repo.contributors.unique_contributors} identified non-bot · ${repo.contributors.external_contributors} external · ${repo.contributors.anonymous_contributors} anonymous commit entries · bus factor at 50%: ${repo.contributors.bus_factor_50.bus_factor ?? '—'}
- **Merged PRs:** ${repo.pulls.merged_prs_total} total · ${repo.pulls.external_merged_prs_total} external all-time · ${repo.pulls.external_merged_prs_12mo} external in last 12 months (${repo.pulls.unique_external_pr_authors_12mo.length} unique external authors)
- **Dependents (GitHub page):** ${repo.dependents.repositories ?? 'unavailable'} repositories / ${repo.dependents.packages ?? 'unavailable'} packages · [source](${repo.dependents.source_url})
- **Community profile:** health ${repo.community?.health_percentage ?? '—'}% · files: ${(repo.community?.files || []).join(', ') || 'none detected'}
- **Recent default-branch commits (90 days):** ${repo.commits_90d.count}${repo.commits_90d.capped ? '+' : ''}
- **OpenSSF Scorecard:** ${repo.openssf_scorecard?.status || 'not checked'}${repo.openssf_scorecard?.score !== null && repo.openssf_scorecard?.score !== undefined ? ` — score ${repo.openssf_scorecard.score}` : ''} · [API](${repo.openssf_scorecard?.url || 'https://api.securityscorecards.dev/'})
- **deps.dev:** ${repo.deps_dev?.status || 'not checked'} · [API](${repo.deps_dev?.url || 'https://api.deps.dev/'})
- **OpenSSF Criticality:** ${repo.criticality?.status || 'not checked'}${repo.criticality?.score !== null && repo.criticality?.score !== undefined ? ` — score ${repo.criticality.score}` : ''} · [dataset](https://github.com/ossf/criticality_score/tree/main/data)
${releaseList ? `\n**Releases**\n${releaseList}\n` : ''}${prList ? `\n**External merged PRs in last 12 months (up to 12 shown)**\n${prList}\n` : ''}${pkgList ? `\n**Package candidates**\n${pkgList}\n` : ''}`;
    })
    .join('\n');

  return `# Detailed open-source qualification report

**Generated:** ${data.generated_at} · **Account:** [${OWNER}](https://github.com/${OWNER}) · [Dashboard](README.md) · [Methodology](methodology.md) · [Raw snapshot](data/account.json)

Official rules: [Claude for Open Source program page](${PROGRAM_URL}) · [Terms and Conditions](${TERMS_URL}) (checked ${generated}). This report is evidence, not an Anthropic decision.

## 1. Executive summary

${summary.qualification.overall.summary}

- Public repositories: **${t.public_repositories}** (${t.source_repositories} source, ${t.fork_repositories} forks; ${t.archived_public_repositories} archived)
- Unique contributors in source repositories: **${t.unique_contributors}**; external: **${t.external_contributors}**
- External merged PRs in source repositories: **${t.external_merged_prs_total}** all-time, **${t.external_merged_prs_12mo}** in the last 12 months
- Merged PRs authored by \`saftman\` in external repositories: **${t.external_merged_prs_authored_12mo}** in the last 12 months (${t.external_merged_prs_authored_total} all-time)
- Largest external contributor group on one repository in the last 12 months: **${t.max_external_contributors_12mo}** (${t.max_external_contributors_repo})
- GitHub dependents: **${t.dependent_repositories}** repositories, **${t.dependent_packages}** packages (approximate GitHub page counts)
- Verified owned package downloads: **${formatNumber(t.monthly_downloads_verified)}** monthly; **${t.owned_published_packages}** owned published package(s) found
- GitHub account created: **${formatDate(t.account_created_at)}** (${t.account_age_years} years) · qualifying public events in last 90 days: **${t.qualifying_public_events_90d}**
- OSI-licensed maintained source repositories: **${t.osi_source_repositories}**

## 2. Official checklist

### Track criteria (at least one)

| Criterion | Threshold | Current evidence | Status | Notes and exact source |
| --- | --- | --- | --- | --- |
${routeRows}

### General requirements (all required)

| Requirement | Current evidence | Status | Notes and exact source |
| --- | --- | --- | --- |
${generalRows}

### Alternative evidence and manual next steps

${summary.qualification.overall.has_verified_threshold_route ? `Public data verifies at least one threshold route: ${summary.qualification.overall.verified_threshold_routes.join(', ')}. Anthropic still evaluates the application in context.` : `No numeric threshold route is verified by public data yet. The [program page](${PROGRAM_URL}) invites applicants who do not fit a threshold to apply under the discretionary Ecosystem Impact Track and explain why their project matters. The [terms](${TERMS_URL}) list dependents, usage breadth, criticality and the applicant’s role as review factors. This dashboard records those public signals, but the explanation must be written by the applicant and eligibility is not guaranteed.`}

Manual evidence still needed: natural person/age/residence/export restrictions; GitHub good standing; Anthropic employment/household relationship; foundation/language-project maintainer status if claiming that route.

## 3. Maintained source repositories

All public non-fork repositories. Forks are excluded from qualification metrics.

| Repository | Type | Stars | Forks | Language | License | Last push | Releases | Commits 90d | Unique contrib. | External contrib. | Ext. merged PRs all / 12mo | Dependents repos / pkg | Health | Bus factor | Scorecard | deps.dev | Criticality |
| --- | --- | ---: | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
${repoRows}

### Per-repository evidence

${repoDetails}

## 4. All public repositories inventory

| Repository | Type | State | Stars | Forks | Language | License | Last push |
| --- | --- | --- | ---: | ---: | --- | --- | --- |
${inventoryRows}

## 5. External contributions authored by saftman

- All-time merged PRs authored on GitHub: **${data.external_contributions.authored_merged_prs_total}**
- Merged PRs authored in public repositories not owned by \`saftman\` in the last 12 months: **${t.external_merged_prs_authored_12mo}**
- Search query: \`${data.external_contributions.query_external_12mo}\` · [search source](${data.source_urls.external_prs_search})

${externalPrRows ? `| Pull request | Title | Merged |\n| --- | --- | --- |\n${externalPrRows}` : 'No external merged pull requests were returned by the search.'}

## 6. Package registry checks and downloads

| Repository | Registry | Package | Declaration | Status | Monthly downloads | Total downloads | Note |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
${packageRows || '| — | — | — | — | No candidate packages found | — | — | — |'}

Verified monthly downloads total: **${formatNumber(t.monthly_downloads_verified)}**. Package checks failed: **${t.package_check_failed_count}**. Same-name packages from other owners are excluded and never counted.

## 7. Additional open-source metrics

- **OpenSSF Criticality Score:** status **${data.datasets.criticality.status}**; snapshot **${data.datasets.criticality.snapshot || 'unavailable'}**; checked **${data.datasets.criticality.checked_at || '—'}**; dataset commit **${data.datasets.criticality.dataset_commit || '—'}**. ${data.datasets.criticality.note || ''} Source: [official data directory](https://github.com/ossf/criticality_score/tree/main/data).
- **OpenSSF Scorecard:** ${data.datasets.scorecard_summary}. No score is shown when the official API returns 404.
- **deps.dev:** ${data.datasets.depsdev_summary}.
- **Libraries.io:** ${data.datasets.libraries_io.status}${data.datasets.libraries_io.note ? ` — ${data.datasets.libraries_io.note}` : ''}.
- **CHAOSS-style derived metrics:** bus factor at 50% of identified contributor commits, default-branch commits in the last 90 days, releases in the last 12 months, GitHub community-profile health, stars/forks/open issues. These are transparent derived indicators, not an official CHAOSS score.
- **GitHub public events (90-day window):** ${t.public_events_90d} events retrieved, ${t.qualifying_public_events_90d} qualifying (commits, PRs, reviews, releases). GitHub returns at most 300 events / 90 days; this proves activity presence, not full historical volume.
- **Release assets (context only):** ${t.release_asset_downloads_total} downloads across ${t.releases_total} releases; not counted as package-registry downloads.

## 8. Data limitations

- Only public data is collected. Private repositories, email addresses, tokens and non-public profile fields are not stored.
- Forks are included in the inventory but excluded from source-project metrics and qualification checks. Upstream contributors are not attributed to \`saftman\`.
- The GitHub REST dependents endpoint returned HTTP 404 for these repositories; the official public dependents page is parsed and its counts are approximate by GitHub’s notice.
- Public Events API data is capped at 300 events / 90 days. Search totals are stored with their queries and \`incomplete_results\` flags.
- Package download figures require registry ownership verification. A registry failure marks downloads unverified. PyPI has no native download API; an owned PyPI package would use PyPistats’ public-dataset \`last_month\` figure.
- OpenSSF criticality is shown only from the official archived dataset. Absence is “not listed”, not 0. Scorecard and deps.dev results are shown only when their official APIs return a record.
- This repository is not affiliated with Anthropic and is not an official eligibility decision. The program terms can change; the official pages are the authority.

## 9. Collection errors and unavailable values

${(data.errors && data.errors.length ? data.errors.map((err) => `- ${err}`).join('\n') : 'No collection errors were recorded.')}
`;
}
