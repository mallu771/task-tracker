export const typeDefs = `#graphql
  scalar JSON

  type Query {
    execute(action: String!, table: String, fields: JSON, filter: JSON, limit: Int, offset: Int): JSON
  }

  type Mutation {
    execute(action: String!, table: String, fields: JSON, filter: JSON, limit: Int, offset: Int): JSON
  }
`;