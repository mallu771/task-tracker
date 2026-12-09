import { httpReq } from "../helpers/httpReq";

export async function selectProjects() {
  const data = await httpReq({
    action: "select",
    table: "projects",
    fields: ["id", "name", "description", "project_key", "git_project", "git_username", "is_active"],
  });
  return data.execute;
}

export async function selectProject(id) {
  const data = await httpReq({
    action: "select",
    table: "projects",
    fields: ["id", "name", "description", "project_key", "git_project", "git_username", "is_active"],
    filter: { id },
  });
  return data.execute[0];
}

export async function insertProject(payload) {
  const data = await httpReq({
    action: "insert",
    table: "projects",
    fields: {
      name: payload.name,
      description: payload.description,
      project_key: payload.projectKey,
      git_project: payload.gitProject,
      git_username: payload.gitUsername,
    },
  });
  return data.execute;
}

export async function selectMembers(projectId) {
  const data = await httpReq({
    action: "select",
    table: "v_members",
    fields: ["id", "user_id", "first_name", "last_name", "email", "role_id", "role_name"],
    filter: { project_id: projectId },
  });
  return data.execute;
}

export async function insertMember(payload) {
  const data = await httpReq({
    action: "insert",
    table: "members",
    fields: { project_id: payload.projectId, user_id: payload.userId, role_id: payload.roleId },
  });
  return data.execute;
}

export async function updateMember(payload) {
  const data = await httpReq({
    action: "update",
    table: "members",
    fields: { role_id: payload.roleId },
    filter: { id: payload.id },
  });
  return data.execute;
}

export async function deleteMember(id) {
  const data = await httpReq({ action: "delete", table: "members", filter: { id } });
  return data.execute;
}

export async function selectVersions(projectId) {
  const data = await httpReq({
    action: "select",
    table: "versions",
    fields: ["id", "name", "version_no"],
    filter: { project_id: projectId },
  });
  return data.execute;
}

export async function insertVersion(payload) {
  const data = await httpReq({
    action: "insert",
    table: "versions",
    fields: { project_id: payload.projectId, name: payload.name, version_no: payload.versionNo },
  });
  return data.execute;
}

export async function updateProject(payload) {
  const data = await httpReq({
    action: "update",
    table: "projects",
    fields: {
      name: payload.name,
      description: payload.description,
      git_project: payload.gitProject,
      git_username: payload.gitUsername,
      is_active: payload.isActive,
    },
    filter: { id: payload.id },
  });
  return data.execute;
}

export async function updateVersion(payload) {
  const data = await httpReq({
    action: "update",
    table: "versions",
    fields: { name: payload.name, version_no: payload.versionNo },
    filter: { id: payload.id },
  });
  return data.execute;
}