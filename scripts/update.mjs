#!/usr/bin/env node
import { createGunzip } from 'node:zlib';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import {
  OWNER,
  DASHBOARD_REPO,
  DASHBOARD_URL,
  PROGRAM_URL,
  TERMS_URL,
  APPLY_URL,
  isBotLogin,
  parseNextLink,
  parseLastPage,
  parseDependentsHtml,
  normalizeSpdx,
  detectLicense,
  summarizeContributors,
  summarizePulls,
  summarizeReleases,
  parseManifests,
  evaluateQualification,
  formatDate,
  formatNumber,
  buildShields,
  renderReadme,
  renderReport,
  renderMethodology,
  renderProfileSection,
} from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');
const SHIELDS_DIR = path.join(DATA_DIR, 'shields');
const API = 'https://api.github.com';
const NOW = process.env.QUALIFICATION_NOW ? new Date(process.env.QUALIFICATION_NOW) : new Date();
const SINCE_12MO = new Date(NOW.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
const SINCE_90D = new Date(NOW.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const UA = 'saftman-open-source-qualification/1.0';

const errors = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body,
    allow404 = true,
    allow409 = false,
    retries = 2,
    expectText = false,
  } = options;
  const requestHeaders = { 'User-Agent': UA, ...headers };
  if (url.startsWith(`${API}/`) && TOKEN) {
    requestHeaders.Authorization = `Bearer ${TOKEN}`;
  }
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    let res;
    try {
      res = await fetch(url, { method, headers: requestHeaders, body });
    } catch (error) {
      if (attempt < retries) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      throw new Error(`network error for ${url}: ${error.message}`);
    }
    if (res.status === 204) return { status: 204, data: null, headers: res.headers };
    if (res.status === 404 && allow404) return { status: 404, data: null, headers: res.headers };
    if (res.status === 409 && allow409) return { status: 409, data: null, headers: res.headers };
    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining');
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      if (remaining !== '0' && attempt < retries) {
        await sleep(Math.min(Math.max(retryAfter, 1), 20) * 1000);
        continue;
      }
      const reset = res.headers.get('x-ratelimit-reset');
      const resetNote = reset ? ` (reset ${new Date(Number(reset) * 1000).toISOString()})` : '';
      const text = await res.text();
      throw new Error(`${method} ${url} -> HTTP ${res.status}: ${text.slice(0, 180)}${resetNote}`);
    }
    if (res.status >= 500 && attempt < retries) {
      await sleep(750 * (attempt + 1));
      continue;
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${method} ${url} -> HTTP ${res.status}: ${text.slice(0, 220)}`);
    }
    const data = expectText ? await res.text() : await res.json();
    return { status: res.status, data, headers: res.headers };
  }
  throw new Error(`request failed after retries: ${url}`);
}

async function ghPaged(pathname) {
  let url = pathname.startsWith('http') ? pathname : `${API}${pathname}`;
  const items = [];
  for (let page = 0; page < 20 && url; page += 1) {
    const res = await request(url);
    if (Array.isArray(res.data)) items.push(...res.data);
    url = parseNextLink(res.headers.get('link'));
  }
  return items;
}

async function rawFile(fullName, branch, filePath) {
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const url = `${API}/repos/${fullName}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;
  try {
    const res = await request(url, {
      headers: { Accept: 'application/vnd.github.raw+json' },
      expectText: true,
      allow404: true,
    });
    return res.status === 200 ? res.data : null;
  } catch (error) {
    errors.push(`content ${fullName}/${filePath}: ${error.message}`);
    return null;
  }
}

async function safe(label, fallback, fn) {
  try {
    return await fn();
  } catch (error) {
    errors.push(`${label}: ${error.message}`);
    return fallback;
  }
}

function normalizeRepo(raw) {
  const apiLicense = raw.license && raw.license.spdx_id ? raw.license.spdx_id : null;
  return {
    name: raw.name,
    full_name: raw.full_name,
    html_url: raw.html_url,
    description: raw.description || '',
    fork: Boolean(raw.fork),
    archived: Boolean(raw.archived),
    language: raw.language || null,
    stars: Number(raw.stargazers_count) || 0,
    forks: Number(raw.forks_count) || 0,
    open_issues: Number(raw.open_issues_count) || 0,
    created_at: raw.created_at || '',
    updated_at: raw.updated_at || '',
    pushed_at: raw.pushed_at || '',
    default_branch: raw.default_branch || null,
    has_issues: Boolean(raw.has_issues),
    has_discussions: Boolean(raw.has_discussions),
    homepage: raw.homepage || '',
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    license: {
      spdx: normalizeSpdx(apiLicense),
      name: raw.license && raw.license.name ? raw.license.name : null,
      github_api_spdx: apiLicense,
      source: apiLicense ? 'github_license_api' : null,
      evidence_url: null,
      osi_approved: false,
      manifest_license: null,
    },
  };
}

