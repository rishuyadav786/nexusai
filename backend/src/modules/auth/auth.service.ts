import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { db } from '../../db/index.js';
import { env } from '../../config/env.js';
import { HttpError } from '../../middleware/error-handler.js';
import type { PublicUser } from '../../types/index.js';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

function toPublicUser(row: UserRow): PublicUser {
  return { id: row.id, name: row.name, email: row.email, createdAt: row.created_at };
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email.toLowerCase()) as UserRow | undefined;
}

export function findUserById(id: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
}

export async function signup(name: string, email: string, password: string): Promise<{ user: PublicUser; token: string }> {
  if (findUserByEmail(email)) {
    throw new HttpError(409, 'An account with this email already exists.');
  }

  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
  ).run(id, name, email.toLowerCase(), passwordHash, createdAt);

  const user = { id, name, email: email.toLowerCase(), createdAt };
  return { user, token: signToken(id) };
}

export async function login(email: string, password: string): Promise<{ user: PublicUser; token: string }> {
  const row = findUserByEmail(email);
  if (!row) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  return { user: toPublicUser(row), token: signToken(row.id) };
}

export function getPublicUser(id: string): PublicUser {
  const row = findUserById(id);
  if (!row) {
    throw new HttpError(404, 'User not found.');
  }
  return toPublicUser(row);
}

function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: '30d' });
}
