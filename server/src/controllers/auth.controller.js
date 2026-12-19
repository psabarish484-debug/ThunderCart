import bcrypt from 'bcryptjs';
import { query } from '../db/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { signToken } from '../utils/token.js';

const publicUser = (row) => ({
  _id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  createdAt: row.created_at
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    throw httpError(400, 'Name, email and password are required');
  }
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await query('SELECT 1 FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rowCount > 0) throw httpError(409, 'An account with that email already exists');

  // Role is never taken from the request body: new accounts are always customers.
  const hashedPassword = await bcrypt.hash(password, 10);
  const { rows } = await query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
    [name.trim(), normalizedEmail, hashedPassword]
  );

  const user = publicUser(rows[0]);
  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) throw httpError(400, 'Email and password are required');

  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password))) {
    throw httpError(401, 'Invalid email or password');
  }

  const user = publicUser(row);
  res.json({ token: signToken(user), user });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