async function fetchManifestsAndLicense(repo) {
  if (!repo.default_branch) return { paths: [], manifests: [], licenseText: null, licensePath: null };
  const treeRes = await safe(`tree ${repo.full_name}`, { data: null }, () =>
    request(
      `${API}/repos/${repo.full_name}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`,
      { allow404: true, allow409: true }
    )
  );
  const paths = (treeRes.data && Array.isArray(treeRes.data.tree) ? treeRes.data.tree : [])
    .filter((item) => item.type === 'blob')
    .map((item) => item.path);
  const licensePath =
    paths.find((item) => /^(LICENSE|LICENSE\.md|LICENSE\.txt|COPYING|COPYING\.md)$/i.test(item)) ||
    null;
  const manifestPaths = paths
    .filter((item) => item.split('/').length <= 2)
    .filter((item) =>
      /^(?:pyproject\.toml|package\.json|Cargo\.toml|go\.mod|build\.gradle\.kts|build\.gradle)$/i.test(
        item.split('/').pop()
      )
    )
    .filter((item) => !/(^|\/)(node_modules|vendor)\//.test(item));
  const manifests = [];
  for (const manifestPath of manifestPaths.slice(0, 8)) {
    const text = await rawFile(repo.full_name, repo.default_branch, manifestPath);
    if (text !== null) manifests.push({ path: manifestPath, text });
  }
  const licenseText = licensePath
    ? await rawFile(repo.full_name, repo.default_branch, licensePath)
    : null;
  return { paths, manifests, licenseText, licensePath };
}

function packageResult(repoName, candidate) {
  if (candidate.declared_private) {
    return {
      repo: repoName,
      registry: candidate.registry,
      name: candidate.name,
      declared_private: true,
      status: 'not_published_private',
      monthly_downloads: null,
      total_downloads: null,
      note: 'Manifest declares the package private or publish=false; no public registry download metric.',
      registry_url: null,
      checked_at: NOW.toISOString(),
    };
  }
  if (candidate.published_package === false) {
    return {
      repo: repoName,
      registry: candidate.registry,
      name: candidate.name,
      declared_private: false,
      status: 'not_a_registry_package',
      monthly_downloads: null,
      total_downloads: null,
      note: candidate.note || 'No public package-registry download metric for this artifact type.',
      registry_url: null,
      checked_at: NOW.toISOString(),
    };
  }
  return null;
}

async function checkPackageCandidate(repoName, candidate) {
  const base = {
    repo: repoName,
    registry: candidate.registry,
    name: candidate.name,
    declared_private: false,
    status: 'check_failed',
    monthly_downloads: null,
    total_downloads: null,
    note: '',
    registry_url: null,
    checked_at: NOW.toISOString(),
  };
  const expected = `github.com/${OWNER}/${repoName}`.toLowerCase();
  try {
    if (candidate.ecosystem === 'pypi') {
      const registryUrl = `https://pypi.org/pypi/${encodeURIComponent(candidate.name)}/json`;
      const res = await request(registryUrl, { allow404: true });
      if (res.status === 404) {
        return {
          ...base,
          status: 'not_published',
          registry_url: `https://pypi.org/project/${encodeURIComponent(candidate.name)}/`,
          note: 'No PyPI project with this name was found; not published on PyPI.',
        };
      }
      const info = (res.data && res.data.info) || {};
      const urls = [
        info.home_page,
        info.download_url,
        ...Object.values(info.project_urls || {}),
      ]
        .filter(Boolean)
        .map(String);
      const owned = urls.some((url) => url.toLowerCase().replace(/^git\+/, '').includes(expected));
      if (!owned) {
        return {
          ...base,
          status: 'name_collision',
          registry_url: `https://pypi.org/project/${encodeURIComponent(info.name || candidate.name)}/`,
          ownership_check: { expected_url_fragment: expected, linked_urls_checked: urls.length },
          note: 'A same-name PyPI project exists, but its metadata does not link to the matching saftman repository. Excluded from downloads.',
        };
      }
      let monthly = null;
      let downloadsNote = 'PyPI has no native download API; monthly figure from PyPistats.';
      try {
        const stats = await request(
          `https://pypistats.org/api/packages/${encodeURIComponent(candidate.name)}/recent`,
          { allow404: true, retries: 1 }
        );
        if (stats.status === 200 && stats.data && stats.data.data) {
          monthly = Number(stats.data.data.last_month);
          if (!Number.isFinite(monthly)) monthly = null;
        } else {
          downloadsNote = 'Owned PyPI package found, but PyPistats download data was unavailable.';
        }
      } catch (error) {
        downloadsNote = `Owned PyPI package found, but PyPistats download lookup failed: ${error.message}`;
      }
      return {
        ...base,
        status: 'published_owned',
        monthly_downloads: monthly,
        registry_url: `https://pypi.org/project/${encodeURIComponent(candidate.name)}/`,
        downloads_source_url: `https://pypistats.org/packages/${encodeURIComponent(candidate.name)}`,
        ownership_check: { expected_url_fragment: expected, linked_urls_checked: urls.length },
        note: downloadsNote,
      };
    }
    if (candidate.ecosystem === 'npm') {
      const registryUrl = `https://registry.npmjs.org/${encodeURIComponent(candidate.name)}`;
      const res = await request(registryUrl, { allow404: true });
      if (res.status === 404) {
        return {
          ...base,
          status: 'not_published',
          registry_url: `https://www.npmjs.com/package/${encodeURIComponent(candidate.name)}`,
          note: 'No npm package with this name was found; not published on npm.',
        };
      }
      const repoField = res.data && res.data.repository;
      const repoUrl =
        typeof repoField === 'string'
          ? repoField
          : repoField && repoField.url
            ? repoField.url
            : '';
      const owned = repoUrl.toLowerCase().replace(/^git\+/, '').includes(expected);
      if (!owned) {
        return {
          ...base,
          status: 'name_collision',
          registry_url: `https://www.npmjs.com/package/${encodeURIComponent(candidate.name)}`,
          ownership_check: { expected_url_fragment: expected, manifest_repository_url: candidate.manifest_repository_url || '' },
          note: 'A same-name npm package exists, but its repository metadata does not link to the matching saftman repository. Excluded from downloads.',
        };
      }
      let monthly = null;
      let downloadsNote = 'Monthly downloads from the official npm downloads API.';
      try {
        const downloads = await request(
          `https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(candidate.name)}`,
          { allow404: true, retries: 1 }
        );
        if (downloads.status === 200 && downloads.data) {
          monthly = Number(downloads.data.downloads);
          if (!Number.isFinite(monthly)) monthly = null;
        } else {
          downloadsNote = 'Owned npm package found, but npm download data was unavailable.';
        }
      } catch (error) {
        downloadsNote = `Owned npm package found, but npm download lookup failed: ${error.message}`;
      }
      return {
        ...base,
        status: 'published_owned',
        monthly_downloads: monthly,
        registry_url: `https://www.npmjs.com/package/${encodeURIComponent(candidate.name)}`,
        downloads_source_url: `https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(candidate.name)}`,
        ownership_check: { expected_url_fragment: expected },
        note: downloadsNote,
      };
    }
    if (candidate.ecosystem === 'crates.io') {
      const registryUrl = `https://crates.io/api/v1/crates/${encodeURIComponent(candidate.name)}`;
      const res = await request(registryUrl, { allow404: true });
      if (res.status === 404) {
        return {
          ...base,
          status: 'not_published',
          registry_url: `https://crates.io/crates/${encodeURIComponent(candidate.name)}`,
          note: 'No crates.io crate with this name was found; not published on crates.io.',
        };
      }
      const crate = (res.data && res.data.crate) || {};
      const repoUrl = crate.repository || '';
      const owned = repoUrl.toLowerCase().replace(/^git\+/, '').includes(expected);
      if (!owned) {
        return {
          ...base,
          status: 'name_collision',
          registry_url: `https://crates.io/crates/${encodeURIComponent(candidate.name)}`,
          ownership_check: { expected_url_fragment: expected, repository_url: repoUrl || null },
          note: 'A same-name crate exists, but its repository metadata does not link to the matching saftman repository. Excluded.',
        };
      }
      return {
        ...base,
        status: 'published_owned',
        total_downloads: Number.isFinite(Number(crate.downloads)) ? Number(crate.downloads) : null,
        monthly_downloads: null,
        registry_url: `https://crates.io/crates/${encodeURIComponent(candidate.name)}`,
        ownership_check: { expected_url_fragment: expected },
        note: 'crates.io API reports total downloads only; no monthly figure is inferred.',
      };
    }
    return {
      ...base,
      status: 'not_a_registry_package',
      note: candidate.note || 'No public registry lookup is defined for this manifest type.',
    };
  } catch (error) {
    return {
      ...base,
      status: 'check_failed',
      note: `Registry lookup failed: ${error.message}`,
    };
  }
}

async function fetchMaintainedRepo(repo) {
  const full = repo.full_name;
  const contributorsRaw = await safe(`contributors ${full}`, null, () =>
    ghPaged(`/repos/${full}/contributors?anon=1&per_page=100`)
  );
  const pullsRaw = await safe(`pulls ${full}`, null, () =>
    ghPaged(`/repos/${full}/pulls?state=closed&per_page=100&sort=updated&direction=desc`)
  );
  const releasesRaw = await safe(`releases ${full}`, null, () =>
    ghPaged(`/repos/${full}/releases?per_page=100`)
  );
  const commitsRes = await safe(`commits90 ${full}`, null, () =>
    request(
      `${API}/repos/${full}/commits?since=${encodeURIComponent(SINCE_90D)}&per_page=1`,
      { allow409: true }
    )
  );
  const community = await safe(`community ${full}`, null, async () => {
    const res = await request(`${API}/repos/${full}/community/profile`, { allow404: true });
    if (res.status !== 200 || !res.data) return null;
    return {
      health_percentage: res.data.health_percentage ?? null,
      files: Object.entries(res.data.files || {})
        .filter(([, value]) => Boolean(value))
        .map(([key]) => key)
        .sort(),
      source_url: `${API}/repos/${full}/community/profile`,
    };
  });
  const dependents = await safe(`dependents ${full}`, null, async () => {
    const url = `https://github.com/${full}/network/dependents`;
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; saftman-open-source-qualification/1.0)' },
        });
        if (!res.ok) {
          lastError = `HTTP ${res.status}`;
          if (res.status === 404) break;
          await sleep(400 * (attempt + 1));
          continue;
        }
        const html = await res.text();
        const parsed = parseDependentsHtml(html);
        return {
          repositories: parsed.repositories,
          packages: parsed.packages,
          status: parsed.repositories === null && parsed.packages === null ? 'unavailable' : 'parsed',
          approximate: true,
          source_url: url,
          note: 'Counts parsed from the public GitHub Dependency Graph page; GitHub states they are approximate.',
        };
      } catch (error) {
        lastError = error.message;
        await sleep(400 * (attempt + 1));
      }
    }
    return {
      repositories: null,
      packages: null,
      status: 'unavailable',
      approximate: true,
      source_url: url,
      note: `Dependents page unavailable${lastError ? `: ${lastError}` : ''}`,
    };
  });
  const scorecard = await safe(`scorecard ${full}`, null, async () => {
    const url = `https://api.securityscorecards.dev/projects/github.com/${full}`;
    const res = await request(url, { allow404: true, retries: 1 });
    if (res.status === 404) {
      return {
        status: 'no_published_result',
        score: null,
        url,
        note: 'Official Scorecard API returned HTTP 404 (no published result found at collection time).',
      };
    }
    const d = res.data || {};
    return {
      status: 'available',
      score: Number.isFinite(Number(d.score)) ? Number(d.score) : null,
      date: d.date || null,
      scorecard_version: d.scorecard?.version || null,
      commit: d.repo?.commit || null,
      checks: Array.isArray(d.checks)
        ? d.checks.map((check) => ({ name: check.name, score: check.score }))
        : [],
      url,
    };
  });
  const depsDev = await safe(`deps.dev ${full}`, null, async () => {
    const projectId = encodeURIComponent(`github.com/${full}`);
    const url = `https://api.deps.dev/v3alpha/projects/${projectId}`;
    const res = await request(url, { allow404: true, retries: 1 });
    if (res.status === 404) {
      return {
        status: 'not_indexed',
        url,
        note: 'deps.dev project API returned HTTP 404 (project not indexed at collection time).',
      };
    }
    return {
      status: 'indexed',
      project_key: res.data?.projectKey || null,
      scorecard: res.data?.scorecard || null,
      url,
    };
  });

  const manifestData = await fetchManifestsAndLicense(repo);
  const manifests = parseManifests(manifestData.manifests);
  const manifestLicense =
    (manifests.find((item) => item.manifest_license) || {}).manifest_license || null;
  const license = detectLicense({
    apiSpdx: repo.license?.github_api_spdx,
    manifestLicense,
    licenseText: manifestData.licenseText,
  });
  license.evidence_url = manifestData.licensePath
    ? `https://github.com/${full}/blob/${encodeURIComponent(repo.default_branch)}/${manifestData.licensePath}`
    : null;
  license.api_url = `${API}/repos/${full}`;
  repo.license = license;

  const packages = [];
  for (const candidate of manifests) {
    const fixed = packageResult(repo.name, candidate);
    if (fixed) {
      packages.push(fixed);
    } else {
      packages.push(await checkPackageCandidate(repo.name, candidate));
    }
  }

  const contributorSummary = summarizeContributors(contributorsRaw || [], OWNER);
  const pullSummary = summarizePulls(pullsRaw || [], OWNER, SINCE_12MO);
  const releaseSummary = summarizeReleases(releasesRaw || [], SINCE_12MO);
  const linkHeader = commitsRes?.headers?.get('link') || null;
  let commitCount = 0;
  if (commitsRes && commitsRes.status === 200 && Array.isArray(commitsRes.data)) {
    if (commitsRes.data.length > 0) {
      commitCount = parseLastPage(linkHeader) || commitsRes.data.length;
    }
  }
  return {
    ...repo,
    contributors: contributorSummary,
    pulls: pullSummary,
    releases: releaseSummary,
    commits_90d: {
      count: commitCount,
      capped: false,
      source_url: `${API}/repos/${full}/commits?since=${encodeURIComponent(SINCE_90D)}&per_page=1`,
    },
    community,
    dependents: dependents || {
      repositories: null,
      packages: null,
      status: 'unavailable',
      approximate: true,
      source_url: `https://github.com/${full}/network/dependents`,
    },
    openssf_scorecard: scorecard || {
      status: 'unavailable',
      score: null,
      url: `https://api.securityscorecards.dev/projects/github.com/${full}`,
    },
    deps_dev: depsDev || {
      status: 'unavailable',
      url: `https://api.deps.dev/v3alpha/projects/${encodeURIComponent(`github.com/${full}`)}`,
    },
    package_candidates: manifests,
    packages,
    tree_paths_count: manifestData.paths.length,
    license_path: manifestData.licensePath,
  };
}

