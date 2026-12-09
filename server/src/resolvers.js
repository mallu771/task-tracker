import { GraphQLScalarType, valueFromASTUntyped } from "graphql";
import { runQuery } from "./crud.js";

const JSONScalar = new GraphQLScalarType({
  name: "JSON",
  serialize: (v) => v,
  parseValue: (v) => v,
  parseLiteral: (ast, vars) => valueFromASTUntyped(ast, vars),
});

const run = (_, args, ctx) => runQuery(args, ctx);

export const resolvers = {
  JSON: JSONScalar,
  Query: { execute: run },
  Mutation: { execute: run },
};