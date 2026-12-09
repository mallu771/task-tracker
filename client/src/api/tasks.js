import { httpReq } from "../helpers/httpReq";
const TASK_LIST = [
  "id", "title", "template_id", "state_id", "state_name", "is_final", "is_locked",
  "project_id", "project_name", "project_key",
  "assigned_to", "assigned_name", "owned_by", "owned_name", "created_by", "created_name",
  "task_complete_date", "version_name", "complexity", "effort_required",
  "completion_percent", "created_at", "updated_at",
];

const TASK_DETAIL = [...new Set([
  ...TASK_LIST, "description", "template_title", "version_id", "field_values",
  "parent_id", "parent_title", "child_count", "artifact", "finish_description",
])];
export async function selectChildren(parentId) {
  const data = await httpReq({
    action: "select",
    table: "v_tasks",
    fields: ["id", "title", "state_name", "is_final", "assigned_name", "completion_percent"],
    filter: { parent_id: parentId },
    limit: 200,
  });
  return data.execute;
}

// payload: { taskId, title, description, taskCompleteDate, complexity, effortRequired,
//            artifact, finishDescription, assignedTo, ownedBy, createdBy, via }
export async function updateTask(payload) {
  const data = await httpReq({
    action: "update_task",
    fields: {
      task_id: payload.taskId,
      title: payload.title,
      description: payload.description,
      task_complete_date: payload.taskCompleteDate,
      complexity: payload.complexity,
      effort_required: payload.effortRequired,
      artifact: payload.artifact,
      finish_description: payload.finishDescription,
      assigned_to: payload.assignedTo,
      owned_by: payload.ownedBy,
      created_by: payload.createdBy,
      via: payload.via,
    },
  });
  return data.execute;
}

export async function insertChild(payload) {
  const data = await httpReq({
    action: "create_child",
    fields: {
      parent_id: payload.parentId,
      title: payload.title,
      description: payload.description,
      effort_required: payload.effortRequired,
      complexity: payload.complexity,
    },
  });
  return data.execute;
}

export async function selectTaskChanges(taskId) {
  const data = await httpReq({
    action: "select",
    table: "v_task_changes",
    fields: ["id", "field", "old_value", "new_value", "first_name", "last_name", "via", "changed_at"],
    filter: { task_id: taskId },
    limit: 200,
  });
  return data.execute;
}

export async function selectGitInfo(taskId) {
  const data = await httpReq({ action: "git_info", filter: { task_id: taskId } });
  return data.execute;
}
// payload: { filter: { project_id, state_id, assigned_to, owned_by, version_id, search }, limit, offset }
export async function selectTasks(payload = {}) {
  const filter = payload.filter || {};
  const [items, total] = await Promise.all([
    httpReq({ action: "select", table: "v_tasks", fields: TASK_LIST, filter, limit: payload.limit ?? 20, offset: payload.offset ?? 0 }),
    httpReq({ action: "count", table: "v_tasks", filter }),
  ]);
  return { items: items.execute, total: total.execute };
}

// tasks assigned to the logged-in user ("$me" is replaced by the server from the login token)
export async function selectMyTasks(payload = {}) {
  const filter = { ...(payload.filter || {}), assigned_to: "$me" };
  const [items, total] = await Promise.all([
    httpReq({ action: "select", table: "v_tasks", fields: TASK_LIST, filter, limit: payload.limit ?? 20, offset: payload.offset ?? 0 }),
    httpReq({ action: "count", table: "v_tasks", filter }),
  ]);
  return { items: items.execute, total: total.execute };
}

export async function selectTask(id) {
  const data = await httpReq({
    action: "select",
    table: "v_tasks",
    fields: TASK_DETAIL,
    filter: { id },
  });
  return data.execute[0];
}

export async function selectTaskTransitions(task) {
  if (task.is_locked) return [];
  const data = await httpReq({
    action: "select",
    table: "v_layouts",
    fields: ["id", "title", "layout_key", "end_state_id", "end_state_name", "fields"],
    filter: { template_id: task.template_id, from_state_id: task.state_id },
  });
  return data.execute;
}

export async function selectTaskHistory(taskId) {
  const data = await httpReq({
    action: "select",
    table: "v_history",
    fields: ["id", "layout_title", "from_state_name", "to_state_name", "first_name", "last_name", "data", "changed_at"],
    filter: { task_id: taskId },
  });
  return data.execute;
}
export async function insertTask(payload) {
  const data = await httpReq({
    action: "create_task",
    fields: {
      project_id: payload.projectId,
      template_id: payload.templateId,
      title: payload.title,
      description: payload.description,
      owned_by: payload.ownedBy,
      created_by: payload.createdBy,
      field_values: payload.fieldValues,
    },
  });
  return data.execute;
}

export async function updateTaskTransition(payload) {
  const data = await httpReq({
    action: "transition",
    fields: {
      task_id: payload.taskId,
      layout_id: payload.layoutId,
      data: payload.data,
      assigned_to: payload.assignedTo,
      complexity: payload.complexity,
      effort_value: payload.effortValue,
      effort_unit: payload.effortUnit,
      version_id: payload.versionId,
    },
  });
  return data.execute;
}

export async function selectComments(taskId) {
  const data = await httpReq({
    action: "select",
    table: "v_comments",
    fields: ["id", "body", "first_name", "last_name", "created_at"],
    filter: { task_id: taskId },
  });
  return data.execute;
}

export async function insertComment(payload) {
  const data = await httpReq({
    action: "insert",
    table: "comments",
    fields: { task_id: payload.taskId, body: payload.body },
  });
  return data.execute;
}

export async function selectChildTasks(taskId) {
  const data = await httpReq({
    action: "select",
    table: "child_tasks",
   fields: ["id", "title", "description", "effort_required", "complexity", "is_done"],
    
    filter: { task_id: taskId },
  });
  return data.execute;
}
export async function insertChildTask(payload) {
  const data = await httpReq({
    action: "insert",
    table: "child_tasks",
    fields: {
      task_id: payload.taskId,
      title: payload.title,
      description: payload.description,
      effort_required: payload.effortRequired,
      complexity: payload.complexity,
    },
  });
  return data.execute;
}

export async function updateChildTaskDone(payload) {
  const data = await httpReq({
    action: "update",
    table: "child_tasks",
    fields: { is_done: payload.isDone },
    filter: { id: payload.id },
  });
  return data.execute;
}
export async function selectLayoutsForTemplates(templateIds) {
  if (!templateIds.length) return [];
  const data = await httpReq({
    action: "select",
    table: "v_layouts",
    fields: ["id", "template_id", "title", "layout_key", "from_state_id", "end_state_id", "end_state_name", "fields"],
    filter: { template_id: templateIds },
    limit: 500,
  });
  return data.execute;
}