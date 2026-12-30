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

const statuses = {};
for (const a of roster.agents) {
  if (a.branch === 'main') continue;
  statuses[a.slug] = await api(`/contents/.agents/status/${a.slug}.md?ref=${encodeURIComponent(a.branch)}`, 'application/vnd.github.raw+json');
}

const pulls = ((await api('/pulls?state=all&per_page=50')) || []).map((p) => ({
  number: p.number, html_url: p.html_url, head: p.head.ref, merged_at: p.merged_at, draft: p.draft, state: p.state,
}));
const run = (await api('/actions/runs?branch=main&event=push&per_page=10'))?.workflow_runs?.find((r) => r.name === 'CI');
const ci = run ? { status: run.status, conclusion: run.conclusion, html_url: run.html_url } : null;
const events = ((await api('/events?per_page=100')) || [])
  .filter((e) => e.type === 'PushEvent')
  .map((e) => ({ t: e.created_at, branch: e.payload.ref.replace('refs/heads/', ''), msg: e.payload.commits?.at(-1)?.message?.split('\n')[0] || '' }));

await writeFile('tools/dashboard/data.json', JSON.stringify({ generatedAt: new Date().toISOString(), roster, statuses, pulls, ci, events, questionsMd }));
console.log(`data.json: ${roster.agents.length} agents, ${pulls.length} PRs, ${events.length} pushes`);
