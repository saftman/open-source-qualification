import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parseNextLink,
  parseLastPage,
  parseDependentsHtml,
  detectLicense,
  summarizeContributors,
  summarizePulls,
  summarizeReleases,
  parseManifests,
  evaluateQualification,
  buildShields,
  renderProfileSection,
  renderMethodology,
} from '../scripts/lib.mjs';

test('parses GitHub pagination links', () => {
  const link =
    '<https://api.github.com/repos/saftman/streamkit/pulls?per_page=100&page=2>; rel="next", ' +
    '<https://api.github.com/repos/saftman/streamkit/pulls?per_page=100&page=7>; rel="last"';
  assert.equal(parseNextLink(link), 'https://api.github.com/repos/saftman/streamkit/pulls?per_page=100&page=2');
  assert.equal(parseLastPage(link), 7);
  assert.equal(parseNextLink(''), null);
  assert.equal(parseLastPage(null), null);
});

test('parses dependents counts from noisy GitHub HTML', () => {
  const html = `
    <svg><path d="M0 0h16v16H0z"></path></svg>
    <a href="/saftman/streamkit/network/dependents?dependent_type=REPOSITORY">17 Repositories</a>
    <a href="/saftman/streamkit/network/dependents?dependent_type=PACKAGE">1 Package</a>
    <p>Repositories that depend on streamkit</p>
  `;
  assert.deepEqual(parseDependentsHtml(html), { repositories: 17, packages: 1 });
  const zero = '<svg><path d="x"></path></svg><a>0 Repositories</a><a>0 Packages</a>';
  assert.deepEqual(parseDependentsHtml(zero), { repositories: 0, packages: 0 });
  assert.deepEqual(parseDependentsHtml('<p>Not available</p>'), {
    repositories: null,
    packages: null,
  });
});

test('detects licenses from API metadata or manifest before license text', () => {
  const mit = detectLicense({ apiSpdx: 'MIT', manifestLicense: null, licenseText: null });
  assert.equal(mit.spdx, 'MIT');
  assert.equal(mit.osi_approved, true);
  assert.equal(mit.source, 'github_license_api');

  const gplOrLater = detectLicense({
    apiSpdx: 'NOASSERTION',
    manifestLicense: 'GPL-3.0-or-later',
    licenseText: 'GNU GENERAL PUBLIC LICENSE Version 3',
  });
  assert.equal(gplOrLater.spdx, 'GPL-3.0-or-later');
  assert.equal(gplOrLater.osi_approved, true);
  assert.equal(gplOrLater.source, 'package_manifest');

  const none = detectLicense({ apiSpdx: null, manifestLicense: null, licenseText: '' });
  assert.equal(none.spdx, null);
  assert.equal(none.osi_approved, false);
});

test('separates bot and external contributors and calculates bus factor', () => {
  const contributors = [
    { login: 'saftman', type: 'User', contributions: 60 },
    { login: 'alice', type: 'User', contributions: 30 },
    { login: 'bob', type: 'User', contributions: 10 },
    { login: 'github-actions[bot]', type: 'Bot', contributions: 500 },
    { type: 'Anonymous', contributions: 5 },
  ];
  const summary = summarizeContributors(contributors, 'saftman');
  assert.equal(summary.unique_contributors, 3);
  assert.equal(summary.external_contributors, 2);
  assert.equal(summary.bot_contributors, 1);
  assert.equal(summary.anonymous_contributors, 1);
  assert.deepEqual(summary.external_contributor_logins, ['alice', 'bob']);
  assert.equal(summary.bus_factor_50.bus_factor, 1);
  assert.equal(summary.bus_factor_50.total_contributions, 100);
});

test('summarizes merged external PRs in the 12-month window', () => {
  const pulls = [
    { number: 1, title: 'old', merged_at: '2025-01-01T00:00:00Z', html_url: 'u1', user: { login: 'alice' } },
    { number: 2, title: 'recent', merged_at: '2026-12-01T00:00:00Z', html_url: 'u2', user: { login: 'bob' } },
    { number: 3, title: 'owner', merged_at: '2026-12-02T00:00:00Z', html_url: 'u3', user: { login: 'saftman' } },
    { number: 4, title: 'bot', merged_at: '2026-12-03T00:00:00Z', html_url: 'u4', user: { login: 'github-actions[bot]' } },
    { number: 5, title: 'open', merged_at: null, html_url: 'u5', user: { login: 'carol' } },
    { number: 6, title: 'recent 2', merged_at: '2026-12-04T00:00:00Z', html_url: 'u6', user: { login: 'bob' } },
  ];
  const summary = summarizePulls(pulls, 'saftman', '2025-12-27T00:00:00Z');
  assert.equal(summary.merged_prs_total, 5);
  assert.equal(summary.external_merged_prs_total, 3);
  assert.equal(summary.external_merged_prs_12mo, 2);
  assert.deepEqual(summary.unique_external_pr_authors_12mo, ['bob']);
  assert.equal(summary.unique_external_pr_authors_total, 2);
  assert.equal(summary.external_merged_prs_12mo_list[0].number, 6);
});

test('summarizes releases without drafts and sums asset downloads', () => {
  const releases = [
    { tag_name: 'v2', draft: false, prerelease: false, published_at: '2026-12-10T00:00:00Z', html_url: 'r2', assets: [{ download_count: 4 }] },
    { tag_name: 'v1', draft: false, prerelease: true, published_at: '2026-11-01T00:00:00Z', html_url: 'r1', assets: [{ download_count: 2 }, { download_count: 1 }] },
    { tag_name: 'draft', draft: true, prerelease: false, published_at: '2026-12-20T00:00:00Z', html_url: 'rd', assets: [] },
  ];
  const summary = summarizeReleases(releases, '2025-12-27T00:00:00Z');
  assert.equal(summary.releases_total, 2);
  assert.equal(summary.releases_12mo, 2);
  assert.equal(summary.prereleases_total, 1);
  assert.equal(summary.asset_downloads_total, 7);
  assert.equal(summary.latest_release.tag_name, 'v2');
});

