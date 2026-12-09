import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { one } from './db.js';
import { sign, userFromReq } from './auth.js';

export const rest = Router();

const auth = (req, res, next) => {
  const u = userFromReq(req);
  if (!u) return res.status(401).json({ error: 'Unauthorized' });
  req.user = u;
  next();
};

async function github(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'task-tracker' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com${path}`, { headers });
  if (!r.ok) throw new Error(`GitHub API responded ${r.status}`);
  return r.json();
}

const repoOf = (p) => (p?.gitUsername && p?.gitProject ? `${p.gitUsername}/${p.gitProject}` : null);
const slimCommit = (c) => ({
  sha: c.sha.slice(0, 7),
  message: c.commit.message.split('\n')[0],
  author: c.commit.author?.name,
  date: c.commit.author?.date,
  url: c.html_url,
});
const slimPull = (p) => ({
  number: p.number,
  title: p.title,
  state: p.merged_at ? 'merged' : p.state,
  branch: p.head?.ref,
  url: p.html_url,
});

rest.get('/health', (_, res) => res.json({ ok: true }));

rest.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const u = await one('SELECT * FROM users WHERE lower(email) = lower($1)', [email || '']);
  if (!u || !u.isActive || !(await bcrypt.compare(password || '', u.passwordHash)))
    return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: sign(u), user: { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, isAdmin: u.isAdmin } });
});

rest.get('/projects/:id/git/commits', auth, async (req, res) => {
  try {
    const p = await one('SELECT * FROM projects WHERE id = $1', [req.params.id]);
    const repo = repoOf(p);
    if (!repo) return res.status(400).json({ error: 'Project has no Git repository configured' });
    res.json((await github(`/repos/${repo}/commits?per_page=20`)).map(slimCommit));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

rest.get('/projects/:id/git/pulls', auth, async (req, res) => {
  try {
    const p = await one('SELECT * FROM projects WHERE id = $1', [req.params.id]);
    const repo = repoOf(p);
    if (!repo) return res.status(400).json({ error: 'Project has no Git repository configured' });
    res.json((await github(`/repos/${repo}/pulls?state=all&per_page=20`)).map(slimPull));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// Commits and PRs that mention the task key (e.g. DEMO-12) in message, title or branch
rest.get('/tasks/:id/development', auth, async (req, res) => {
  try {
    const t = await one(
      `SELECT ti.id, p.project_key, p.git_username, p.git_project
         FROM task_items ti JOIN projects p ON p.id = ti.project_id WHERE ti.id = $1`,
      [req.params.id],
    );
    if (!t) return res.status(404).json({ error: 'Task not found' });
    const key = `${t.projectKey}-${t.id}`;
    const repo = repoOf(t);
    if (!repo) return res.json({ key, repo: null, commits: [], pulls: [] });
    const has = (s) => (s || '').toLowerCase().includes(key.toLowerCase());
    const [commits, pulls] = await Promise.all([
      github(`/repos/${repo}/commits?per_page=100`),
      github(`/repos/${repo}/pulls?state=all&per_page=100`),
    ]);
    res.json({
      key,
      repo: `https://github.com/${repo}`,
      commits: commits.filter((c) => has(c.commit.message)).map(slimCommit),
      pulls: pulls.filter((p) => has(p.title) || has(p.head?.ref)).map(slimPull),
    });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});
