import { httpReq, setToken, clearToken } from "../helpers/httpReq";

export async function loginUser(payload) {
  clearToken();
  const data = await httpReq({
    action: "login",
    fields: { email: payload.email, password: payload.password },
  });
  setToken(data.execute.token);
  localStorage.setItem("user", JSON.stringify(data.execute.user));
  return data.execute;
}

export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
}

export function logoutUser() {
  clearToken();
  window.location.href = "/login";
}