async function scanGzipLines(url, needle, onLine) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status} for ${url}`);
  const nodeStream = Readable.fromWeb(res.body);
  const lines = createInterface({
    input: nodeStream.pipe(createGunzip()),
    crlfDelay: Infinity,
  });
  let matched = 0;
  for await (const line of lines) {
    if (line.includes(needle)) {
      matched += 1;
      await onLine(line);
    }
  }
  return matched;
}

async function fetchCriticality(previous) {
  const checkedAt = NOW.toISOString();
  try {
    const contentsRes = await request(`${API}/repos/ossf/criticality_score/contents/data`, {
      allow404: true,
    });
    if (contentsRes.status !== 200 || !Array.isArray(contentsRes.data)) {
      return {
        status: 'unavailable',
        snapshot: null,
        checked_at: checkedAt,
        dataset_commit: null,
        matches: [],
        urls_matches: [],
        note: 'Official OpenSSF Criticality data directory could not be read; no score is inferred.',
      };
    }
    const files = contentsRes.data.filter((item) => item.type === 'file').map((item) => item.name);
    const commitsRes = await safe('criticality commits', null, () =>
      request(`${API}/repos/ossf/criticality_score/commits?path=data&per_page=1`, {
        allow404: true,
      })
    );
    const commit = commitsRes && Array.isArray(commitsRes.data) ? commitsRes.data[0] : null;
    const commitSha = commit?.sha || null;
    if (
      previous &&
      previous.dataset_commit &&
      previous.dataset_commit === commitSha &&
      ['listed', 'not_listed'].includes(previous.status) &&
      previous.checked_at
    ) {
      return { ...previous, checked_at: checkedAt, reused: true };
    }
    const jsonCandidates = files.filter((name) => /_all\.json\.gz$/.test(name)).sort();
    const urlCandidates = files.filter((name) => /_github_urls\.csv\.gz$/.test(name)).sort();
    const snapshot = jsonCandidates[jsonCandidates.length - 1] || null;
    const urlsSnapshot = urlCandidates[urlCandidates.length - 1] || null;
    const matches = [];
    const seen = new Set();
    if (snapshot) {
      await scanGzipLines(
        `https://raw.githubusercontent.com/ossf/criticality_score/main/data/${snapshot}`,
        'saftman',
        async (line) => {
          let obj;
          try {
            obj = JSON.parse(line);
          } catch {
            return;
          }
          const repoUrl = obj && obj.repo && obj.repo.url ? String(obj.repo.url) : '';
          if (!repoUrl.toLowerCase().includes(`github.com/${OWNER.toLowerCase()}/`)) return;
          if (seen.has(repoUrl.toLowerCase())) return;
          seen.add(repoUrl.toLowerCase());
          const scoreValue = Number(obj.default_score);
          matches.push({
            repo_url: repoUrl,
            score: Number.isFinite(scoreValue) ? scoreValue : null,
            score_raw: obj.default_score ?? null,
            collection_date: obj.collection_date || null,
            worker_commit_id: obj.worker_commit_id || null,
            dependent_count: obj.depsdev?.dependent_count ?? null,
          });
        }
      );
    }
    const urlsMatches = [];
    if (urlsSnapshot) {
      await scanGzipLines(
        `https://raw.githubusercontent.com/ossf/criticality_score/main/data/${urlsSnapshot}`,
        `github.com/${OWNER}/`,
        async (line) => {
          const value = line.split(',')[0].trim();
          if (value && !urlsMatches.includes(value)) urlsMatches.push(value);
        }
      );
    }
    matches.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    return {
      status: matches.length ? 'listed' : 'not_listed',
      snapshot,
      urls_snapshot: urlsSnapshot,
      checked_at: checkedAt,
      dataset_commit: commitSha,
      dataset_commit_date: commit?.commit?.committer?.date || null,
      matches,
      urls_matches: urlsMatches,
      dataset_urls: [
        snapshot
          ? `https://raw.githubusercontent.com/ossf/criticality_score/main/data/${snapshot}`
          : null,
        urlsSnapshot
          ? `https://raw.githubusercontent.com/ossf/criticality_score/main/data/${urlsSnapshot}`
          : null,
      ].filter(Boolean),
      note: matches.length
        ? 'Official OpenSSF Criticality record(s) found for saftman repository URL(s).'
        : 'No maintained saftman repository appears in this official OpenSSF Criticality dataset snapshot. Absence is recorded as not listed, not as a score of 0.',
    };
  } catch (error) {
    errors.push(`criticality dataset: ${error.message}`);
    return {
      status: 'unavailable',
      snapshot: null,
      checked_at: checkedAt,
      dataset_commit: null,
      matches: [],
      urls_matches: [],
      note: `Official OpenSSF Criticality dataset could not be checked: ${error.message}. No score is inferred.`,
    };
  }
}

