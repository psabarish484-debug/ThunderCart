import jwt from 'jsonwebtoken';

const FALLBACK_SECRET = 'dev-secret-change-me';

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET || FALLBACK_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || FALLBACK_SECRET);
}
