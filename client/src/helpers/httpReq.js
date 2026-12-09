const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/graphql";

export const getToken = () => localStorage.getItem("token");
export const setToken = (t) => localStorage.setItem("token", t);
export const clearToken = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export async function httpReq(variables = {}) {
  const query = `
    mutation (
      $action: String!,
      $table: String,
      $fields: JSON,
      $filter: JSON,
      $limit: Int,
      $offset: Int
    ) {
      execute(
        action: $action,
        table: $table,
        fields: $fields,
        filter: $filter,
        limit: $limit,
        offset: $offset
      )
    }
  `;

  const token = getToken();
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  const result = await response.json();

  if (result.errors) {
    console.log("GRAPHQL ERRORS:", JSON.stringify(result.errors, null, 2));
    const err = result.errors[0];
    if (err.extensions?.code === "UNAUTHENTICATED" && token) {
      clearToken();
      window.location.href = "/login";
    }
    throw new Error(err.message);
  }

  return result.data;
}