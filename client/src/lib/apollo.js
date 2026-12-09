import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { getToken } from './auth';

const authLink = setContext((_, { headers }) => ({
  headers: { ...headers, authorization: getToken() ? `Bearer ${getToken()}` : '' },
}));

export const client = new ApolloClient({
  link: authLink.concat(createHttpLink({ uri: '/graphql' })),
  cache: new InMemoryCache(),
});
