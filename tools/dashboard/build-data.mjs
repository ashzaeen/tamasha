// Builds tools/dashboard/data.json for the agent board. Runs in GitHub Actions with
// GITHUB_TOKEN, so the page itself never calls the GitHub API (the browser's
// unauthenticated limit is 60 calls an hour per IP, shared by everyone behind it).
import { readFile, writeFile } from 'node:fs/promises';

const repo = process.env.GITHUB_REPOSITORY || 'ashzaeen/tamasha';
const headers = { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' };
const api = async (path, accept) => {
  const r = await fetch(`https://api.github.com/repos/${repo}${path}`, { headers: accept ? { ...headers, Accept: accept } : headers });
  if (!r.ok) return null;
  return accept ? r.text() : r.json();
};

const roster = JSON.parse(await readFile('.agents/roster.json', 'utf8'));
const questionsMd = await readFile('docs/OPEN-QUESTIONS.md', 'utf8').catch(() => '');
const briefing = JSON.parse(await readFile('.agents/briefing.json', 'utf8').catch(() => 'null'));
// Answers filed from the board land in docs/PM-ANSWERS.md as "## #<issue> · <time>" then "<id>: <label>".
const answersMd = await readFile('docs/PM-ANSWERS.md', 'utf8').catch(() => '');
const answered = Object.fromEntries([...answersMd.matchAll(/^(M\d+): (.+)$/gm)].map((m) => [m[1], m[2].trim()]));

const statuses = {};
for (const a of roster.agents) {
  statuses[a.slug] = await api(`/contents/.agents/status/${a.slug}.md?ref=${encodeURIComponent(a.branch)}`, 'application/vnd.github.raw+json');
}

const pulls = ((await api('/pulls?state=all&per_page=50')) || []).map((p) => ({
  number: p.number, html_url: p.html_url, head: p.head.ref, merged_at: p.merged_at, draft: p.draft, state: p.state,
}));
const run = (await api('/actions/runs?branch=main&event=push&per_page=10'))?.workflow_runs?.find((r) => r.name === 'CI');
const ci = run ? { status: run.status, conclusion: run.conclusion, html_url: run.html_url } : null;
// Activity feed: the latest commits on main and every agent branch, newest first.
const branches = [...new Set(['main', ...roster.agents.map((a) => a.branch)])];
const events = [];
for (const branch of branches) {
  for (const c of (await api(`/commits?sha=${encodeURIComponent(branch)}&per_page=8`)) || []) {
    events.push({ t: c.commit.committer.date, branch, sha: c.sha, msg: c.commit.message.split('\n')[0] });
  }
}
const seen = new Set();
events.sort((a, b) => b.t.localeCompare(a.t));
const feed = events.filter((e) => !seen.has(e.sha) && seen.add(e.sha));

await writeFile('tools/dashboard/data.json', JSON.stringify({ generatedAt: new Date().toISOString(), roster, statuses, pulls, ci, events: feed.slice(0, 40), questionsMd, briefing, answered }));
console.log(`data.json: ${roster.agents.length} agents, ${pulls.length} PRs, ${feed.length} commits`);
