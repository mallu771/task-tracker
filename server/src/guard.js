import { GraphQLError } from "graphql";

export const fail = (message, code = "BAD_REQUEST") =>
  new GraphQLError(message, { extensions: { code } });

export function needUser(ctx) {
  if (!ctx.user) throw fail("Login required", "UNAUTHENTICATED");
  return ctx.user;
}

export function needAdmin(ctx) {
  const u = needUser(ctx);
  if (!u.isAdmin) throw fail("Admin only", "FORBIDDEN");
  return u;
}