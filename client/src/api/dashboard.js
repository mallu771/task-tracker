import { httpReq } from "../helpers/httpReq";

export async function selectDashboard(projectId) {
  const data = await httpReq({
    action: "dashboard",
    filter: { project_id: projectId },
  });
  return data.execute; // { by_state: [{ state, total }], per_user: [{ user_id, name, total }] }
}