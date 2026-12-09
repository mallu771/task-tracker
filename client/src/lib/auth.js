import { getToken, clearToken } from "../helpers/httpReq";

export const isLoggedIn = () => !!getToken();

export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
};

export const setSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearSession = clearToken;