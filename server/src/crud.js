import { pool } from "./db.js";
import { TABLES } from "./tables.js";
import { ACTIONS } from "./actions.js";
import { fail, needUser, needAdmin } from "./guard.js";

function allow(level, ctx) {
  if (!level) throw fail("Not allowed on this table", "FORBIDDEN");
  return level === "admin" ? needAdmin(ctx) : needUser(ctx);
}

function toDb(cfg, key, val) {
  return cfg.json?.includes(key) && val != null ? JSON.stringify(val) : val;
}

// filter -> " WHERE ..." (names are checked against the whitelist, values are parameters)
function buildWhere(cfg, filter, ctx, params) {
  const parts = [];
  for (const [key, val] of Object.entries(filter || {})) {
    if (key === "mine") {
      if (!cfg.mine) throw fail('"mine" is not supported on this table');
      if (!val) continue;
      params.push(ctx.user.id);
      parts.push(`(${cfg.mine[0]} = $${params.length} OR ${cfg.mine[1]} = $${params.length})`);
    } else if (key === "search") {
      if (!cfg.search) throw fail('"search" is not supported on this table');
      if (!val) continue;
      params.push(`%${val}%`);
      parts.push(`${cfg.search} ILIKE $${params.length}`);
    } else {
      if (!cfg.read.includes(key)) throw fail(`Invalid filter column "${key}"`);
      if (val === null) parts.push(`${key} IS NULL`);
      else if (Array.isArray(val)) { params.push(val); parts.push(`${key} = ANY($${params.length})`); }
      else { params.push(val === "$me" ? ctx.user.id : val); parts.push(`${key} = $${params.length}`); }
    }
  }
  return parts.length ? " WHERE " + parts.join(" AND ") : "";
}

export async function runQuery({ action, table, fields, filter, limit, offset }, ctx) {
  // named actions: login, create_task, transition, dashboard
  if (ACTIONS[action]) return ACTIONS[action]({ fields: fields || {}, filter: filter || {}, ctx });

  const cfg = TABLES[table];
  if (!cfg) throw fail("Invalid Table");
  needUser(ctx);

  switch (action) {
    case "select": {
      const cols = fields ?? cfg.read;
      if (!Array.isArray(cols) || !cols.length) throw fail("fields must be a list of column names");
      for (const c of cols) if (!cfg.read.includes(c)) throw fail(`Invalid column "${c}"`);

      const params = [];
      const where = buildWhere(cfg, filter, ctx, params);
      params.push(Math.min(Number(limit) || 50, 500), Number(offset) || 0);
      const sql = `SELECT ${cols.join(", ")} FROM ${table}${where}
                   ORDER BY ${cfg.order || "id"} LIMIT $${params.length - 1} OFFSET $${params.length}`;
      return (await pool.query(sql, params)).rows;
    }

    case "count": {
      const params = [];
      const where = buildWhere(cfg, filter, ctx, params);
      return (await pool.query(`SELECT count(*)::int AS n FROM ${table}${where}`, params)).rows[0].n;
    }

    case "insert": {
      allow(cfg.write, ctx);
      let data = { ...(fields || {}) };
      for (const k of Object.keys(data)) if (!cfg.insert.includes(k)) throw fail(`Column "${k}" cannot be inserted`);
      if (cfg.prepare) data = await cfg.prepare(data, ctx);
      if (cfg.force) data = { ...data, ...cfg.force(ctx) };

      const keys = Object.keys(data);
      const values = keys.map((k) => toDb(cfg, k, data[k]));
      const sql = `INSERT INTO ${table} (${keys.join(", ")})
                   VALUES (${keys.map((_, i) => `$${i + 1}`).join(", ")})
                   RETURNING ${cfg.read.join(", ")}`;
      return (await pool.query(sql, values)).rows[0];
    }

    case "update": {
      allow(cfg.write, ctx);
      if (filter?.id == null) throw fail("update needs filter: { id }");
      const keys = Object.keys(fields || {});
      if (!keys.length) throw fail("Nothing to update");
      for (const k of keys) if (!cfg.update?.includes(k)) throw fail(`Column "${k}" cannot be updated`);

      const sql = `UPDATE ${table}
                   SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(", ")}
                   WHERE id = $${keys.length + 1}
                   RETURNING ${cfg.read.join(", ")}`;
      return (await pool.query(sql, [...keys.map((k) => toDb(cfg, k, fields[k])), filter.id])).rows[0] || null;
    }

    case "delete": {
      allow(cfg.del, ctx);
      if (filter?.id == null) throw fail("delete needs filter: { id }");
      return (await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [filter.id])).rows[0] || null;
    }

    default:
      throw fail("Invalid Action");
  }
}