test('parses package and build manifests', () => {
  const manifests = parseManifests([
    { path: 'streamkit/pyproject.toml', text: '[project]\nname = "streamkit"\nlicense = {text = "MIT"}\n' },
    { path: 'mcrender/package.json', text: JSON.stringify({ name: 'realtm-render-studio', private: true, license: 'GPL-3.0-or-later', repository: { url: 'https://github.com/saftman/mcrender' } }) },
    { path: 'mcrender/launcher/Cargo.toml', text: '[package]\nname = "realtm-launcher"\npublish = false\n' },
    { path: 'realfit/app/build.gradle.kts', text: 'plugins { id("com.android.application") }\n' },
  ]);
  assert.equal(manifests[0].ecosystem, 'pypi');
  assert.equal(manifests[0].name, 'streamkit');
  assert.equal(manifests[0].manifest_license, 'MIT');
  assert.equal(manifests[1].declared_private, true);
  assert.equal(manifests[1].manifest_license, 'GPL-3.0-or-later');
  assert.equal(manifests[2].declared_private, true);
  assert.equal(manifests[3].published_package, false);
  assert.equal(manifests[3].ecosystem, 'android');
});

test('evaluates official thresholds without inventing missing scores', () => {
  const metrics = {
    dependent_repositories: 17,
    dependent_packages: 1,
    monthly_downloads_verified: 0,
    package_check_failed: false,
    external_merged_prs_authored_12mo: 13,
    max_external_contributors_12mo: 10,
    criticality_listed: false,
    max_criticality_score: null,
    criticality_unavailable: false,
    account_older_than_two_years: true,
    account_created_at: '2021-03-04T11:30:29Z',
    account_age_years: 5.82,
    qualifying_public_events_90d: 89,
    osi_source_repositories: 6,
  };
  const result = evaluateQualification(metrics);
  const byId = Object.fromEntries(result.routes.map((route) => [route.id, route]));
  assert.equal(byId.dependents.status, 'not_met');
  assert.equal(byId.downloads.status, 'not_met');
  assert.equal(byId.external_prs.status, 'not_met');
  assert.equal(byId.community.status, 'not_met');
  assert.equal(byId.criticality.status, 'unverified');
  assert.equal(byId.ecosystem.status, 'manual');
  assert.equal(result.overall.has_verified_threshold_route, false);
  assert.equal(result.overall.maintainer_route_count, 6);

  const listedBelow = evaluateQualification({ ...metrics, criticality_listed: true, max_criticality_score: 0.2 });
  assert.equal(listedBelow.routes.find((route) => route.id === 'criticality').status, 'not_met');
  const listedAbove = evaluateQualification({ ...metrics, criticality_listed: true, max_criticality_score: 0.4 });
  assert.equal(listedAbove.routes.find((route) => route.id === 'criticality').status, 'met');
  const downloadsFailed = evaluateQualification({ ...metrics, package_check_failed: true });
  assert.equal(downloadsFailed.routes.find((route) => route.id === 'downloads').status, 'unverified');
  const thresholdMet = evaluateQualification({
    ...metrics,
    dependent_repositories: 500,
    external_merged_prs_authored_12mo: 100,
    max_external_contributors_12mo: 20,
    monthly_downloads_verified: 200000,
  });
  assert.equal(thresholdMet.overall.met_route_count, 4);
  assert.equal(thresholdMet.overall.has_verified_threshold_route, true);
});

test('renders profile section markers, badges and the methodology', () => {
  const metrics = {
    dependent_repositories: 17,
    dependent_packages: 1,
    monthly_downloads_verified: 0,
    package_check_failed: false,
    external_merged_prs_authored_12mo: 13,
    max_external_contributors_12mo: 10,
    criticality_listed: false,
    max_criticality_score: null,
    criticality_unavailable: false,
    account_older_than_two_years: true,
    account_created_at: '2021-03-04T11:30:29Z',
    account_age_years: 5.82,
    qualifying_public_events_90d: 89,
    osi_source_repositories: 6,
  };
  const qualification = evaluateQualification(metrics);
  const summary = {
    generated_at: '2026-12-27T15:47:55.000Z',
    totals: {
      ...metrics,
      account_age_years: 5.82,
      external_contributors: 11,
      external_merged_prs_total: 25,
      max_external_contributors_repo: 'streamkit',
    },
    qualification,
  };
  const section = renderProfileSection(summary);
  assert.match(section, /^<!-- open-source-qualification:start -->/);
  assert.match(section, /<!-- open-source-qualification:end -->$/);
  assert.match(section, /img\.shields\.io\/endpoint/);
  assert.match(section, /17 dependent repositories/);
  assert.match(section, /10 unique external contributors/);
  assert.match(section, /No numeric threshold route is verified/);

  const shields = buildShields(summary);
  assert.equal(Object.keys(shields).length, 9);
  const parsed = JSON.parse(shields['qualification.json']);
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.message, '0 / 6');
  const methodology = renderMethodology();
  assert.match(methodology, /Terms and Conditions/);
  assert.match(methodology, /OpenSSF Criticality/);
  assert.match(methodology, /Name collision|ownership/);
});
