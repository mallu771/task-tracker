import bcrypt from "bcryptjs";
import { pool } from "./db.js";
import { sign } from "./auth.js";
import { fail, needUser } from "./guard.js";

const COMPLEXITY = ["easy", "average", "hard"];

async function inTx(fn) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const out = await fn(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}

const toNum = (v) => {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function checkComplexity(v) {
  if (v && !COMPLEXITY.includes(v)) throw fail("Complexity must be easy, average or hard", "VALIDATION");
}

// ---------- change log (History tab) ----------
const FIELD_LABELS = {
  title: "Title",
  description: "Description",
  state_id: "State",
  assigned_to: "Assigned to",
  owned_by: "Owned by",
  created_by: "Created by",
  task_complete_date: "Task complete date",
  complexity: "Complexity",
  effort_required: "Effort required",
  artifact: "Artifact",
  finish_description: "Finish description",
};
const USER_COLS = ["assigned_to", "owned_by", "created_by"];

async function snap(c, id) {
  return (await c.query(
    `SELECT title, description, state_id, assigned_to, owned_by, created_by, complexity,
            effort_required::text AS effort_required, task_complete_date::text AS task_complete_date,
            artifact, finish_description
       FROM task_items WHERE id = $1`, [id])).rows[0];
}

async function display(c, col, val) {
  if (val === null || val === undefined || val === "") return null;
  if (USER_COLS.includes(col)) {
    const r = (await c.query("SELECT concat_ws(' ', first_name, last_name) AS n FROM users WHERE id = $1", [val])).rows[0];
    return r?.n ?? String(val);
  }
  if (col === "state_id") {
    const r = (await c.query("SELECT name FROM template_states WHERE id = $1", [val])).rows[0];
    return r?.name ?? String(val);
  }
  return String(val);
}

async function logDiff(c, taskId, before, after, userId, via) {
  for (const col of Object.keys(FIELD_LABELS)) {
    if (String(before?.[col] ?? "") === String(after?.[col] ?? "")) continue;
    await c.query(
      `INSERT INTO task_changes (task_id, field, old_value, new_value, changed_by, via) VALUES ($1,$2,$3,$4,$5,$6)`,
      [taskId, FIELD_LABELS[col], await display(c, col, before?.[col]), await display(c, col, after?.[col]), userId, via],
    );
  }
}

// ---------- create a task (main task or child task) ----------
async function insertTaskRow(c, t, userId, via) {
  const init = (await c.query("SELECT id, name FROM template_states WHERE template_id = $1 AND is_initial", [t.template_id])).rows[0];
  if (!init) throw fail("Template has no initial state", "VALIDATION");
  const row = (await c.query(
    `INSERT INTO task_items (project_id, template_id, parent_id, state_id, title, description,
                             owned_by, created_by, effort_required, complexity, field_values)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb) RETURNING id, title, state_id`,
    [t.project_id, t.template_id, t.parent_id ?? null, init.id, t.title, t.description ?? null,
     t.owned_by, t.created_by, t.effort_required ?? null, t.complexity ?? null, JSON.stringify(t.field_values || {})],
  )).rows[0];
  await c.query("INSERT INTO history (task_id, to_state_id, changed_by) VALUES ($1,$2,$3)", [row.id, init.id, userId]);
  await c.query(
    "INSERT INTO task_changes (task_id, field, old_value, new_value, changed_by, via) VALUES ($1,'State',NULL,$2,$3,$4)",
    [row.id, init.name, userId, via],
  );
  return row;
}

const gitCache = new Map(); // "repo:KEY" -> { at, data }

export const ACTIONS = {
  // fields: { email, password }
  login: async ({ fields }) => {
    const { rows } = await pool.query("SELECT * FROM users WHERE lower(email) = lower($1)", [fields.email || ""]);
    const u = rows[0];
    if (!u || !u.is_active || !(await bcrypt.compare(fields.password || "", u.password_hash)))
      throw fail("Invalid email or password", "UNAUTHENTICATED");
    return {
      token: sign({ id: u.id, isAdmin: u.is_admin }),
      user: { id: u.id, first_name: u.first_name, last_name: u.last_name, email: u.email, is_admin: u.is_admin },
    };
  },

  // fields: { project_id, template_id, title, description, owned_by, created_by, field_values }
  create_task: async ({ fields: f, ctx }) => {
    const u = needUser(ctx);
    if (!f.project_id || !f.template_id || !f.title) throw fail("project_id, template_id and title are required", "VALIDATION");
    const creator = u.isAdmin && f.created_by ? Number(f.created_by) : u.id;
    return inTx((c) =>
      insertTaskRow(c, {
        project_id: f.project_id, template_id: f.template_id, parent_id: null,
        title: String(f.title).trim(), description: f.description ?? null,
        owned_by: f.owned_by || u.id, created_by: creator, field_values: f.field_values,
      }, u.id, "New form"),
    );
  },

  // fields: { parent_id, title, description, effort_required, complexity }
  // a child task is a full task with its own workflow (same template as the parent)
  create_child: async ({ fields: f, ctx }) => {
    const u = needUser(ctx);
    const title = String(f.title || "").trim();
    if (!f.parent_id || !title) throw fail("parent_id and title are required", "VALIDATION");
    checkComplexity(f.complexity);
    return inTx(async (c) => {
      const parent = (await c.query(
        "SELECT project_id, template_id, owned_by, is_locked FROM task_items WHERE id = $1 FOR UPDATE", [f.parent_id])).rows[0];
      if (!parent) throw fail("Task not found", "NOT_FOUND");
      if (parent.is_locked) throw fail("Task is locked", "VALIDATION");
      return insertTaskRow(c, {
        project_id: parent.project_id, template_id: parent.template_id, parent_id: f.parent_id,
        title, description: f.description || null, owned_by: parent.owned_by || u.id, created_by: u.id,
        effort_required: toNum(f.effort_required), complexity: f.complexity || null,
      }, u.id, "Add child");
    });
  },

  // fields: { task_id, title, description, task_complete_date, complexity, effort_required,
  //           artifact, finish_description, assigned_to, owned_by, created_by, via }
  update_task: async ({ fields: f, ctx }) => {
    const u = needUser(ctx);
    if (!f.task_id) throw fail("task_id is required", "VALIDATION");

    const sets = {};
    if ("title" in f) {
      const t = String(f.title || "").trim();
      if (!t) throw fail("Title is required", "VALIDATION");
      sets.title = t;
    }
    for (const col of ["description", "task_complete_date", "complexity", "artifact", "finish_description"]) {
      if (col in f) sets[col] = f[col] === "" || f[col] == null ? null : f[col];
    }
    if ("effort_required" in f) sets.effort_required = toNum(f.effort_required);
    for (const col of ["assigned_to", "owned_by"]) if (col in f) sets[col] = toNum(f[col]);
    if ("created_by" in f) {
      if (!u.isAdmin) throw fail("Only admins can change Created by", "FORBIDDEN");
      const n = toNum(f.created_by);
      if (!n) throw fail("Created by is required", "VALIDATION");
      sets.created_by = n;
    }
    checkComplexity(sets.complexity);

    const cols = Object.keys(sets);
    if (!cols.length) throw fail("Nothing to update", "VALIDATION");

    return inTx(async (c) => {
      const row = (await c.query("SELECT is_locked FROM task_items WHERE id = $1 FOR UPDATE", [f.task_id])).rows[0];
      if (!row) throw fail("Task not found", "NOT_FOUND");
      if (row.is_locked) throw fail("Task is locked", "VALIDATION");

      const before = await snap(c, f.task_id);
      const params = cols.map((k) => sets[k]);
      params.push(f.task_id);
      await c.query(
        `UPDATE task_items SET ${cols.map((k, i) => `${k} = $${i + 1}`).join(", ")}, updated_at = NOW() WHERE id = $${params.length}`,
        params,
      );
      await logDiff(c, f.task_id, before, await snap(c, f.task_id), u.id, f.via || "Edit");
      return { id: f.task_id };
    });
  },

  // fields: { task_id, layout_id, data, assigned_to, effort_value, effort_unit, version_id }
  transition: async ({ fields: f, ctx }) => {
    const u = needUser(ctx);
    return inTx(async (c) => {
      const layout = (await c.query("SELECT title, fields FROM template_layouts WHERE id = $1", [f.layout_id])).rows[0];
      if (!layout) throw fail("Layout not found", "NOT_FOUND");
      const data = f.data || {};

      for (const fld of layout.fields || []) {
        const v = data[fld.name];
        const empty = v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0);
        if (fld.required && empty) throw fail(`${fld.label || fld.name} is required`, "VALIDATION");
      }

      const kids = Array.isArray(data.child_tasks) ? data.child_tasks : [];
      const clean = { ...data };
      delete clean.child_tasks;
      if (kids.length) clean.tasks_added = kids.length;

      // form fields whose key is a task_items column are saved in that column
      const values = {
        assigned_to: f.assigned_to ?? data.assigned_to,
        task_complete_date: data.task_complete_date,
        complexity: data.complexity,
        artifact: data.artifact,
        finish_description: data.finish_description,
        effort_value: f.effort_value,
        effort_unit: f.effort_unit,
        version_id: f.version_id,
      };
      checkComplexity(values.complexity);
      if (values.assigned_to) values.assigned_to = Number(values.assigned_to);

      const before = await snap(c, f.task_id);
      if (!before) throw fail("Task not found", "NOT_FOUND");

      const sets = [];
      const p = [];
      for (const [col, val] of Object.entries(values)) {
        if (val !== undefined && val !== null && val !== "") { p.push(val); sets.push(`${col} = $${p.length}`); }
      }
      if (sets.length) {
        p.push(f.task_id);
        await c.query(`UPDATE task_items SET ${sets.join(", ")} WHERE id = $${p.length}`, p);
      }

      // tasks added with "Add Task" become child tasks with their own workflow
      if (kids.length) {
        const parent = (await c.query("SELECT project_id, template_id, owned_by FROM task_items WHERE id = $1", [f.task_id])).rows[0];
        for (const k of kids) {
          const title = String(k.title || "").trim();
          if (!title) throw fail("Each task needs a title", "VALIDATION");
          checkComplexity(k.complexity);
          await insertTaskRow(c, {
            project_id: parent.project_id, template_id: parent.template_id, parent_id: f.task_id,
            title, description: k.description || null, owned_by: parent.owned_by || u.id, created_by: u.id,
            effort_required: toNum(k.effort_required), complexity: k.complexity || null,
          }, u.id, `${layout.title} (Add Task)`);
        }
      }

      // DB function checks the from-state, moves the task, writes history, locks on a final state
      const t = (await c.query("SELECT * FROM apply_transition($1,$2,$3,$4::jsonb)", [f.task_id, f.layout_id, u.id, JSON.stringify(clean)])).rows[0];
      await logDiff(c, f.task_id, before, await snap(c, f.task_id), u.id, layout.title);
      return { id: t.id, state_id: t.state_id, is_locked: t.is_locked };
    });
  },

  // filter: { project_id } (optional)
  dashboard: async ({ filter, ctx }) => {
    needUser(ctx);
    const pid = filter.project_id ?? null;
    const by_state = (await pool.query(
      `SELECT ts.name AS state, count(*)::int AS total
         FROM task_items ti JOIN template_states ts ON ts.id = ti.state_id
        WHERE ($1::int IS NULL OR ti.project_id = $1)
        GROUP BY ts.name ORDER BY ts.name`, [pid])).rows;
    const per_user = (await pool.query(
      `SELECT u.id AS user_id, concat_ws(' ', u.first_name, u.last_name) AS name, count(*)::int AS total
         FROM task_items ti JOIN users u ON u.id = ti.assigned_to
        WHERE ($1::int IS NULL OR ti.project_id = $1)
        GROUP BY u.id ORDER BY total DESC`, [pid])).rows;
    return { by_state, per_user };
  },

  // filter: { task_id }  ->  commit and pull request counts from GitHub
  // matches the task key (for example JT-12) in commit messages and pull request titles or text
  git_info: async ({ filter, ctx }) => {
    needUser(ctx);
    const row = (await pool.query(
      `SELECT t.id, p.project_key, p.git_username, p.git_project
         FROM task_items t JOIN projects p ON p.id = t.project_id WHERE t.id = $1`, [filter.task_id])).rows[0];
    if (!row) throw fail("Task not found", "NOT_FOUND");

    const key = `${row.project_key}-${row.id}`;
    if (!row.git_username || !row.git_project) return { linked: false, key };

    const repo = `${row.git_username}/${row.git_project}`;
    const hit = gitCache.get(`${repo}:${key}`);
    if (hit && Date.now() - hit.at < 60_000) return hit.data;

    const headers = { Accept: "application/vnd.github+json", "User-Agent": "task-tracker" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const count = async (path, q) => {
      const res = await fetch(`https://api.github.com/search/${path}?per_page=1&q=${encodeURIComponent(q)}`, { headers });
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      return (await res.json()).total_count;
    };

    try {
      const [commits, pull_requests] = await Promise.all([
        count("commits", `repo:${repo} "${key}"`),
        count("issues", `repo:${repo} is:pr "${key}"`),
      ]);
      const data = { linked: true, repo, key, commits, pull_requests };
      gitCache.set(`${repo}:${key}`, { at: Date.now(), data });
      return data;
    } catch (e) {
      return { linked: true, repo, key, error: e.message };
    }
  },
};