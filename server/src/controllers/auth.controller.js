import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { signToken } from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    throw httpError(400, 'Name, email and password are required');
  }
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw httpError(409, 'An account with that email already exists');

  // Role is never taken from the request body: new accounts are always customers.
  const user = await User.create({ name: name.trim(), email: email.trim(), password });
  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw httpError(401, 'Invalid email or password');
  }

  res.json({ token: signToken(user), user });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
