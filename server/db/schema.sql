-- Centralized Task Tracker: PostgreSQL schema
-- Run once on an empty database.

BEGIN;

-- ---------- Core: users, roles, projects ----------

CREATE TABLE users (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  first_name     TEXT NOT NULL,
  last_name      TEXT NOT NULL,
  email          TEXT NOT NULL,
  password_hash  TEXT NOT NULL,
  is_admin       BOOLEAN NOT NULL DEFAULT FALSE,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_uq ON users (lower(email));

CREATE TABLE roles (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         TEXT NOT NULL UNIQUE,   -- Administrator, Admin, Sr Employee, Contract Employee
  description  TEXT
);

CREATE TABLE projects (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT,
  project_key   TEXT NOT NULL UNIQUE,  -- e.g. ERP
  git_project   TEXT,
  git_username  TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- A user can hold a different role in each project
CREATE TABLE members (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  project_id  BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  role_id     BIGINT NOT NULL REFERENCES roles(id),
  UNIQUE (user_id, project_id)
);
CREATE INDEX members_project_idx ON members (project_id);

CREATE TABLE versions (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id     BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  version_no     TEXT NOT NULL,        -- e.g. 1.0.0
  UNIQUE (project_id, version_no)
);

-- ---------- Templates: task types, states, transition forms ----------

CREATE TABLE templates (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title         TEXT NOT NULL,
  description   TEXT,
  template_key  TEXT NOT NULL UNIQUE   -- e.g. BUG
);

CREATE TABLE template_states (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  template_id  BIGINT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,          -- New, Assigned, Progress, Hold, Review, Finish
  state_key    TEXT NOT NULL,
  is_initial   BOOLEAN NOT NULL DEFAULT FALSE,
  is_final     BOOLEAN NOT NULL DEFAULT FALSE,  -- final = task gets locked
  UNIQUE (template_id, state_key),
  UNIQUE (id, template_id)             -- lets layouts verify same-template states
);
-- Only one initial state per template
CREATE UNIQUE INDEX template_states_one_initial_uq
  ON template_states (template_id) WHERE is_initial;

-- A layout = one transition form (from_state -> end_state) with its fields
CREATE TABLE template_layouts (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  template_id    BIGINT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,        -- e.g. Assigned form
  layout_key     TEXT NOT NULL,
  from_state_id  BIGINT,               -- NULL = creation form (New form)
  end_state_id   BIGINT NOT NULL,
  fields         JSONB NOT NULL DEFAULT '[]',
  -- fields example: [{"name":"due","type":"input","label":"Due","required":true}]
  UNIQUE (template_id, layout_key),
  FOREIGN KEY (from_state_id, template_id) REFERENCES template_states (id, template_id),
  FOREIGN KEY (end_state_id,  template_id) REFERENCES template_states (id, template_id),
  CHECK (jsonb_typeof(fields) = 'array')
);
CREATE INDEX template_layouts_from_idx ON template_layouts (template_id, from_state_id);

-- ---------- Tasks ----------

CREATE TABLE task_items (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id    BIGINT NOT NULL REFERENCES projects(id),
  template_id   BIGINT NOT NULL REFERENCES templates(id),
  state_id      BIGINT NOT NULL,
  version_id    BIGINT REFERENCES versions(id),
  title         TEXT NOT NULL,
  description   TEXT,
  complexity    SMALLINT CHECK (complexity BETWEEN 1 AND 10),
  effort_value  NUMERIC(8,2),
  effort_unit   TEXT CHECK (effort_unit IN ('hours','days','months')),
  assigned_to   BIGINT REFERENCES users(id),
  owned_by      BIGINT REFERENCES users(id),
  created_by    BIGINT NOT NULL REFERENCES users(id),
  field_values  JSONB NOT NULL DEFAULT '{}',   -- dynamic form data per template
  is_locked     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (state_id, template_id) REFERENCES template_states (id, template_id)
);
CREATE INDEX task_items_project_state_idx ON task_items (project_id, state_id);
CREATE INDEX task_items_assigned_idx      ON task_items (assigned_to, state_id);
CREATE INDEX task_items_owned_idx         ON task_items (owned_by);
CREATE INDEX task_items_version_idx       ON task_items (version_id);
CREATE INDEX task_items_field_values_gin  ON task_items USING GIN (field_values jsonb_path_ops);

CREATE TABLE child_tasks (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  task_id     BIGINT NOT NULL REFERENCES task_items(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  effort      NUMERIC(8,2),
  is_done     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX child_tasks_task_idx ON child_tasks (task_id);

CREATE TABLE comments (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  task_id     BIGINT NOT NULL REFERENCES task_items(id) ON DELETE CASCADE,
  user_id     BIGINT NOT NULL REFERENCES users(id),
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX comments_task_idx ON comments (task_id, created_at);

-- Append-only log of every transition (feeds the Workflow / History tabs)
CREATE TABLE history (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  task_id       BIGINT NOT NULL REFERENCES task_items(id) ON DELETE CASCADE,
  layout_id     BIGINT REFERENCES template_layouts(id),
  from_state_id BIGINT REFERENCES template_states(id),
  to_state_id   BIGINT NOT NULL REFERENCES template_states(id),
  changed_by    BIGINT NOT NULL REFERENCES users(id),
  data          JSONB NOT NULL DEFAULT '{}',   -- submitted form values
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX history_task_idx ON history (task_id, changed_at);

-- ---------- Rules enforced in the database ----------

-- Keep updated_at fresh
CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE TRIGGER task_items_updated_at
  BEFORE UPDATE ON task_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Locked (Finish) tasks cannot be edited
CREATE FUNCTION block_locked_task_edit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.is_locked THEN
    RAISE EXCEPTION 'Task % is locked and cannot be modified', OLD.id;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER task_items_lock_guard
  BEFORE UPDATE ON task_items
  FOR EACH ROW EXECUTE FUNCTION block_locked_task_edit();

-- Submit a transition form: validates from-state, moves the task,
-- writes history, and locks the task if the end state is final.
CREATE FUNCTION apply_transition(
  p_task_id   BIGINT,
  p_layout_id BIGINT,
  p_user_id   BIGINT,
  p_data      JSONB DEFAULT '{}'
) RETURNS task_items LANGUAGE plpgsql AS $$
DECLARE
  t   task_items;
  l   template_layouts;
  fin BOOLEAN;
BEGIN
  SELECT * INTO t FROM task_items WHERE id = p_task_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Task % not found', p_task_id; END IF;

  SELECT * INTO l FROM template_layouts WHERE id = p_layout_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Layout % not found', p_layout_id; END IF;

  IF l.template_id <> t.template_id THEN
    RAISE EXCEPTION 'Layout does not belong to this task''s template';
  END IF;
  IF l.from_state_id IS DISTINCT FROM t.state_id THEN
    RAISE EXCEPTION 'Transition not allowed from the current state';
  END IF;

  SELECT is_final INTO fin FROM template_states WHERE id = l.end_state_id;

  UPDATE task_items
     SET state_id     = l.end_state_id,
         field_values = field_values || p_data,
         is_locked    = fin
   WHERE id = p_task_id
   RETURNING * INTO t;

  INSERT INTO history (task_id, layout_id, from_state_id, to_state_id, changed_by, data)
  VALUES (p_task_id, p_layout_id, l.from_state_id, l.end_state_id, p_user_id, p_data);

  RETURN t;
END $$;

-- Dashboard helpers
CREATE VIEW v_tasks_by_state AS
SELECT ti.project_id, ts.name AS state, count(*) AS total
FROM task_items ti
JOIN template_states ts ON ts.id = ti.state_id
GROUP BY ti.project_id, ts.name;

CREATE VIEW v_tasks_per_user AS
SELECT u.id AS user_id, u.first_name, u.last_name, count(*) AS total
FROM task_items ti
JOIN users u ON u.id = ti.assigned_to
GROUP BY u.id, u.first_name, u.last_name;

COMMIT;
