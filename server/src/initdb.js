import 'dotenv/config';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import { pool, one } from './db.js';

const reset = process.argv.includes('--reset');
const sql = fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');

if (reset) await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
const exists = await one("SELECT to_regclass('public.users') AS t");
if (exists.t) {
  console.log('Database already initialised. Use `npm run db:reset` to wipe and reseed.');
  process.exit(0);
}
await pool.query(sql);

const id = async (text, params) => (await one(text, params)).id;

const hash = await bcrypt.hash('Admin@123', 10);
const adminId = await id(
  `INSERT INTO users (first_name,last_name,email,password_hash,is_admin)
   VALUES ('Admin','User','admin@example.com',$1,true) RETURNING id`, [hash]);
for (const [n, d] of [['Administrator', 'Full access'], ['Admin', 'Project admin'],
  ['Sr Employee', 'Senior employee'], ['Contract Employee', 'Contract employee']])
  await pool.query('INSERT INTO roles (name, description) VALUES ($1,$2)', [n, d]);

const projectId = await id(
  `INSERT INTO projects (name, description, project_key, git_username, git_project)
   VALUES ('Demo Project','Sample project','DEMO','your-github-user','your-repo') RETURNING id`);
const roleId = await id("SELECT id FROM roles WHERE name='Administrator'");
await pool.query('INSERT INTO members (user_id, project_id, role_id) VALUES ($1,$2,$3)', [adminId, projectId, roleId]);
await pool.query("INSERT INTO versions (project_id, name, version_no) VALUES ($1,'First release','1.0.0')", [projectId]);

// Bug template with the New -> Finish workflow from the design
const tpl = await id("INSERT INTO templates (title, description, template_key) VALUES ('Bug','Bug report workflow','BUG') RETURNING id");
const S = {};
for (const [key, name, init, fin] of [
  ['new', 'New', true, false], ['assigned', 'Assigned', false, false], ['progress', 'Progress', false, false],
  ['hold', 'Hold', false, false], ['review', 'Review', false, false], ['finish', 'Finish', false, true],
]) S[key] = await id(
  'INSERT INTO template_states (template_id,name,state_key,is_initial,is_final) VALUES ($1,$2,$3,$4,$5) RETURNING id',
  [tpl, name, key, init, fin]);

const note = (required = false) => [{ name: 'note', label: 'Note', type: 'input', required }];
const layouts = [
  ['New form', 'new_form', null, 'new', [{ name: 'severity', label: 'Severity', type: 'select', options: ['Low', 'Medium', 'High'], required: true }]],
  ['Assigned form', 'assigned_form', 'new', 'assigned', note()],
  ['Progress form', 'progress_form', 'assigned', 'progress', note()],
  ['Pause form', 'pause_form', 'progress', 'hold', note(true)],
  ['Resume form', 'resume_form', 'hold', 'progress', note()],
  ['Review form', 'review_form', 'progress', 'review', note()],
  ['Return form', 'return_form', 'review', 'progress', note(true)],
  ['Reassigned form', 'reassigned_form', 'review', 'assigned', note()],
  ['Finish form', 'finish_form', 'review', 'finish', note()],
];
for (const [title, key, from, to, fields] of layouts)
  await pool.query(
    `INSERT INTO template_layouts (template_id,title,layout_key,from_state_id,end_state_id,fields)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
    [tpl, title, key, from ? S[from] : null, S[to], JSON.stringify(fields)]);

console.log('Database ready. Login: admin@example.com / Admin@123');
await pool.end();
