// Shared database helpers. Files starting with "_" are not exposed as API routes on Vercel.
import { neon } from '@neondatabase/serverless';
import { createHash, timingSafeEqual } from 'node:crypto';

// Vercel's Neon integration sets DATABASE_URL (older Vercel Postgres projects use POSTGRES_URL).
export function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  return url ? neon(url) : null;
}

let ready = false;
export async function ensureTable(sql) {
  if (ready) return;
  await sql`CREATE TABLE IF NOT EXISTS contact_messages (
    id          bigserial PRIMARY KEY,
    created_at  timestamptz NOT NULL DEFAULT now(),
    name        text NOT NULL,
    email       text NOT NULL,
    subject     text,
    message     text NOT NULL,
    ip_hash     text,
    user_agent  text,
    is_read     boolean NOT NULL DEFAULT false
  )`;
  await sql`CREATE INDEX IF NOT EXISTS contact_messages_ip_time ON contact_messages (ip_hash, created_at)`;
  ready = true;
}

// One-way hash so the visitor's IP address is never stored as-is.
export function hashIp(req) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  return createHash('sha256').update(ip + '|' + (process.env.IP_SALT || 'portfolio')).digest('hex');
}

// Constant-time check of "Authorization: Bearer <ADMIN_TOKEN>".
export function isAdmin(req) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return false;
  const given = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return given.length > 0 && timingSafeEqual(a, b);
}

export function readJson(req) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  return body && typeof body === 'object' ? body : null;
}
