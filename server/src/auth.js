import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET || 'dev-secret';

export const sign = (u) =>
  jwt.sign({ id: u.id, isAdmin: u.isAdmin }, secret(), { expiresIn: '8h' });

export function userFromReq(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(h.slice(7), secret());
  } catch {
    return null;
  }
}