async function fetchExternalContributions() {
  async function searchAll(query, perPage = 100) {
    let url = `${API}/search/issues?q=${encodeURIComponent(query)}&per_page=${perPage}&sort=updated&order=desc`;
    const items = [];
    let total = 0;
    let incomplete = false;
    for (let page = 0; page < 10 && url; page += 1) {
      const res = await request(url, { allow404: false });
      total = Number(res.data?.total_count) || 0;
      incomplete = Boolean(res.data?.incomplete_results);
      if (Array.isArray(res.data?.items)) items.push(...res.data.items);
      url = parseNextLink(res.headers.get('link'));
      if (items.length >= total) break;
    }
    return { total_count: total, incomplete_results: incomplete, items, query };
  }
  const externalQuery = `is:pr is:merged author:${OWNER} -user:${OWNER}`;
  const external12Query = `${externalQuery} merged:>=${SINCE_12MO.slice(0, 10)}`;
  const allAuthored = await searchAll(`is:pr is:merged author:${OWNER}`, 100);
  const externalAll = await searchAll(externalQuery, 100);
  const external12 = await searchAll(external12Query, 100);
  const mapItem = (item) => {
    const parts = String(item.repository_url || '').split('/');
    return {
      repo: parts[parts.length - 1] || '',
      number: item.number,
      title: item.title || '',
      html_url: item.html_url || '',
      merged_at: item.pull_request?.merged_at || item.closed_at || null,
      created_at: item.created_at || null,
    };
  };
  const items = externalAll.items.map(mapItem).sort(
    (a, b) => new Date(b.merged_at || 0).getTime() - new Date(a.merged_at || 0).getTime()
  );
  return {
    query_all: `is:pr is:merged author:${OWNER}`,
    query_external: externalQuery,
    query_external_12mo: external12Query,
    authored_merged_prs_total: allAuthored.total_count,
    authored_merged_prs_incomplete: allAuthored.incomplete_results,
    authored_merged_external_prs_total: externalAll.total_count,
    authored_merged_external_prs_incomplete: externalAll.incomplete_results,
    authored_merged_external_prs_12mo: external12.total_count,
    authored_merged_external_prs_12mo_incomplete: external12.incomplete_results,
    authored_merged_external_prs: items,
    authored_merged_external_prs_complete:
      items.length >= externalAll.total_count && !externalAll.incomplete_results,
  };
}

