import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const here = dirname(fileURLToPath(import.meta.url));

mkdirSync(dirname(env.dbPath), { recursive: true });

export const db = new DatabaseSync(env.dbPath);
db.exec('PRAGMA foreign_keys = ON');
db.exec(readFileSync(join(here, 'schema.sql'), 'utf-8'));

/**
 * Typed wrappers around node:sqlite's statement methods. node:sqlite's own
 * types return `Record<string, SQLOutputValue>` and reject `undefined`
 * params; callers here know their row shapes and that auth middleware has
 * already guaranteed non-null ids, so we narrow through `unknown` once here
 * instead of at every call site.
 */
export function dbGet<T>(sql: string, ...params: unknown[]): T | undefined {
  return db.prepare(sql).get(...(params as never[])) as unknown as T | undefined;
}

export function dbAll<T>(sql: string, ...params: unknown[]): T[] {
  return db.prepare(sql).all(...(params as never[])) as unknown as T[];
}

export function dbRun(sql: string, ...params: unknown[]) {
  return db.prepare(sql).run(...(params as never[]));
}
