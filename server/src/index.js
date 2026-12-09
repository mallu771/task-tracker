import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';
import { rest } from './rest.js';
import { userFromReq } from './auth.js';

const app = express();
const server = new ApolloServer({ typeDefs, resolvers });
await server.start();


app.use('/api', cors(), express.json(), rest);

app.use('/graphql', cors(), express.json(), expressMiddleware(server, {
  context: async ({ req }) => {
    console.log('AUTH HEADER:', req.headers.authorization);
    return { user: userFromReq(req) };
  },
}));
const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`GraphQL  http://localhost:${port}/graphql`);
  console.log(`REST     http://localhost:${port}/api/health`);
});