async function fetchPublicActivity() {
  const events = [];
  for (let page = 1; page <= 3; page += 1) {
    try {
      const res = await request(
        `${API}/users/${OWNER}/events/public?per_page=100&page=${page}`,
        { allow404: true }
      );
      if (res.status !== 200 || !Array.isArray(res.data) || res.data.length === 0) break;
      events.push(...res.data);
      if (res.data.length < 100) break;
    } catch (error) {
      errors.push(`public events page ${page}: ${error.message}`);
      break;
    }
  }
  const cutoff = new Date(SINCE_90D).getTime();
  const inWindow = events.filter((event) => new Date(event.created_at).getTime() >= cutoff);
  const qualifyingTypes = new Set([
    'PushEvent',
    'PullRequestEvent',
    'PullRequestReviewEvent',
    'ReleaseEvent',
  ]);
  const qualifying = inWindow.filter((event) => qualifyingTypes.has(event.type));
  const counts = {};
  for (const event of inWindow) counts[event.type] = (counts[event.type] || 0) + 1;
  const recent = qualifying.slice(0, 12).map((event) => ({
    type: event.type,
    repo: event.repo?.name || null,
    created_at: event.created_at,
  }));
  return {
    source_url: `https://api.github.com/users/${OWNER}/events/public`,
    feed_cap_note: 'GitHub public Events API returns at most 300 events over 90 days; presence is verified, full history is not.',
    events_retrieved: events.length,
    public_events_90d: inWindow.length,
    qualifying_public_events_90d: qualifying.length,
    qualifying_event_types: [...qualifyingTypes],
    event_type_counts_90d: counts,
    recent_qualifying_events: recent,
    latest_public_event_at: inWindow.length ? inWindow[0].created_at : null,
  };
}

