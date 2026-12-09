import bcrypt from "bcryptjs";

// read:   columns a client may select or filter on
// insert: columns a client may send on insert     update: columns allowed on update
// write / del: "admin" or "user" (who may write / delete); missing = not allowed
// json:   columns stored as jsonb      force: values the server sets (client can't)
export const TABLES = {
  users: {
    read: ["id", "first_name", "last_name", "email", "is_active", "is_admin", "created_at"],
    insert: ["first_name", "last_name", "email", "password", "is_admin"],
    update: ["first_name", "last_name", "is_active", "is_admin"],
    write: "admin", search: "email", order: "id",
    prepare: async ({ password, ...rest }) => ({ ...rest, password_hash: await bcrypt.hash(password, 10) }),
  },
  roles: {
    read: ["id", "name", "description"],
    insert: ["name", "description"], update: ["name", "description"],
    write: "admin", order: "id",
  },
  projects: {
    read: ["id", "name", "description", "project_key", "git_project", "git_username", "is_active", "created_at"],
    insert: ["name", "description", "project_key", "git_project", "git_username"],
    update: ["name", "description", "git_project", "git_username", "is_active"],
    write: "admin", search: "name", order: "id",
    prepare: async (d) => ({ ...d, project_key: String(d.project_key).toUpperCase() }),
  },
  versions: {
    read: ["id", "project_id", "name", "version_no"],
    insert: ["project_id", "name", "version_no"], update: ["name", "version_no"],
    write: "admin", order: "id",
  },
  members: {
    read: ["id", "project_id", "user_id", "role_id"],
    insert: ["project_id", "user_id", "role_id"], update: ["role_id"],
    write: "admin", del: "admin", order: "id",
  },
  v_members: {
    read: ["id", "project_id", "user_id", "role_id", "first_name", "last_name", "email", "role_name"],
    order: "id",
  },
  templates: {
    read: ["id", "title", "description", "template_key"],
    insert: ["title", "description", "template_key"], update: ["title", "description"],
    write: "admin", order: "id",
    prepare: async (d) => ({ ...d, template_key: String(d.template_key).toUpperCase() }),
  },
  template_states: {
    read: ["id", "template_id", "name", "state_key", "is_initial", "is_final"],
    insert: ["template_id", "name", "state_key", "is_initial", "is_final"],
    update: ["name", "is_initial", "is_final"],
    write: "admin", order: "id",
  },
  template_layouts: {
    read: ["id", "template_id", "title", "layout_key", "from_state_id", "end_state_id", "fields"],
    insert: ["template_id", "title", "layout_key", "from_state_id", "end_state_id", "fields"],
    update: ["title", "from_state_id", "end_state_id", "fields"],
    json: ["fields"], write: "admin", order: "id",
  },
  v_layouts: {
    read: ["id", "template_id", "title", "layout_key", "from_state_id", "from_state_name", "end_state_id", "end_state_name", "fields"],
    order: "id",
  },
  v_tasks: {
    read: [
      "id", "title", "description", "parent_id", "parent_title",
      "project_id", "project_name", "project_key",
      "template_id", "template_title", "state_id", "state_name", "is_final",
      "version_id", "version_name", "complexity", "effort_required", "effort_value", "effort_unit",
      "task_complete_date", "artifact", "finish_description",
      "assigned_to", "assigned_name", "owned_by", "owned_name", "created_by", "created_name",
      "field_values", "is_locked", "child_count", "completion_percent", "created_at", "updated_at",
    ],
    mine: ["assigned_to", "owned_by"], search: "title", order: "id DESC",
  },
  v_task_changes: {
    read: ["id", "task_id", "field", "old_value", "new_value", "changed_by", "first_name", "last_name", "via", "changed_at"],
    order: "id DESC",
  },
  child_tasks: {
    read: ["id", "task_id", "title", "description", "effort_required", "complexity", "is_done"],
    insert: ["task_id", "title", "description", "effort_required", "complexity"],
    update: ["title", "description", "effort_required", "complexity", "is_done"],
    write: "user", del: "user", order: "id",
  },
  comments: {
    read: ["id", "task_id", "user_id", "body", "created_at"],
    insert: ["task_id", "body"],
    write: "user", order: "id",
    force: (ctx) => ({ user_id: ctx.user.id }),
  },
  v_comments: {
    read: ["id", "task_id", "user_id", "body", "created_at", "first_name", "last_name"],
    order: "id",
  },
  v_history: {
    read: [
      "id", "task_id", "layout_id", "layout_title", "from_state_id", "from_state_name",
      "to_state_id", "to_state_name", "changed_by", "first_name", "last_name", "data", "changed_at",
    ],
    order: "id",
  },
};