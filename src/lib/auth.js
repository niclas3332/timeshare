import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getUserByUsername } from './database';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NEXT_PHASE !== 'phase-production-build') {
  throw new Error('JWT_SECRET is not set');
}

export async function validateUser(username, password) {
  const user = await getUserByUsername(username);
  if (!user) {
    return null;
  }
  
  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return null;
  }
  
  return {
    id: user.id,
    username: user.username
  };
}

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function isAuthenticated(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return false;
  }
  
  const token = authHeader.replace('Bearer ', '');
  const decoded = verifyToken(token);
  return !!decoded;
}

export function requireAuth(req) {
  if (!isAuthenticated(req)) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }), 
      { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
  return null;
}