function eventIsOsiLicense(license) {
  return Boolean(license && license.osi_approved);
}

async function main() {
  if (!TOKEN) {
    console.warn(
      'GITHUB_TOKEN / GH_TOKEN is not set. The script will use unauthenticated GitHub API limits and may fail.'
    );
  }
  console.log(`Collecting public data for ${OWNER}${TOKEN ? ' (authenticated)' : ' (unauthenticated)'}...`);
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(SHIELDS_DIR, { recursive: true });

  let previousData = null;
  try {
    previousData = JSON.parse(await readFile(path.join(DATA_DIR, 'account.json'), 'utf8'));
  } catch {
    previousData = null;
  }

  const userRes = await request(`${API}/users/${OWNER}`, { allow404: false });
  const user = userRes.data;
  const accountCreated = new Date(user.created_at);
  const accountAgeDays = Math.floor((NOW.getTime() - accountCreated.getTime()) / (24 * 60 * 60 * 1000));
  const accountAgeYears = Number((accountAgeDays / 365.25).toFixed(2));

  const rawRepos = await ghPaged('/user/repos?affiliation=owner&visibility=public&sort=pushed&per_page=100');
  const publicRepos = rawRepos
    .filter((repo) => !repo.private)
    .map(normalizeRepo)
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime());
  const sourceRepos = publicRepos.filter((repo) => !repo.fork);
  console.log(
    `Public repositories: ${publicRepos.length} (${sourceRepos.length} source, ${publicRepos.length - sourceRepos.length} forks)`
  );

  const maintained = [];
  for (const repo of sourceRepos) {
    process.stdout.write(`  ${repo.name}... `);
    const detail = await fetchMaintainedRepo(repo);
    maintained.push(detail);
    console.log(
      `${detail.contributors.unique_contributors} contributors, ${detail.pulls.external_merged_prs_12mo} external PRs/12mo, ${detail.packages.length} package candidate(s)`
    );
  }

  const criticality = await fetchCriticality(previousData?.datasets?.criticality || null);
  for (const repo of maintained) {
    const match = criticality.matches.find(
      (item) => item.repo_url.toLowerCase().replace(/\/$/, '') === `https://github.com/${OWNER}/${repo.name}`.toLowerCase()
    );
    repo.criticality = match
      ? {
          status: 'listed',
          score: match.score,
          score_raw: match.score_raw,
          collection_date: match.collection_date,
          source_url: 'https://github.com/ossf/criticality_score/tree/main/data',
        }
      : {
          status: criticality.status === 'unavailable' ? 'unavailable' : 'not_listed',
          score: null,
          source_url: 'https://github.com/ossf/criticality_score/tree/main/data',
        };
  }

  const externalContributions = await fetchExternalContributions();
  const activity = await fetchPublicActivity();

  let librariesIo = {
    status: 'unavailable',
    note: 'LIBRARIES_IO_API_KEY is not configured; no Libraries.io data was collected or estimated.',
    docs_url: 'https://libraries.io/api',
    projects: [],
  };
  if (process.env.LIBRARIES_IO_API_KEY) {
    const projects = [];
    for (const repo of maintained) {
      const url = `https://libraries.io/api/github/${OWNER}/${repo.name}`;
      try {
        const res = await request(url, {
          headers: { 'X-Api-Key': process.env.LIBRARIES_IO_API_KEY },
          allow404: true,
          retries: 1,
        });
        if (res.status === 404) {
          projects.push({ repo: repo.name, status: 'not_found', source_url: url });
        } else {
          const d = res.data || {};
          projects.push({
            repo: repo.name,
            status: 'found',
            source_url: url,
            latest_release_number: d.latest_release_number || null,
            dependent_repos_count: d.dependent_repos_count ?? null,
            dependents_count: d.dependents_count ?? null,
            rank: d.rank ?? null,
          });
        }
      } catch (error) {
        projects.push({ repo: repo.name, status: 'check_failed', source_url: url, note: error.message });
      }
    }
    const failed = projects.filter((item) => item.status === 'check_failed').length;
    librariesIo = {
      status: failed ? 'partial' : 'checked',
      note: 'Queried with the optional LIBRARIES_IO_API_KEY secret; key values are never stored.',
      docs_url: 'https://libraries.io/api',
      projects,
    };
  }

  const allPackages = maintained.flatMap((repo) => repo.packages || []);
  const packageCheckFailedCount = allPackages.filter((pkg) => pkg.status === 'check_failed').length;
  const ownedPublishedPackages = allPackages.filter((pkg) => pkg.status === 'published_owned');
  const verifiedMonthlyDownloads = ownedPublishedPackages.reduce((sum, pkg) => {
    return sum + (Number.isFinite(pkg.monthly_downloads) ? pkg.monthly_downloads : 0);
  }, 0);
  const packageCheckFailed = packageCheckFailedCount > 0;

  const osiSourceRepos = maintained.filter((repo) => eventIsOsiLicense(repo.license));
  const allUniqueContributors = new Set();
  const allExternalContributors = new Set();
  for (const repo of maintained) {
    for (const login of repo.contributors.contributor_logins || []) allUniqueContributors.add(login);
    for (const login of repo.contributors.external_contributor_logins || []) allExternalContributors.add(login);
  }
  const externalPrsTotal = maintained.reduce((sum, repo) => sum + repo.pulls.external_merged_prs_total, 0);
  const externalPrs12mo = maintained.reduce((sum, repo) => sum + repo.pulls.external_merged_prs_12mo, 0);
  let maxExternalRepo = { name: '—', count: 0 };
  for (const repo of maintained) {
    const count = repo.pulls.unique_external_pr_authors_12mo.length;
    if (count > maxExternalRepo.count) maxExternalRepo = { name: repo.name, count };
  }
  let dependentRepos = 0;
  let dependentPackages = 0;
  let dependentUnavailable = 0;
  for (const repo of maintained) {
    if (Number.isFinite(repo.dependents.repositories)) dependentRepos += repo.dependents.repositories;
    if (Number.isFinite(repo.dependents.packages)) dependentPackages += repo.dependents.packages;
    if (repo.dependents.status === 'unavailable') dependentUnavailable += 1;
  }
  const releasesTotal = maintained.reduce((sum, repo) => sum + repo.releases.releases_total, 0);
  const releaseAssetDownloads = maintained.reduce(
    (sum, repo) => sum + repo.releases.asset_downloads_total,
    0
  );
  const commits90Total = maintained.reduce((sum, repo) => sum + repo.commits_90d.count, 0);
  const criticalityMatchesForSource = criticality.matches.filter((match) => {
    const url = match.repo_url.toLowerCase().replace(/\/$/, '');
    return maintained.some((repo) => url === `https://github.com/${OWNER}/${repo.name}`.toLowerCase());
  });
  const criticalityListed = criticalityMatchesForSource.length > 0;
  const maxCriticality = criticalityListed
    ? Math.max(...criticalityMatchesForSource.map((item) => Number(item.score)).filter(Number.isFinite))
    : null;
  const criticalityUnavailable = criticality.status === 'unavailable';

  const sourceUrls = {
    program: PROGRAM_URL,
    terms: TERMS_URL,
    apply: APPLY_URL,
    account: `${API}/users/${OWNER}`,
    events: `${API}/users/${OWNER}/events/public`,
    external_prs_search: `https://github.com/search?q=${encodeURIComponent(externalContributions.query_external_12mo)}&type=pullrequests`,
    dependents: `https://github.com/${OWNER}/streamkit/network/dependents`,
    packages: `${DASHBOARD_URL}/blob/main/report.md#6-package-registry-checks-and-downloads`,
    registries: `${DASHBOARD_URL}/blob/main/methodology.md#package-publishing-and-monthly-downloads`,
    pulls: `${DASHBOARD_URL}/blob/main/report.md#3-maintained-source-repositories`,
    licenses: `${DASHBOARD_URL}/blob/main/report.md#3-maintained-source-repositories`,
    criticality: 'https://github.com/ossf/criticality_score/tree/main/data',
    scorecard: 'https://api.securityscorecards.dev/',
    depsdev: 'https://api.deps.dev/',
  };

  const scorecardAvailable = maintained.filter(
    (repo) => repo.openssf_scorecard && repo.openssf_scorecard.score !== null && repo.openssf_scorecard.status === 'available'
  ).length;
  const scorecardSummary = scorecardAvailable
    ? `${scorecardAvailable} of ${maintained.length} maintained repositories have a published official Scorecard result.`
    : `No published official Scorecard result was found for any of the ${maintained.length} maintained repositories; each official API lookup returned HTTP 404 at collection time`;
  const depsdevIndexed = maintained.filter((repo) => repo.deps_dev?.status === 'indexed').length;
  const depsdevSummary = depsdevIndexed
    ? `${depsdevIndexed} of ${maintained.length} maintained repositories are indexed on deps.dev.`
    : `None of the ${maintained.length} maintained repositories was indexed on deps.dev; each official API lookup returned HTTP 404 at collection time`;

  const totalMetrics = {
    public_repositories: publicRepos.length,
    source_repositories: maintained.length,
    fork_repositories: publicRepos.length - maintained.length,
    archived_public_repositories: publicRepos.filter((repo) => repo.archived).length,
    stars_total: publicRepos.reduce((sum, repo) => sum + repo.stars, 0),
    forks_total: publicRepos.reduce((sum, repo) => sum + repo.forks, 0),
    osi_source_repositories: osiSourceRepos.length,
    unique_contributors: allUniqueContributors.size,
    external_contributors: allExternalContributors.size,
    external_merged_prs_total: externalPrsTotal,
    external_merged_prs_12mo: externalPrs12mo,
    external_merged_prs_authored_total: externalContributions.authored_merged_external_prs_total,
    external_merged_prs_authored_12mo: externalContributions.authored_merged_external_prs_12mo,
    max_external_contributors_12mo: maxExternalRepo.count,
    max_external_contributors_repo: maxExternalRepo.name,
    dependent_repositories: dependentRepos,
    dependent_packages: dependentPackages,
    dependent_unavailable_repositories: dependentUnavailable,
    owned_published_packages: ownedPublishedPackages.length,
    monthly_downloads_verified: verifiedMonthlyDownloads,
    package_check_failed_count: packageCheckFailedCount,
    releases_total: releasesTotal,
    release_asset_downloads_total: releaseAssetDownloads,
    commits_90d_total: commits90Total,
    public_events_90d: activity.public_events_90d,
    qualifying_public_events_90d: activity.qualifying_public_events_90d,
    account_created_at: user.created_at,
    account_age_days: accountAgeDays,
    account_age_years: accountAgeYears,
    account_older_than_two_years: accountAgeDays >= 2 * 365,
  };

  const qualification = evaluateQualification({
    dependent_repositories: dependentRepos,
    dependent_packages: dependentPackages,
    monthly_downloads_verified: verifiedMonthlyDownloads,
    package_check_failed: packageCheckFailed,
    external_merged_prs_authored_12mo: externalContributions.authored_merged_external_prs_12mo,
    max_external_contributors_12mo: maxExternalRepo.count,
    criticality_listed: criticalityListed,
    max_criticality_score: maxCriticality,
    criticality_unavailable: criticalityUnavailable,
    account_older_than_two_years: accountAgeDays >= 2 * 365,
    account_created_at: user.created_at,
    account_age_years: accountAgeYears,
    qualifying_public_events_90d: activity.qualifying_public_events_90d,
    osi_source_repositories: osiSourceRepos.length,
  });

  const summary = {
    schema_version: 1,
    generated_at: NOW.toISOString(),
    account: {
      login: user.login,
      created_at: user.created_at,
      account_age_days: accountAgeDays,
      account_age_years: accountAgeYears,
      public_repositories: user.public_repos,
    },
    program: {
      name: 'Claude for Open Source',
      program_url: PROGRAM_URL,
      terms_url: TERMS_URL,
      application_url: APPLY_URL,
      rules_checked_at: NOW.toISOString(),
    },
    totals: totalMetrics,
    qualification,
    data_quality: {
      errors_count: errors.length,
      dependent_unavailable_repositories: dependentUnavailable,
      package_check_failed_count: packageCheckFailedCount,
      criticality_status: criticality.status,
      scorecard_available_repositories: scorecardAvailable,
      depsdev_indexed_repositories: depsdevIndexed,
      events_feed_cap: activity.feed_cap_note,
    },
  };

  for (const repo of maintained) {
    const base = publicRepos.find((item) => item.name === repo.name);
    if (base) {
      base.license = repo.license;
      base.criticality = repo.criticality;
    }
  }

  const data = {
    schema_version: 1,
    generated_at: NOW.toISOString(),
    sources_checked_at: NOW.toISOString(),
    source_urls: sourceUrls,
    official_sources: [
      { title: 'Claude for Open Source program page', url: PROGRAM_URL, checked_at: NOW.toISOString() },
      { title: 'Claude for Open Source Terms and Conditions', url: TERMS_URL, checked_at: NOW.toISOString() },
      { title: 'OpenSSF Criticality Score official data archive', url: 'https://github.com/ossf/criticality_score/tree/main/data', checked_at: NOW.toISOString() },
      { title: 'OpenSSF Scorecard API', url: 'https://api.securityscorecards.dev/', checked_at: NOW.toISOString() },
      { title: 'deps.dev API', url: 'https://api.deps.dev/', checked_at: NOW.toISOString() },
    ],
    account: {
      login: user.login,
      created_at: user.created_at,
      account_age_days: accountAgeDays,
      account_age_years: accountAgeYears,
      public_repositories: user.public_repos,
      followers: user.followers,
    },
    summary,
    repositories: {
      all: publicRepos,
      maintained,
    },
    packages: allPackages,
    external_contributions: externalContributions,
    activity,
    datasets: {
      criticality: {
        ...criticality,
        matches_for_maintained: criticalityMatchesForSource,
      },
      scorecard_summary: scorecardSummary,
      depsdev_summary: depsdevSummary,
      libraries_io: librariesIo,
    },
    errors,
  };

  await writeFile(path.join(DATA_DIR, 'account.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
  await writeFile(path.join(DATA_DIR, 'summary.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
  await writeFile(path.join(DATA_DIR, 'profile-section.md'), renderProfileSection(summary) + '\n', 'utf8');
  await writeFile(path.join(ROOT, 'README.md'), renderReadme(summary, data), 'utf8');
  await writeFile(path.join(ROOT, 'report.md'), renderReport(data), 'utf8');
  await writeFile(path.join(ROOT, 'methodology.md'), renderMethodology(), 'utf8');
  const shields = buildShields(summary);
  for (const [name, content] of Object.entries(shields)) {
    await writeFile(path.join(SHIELDS_DIR, name), content, 'utf8');
  }

  console.log(
    `Wrote dashboard: ${publicRepos.length} public repos, ${maintained.length} source repos, ` +
      `${externalContributions.authored_merged_external_prs_12mo} external merged PRs authored (12mo), ` +
      `${dependentRepos} dependent repos / ${dependentPackages} packages, ${verifiedMonthlyDownloads} verified monthly downloads, ` +
      `${errors.length} error(s).`
  );
  if (errors.length) {
    console.warn('Collection warnings/errors:');
    for (const err of errors) console.warn(`  - ${err}`);
  }
}

main().catch((error) => {
  console.error(error && error.stack ? error.stack : String(error));
  process.exitCode = 1;
});
