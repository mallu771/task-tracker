import { httpReq } from "../helpers/httpReq";

export async function selectUsers() {
  const data = await httpReq({
    action: "select",
    table: "users",
    fields: ["id", "first_name", "last_name", "email", "is_active", "is_admin"],
  });
  return data.execute;
}

export async function insertUser(payload) {
  const data = await httpReq({
    action: "insert",
    table: "users",
    fields: {
      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      password: payload.password,
      is_admin: payload.isAdmin,
    },
  });
  return data.execute;
}

export async function updateUser(payload) {
  const data = await httpReq({
    action: "update",
    table: "users",
    fields: {
      first_name: payload.firstName,
      last_name: payload.lastName,
      is_active: payload.isActive,
      is_admin: payload.isAdmin,
    },
    filter: { id: payload.id },
  });
  return data.execute;
}

export async function selectRoles() {
  const data = await httpReq({
    action: "select",
    table: "roles",
    fields: ["id", "name", "description"],
  });
  return data.execute;
}

export async function insertRole(payload) {
  const data = await httpReq({
    action: "insert",
    table: "roles",
    fields: { name: payload.name, description: payload.description },
  });
  return data.execute;
}
export async function updateRole(payload) {
  const data = await httpReq({
    action: "update",
    table: "roles",
    fields: { name: payload.name, description: payload.description },
    filter: { id: payload.id },
  });
  return data.execute;
}

